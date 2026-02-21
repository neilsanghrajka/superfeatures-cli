import {
  createPr,
  editPrTitle,
  ensureBranchPushed,
  ensureGhInstalled,
  findPrByBranch,
  markPrReady
} from "../core/gh.js";
import { resolveFeatureReference } from "../core/feature.js";
import { loadState } from "../core/state.js";
import { upsertTrackedFeature, writeTrackedRegistry } from "../core/registry.js";
import { parseOptions } from "../utils/args.js";
import { CliError } from "../utils/errors.js";

function enforcePrefix(id, title) {
  const prefix = `[feature-${id}]`;
  if (title.startsWith(prefix)) {
    return title;
  }

  return `${prefix} ${title}`;
}

export function runBuild(tokens) {
  const parsed = parseOptions(tokens, {
    boolean: ["ensure-ready-pr"],
    string: ["title"]
  });

  if (parsed.positionals.length !== 1) {
    throw new CliError("Usage: superfeatures build <feature-ref> [--ensure-ready-pr] [--title \"...\"]");
  }

  const state = loadState(process.cwd());
  const feature = resolveFeatureReference(state.trackedRegistry.features, parsed.positionals[0]);

  const ensureReadyPr = Boolean(parsed.options["ensure-ready-pr"]);
  const inputTitle = parsed.options.title?.trim();

  let pr = feature.pr ?? null;
  if (ensureReadyPr || inputTitle) {
    ensureGhInstalled();
    ensureBranchPushed(state.repoRoot, feature.branch);

    pr = findPrByBranch(state.repoRoot, feature.branch);

    const defaultTitle = `${feature.title || feature.slug}`;
    const resolvedTitle = enforcePrefix(feature.id, inputTitle || pr?.title || defaultTitle);

    if (!pr) {
      createPr(state.repoRoot, {
        head: feature.branch,
        base: state.config.pr.baseBranch,
        title: resolvedTitle,
        body: `Automated build PR for feature ${feature.id}-${feature.slug}.`
      });
      pr = findPrByBranch(state.repoRoot, feature.branch);
    }

    if (!pr) {
      throw new CliError("Failed to find or create PR for feature branch.");
    }

    if (pr.title !== resolvedTitle) {
      editPrTitle(state.repoRoot, pr.number, resolvedTitle);
      pr = {
        ...pr,
        title: resolvedTitle
      };
    }

    if (ensureReadyPr && pr.isDraft) {
      markPrReady(state.repoRoot, pr.number);
      pr = {
        ...pr,
        isDraft: false
      };
    }
  }

  const updatedFeature = {
    ...feature,
    status: "build-ready",
    pr,
    updatedAt: new Date().toISOString()
  };

  upsertTrackedFeature(state.trackedRegistry, updatedFeature);
  writeTrackedRegistry(state.trackedRegistryPath, state.trackedRegistry);

  const lines = [
    `Build state updated for feature ${updatedFeature.id} (${updatedFeature.slug}).`,
    `- ensure-ready-pr: ${ensureReadyPr}`,
    `- pr: ${pr ? `#${pr.number} ${pr.url}` : "not configured"}`
  ];

  console.log(lines.join("\n"));
}
