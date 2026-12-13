// DT370 (0.4.3, board Stories322; product model 3.0, R8 and R9): the dot of a plate that waits. DT377 (0.4.11, board
// Stories329; model 3.2): the dot stands on Plate now (AC10); the Chef's sheet, its tile's name and its once line are gone.
import { test } from "node:test";
import assert from "node:assert/strict";
import { draftWaits } from "./plateStatus";

const food = (name: string) => ({ food: { name } });

test("DT370 AC4, DT377 AC10: the dot shows for a plate with foods in no meal, and only then", () => {
  assert.equal(draftWaits({ items: [food("Skyr, natural"), food("Oats")] }, false), true);
  assert.equal(draftWaits({ items: [] }, false), false, "an empty plate: no dot");
  assert.equal(draftWaits({ items: [food("Skyr")], plannedAt: { date: "2026-11-15", slotId: "s2" } }, false), false, "in the plan: no dot");
  assert.equal(draftWaits({ items: [food("Skyr")] }, true), false, "in a day: no dot");
});
