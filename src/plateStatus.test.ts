// B177 (0.3.214, board Stories314; product model 1.5, R9): the Plate's status as a document.
import { test } from "node:test";
import assert from "node:assert/strict";
import { plateStatus, draftWaits } from "./plateStatus";

test("B177 AC2: Draft from the first opening, empty too; foods and a name keep it a draft", () => {
  assert.equal(plateStatus({}, false), "draft");
  assert.equal(plateStatus({ plannedAt: undefined, savedPlate: undefined }, false), "draft");
});
test("B177 AC2: Saved once the plate is in a day, in the plan or in My recipes", () => {
  assert.equal(plateStatus({}, true), "saved");
  assert.equal(plateStatus({ plannedAt: { date: "2026-12-01", slotId: "dinner" } }, false), "saved");
  assert.equal(plateStatus({ savedPlate: { id: "m1", sig: "x" } }, false), "saved");
});
test("B177 AC6: a draft with foods waits on Today; an empty plate does not", () => {
  assert.equal(draftWaits({ items: [] }, false), false);
  assert.equal(draftWaits({ items: [1] }, false), true);
  assert.equal(draftWaits({ items: [1], plannedAt: {} }, false), false);
  assert.equal(draftWaits({ items: [1] }, true), false);
});
