// DT397 (0.4.25, board Stories349; product model 3.12, R4): what a change makes of a recipe of mine, as plain state.
import { test } from "node:test";
import assert from "node:assert/strict";
import { closeRb, foodsWere, keepBothRb, openRb, reopenRb, saveRb, undoKeepBoth } from "./recipeBuilder";
import { changedToday, dayOf, mainFoods, mainGone, nameInPlace, sameFood, twoFoods, undoToday } from "./recipeCorrect";
import { fromMeal, refreshPlanned } from "./planned";
import { dishNameFor } from "./recipeDiff";
import { changes, merge, forgetLost, clean, type Known, type Remote, type Up, type Del } from "./records";

const food = (id: string, name: string, calories: number, protein: number, more: any = {}) => ({ id, name, calories, protein, fats: 1, carbs: 10, fiber: 0, ...more });
const beef = food("beef", "Beef mince, cooked", 217, 26.1), beans = food("beans", "Kidney beans, cooked", 127, 8.7), tom = food("tomato", "Tomatoes, chopped", 21, 1.1), onion = food("onion", "Onion", 40, 1.1), oil = food("oil", "Olive oil", 884, 0), salt = food("salt", "Salt", 0, 0), soya = food("soya", "Soya mince, cooked", 110, 17), water = food("water", "Water", 0, 0), shallot = food("shallot", "Shallot", 72, 2.5);
const it = (id: string, f: any, grams: number) => ({ id, food: { ...f }, grams, locked: false }) as any;
const NOW = "2026-12-25T10:00:00.000Z", LATER = "2026-12-26T10:00:00.000Z";
let n = 0; const newId = () => `id${++n}`, x = { now: NOW, newId };
const chili = (more: any = {}) => ({ id: "r1", title: "Beef chili", items: [it("i0", beef, 500), it("i1", beans, 400), it("i2", tom, 400), it("i3", onion, 150), it("i4", oil, 15)], portion: 366, savedAt: "2026-11-10T10:00:00.000Z", steps: ["Add the beef.", "Season with salt."], makes: { n: 4, unit: "portions" }, publish: { title: "Beef chili" }, members: { id: "m" }, ...more }) as any;
const base = (r: any): any => ({ version: 1, goals: {}, foods: [beef, beans, tom, onion, oil, salt, soya, shallot], items: [], meals: [r], feedback: [], preferences: "", title: "", portion: null });
const open = (r: any, s = base(r)) => openRb(s, r, { door: "edit", recipeId: r.id }, x);
const set = (s: any, f: (its: any[]) => any[], now = NOW) => saveRb({ ...s, items: f(s.items) }, now, newId);
const swap = (id: string, f: any) => (its: any[]) => its.map((i) => (i.id === id ? it(`n-${f.id}`, f, i.grams) : i));
const j = (v: any) => JSON.parse(JSON.stringify(v));

test("AC3: a main food gives a third or more of the weight without water, or of the protein", () => {
  assert.deepEqual(mainFoods(chili().items).map((i) => i.food.id), ["beef"]);
  assert.deepEqual(mainFoods([it("a", water, 1000), it("b", oil, 30), it("c", onion, 60), it("d", tom, 300)]).map((i) => i.food.id), ["tomato"], "water does not count");
  assert.deepEqual(mainFoods([it("a", tom, 100), it("b", onion, 100), it("c", beans, 100)]).map((i) => i.food.id), ["tomato", "onion", "beans"], "exactly a third is a main food");
  assert.ok(sameFood(beef as any, food("b2", "Beef mince, 15 % fat, raw", 215, 18) as any), "raw and cooked");
  assert.ok(sameFood(food("p", "Penne", 350, 12) as any, food("q", "Barilla Penne", 350, 12, { brand: "Barilla" }) as any), "another brand");
  assert.ok(!sameFood(food("p", "Milk", 60, 3) as any, food("q", "Coconut milk", 200, 2) as any));
  assert.ok(!sameFood(beef as any, soya as any));
  const raw = food("b2", "Beef mince, raw", 215, 18);
  assert.equal(mainGone(chili().items, swap("i0", raw)(chili().items)), null, "beef raw for beef cooked is a correction");
});

