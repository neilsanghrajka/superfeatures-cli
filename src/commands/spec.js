import { buildFeatureDocPaths, resolveFeatureReference } from "../core/feature.js";
import { loadState } from "../core/state.js";
import { upsertOperationalFeature, upsertTrackedFeature, writeOperationalRegistry, writeTrackedRegistry } from "../core/registry.js";
import { parseOptions } from "../utils/args.js";
import { CliError } from "../utils/errors.js";
import { writeFileIfMissing } from "../utils/fs.js";

function designTemplate(id) {
  return `# ${id} Design\n\n## Context\n\nDescribe the context and constraints.\n\n## Design\n\nDescribe architecture and interfaces.\n`;
}

function testingTemplate(id) {
  return `# ${id} Testing\n\n## Automated Tests\n\nList automated checks and expected results.\n\n## Manual Validation\n\nList manual test flows.\n`;
}

export function runSpec(tokens) {
  const parsed = parseOptions(tokens, {
    boolean: [],
    string: []
  });

  if (parsed.positionals.length !== 1) {
    throw new CliError("Usage: superfeatures spec <feature-ref>");
  }

  const state = loadState(process.cwd());
  const feature = resolveFeatureReference(state.trackedRegistry.features, parsed.positionals[0]);

  const docs = feature.docs?.dir
    ? feature.docs
    : buildFeatureDocPaths(state.repoRoot, state.config.docsRoot, feature.id, feature.slug);

  const createdDesign = writeFileIfMissing(docs.design, designTemplate(feature.id));
  const createdTesting = writeFileIfMissing(docs.testing, testingTemplate(feature.id));

  const updatedFeature = {
    ...feature,
    docs,
    status: "spec-ready",
    updatedAt: new Date().toISOString()
  };

  upsertTrackedFeature(state.trackedRegistry, updatedFeature);
  upsertOperationalFeature(state.operationalRegistry, {
    id: updatedFeature.id,
    slug: updatedFeature.slug,
    branch: updatedFeature.branch,
    status: updatedFeature.status,
    worktreePath: updatedFeature.worktreePath,
    lastUsedAt: new Date().toISOString()
  });

  writeTrackedRegistry(state.trackedRegistryPath, state.trackedRegistry);
  writeOperationalRegistry(state.operationalRegistryPath, state.operationalRegistry);

  console.log(
    [
      `Spec ensured for feature ${updatedFeature.id} (${updatedFeature.slug}).`,
      `- design: ${docs.design}${createdDesign ? " (created)" : " (existing)"}`,
      `- testing: ${docs.testing}${createdTesting ? " (created)" : " (existing)"}`
    ].join("\n")
  );
}
