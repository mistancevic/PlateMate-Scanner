// DT401 (0.4.28, board Stories351; Coach Milan, Go 27 December 2026, 21:04; product model 3.14): Recipes holds every meal and recipe
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { freshState, parseState, type Feedback, type Food, type Ingredient, type Meal, type PilotState } from "./pilot";
import { keepPlate, sayLine, startNew, undoNew, endNotes } from "./onePlate";
import { bringMealsHome, emptiedAway, mealsOfMine, opensOnPlate, placeDish, placeEaten, placeOwn, slotAhead } from "./mealsOfMine";
import { openRbFromPlate, closeRb, saveRb } from "./recipeBuilder";
import { kitchenMark } from "./recipeMark";
import { cardsOfRecipe, cookedCardsOf } from "./carry";
import { tidyCooks, snapOf, startCook, saveCookForLater, withSnap } from "./cooking";
import { recordOf, followed } from "./dishes";
import { autoTitleOf } from "./plateRecipe";
import { dishKey } from "./dishKey";
import { changes, merge, type Known, type Remote, type Up, type Del } from "./records";
import type { Planned, PlannedMeal } from "./planned";

const seed = JSON.parse(readFileSync(new URL("../tests/flows/seed.json", import.meta.url), "utf8"));
const food = (re: RegExp): Food => ({ ...seed.foods.find((f: any) => re.test(f.name)), photo: undefined, photos: undefined });
const it = (id: string, f: Food, grams: number, x: Partial<Ingredient> = {}): Ingredient => ({ id, food: f, grams, locked: false, ...x });
const chicken = food(/^Chicken breast/), rice = food(/^Rice/), eggs = food(/^Eggs/), oats = food(/^Oats/);
const soup: Meal = { id: "m-soup", title: "Lentil soup", items: [it("l1", eggs, 120), it("l2", oats, 60)], portion: 180, savedAt: "2026-10-20T10:00:00Z", steps: ["Simmer."] };
const PHOTO = "data:image/jpeg;base64," + "A".repeat(3000), AT = "2026-12-27T11:50:00.000Z", NOW = "2026-12-27T12:05:00.000Z", TODAY = "2026-12-27";
let n = 0; const newId = () => `id-${++n}`;
const ok = (s: PilotState): PilotState => parseState(JSON.stringify(s));
// two states read the same, whatever is written as undefined in one of them
const same = (a: unknown, b: unknown, m?: string) => assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), m);
const base = (x: Partial<PilotState> = {}): PilotState => ok({ ...freshState(), foods: [chicken, rice, eggs, oats], meals: [structuredClone(soup)], title: "Chicken and rice", items: [it("c1", chicken, 150), it("c2", rice, 180)], plateAt: AT, ...x });
const burger = (x: Partial<Feedback> = {}): Feedback => ({ id: "fb1", status: "eaten", createdAt: "2026-12-25T18:40:00.000Z", taste: "DaaM good", notes: "Too much salt.", slot: { date: "2026-12-25", slotId: "dinner", name: "Dinner", time: "19:40" }, meal: { id: "ml1", title: "Burger and fries", items: [it("z1", eggs, 150), it("z2", oats, 80)], portion: 230, savedAt: "2026-12-25T18:40:00.000Z" }, ...x } as Feedback);
const slot = (m: Partial<PlannedMeal>, date = TODAY, id = "dinner"): Planned => ({ [date]: { [id]: { title: "Chicken and rice", kcal: 400, protein: 40, source: "plate", items: [it("p1", chicken, 150), it("p2", rice, 180)], portion: 330, ...m } as PlannedMeal } });
const names = (s: PilotState, pl: Planned = {}) => mealsOfMine(s, pl, TODAY).filter((d) => !d.recipe).map((d) => `${d.title}:${d.from.is}`);

