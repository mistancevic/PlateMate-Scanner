// DT386 (0.4.21, board Stories346; product model 3.11): a meal in a slot is one meal
import test from "node:test";
import assert from "node:assert/strict";
import { aggregate, density, freshState, type Ingredient, type Meal, type PilotState } from "./pilot";
import { REFERENCE, referenceFood } from "./reference";
import { STARTERS, batchUse, exactOf, fitOf, fromMeal, plannedPortion, refreshPlanned, sumOf, withDish, withoutDish, withPieces, type PlannedMeal } from "./planned";
import { recordOfPlanned } from "./slotState";
import { entryOfPlate, entrySig, isRecipeAsIs, openOf, placeSlot, plateOfSlot, recordFollows, syncSlot, plateSigOf } from "./slotPlate";
import { startNew, together } from "./onePlate";
import { shoppingList } from "./shopping";

let k = 0; const id = () => `n${k++}`;
const of = (food: string, grams: number, i = food): Ingredient => ({ id: i, food: referenceFood(REFERENCE.find((r) => r.id === food)!, null, () => food), grams, locked: false });
const rec = (o: Partial<Meal> = {}): Meal => ({ id: "r1", title: "Chicken pot", items: [of("chicken-breast", 600), of("rice-white-cooked", 800), of("broccoli", 400)], portion: 450, savedAt: "2026-12-01T10:00:00Z", makes: { n: 4, unit: "portions" }, steps: ["Cook"], ...o } as Meal);
const one = rec({ id: "r2", title: "Chicken bowl", makes: undefined, items: [of("chicken-breast", 150), of("rice-white-cooked", 200)], portion: 350 });
const st = (o: Partial<PilotState> = {}): PilotState => ({ ...freshState(), meals: [rec(), one], items: [], feedback: [], ...o } as PilotState);
const plateMeal = (items: Ingredient[], title = "Dinner bowl"): PlannedMeal => { const a = aggregate(items); return { title, kcal: Math.round(a.calories!), protein: Math.round(a.protein!), source: "plate", items, portion: items.reduce((n, i) => n + i.grams, 0) }; };
const at = { date: "2026-12-22", slotId: "dinner" };
const own = plateMeal([of("chicken-breast", 180), of("rice-white-cooked", 80), of("olive-oil", 10)]);
const grams = (xs: Ingredient[]) => xs.map((i) => Math.round(i.grams));
const kcal = (xs: Ingredient[]) => Math.round(aggregate(xs).calories!);