test("AC1, AC9: a food added, a small food swapped or taken out stay in the recipe, its page and its members too", () => {
  let s = set(open(chili()), (i) => [...i, it("s", salt, 3)]);
  assert.deepEqual([s.meals.length, s.meals[0].id, s.meals[0].title, s.meals[0].items.length, s.meals[0].publish, s.meals[0].members], [1, "r1", "Beef chili", 6, { title: "Beef chili" }, { id: "m" }]);
  s = set(s, swap("i3", shallot)); s = set(s, (i) => i.filter((y) => y.food.id !== "oil"));
  assert.deepEqual([s.meals.length, s.meals[0].items.map((i: any) => i.food.id)], [1, ["beef", "beans", "tomato", "shallot", "salt"]]);
  s = saveRb({ ...s, title: "Chili", steps: ["Cook."] }, NOW, newId);
  assert.deepEqual([s.meals.length, s.meals[0].title, s.meals[0].steps], [1, "Chili", ["Cook."]]);
});

test("AC2, AC10: a main food swapped makes Soya chili; the one I opened is as it was, also after a correction and a new name before it", () => {
  const r = chili(); let s = set(open(r), swap("i0", soya));
  assert.deepEqual(s.meals.map((m: any) => m.title), ["Soya chili", "Beef chili"]);
  assert.equal(s.title, "Soya chili"); assert.equal(s.meals[1], r, "untouched, the very same record");
  assert.deepEqual([s.meals[0].publish, s.meals[0].members, s.meals[0].before, s.meals[0].basedOn], [undefined, undefined, undefined, { id: "r1", title: "Beef chili" }]);
  let t: any = saveRb({ ...open(r), title: "My chili", steps: ["Only this."] }, NOW, newId); t = set(t, (i) => [...i, it("s", salt, 3)]); t = set(t, swap("i0", soya));
  assert.equal(t.meals[0].title, "My chili", "a name I gave stays mine");
  assert.deepEqual(j(t.meals[1]), j(r), "its name, foods, amounts and steps are back");
});

test("AC2: a main food taken out, then another added: one new recipe, and its name follows", () => {
  let s = set(open(chili()), (i) => i.filter((y) => y.food.id !== "beef"));
  assert.deepEqual(s.meals.map((m: any) => m.title), ["Beef chili without beef mince", "Beef chili"]);
  s = set(s, (i) => [...i, it("z", soya, 500)]);
  assert.deepEqual(s.meals.map((m: any) => m.title), ["Soya chili", "Beef chili"]);
  s = set(s, (i) => [...i.filter((y) => y.food.id !== "soya"), it("i0", beef, 500)]);
  assert.deepEqual([s.meals.map((m: any) => m.title), s.title, s.builder!.recipeId], [["Beef chili"], "Beef chili", "r1"], "the beef back: one recipe again");
});

test("a name: the new food takes the old one's place; else the name with the new food; never a name already taken", () => {
  assert.deepEqual(twoFoods("Soya mince", "Beef mince"), { neu: "Soya", old: "Beef" });
  assert.deepEqual(twoFoods("Chicken breast", "Beef mince"), { neu: "Chicken breast", old: "Beef mince" });
  assert.equal(nameInPlace("Chili with beef mince", "Beef mince", "Soya mince"), "Chili with soya mince");
  assert.equal(nameInPlace("Sunday stew", "Beef mince", "Soya mince"), null);
  assert.equal(nameInPlace("Beefy stew", "Beef mince", "Soya mince"), null, "a whole word only");
  const was = chili().items, now = swap("i0", soya)(was);
  assert.equal(dishNameFor("Sunday stew", was, now, []), "Sunday stew with soya mince");
  assert.equal(dishNameFor("Beef chili", was, now, ["Soya chili"]), "Soya chili 2");
  assert.equal(dishNameFor("Beef chili", was, [...now, it("s", salt, 900)], []), "Soya chili", "the food in the old one's place, not the heaviest");
});

