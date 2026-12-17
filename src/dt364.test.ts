// DT364 B (0.3.219, board Stories320; product model 1.9): the Plate builds recipes. Steps on a plate make it a recipe, a
// plate with steps not saved keeps a Draft in My recipes, Save takes Draft off, a recipe of mine changed on the Plate asks
// Update my recipe or Save as a new one (R4). The stored data goes through an account kept in memory and a second phone.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { eachPortion, editedRecipe, newPlateParts, plateChanged, plateOfRecipe, recipeOfPlate, saveAsNewOne, saveToMine, syncDraft, updateMine, withBase } from "./plateRecipe";
import { changes, merge, type Known, type Remote, type Up, type Del } from "./records";
import { openState, parseState, type PilotState, type Meal } from "./pilot";
import { dishesOf, recipeOfDish } from "./myMeals";

const seed = JSON.parse(readFileSync(new URL("../tests/flows/seed.json", import.meta.url), "utf8"));
const food = (re: RegExp) => seed.foods.find((f: any) => re.test(f.name));
const chicken = food(/^Chicken breast/), rice = food(/^Rice/), eggs = food(/^Eggs/), oats = food(/^Oats/);
const it = (id: string, f: any, g: number) => ({ id, food: f, grams: g, locked: false });
const base = (): PilotState => ({ ...structuredClone(seed), meals: [], feedback: [], items: [it("a", chicken, 600), it("b", rice, 300)], title: "Chicken and rice", portion: null });
let n = 0; const id = () => `id-${++n}`;
const NOW = "2026-12-04T16:00:00.000Z";

test("DT364 AC4, AC5: Makes and each portion: the whole plate divided", () => {
  const s = base();
  const t = (600 * chicken.calories + 300 * rice.calories) / 100, p = (600 * chicken.protein + 300 * rice.protein) / 100;
  assert.deepEqual(eachPortion(s.items, { n: 4, unit: "portions" }), { kcal: Math.round(t / 4), protein: Math.round(p / 4) });
  assert.equal(eachPortion(s.items, { n: 0, unit: "portions" }), null, "no Makes yet: no line");
  const r = recipeOfPlate({ ...s, steps: ["Cook."], makes: { n: 4, unit: "portions" } }, { id: "x", savedAt: NOW }, "auto")!;
  assert.equal(r.makes!.n, 4); assert.equal(r.portion, 225, "the recipe saved makes 4: 900 g in 4");
});

test("DT364 AC6: the first step makes a draft; it follows the plate, stays on a new plate, and Save takes Draft off", () => {
  let s = base();
  assert.equal(syncDraft(s, NOW, id, "auto"), s, "no steps, no draft");
  s = syncDraft({ ...s, steps: ["Brown the chicken."] }, NOW, id, "auto");
  const d = s.meals.find((m) => m.draft)!;
  assert.ok(d && s.draftId === d.id && d.steps!.length === 1 && d.items.length === 2 && d.title === "Chicken and rice");
  const again = syncDraft(s, NOW, id, "auto");
  assert.equal(again, s, "nothing changed: the same state, so nothing is written again");
  s = syncDraft({ ...s, steps: ["Brown the chicken.", "Add the rice."], makes: { n: 4, unit: "portions" } }, NOW, id, "auto");
  assert.equal(s.meals.length, 1, "one draft, followed, not a second");
  assert.deepEqual(s.meals[0].steps, ["Brown the chicken.", "Add the rice."]); assert.equal(s.meals[0].makes!.n, 4);
  assert.equal(syncDraft({ ...s, items: [], steps: ["x"], draftId: undefined }, NOW, id, "auto").meals.length, 1, "a plate with no food makes no draft (its portion would be 0)");
  // a new plate: the foods and the name gone; the plate lets go of its recipe parts, the draft stays
  const fresh = newPlateParts(s, { ...s, items: [], title: "" });
  assert.equal(fresh.steps, undefined); assert.equal(fresh.draftId, undefined); assert.equal(fresh.makes, undefined);
  assert.equal(fresh.meals.filter((m) => m.draft).length, 1, "nothing removes the draft but the cook");
  assert.equal(newPlateParts(s, { ...s, items: [] }).steps!.length, 2, "the last food removed: the name, Makes and the steps stay");
  // the draft's card opens it on the Plate; Save to My recipes
  let p = plateOfRecipe(fresh, fresh.meals[0], { door: "draft" }, id);
  assert.equal(p.draftId, d.id); assert.equal(p.items.length, 2); assert.deepEqual(p.items.map((i) => i.id), fresh.meals[0].items.map((i) => i.id), "each food keeps its id, so the steps' foods stay");
  const saved = saveToMine(p, NOW, id, "auto")!;
  assert.equal(saved.id, d.id, "the draft becomes the recipe, the same one");
  assert.equal(saved.state.meals.length, 1); assert.equal(saved.state.meals[0].draft, undefined);
  assert.deepEqual(saved.state.builder, { door: "edit", recipeId: d.id });
  p = syncDraft(saved.state, NOW, id, "auto");
  assert.equal(p.meals.length, 1, "a saved recipe makes no draft again");
});

