// DT361 (0.3.213, board Stories316): which cook is a line in Today's block Open.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cookIsOpen } from "./components/OpenBlock";

const at = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();
const p = (cook: any) => ({ state: { cook } }) as any;
const base = { id: "c", title: "Lazy Burek", plate: {}, ui: {}, inView: false, steps: 3, startedAt: at(1) };

test("DT361: a cook cooking or ready to eat, with no meal of today, is open", () => {
  assert.equal(cookIsOpen(p({ ...base, stage: "make" }), false), true);
  assert.equal(cookIsOpen(p({ ...base, stage: "eat" }), false), true);
});
test("DT361: a cook with its meal of today keeps its card in Next, not in Open", () => {
  assert.equal(cookIsOpen(p({ ...base, stage: "eat" }), true), false);
});
test("DT361: no cook, a cook on its page, or the note after a meal is not open", () => {
  assert.equal(cookIsOpen(p(undefined), false), false);
  assert.equal(cookIsOpen(p({ ...base, stage: "make", inView: true }), false), false);
  assert.equal(cookIsOpen(p({ ...base, stage: "carry", eatenAt: at(0.2) }), false), false);
});
test("DT361: a cook left from an earlier day is open", () => {
  assert.equal(cookIsOpen(p({ ...base, stage: "make", startedAt: at(40) }), false), true);
});
