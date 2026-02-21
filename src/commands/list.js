import { loadState } from "../core/state.js";

function row(values) {
  return values.join(" | ");
}

export function runList() {
  const state = loadState(process.cwd());
  const features = state.trackedRegistry.features;

  if (features.length === 0) {
    console.log("No features found.");
    return;
  }

  const lines = [row(["ACTIVE", "ID", "SLUG", "STATUS", "BRANCH"])];

  for (const feature of features) {
    const active = state.operationalRegistry.activeFeature === feature.id ? "*" : "";
    lines.push(row([active, feature.id, feature.slug, feature.status, feature.branch]));
  }

  console.log(lines.join("\n"));
}
