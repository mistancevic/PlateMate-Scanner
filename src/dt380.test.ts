// DT380 (0.4.16, board Stories334; Coach Milan 16 December 2026, Go 07:07; product model 3.5, R11): From My recipes in Add foods
import { test } from "node:test";
import assert from "node:assert/strict";
import { recipesToAdd, joinAsDish, type Meal, type Food } from "./pilot";

const food = (id: string, calories: number, protein: number): Food => ({ id, name: id, calories, protein, fats: 1, carbs: 1, fiber: 1 } as unknown as Food);
const meal = (id: string, savedAt: string, x: Partial<Meal> = {}): Meal => ({ id, title: id, savedAt, portion: 100, items: [{ id: "a", food: food("yogurt", 73, 10), grams: 400, locked: false }, { id: "b", food: food("oil", 884, 0), grams: 20, locked: false }], ...x } as unknown as Meal);
let n = 0; const newId = () => `n${n++}`;

test("AC2: my recipes, newest first, Drafts too; not the coach's, not an empty one, not the Draft that is this plate", () => {
  const all = [meal("old", "2026-11-01"), meal("new", "2026-11-12"), meal("draft", "2026-11-05", { draft: true }), meal("coach", "2026-11-13", { from: "coach" } as Partial<Meal>), meal("empty", "2026-11-14", { items: [] }), meal("this", "2026-11-15", { draft: true })];
  assert.deepEqual(recipesToAdd(all, "this").map((m) => m.id), ["new", "draft", "old"]);
  assert.deepEqual(all.map((m) => m.id), ["old", "new", "draft", "coach", "empty", "this"], "the stored order stays");
});
test("AC3, AC8: one serving of four, as one line, with ids of its own; the recipe is only read", () => {
  const m = meal("tz", "2026-11-12", { makes: { n: 4, unit: "portions" } } as Partial<Meal>), before = JSON.stringify(m), its = joinAsDish(m, newId);
  assert.deepEqual(its.map((i) => [i.grams, i.dish?.id, i.dish?.of, i.dish?.n, i.dish?.base]), [[100, "tz", 4, 1, 100], [5, "tz", 4, 1, 5]]);
  its[0].food.name = "changed"; assert.equal(JSON.stringify(m), before);
  assert.ok(new Set([...its, ...joinAsDish(m, newId)].map((i) => i.id)).size === 4);
});
test("AC6: one serving, or one food, stands as one line too", () => {
  const one = joinAsDish(meal("one", "2026-11-12", { portion: 420 } as Partial<Meal>), newId); assert.ok(one.every((i) => i.dish?.of === 1 && i.dish.n === 1)); assert.equal(one[0].grams, 400);
  const single = meal("single", "2026-11-12", { portion: 400 } as Partial<Meal>); single.items = single.items.slice(0, 1); assert.equal(joinAsDish(single, newId)[0].dish?.title, "single");
});
