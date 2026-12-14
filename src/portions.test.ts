import { test } from "node:test";
import assert from "node:assert/strict";
import { plural, yourPortions } from "./portions";

test("R12: the whole recipe in your portions", () => {
  assert.equal(yourPortions(3730, 933), 4);
  assert.equal(yourPortions(6770, 564), 12);
  assert.equal(yourPortions(900, 1200), 1);
  assert.equal(yourPortions(900, 0), 1);
  assert.deepEqual(["lunch", "dinner", "breakfast", "snack", "meal"].map(plural), ["lunches", "dinners", "breakfasts", "snacks", "meals"]);
});

// DT376 (0.4.12, board Stories330; product model 3.3): what a recipe gives me for my goal
import { forGoal } from "./portions";
import { fullMealKcal } from "./makeMeal";
const three = [{ id: "breakfast", name: "Breakfast" }, { id: "lunch", name: "Lunch" }, { id: "dinner", name: "Dinner" }] as never[];
test("DT376 AC1: a day of 2,000 kcal over three meals; the sarma's 1,725 kcal and 1,750 g give 3 servings of about 585 g", () => {
  assert.equal(fullMealKcal(three, { kcal: 2000 }), 667);
  assert.deepEqual(forGoal(1725, 1750, 667), { n: 3, grams: 585 });
});
test("DT376 AC3: someone with 2,800 kcal a day: 2 servings of about 875 g, from the same recipe", () => {
  assert.equal(fullMealKcal(three, { kcal: 2800 }), 933);
  assert.deepEqual(forGoal(1725, 1750, 933), { n: 2, grams: 875 });
});
test("DT376 AC5: a recipe smaller than my meal is 1 serving, with its own weight", () => {
  assert.deepEqual(forGoal(600, 480, 667), { n: 1, grams: 480 });
});
test("DT376 AC6: no goal, or nothing to count: no line", () => {
  assert.equal(fullMealKcal(three, null), null);
  assert.equal(forGoal(1725, 1750, null), null);
  assert.equal(forGoal(0, 1750, 667), null);
  assert.equal(forGoal(1725, 0, 667), null);
});
test("DT376: a snack counts half a meal", () => {
  assert.equal(fullMealKcal([...three, { id: "snack", name: "Snack" }] as never[], { kcal: 2100 }), 600);
});
