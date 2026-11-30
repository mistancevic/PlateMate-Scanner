// DT346 release 2 (0.3.211, board Stories313): My meals, against an account kept in memory: a state with recipes and the
// meals of six days. AC4: one line per dish, the most eaten first, only meals eaten. AC6: a dish keeps its place once it
// has a recipe, and the two find each other. AC9: making the list and the draft touches nothing stored.
import test from "node:test";
import assert from "node:assert/strict";
import { dishesOf, dishKey, draftOfDish, recipeOfDish } from "./myMeals";
import type { Feedback, Meal } from "./pilot";

const food = (name: string) => ({ id: name, name, brand: "", calories: 100, protein: 10, carbs: 10, fats: 2, fiber: 0, source: "label" }) as any;
const it = (id: string, name: string, g: number) => ({ id, food: food(name), grams: g, locked: false });
const oats: Meal = { id: "x-oats", title: "Skyr oats", items: [it("o1", "Oats", 60), it("o2", "Skyr", 200)], portion: 260, savedAt: "2026-11-01T07:00:00Z" };
const bowl: Meal = { id: "m-bowl", title: "Chicken rice bowl", items: [it("b1", "Chicken", 180), it("b2", "Rice", 200)], portion: 380, savedAt: "2026-11-27T12:00:00Z", steps: [] };
const burek: Meal = { id: "m-burek", title: "Lazy Burek", items: [it("k1", "Feta", 150), it("k2", "Pastry", 375)], portion: 525, savedAt: "2026-11-23T16:00:00Z", steps: ["Mix.", "Bake."] };
let n = 0;
const card = (m: Meal, at: string, extra: Partial<Feedback> = {}): Feedback => ({ id: `c${++n}`, meal: structuredClone(m), status: "eaten", taste: "", notes: "", createdAt: at, ...extra }) as Feedback;
const account = () => ({
  meals: [bowl, burek].map((m) => structuredClone(m)),
  feedback: [
    card(oats, "2026-11-28T07:40:00Z"), card(oats, "2026-11-29T07:40:00Z"), card({ ...oats, title: "  skyr  OATS " }, "2026-11-30T07:40:00Z"),
    card(bowl, "2026-11-27T12:40:00Z", { recipeId: "m-bowl" }), card(bowl, "2026-11-25T12:40:00Z"),
    card({ ...burek, items: burek.items.map((i) => ({ ...i, grams: i.grams / 4 })) }, "2026-11-24T12:30:00Z", { recipeId: "m-burek" }),
    card(oats, "2026-11-30T09:00:00Z", { status: "prepared" }),
  ],
});

test("DT346 AC4: one line per dish, capitals and spaces aside, the most eaten first; only meals eaten count", () => {
  const a = account(), d = dishesOf(a.feedback, a.meals);
  assert.deepEqual(d.map((x) => [x.title, x.n]), [["  skyr  OATS ", 3], ["Chicken rice bowl", 2], ["Lazy Burek", 1]]);
  assert.equal(d[0].last.createdAt, "2026-11-30T07:40:00Z");
});

test("DT346 AC4: a meal of a recipe belongs to the recipe's dish, whatever amounts it was eaten at", () => {
  const a = account(), d = dishesOf(a.feedback, a.meals);
  const bk = d.find((x) => x.title === "Lazy Burek")!;
  assert.equal(bk.recipe?.id, "m-burek"); assert.equal(bk.hasRecipe, true);
  const bw = d.find((x) => x.title === "Chicken rice bowl")!;
  assert.equal(bw.recipe?.id, "m-bowl"); assert.equal(bw.hasRecipe, false, "a saved meal with no steps is no recipe yet");
});

test("DT346 AC5 and AC9: the draft is a copy; the meals I ate and the recipes stay as they were", () => {
  const a = account(), before = JSON.stringify(a);
  const d = dishesOf(a.feedback, a.meals)[0];
  const draft = draftOfDish(d, "new-1", "2026-11-30T20:00:00Z");
  draft.items[0].grams = 999; draft.title = "Changed";
  assert.equal(JSON.stringify(a), before);
  assert.deepEqual(draft.fromMeal, { key: d.key, title: d.title });
  assert.deepEqual(draft.steps, []);
});

test("DT346 AC6: once a recipe is made from it, the dish stays, says it has a recipe, and the recipe finds its dish", () => {
  const a = account(), d = dishesOf(a.feedback, a.meals)[0];
  const made = { ...draftOfDish(d, "new-1", "2026-11-30T20:00:00Z"), steps: ["Stir.", "Top."] };
  a.meals.unshift(made);
  const after = dishesOf(a.feedback, a.meals);
  assert.equal(after.length, 3, "the dish is still there");
  const same = after.find((x) => x.key === d.key)!;
  assert.equal(same.recipe?.id, "new-1"); assert.equal(same.hasRecipe, true); assert.equal(same.n, 3);
  assert.equal(recipeOfDish(d.key, d.cards, a.meals)?.id, "new-1");
});

test("DT346: the key is the name and the set of foods, amounts left out", () => {
  assert.equal(dishKey(oats), dishKey({ ...oats, title: "SKYR oats", items: oats.items.map((i) => ({ ...i, grams: 1 })) }));
  assert.notEqual(dishKey(oats), dishKey({ ...oats, items: oats.items.slice(0, 1) }));
});
