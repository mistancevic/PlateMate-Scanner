// DT387 (0.4.42, board Stories361): the plan in the account. Two phones and one account, with the app's own rules (src/planSync.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import { byTheClock, settlePlan, settleState } from "./clock";
import { changedSlots, doneStamps, loseMeals, mergePlan, planSent, planSig, planUps, stampPlan, takePlan, type PlanKnown, type SlotRow, type Stamp } from "./planSync";
import { withPlanned, type Planned, type PlannedMeal } from "./planned";
import type { PilotState } from "./pilot";

const food = (id: string, k = 200) => ({ id, name: id, brand: "", source: "manual", basis: 100, unit: "g", calories: k, protein: 20, fats: 5, carbs: 5, fiber: 1, photo: "data:image/png;base64,xx" }) as any;
const meal = (id: string, g = 200, more: Partial<PlannedMeal> = {}): PlannedMeal => ({ title: id, kcal: 400, protein: 40, source: "mine", mealId: id, items: [{ id: `i-${id}`, food: food(id), grams: g, locked: false }] as any, portion: g, ...more });
const D = "2027-01-04", Z = "T00:00:00.000Z", at = (h: number, d = D) => `${d}T${String(h).padStart(2, "0")}:00:00.000Z`; void Z;
type Acct = Map<string, SlotRow>;
type Phone = { plan: Planned; known: PlanKnown; stamps: Record<string, Stamp>; s: PilotState };
const phone = (plan: Planned = {}): Phone => ({ plan, known: { slots: {} }, stamps: {}, s: { feedback: [], meals: [], foods: [] } as any });
const put = (p: Phone, slot: string, m: PlannedMeal | null, t: string, how: "me" | "app" = "me", date = D) => { const next = m ? withPlanned(p.plan, date, slot, m) : withPlanned(p.plan, date, slot, null); p.stamps = stampPlan(p.stamps, p.known, changedSlots(p.plan, next), how, t); p.plan = next; };
const sync = (p: Phone, a: Acct, t: string) => {
  const before = p.stamps, x = mergePlan(p.plan, structuredClone([...a.values()]), p.known, before); p.plan = takePlan(p.plan, x.takes); p.s = loseMeals(p.s, x.lost, t).state; p.stamps = doneStamps(p.stamps, before, x.stamps); p.known = { ...x.known, full: true };
  const st = p.stamps, ups = planUps(p.plan, p.known, st, t); for (const u of ups) a.set(`${u.date}/${u.slot}`, structuredClone(u)); const d = planSent(p.known, p.stamps, st, ups); p.known = d.known; p.stamps = d.stamps; return ups.length;
};
const titles = (p: Phone) => Object.fromEntries(Object.entries(p.plan[D] ?? {}).map(([k, v]) => [k, v.title])), kept = (p: Phone) => p.s.feedback.filter((f) => f.status === "not-used").map((f) => f.meal.title), ate = (p: Phone) => p.s.feedback.filter((f) => f.status === "eaten").map((f) => f.meal.title);
const clock = (p: Phone, now: string, from = D) => { const x = byTheClock(p.s.feedback, p.plan, { from, now: new Date(now), slotOf: (_d, id) => ({ name: id, time: "12:00" }) }); if (!x) return; p.s = settleState(p.s, x); const next = settlePlan(p.plan, x); p.stamps = stampPlan(p.stamps, p.known, changedSlots(p.plan, next), "app", now); p.plan = next; };

