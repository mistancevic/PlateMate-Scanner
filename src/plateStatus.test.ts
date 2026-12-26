// B177 (0.3.214, board Stories314; product model 1.5, R9): the Plate's status as a document.
import { test } from "node:test";
import assert from "node:assert/strict";
import { plateStatus, plateTag, draftWaits } from "./plateStatus";

test("B177 AC2: Draft from the first opening, empty too; foods and a name keep it a draft", () => {
  assert.equal(plateStatus({}, false), "draft");
  assert.equal(plateStatus({ plannedAt: undefined }, false), "draft");
});
// Changed by DT371 (0.4.5; product model 3.0, R9): the tag says In Plan once the plate is in a meal; Saved is no word of the Plate
test("DT371 AC2 to AC4: in the plan once the plate is in a meal: eaten in a day, or planned; a plate in My recipes only is a Draft", () => {
  assert.equal(plateStatus({}, true), "inplan");
  assert.equal(plateStatus({ plannedAt: { date: "2026-12-01", slotId: "dinner" } }, false), "inplan");
  assert.equal(plateStatus({ savedPlate: { id: "m1", sig: "x" } } as { plannedAt?: unknown }, false), "draft");
});
test("B177 AC6: a draft with foods waits on Today; an empty plate does not", () => {
  assert.equal(draftWaits({ items: [] }, false), false);
  assert.equal(draftWaits({ items: [1] }, false), true);
  assert.equal(draftWaits({ items: [1], plannedAt: {} }, false), false);
  assert.equal(draftWaits({ items: [1] }, true), false);
});
// DT393 (0.4.27, product model 3.13, R9): the tag says where the plate counts
test("DT393 AC1 to AC3, AC6: the slot and its day; no slot or no food, no tag", () => {
  const at = (date: string, name = "Dinner") => plateTag({ name, date }, 2, "2026-11-15");
  assert.equal(plateTag(null, 2, "2026-11-15"), null);
  assert.equal(plateTag({ name: "Dinner", date: "2026-11-15" }, 0, "2026-11-15"), null, "an empty plate gets it with its first food");
  assert.equal(at("2026-11-15"), "Dinner, today"); assert.equal(at("2026-11-16"), "Dinner, tomorrow"); assert.equal(at("2026-11-14", "Lunch"), "Lunch, yesterday");
  assert.equal(at("2026-11-19"), "Dinner, Thu 19"); assert.equal(at("2026-11-10", "Snack"), "Snack, Tue 10");
  assert.equal(plateTag({ name: "Dinner", date: "2026-11-01" }, 1, "2026-10-31"), "Dinner, tomorrow", "over the end of a month");
  assert.equal(plateTag({ name: "Dinner", date: "2026-10-26" }, 1, "2026-10-25"), "Dinner, tomorrow", "over the change of the clock");
});
