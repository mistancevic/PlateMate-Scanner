import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cleanRawFoods, passedLine, rawFoodChecks, type RawCase } from "./rawFoods";
const CASES: RawCase[] = JSON.parse(readFileSync("evals/raw-foods-cases.json", "utf8")).cases, R01 = CASES[0];
const r = (name: string, grams: number, calories: number) => ({ name, grams, calories, protein: 5, fats: 5, carbs: 5, fiber: 1 });
const good = () => [{ n: 1, kind: "ready", minutes: 120, how: "knead, let it rise, bake.", raw: [r("Wheat flour", 55, 364), r("Olive oil", 3, 884), r("Dry yeast", 1, 325)] }, { n: 2, kind: "cooked", minutes: 15, how: "Mix, form, fry", raw: [r("Beef mince, raw", 200, 215), r("Onion", 50, 40), r("Black pepper", 1, 251)] }, { n: 3, kind: "cooked", minutes: 45, how: "Cut, mix with oil, bake", raw: [r("Potatoes, raw", 300, 77), r("Olive oil", 10, 884)] }];
const ask = (c: RawCase) => c.foods.map((f) => ({ name: f.name, grams: f.grams, label: f.label }));

test("DT402 AC14: ten meals, eight with something cooked, two with nothing to write", () => {
  assert.equal(CASES.length, 10); assert.equal(new Set(CASES.map((c) => c.id)).size, 10);
  assert.deepEqual(CASES.filter((c) => !c.foods.some((f) => f.cooked)).map((c) => c.id), ["R08", "R09"]);
  for (const c of CASES) { assert.ok(c.look && c.from); for (const f of c.foods) { assert.ok(f.grams > 0 && f.kcal > 0); assert.equal(!!f.cooked, !!f.weigh); if (f.weigh) { new RegExp(f.weigh.raw, "i"); assert.ok(f.weigh.min < f.weigh.max); } } }
});
test("DT402 AC15: a right answer passes every check", () => {
  const a = cleanRawFoods(ask(R01), { foods: good() })!; assert.ok(Object.values(rawFoodChecks(R01, a, 4100)).every(Boolean), JSON.stringify(rawFoodChecks(R01, a, 4100)));
  const tuna = CASES[8], none = cleanRawFoods(ask(tuna), { foods: tuna.foods.map((_, i) => ({ n: i + 1, kind: "raw", raw: [] })) })!; assert.ok(Object.values(rawFoodChecks(tuna, none, 900)).every(Boolean)); assert.equal(none[0].kind, "bought");
});
test("DT402 AC15: each check catches its own mistake", () => {
  const bad = (change: (f: any[]) => void, ms = 4000) => { const f: any[] = good(); change(f); return Object.entries(rawFoodChecks(R01, cleanRawFoods(ask(R01), { foods: f })!, ms)).filter(([, ok]) => !ok).map(([k]) => k); };
  assert.deepEqual(bad((f) => { f[0].kind = "cooked"; }), ["the usual answer is chosen"]);
  assert.deepEqual(bad((f) => { f[0] = { n: 1, kind: "bought", raw: [] }; }), ["every food I can make has raw foods", "the usual answer is chosen", "yeast and spices are there", "the method and the time are there", "the raw weight can be right"]);
  assert.deepEqual(bad((f) => { f[1].minutes = 0; }), ["the method and the time are there"]); assert.deepEqual(bad((f) => { f[1].how = "Bake at 200"; }), ["the method and the time are there"]);
  const c9 = CASES[8]; assert.equal(rawFoodChecks(c9, cleanRawFoods(ask(c9), { foods: [{ n: 2, kind: "cooked", raw: [r("Tomato", 120, 18)] }] })!, 900)["raw foods and foods with a label stay"], false);
  assert.ok(bad((f) => { f.pop(); }).includes("every food I can make has raw foods"));
  assert.ok(bad((f) => { f[1].raw[0].grams = 150; }).includes("the raw weight can be right"));
  assert.deepEqual(bad((f) => { f[2].raw[1].grams = 60; }), ["about the same energy as the meal"]);
  assert.deepEqual(bad(() => {}, 16000), ["under 15 seconds"]);
});
test("DT402 AC18: bread, a bun and ajvar are a choice: raw foods written, starting on It's ready; three meals carry the new rule", () => {
  const a = cleanRawFoods(ask(R01), { foods: good() })!; assert.deepEqual(a.map((x) => [x.kind, x.start]), [["cooked", "ready"], ["cooked", "make"], ["cooked", "make"]]);
  assert.deepEqual(CASES.flatMap((c) => c.foods.filter((f) => f.ready).map((f) => c.id + " " + f.name)), ["R01 Burger bun", "R07 Bread, wholegrain", "R10 Flatbread", "R10 Ajvar"]);
  assert.ok(CASES.every((c) => c.foods.every((f) => !f.ready || (f.cooked && !f.label))));
  assert.deepEqual(cleanRawFoods([{ name: "Bun", grams: 80 }], { foods: [{ n: 1, kind: "ready", raw: [] }] }), [{ n: 1, kind: "bought", raw: [] }]);
});
test("DT402 AC20: a fair home version: yeast and spices by name, enough potatoes, half a gram is not lost, all ten asked again", () => {
  assert.ok(CASES.every((c) => c.rule === 4)); assert.deepEqual(CASES.flatMap((c) => c.foods.filter((f) => f.needs).map((f) => c.id + " " + f.name)), ["R01 Burger bun", "R01 Beef patty, grilled", "R04 Bolognese sauce", "R07 Bread, wholegrain", "R10 Ćevapi, grilled"]);
  // the real answer of 28 December 2026, 11:10 (0.4.30): no yeast, no spices, too few potatoes
  const was = [{ n: 1, kind: "ready", raw: [r("Wheat flour", 53, 364), r("Butter", 5, 717), r("Sugar", 3, 400)] }, { n: 2, kind: "cooked", raw: [r("Beef mince, raw", 195, 250), r("Vegetable oil", 5, 884)] }, { n: 3, kind: "cooked", raw: [r("Potatoes, raw", 220, 77), r("Vegetable oil", 15, 884)] }];
  const c = rawFoodChecks(R01, cleanRawFoods(ask(R01), { foods: was })!, 7276); assert.equal(c["yeast and spices are there"], false); assert.equal(c["the raw weight can be right"], false);
  assert.deepEqual(cleanRawFoods([{ name: "Bun", grams: 80 }], { foods: [{ n: 1, kind: "ready", raw: [r("Dry yeast", 0.4, 325), r("Nothing", 0, 1)] }] })![0].raw.map((x) => [x.name, x.grams]), [["Dry yeast", 1]]);
});
test("DT402: what the AI sends is cleaned; a label always stays; a cooked food with no raw food stays as it is", () => {
  assert.equal(cleanRawFoods(ask(R01), null), null); assert.equal(cleanRawFoods(ask(R01), { foods: "no" }), null);
  const a = cleanRawFoods([{ name: "Patty", grams: 100, label: true }, { name: "Rice", grams: 100 }, { name: "Soup", grams: 100 }], { foods: [{ n: 1, kind: "cooked", raw: [r("Beef", 130, 200)] }, { n: 2, kind: "cooked", raw: [{ name: " ", grams: 40 }, { name: "Rice, dry", grams: -3 }] }, { n: 3, kind: "cooked", raw: [{ name: "Lentils, dry", grams: "40.4", calories: 99999 }] }] })!;
  assert.deepEqual(a.map((x) => [x.kind, x.raw.length]), [["bought", 0], ["raw", 0], ["cooked", 1]]); assert.deepEqual([a[2].raw[0].grams, a[2].raw[0].calories], [40, 900]);
});
test("DT402 AC16: the line counts what the cook passed; nine are enough", () => {
  const L = (p: number, f: number) => [...Array(p).fill("pass"), ...Array(f).fill("fail"), ...Array(10 - p - f).fill(undefined)];
  assert.equal(passedLine(L(0, 0)), ""); assert.match(passedLine(L(3, 1)), /3 of 10\. 6 left to judge/); assert.match(passedLine(L(9, 1)), /9 of 10\. That is enough/); assert.match(passedLine(L(8, 2)), /needs 9/);
});