test("DT387 AC1, AC2: a phone with nothing gets the whole plan; a second look sends nothing", () => {
  const a: Acct = new Map(), one = phone(), two = phone(); put(one, "lunch", meal("soup"), at(8)); put(one, "dinner", meal("salmon"), at(8)); sync(one, a, at(9));
  assert.equal(sync(two, a, at(10)), 0); assert.deepEqual(titles(two), { lunch: "soup", dinner: "salmon" }); assert.equal(sync(one, a, at(11)), 0);
  assert.ok(![...a.values()].some((r) => JSON.stringify(r).includes("data:image")), "no photo goes into the account's plan");
});
test("DT387 AC3: two slots from two phones both stay", () => {
  const a: Acct = new Map(), one = phone(), two = phone(); sync(one, a, at(7)); sync(two, a, at(7)); put(one, "lunch", meal("soup"), at(8)); put(two, "dinner", meal("burger"), at(9)); sync(one, a, at(10)); sync(two, a, at(10)); sync(one, a, at(11));
  assert.deepEqual(titles(one), { lunch: "soup", dinner: "burger" }); assert.deepEqual(titles(two), titles(one)); assert.deepEqual([...kept(one), ...kept(two)], []);
});
for (const order of ["earlier first", "later first"]) test(`DT387 AC4: the same slot on both phones, sent ${order}: the later change counts, the other meal is kept once`, () => {
  const a: Acct = new Map(), one = phone(), two = phone(); sync(one, a, at(7)); sync(two, a, at(7)); put(one, "dinner", meal("salmon"), at(18)); put(two, "dinner", meal("burger"), at(19));
  for (const p of order === "earlier first" ? [one, two, one] : [two, one, two]) sync(p, a, at(20));
  assert.equal(titles(one).dinner, "burger"); assert.equal(titles(two).dinner, "burger"); assert.deepEqual([...kept(one), ...kept(two)], ["salmon"]);
  const k = [...one.s.feedback, ...two.s.feedback][0]; assert.deepEqual(k.outOf, { date: D, slotId: "dinner" }); assert.equal(k.meal.items[0].grams, 200);
});
test("DT387: a meal I saw and replaced is replaced, with nothing kept twice", () => {
  const a: Acct = new Map(), one = phone(), two = phone(); put(one, "dinner", meal("salmon"), at(8)); sync(one, a, at(8)); sync(two, a, at(9)); put(two, "dinner", meal("burger"), at(10)); sync(two, a, at(10)); sync(one, a, at(11));
  assert.equal(titles(one).dinner, "burger"); assert.deepEqual([...kept(one), ...kept(two)], []);
});
test("DT387 AC5: a slot I emptied is empty on the other phone and does not come back; one that is only missing is never emptied", () => {
  const a: Acct = new Map(), one = phone(), two = phone(); put(one, "dinner", meal("salmon"), at(8)); sync(one, a, at(8)); sync(two, a, at(9)); put(two, "dinner", null, at(10)); sync(two, a, at(10)); sync(one, a, at(11)); sync(two, a, at(12));
  assert.deepEqual(titles(one), {}); assert.deepEqual(titles(two), {});
  put(one, "dinner", meal("soup"), at(13)); sync(one, a, at(13)); one.plan = {}; assert.equal(sync(one, a, at(14)), 0); assert.equal(a.get(`${D}/dinner`)!.m!.title, "soup");
});
test("DT387 AC6: the first time two old plans are put together; the phone opened first stays in the slot, the other is kept", () => {
  const a: Acct = new Map(), one = phone({ [D]: { breakfast: meal("skyr"), dinner: meal("salmon") } }), two = phone({ [D]: { lunch: meal("soup"), dinner: meal("burger") } }); sync(one, a, at(8)); sync(two, a, at(9)); sync(one, a, at(10));
  assert.deepEqual(titles(one), { breakfast: "skyr", dinner: "salmon", lunch: "soup" }); assert.deepEqual(titles(two), { lunch: "soup", dinner: "salmon", breakfast: "skyr" }); assert.deepEqual([...kept(one), ...kept(two)], ["burger"]);
  // the same meal in both is nothing to keep
  const b: Acct = new Map(), x = phone({ [D]: { dinner: meal("salmon") } }), y = phone({ [D]: { dinner: meal("salmon", 200, { note: "n" }) } }); sync(x, b, at(8)); sync(y, b, at(9)); assert.deepEqual(kept(y), []);
});
test("DT387 AC6: a past slot that both phones counted keeps what I ate as it is", () => {
  const a: Acct = new Map(), old = (id: string) => ({ id: `ap-${D}-dinner`, meal: { id, title: id, items: [], portion: 1, savedAt: "" }, recipeId: id, status: "eaten", asPlanned: true, slot: { date: D, slotId: "dinner", name: "dinner", time: "12:00" }, taste: "", notes: "", createdAt: at(12) }) as any;
  const one = phone({ [D]: { dinner: meal("salmon", 200, { settled: `ap-${D}-dinner` }) } }), two = phone({ [D]: { dinner: meal("burger", 200, { settled: `ap-${D}-dinner` }) } }); one.s.feedback = [old("salmon")]; two.s.feedback = [old("salmon")];
  sync(one, a, at(20)); sync(two, a, at(21)); assert.deepEqual(ate(two), ["salmon"]); assert.deepEqual(kept(two), []); assert.equal(titles(two).dinner, "salmon");
});
test("DT387 AC7, AC9: nothing from the account changes nothing here; what was planned meanwhile goes up later", () => {
  const a: Acct = new Map(), one = phone(); put(one, "lunch", meal("soup"), at(8)); sync(one, a, at(8)); const x = mergePlan(one.plan, [], one.known, one.stamps); assert.deepEqual([x.takes, x.lost], [[], []]);
  put(one, "dinner", meal("burger"), at(9)); assert.equal(planUps(one.plan, one.known, one.stamps, at(9)).length, 1); assert.equal(sync(one, a, at(10)), 1); assert.equal(planUps(one.plan, one.known, one.stamps, "").length, 0);
});
test("DT387 AC11: the same meal counted on two phones is one record", () => {
  const a: Acct = new Map(), one = phone(), two = phone(); put(one, "lunch", meal("soup"), at(8)); sync(one, a, at(8)); sync(two, a, at(9)); clock(one, at(14)); clock(two, at(15));
  assert.equal(one.s.feedback[0].id, two.s.feedback[0].id); sync(one, a, at(16)); sync(two, a, at(16)); assert.deepEqual(ate(two), ["soup"]); assert.deepEqual(kept(two), []);
});
test("DT387 AC12: a phone that went back to 0.4.41 for a while: its change has no time; it goes up when the account's slot did not change, else it is kept", () => {
  const a: Acct = new Map(), one = phone(), two = phone(); put(one, "dinner", meal("salmon"), at(8)); sync(one, a, at(8)); sync(two, a, at(8)); one.plan = withPlanned(one.plan, D, "dinner", meal("burger")); const b = new Map(a);
  sync(one, b, at(9)); assert.equal(b.get(`${D}/dinner`)!.m!.title, "burger");
  const c = phone(); sync(c, a, at(9)); c.plan = withPlanned(c.plan, D, "dinner", meal("skyr")); put(two, "dinner", meal("soup"), at(10)); sync(two, a, at(10)); sync(c, a, at(11)); assert.equal(titles(c).dinner, "soup"); assert.deepEqual(kept(c), ["skyr"]);
});
test("DT387 AC14: a change the app made by itself never wins over mine, whatever its time, and is kept nowhere", () => {
  const a: Acct = new Map(), one = phone(), two = phone(); put(one, "dinner", meal("salmon"), at(8)); sync(one, a, at(8)); sync(two, a, at(8)); put(two, "dinner", meal("salmon", 300), at(20), "app"); put(one, "dinner", meal("burger"), at(10)); sync(one, a, at(11)); sync(two, a, at(21)); sync(one, a, at(22));
  assert.equal(titles(two).dinner, "burger"); assert.equal(titles(one).dinner, "burger"); assert.deepEqual([...kept(one), ...kept(two)], []);
  // sent the other way round
  const b: Acct = new Map(), x = phone(), y = phone(); put(x, "dinner", meal("salmon"), at(8)); sync(x, b, at(8)); sync(y, b, at(8)); put(y, "dinner", meal("salmon", 300), at(20), "app"); put(x, "dinner", meal("burger"), at(10)); sync(y, b, at(21)); sync(x, b, at(22)); sync(y, b, at(23));
  assert.equal(titles(x).dinner, "burger"); assert.equal(titles(y).dinner, "burger"); assert.deepEqual([...kept(x), ...kept(y)], []);
  // and on its own it reaches the other phone
  put(y, "dinner", meal("burger", 250), at(24 - 1), "app"); sync(y, b, at(23)); sync(x, b, at(23)); assert.equal(x.plan[D].dinner.items![0].grams, 250);
});
test("DT387 AC15: a meal whose time passed while I was signed out counts, from the account's day", () => {
  const a: Acct = new Map(), one = phone(), two = phone(); put(one, "dinner", meal("salmon"), at(8)); sync(one, a, at(8)); sync(two, a, "2027-01-06T08:00:00.000Z"); clock(two, "2027-01-06T08:00:00.000Z", D); assert.deepEqual(ate(two), ["salmon"]); assert.ok(two.s.feedback[0].asPlanned);
});
for (const order of ["the old one first", "the new one first"]) test(`DT387 AC16: a phone without a connection counted a meal I replaced: sent ${order}, the plan's meal counts, the other is kept`, () => {
  const a: Acct = new Map(), off = phone(), on = phone(); put(on, "lunch", meal("salmon"), at(7)); sync(on, a, at(7)); sync(off, a, at(7)); put(on, "lunch", meal("burger"), at(9)); if (order === "the new one first") { sync(on, a, at(9)); }
  clock(off, at(13)); assert.deepEqual(ate(off), ["salmon"]); clock(on, at(13));
  // the records go between the phones as the app's records do
  const share = () => { for (const [p, q] of [[off, on], [on, off]]) for (const f of p.s.feedback) { const i = q.s.feedback.findIndex((g) => g.id === f.id); if (i < 0) q.s = { ...q.s, feedback: [...q.s.feedback, structuredClone(f)] }; else if (f.status === "not-used") q.s = { ...q.s, feedback: q.s.feedback.map((g, j) => (j === i ? structuredClone(f) : g)) }; } }; // the newer copy of a record wins
  share(); sync(off, a, at(14)); sync(on, a, at(14)); sync(off, a, at(15)); share(); clock(off, at(15)); clock(on, at(15));
  for (const p of [off, on]) { assert.equal(titles(p).lunch, "burger"); assert.deepEqual(ate(p), ["burger"]); assert.deepEqual(kept(p), ["salmon"]); }
});
test("DT387 AC16: a meal I touched myself stays what I ate", () => {
  const a: Acct = new Map(), off = phone(), on = phone(); put(on, "lunch", meal("salmon"), at(7)); sync(on, a, at(7)); sync(off, a, at(7)); put(on, "lunch", meal("burger"), at(9)); sync(on, a, at(9)); clock(off, at(13)); { const { asPlanned: _a, ...f } = off.s.feedback[0]; void _a; off.s = { ...off.s, feedback: [f as any] }; } sync(off, a, at(14)); assert.deepEqual(ate(off), ["salmon"]);
});
test("DT387: a record that is not on the phone yet is waited for; another phone's clock running ahead does not beat my later change", () => {
  const w = loseMeals({ feedback: [] } as any, [{ date: D, slot: "lunch", loser: meal("salmon", 200, { settled: "x" }), winner: meal("burger"), keep: false, out: true }], at(9)); assert.equal(w.waiting.length, 1);
  const st = stampPlan({}, { slots: { [`${D}/lunch`]: { sig: "x", at: at(20) } } }, [`${D}/lunch`], "me", at(10)); assert.ok(st[`${D}/lunch`].at! > at(20));
  assert.equal(planSig({ ...meal("a"), title: "a" }), planSig(JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(meal("a")).reverse())))), "the order of the fields says nothing");
});
