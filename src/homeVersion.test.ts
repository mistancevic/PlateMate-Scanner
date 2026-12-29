import test from "node:test";
import assert from "node:assert/strict";
import { alignParts, askFor, closeUsed, followParts, iHaveIt, keptHome, landOffer, leaveOffer, offerOf, partsFollow, pickIn, sameDish, stillThere, tableFood, timeOf, undoOffer, useOffer, worthAsking } from "./homeVersion";
import { wrongIn, withoutWrong, type RawAnswer } from "./rawFoods";
import { doneRbState, closeRb, openRbFromPlate, reopenRb, saveRb } from "./recipeBuilder";
import { REFERENCE } from "./reference";
import type { Food, Ingredient, Meal, PilotState } from "./pilot";
const F = (id: string, name: string, kcal = 200, protein = 10, x: Partial<Food> = {}): Food => ({ id, name, brand: "", basis: "100g", source: "Reference table", notes: "", reviewedAt: "", readyToEat: true, calories: kcal, protein, fats: 5, carbs: 5, fiber: 1, ...x }) as Food;
const it = (id: string, f: Food, grams: number, x: Partial<Ingredient> = {}): Ingredient => ({ id, food: f, grams, locked: false, ...x });
const bun = it("a", F("bun", "Burger bun", 270, 9), 80), patty = it("b", F("bee", "Beef patty, grilled", 250, 18), 150), fries = it("c", F("fri", "French fries", 312, 3), 150);
const r = (name: string, grams: number, calories = 100) => ({ name, grams, calories, protein: 5, fats: 5, carbs: 5, fiber: 1 });
const ANSWER: RawAnswer[] = [{ n: 1, kind: "cooked", start: "ready", raw: [r("Wheat flour", 55, 364), r("Olive oil", 3, 884), r("Dry yeast", 1)], mins: 120, how: "Knead, let it rise, bake" }, { n: 2, kind: "cooked", start: "make", raw: [r("Beef mince, raw", 200, 215), r("Onion", 50, 40)], mins: 15, how: "Mix, form, fry" }, { n: 3, kind: "cooked", start: "make", raw: [r("Potatoes, raw", 300, 77), r("Olive oil", 10, 884)], mins: 45, how: "Cut, mix with oil, bake" }];
let k = 0; const newId = () => `n${++k}`, X = { toFood: (x: any) => F("f-" + x.name, x.name, x.calories), newId, showName: (f: Food) => f.name };
const state = (items: Ingredient[], x: Partial<PilotState> = {}) => ({ foods: [], meals: [], feedback: [], items, title: "Burger and fries", portion: null, ...x }) as unknown as PilotState;
const opened = (items = [bun, patty, fries]) => openRbFromPlate(state(items), { now: "2026-12-29T10:00:00Z", newId, name: "Burger and fries", home: { ate: true } });
const offered = () => { const s = opened(); return landOffer(s, offerOf(s.items, ANSWER, X)); };
const save = (s: PilotState) => saveRb(s, "2026-12-29T10:01:00Z", newId), mine = (s: PilotState) => s.meals.find((m) => m.id === s.builder!.recipeId)!;

