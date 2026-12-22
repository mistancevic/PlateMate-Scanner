// DT385 (0.4.20, board Stories340; Coach Milan, Go 21 December 2026, 17:08; product model 3.10): one builder, two places. The
// rules of Recipe builder's own place in the state, and an account kept in memory: one stored by 0.4.19 is unchanged by this
// release; a plate that had steps in 0.4.19 loses nothing; a recipe made in Recipe builder reaches the account and the other
// phone; my plate never moves.
import { test } from "node:test";
import assert from "node:assert/strict";
import { changes, merge, forgetLost, type Known, type Remote, type Up, type Del } from "./records";
import { chefCount, closeRb, doneRbState, foodsDiffer, foodsWere, openRb, openRbFromPlate, plateOffSteps, recipeFromPlate, reopenRb, saveRb, withChefCount } from "./recipeBuilder";
import { snapOf } from "./cooking";
import { syncDraft, autoTitleOf } from "./plateRecipe";

const food = (id: string, name: string, calories: number, protein: number) => ({ id, name, calories, protein, fats: 1, carbs: 10, fiber: 0 });
const salmon = food("f-salmon", "Salmon, cooked", 206, 22), rice = food("f-rice", "Rice, cooked", 130, 2.7), oil = food("f-oil", "Olive oil", 884, 0);
const it = (id: string, f: any, grams: number) => ({ id, food: { ...f }, grams, locked: false });
const NOW = "2026-12-21T18:00:00.000Z";
let n = 0; const newId = () => `id${++n}`;
const base = (more: any = {}): any => ({ version: 1, goals: {}, foods: [salmon, rice, oil], items: [], meals: [], feedback: [], preferences: "", title: "", portion: null, ...more });
const myPlate = () => ({ items: [it("p1", salmon, 150), it("p2", rice, 200)], title: "", plannedAt: { date: "2026-12-21", slotId: "dinner" }, pick: "dinner" });
const empty = { id: "", title: "", items: [], portion: 0, savedAt: "", steps: [] } as any;
const x = { now: NOW, newId };

test("Makes is the Chef's count from the foods; a count I set stays mine", () => {
  assert.equal(chefCount([it("a", salmon, 300), it("b", rice, 500)] as any), 2);
  assert.equal(chefCount([it("a", salmon, 50)] as any), 1, "at least 1");
  assert.equal(chefCount([it("a", rice, 600)] as any, "dessert"), 4);
  const s = withChefCount(base({ items: [it("a", salmon, 300), it("b", rice, 500)] }));
  assert.deepEqual(s.makes, { n: 2, unit: "portions", by: "chef" });
  const more = withChefCount({ ...s, items: [...s.items, it("c", rice, 800)] });
  assert.equal(more.makes!.n, 4, "the Chef's count follows the foods");
  const mine = withChefCount({ ...s, makes: { n: 6, unit: "portions" } });
  assert.deepEqual(mine.makes, { n: 6, unit: "portions" }, "a count I set (or one stored before 0.4.20) is mine and stays");
});

test("AC4: Recipe builder opens with my plate waiting; leaving gives it back as it was, with no new item and no message", () => {
  const s0 = base(myPlate()), mine = JSON.stringify(snapOf(s0 as any));
  const s1 = openRb(s0, empty, { door: "new" }, x);
  assert.deepEqual([s1.items.length, s1.builder?.door, JSON.stringify(s1.rb!.plate)], [0, "new", mine]);
  const s2 = saveRb({ ...s1, title: "Salmon bowl", items: [it("a", salmon, 300), it("b", rice, 500)] }, NOW, newId);
  const s3 = closeRb(s2, NOW, newId);
  assert.equal(JSON.stringify(snapOf(s3)), mine, "my plate is back exactly");
  assert.equal(s3.oldPlate, undefined, "no message");
  assert.deepEqual(s3.meals.map((m: any) => m.title), ["Salmon bowl"], "only the recipe I made");
  assert.equal(s3.rb, undefined);
});

