import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

export function fileExists(targetPath) {
  return fs.existsSync(targetPath);
}

export function ensureDir(targetPath) {
  fs.mkdirSync(targetPath, { recursive: true });
}

export function readYaml(targetPath, fallbackValue) {
  if (!fileExists(targetPath)) {
    return fallbackValue;
  }

  const raw = fs.readFileSync(targetPath, "utf8");
  const parsed = yaml.load(raw);
  if (parsed == null) {
    return fallbackValue;
  }

  return parsed;
}

export function writeYaml(targetPath, value) {
  const dirName = path.dirname(targetPath);
  ensureDir(dirName);

  const content = yaml.dump(value, {
    noRefs: true,
    sortKeys: true,
    lineWidth: 120
  });

  fs.writeFileSync(targetPath, content, "utf8");
}

export function writeFileIfMissing(targetPath, content) {
  if (!fileExists(targetPath)) {
    const dirName = path.dirname(targetPath);
    ensureDir(dirName);
    fs.writeFileSync(targetPath, content, "utf8");
    return true;
  }

  return false;
}
