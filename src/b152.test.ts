// B152 (0.3.216, board Stories318; Coach Milan, Go 2 December 2026, 20:05): a photo of one portion onto the whole dish.
// AC1: the photo's foods on the plate already are found (the same food, the same food of the table, the same kind). AC2: how
// much of the plate the photo is, by energy. AC5: the new foods apart. AC4 and AC8: the recipe Save it makes keeps its
// portions and its foods through an account kept in memory, and a second phone gets them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { photoSame, onPlateAlready, kindKey, r10 } from "./photoMatch";
import { changes, merge, type Known, type Remote, type Up, type Del } from "./records";

const F = (id: string, name: string, kcal: number, refId?: string) => ({ id, name, brand: "", basis: "100g" as const, calories: kcal, protein: 1, fats: 1, carbs: 1, fiber: 0, source: "Reference table", notes: "", reviewedAt: "", readyToEat: false, ...(refId ? { refId } : {}) });
const I = (food: any, grams: number, est = false) => ({ id: food.id + grams, food, grams, locked: false, ...(est ? { est: { low: grams * 0.75, high: grams * 1.3 } } : {}) }) as any;
const dish = [I(F("f-shrimp", "Shrimp, raw", 85, "shrimp"), 700), I(F("f-passata", "Tomato passata", 38), 500), I(F("f-oil", "Olive oil", 884, "olive-oil"), 50), I(F("f-pasta", "Pasta, dry", 371), 500)];
const portion = [I(F("r1", "Prawns", 99), 50, true), I(F("f-passata", "Tomato passata", 38), 80, true), I(F("r3", "Olive oil", 884), 8, true), I(F("r4", "Pasta, cooked", 158), 220, true)];
const salad = I(F("r5", "Mixed salad, dressed", 60), 90, true);

test("B152 AC1: the same food, the same food of the table, or the same kind", () => {
  assert.equal(onPlateAlready(dish[1], portion[1]), true, "the same food");
  assert.equal(onPlateAlready(dish[2], portion[2]), true, "olive oil by its name in the table, or its kind");
  assert.equal(onPlateAlready(dish[3], portion[3]), true, "pasta dry and pasta cooked are one kind");
  assert.equal(onPlateAlready(dish[0], portion[0]), true, "shrimp and prawns are one kind");
  assert.equal(kindKey("Mixed salad, dressed") === kindKey("Mixed nuts"), false, "mixed salad is not mixed nuts");
  assert.equal(onPlateAlready(I(F("a", "Tomato, raw", 18), 100), I(F("b", "Tomato passata", 38), 80)), false, "a tomato is not passata");
});

test("B152 AC2: the photo's energy against the plate's, and the portions", () => {
  const s = photoSame(dish, portion)!;
  assert.deepEqual([s.same, s.fresh], [[0, 1, 2, 3], []]);
  assert.equal(r10(s.readKcal), 500); assert.equal(r10(s.plateKcal), 3080); assert.equal(s.n, 6);
  // a photo of about the whole plate: no count
  assert.equal(photoSame(dish, dish.map((i: any) => ({ ...i, grams: i.grams * 0.8 })))!.n, null);
});

test("B152 AC5, AC6: the new foods apart; none the same, nothing found", () => {
  const s = photoSame(dish, [...portion, salad])!;
  assert.deepEqual([s.same, s.fresh], [[0, 1, 2, 3], [4]]);
  assert.equal(s.n, 6, "a side on the photo does not change the count");
  assert.equal(photoSame(dish, [salad]), null);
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

test("B152 AC4, AC8: Save it with the photo of one portion: the whole dish, 6 portions, on this phone and the other", () => {
  const acc = account(); const foods = dish.map((i: any) => i.food);
  const a = phone(acc, { foods, meals: [], feedback: [], items: structuredClone(dish), title: "Prawn fusilli" }); a.sync("2026-12-02T20:00:00");
  const total = dish.reduce((n: number, i: any) => n + i.grams, 0);
  a.edit("2026-12-02T20:01:00", (s) => ({ ...s, meals: [{ id: "m-pf", title: "Prawn fusilli", items: structuredClone(dish), steps: [], savedAt: "2026-12-02T20:01:00", makes: { n: 6, unit: "portions" }, portion: Math.round(total / 6) }, ...s.meals] }));
  a.sync("2026-12-02T20:01:30");
  const b = phone(acc, { foods: [], meals: [], feedback: [], items: [] }); b.sync("2026-12-02T20:02:00");
  const m = b.s.meals.find((x: any) => x.id === "m-pf");
  assert.ok(m, "the recipe is on the second phone");
  assert.deepEqual(m.makes, { n: 6, unit: "portions" });
  assert.equal(m.portion, 292);
  assert.deepEqual(m.items.map((i: any) => [i.food.name, i.grams]), [["Shrimp, raw", 700], ["Tomato passata", 500], ["Olive oil", 50], ["Pasta, dry", 500]]);
  assert.deepEqual(a.s.items.map((i: any) => i.grams), [700, 500, 50, 500], "the plate's foods stay as they were");
});
