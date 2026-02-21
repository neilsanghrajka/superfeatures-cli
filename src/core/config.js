import path from "node:path";
import { CliError } from "../utils/errors.js";
import { fileExists, readYaml, writeYaml } from "../utils/fs.js";

const CONFIG_FILE = ".superfeatures.yml";

export const DEFAULT_CONFIG = {
  version: 1,
  docsRoot: "docs/features",
  trackedRegistry: "docs/features/registry.yaml",
  branchPattern: "feature-{id}-{slug}",
  newFeature: {
    copyEnvFile: ".env",
    installCommand: "",
    verifyCommand: ""
  },
  tmux: {
    enabled: false,
    layout: "window",
    autoAttach: false,
    autoLaunchCommands: []
  },
  pr: {
    baseBranch: "main"
  }
};

export function getConfigPath(repoRoot) {
  return path.join(repoRoot, CONFIG_FILE);
}

export function createDefaultConfig(repoRoot) {
  const configPath = getConfigPath(repoRoot);
  if (!fileExists(configPath)) {
    writeYaml(configPath, DEFAULT_CONFIG);
    return true;
  }

  return false;
}

function mergeConfig(rawConfig) {
  return {
    version: rawConfig.version ?? DEFAULT_CONFIG.version,
    docsRoot: rawConfig.docsRoot ?? DEFAULT_CONFIG.docsRoot,
    trackedRegistry: rawConfig.trackedRegistry ?? DEFAULT_CONFIG.trackedRegistry,
    branchPattern: rawConfig.branchPattern ?? DEFAULT_CONFIG.branchPattern,
    newFeature: {
      copyEnvFile: rawConfig.newFeature?.copyEnvFile ?? DEFAULT_CONFIG.newFeature.copyEnvFile,
      installCommand: rawConfig.newFeature?.installCommand ?? DEFAULT_CONFIG.newFeature.installCommand,
      verifyCommand: rawConfig.newFeature?.verifyCommand ?? DEFAULT_CONFIG.newFeature.verifyCommand
    },
    tmux: {
      enabled: rawConfig.tmux?.enabled ?? DEFAULT_CONFIG.tmux.enabled,
      layout: rawConfig.tmux?.layout ?? DEFAULT_CONFIG.tmux.layout,
      autoAttach: rawConfig.tmux?.autoAttach ?? DEFAULT_CONFIG.tmux.autoAttach,
      autoLaunchCommands: Array.isArray(rawConfig.tmux?.autoLaunchCommands)
        ? rawConfig.tmux.autoLaunchCommands
        : DEFAULT_CONFIG.tmux.autoLaunchCommands
    },
    pr: {
      baseBranch: rawConfig.pr?.baseBranch ?? DEFAULT_CONFIG.pr.baseBranch
    }
  };
}

export function loadConfig(repoRoot) {
  const configPath = getConfigPath(repoRoot);
  if (!fileExists(configPath)) {
    return null;
  }

  const raw = readYaml(configPath, {});
  if (typeof raw !== "object" || raw == null || Array.isArray(raw)) {
    throw new CliError("Invalid .superfeatures.yml format. Expected an object.");
  }

  return mergeConfig(raw);
}

export function loadConfigOrThrow(repoRoot) {
  const config = loadConfig(repoRoot);
  if (!config) {
    throw new CliError("Missing .superfeatures.yml. Run 'superfeatures init' first.");
  }

  return config;
}

export function resolveTrackedRegistryPath(repoRoot, config) {
  return path.join(repoRoot, config.trackedRegistry);
}