test("DT364 AC7: Edit recipe and R4: unchanged it is saved; changed, Update my recipe or Save as a new one", () => {
  const omelette: Meal = { id: "m-om", title: "Oat omelette", items: [it("o1", eggs, 180), it("o2", oats, 40)], portion: 110, makes: { n: 2, unit: "portions" }, savedAt: NOW, steps: ["Whisk.", "Fry."], stepMarks: [{ kind: "same", why: "" }, { kind: "same", why: "" }] };
  let s = plateOfRecipe({ ...base(), meals: [omelette] }, omelette, { door: "edit", recipeId: "m-om" }, id);
  assert.equal(editedRecipe(s)!.id, "m-om"); assert.equal(plateChanged(s, "auto"), false);
  assert.equal(syncDraft(s, NOW, id, "auto"), s, "a recipe of mine being edited makes no draft");
  // the Plate settles a counted food (eggs as whole eggs): the base is taken once settled, so that is not a change
  s = withBase({ ...s, items: s.items.map((i) => (i.food.id === eggs.id ? { ...i, grams: 172 } : i)) }, "auto");
  assert.equal(plateChanged(s, "auto"), false);
  s = { ...s, steps: [...s.steps!, "Serve."] };
  assert.equal(plateChanged(s, "auto"), true);
  const up = updateMine(s, "auto");
  const m = up.meals.find((x) => x.id === "m-om")!;
  assert.equal(m.steps!.length, 3); assert.equal(m.stepMarks, undefined, "new steps: the old marks go"); assert.equal(up.meals.length, 1);
  assert.equal(plateChanged(up, "auto"), false, "after Update the plate is the recipe");
  const nw = saveAsNewOne({ ...up, makes: { n: 3, unit: "portions" } }, NOW, id, "Oat omelette 2", "auto")!;
  assert.equal(nw.state.meals.length, 2); assert.equal(nw.state.meals.find((x) => x.id === "m-om")!.makes!.n, 2, "the one I edited stays");
  const made = nw.state.meals.find((x) => x.id === nw.id)!;
  assert.equal(made.makes!.n, 3); assert.deepEqual(made.basedOn, { id: "m-om", title: "Oat omelette" }); assert.equal(made.title, "Oat omelette 2");
});

// DT382 (0.4.17, board Stories337, AC11; product model 3.6, R9): a plate kept as a Draft before is a normal item of My
// recipes: counted, the dish's recipe, offered. Nothing in it changes
test("DT382 AC11: a Draft of before is a normal item: counted, the dish's recipe, its foods as they were", () => {
  const s = syncDraft({ ...base(), steps: ["Cook."], builder: { door: "prep", dish: { key: "chicken and rice|chicken breast, cooked+rice, cooked", title: "Chicken and rice", n: 2 } } }, NOW, id, "auto");
  const d = s.meals[0], kept = structuredClone(d);
  assert.ok(d.draft && d.fromMeal, "stored as a Draft, it keeps the dish's key");
  assert.equal(recipeOfDish(d.fromMeal!.key, [], s.meals)?.id, d.id, "the dish has its recipe");
  const card = { id: "c1", meal: structuredClone({ ...d, draft: undefined, id: "eat" }), status: "eaten" as const, taste: "", notes: "", createdAt: NOW };
  assert.equal(dishesOf([card as any], s.meals)[0].hasRecipe, true);
  assert.deepEqual(s.meals[0], kept, "nothing in it is changed");
});

