// DT363 (0.4.0, board Stories319; product model 2.0, R8): a recipe can start empty. New recipe is an empty Recipe builder on
// the Plate: nothing is written while it has no food; with a food it waits in My recipes as a Draft; Save to My recipes needs
// a name I gave it and a food. Through an account kept in memory and a second phone.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { canSaveNew, newPlateParts, plateOfNew, saveToMine, syncDraft } from "./plateRecipe";
import { changes, merge, type Known, type Remote, type Up, type Del } from "./records";
import { openState, type PilotState } from "./pilot";

const seed = JSON.parse(readFileSync(new URL("../tests/flows/seed.json", import.meta.url), "utf8"));
const eggs = seed.foods.find((f: any) => /^Eggs/.test(f.name));
let n = 0; const id = () => `n-${++n}`;
const base = (): PilotState => ({ ...structuredClone(seed), meals: [], feedback: [], items: [{ id: "x", food: eggs, grams: 60, locked: false }], title: "Breakfast" });

test("DT363 AC2, AC4: New recipe is empty; no food writes nothing; a food makes a Draft; Save needs a name and a food", () => {
  let s = plateOfNew(base());
  assert.equal(s.items.length, 0); assert.equal(s.title, ""); assert.deepEqual(s.steps, []); assert.equal(s.builder?.door, "new");
  assert.equal(newPlateParts(base(), s), s, "the empty template is not a new plate to let go of");
  s = syncDraft({ ...s, title: "Egg muffins" }, "2026-12-04T19:00:00Z", id, "auto");
  assert.equal(s.meals.length, 0, "no food: nothing is written");
  assert.equal(canSaveNew(s), false);
  s = syncDraft({ ...s, items: [{ id: "e", food: eggs, grams: 120, locked: false }] }, "2026-12-04T19:01:00Z", id, "auto");
  assert.equal(s.meals.length, 1); assert.equal(s.meals[0].draft, true, "with a food and no steps it is a Draft"); assert.equal(s.meals[0].title, "Egg muffins");
  assert.equal(canSaveNew(s), true); assert.equal(canSaveNew({ ...s, title: " " }), false, "no name: Save waits");
  const r = saveToMine(s, "2026-12-04T19:02:00Z", id, "auto")!;
  assert.equal(r.state.meals.length, 1); assert.equal(r.state.meals[0].draft, undefined);
});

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

test("DT363 AC7: an empty recipe saved reaches the account and a second phone once; nothing before its food", () => {
  const acc = account();
  const a = phone(acc, { ...base(), items: [] }); a.sync("2026-12-04T19:00:00");
  a.edit("2026-12-04T19:01:00", (s) => syncDraft({ ...plateOfNew(s), title: "Egg muffins" }, "2026-12-04T19:01:00", id, "auto")); a.sync("2026-12-04T19:01:30");
  const b = phone(acc, { ...base(), items: [] }); b.sync("2026-12-04T19:02:00");
  assert.equal(b.s.meals.length, 0, "no food: nothing in the account");
  a.edit("2026-12-04T19:03:00", (s) => saveToMine(syncDraft({ ...s, items: [{ id: "e", food: eggs, grams: 120, locked: false }] }, "2026-12-04T19:03:00", id, "auto"), "2026-12-04T19:03:00", id, "auto")!.state); a.sync("2026-12-04T19:03:30");
  b.sync("2026-12-04T19:04:00");
  assert.equal(b.s.meals.length, 1); assert.equal(b.s.meals[0].title, "Egg muffins"); assert.equal(b.s.meals[0].draft, undefined);
  assert.equal(openState(JSON.stringify(b.s)).aside.length, 0);
});

// DT363 AC1: in the one list a dish saved as a recipe shows once, as the recipe. A meal I ate from a recipe that carries the
// recipe's name (a cook keeps no recipeId) finds its recipe, as the meal's own page already said (PastMeal.recipeOfEaten).
import { dishesOf as dishesOfMeals } from "./myMeals";
test("DT363 AC1: a dish finds its recipe by the recipe's id, its key or its name; a member's copy is no recipe", () => {
  const meal = { id: "fresh-1", title: "Chicken rice bowl", items: [{ id: "a", food: eggs, grams: 120, locked: false }] };
  const fb = [{ id: "f1", status: "eaten", createdAt: "2026-12-04T12:00:00Z", meal }] as any[];
  const rec = { id: "m-bowl", title: "Chicken rice bowl", items: [{ id: "b", food: eggs, grams: 300, locked: false }], steps: ["Cook."] } as any;
  assert.equal(dishesOfMeals(fb, [rec])[0].recipe?.id, "m-bowl", "the name finds the recipe");
  // DT382 (0.4.17, product model 3.6): a plate kept as a Draft before is a normal recipe of mine
  assert.equal(dishesOfMeals(fb, [{ ...rec, draft: true }])[0].recipe?.id, "m-bowl", "a Draft of before is a recipe");
  assert.equal(dishesOfMeals(fb, [{ ...rec, memberOf: "x" }])[0].recipe, null, "a member's copy is not mine");
  assert.equal(dishesOfMeals(fb, [{ ...rec, title: "Rice bowl" }])[0].recipe, null, "another name is another dish");
});