test("AC2: the recipe is in My recipes from its first food, and every change after; an empty one I leave is not kept", () => {
  let s = openRb(base(), empty, { door: "new" }, x);
  s = saveRb({ ...s, title: "Salmon bowl" }, NOW, newId);
  assert.equal(s.meals.length, 0, "no food: nothing kept yet");
  s = saveRb({ ...s, items: [it("a", salmon, 300)] }, NOW, newId);
  assert.deepEqual([s.meals.length, s.meals[0].title, s.meals[0].draft, s.builder!.own], [1, "Salmon bowl", undefined, true]);
  const id = s.meals[0].id;
  s = saveRb({ ...s, items: [...s.items, it("b", rice, 500)], steps: ["Cook the rice."] }, NOW, newId);
  assert.deepEqual([s.meals.length, s.meals[0].id, s.meals[0].items.length, s.meals[0].steps], [1, id, 2, ["Cook the rice."]], "a food added to a recipe made here goes into it");
  assert.deepEqual(s.meals[0].makes, { n: 2, unit: "portions", by: "chef" });
  const left = closeRb(openRb(base(), empty, { door: "new" }, x), NOW, newId);
  assert.deepEqual([left.meals.length, left.rbBack], [0, undefined], "an empty one is not kept");
  const typed = closeRb({ ...openRb(base(), empty, { door: "new" }, x), title: "Soup", steps: ["Boil water."] }, NOW, newId);
  assert.deepEqual([typed.meals.length, typed.rbBack?.snap?.title, typed.rbBack?.snap?.steps], [0, "Soup", ["Boil water."]], "a name and steps with no food yet wait, nothing typed is lost");
  const again = reopenRb(typed, x);
  assert.deepEqual([again.title, again.steps, !!again.rb], ["Soup", ["Boil water."], true]);
});

test("R4: Edit recipe changes the recipe in place; a food changed makes a new recipe and mine stays; Undo puts it back", () => {
  const r = { id: "r1", title: "Salmon bowl", items: [it("a", salmon, 300), it("b", rice, 500)], portion: 400, savedAt: "2026-12-01T10:00:00.000Z", steps: ["Cook."], makes: { n: 2, unit: "portions" }, members: { id: "x" } } as any;
  let s = openRb(base({ meals: [r] }), r, { door: "edit", recipeId: "r1" }, x);
  s = saveRb({ ...s, items: s.items.map((i: any) => (i.food.id === "f-rice" ? { ...i, grams: 400 } : i)) }, NOW, newId);
  assert.deepEqual([s.meals.length, s.meals[0].items[1].grams, s.meals[0].members], [1, 400, { id: "x" }], "an amount is an edit, the rest of the recipe stays");
  const before = s.meals[0];
  s = saveRb({ ...s, items: s.items.filter((i: any) => i.food.id !== "f-rice") }, NOW, newId);
  assert.equal(s.meals.length, 2);
  const copy = s.meals[0];
  assert.deepEqual([copy.title, copy.basedOn, copy.members, s.builder!.recipeId], ["Salmon bowl without rice", { id: "r1", title: "Salmon bowl" }, undefined, copy.id]);
  assert.deepEqual([s.meals[1].id, s.meals[1].items.map((i: any) => i.grams), s.meals[1].members, before.items[1].grams], ["r1", [300, 500], { id: "x" }, 400], "the recipe I opened stays as it was, its own amounts back; the amount I changed first goes with the new one");
  s = saveRb({ ...s, items: [...s.items, it("b2", rice, 400)] }, NOW, newId);
  assert.deepEqual([s.meals.length, s.meals[0].id, s.title, s.builder!.recipeId], [1, "r1", "Salmon bowl", "r1"], "back to its foods: the new one goes, the change is the one I opened");
  assert.equal(foodsDiffer([it("a", salmon, 1)] as any, [it("b", salmon, 2)] as any), false);
});

test("AC5: Make a recipe › copies my plate; the plate is not moved or changed and the Recipe row finds the recipe", () => {
  const s0 = base({ ...myPlate(), platePhoto: "data:image/jpeg;base64,AAAA" }), mine = JSON.stringify(snapOf(s0 as any));
  let s = openRbFromPlate(s0, { ...x, name: "Salmon & Rice" });
  assert.deepEqual([s.title, s.items.length, s.builder?.door, s.builder?.step, s.platePhoto], ["Salmon & Rice", 2, "plate", true, "data:image/jpeg;base64,AAAA"]);
  assert.notEqual(s.items[0].id, undefined);
  s = closeRb(saveRb({ ...s, steps: ["Cook the rice."] }, NOW, newId), NOW, newId);
  assert.equal(JSON.stringify(snapOf(s)), mine);
  const made = recipeFromPlate(s)!;
  assert.deepEqual([made.title, made.steps, made.fromPlate !== undefined], ["Salmon & Rice", ["Cook the rice."], true]);
  assert.equal(recipeFromPlate({ ...s, items: s.items.slice(0, 1) }), null, "a changed plate is not that recipe any more");
});

