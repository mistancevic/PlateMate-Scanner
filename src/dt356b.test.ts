// DT356 step 2 (0.4.39): the rows of the one Nutrition table, as numbers: never rounded, in the order of a label, one of n and all
import test from "node:test";
import assert from "node:assert/strict";
import { tableRows } from "./nutritionRows";
import type { Ingredient } from "./pilot";
const f = (id: string, grams: number, x: Record<string, unknown> = {}): Ingredient => ({ id, grams, locked: false, food: { id, name: id, brand: "", source: "reference", calories: 200, protein: 10, fats: 5, carbs: 25, fiber: 3, basis: "100g", notes: "", ...x } } as unknown as Ingredient);
const T = [["saturates", 2], ["sugars", 4], ["salt", 0.5]].map(([key, amount]) => ({ key, name: key, amount, unit: "g" }));
const day = { kcal: 2000, protein: 100, fats: 50, carbs: 250 };
test("DT356 AC13: the order of a label in the EU, with the weight above it; saturates, sugars and salt only when every food has them", () => {
  assert.deepEqual(tableRows([f("a", 300, { table: T }), f("b", 300, { table: T })], 6, day).map((r) => r.key), ["weight", "energy", "fat", "saturates", "carbs", "sugars", "fibre", "protein", "salt"]);
  assert.deepEqual(tableRows([f("a", 300, { table: T }), f("b", 300)], 6, day).map((r) => r.key), ["weight", "energy", "fat", "carbs", "fibre", "protein"]);
  assert.ok(tableRows([f("a", 300), f("e", 30, { calories: 0, carbs: 100, protein: 0, fats: 0, fiber: 0 })], 1, null).some((r) => r.key === "polyols"));
});
test("DT356 AC12: one is all divided by n, 100 g is the same for both, % day is one portion against my day", () => {
  const r = Object.fromEntries(tableRows([f("a", 700)], 6, day).map((x) => [x.key, x]));
  assert.equal(r.energy.all, 1400); assert.equal(r.energy.one, 1400 / 6); assert.equal(r.energy.per100, 200); assert.equal(r.energy.day, (100 * (1400 / 6)) / 2000);
  assert.equal(r.fat.day, (100 * (35 / 6)) / 50); assert.equal(r.weight.one, 700 / 6); assert.equal(r.weight.day, null); assert.equal(tableRows([f("a", 700)], 6, null).every((x) => x.day === null), true);
});
test("DT356: a food with no fibre value: at least what the others give; no food with one: no row; a missing protein is no number", () => {
  const r = tableRows([f("a", 100), f("b", 100, { fiber: null })], 2, day).find((x) => x.key === "fibre")!; assert.equal(r.atLeast, true); assert.equal(r.all, 3); assert.equal(r.one, 1.5);
  assert.equal(tableRows([f("b", 100, { fiber: null })], 1, day).some((x) => x.key === "fibre"), false);
  assert.equal(tableRows([f("a", 100), f("b", 100, { protein: null })], 1, day).find((x) => x.key === "protein")!.one, null);
  // olive oil has no value on its pack and none by nature: the row stands, whole
  const o = tableRows([f("a", 100), f("oil", 10, { name: "Olive oil", fiber: null, calories: 884, fats: 100, carbs: 0, protein: 0 })], 1, day).find((x) => x.key === "fibre")!; assert.equal(o.atLeast, undefined); assert.equal(o.all, 3);
  assert.deepEqual(tableRows([], 1, day), []);
});
