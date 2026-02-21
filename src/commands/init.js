import path from "node:path";
import { createDefaultConfig, loadConfigOrThrow, resolveTrackedRegistryPath } from "../core/config.js";
import { getRepoRoot, getGitCommonDir } from "../core/git.js";
import {
  createDefaultOperationalRegistry,
  createDefaultTrackedRegistry,
  resolveOperationalRegistryPath,
  writeOperationalRegistry,
  writeTrackedRegistry
} from "../core/registry.js";
import { ensureDir, fileExists } from "../utils/fs.js";

export function runInit() {
  const repoRoot = getRepoRoot(process.cwd());

  const createdConfig = createDefaultConfig(repoRoot);
  const config = loadConfigOrThrow(repoRoot);

  const docsRootPath = path.join(repoRoot, config.docsRoot);
  ensureDir(docsRootPath);

  const trackedRegistryPath = resolveTrackedRegistryPath(repoRoot, config);
  const createdTrackedRegistry = !fileExists(trackedRegistryPath);
  if (createdTrackedRegistry) {
    writeTrackedRegistry(trackedRegistryPath, createDefaultTrackedRegistry());
  }

  const gitCommonDir = getGitCommonDir(repoRoot);
  const operationalRegistryPath = resolveOperationalRegistryPath(gitCommonDir);
  const createdOperationalRegistry = !fileExists(operationalRegistryPath);
  if (createdOperationalRegistry) {
    writeOperationalRegistry(operationalRegistryPath, createDefaultOperationalRegistry());
  }

  const summary = [
    "Initialized superfeatures.",
    `- repo: ${repoRoot}`,
    `- config: ${createdConfig ? "created" : "already exists"}`,
    `- docs root: ${docsRootPath}`,
    `- tracked registry: ${trackedRegistryPath}${createdTrackedRegistry ? " (created)" : " (existing)"}`,
    `- operational registry: ${operationalRegistryPath}${createdOperationalRegistry ? " (created)" : " (existing)"}`
  ];

  console.log(summary.join("\n"));
}
