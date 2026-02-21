import test from "node:test";
import assert from "node:assert/strict";
import { nextFeatureId, resolveFeatureReference } from "../../src/core/feature.js";
import { renderBranch } from "../../src/utils/text.js";

test("nextFeatureId picks next numeric id", () => {
  const id = nextFeatureId([
    { id: "0002" },
    { id: "0010" },
    { id: "0007" }
  ]);

  assert.equal(id, "0011");
});

test("resolveFeatureReference supports id, slug and branch", () => {
  const features = [
    { id: "0001", slug: "alpha", branch: "feature-0001-alpha" },
    { id: "0002", slug: "beta", branch: "feature-0002-beta" }
  ];

  assert.equal(resolveFeatureReference(features, "0001").slug, "alpha");
  assert.equal(resolveFeatureReference(features, "beta").id, "0002");
  assert.equal(resolveFeatureReference(features, "feature-0002-beta").id, "0002");
});

test("renderBranch fills placeholders", () => {
  const branch = renderBranch("feature-{id}-{slug}", "0012", "payments");
  assert.equal(branch, "feature-0012-payments");
});