test("AC1: a meal from its first food, named from its foods; a title alone is none", () => {
  assert.deepEqual(names(base({ items: [it("a", chicken, 150)], title: "" })), [`${autoTitleOf([it("a", chicken, 150)])}:plate`]);
  assert.deepEqual(names(base({ items: [], title: "My dinner" })), []);
  // a recipe of mine on the Plate as it stands is that recipe, not one more meal
  assert.deepEqual(names(base({ items: structuredClone(soup.items), title: "Lentil soup" })), []);
});
test("AC2: + New: the Plate is empty, the meal is in Recipes, the line says so; Undo brings it back as it was", () => {
  const s0 = base({ platePhoto: PHOTO }), s = ok(startNew(s0, { did: "new", now: NOW, newId }));
  assert.equal(s.items.length, 0); assert.equal(s.meals[0].title, "Chicken and rice"); assert.equal(s.meals[0].photo, PHOTO);
  assert.equal(sayLine(s.oldPlate!), "You started a new plate. The meal that was on the Plate is in Recipes.");
  const back = undoNew(s); same(back.items, s0.items); assert.equal(back.title, s0.title); assert.equal(back.platePhoto, PHOTO); assert.deepEqual(back.meals.map((m) => m.id), ["m-soup"]); assert.equal(back.oldPlate, undefined);
  // the line goes with the first food; a title with no food is no meal; an item I changed since stays with Undo
  assert.equal(endNotes(s, { ...s, items: [it("n", oats, 40)] }).oldPlate, undefined);
  assert.equal(startNew(base({ items: [] }), { did: "new", now: NOW, newId }).title, ""); assert.equal(startNew(base({ items: [] }), { did: "new", now: NOW, newId }).meals.length, 1);
  assert.equal(undoNew({ ...s, meals: s.meals.map((m) => (m.draft ? { ...m, title: "Mine" } : m)) }).meals.length, 2);
  // a photo with no foods yet comes back too, and the line does not say it is a meal
  const ph = startNew(base({ items: [], title: "", photo: { image: PHOTO, at: AT } }), { did: "new", now: NOW, newId }); assert.equal(sayLine(ph.oldPlate!), "You started a new plate."); assert.equal(undoNew(ph).photo?.image, PHOTO);
});
test("AC2: a tap on it opens it as I left it, and leaving it again makes no second one; a change goes into it", () => {
  const s = startNew(base({ platePhoto: PHOTO }), { did: "new", now: NOW, newId }), m = s.meals[0], on = ok(placeOwn(s, m));
  assert.deepEqual(on.items.map((i) => [i.food.id, i.grams]), [[chicken.id, 150], [rice.id, 180]]); assert.equal(on.title, "Chicken and rice"); assert.equal(on.platePhoto, PHOTO); assert.equal(on.ofMeal?.id, m.id);
  const again = startNew(on, { did: "new", now: NOW, newId }); assert.equal(again.meals.length, 2); same(again.meals[0], m, "only looked at, nothing is written");
  const more = startNew({ ...on, items: [...on.items, it("x", oats, 30)], title: "Chicken bowl" }, { did: "new", now: NOW, newId });
  assert.equal(more.meals.length, 2); assert.equal(more.meals[0].id, m.id); assert.equal(more.meals[0].items.length, 3); assert.equal(more.meals[0].title, "Chicken bowl"); assert.equal(more.meals[0].photo, PHOTO); ok(more);
});
test("AC2, AC13: optional foods, parts and spices stay with a meal I leave, and are there when I open it", () => {
  const s0 = base({ items: [it("c1", chicken, 150, { part: "Bowl" }), it("c2", rice, 180, { part: "Bowl" })], optional: [{ id: "o1", name: "Oats", grams: 30, food: oats, part: "Topping", note: "to sprinkle" }], leftOut: [{ part: "Side", items: [it("e1", eggs, 60)] }], cooking: ["Cumin"], cookingFor: [chicken.id] });
  const s = ok(startNew(s0, { did: "new", now: NOW, newId })), m = s.meals[0], on = ok(placeOwn(s, m));
  assert.deepEqual(m.optional?.map((o) => [o.name.split(",")[0], o.grams, o.part]), [["Oats", 30, "Topping"], [eggs.name.split(",")[0], 60, "Side"]]); assert.deepEqual(m.cooking, ["Cumin"]);
  assert.deepEqual(on.optional?.map((o) => [o.grams, o.part]), [[30, "Topping"], [60, "Side"]]); assert.deepEqual(on.items.map((i) => i.part), ["Bowl", "Bowl"]); assert.deepEqual(on.cooking, ["Cumin"]);
  same(ok(startNew(on, { did: "new", now: NOW, newId })).meals[0], m, "only looked at, nothing is written");
  const less = ok(startNew({ ...on, optional: on.optional!.slice(0, 1) }, { did: "new", now: NOW, newId })).meals[0]; assert.equal(less.id, m.id); assert.equal(less.optional?.length, 1);
});
test("AC4: in a slot there is no copy and no line; its photo goes with it", () => {
  const planned = startNew(base({ plannedAt: { date: TODAY, slotId: "dinner", was: null, had: 0 } }), { did: "dish", meal: { name: "Dinner", date: TODAY, how: "planned" }, now: NOW, newId });
  assert.equal(planned.oldPlate, undefined); assert.equal(planned.meals.length, 1);
  const pic = startNew(base({ platePhoto: PHOTO, plannedAt: { date: TODAY, slotId: "dinner", was: null, had: 0 } }), { did: "dish", meal: { name: "Dinner", date: TODAY, how: "planned" }, now: NOW, newId });
  assert.equal(pic.oldPlate, undefined); assert.equal(pic.meals[0].photo, PHOTO, "the plan holds no photo, so an item keeps it");
  const f = burger({ photo: undefined }), ate = startNew({ ...base({ platePhoto: PHOTO, items: f.meal.items, title: f.meal.title }), feedback: [f], recorded: { cardId: "fb1", date: "2026-12-25", slot: "Dinner", at: f.createdAt, live: true } }, { did: "dish", meal: { name: "Dinner", date: "2026-12-25", how: "eaten" }, now: NOW, newId });
  assert.equal(ate.feedback[0].photo, PHOTO); assert.equal(ate.meals.length, 1);
});
test("a meal changed on the Plate is always one the store accepts, with grams that round up too", () => {
  const s = startNew(base(), { did: "new", now: NOW, newId }), m = s.meals[0];
  const t = startNew({ ...placeOwn(s, m), items: [it("a", chicken, 100.6), it("b", rice, 0.2)] }, { did: "new", now: NOW, newId }); assert.equal(ok(t).meals.length, 2);
  const g = openRbFromPlate({ ...placeOwn(s, m), items: [it("a", chicken, 100.6)] }, { now: NOW, newId, name: "X" }); assert.equal(ok(g).meals.length, 2);
});
test("AC5: planned, eaten or taken out of the Plan, it is one tile, wherever it is", () => {
  const empty = base({ items: [], title: "" });
  assert.deepEqual(names(empty, slot({})), ["Chicken and rice:slot"]);
  assert.deepEqual(names({ ...empty, feedback: [burger()] }), ["Burger and fries:eaten"]);
  const out = { ...burger(), id: "o1", status: "not-used", outOf: { date: TODAY, slotId: "dinner" }, slot: undefined } as unknown as Feedback;
  assert.deepEqual(names({ ...empty, feedback: [out] }), ["Burger and fries:out"]);
  // eaten twice, planned once more and on the Plate: one tile
  const s = { ...base({ items: structuredClone(burger().meal.items), title: "Burger and fries" }), feedback: [burger(), burger({ id: "fb2", createdAt: "2026-12-26T18:40:00.000Z" })] };
  const all = mealsOfMine(s, slot({ title: "Burger and fries", items: burger().meal.items }), TODAY); assert.equal(all.length, 1); assert.equal(all[0].n, 2);
  // a day gone by, a skipped one, a recipe and an idea of Chef Mealan's in the Plan give no tile of their own
  for (const pl of [slot({}, "2026-12-20"), slot({ skipped: true }), slot({ mealId: "m-soup", source: "mine" }), slot({ source: "starter" })]) assert.deepEqual(names(empty, pl), []);
  // planned from an item of mine: the item's tile only
  const m: Meal = { ...soup, id: "m1", title: "Chicken and rice", items: [it("p1", chicken, 150), it("p2", rice, 180)], steps: [] };
  assert.deepEqual(names({ ...empty, meals: [m] }, slot({ mealId: "m1" })), []); assert.deepEqual(slotAhead(m, slot({ mealId: "m1" }), TODAY), { date: TODAY, slotId: "dinner" }); assert.equal(slotAhead(m, slot({ mealId: "m1" }, "2026-12-20"), TODAY), null);
});
test("AC6: one I ate opens with its foods in no slot; only looking makes nothing new", () => {
  const s0 = { ...base({ items: [], title: "" }), feedback: [burger({ photo: PHOTO })] }, d = mealsOfMine(s0, {}, TODAY)[0], on = ok(placeDish(s0, d, newId));
  assert.equal(on.title, "Burger and fries"); assert.equal(on.platePhoto, PHOTO); assert.equal(on.recorded, undefined); assert.equal(on.plannedAt, undefined); assert.equal(recordOf(on.feedback, on), null, "it is not that day's meal");
  const left = startNew(on, { did: "new", now: NOW, newId }); assert.equal(left.meals.length, 1); same(left.feedback, ok(s0).feedback);
  assert.equal(startNew(on, { did: "dish", now: NOW, newId }).oldPlate, undefined, "and nothing is said");
  const changed = startNew({ ...on, items: [on.items[0], { ...on.items[1], grams: 200 }] }, { did: "new", now: NOW, newId }); assert.equal(changed.meals.length, 2, "changed, it is a meal of its own"); same(changed.feedback, ok(s0).feedback);
});
test("AC7: Make a recipe: no steps yet is a meal, the first step makes it a recipe, on one tile", () => {
  const s0 = { ...base({ items: [], title: "" }), feedback: [burger()] }, on = placeDish(s0, mealsOfMine(s0, {}, TODAY)[0], newId);
  const rb = openRbFromPlate(on, { now: NOW, newId, name: "Burger and fries" }), r0 = rb.meals.find((m) => m.id === rb.builder!.recipeId)!;
  assert.ok(opensOnPlate(r0)); assert.equal(opensOnPlate({ ...r0, makes: { n: 8, unit: "sarmas" } }), false); assert.equal(r0.fromMeal?.at, NOW);
  assert.deepEqual(names(rb), [], "the meal and its recipe are one tile");
  const home = saveRb({ ...rb, items: [it("h1", chicken, 180), it("h2", rice, 80)], steps: ["Form a patty."] }, NOW, newId), r = home.meals.find((m) => m.id === r0.id)!;
  assert.equal(opensOnPlate(r), false); assert.equal(r.items.length, 2); assert.deepEqual(names(closeRb(home, NOW, newId)), []);
  // a meal of my recipes grows in place: the same item, no copy, and the plate it came from does not write over it
  const mine = startNew(base(), { did: "new", now: NOW, newId }), g = openRbFromPlate(placeOwn(mine, mine.meals[0]), { now: NOW, newId, name: "Chicken and rice" });
  assert.equal(g.builder!.recipeId, mine.meals[0].id); assert.equal(g.meals.length, 2);
  const steps = closeRb(saveRb({ ...g, items: [it("q", oats, 90)], steps: ["Cook."] }, NOW, newId), NOW, newId), grown = steps.meals.find((m) => m.id === mine.meals[0].id)!;
  assert.equal(grown.draft, undefined); assert.equal(steps.items.length, 2, "my plate waited"); same(startNew(steps, { did: "new", now: NOW, newId }).meals.find((m) => m.id === grown.id), grown); ok(steps);
});
test("AC8: what I ate stays and is no cook of the recipe; a new name or other foods do not lose it; an older recipe keeps its mark", () => {
  const f = burger(), r: Meal = { ...soup, id: "r1", title: "My burger", items: [it("h1", chicken, 180)], savedAt: NOW, fromMeal: { key: dishKey(f.meal), title: "Burger and fries", at: NOW } };
  assert.equal(kitchenMark(r, [f]).cooked, false); assert.equal(cardsOfRecipe(r, [f]).length, 1); assert.equal(cookedCardsOf(r, [f]).length, 0);
  const cook = burger({ id: "c2", recipeId: "r1", createdAt: "2026-12-28T18:00:00.000Z" }); assert.equal(kitchenMark(r, [f, cook]).cooked, true);
  const older: Meal = { ...r, title: "Burger and fries", fromMeal: { key: dishKey(f.meal), title: "Burger and fries" } }; assert.equal(kitchenMark(older, [f]).cooked, true); assert.equal(cardsOfRecipe({ ...older, title: "My burger" }, [f]).length, 0);
  // on the Plate in its slot, a change goes into that meal and nowhere else
  const s = ok(placeEaten({ ...base({ items: [], title: "", meals: [r] }), feedback: [f] }, "fb1", (d) => d.slice(0, 10))), c = recordOf(s.feedback, s)!;
  assert.equal(c.id, "fb1"); assert.equal(followed(c, s.items, s.title), null, "opened, nothing is written"); assert.equal(followed(c, [s.items[0]], s.title)!.meal.items.length, 1); assert.deepEqual(names(s), []);
});
test("AC10, AC11: Drafts and plates of 0.4.27 are meals, each with all it had; none runs out, the ninth pushes none out", () => {
  const later = Array.from({ length: 11 }, (_, k) => ({ id: `l${k}`, at: "2026-11-01T10:00:00.000Z", kind: "plate" as const, plate: { items: [it(`a${k}`, chicken, 100 + k)], title: `Plate ${k}`, portion: null, ...(k === 3 ? { platePhoto: PHOTO } : {}) } }));
  const none = { id: "z", at: AT, kind: "plate" as const, plate: { items: [it("zz", chicken, 0)], title: "No grams yet", portion: null } }, wait = { id: "w", at: AT, kind: "plate" as const, plate: { items: [it("ww", rice, 90)], title: "Photo on its way", portion: null, photo: { image: "pf:abc", at: AT } } };
  const drafts: Meal[] = [{ ...soup, id: "d1", title: "Skyr", steps: [], draft: true }, { ...soup, id: "d2", title: "Stew", draft: true }];
  const s0 = base({ items: [], title: "", meals: [...drafts, structuredClone(soup)], later: [...later, none, wait] as any }), s = ok(bringMealsHome(tidyCooks(s0, new Date("2026-12-27T12:00:00Z"))));
  for (let k = 0; k < 11; k++) { const m = s.meals.find((x) => x.title === `Plate ${k}`)!; assert.equal(m.items[0].grams, 100 + k); if (k === 3) assert.equal(m.photo, PHOTO); }
  assert.deepEqual(s.later!.map((x) => x.id), ["z", "w"]); assert.deepEqual(names(s).sort(), ["No grams yet:later", "Photo on its way:later"]);
  assert.ok(opensOnPlate(s.meals.find((m) => m.id === "d1")!)); assert.equal(s.meals.find((m) => m.id === "d2")!.draft, undefined);
  assert.equal(bringMealsHome(s), s, "a second time nothing is made"); assert.deepEqual({ ...snapOf(s), title: "" }, { ...snapOf(s0), title: "" });
});
test("AC12: Empty plate takes a meal with no date out of Recipes; one I ate or planned stays", () => {
  const s = startNew(base(), { did: "new", now: NOW, newId }), on = placeOwn(s, s.meals[0]);
  assert.equal(emptiedAway(on, on.ofMeal, {}, TODAY).meal?.id, s.meals[0].id); assert.equal(emptiedAway(on, on.ofMeal, slot({ mealId: s.meals[0].id }), TODAY).meal, null);
  assert.equal(emptiedAway({ ...on, feedback: [burger({ meal: { ...burger().meal, title: "Chicken and rice", items: on.items } })] }, on.ofMeal, {}, TODAY).meal, null);
  const out = { ...burger(), id: "o1", status: "not-used", outOf: { date: TODAY, slotId: "dinner" }, slot: undefined } as unknown as Feedback, s2 = { ...base({ items: [], title: "" }), feedback: [out, burger()] }, o = { dish: "k", out: ["o1", "fb1"] };
  assert.deepEqual(emptiedAway(s2, o, {}, TODAY).cards.map((c) => c.id), ["o1"], "never a meal I ate");
});
test("a cook that was started keeps its rules: it waits, eight of them, 7 days", () => {
  let s = base(); for (let k = 0; k < 10; k++) s = saveCookForLater(startCook({ ...s, items: [it(`k${k}`, oats, 50)] }, { title: `Cook ${k}` }), AT);
  assert.equal(s.later!.filter((x) => x.kind === "cook").length, 8); assert.equal(tidyCooks(s, new Date("2027-01-10T12:00:00Z")).later!.length, 0);
});

