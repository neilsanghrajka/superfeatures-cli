import {
  closePr,
  ensureGhInstalled,
  ensurePrChecksPass,
  findPrByBranch,
  mergePrSquash
} from "../core/gh.js";
import { resolveFeatureReference } from "../core/feature.js";
import { deleteBranch, removeWorktree } from "../core/git.js";
import { loadState } from "../core/state.js";
import {
  removeOperationalFeature,
  upsertTrackedFeature,
  writeOperationalRegistry,
  writeTrackedRegistry
} from "../core/registry.js";
import { parseOptions } from "../utils/args.js";
import { CliError } from "../utils/errors.js";

export function runCleanup(tokens) {
  const parsed = parseOptions(tokens, {
    boolean: ["abandon"],
    string: []
  });

  if (parsed.positionals.length !== 1) {
    throw new CliError("Usage: superfeatures cleanup <feature-ref> [--abandon]");
  }

  const state = loadState(process.cwd());
  const feature = resolveFeatureReference(state.trackedRegistry.features, parsed.positionals[0]);
  const abandon = Boolean(parsed.options.abandon);

  let status = "merged";

  if (abandon) {
    status = "abandoned";

    if (feature.pr?.number) {
      ensureGhInstalled();
      closePr(state.repoRoot, feature.pr.number);
    }

    removeWorktree(state.repoRoot, feature.worktreePath);
    deleteBranch(state.repoRoot, feature.branch);
  } else {
    ensureGhInstalled();

    const resolvedPr = feature.pr ?? findPrByBranch(state.repoRoot, feature.branch);
    if (!resolvedPr) {
      throw new CliError(`No PR found for branch '${feature.branch}'.`);
    }

    ensurePrChecksPass(state.repoRoot, resolvedPr.number);
    mergePrSquash(state.repoRoot, resolvedPr.number);

    removeWorktree(state.repoRoot, feature.worktreePath);
  }

  const updatedFeature = {
    ...feature,
    status,
    worktreePath: null,
    updatedAt: new Date().toISOString()
  };

  upsertTrackedFeature(state.trackedRegistry, updatedFeature);
  removeOperationalFeature(state.operationalRegistry, feature.id);

  writeTrackedRegistry(state.trackedRegistryPath, state.trackedRegistry);
  writeOperationalRegistry(state.operationalRegistryPath, state.operationalRegistry);

  console.log([`Cleanup complete for ${feature.id} (${feature.slug}).`, `- mode: ${abandon ? "abandon" : "merge"}`, `- status: ${status}`].join("\n"));
}
