// DT367 (0.4.1, finding F1, board F1): the list stays after + Add; ✓ On plate takes the food off again.
import { test } from "node:test";
import assert from "node:assert/strict";
import { lastOnPlate } from "./canned";

test("DT367 AC4: ✓ On plate takes off the food added last, a drained can counts as its food", () => {
  const items = [{ id: "a", food: { id: "skyr" } }, { id: "b", food: { id: "oats" } }, { id: "c", food: { id: "skyr" } }, { id: "d", food: { id: "tuna~drained" } }];
  assert.equal(lastOnPlate(items, "skyr")?.id, "c");
  assert.equal(lastOnPlate(items, "oats")?.id, "b");
  assert.equal(lastOnPlate(items, "tuna")?.id, "d");
  assert.equal(lastOnPlate(items, "nutella"), undefined);
});
