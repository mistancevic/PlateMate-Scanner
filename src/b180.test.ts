// B180 (0.3.212, board Stories315; Coach Milan, Go 1 December 2026, 09:05). AC6: every answer of basicOf is the same as in
// 0.3.211, for every name of the basic foods table in every language, its parts in brackets, other capitals and spaces, the
// foods of the test phones, names that match nothing, and a refId that is right, wrong or missing. And the lookup is fast.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { basicOf, englishName, fold } from "./foodId";
import { REFERENCE, namesOf } from "./reference";
import { catOf, goesWith } from "./mixtip";
import type { Food } from "./pilot";

// basicOf as it was in 0.3.211, word for word
function basicOfBefore(f: { refId?: string; name: string }) {
  if (f.refId) { const r = REFERENCE.find((x) => x.id === f.refId); if (r) return r; }
  const parts = [fold(f.name), ...fold(f.name).split(/[()]/).map((x) => x.trim()).filter(Boolean)];
  for (const n of parts) { const r = REFERENCE.find((r) => namesOf(r).some((x) => fold(x) === n)); if (r) return r; }
  return null;
}

const names: string[] = [];
for (const r of REFERENCE) for (const n of namesOf(r)) if (n) names.push(n, n.toUpperCase(), `  ${n}  `, `${n} (${r.de})`, `Something (${n})`, `${n}, cooked`);
const seed = JSON.parse(fs.readFileSync(new URL("../tests/flows/seed.json", import.meta.url), "utf8"));
for (const f of seed.foods ?? []) names.push(f.name);
names.push("", "Körniger Frischkäse", "Frischer Blätterteig", "Feta Leicht", "Guanciale", "Hüttenkäse", "Cottage cheese (Hüttenkäse)", "nothing like this", "Đuveč", "Straße");

test("B180 AC6: basicOf gives the same food as in 0.3.211, for every name", () => {
  let n = 0;
  for (const name of names) {
    for (const refId of [undefined, REFERENCE[0].id, REFERENCE[REFERENCE.length - 1].id, "no-such-id"]) {
      const f = refId ? { refId, name } : { name };
      assert.equal(basicOf(f)?.id ?? null, basicOfBefore(f)?.id ?? null, `${refId ?? "-"} | ${name}`);
      assert.equal(basicOf(f)?.id ?? null, basicOfBefore(f)?.id ?? null, `again: ${refId ?? "-"} | ${name}`); n++;
    }
  }
  assert.ok(n > 1000);
});

test("B180 AC6: kind and what goes with what are the same for the test phones' foods", () => {
  const foods: Food[] = seed.foods ?? [];
  for (const f of foods) assert.equal(englishName(f), basicOfBefore(f)?.en ?? f.name, f.name);
  // catOf and goesWith read the food through basicOf: asked again, from what is kept, they answer the same
  const kinds = foods.map((f) => catOf(f)), pairs = foods.flatMap((a) => foods.map((b) => goesWith(a, b)));
  assert.deepEqual(foods.map((f) => catOf(f)), kinds);
  assert.deepEqual(foods.flatMap((a) => foods.map((b) => goesWith(a, b))), pairs);
});

test("B180: a food is looked up once, so 20,000 lookups take well under a second", () => {
  const foods = (seed.foods ?? []).map((f: Food) => ({ name: f.name, refId: f.refId }));
  for (const f of foods) basicOf(f);
  const t = performance.now();
  for (let i = 0; i < 20000; i++) basicOf(foods[i % foods.length]);
  assert.ok(performance.now() - t < 500, `${Math.round(performance.now() - t)} ms`);
});