// ---- AC13: through an account in memory and a second phone ----
function account() {
  const db: Record<string, Map<string, any>> = { foods: new Map(), recipes: new Map(), cards: new Map() };
  return {
    write(ups: Up[], dels: Del[]) { for (const u of ups) db[u.kind].set(u.id, { id: u.id, data: u.data, at: u.at }); for (const d of dels) db[d.kind].set(d.id, { id: d.id, data: null, at: d.at, deletedAt: d.deletedAt ?? d.at }); },
    read(): Remote { return { foods: [...db.foods.values()], recipes: [...db.recipes.values()], cards: [...db.cards.values()] }; },
  };
}
function phone(acc: ReturnType<typeof account>, s: any) {
  const p = { s, known: {} as Known, last: "" };
  return Object.assign(p, {
    sync(now: string) { const m = merge(p.s, acc.read(), p.known, p.last || now); p.s = m.state; p.known = m.known; const c = changes(p.s, p.known, now, true); acc.write(c.ups, c.dels); p.known = c.next; return c; },
    edit(now: string, f: (s: any) => any) { p.s = f(p.s); p.last = now; },
  });
}

test("DT364 AC13: a draft, its Save, an update and one from a dish reach the account and a second phone, each once", () => {
  const acc = account();
  const a = phone(acc, base()); a.sync("2026-12-04T16:00:00");
  a.edit("2026-12-04T16:01:00", (s) => syncDraft({ ...s, steps: ["Cook."], makes: { n: 4, unit: "portions" } }, "2026-12-04T16:01:00", id, "auto"));
  a.sync("2026-12-04T16:01:30");
  const b = phone(acc, { ...base(), items: [], meals: [] }); b.sync("2026-12-04T16:02:00");
  assert.equal(b.s.meals.length, 1); assert.equal(b.s.meals[0].draft, true, "the draft is kept in the account, marked Draft");
  a.edit("2026-12-04T16:03:00", (s) => saveToMine(s, "2026-12-04T16:03:00", id, "auto")!.state); a.sync("2026-12-04T16:03:30");
  b.sync("2026-12-04T16:04:00");
  assert.equal(b.s.meals.length, 1); assert.equal(b.s.meals[0].draft, undefined, "Save took Draft off on the other phone too");
  assert.equal(b.s.meals[0].makes.n, 4); assert.deepEqual(b.s.meals[0].steps, ["Cook."]);
  a.edit("2026-12-04T16:05:00", (s) => updateMine({ ...s, steps: ["Cook.", "Serve."] }, "auto")); a.sync("2026-12-04T16:05:30");
  b.sync("2026-12-04T16:06:00");
  assert.deepEqual(b.s.meals[0].steps, ["Cook.", "Serve."]); assert.equal(b.s.meals.length, 1, "updated, not doubled");
  // every recipe passes the strict check the app saves with, and the copy opens whole
  const raw = JSON.stringify(b.s);
  assert.doesNotThrow(() => parseState(raw));
  const o = openState(JSON.stringify(a.s));
  assert.equal(o.aside.length, 0, "nothing set aside"); assert.equal(o.state!.steps!.length, 2); assert.equal(o.state!.makes!.n, 4);
});

test("DT364 AC13: a plate saved before this release (No meal selected) opens with no meal chosen and nothing of a recipe", () => {
  const old = { ...base(), pick: "exploring" } as any;
  const o = openState(JSON.stringify(old));
  assert.equal(o.aside.length, 0); assert.equal(o.state!.steps, undefined); assert.equal(o.state!.builder, undefined);
  assert.equal(syncDraft(o.state!, NOW, id, "auto"), o.state, "no draft is made of an old plate");
});

test("DT364 R6: a plate that is a recipe of mine by its name binds to it; a plate that lost its draft finds it again by name", () => {
  const bowl: Meal = { id: "m-bowl", title: "Chicken and rice", items: [it("a", chicken, 600), it("b", rice, 300)], portion: 900, savedAt: NOW, steps: [] };
  let s = syncDraft({ ...base(), meals: [bowl], steps: ["Cook."] }, NOW, id, "auto");
  assert.equal(s.builder?.door, "edit"); assert.equal(s.builder?.recipeId, "m-bowl"); assert.equal(s.meals.length, 1, "no draft beside my recipe");
  assert.equal(plateChanged(s, "auto"), true, "steps written: the recipe changed, R4 asks");
  // a cook took the plate away and gave it back: the link is gone, the draft is found by its name, not made twice
  s = syncDraft({ ...base(), title: "Fried rice", steps: ["Fry."] }, NOW, id, "auto");
  const back = syncDraft({ ...s, draftId: undefined, steps: ["Fry.", "Serve."] }, NOW, id, "auto");
  assert.equal(back.meals.filter((m) => m.draft).length, 1); assert.deepEqual(back.meals[0].steps, ["Fry.", "Serve."]);
});
