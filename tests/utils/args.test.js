import test from "node:test";
import assert from "node:assert/strict";
import { parseOptions } from "../../src/utils/args.js";

test("parseOptions parses boolean and string flags", () => {
  const parsed = parseOptions(["my-feature", "--spec-only", "--layout", "columns", "--id=0009"], {
    boolean: ["spec-only"],
    string: ["layout", "id"]
  });

  assert.deepEqual(parsed.positionals, ["my-feature"]);
  assert.equal(parsed.options["spec-only"], true);
  assert.equal(parsed.options.layout, "columns");
  assert.equal(parsed.options.id, "0009");
});

test("parseOptions throws on unknown flag", () => {
  assert.throws(
    () =>
      parseOptions(["my-feature", "--bogus"], {
        boolean: ["spec-only"],
        string: ["layout", "id"]
      }),
    /Unknown option '--bogus'./
  );
});
