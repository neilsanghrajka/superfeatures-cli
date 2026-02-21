import fs from "node:fs";
import { resolveFeatureReference } from "../core/feature.js";
import { loadState } from "../core/state.js";
import { upsertOperationalFeature, writeOperationalRegistry } from "../core/registry.js";
import { parseOptions } from "../utils/args.js";
import { CliError } from "../utils/errors.js";

export function runSwitch(tokens) {
  const parsed = parseOptions(tokens, {
    boolean: [],
    string: []
  });

  if (parsed.positionals.length !== 1) {
    throw new CliError("Usage: superfeatures switch <feature-ref>");
  }

  const state = loadState(process.cwd());
  const feature = resolveFeatureReference(state.trackedRegistry.features, parsed.positionals[0]);

  if (!feature.worktreePath) {
    throw new CliError(`Feature ${feature.id} does not have a worktree. Create one with 'superfeatures new' without --spec-only.`);
  }

  if (!fs.existsSync(feature.worktreePath)) {
    throw new CliError(`Worktree path does not exist: ${feature.worktreePath}`);
  }

  state.operationalRegistry.activeFeature = feature.id;
  upsertOperationalFeature(state.operationalRegistry, {
    id: feature.id,
    slug: feature.slug,
    branch: feature.branch,
    status: feature.status,
    worktreePath: feature.worktreePath,
    lastUsedAt: new Date().toISOString()
  });

  writeOperationalRegistry(state.operationalRegistryPath, state.operationalRegistry);

  console.log([`Switched active feature to ${feature.id} (${feature.slug}).`, `- worktree: ${feature.worktreePath}`, `- next: cd ${feature.worktreePath}`].join("\n"));
}