test("Data first: a 0.4.19 plate with steps in no meal opens in Recipe builder; its Draft keeps the steps; nothing is lost", () => {
  const p = base({ items: [it("a", salmon, 300), it("b", rice, 500)], title: "Salmon bowl", steps: ["Cook the rice.", "Fry the salmon."], makes: { n: 2, unit: "portions" }, builder: { door: "new" } });
  const filed = syncDraft(p, NOW, newId, autoTitleOf(p.items));
  assert.equal(filed.meals[0].draft, true, "0.4.19 filed it as a Draft");
  const { state: s, open } = plateOffSteps(filed, NOW, newId);
  assert.equal(open, true);
  assert.deepEqual([s.items.length, s.steps, s.builder?.recipeId, s.builder?.own, s.rb?.plate.items], [2, ["Cook the rice.", "Fry the salmon."], filed.meals[0].id, true, []]);
  const out = closeRb(s, NOW, newId);
  assert.deepEqual([out.items, out.steps, out.builder, out.meals.length, out.meals[0].steps, out.meals[0].makes], [[], undefined, undefined, 1, ["Cook the rice.", "Fry the salmon."], { n: 2, unit: "portions" }]);
});

test("Data first: a recipe of mine changed on the 0.4.19 Plate and not saved becomes a copy; the recipe stays as it was", () => {
  const r = { id: "r1", title: "Salmon bowl", items: [it("a", salmon, 300), it("b", rice, 500)], portion: 400, savedAt: "2026-12-01T10:00:00.000Z", steps: ["Cook."] } as any;
  const p = base({ meals: [r], items: [it("a", salmon, 300), it("b", rice, 350)], title: "Salmon bowl", steps: ["Cook."], builder: { door: "edit", recipeId: "r1" } });
  const { state: s, open } = plateOffSteps(p, NOW, newId);
  assert.deepEqual([open, s.builder?.copy], [true, true]);
  const out = closeRb(s, NOW, newId);
  assert.equal(out.meals.find((m: any) => m.id === "r1"), r, "never written over");
  assert.deepEqual(out.meals.map((m: any) => [m.title, m.items[1].grams]), [["Salmon bowl, changed", 350], ["Salmon bowl", 500]]);
});

test("Data first: a 0.4.19 plate with steps in a meal stays my plate; its steps are kept in My recipes", () => {
  const p = base({ items: [it("a", salmon, 300)], title: "Salmon", steps: ["Fry it."], plannedAt: { date: "2026-12-22", slotId: "dinner" } });
  const { state: s, open } = plateOffSteps(p, NOW, newId);
  assert.equal(open, false);
  assert.deepEqual([s.items.length, s.plannedAt, s.steps, s.builder, s.meals.length, s.meals[0].steps], [1, { date: "2026-12-22", slotId: "dinner" }, undefined, undefined, 1, ["Fry it."]]);
  const plain = base(myPlate());
  assert.equal(plateOffSteps(plain, NOW, newId).state, plain, "a plate with no steps is not touched");
});

