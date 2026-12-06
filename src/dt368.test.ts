// DT368 (0.4.2, finding F1, way 2, board F1): a hold on + Add selects; a tap ticks, a second tap unticks; the foods go on in that order.
import { test } from "node:test";
import assert from "node:assert/strict";
import { pickToggle } from "./canned";

test("DT368 AC2, AC3: tick, untick, and the order of ticking", () => {
  let x = ["skyr"];
  x = pickToggle(x, "oats"); x = pickToggle(x, "nutella");
  assert.deepEqual(x, ["skyr", "oats", "nutella"]);
  x = pickToggle(x, "nutella");
  assert.deepEqual(x, ["skyr", "oats"]);
  x = pickToggle(pickToggle(x, "skyr"), "skyr");
  assert.deepEqual(x, ["oats", "skyr"], "ticked again, it goes to the end");
});
