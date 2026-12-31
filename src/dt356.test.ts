// DT356 (0.4.38, board Stories358): a plate for more than one portion. The rules without a screen: one portion counts, all the food
// and my number stay, whatever happens to the plate
import test from "node:test";
import assert from "node:assert/strict";
import type { Feedback, Food, Ingredient, Meal, PilotState } from "./pilot";
import { freshState } from "./pilot";
import { allOf, forOne, portionsOn, saidPortions, wholeOf, withPortions } from "./forMany";
import { startNew, undoNew, keepPlate } from "./onePlate";
import { opensOnPlate, placeEaten, placeOwn, placeDish, mealsOfMine } from "./mealsOfMine";
import { closeRb, openRbFromPlate } from "./recipeBuilder";
import { entryOfPlate, openOf, placeSlot, plateSigOf, portionOf, syncSlot } from "./slotPlate";
import { recordOfPlanned } from "./slotState";
import { plannedPortion, withDish, withoutDish, type PlannedMeal } from "./planned";
import { followed } from "./dishes";
import { portionLine } from "./foodjob";
import { swapIn, swapOut } from "./cooking";

const food = (id: string, name: string, calories: number, protein: number): Food => ({ id, name, brand: "", source: "reference", calories, protein, fats: 1, carbs: 5, fiber: 1, basis: "100g", notes: "" } as unknown as Food);
const it = (id: string, name: string, grams: number, kcal = 100, protein = 10): Ingredient => ({ id, food: food(id, name, kcal, protein), grams, locked: false });
const SIX = [it("sky", "Skyr, vanilla", 450, 80, 9), it("cas", "Casein protein", 90, 360, 80), it("cre", "Cream cheese, light", 180, 160, 8), it("ber", "Berliner", 466, 330, 6)];
const NOW = "2026-11-15T09:00:00.000Z", LATER = "2026-11-15T10:00:00.000Z";
const st = (x: Partial<PilotState> = {}): PilotState => ({ ...freshState(), items: structuredClone(SIX), title: "Berliner with skyr cream", plateAt: NOW, meals: [], feedback: [], ...x } as PilotState);
let k = 0; const id = () => `n${++k}`;
const g = (xs: Ingredient[]) => xs.map((i) => Math.round(i.grams * 10) / 10);
const six = (x: Partial<PilotState> = {}) => withPortions(st(x), 6, NOW);
const entry = (s: PilotState): PlannedMeal => { const one = forOne(s.items, portionsOn(s)); return { title: "Berliner with skyr cream", kcal: 418, protein: 26, source: "plate", items: one, portion: one.reduce((n, i) => n + i.grams, 0), for: portionsOn(s) }; };

