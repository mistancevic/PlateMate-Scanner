// DT370 (0.4.3, board Stories322; product model 3.0, R8 and R9): Chef in the bottom menu; the dot, the tile's name, the once line.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chefOnce, draftName, draftWaits } from "./plateStatus";

const food = (name: string) => ({ food: { name } });

test("DT370 AC4: the dot shows for a plate with foods in no meal, and only then", () => {
  assert.equal(draftWaits({ items: [food("Skyr, natural"), food("Oats")] }, false), true);
  assert.equal(draftWaits({ items: [] }, false), false, "an empty plate: no dot");
  assert.equal(draftWaits({ items: [food("Skyr")], plannedAt: { date: "2026-11-15", slotId: "s2" } }, false), false, "in the plan: no dot");
  assert.equal(draftWaits({ items: [food("Skyr")] }, true), false, "in a day: no dot");
});

test("DT370 AC5: the tile A meal names the plate: its name, else its foods", () => {
  assert.equal(draftName({ title: "", items: [food("Skyr, natural"), food("Oats")] }, "Meal"), "Skyr & Oats");
  assert.equal(draftName({ title: "", items: [food("Skyr"), food("Oats"), food("Banana, raw")] }, "Meal"), "Skyr, Oats & Banana");
  assert.equal(draftName({ title: "Breakfast bowl", items: [food("Skyr")] }, "Meal"), "Breakfast bowl");
  assert.equal(draftName({ title: "  ", items: [] }, "Meal"), "Meal");
});

test("DT370 AC11: the line about the Plate, once, only to an account used before", () => {
  const used = { meals: [{}], feedback: [] }, fresh = { meals: [], feedback: [] };
  assert.equal(chefOnce(false, used), true, "first opening, an account with meals: the line shows");
  assert.equal(chefOnce(true, used), false, "second opening: gone");
  assert.equal(chefOnce(false, fresh), false, "a new account never sees it");
  assert.equal(chefOnce(false, { meals: [], feedback: [{}] }), true, "plates on record count as used");
});
