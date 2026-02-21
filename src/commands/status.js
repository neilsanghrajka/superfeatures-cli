import { resolveFeatureReference } from "../core/feature.js";
import { getCurrentBranch } from "../core/git.js";
import { loadState } from "../core/state.js";

export function runStatus() {
  const state = loadState(process.cwd());
  const currentBranch = getCurrentBranch(state.repoRoot);

  const activeFeature = state.operationalRegistry.activeFeature
    ? resolveFeatureReference(state.trackedRegistry.features, state.operationalRegistry.activeFeature)
    : null;

  const branchFeature = state.trackedRegistry.features.find((feature) => feature.branch === currentBranch) ?? null;

  const lines = [
    "Superfeatures status",
    `- repo: ${state.repoRoot}`,
    `- branch: ${currentBranch}`,
    `- tracked features: ${state.trackedRegistry.features.length}`,
    `- active feature: ${activeFeature ? `${activeFeature.id} (${activeFeature.slug})` : "none"}`,
    `- feature on current branch: ${branchFeature ? `${branchFeature.id} (${branchFeature.slug})` : "none"}`
  ];

  if (activeFeature?.worktreePath) {
    lines.push(`- active worktree: ${activeFeature.worktreePath}`);
  }

  console.log(lines.join("\n"));
}
