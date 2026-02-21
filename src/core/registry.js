import path from "node:path";
import { readYaml, writeYaml } from "../utils/fs.js";
import { CliError } from "../utils/errors.js";

export function createDefaultTrackedRegistry() {
  return {
    version: 1,
    features: []
  };
}

export function createDefaultOperationalRegistry() {
  return {
    version: 1,
    activeFeature: null,
    features: []
  };
}

function normalizeFeature(feature) {
  return {
    id: feature.id,
    slug: feature.slug,
    branch: feature.branch,
    status: feature.status ?? "new",
    title: feature.title ?? "",
    docs: {
      dir: feature.docs?.dir,
      design: feature.docs?.design,
      overview: feature.docs?.overview,
      testing: feature.docs?.testing
    },
    pr: feature.pr ?? null,
    worktreePath: feature.worktreePath ?? null,
    createdAt: feature.createdAt,
    updatedAt: feature.updatedAt
  };
}

function normalizeOperationalFeature(feature) {
  return {
    id: feature.id,
    slug: feature.slug,
    branch: feature.branch,
    status: feature.status ?? "new",
    worktreePath: feature.worktreePath ?? null,
    lastUsedAt: feature.lastUsedAt ?? null
  };
}

function sortFeatures(features) {
  return [...features].sort((left, right) => Number(left.id) - Number(right.id));
}

export function readTrackedRegistry(registryPath) {
  const parsed = readYaml(registryPath, createDefaultTrackedRegistry());

  if (typeof parsed !== "object" || parsed == null || Array.isArray(parsed)) {
    throw new CliError(`Invalid tracked registry at ${registryPath}.`);
  }

  const features = Array.isArray(parsed.features) ? parsed.features.map(normalizeFeature) : [];

  return {
    version: 1,
    features: sortFeatures(features)
  };
}

export function writeTrackedRegistry(registryPath, registry) {
  writeYaml(registryPath, {
    version: 1,
    features: sortFeatures(registry.features)
  });
}

export function readOperationalRegistry(registryPath) {
  const parsed = readYaml(registryPath, createDefaultOperationalRegistry());

  if (typeof parsed !== "object" || parsed == null || Array.isArray(parsed)) {
    throw new CliError(`Invalid operational registry at ${registryPath}.`);
  }

  const features = Array.isArray(parsed.features) ? parsed.features.map(normalizeOperationalFeature) : [];

  return {
    version: 1,
    activeFeature: parsed.activeFeature ?? null,
    features: sortFeatures(features)
  };
}

export function writeOperationalRegistry(registryPath, registry) {
  writeYaml(registryPath, {
    version: 1,
    activeFeature: registry.activeFeature ?? null,
    features: sortFeatures(registry.features)
  });
}

export function upsertTrackedFeature(registry, feature) {
  const existingIndex = registry.features.findIndex((item) => item.id === feature.id);
  if (existingIndex >= 0) {
    registry.features[existingIndex] = feature;
  } else {
    registry.features.push(feature);
  }
}

export function upsertOperationalFeature(registry, feature) {
  const existingIndex = registry.features.findIndex((item) => item.id === feature.id);
  if (existingIndex >= 0) {
    registry.features[existingIndex] = feature;
  } else {
    registry.features.push(feature);
  }
}

export function removeOperationalFeature(registry, id) {
  registry.features = registry.features.filter((feature) => feature.id !== id);
  if (registry.activeFeature === id) {
    registry.activeFeature = null;
  }
}

export function resolveOperationalRegistryPath(gitCommonDir) {
  return path.join(gitCommonDir, "feature-registry.yaml");
}
