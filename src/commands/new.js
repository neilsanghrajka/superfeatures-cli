import fs from "node:fs";
import path from "node:path";
import { buildFeatureDocPaths, nextFeatureId, validateOrSanitizeSlug } from "../core/feature.js";
import { getWorktreeBase, addWorktree } from "../core/git.js";
import { loadState } from "../core/state.js";
import { setupTmuxSession } from "../core/tmux.js";
import { upsertOperationalFeature, upsertTrackedFeature, writeOperationalRegistry, writeTrackedRegistry } from "../core/registry.js";
import { parseOptions } from "../utils/args.js";
import { CliError } from "../utils/errors.js";
import { ensureDir, fileExists, writeFileIfMissing } from "../utils/fs.js";
import { runShellCommand } from "../utils/exec.js";
import { ensureId, renderBranch, toFeatureTitle } from "../utils/text.js";

function createOverviewContent(feature) {
  return `# ${feature.id} ${feature.title}\n\n- ID: ${feature.id}\n- Slug: ${feature.slug}\n- Branch: ${feature.branch}\n\n## Summary\n\nDescribe the feature intent and user impact.\n`;
}

function createDesignContent(feature) {
  return `# ${feature.id} Design\n\n## Problem\n\nDescribe the current limitation.\n\n## Proposed Solution\n\nDescribe architecture, APIs, and risks.\n\n## Rollout Plan\n\nDescribe rollout and migration strategy.\n`;
}

function createTestingContent(feature) {
  return `# ${feature.id} Testing\n\n## Test Matrix\n\nList scenarios and expected outcomes.\n\n## Verification\n\nDocument manual/automated checks.\n`;
}

function copyEnvOnce(repoRoot, worktreePath, envEntry) {
  if (!envEntry) {
    return false;
  }

  const source = path.join(repoRoot, envEntry);
  if (!fileExists(source)) {
    return false;
  }

  const destination = path.join(worktreePath, path.basename(envEntry));
  if (fileExists(destination)) {
    return false;
  }

  fs.copyFileSync(source, destination);
  return true;
}

export function runNew(tokens) {
  const parsed = parseOptions(tokens, {
    boolean: ["spec-only"],
    string: ["layout", "id"]
  });

  if (parsed.positionals.length !== 1) {
    throw new CliError("Usage: superfeatures new <slug> [--spec-only] [--layout window|columns] [--id NNNN]");
  }

  const state = loadState(process.cwd());
  const slug = validateOrSanitizeSlug(parsed.positionals[0]);
  const requestedId = parsed.options.id ? ensureId(parsed.options.id) : null;
  if (parsed.options.id && !requestedId) {
    throw new CliError("Option '--id' must be a 4-digit number (e.g. 0007).");
  }

  const existingBySlug = state.trackedRegistry.features.find((feature) => feature.slug === slug);
  if (existingBySlug) {
    throw new CliError(`Feature slug '${slug}' already exists with id ${existingBySlug.id}.`);
  }

  const id = requestedId ?? nextFeatureId(state.trackedRegistry.features);
  if (state.trackedRegistry.features.some((feature) => feature.id === id)) {
    throw new CliError(`Feature id '${id}' already exists.`);
  }

  const branch = renderBranch(state.config.branchPattern, id, slug);
  if (state.trackedRegistry.features.some((feature) => feature.branch === branch)) {
    throw new CliError(`Feature branch '${branch}' already exists in registry.`);
  }

  const docs = buildFeatureDocPaths(state.repoRoot, state.config.docsRoot, id, slug);
  ensureDir(docs.dir);

  const title = toFeatureTitle(slug);
  const feature = {
    id,
    slug,
    branch,
    title,
    status: parsed.options["spec-only"] ? "spec-only" : "active",
    docs,
    pr: null,
    worktreePath: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  writeFileIfMissing(docs.overview, createOverviewContent(feature));
  writeFileIfMissing(docs.design, createDesignContent(feature));
  writeFileIfMissing(docs.testing, createTestingContent(feature));

  let createdWorktree = null;
  let copiedEnv = false;
  const specOnly = Boolean(parsed.options["spec-only"]);
  const layout = parsed.options.layout ?? state.config.tmux.layout;
  if (!["window", "columns"].includes(layout)) {
    throw new CliError("Option '--layout' must be either 'window' or 'columns'.");
  }

  if (!specOnly) {
    const worktreeBase = getWorktreeBase(state.repoRoot);
    if (!worktreeBase) {
      throw new CliError("Missing git config 'worktree.base'. Set it with: git config worktree.base <path>");
    }

    ensureDir(worktreeBase);
    const sanitizedBranch = branch.replaceAll("/", "-");
    const worktreePath = path.join(worktreeBase, `${id}-${sanitizedBranch}`);

    if (fileExists(worktreePath)) {
      throw new CliError(`Worktree path already exists: ${worktreePath}`);
    }

    addWorktree(state.repoRoot, branch, worktreePath);
    createdWorktree = worktreePath;

    copiedEnv = copyEnvOnce(state.repoRoot, worktreePath, state.config.newFeature.copyEnvFile);

    if (state.config.newFeature.installCommand) {
      runShellCommand(state.config.newFeature.installCommand, { cwd: worktreePath });
    }

    if (state.config.newFeature.verifyCommand) {
      runShellCommand(state.config.newFeature.verifyCommand, { cwd: worktreePath });
    }

    const tmuxResult = setupTmuxSession({
      enabled: state.config.tmux.enabled,
      featureId: id,
      cwd: worktreePath,
      layout,
      commands: state.config.tmux.autoLaunchCommands,
      autoAttach: state.config.tmux.autoAttach
    });

    if (tmuxResult && !tmuxResult.skipped) {
      feature.tmuxSession = tmuxResult.sessionName;
    }

    if (tmuxResult && tmuxResult.skipped) {
      feature.tmuxWarning = tmuxResult.reason;
    }
  }

  feature.worktreePath = createdWorktree;

  upsertTrackedFeature(state.trackedRegistry, feature);
  upsertOperationalFeature(state.operationalRegistry, {
    id,
    slug,
    branch,
    status: feature.status,
    worktreePath: createdWorktree,
    lastUsedAt: new Date().toISOString()
  });
  state.operationalRegistry.activeFeature = id;

  writeTrackedRegistry(state.trackedRegistryPath, state.trackedRegistry);
  writeOperationalRegistry(state.operationalRegistryPath, state.operationalRegistry);

  const output = [
    `Created feature ${id} (${slug}).`,
    `- branch: ${branch}`,
    `- docs: ${docs.dir}`,
    `- spec-only: ${specOnly}`,
    `- worktree: ${createdWorktree ?? "none"}`,
    `- env copied: ${copiedEnv}`
  ];

  console.log(output.join("\n"));
}
