// B184 (0.4.15, board Stories333; Coach Milan 15 December 2026, Go 21:02): the PD number never covers Energy, Weight and
// Protein, and the three are exactly as high as its digits. The numbers are the ones measured on the board, at 390, 360, 320
import { test } from "node:test";
import assert from "node:assert/strict";
import { PD_GAP, pdPitch, pdSize } from "./pdFit";

const HERO = 84, TWO = 167, ONE = 119; // 13.3 and 5.4 at 84 px
test("AC1, AC3: the number keeps its size where there is room", () => {
  assert.equal(pdSize(HERO, ONE, 290 - 112 - PD_GAP), 84); // 360 px, Srpski, 5,4
  assert.equal(pdSize(HERO, TWO, 290 - 112 - PD_GAP), 83); // 360 px, Srpski, 13,3
  assert.equal(pdSize(HERO, TWO, 320 - 126 - PD_GAP), 84); // 390 px, German, 2.005 kcal
  assert.equal(pdSize(HERO, ONE, 250 - 112 - PD_GAP), 84); // 320 px, 5,4
});
test("AC2: without room it takes the biggest size that fits, and never more than the room", () => {
  for (const room of [112, 126, 138, 152, 166, 167, 168, 400]) { const s = pdSize(HERO, TWO, room); assert.ok(s <= HERO && (s * TWO) / HERO <= room + 0.001, `${room}: ${s}`); assert.ok(s === HERO || ((s + 1) * TWO) / HERO > room, `${room}: ${s} is the biggest`); }
});
test("nothing to measure: the number keeps its size", () => { assert.equal(pdSize(HERO, 0, 100), 84); assert.equal(pdSize(HERO, TWO, 0), 84); assert.equal(pdSize(HERO, TWO, -5), 84); });
test("AC4: three rows are as high as the digits, at every size", () => {
  for (const [digits, row] of [[60, 11.75], [54.25, 11.75], [45, 11.75]]) assert.ok(Math.abs(2 * pdPitch(digits, row) + row - digits) < 1e-9);
  assert.equal(pdPitch(8, 11), 0);
});
