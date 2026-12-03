// DT363 (0.3.217, board Stories319; Coach Milan, Go 3 December 2026, 08:35). AC3, AC6: a recipe written from New recipe,
// an empty template, goes to My recipes once, through an account kept in memory, and a second phone gets it; the recipes
// and meals there were stay as they were.
import { test } from "node:test";
import assert from "node:assert/strict";
import { changes, merge, type Known, type Remote, type Up, type Del } from "./records";

const F = (id: string, name: string, kcal: number) => ({ id, name, brand: "", basis: "100g" as const, calories: kcal, protein: 1, fats: 1, carbs: 1, fiber: 0, source: "Reference table", notes: "", reviewedAt: "", readyToEat: false });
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

test("DT363 AC3, AC6: a recipe from New recipe, once, on this phone and the other; the rest as it was", () => {
  const acc = account(), oats = F("f-oats", "Oats", 389), lentils = F("f-lentils", "Lentils, dry", 352);
  const old = { id: "m-old", title: "Lazy Burek", items: [{ id: "o1", food: oats, grams: 100, locked: false }], steps: ["Bake."], savedAt: "2026-11-20T10:00:00" };
  const a = phone(acc, { foods: [oats, lentils], meals: [old], feedback: [], items: [] }); a.sync("2026-12-03T09:00:00");
  // the empty template, named and given a food, then Save to My recipes
  const fresh = { id: "m-new", title: "", items: [] as any[], steps: [] as string[], savedAt: "2026-12-03T09:01:00" };
  const saved = { ...fresh, title: "Lentil stew", items: [{ id: "n1", food: lentils, grams: 250, locked: false }], savedAt: "2026-12-03T09:02:00" };
  a.edit("2026-12-03T09:02:00", (s) => ({ ...s, meals: [saved, ...s.meals] })); a.sync("2026-12-03T09:02:30");
  const b = phone(acc, { foods: [], meals: [], feedback: [], items: [] }); b.sync("2026-12-03T09:03:00");
  assert.deepEqual(b.s.meals.map((m: any) => m.title).sort(), ["Lazy Burek", "Lentil stew"]);
  const got = b.s.meals.find((m: any) => m.id === "m-new");
  assert.deepEqual(got.items.map((i: any) => [i.food.name, i.grams]), [["Lentils, dry", 250]]);
  assert.equal(got.fromMeal, undefined, "a new recipe comes from no meal");
  assert.deepEqual(b.s.meals.find((m: any) => m.id === "m-old").steps, ["Bake."], "the recipe there was is as it was");
  a.sync("2026-12-03T09:04:00");
  assert.equal(a.s.meals.filter((m: any) => m.title === "Lentil stew").length, 1, "once, also after the next sync");
});