// ---- through an account in memory and a second phone (AC13, AC14) ----
function account() {
  const db: Record<string, Map<string, any>> = { foods: new Map(), recipes: new Map(), cards: new Map() };
  return { write(ups: Up[], dels: Del[]) { for (const u of ups) db[u.kind].set(u.id, { id: u.id, data: structuredClone(u.data), at: u.at }); for (const d of dels) db[d.kind].set(d.id, { id: d.id, data: null, at: d.at, deletedAt: d.deletedAt ?? d.at, bin: d.bin ?? null }); },
    read(): Remote { return { foods: [...db.foods.values()], recipes: [...db.recipes.values()], cards: [...db.cards.values()] } as Remote; }, n: () => db.recipes.size };
}
function phone(acc: ReturnType<typeof account>, s: any) {
  const p = { s, known: {} as Known, last: "" };
  return Object.assign(p, { sync(now: string) { const m = merge(p.s, acc.read(), p.known, p.last || now); p.s = m.state; p.known = m.known; const c = changes(p.s, p.known, now, true); acc.write(c.ups, c.dels); p.known = c.next; },
    edit(now: string, f: (s: PilotState) => PilotState) { p.s = f(p.s); p.last = now; } });
}
test("AC13, AC14: two phones open this version with the same stored plates: one meal of each, all recipes and meals there; a meal left on one is on the other", () => {
  const later = [{ id: "l1", at: AT, kind: "plate" as const, plate: { items: [it("a", chicken, 120)], title: "Waiting", portion: null } }], stored = () => ({ ...base({ later: structuredClone(later) as any }), feedback: [burger()] });
  const acc = account(), a = phone(acc, stored()), b = phone(acc, stored()); a.sync("2026-12-27T12:00:00"); b.sync("2026-12-27T12:00:30");
  a.edit("2026-12-27T12:01:00", bringMealsHome); b.edit("2026-12-27T12:01:01", bringMealsHome); a.sync("2026-12-27T12:01:10"); b.sync("2026-12-27T12:01:20"); a.sync("2026-12-27T12:01:30");
  for (const p of [a, b]) { assert.deepEqual(p.s.meals.map((m: Meal) => m.title).sort(), ["Lentil soup", "Waiting"]); assert.equal(p.s.feedback.length, 1); same(p.s.meals.find((m: Meal) => m.id === "m-soup").items, ok(base()).meals[0].items); }
  assert.equal(acc.n(), 2);
  a.edit("2026-12-27T12:02:00", (s) => startNew(s, { did: "new", now: NOW, newId })); a.sync("2026-12-27T12:02:10"); b.sync("2026-12-27T12:02:20");
  assert.ok(b.s.meals.some((m: Meal) => m.title === "Chicken and rice")); ok(ok(b.s)); void withSnap; void keepPlate;
});
