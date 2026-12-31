// DT406 (0.4.41, board Stories360): the total of each part of a recipe, in Foods
import test from "node:test";
import assert from "node:assert/strict";
import { partGroups, partSum } from "./parts";
const f = (calories: number | null, protein: number | null) => ({ calories, protein }) as any;
const it = (grams: number, part?: string, food = f(100, 10)) => ({ grams, food, ...(part ? { part } : {}) });

test("DT406 AC1, AC5: the parts in the order they first come, each once, the foods in no part last", () => {
  const g = partGroups([it(10, "Dough"), it(20), it(30, "Cream"), it(40, "Dough")]);
  assert.deepEqual(g.map((x) => [x.part, x.items.map((i) => i.grams)]), [["Dough", [10, 40]], ["Cream", [30]], ["", [20]]]);
});
test("DT406 AC6: with no parts there is no group; one part alone is one group, so it gets no total", () => {
  assert.deepEqual(partGroups([it(10), it(20)]), []);
  assert.equal(partGroups([it(10, "Dough")]).length, 1);
});
test("DT406 AC1: the total is the sum of the grams, and PD is over all foods of the part", () => {
  const s = partSum([it(300, "D", f(348, 10)), it(130, "D", f(47, 3.4)), it(60, "D", f(137, 11.9)), it(30, "D", f(741, 0.7))]);
  assert.equal(s.grams, 520); assert.equal(Math.round(s.pd! * 10) / 10, 3);
});
test("DT406: no energy, no PD; a food with no grams counts for nothing; the totals add up to the recipe", () => {
  assert.equal(partSum([it(5, "Salt", f(0, 0))]).pd, null);
  assert.deepEqual(partSum([it(0, "X"), it(50, "X")]), { grams: 50, pd: 10 });
  const all = [it(520, "A"), it(300, "B"), it(60, "C"), it(18)];
  assert.equal(partGroups(all).reduce((n, g) => n + partSum(g.items).grams, 0), 898);
});
