import path from "node:path";
import { CliError } from "../utils/errors.js";
import { ensureId, sanitizeSlug } from "../utils/text.js";

export function nextFeatureId(features) {
  const maxId = features.reduce((maxValue, feature) => {
    const numericValue = Number(feature.id);
    return Number.isFinite(numericValue) ? Math.max(maxValue, numericValue) : maxValue;
  }, 0);

  return String(maxId + 1).padStart(4, "0");
}

export function validateOrSanitizeSlug(input) {
  const sanitized = sanitizeSlug(input);
  if (!sanitized) {
    throw new CliError("Feature slug is empty after sanitization.");
  }

  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(sanitized)) {
    throw new CliError("Feature slug must use lowercase letters, numbers, and hyphens.");
  }

  return sanitized;
}

export function resolveFeatureReference(features, reference) {
  const ref = reference.trim();
  const byId = ensureId(ref) ? features.find((feature) => feature.id === ref) : null;
  if (byId) {
    return byId;
  }

  const bySlug = features.find((feature) => feature.slug === ref);
  if (bySlug) {
    return bySlug;
  }

  const byBranch = features.find((feature) => feature.branch === ref);
  if (byBranch) {
    return byBranch;
  }

  const byCompound = features.find((feature) => `${feature.id}-${feature.slug}` === ref);
  if (byCompound) {
    return byCompound;
  }

  throw new CliError(`Feature '${reference}' was not found in registry.`);
}

export function buildFeatureDocPaths(repoRoot, docsRoot, id, slug) {
  const featureDir = path.join(repoRoot, docsRoot, `${id}-${slug}`);

  return {
    dir: featureDir,
    overview: path.join(featureDir, "README.md"),
    design: path.join(featureDir, "01_design.md"),
    testing: path.join(featureDir, "02_testing.md")
  };
}