test("DT402 AC1, AC2: he offers and changes nothing; what one makes first, what is ready last; one with nothing to make has no offer", () => {
  const s = offered(); assert.deepEqual(s.items.map((i) => i.food.id), ["bun", "bee", "fri"]);
  assert.deepEqual(s.home!.foods!.map((h) => [h.name, h.pick, h.mins]), [["Beef patty, grilled", "make", 15], ["French fries", "make", 45], ["Burger bun", "ready", 120]]);
  assert.equal(offerOf([bun], [{ n: 1, kind: "raw", raw: [] }], X), null); assert.equal(landOffer(s, null).home, undefined);
  assert.equal(offerOf([bun, patty], ANSWER, { ...X, toFood: () => null }), null);
});
test("DT402 AC8: who is asked: a plate with a food that has no label, never one of a recipe", () => {
  const label = F("p", "Skyr", 63, 11, { source: "barcode", barcode: "1" } as never);
  assert.ok(worthAsking({ items: [patty] })); assert.ok(!worthAsking({ items: [it("x", label, 200)] })); assert.ok(!worthAsking({ items: [patty], fromRecipe: "m" })); assert.ok(!worthAsking({ items: [] }));
  assert.deepEqual(askFor([patty, it("x", label, 200)]), [{ name: "Beef patty, grilled", grams: 150, kcal: 375 }, { name: "Skyr", grams: 200, kcal: 126, label: true }]);
});
test("DT402 AC3, AC5, AC7, AC19: use: raw foods in parts, the ready one stays, twice the oil stays twice, as many servings", () => {
  let s = pickIn(offered(), "a", "make"); s = useOffer(s, 1);
  assert.deepEqual(s.items.map((i) => [i.food.name, i.grams, i.part]), [["Beef mince, raw", 200, "Beef patty"], ["Onion", 50, "Beef patty"], ["Potatoes, raw", 300, "French fries"], ["Olive oil", 10, "French fries"], ["Wheat flour", 55, "Burger bun"], ["Olive oil", 3, "Burger bun"], ["Dry yeast", 1, "Burger bun"]]);
  assert.equal(new Set(s.items.map((i) => i.id)).size, 7); assert.ok(s.items.every((i) => i.made)); assert.equal(mine(save(s)).makes?.n, 1);
  const t = useOffer(offered(), 1); assert.deepEqual(JSON.parse(JSON.stringify(t.items.at(-1))), { ...bun, part: "Burger bun" }); assert.deepEqual(t.home!.parts!.at(-1), { part: "Burger bun", ready: true });
});
test("DT402 AC4: Undo brings the foods, the count and the offer back", () => {
  const s = offered(), u = undoOffer(useOffer(s, 1)); assert.deepEqual(u.items, s.items); assert.deepEqual(u.makes, s.makes); assert.equal(u.home!.at, "offer"); assert.equal(u.home!.foods!.length, 3); assert.equal(u.home!.undo, undefined);
});
test("DT402 AC25: a food I changed or removed meanwhile is not in the offer", () => {
  const s = offered(), now = [{ ...patty, grams: 100 }, fries]; assert.deepEqual(stillThere(s.home!.foods, now).map((h) => h.id), ["c"]);
  const t = useOffer({ ...s, items: now }, 1); assert.deepEqual(t.items.map((i) => i.food.name), ["Potatoes, raw", "Olive oil", "Beef patty, grilled"]);
});
test("DT402 AC9, AC12, AC26: the plate stays; the recipe keeps the offer, the parts and the steps' parts when it is closed and opened", () => {
  const x = { now: "2026-12-29T10:02:00Z", newId }, plate = state([bun, patty, fries]);
  let s = openRbFromPlate(plate, { ...x, name: "Burger and fries", home: { ate: true } }); assert.equal(s.home!.at, "ask"); assert.equal(mine(save(s)).home!.at, "left");
  s = save(landOffer(s, offerOf(s.items, ANSWER, X))); assert.equal(mine(s).home!.at, "offer");
  const c = closeRb(s, x.now, newId); assert.deepEqual(c.items, plate.items); assert.equal(c.home, undefined); assert.equal(reopenRb(c, x).home!.foods!.length, 3);
  s = save({ ...useOffer(s, 1), steps: ["Bake.", "Mix.", "Fry."], stepParts: ["French fries", "Beef patty", "Beef patty"] });
  const d = doneRbState(s, x.now, newId), m = d.meals.find((y) => y.id === s.builder!.recipeId)!; assert.deepEqual(d.items, plate.items);
  assert.deepEqual(m.stepParts, ["French fries", "Beef patty", "Beef patty"]); assert.equal(m.home!.undo, undefined); assert.equal(m.home!.foods, undefined); assert.equal(m.home!.parts!.length, 3);
  assert.equal(keptHome({ at: "ask" })!.at, "left"); assert.equal(leaveOffer(s).home!.at, "left"); assert.equal(closeUsed(undefined), undefined);
});
test("DT402 AC26: a part renamed takes its line and its steps along, an empty one loses it; one food has no part", () => {
  const s = useOffer(offered(), 1), P = s.home!.parts!;
  const f = followParts(s.items, s.items.map((i) => (i.part === "Beef patty" ? { ...i, part: "The patty" } : i)), P, ["Beef patty", "French fries"]); assert.equal(f.parts![0].part, "The patty"); assert.equal(f.parts![0].mins, 15); assert.deepEqual(f.stepParts, ["The patty", "French fries"]);
  assert.equal(followParts(s.items, s.items.filter((i) => i.part !== "French fries"), P).parts!.length, 2); assert.equal(followParts(s.items, s.items, P).parts, P);
  const saved = save(s), n = save({ ...saved, items: saved.items.map((i) => (i.part === "Beef patty" ? { ...i, part: "The patty" } : i)) }); assert.equal(mine(n).home!.parts![0].part, "The patty");
  const o = opened([patty]), one = useOffer(landOffer(o, offerOf(o.items, [{ ...ANSWER[1], n: 1 }], X)), 1); assert.ok(one.home!.one); assert.ok(one.items.every((i) => !i.part)); assert.equal(one.home!.parts![0].how, "Mix, form, fry");
});
test("DT402 AC26: the parts of the steps follow my changes", () => {
  const A = ["a", "b", "c"], P = ["X", "Y", "Y"];
  assert.deepEqual(alignParts(A, P, ["a", "new", "b", "c"]), ["X", "X", "Y", "Y"]); assert.deepEqual(alignParts(A, P, ["b", "c"]), ["Y", "Y"]); assert.deepEqual(alignParts(A, P, ["a", "b2", "c"]), P); assert.deepEqual(alignParts(A, P, ["a", "b", "c", "d"]), ["X", "Y", "Y", "Y"]); assert.equal(alignParts(A, undefined, A), undefined); assert.deepEqual(alignParts(A, P, []), []);
  const s = { steps: ["a", "c"], stepParts: P } as unknown as PilotState; assert.deepEqual(partsFollow({ steps: A, stepParts: P }, s).stepParts, ["X", "Y"]); assert.equal(partsFollow({ steps: A, stepParts: ["Z"] }, s), s);
});
test("DT402 AC21: the same dish by its name and its main food, mine before my coach's", () => {
  const m = (id: string, title: string, items: Ingredient[], x: Partial<Meal> = {}) => ({ id, title, items, portion: 300, savedAt: "", steps: ["Fry."], ...x }) as Meal, me = { title: "Burger and fries", items: [bun, patty, fries] };
  const raw = [it("1", F("min", "Beef mince, raw", 215, 18), 200), it("2", F("pot", "Potatoes, raw", 77, 2), 300)], cod = [it("3", F("cod", "Cod, raw", 80, 18), 300)];
  assert.ok(sameDish(me, { title: "Home burger and fries", items: raw })); assert.ok(!sameDish(me, { title: "Burger and fries", items: cod })); assert.ok(!sameDish(me, { title: "Beef stew", items: raw })); assert.ok(!sameDish({ title: "Chicken and rice", items: raw }, { title: "Chicken soup", items: raw }));
  const coach = m("c", "Burgers and fries", raw, { from: "coach" } as never), own = m("o", "Home burger and fries", raw);
  assert.equal(iHaveIt([coach, own], me)!.id, "o"); assert.equal(iHaveIt([coach], me)!.id, "c"); assert.equal(iHaveIt([own], me, "o"), null); assert.equal(iHaveIt([{ ...own, steps: [] }], me), null);
});
test("DT402 AC7: what cannot be right is asked again, still wrong it stays as it is", () => {
  const asked = [{ name: "Lentil soup", grams: 350, kcal: 230 }, { name: "Rice, cooked", grams: 180, kcal: 234 }];
  const a: RawAnswer[] = [{ n: 1, kind: "cooked", raw: [r("Lentils, dry", 95, 350)] }, { n: 2, kind: "cooked", raw: [r("Rice, dry", 65, 360)] }]; assert.deepEqual(wrongIn(asked, a).map((x) => x.n), [1]); assert.deepEqual(withoutWrong(a, wrongIn(asked, a)).map((x) => x.kind), ["bought", "cooked"]);
  assert.equal(wrongIn(asked, [{ n: 2, kind: "cooked", raw: [r("Rice, dry", 180, 130)] }]).length, 1); assert.equal(wrongIn([{ name: "Fries", grams: 150, kcal: 468 }], [{ n: 1, kind: "cooked", raw: ANSWER[2].raw }]).length, 0);
});
test("DT402: the time in words, and a raw food from the app's table", () => {
  assert.deepEqual([timeOf(0), timeOf(3), timeOf(17), timeOf(95), timeOf(120), timeOf(170)], [null, { min: 3 }, { min: 15 }, { min: 95 }, { hours: 2 }, { hours: 3 }]);
  const t = (n: string, c: number) => tableFood(n, c, REFERENCE)?.id ?? null;
  assert.equal(t("Beef mince, raw", 215), "beef-mince"); assert.equal(t("Rice, cooked", 2000), null); assert.notEqual(t("Chicken breast, raw", 110), "chicken-breast");
});
test("DT402, data: no photo travels in home, and the foods have theirs again after Undo", () => {
  const pic = "data:image/jpeg;base64,xx", P = { ...patty, food: { ...patty.food, photo: pic } }, mince = F("min", "Beef mince, raw", 215, 18, { photo: pic } as never), base = opened([bun, P, fries]);
  const s0 = { ...base, foods: [P.food, mince] } as PilotState, s = landOffer(s0, offerOf(s0.items, ANSWER, { ...X, toFood: (x: any) => (x.name === "Beef mince, raw" ? mince : X.toFood(x)) }));
  assert.ok(!JSON.stringify(s.home).includes(pic)); const u = useOffer(s, 1); assert.ok(!JSON.stringify(u.home).includes(pic)); assert.equal(u.items[0].food.photo, pic); assert.equal(undoOffer(u).items[1].food.photo, pic);
});