// ---- the account in memory
function account() {
  const db: Record<string, Map<string, any>> = { foods: new Map(), recipes: new Map(), cards: new Map() };
  return {
    write(ups: Up[], dels: Del[]) { for (const u of ups) db[u.kind].set(u.id, { id: u.id, data: structuredClone(u.data), at: u.at }); for (const d of dels) db[d.kind].set(d.id, { id: d.id, data: null, at: d.at, deletedAt: d.deletedAt ?? d.at }); },
    read(): Remote { return structuredClone({ foods: [...db.foods.values()], recipes: [...db.recipes.values()], cards: [...db.cards.values()] }); },
  };
}
function phone(acc: ReturnType<typeof account>, s: any) {
  const p = { s, known: {} as Known, last: "" };
  return Object.assign(p, { sync(now: string) {
    p.known = forgetLost(p.s, p.known).known;
    const m = merge(p.s, acc.read(), p.known, p.last || now, { byHand: new Set() }); p.s = m.state; p.known = m.known;
    const c = changes(p.s, p.known, now, true, new Set()); acc.write(c.ups, c.dels); p.known = c.next; return { ups: c.ups.length, dels: c.dels.length };
  } });
}
const stored = () => {
  const at = "2026-12-20T20:00:00.000Z";
  const recipes = [
    { id: "r1", title: "Salmon bowl", items: [it("a", salmon, 300), it("b", rice, 500)], portion: 400, savedAt: at, steps: ["Cook."], makes: { n: 2, unit: "portions" }, goodFor: ["dinner"] },
    { id: "r2", title: "Rice & Oil", items: [it("c", rice, 300), it("d", oil, 10)], portion: 310, savedAt: at, steps: ["Boil."], draft: true },
  ];
  return { at, recipes, ups: [...[salmon, rice, oil].map((d) => ({ kind: "foods" as const, id: d.id, data: d, at })), ...recipes.map((d) => ({ kind: "recipes" as const, id: d.id, data: JSON.parse(JSON.stringify(d)), at }))] as Up[] };
};

test("AC8: an account as 0.4.19 stored it comes down to 0.4.20, is saved, and is byte for byte the same; Good for and the count stay", () => {
  const acc = account(), st = stored(); acc.write(st.ups, []);
  const before = JSON.stringify(acc.read()), a = phone(acc, base({ foods: [] }));
  a.sync("2026-12-21T12:00:00.000Z");
  a.s = plateOffSteps(a.s, NOW, newId).state;
  const second = a.sync("2026-12-21T12:01:00.000Z");
  assert.equal(JSON.stringify(acc.read()), before);
  assert.deepEqual(second, { ups: 0, dels: 0 });
  const r1 = a.s.meals.find((m: any) => m.id === "r1");
  assert.deepEqual([r1.goodFor, r1.makes], [["dinner"], { n: 2, unit: "portions" }], "Good for stays stored; a count stored before is mine");
});

test("AC2, AC8: a recipe made in Recipe builder on one phone is on the account and on the other phone; sign out and in brings it back", () => {
  const acc = account(), st = stored(); acc.write(st.ups, []);
  const a = phone(acc, base({ ...myPlate(), foods: [] })), b = phone(acc, base({ foods: [] }));
  a.sync("2026-12-21T12:00:00.000Z"); b.sync("2026-12-21T12:00:10.000Z");
  const plateBefore = JSON.stringify(snapOf(a.s));
  a.s = openRb(a.s, empty, { door: "new" }, x);
  a.s = saveRb({ ...a.s, title: "Salmon bowl 2", items: [it("x1", salmon, 200)], steps: ["Fry."] }, NOW, newId); a.last = "2026-12-21T12:01:00.000Z";
  const w = a.sync("2026-12-21T12:01:00.000Z");
  assert.deepEqual(w, { ups: 1, dels: 0 }, "Recipe builder open: the recipe is on the account at once");
  a.s = closeRb(a.s, NOW, newId); a.sync("2026-12-21T12:02:00.000Z"); b.sync("2026-12-21T12:02:10.000Z");
  assert.equal(JSON.stringify(snapOf(a.s)), plateBefore, "my plate on the first phone is as it was");
  for (const s of [a.s, b.s]) assert.deepEqual(s.meals.map((m: any) => m.title).sort(), ["Rice & Oil", "Salmon bowl", "Salmon bowl 2"]);
  const again = phone(acc, base({ foods: [] })); again.sync("2026-12-21T13:00:00.000Z");
  assert.deepEqual(again.s.meals.find((m: any) => m.title === "Salmon bowl 2").steps, ["Fry."], "signed out and in: it comes back whole");
});

test("B152: a plate whose photo is one portion keeps that count when it becomes a recipe", () => {
  const s = openRbFromPlate(base({ ...myPlate(), photo: { image: "data:image/jpeg;base64,AAAA", at: NOW, unsure: null, joined: true, part: { n: 6, kcal: 500, of: 3080 } } } as any), { ...x, name: "Salmon & Rice" });
  assert.deepEqual([s.makes?.n, s.makes?.by, s.meals[0].makes?.n], [6, undefined, 6]);
});

