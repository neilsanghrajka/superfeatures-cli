import { getRepoRoot, getGitCommonDir } from "./git.js";
import { loadConfigOrThrow, resolveTrackedRegistryPath } from "./config.js";
import {
  readTrackedRegistry,
  readOperationalRegistry,
  resolveOperationalRegistryPath
} from "./registry.js";

export function loadState(cwd = process.cwd()) {
  const repoRoot = getRepoRoot(cwd);
  const config = loadConfigOrThrow(repoRoot);
  const trackedRegistryPath = resolveTrackedRegistryPath(repoRoot, config);
  const gitCommonDir = getGitCommonDir(repoRoot);
  const operationalRegistryPath = resolveOperationalRegistryPath(gitCommonDir);

  const trackedRegistry = readTrackedRegistry(trackedRegistryPath);
  const operationalRegistry = readOperationalRegistry(operationalRegistryPath);

  return {
    repoRoot,
    config,
    trackedRegistryPath,
    operationalRegistryPath,
    trackedRegistry,
    operationalRegistry
  };
}
