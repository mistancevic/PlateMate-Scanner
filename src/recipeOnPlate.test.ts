import test from "node:test";
import assert from "node:assert/strict";
import { recipeOnPlate } from "./recipeOnPlate";
const it = (...ids: string[]) => ids.map((id, k) => ({ id: "i" + k, food: { id, name: id }, grams: 100, locked: false })) as any[];
const soup = { id: "m1", title: "Lentil soup", items: it("len", "car", "tom"), portion: 300, savedAt: "", steps: ["Simmer."] } as any, bowl = { id: "m2", title: "Skyr and oats", items: it("sky", "oat"), portion: 300, savedAt: "", steps: [] } as any;
const s = (items: any[], title: string, x = {}) => ({ items, title, meals: [soup, bowl], ...x }) as any;
test("DT400 AC1, AC2, AC5: the recipe is known by its id, whatever the plate is called and however it was changed", () => {
  assert.equal(recipeOnPlate(s(it("len"), "Lentil soup"), "m1")?.id, "m1"); assert.equal(recipeOnPlate(s(it("len", "x"), "Sunday soup"), "m1")?.id, "m1"); assert.equal(recipeOnPlate(s(it("len"), "Soup", { fromRecipe: "m1" }))?.id, "m1");
  const dish = it("len", "car").map((i) => ({ ...i, dish: { id: "m1", title: "", of: 1, n: 1, base: 1 } })); assert.equal(recipeOnPlate(s(dish, "x"))?.id, "m1"); assert.equal(recipeOnPlate(s([], "Lentil soup"), "m1"), null);
});
test("DT400 AC4, AC6: a meal with no steps is no recipe; the same name by chance is not enough", () => {
  assert.equal(recipeOnPlate(s(it("sky", "oat"), "Skyr and oats")), null); assert.equal(recipeOnPlate(s(it("sky", "oat"), "Skyr and oats"), "m2"), null);
  assert.equal(recipeOnPlate(s(it("sky", "oat"), "Lentil soup")), null); assert.equal(recipeOnPlate(s(it("len", "x"), "Lentil soup")), null); assert.equal(recipeOnPlate(s(it("len", "car"), "Lentil soup"))?.id, "m1"); assert.equal(recipeOnPlate(s(it("len", "car"), "DaaM")), null);
});
