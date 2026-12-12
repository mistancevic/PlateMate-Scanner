// B182 AC1, AC3, AC4: each answer of Open Food Facts has its kind
import { test } from "node:test";
import assert from "node:assert/strict";
import { offKind, OFF_WORDS } from "./offAnswer";

test("B182: Open Food Facts' answers: found, missing, busy, down", () => {
  assert.equal(offKind(200, { status: 1, product: { product_name: "Skyr" } }), "found");
  assert.equal(offKind(404, { code: "4260345270999", status: 0, status_verbose: "product not found" }), "missing");
  assert.equal(offKind(200, { status: 0, status_verbose: "product not found" }), "missing");
  assert.equal(offKind(429, null), "busy");
  assert.equal(offKind(503, null), "busy");
  assert.equal(offKind(500, null), "down");
  assert.equal(offKind(502, "Bad gateway"), "down");
  assert.equal(offKind(404, null), "down");
  assert.match(OFF_WORDS.missing, /^Not in the Open Food Facts database yet\.$/);
});