test("DT356: one portion of six, and all six again, to the gram", () => {
  const one = forOne(SIX, 6);
  assert.deepEqual(g(one), [75, 15, 30, 77.7]);
  assert.deepEqual(allOf(one, 6).map((i) => i.grams), [450, 90, 180, 466]);
  assert.deepEqual(allOf([{ ...one[0], grams: 100 }, one[3]], 6, SIX).map((i) => i.grams), [600, 466]);
  for (const n of [3, 7, 9, 11, 13, 37, 100]) assert.deepEqual(allOf(forOne(SIX, n), n).map((i) => i.grams), [450, 90, 180, 466], String(n));
});
test("DT356: my number belongs to its plate: another plate, as an old app on another phone starts it, is one portion", () => {
  const s = six(); assert.equal(portionsOn(s), 6);
  assert.equal(portionsOn({ ...s, plateAt: LATER }), 1); assert.equal(saidPortions({ ...s, plateAt: LATER }), null);
  assert.equal(portionsOn(withPortions(s, 400, NOW)), 100); assert.equal(portionsOn(withPortions(s, 0, NOW)), 1);
});
test("DT356 AC9: a new plate: the one I leave is in Recipes with its foods and its 6, opens on the Plate with both, and Undo brings it back", () => {
  const n = startNew(six(), { did: "new", now: LATER, newId: id });
  assert.equal(n.items.length, 0); assert.equal(portionsOn(n), 1); assert.equal(n.meals.length, 1);
  const m = n.meals[0]; assert.deepEqual(g(m.items), [450, 90, 180, 466]); assert.equal(m.makes?.n, 6); assert.equal(m.portion, 198); assert.ok(opensOnPlate(m));
  const back = placeOwn(n, m); assert.equal(portionsOn(back), 6); assert.deepEqual(g(back.items), [450, 90, 180, 466]);
  const u = undoNew(n); assert.equal(portionsOn(u), 6); assert.equal(u.meals.length, 0);
});
test("DT356: that meal opened and changed to 4 is the same item with 4; opened and left alone it is not written", () => {
  const n = startNew(six(), { did: "new", now: LATER, newId: id }), m = n.meals[0], o = placeOwn(n, m);
  assert.equal(startNew(o, { did: "new", now: LATER, newId: id }).meals[0], m);
  const f = startNew(withPortions(o, 4, LATER), { did: "new", now: LATER, newId: id });
  assert.equal(f.meals.length, 1); assert.equal(f.meals[0].id, m.id); assert.equal(f.meals[0].makes?.n, 4);
  const one = startNew(withPortions(o, 1, LATER), { did: "new", now: LATER, newId: id }); assert.equal(one.meals.length, 1); assert.equal(one.meals[0].makes, undefined); assert.equal(one.meals[0].portion, 1186);
});
test("DT356, data first: a meal of mine with a count, opened before this release, keeps it when nobody said a number", () => {
  const m = { id: "old", title: "Berliner with skyr cream", items: structuredClone(SIX), portion: 395, makes: { n: 3, unit: "portions" }, savedAt: NOW } as Meal;
  const s = st({ meals: [m], ofMeal: { id: "old" }, items: structuredClone(SIX).map((i) => (i.id === "sky" ? { ...i, grams: 500 } : i)) });
  const n = startNew(s, { did: "new", now: LATER, newId: id }); assert.equal(n.meals.length, 1); assert.equal(n.meals[0].makes?.n, 3); assert.equal(n.meals[0].items[0].grams, 500);
});
test("DT356: a recipe with the same foods and another count is not this plate; its own count stays, my 6 is an item beside it", () => {
  const m = { id: "r", title: "Berliner with skyr cream", items: structuredClone(SIX), portion: 296, makes: { n: 4, unit: "portions" }, steps: ["Mix."], savedAt: NOW } as Meal;
  const k6 = keepPlate(six({ meals: [m] }), LATER, id); assert.equal(k6.state.meals.length, 2); assert.equal(k6.state.meals.find((x) => x.id === "r")!.makes!.n, 4); assert.equal(k6.state.meals.find((x) => x.id !== "r")!.makes!.n, 6);
  assert.equal(keepPlate(st({ meals: [m] }), LATER, id).state.meals.length, 1);
});
test("DT356 AC7: Make a recipe takes 6 as my count; closing Recipe builder leaves my plate with all its foods and 6; at 1 it is Chef Mealan's", () => {
  const n = openRbFromPlate(six(), { now: LATER, newId: id, name: "Berliner with skyr cream" });
  assert.equal(n.makes?.n, 6); assert.equal(n.makes?.by, undefined); assert.equal(portionsOn(n), 1);
  const m = n.meals[0]; assert.equal(m.makes?.n, 6); assert.deepEqual(g(m.items), [450, 90, 180, 466]);
  const c = closeRb(n, LATER, id); assert.equal(portionsOn(c), 6); assert.deepEqual(g(c.items), [450, 90, 180, 466]);
  assert.equal(openRbFromPlate(st(), { now: LATER, newId: id, name: "x" }).makes?.by, "chef");
});
test("DT356 AC7: a meal of Recipes for 6 grows into the recipe in place, with 6", () => {
  const n = startNew(six(), { did: "new", now: LATER, newId: id }), o = placeOwn(n, n.meals[0]);
  const r = openRbFromPlate(o, { now: LATER, newId: id, name: "Berliner with skyr cream" });
  assert.equal(r.meals.length, 1); assert.equal(r.meals[0].makes?.n, 6); assert.equal(r.meals[0].makes?.by, undefined);
});
test("DT356 AC3: in its slot the meal is one portion, for the shop and the day; opened again it is all the food and 6", () => {
  const s = six(), e = entry(s), one = plannedPortion(e, "x", NOW)!; assert.deepEqual(g(one.items), [75, 15, 30, 77.7]); assert.equal(one.for, 6);
  const p = placeSlot(st({ items: [], title: "", plateAt: undefined }), { date: "2026-11-15", slotId: "lunch" }, e, 0, id);
  assert.deepEqual(p.items.map((i) => i.grams), [450, 90, 180, 466]); assert.equal(portionsOn(p), 6);
  const plan = { "2026-11-15": { lunch: e } }; assert.equal(syncSlot(p, plan, id), p);
  assert.notEqual(plateSigOf(p), plateSigOf(withPortions(p, 5, LATER)));
  const e5 = entryOfPlate(e, forOne(p.items, 5), "Berliner with skyr cream", [], 5); assert.equal(e5.for, 5); assert.equal(Math.round(e5.items![0].grams), 90);
  assert.equal(entryOfPlate(e, p.items, "Berliner with skyr cream", []).for, undefined);
});
test("DT356: the plan changed under the plate (the other phone set 5): the Plate has all the food and 5", () => {
  const s = six(), e = entry(s), at = { date: "2026-11-15", slotId: "lunch", was: null, had: 0, open: openOf(e, s) };
  const other = { ...e, items: forOne(SIX, 5), for: 5, kcal: 502, portion: 1186 / 5 }, n = syncSlot({ ...s, plannedAt: at }, { "2026-11-15": { lunch: other } }, id);
  assert.equal(portionsOn(n), 5); assert.deepEqual(n.items.map((i) => i.grams), [450, 90, 180, 466]);
});
test("DT356: one more dish in the slot: my dish keeps its 6 there, alone again, and in its record", () => {
  const e = entry(six()), soup: PlannedMeal = { title: "Soup", kcal: 100, protein: 5, source: "plate", items: [it("s", "Soup", 200)], portion: 200 };
  const both = withDish(soup, e); assert.equal(both.dishes![1].for, 6); assert.equal(both.kcal, 518);
  const alone = withoutDish(both, 0)!; assert.equal(alone.for, 6); assert.deepEqual(allOf(portionOf(alone), 6).map((i) => i.grams), [450, 90, 180, 466]);
  assert.equal(recordOfPlanned(both, 1, { card: "c", meal: "m" }, NOW).meal.for, 6); assert.equal(recordOfPlanned(e, null, { card: "c", meal: "m" }, NOW).meal.for, 6); assert.equal(recordOfPlanned(both, 0, { card: "c", meal: "m" }, NOW).meal.for, undefined);
});
test("DT356 AC3: what I ate is one portion; the record follows the plate, and opened again it has all the food and 6", () => {
  const s = six(), one = forOne(s.items, 6), card = { id: "c1", meal: { id: "m1", title: s.title, items: one, portion: 197.7, savedAt: NOW, for: 6 }, status: "eaten", taste: "", notes: "", createdAt: NOW } as unknown as Feedback;
  assert.equal(followed(card, one, s.title, 6), null);
  const f5 = followed(card, forOne(s.items, 5), s.title, 5)!; assert.equal(f5.meal.for, 5); assert.equal(followed(card, s.items, s.title, 1)!.meal.for, undefined);
  const o = placeEaten(st({ items: [], feedback: [card] }), "c1", (x) => x.slice(0, 10)); assert.equal(portionsOn(o), 6); assert.deepEqual(o.items.map((i) => i.grams), [450, 90, 180, 466]);
  assert.deepEqual(wholeOf(card.meal).map((i) => i.grams), [450, 90, 180, 466]);
  const d = mealsOfMine(st({ items: [], feedback: [card] }), {}, "2026-11-15")[0], b = placeDish(st({ items: [], feedback: [card] }), d, id); assert.equal(portionsOn(b), 6); assert.deepEqual(b.items.map((i) => i.grams), [450, 90, 180, 466]);
  // only looked at, it makes no new item
  assert.equal(startNew({ ...b, feedback: [card] }, { did: "dish", now: LATER, newId: id }).meals.length, 0);
});
test("DT356: the plate goes aside for a cook and comes back with 6", () => {
  const s = six({ cook: { id: "c", startedAt: NOW, title: "Soup", stage: "make", plate: { items: [it("s", "Soup", 200)], title: "Soup", portion: null }, inView: false, ui: {} } } as unknown as Partial<PilotState>);
  const inCook = swapIn(s); assert.equal(portionsOn(inCook), 1); assert.equal(portionsOn(swapOut(inCook)), 6);
});
test("DT356: the meal on the Plate is one tile for its 6 portions", () => {
  const d = mealsOfMine(six(), {}, "2026-11-15")[0]; assert.equal(d.last.meal.makes?.n, 6); assert.equal(d.last.meal.portion, 198);
});
test("DT356 AC5: a red line judges the amount for each one, and says both", () => {
  const f = food("cas", "Casein protein", 360, 80);
  assert.ok(portionLine(f, 90)); assert.equal(portionLine(f, 90, 1, 6), null);
  assert.match(portionLine(f, 360, 1, 6)!, /^360 g for 6 is 60 g each\. A portion of casein protein is \d+ to \d+ g\.$/);
});