test("B160: a recipe changed in Recipe builder knows the foods it had; a food changed makes a new recipe and asks nothing", () => {
  const r = { id: "r1", title: "Salmon bowl", items: [it("a", salmon, 300), it("b", rice, 500)], portion: 400, savedAt: "2026-12-01T10:00:00.000Z", steps: ["Cook."] } as any;
  let s = openRb(base({ meals: [r] }), r, { door: "edit", recipeId: "r1" }, x);
  assert.equal(foodsWere(s)!.changed, false);
  s = saveRb({ ...s, items: s.items.map((i: any) => (i.food.id === "f-rice" ? { ...i, grams: 400 } : i)) }, NOW, newId);
  assert.deepEqual([foodsWere(s)!.changed, foodsWere(s)!.before.map((i: any) => i.grams)], [true, [300, 500]]);
  // left for another tab and opened again: still the foods of before
  s = reopenRb(closeRb(s, NOW, newId), x);
  assert.deepEqual(foodsWere(s)!.before.map((i: any) => i.grams), [300, 500]);
  s = saveRb({ ...s, items: s.items.slice(0, 1) }, NOW, newId);
  assert.deepEqual([s.meals.length, foodsWere(s)], [2, null]);
  assert.deepEqual([s.meals.find((m: any) => m.id === "r1")!.items.map((i: any) => i.grams)], [[300, 500]], "R4: the recipe I opened has its own amounts back");
});

test("Data first: a recipe with no count, opened in Recipe builder and left, is stored as it was", () => {
  const r = { id: "r1", title: "Salmon bowl", items: [it("a", salmon, 600), it("b", rice, 900)], portion: 1500, savedAt: "2026-12-01T10:00:00.000Z", steps: ["Cook."] } as any;
  let s = saveRb(openRb(base({ meals: [r] }), r, { door: "edit", recipeId: "r1" }, x), NOW, newId);
  assert.deepEqual([s.makes?.n, s.makes?.by, s.meals[0]], [4, "chef", r]);
  assert.equal(closeRb(s, NOW, newId).meals[0], r);
  s = saveRb({ ...s, steps: ["Cook.", "Serve."] }, NOW, newId);
  assert.deepEqual([s.meals[0].makes, s.meals[0].portion], [{ n: 4, unit: "portions", by: "chef" }, 375]);
});

test("Data first: a Draft of 0.4.19 opened in Recipe builder stays a Draft when I only leave; Done makes it a recipe of mine", () => {
  const d = { id: "d1", title: "Lentil soup", items: [it("b", rice, 300)], portion: 300, savedAt: "2026-12-19T10:00:00.000Z", steps: ["Boil."], makes: { n: 2, unit: "portions" }, draft: true } as any;
  const s = openRb(base({ meals: [d] }), d, { door: "draft" }, x);
  assert.equal(closeRb(s, NOW, newId).meals[0].draft, true);
  const done = doneRbState(s, NOW, newId).meals;
  assert.deepEqual([done.length, done[0].id, done[0].draft, done[0].steps, done[0].makes, done[0].savedAt], [1, "d1", undefined, ["Boil."], { n: 2, unit: "portions" }, d.savedAt]);
});

test("a dinner Chef Mealan made becomes a recipe with his herbs, his kitchen and who made it; a herb taken out goes from it", () => {
  const chef = { kitchen: "Italian", byChef: { kitchen: "Italian", meal: "dinner", around: "chicken breast", at: NOW } };
  const s = openRbFromPlate(base({ items: [it("a", rice, 200)], cooking: ["oregano", "salt"], cookingFor: [rice.id] }), { ...x, name: "Rice dinner", chef });
  assert.deepEqual([s.cooking, s.meals[0].cooking, s.meals[0].kitchen, s.meals[0].byChef?.around], [["oregano", "salt"], ["oregano", "salt"], "Italian", "chicken breast"]);
  const t = saveRb({ ...s, cooking: ["salt"] }, NOW, newId);
  assert.deepEqual([t.meals.length, t.meals[0].cooking, t.meals[0].byChef?.around], [1, ["salt"], "chicken breast"]);
  const back = openRb(closeRb(t, NOW, newId), t.meals[0], { door: "edit", recipeId: t.meals[0].id }, x);
  assert.deepEqual([back.cooking, closeRb(back, NOW, newId).meals], [["salt"], t.meals]);
});