test("AC1, AC2, AC4: the meal is on the Plate as itself, and writing it back gives the same meal", () => {
  const s = placeSlot(st(), at, own, 0, id);
  assert.deepEqual(grams(s.items), [180, 80, 10]);
  assert.equal(s.plannedAt!.slotId, "dinner"); assert.equal(s.plannedAt!.was, null);
  assert.equal(s.meals.length, 2, "nothing new in My recipes");
  assert.equal(plateSigOf(s), s.plannedAt!.open!.sig, "opened, nothing is mine yet");
  assert.equal(entrySig(entryOfPlate(own, s.items, "Dinner bowl", s.meals)), entrySig(own));
  assert.deepEqual(s.items.map((i) => i.id), own.items!.map((i) => i.id), "its foods keep their ids, for the clock");
});
test("AC3: a change is the slot's meal, with its numbers from the foods", () => {
  const s = placeSlot(st(), at, own, 0, id), items = s.items.map((i) => (i.food.id === own.items![1].food.id ? { ...i, grams: 150 } : i));
  const e = entryOfPlate(own, items, "Dinner bowl", s.meals);
  assert.deepEqual(grams(e.items!), [180, 150, 10]); assert.equal(e.kcal, kcal(items)); assert.equal(e.mealId, undefined); assert.equal(e.title, "Dinner bowl");
});
test("AC9: a recipe that makes 4 stands as 1 of 4; a change is for this meal only and an edit of the recipe leaves it alone", () => {
  const r = rec(), m = withPieces(fromMeal(r, "mine"), 1), s = placeSlot(st(), at, m, 0, id);
  assert.deepEqual([s.items[0].dish!.n, s.items[0].dish!.of], [1, 4]); assert.deepEqual(grams(s.items), [150, 200, 100]);
  const back = entryOfPlate(m, s.items, r.title, s.meals); assert.equal(back.mealId, "r1"); assert.equal(back.servings, 4); assert.equal(back.amount, 1); assert.equal(back.own, undefined); assert.equal(back.kcal, m.kcal);
  const two = entryOfPlate(m, s.items.map((i) => ({ ...i, grams: i.grams * 2 })), r.title, s.meals); assert.equal(two.amount, 2); assert.equal(two.own, undefined);
  const e = entryOfPlate(m, s.items.map((i, j) => (j === 1 ? { ...i, grams: 250 } : i)), r.title, s.meals);
  assert.equal(e.mealId, "r1"); assert.equal(e.own, 1); assert.equal(e.servings, undefined); assert.deepEqual(grams(e.items!), [150, 250, 100]);
  assert.equal(isRecipeAsIs(m, r), true); assert.equal(isRecipeAsIs(e, r), false);
  const p = { [at.date]: { dinner: e } }, edited = { ...r, items: [of("chicken-breast", 400), of("rice-white-cooked", 900)] };
  assert.equal(refreshPlanned(p, [edited], at.date)[at.date].dinner, e);
  assert.deepEqual(batchUse(p, "r1", at.date), [{ date: at.date, slot: "dinner", n: 1 }]);
  assert.deepEqual(grams(r.items), [600, 800, 400], "the recipe is as it was");
});
test("AC12: a starter, a meal of two dishes and a meal whose recipe is gone", () => {
  const s0 = STARTERS.find((x) => x.title === "Chicken, rice and greens")!, a = placeSlot(st(), at, s0, 0, id);
  assert.equal(kcal(a.items), s0.kcal); assert.equal(entryOfPlate(s0, a.items, s0.title, a.meals).source, "starter");
  const both = withDish(withPieces(fromMeal(rec(), "mine"), 1), own), b = placeSlot(st(), at, both, 0, id);
  assert.equal(kcal(b.items), aggregate(both.items!).calories && kcal(both.items!)); assert.deepEqual([...new Set(b.items.map((i) => i.dish!.title))], ["Chicken pot", "Dinner bowl"]);
  const e = entryOfPlate(both, b.items.map((i) => (i.food.id === own.items![2].food.id ? { ...i, grams: 20 } : i)), both.title, b.meals);
  assert.equal(e.dishes!.length, 2); assert.equal(e.dishes![0].mealId, "r1"); assert.equal(e.title, "Chicken pot + Dinner bowl"); assert.ok(Math.abs(e.kcal - both.kcal - 88) < 4);
  assert.equal(entryOfPlate(both, b.items, both.title, b.meals).kcal, both.kcal);
  const gone = fromMeal(rec({ id: "deleted" }), "mine"), c = placeSlot(st(), at, withPieces(gone, 1), 0, id);
  assert.equal(kcal(c.items), withPieces(gone, 1).kcal, "one portion, not the whole pot");
  const f = entryOfPlate(withPieces(gone, 1), c.items.slice(1), gone.title, c.meals); assert.equal(f.title, "Chicken pot"); assert.equal(f.kcal, kcal(c.items.slice(1)));
});
test("a meal stored by 0.4.20 with its portion's foods next to the recipe's count opens at what I eat", () => {
  const its = rec().items.map((i) => ({ ...i, grams: i.grams / 4 })), old: PlannedMeal = { ...fromMeal(rec(), "mine"), items: its, kcal: kcal(its) };
  assert.equal(kcal(plateOfSlot(old, [rec()], id)), old.kcal);
});
test("the plan changes under the plate: the Plate follows; the slot empty or another meal: the plate keeps its foods", () => {
  const s = placeSlot(st(), at, fromMeal(one, "mine"), 0, id), m = s.plannedAt!.open!.held, plan = (x?: PlannedMeal) => (x ? { [at.date]: { dinner: x } } : {});
  assert.equal(syncSlot(s, plan(m), id), s);
  assert.equal(syncSlot(s, plan({ ...m, cooked: "c1" }), id), s, "its cook moves nothing");
  const fitted = syncSlot(s, plan({ ...m, amount: 1.5, kcal: Math.round(m.kcal * 1.5), protein: Math.round(m.protein * 1.5) }), id);
  assert.deepEqual(grams(fitted.items), [225, 300]); assert.equal(syncSlot(fitted, plan({ ...m, amount: 1.5 }), id), fitted);
  for (const p of [plan(), plan(own)]) { const n = syncSlot(s, p, id); assert.equal(n.plannedAt, undefined); assert.deepEqual(n.items, s.items); }
});
test("a plate put in the plan by 0.4.20 is linked as it stands; where the two differ the Plate wins, as it did", () => {
  const old = st({ items: own.items!, title: "Dinner bowl", plannedAt: { ...at, was: null, had: 0 } }), plan = { [at.date]: { dinner: own } }, n = syncSlot(old, plan, id);
  assert.equal(n.plannedAt!.open!.sig, plateSigOf(n)); assert.equal(n.items, old.items);
  assert.equal(syncSlot({ ...old, items: own.items!.slice(1) }, plan, id).plannedAt!.open!.sig, "");
});
test("AC6 and R11: a plate of mine is kept as ever; a meal opened from its slot needs no copy", () => {
  const now = "2026-12-22T10:00:00Z", mine = st({ items: [of("skyr", 300), of("oats", 40)] });
  const a = startNew(mine, { did: "dish", dish: "Dinner bowl", join: own.items, meal: null, now, newId: id, quiet: true });
  assert.equal(a.meals.length, 3); assert.ok(a.oldPlate!.say!.kept);
  const placed = placeSlot(a, at, own, 0, id), j = together(placed);
  assert.equal(j.items.length, 5); assert.equal(j.plannedAt!.slotId, "dinner"); assert.equal(j.meals.length, 2, "its Draft goes with it, as before");
  const inMeal = { name: "Dinner", date: at.date, how: "planned" as const }, s = placeSlot(st(), at, own, 0, id);
  const b = startNew(s, { did: "dish", dish: "Lunch", meal: inMeal, now, newId: id, quiet: true }); assert.equal(b.meals.length, 2); assert.equal(b.oldPlate, undefined); assert.equal(b.plannedAt, undefined);
  const c = startNew(s, { did: "slot", meal: inMeal, now, newId: id }); assert.equal(c.meals.length, 2); assert.equal(c.oldPlate!.say!.kept, false); assert.equal(c.oldPlate!.say!.meal!.name, "Dinner");
  assert.equal(startNew(s, { did: "slot", meal: null, now, newId: id }).meals.length, 3, "out of the plan it is kept in My recipes");
});
test("cooked before its time: my change is in the record that waits for the clock", () => {
  const f = { id: "c1", meal: { id: "x", title: "Dinner bowl", items: own.items!, portion: 270, savedAt: "" }, status: "prepared", waits: true, taste: "", notes: "good", photo: "p", createdAt: "" } as any;
  const next = { ...own, items: own.items!.slice(1), cooked: "c1" }, s = recordFollows(st({ feedback: [f] }), next);
  assert.equal(s.feedback[0].meal.items.length, 2); assert.equal(s.feedback[0].notes, "good"); assert.equal((s.feedback[0] as any).photo, "p");
  const eaten = st({ feedback: [{ ...f, waits: undefined, status: "eaten" }] }); assert.equal(recordFollows(eaten, next), eaten);
});
test("AC13: one PD, from the exact numbers of the foods", () => {
  const x = aggregate(own.items!), d = density(x.protein!, x.calories!)!;
  assert.equal(fitOf(own, 8).pd, d); assert.equal(sumOf({ dinner: own }).pd, d); assert.equal(sumOf({ dinner: own }).kcal, own.kcal);
  assert.deepEqual(exactOf({ title: "a", kcal: 640, protein: 52, source: "coach" }), { kcal: 640, protein: 52 });
  assert.deepEqual(exactOf({ ...own, kcal: 300 }), { kcal: 300, protein: own.protein }, "stored numbers that are not its foods' stay");
  assert.equal(openOf(own, { title: "Dinner bowl", items: own.items! }).slot, undefined);
});
test("a recipe renamed on its page: the plate that is its meal takes the name, and nothing is mine by that", () => {
  const s = placeSlot(st(), at, fromMeal(one, "mine"), 0, id), n = syncSlot(s, { [at.date]: { dinner: { ...s.plannedAt!.open!.held, title: "Noon bowl" } } }, id);
  assert.equal(n.title, "Noon bowl"); assert.equal(n.plannedAt!.open!.sig, plateSigOf(n)); assert.equal(entryOfPlate(n.plannedAt!.open!.held, n.items, n.title, n.meals).title, "Noon bowl");
});
test("a meal I changed is counted as mine: two dishes, taken apart, and in its record", () => {
  const r = rec(), s = placeSlot(st(), at, withPieces(fromMeal(r, "mine"), 1), 0, id), e = entryOfPlate(withPieces(fromMeal(r, "mine"), 1), s.items.map((i, j) => (j ? i : { ...i, grams: 90 })), r.title, s.meals);
  const both = withDish(e, own); assert.equal(both.dishes![0].own, 1); assert.equal(withoutDish(both, 1)!.own, 1);
  assert.equal(recordOfPlanned(e, null, { card: "c", meal: "m" }, "").own, true); assert.equal(recordOfPlanned(both, 0, { card: "c", meal: "m" }, "").own, true); assert.equal(recordOfPlanned(own, null, { card: "c", meal: "m" }, "").own, undefined);
});
test("my portion of a recipe that makes 4, planned from its page, stays my portion (0.4.20 turned it into another one at the next look)", () => {
  const r = rec(), share = r.items.map((i) => ({ ...i, grams: i.grams * 0.35 })), m: PlannedMeal = { title: r.title, kcal: kcal(share), protein: Math.round(aggregate(share).protein!), source: "mine", mealId: "r1", items: share, portion: 630 }, p = { [at.date]: { dinner: m } };
  assert.equal(refreshPlanned(p, [r], at.date), p, "nothing to change");
  // as 0.4.20 left it in the plan: the count and the numbers of one portion over my foods. The foods are what I planned
  const f = fromMeal(r, "mine"), broken: PlannedMeal = { ...m, kcal: f.kcal, protein: f.protein, servings: 4, unit: "portions" }, back = refreshPlanned({ [at.date]: { dinner: broken } }, [r], at.date)[at.date].dinner;
  assert.equal(back.kcal, m.kcal); assert.equal(back.servings, undefined); assert.deepEqual(back.items, share);
  assert.equal(kcal(plateOfSlot(back, [r], id)), m.kcal);
  // a recipe planned by its count is not touched
  const q = { [at.date]: { dinner: withPieces(f, 2) } }; assert.equal(refreshPlanned(q, [r], at.date), q);
});
test("a portion's foods next to the recipe's count are counted as they are, not a share of them", () => {
  const its = rec().items.map((i) => ({ ...i, grams: i.grams / 4 })), old: PlannedMeal = { ...fromMeal(rec(), "mine"), items: its, kcal: kcal(its) };
  assert.equal(kcal(plannedPortion(old, "x", "")!.items), old.kcal);
});
test("the shopping list buys my portion as it is, not a share of it", () => {
  const its = rec().items.map((i) => ({ ...i, grams: i.grams / 4 })), old: PlannedMeal = { ...fromMeal(rec(), "mine"), items: its, kcal: kcal(its) };
  const l = shoppingList({ [at.date]: { dinner: old } }, [at.date]); assert.ok(l.lines.reduce((n, x) => n + x.grams, 0) > 200, JSON.stringify(l.lines.map((x) => [x.name, x.grams])));
});