test("a grams field emptied while I type is no food taken out: the recipe keeps the amount until there is a number", () => {
  let s = set(open(chili()), (i) => i.map((y) => (y.id === "i0" ? { ...y, grams: 0 } : y)));
  assert.deepEqual([s.meals.length, s.meals[0].items[0].grams], [1, 500]);
  s = set(s, (i) => i.map((y) => (y.id === "i0" ? { ...y, grams: 350 } : y)));
  assert.deepEqual([s.meals.length, s.meals[0].items[0].grams], [1, 350]);
});

test("AC5: Keep both: the one I opened is as it was, the corrected one is its own; Undo makes them one again", () => {
  const r = chili(); let s = set(open(r), (i) => [...i, it("s", salt, 3)]);
  s = keepBothRb(s, NOW, newId);
  assert.deepEqual(s.meals.map((m: any) => [m.title, m.items.length]), [["Beef chili with salt", 6], ["Beef chili", 5]]);
  assert.deepEqual(j(s.meals[1]), j(r));
  s = set(s, (i) => i.map((y) => (y.id === "s" ? { ...y, grams: 5 } : y)));
  assert.deepEqual([s.meals.length, s.meals[1].items.length], [2, 5], "later changes stay with the new one");
  const one = undoKeepBoth(s, NOW, newId);
  assert.deepEqual([one.meals.length, one.meals[0].id, one.meals[0].title, one.title, one.meals[0].items.length, one.builder!.own], [1, "r1", "Beef chili", "Beef chili", 6, false]);
  const left = closeRb(s, NOW, newId);
  assert.equal(left.meals.length, 2, "left without Undo, both stay");
});

test("AC12, AC13: the recipe as it was stays with it; Undo on the page the same day, and Undo of the Undo; the next day it is gone from the page", () => {
  const r = chili(); let s = closeRb(set(open(r), (i) => [...i, it("s", salt, 3)]), NOW, newId);
  s = j(s); // closed and opened
  const day = new Date(NOW); assert.equal(dayOf(NOW), dayOf(day));
  assert.ok(changedToday(s.meals[0], day)); assert.equal(changedToday(s.meals[0], new Date(LATER)), null);
  // a second visit the same day: Undo goes back to before the first change
  s = closeRb(set(open(s.meals[0], s), (i) => i.map((y: any) => (y.id === "i1" ? { ...y, grams: 300 } : y))), NOW, newId);
  let u = undoToday(s, "r1", NOW);
  assert.deepEqual([u.meals[0].items.length, u.meals[0].items[1].grams, u.meals[0].steps, u.meals[0].publish], [5, 400, r.steps, r.publish]);
  assert.ok(changedToday(u.meals[0], day), "what Undo took back can come back");
  const again = undoToday(u, "r1", NOW); assert.deepEqual([again.meals[0].items.length, again.meals[0].items[1].grams], [6, 300]);
  // a change after the Undo starts from the recipe as it is
  u = closeRb(set(open(u.meals[0], u), (i) => [...i, it("q", shallot, 20)]), NOW, newId);
  assert.equal(undoToday(u, "r1", NOW).meals[0].items.length, 5);
  // a later day's change keeps that day's recipe
  const l = saveRb({ ...openRb(s, s.meals[0], { door: "edit", recipeId: "r1" }, { now: LATER, newId }), steps: ["New."] }, LATER, newId);
  assert.deepEqual([l.meals[0].before!.day, l.meals[0].before!.was.items.length], [dayOf(LATER), 6]);
});

test("back as it was by hand: the record is as it was, with nothing kept beside it", () => {
  const r = chili(); let s = set(open(r), (i) => [...i, it("s", salt, 3)]); s = set(s, (i) => i.filter((y) => y.id !== "s"));
  assert.deepEqual(j(s.meals[0]), j(r));
});

test("left for another tab and opened again: another dish is still told from the recipe as I opened it first", () => {
  let s = set(open(chili()), (i) => [...i, it("s", salt, 3)]); s = reopenRb(closeRb(s, NOW, newId), x); s = set(s, swap("i0", soya));
  assert.deepEqual(s.meals.map((m: any) => [m.title, m.items.length]), [["Soya chili", 6], ["Beef chili", 5]]);
});

