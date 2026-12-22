import { test } from "node:test";
import assert from "node:assert/strict";
import { cookChips, foodsFor, mostOf, portionShare, portionsInWhole, typedCount, withPlateFoods } from "./servings";

const S3 = { n: 3, unit: "portions" }, C18 = { n: 18, unit: "cookies" };
test("DT394 AC4, AC5: servings are 1 to 5; pieces are half a batch, one and two, an odd half rounded up", () => {
  assert.deepEqual(cookChips(S3), [1, 2, 3, 4, 5]); assert.deepEqual(cookChips({ n: 8, unit: "servings" }), [1, 2, 3, 4, 5]);
  assert.deepEqual(cookChips(C18), [9, 18, 36]); assert.deepEqual(cookChips({ n: 7, unit: "sarmas" }), [4, 7, 14]); assert.deepEqual(cookChips({ n: 60, unit: "cookies" }), [30, 60]);
});
test("DT394 AC6: whole numbers; empty or 0 brings the last count back", () => {
  assert.deepEqual(typedCount("8", 3, S3), { n: 8, over: false }); assert.deepEqual(typedCount("", 3, S3), { n: 3, over: false }); assert.deepEqual(typedCount("0", 8, S3), { n: 8, over: false });
});
test("DT394 AC7: 20 servings or 100 pieces at the most; a recipe that makes more, and a higher count from before, stay", () => {
  assert.deepEqual(typedCount("21", 3, S3), { n: 20, over: true }); assert.deepEqual(typedCount("20", 3, S3), { n: 20, over: false }); assert.deepEqual(typedCount("150", 18, C18), { n: 100, over: true });
  assert.equal(mostOf({ n: 24, unit: "portions" }), 24); assert.equal(typedCount("40", 30, S3).n, 30);
});
const food = (id: string, name: string, grams: number) => ({ id: "i-" + id, food: { id, name }, grams });
test("DT394 AC2: the foods for 8 of a recipe that makes 3; at its own count they are the recipe's; eggs stay whole", () => {
  const its = [food("l", "Lentils, dry", 300), food("e", "Eggs", 104)];
  assert.equal(foodsFor(its, 3, 3), its); const x = foodsFor(its, 3, 8); assert.equal(x[0].grams, 800); assert.ok(Math.abs(x[1].grams / 52 - Math.round(x[1].grams / 52)) < 0.03 && x[1].grams > 200, String(x[1].grams)); assert.equal(its[0].grams, 300);
});
test("DT394: a food used in the place of another while cooking stands in the list, at the recipe's amount; one more is added", () => {
  const rec = [food("l", "Lentils", 300), food("o", "Oil", 15)];
  assert.deepEqual(withPlateFoods(rec, [food("l", "Lentils", 100), food("b", "Butter", 5)], 1, 3).map((i) => [i.id, i.food.id, i.grams]), [["i-l", "l", 300], ["i-o", "b", 15]]);
  assert.deepEqual(withPlateFoods(rec, [...rec, food("s", "Salt", 10)], 3, 3).map((i) => [i.food.id, i.grams]), [["l", 300], ["o", 15], ["s", 10]]);
  assert.equal(withPlateFoods(rec, rec, 3, 3), rec);
});
test("DT349 AC11: my dinner of 733 kcal is a third of a 2,194 kcal recipe", () => {
  const s = portionShare(733, 2194);
  assert.equal(Math.round(897 * s), 300);
  assert.equal(portionsInWhole(s), 3);
});
test("DT349: a portion is never more than the whole recipe", () => {
  assert.equal(portionShare(3000, 2194), 1);
  assert.equal(portionShare(500, 0), 1);
});
