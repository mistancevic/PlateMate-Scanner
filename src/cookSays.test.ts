// DT375 (0.4.36): what a planned meal says while I cook it and after, and the cook of a meal I took out
import test from "node:test";
import assert from "node:assert/strict";
import { cookOut, cookSays, dishesIn } from "./cookSays";
import { kitchenMark } from "./recipeMark";
import { cookedFrom } from "./cooking";
const slots = () => [{ id: "breakfast", name: "Breakfast", time: "07:30" }, { id: "lunch", name: "Lunch", time: "13:45" }];
const D = "2026-11-15", M = "2026-11-16";
const fill = (date: string) => ({ date, slotId: "lunch", name: "Lunch", time: "13:45", dayName: "today", mealId: "soup", mode: "eat" as const });
const cook = (x: any = {}) => ({ id: "c", startedAt: `${D}T12:00:00Z`, title: "Lentil soup", recipeId: "soup", stage: "make", plate: { pick: "meal:lunch" }, ui: { ticks: ["r0", "s0"] }, steps: 3, filling: fill(D), ...x }) as any;
const soup = { title: "Lentil soup", mealId: "soup" }, S = (x: any) => ({ feedback: [], items: [], ...x }) as any;
test("DT375 AC3: cooking now with the step, for its slot and day only", () => {
  assert.deepEqual(cookSays(S({ cook: cook() }), { date: D, slotId: "lunch" }, soup, slots), { kind: "cooking", at: { k: 2, n: 3 } });
  assert.equal(cookSays(S({ cook: cook() }), { date: D, slotId: "breakfast" }, soup, slots), null);
  assert.equal(cookSays(S({ cook: cook() }), { date: M, slotId: "lunch" }, soup, slots), null);
  assert.equal(cookSays(S({ cook: cook() }), { date: D, slotId: "lunch" }, { title: "Rice", mealId: "rice" }, slots), null);
  assert.equal(cookSays(S({ cook: cook({ filling: fill(M) }) }), { date: M, slotId: "lunch" }, soup, slots)?.kind, "cooking");
});
test("DT375 AC7: cooked only while its record waits for the clock", () => {
  const f = (status: string, waits?: true) => ({ id: "f", status, waits, slot: fill(D), meal: { id: "soup", title: "Lentil soup", items: [] }, createdAt: `${D}T12:45:00Z` });
  const at = { date: D, slotId: "lunch" }, d = { ...soup, cooked: "f" };
  assert.deepEqual(cookSays(S({ feedback: [f("prepared", true)] }), at, d, slots), { kind: "cooked" });
  assert.equal(cookSays(S({ feedback: [f("not-used")] }), at, d, slots), null);
  assert.equal(cookSays(S({ feedback: [] }), at, d, slots), null);
});
test("DT375 AC6: taken out, the cook keeps its steps and is in no slot; another dish out changes nothing", () => {
  const s = S({ cook: cook() }), at = { date: D, slotId: "lunch" }, n = cookOut(s, at, [soup], [], slots);
  assert.equal(n.cook!.filling, undefined); assert.equal(n.cook!.plate.pick, undefined); assert.deepEqual(n.cook!.ui.ticks, ["r0", "s0"]); assert.equal(n.cook!.stage, "make");
  assert.equal(cookOut(s, at, [{ title: "Rice", mealId: "rice" }], [soup], slots), s);
  assert.equal(cookOut(s, at, [soup], [soup], slots), s);
  assert.equal(cookOut(s, { date: M, slotId: "lunch" }, [soup], [], slots), s);
  const v = S({ cook: cook({ inView: true }) }); assert.equal(cookOut(v, at, [soup], [], slots), v);
  assert.deepEqual(dishesIn({ ...soup, skipped: true } as any), []);
});
test("DT375 AC8: from the kitchen from Cooked on; a meal of another day has no date yet", () => {
  const f = (at: string, status = "prepared") => ({ id: "f", status, waits: true, recipeId: "soup", prep: { went: "as" }, meal: { id: "soup", title: "Lentil soup", items: [] }, createdAt: at }) as any, m = { id: "soup", title: "Lentil soup" } as any;
  assert.deepEqual(kitchenMark(m, []), { cooked: false, at: null });
  const now = new Date().toISOString(); assert.deepEqual(kitchenMark(m, [f(now)]), { cooked: true, at: now });
  assert.deepEqual(kitchenMark(m, [f(new Date(Date.now() + 3 * 86400000).toISOString())]), { cooked: true, at: null });
  assert.equal(kitchenMark(m, [f(now, "not-used")]).cooked, false);
});
test("DT375 AC10: with nothing kept, the way back goes by the day", () => { assert.equal(cookedFrom(D, D), "home"); assert.equal(cookedFrom(M, D), "plan"); });