test("a photo added before the main food went goes with the new recipe; a recipe whose photos still load loses none", () => {
  const P = "data:image/jpeg;base64,AAAA", Q = "data:image/jpeg;base64,BBBBBB";
  let s: any = saveRb({ ...open(chili({ photo: P, photos: [] })), platePhoto: Q }, NOW, newId); s = set(s, swap("i0", soya));
  assert.deepEqual([s.meals[0].photo, s.meals[1].photo, s.meals[1].photos], [Q, P, []]);
  s = open(chili({ photoSigs: ["9:x"], photoCount: 0 }));
  s = { ...s, meals: s.meals.map((m: any) => ({ ...m, photo: P, photos: [] })) }; s = set(s, swap("i0", soya));
  assert.equal(s.meals[1].photo, P);
});

test("AC14: a correction asks about the meals eaten once; another dish asks nothing", () => {
  const s = set(open(chili()), (i) => [...i, it("s", salt, 3)]); assert.equal(foodsWere(s)!.changed, true);
  assert.equal(foodsWere(set(open(chili()), swap("i0", soya))), null);
});

test("AC13: the recipe as it was goes to the account and to the other phone, with no food photo in it; an old record is untouched", () => {
  const db = new Map<string, any>();
  const write = (ups: Up[], dels: Del[]) => { for (const u of ups) if (u.kind === "recipes") db.set(u.id, { id: u.id, data: structuredClone(u.data), at: u.at }); for (const d of dels) if (d.kind === "recipes") db.set(d.id, { id: d.id, data: null, at: d.at, deletedAt: d.at }); };
  const read = (): Remote => structuredClone({ foods: [], recipes: [...db.values()], cards: [] });
  const phone = (s: any) => ({ s, known: {} as Known, sync(now: string, gone: string[] = []) { this.known = forgetLost(this.s, this.known).known; const m = merge(this.s, read(), this.known, now, { byHand: new Set(gone) }); this.s = m.state; this.known = m.known; const c = changes(this.s, this.known, now, true, new Set(gone)); write(c.ups, c.dels); this.known = c.next; return c.ups.filter((u) => u.kind === "recipes").length; } });
  const r = chili({ items: chili().items.map((i: any) => ({ ...i, food: { ...i.food, photo: "data:image/jpeg;base64,XXXX" } })) }), a = phone(base(r)), b = phone({ ...base(r), meals: [] });
  a.sync("2026-12-25T09:00:00.000Z"); const first = JSON.stringify(db.get("r1").data);
  a.s = closeRb(open(a.s.meals[0], a.s), NOW, newId); assert.equal(a.sync("2026-12-25T09:01:00.000Z"), 0, "opened and left: nothing is sent");
  assert.equal(JSON.stringify(db.get("r1").data), first);
  a.s = closeRb(set(open(a.s.meals[0], a.s), (i) => [...i, it("s", salt, 3)]), NOW, newId); a.sync("2026-12-25T10:00:00.000Z"); b.sync("2026-12-25T10:00:10.000Z");
  assert.ok(!JSON.stringify(db.get("r1").data).includes("base64"));
  b.s = undoToday(b.s, "r1", NOW); assert.equal(b.s.meals[0].items.length, 5, "the other phone can undo it too");
  assert.equal(clean("cards", { id: "c", meal: { ...a.s.meals[0] } }).meal.before, undefined, "a meal eaten from it does not carry it");
});

test("AC14: a meal planned ahead follows the correction; another dish leaves it", () => {
  const plan = { "2026-12-27": { dinner: fromMeal(chili(), "mine") } } as any;
  const one = set(open(chili()), (i) => [...i, it("s", salt, 3)]), two = set(open(chili()), swap("i0", soya));
  assert.ok(refreshPlanned(plan, one.meals, "2026-12-26")["2026-12-27"].dinner.items!.some((i) => i.food.id === "salt"));
  assert.equal(refreshPlanned(plan, two.meals, "2026-12-26")["2026-12-27"].dinner.title, "Beef chili"); assert.ok(refreshPlanned(plan, two.meals, "2026-12-26")["2026-12-27"].dinner.items!.some((i) => i.food.id === "beef"));
});
