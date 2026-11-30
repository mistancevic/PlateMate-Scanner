// DT346 (0.3.210, board Stories313; product model R3): a dish with steps is a Recipe, one with no steps a Meal.
import test from "node:test";
import assert from "node:assert/strict";
import { hasSteps } from "./recipeMark";

test("DT346 AC2: a dish with its own steps is a recipe; with none it is a meal", () => {
  assert.equal(hasSteps({ steps: ["Mix it."] }), true);
  assert.equal(hasSteps({ steps: [] }), false);
  assert.equal(hasSteps({}), false);
});

test("DT346 AC2: the original's steps from a screenshot or a link count as steps", () => {
  assert.equal(hasSteps({ steps: [], source: { steps: ["Bake it."] } }), true);
  assert.equal(hasSteps({ source: { steps: [] } }), false);
});
