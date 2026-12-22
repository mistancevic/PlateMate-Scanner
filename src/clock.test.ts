// B187 (0.4.19, board Stories342; Coach Milan, Go 20 December 2026, 15:58; product model 3.9, R9): the clock decides. The rules, and
// an account kept in memory: one stored by 0.4.18 is unchanged by this release, what the clock counts reaches the account and a
// second phone, and a meal taken out on one phone is not counted again by the other.
import { test } from "node:test";
import assert from "node:assert/strict";
import { byTheClock, cookedInSlot, keepCook, outWaiting, settlePlan, settleState, slotOfCook, touched, sameShare } from "./clock";
import { changes, merge, forgetLost, type Known, type Remote, type Up, type Del } from "./records";
import { outOfSlot, slotMeals, takeOut } from "./slotState";
import { dishItems, fromMeal, refreshPlanned, withDish, withPieces, withPlanned, type Planned } from "./planned";
import { entryOfPlate, openOf, placeSlot, recordFollows, syncSlot } from "./slotPlate";
import { aggregate, parseState, openState, type PilotState } from "./pilot";
import { changeCard } from "./pastMeal";
import { dayLog } from "./today";
import { dayLineOf } from "./dayLines";
import { atMeal } from "./plateMode";
import { followed, stillSame } from "./dishes";
import { kitchenMark } from "./recipeMark";

const food = (id: string, name: string, calories: number, protein: number): any => ({ id, name, brand: "", basis: "100g", source: "manual", notes: "", reviewedAt: "2026-11-01", readyToEat: true, calories, protein, fats: null, carbs: null, fiber: null });
const skyr = food("f-skyr", "Skyr", 63, 11), oats = food("f-oats", "Oats", 372, 13), rice = food("f-rice", "Rice", 130, 2.7), salmon = food("f-salmon", "Salmon", 208, 20);
const it = (id: string, f: any, grams: number): any => ({ id, food: { ...f }, grams, locked: false });
const D = "2026-11-15", Y = "2026-11-14", SLOTS = [{ id: "breakfast", name: "Breakfast", time: "07:30" }, { id: "lunch", name: "Lunch", time: "13:45" }, { id: "dinner", name: "Dinner", time: "20:00" }] as any[];
const at = (t: string, d = D) => new Date(`${d}T${t}:00`);
const bowl = (more: any = {}): any => ({ title: "Skyr & Oats", kcal: 455, protein: 38, source: "plate", items: [it("i1", skyr, 250), it("i2", oats, 80)], portion: 330, ...more });
const fish = (more: any = {}): any => ({ title: "Salmon & Rice", kcal: 572, protein: 35, source: "plate", items: [it("i3", salmon, 150), it("i4", rice, 200)], portion: 350, ...more });
const base = (more: any = {}): PilotState => ({ version: 1, goals: { calories: 2200, protein: 105, fats: null, carbs: null, fiber: null }, foods: [], items: [], meals: [], feedback: [], preferences: "", title: "", portion: null, ...more }) as any;
const O = (now: Date, from = D) => ({ from, now, slotOf: (_d: string, id: string) => SLOTS.find((s) => s.id === id) ?? null });
// the app's two writes, run until nothing is left to do
const tick = (s: PilotState, p: Planned, now: Date, from = D) => { for (let n = 0; n < 5; n++) { const x = byTheClock(s.feedback, p, O(now, from)); if (!x) return { s, p, n }; s = settleState(s, x); p = settlePlan(p, x); } throw new Error("never settles"); };
const eats = (s: PilotState, d = D) => dayLog(s.feedback, new Date(`${d}T12:00:00`)).logged;
const ate = (id: string, title: string, slotId: string, more: any = {}): any => ({ id, meal: { id: `m${id}`, title, items: [it("e1", rice, 100)], portion: 100, savedAt: atMeal(D, "13:45") }, status: "eaten", taste: "", notes: "", createdAt: atMeal(D, "13:45"), slot: { date: D, slotId, name: slotId, time: "13:45" }, ...more });

test("AC1, AC2: a meal counts once its time has passed, at its own time, As planned; one ahead counts for nothing", () => {
  const plan: Planned = { [D]: { breakfast: bowl(), lunch: fish(), dinner: bowl() } };
  assert.equal(byTheClock([], plan, O(at("07:29"))), null, "nothing to do before the first slot");
  let r = tick(base(), plan, at("13:44"));
  assert.deepEqual(eats(r.s).map((f) => [f.meal.title, f.asPlanned, f.createdAt, f.slot!.slotId]), [["Skyr & Oats", true, atMeal(D, "07:30"), "breakfast"]]);
  assert.equal(Math.round(dayLog(r.s.feedback, at("12:00")).kcal), 455);
  r = tick(r.s, r.p, at("13:45"));
  assert.deepEqual(eats(r.s).map((f) => f.meal.title), ["Skyr & Oats", "Salmon & Rice"]);
  const again = tick(r.s, r.p, at("19:59")); assert.equal(again.n, 0, "it is counted once"); assert.equal(again.s, r.s);
  assert.doesNotThrow(() => parseState(JSON.stringify(r.s)), "the app can read what it wrote");
});
test("a phone opened after days counts each of them; a day before the clock counted stays as it was (AC10)", () => {
  const plan: Planned = { "2026-11-12": { lunch: bowl() }, [Y]: { lunch: bowl() }, [D]: { breakfast: fish() } };
  const r = tick(base(), plan, at("09:00"), Y);
  assert.deepEqual(r.s.feedback.map((f) => f.slot!.date).sort(), [Y, D]);
  assert.deepEqual(r.p["2026-11-12"], plan["2026-11-12"]);
  const late = tick(r.s, withPlanned(r.p, "2026-11-12", "lunch", bowl({ late: true })), at("09:00"), Y);
  assert.deepEqual(late.s.feedback.map((f) => f.slot!.date).sort(), ["2026-11-12", Y, D], "a meal I pick for that day now does count");
});
test("a meal skipped before this release, and a slot my day does not have, are left alone", () => {
  const plan: Planned = { [D]: { breakfast: bowl({ skipped: true }), brunch: bowl() } };
  assert.equal(byTheClock([], plan, O(at("21:00"))), null);
});
test("two dishes in one slot are two meals, each with the foods the plan counted", () => {
  const two = withDish(bowl({ amount: 0.5 }), fish()), r = tick(base(), { [D]: { lunch: two } }, at("14:00"));
  assert.deepEqual(r.s.feedback.map((f) => [f.meal.title, f.meal.items.map((i) => i.grams)]), [["Skyr & Oats", [125, 40]], ["Salmon & Rice", [150, 200]]]);
  const out = outOfSlot(r.s, r.s.feedback[0].id), n = tick(out, r.p, at("14:01"));
  assert.deepEqual(eats(n.s).map((f) => f.meal.title), ["Salmon & Rice"], "one cross takes out one dish");
  assert.equal(n.s.feedback.length, 2);
});
test("a meal with a title and numbers only counts with its numbers", () => {
  const r = tick(base(), { [D]: { lunch: { title: "Lunch at the canteen", kcal: 1250, protein: 48, source: "coach" } } }, at("14:00")), a = aggregate(r.s.feedback[0].meal.items);
  assert.deepEqual([Math.round(a.calories!), Math.round(a.protein!)], [1250, 48]);
  assert.doesNotThrow(() => parseState(JSON.stringify(r.s)));
});
test("AC3, AC4: taken out with the cross it is stored whole, counts nowhere, and the clock does not bring it back", () => {
  let r = tick(base(), { [D]: { lunch: bowl() } }, at("14:00"));
  const id = r.s.feedback[0].id; let s = changeCard(r.s, id, { notes: "With cinnamon", taste: "DaaM good", photo: "data:image/jpeg;base64,AAAA" });
  const x = takeOut(s, r.p[D].lunch, { date: D, slotId: "lunch", cardId: id }, { card: "n", meal: "nm" }, at("14:05").toISOString());
  assert.equal(x.entry, null, "the plan lets go of it");
  r = tick(x.state, withPlanned(r.p, D, "lunch", null), at("14:10"));
  assert.deepEqual([r.s.feedback.length, r.s.feedback[0].status, r.s.feedback[0].slot, r.s.feedback[0].notes, r.s.feedback[0].taste, r.s.feedback[0].photo], [1, "not-used", undefined, "With cinnamon", "DaaM good", "data:image/jpeg;base64,AAAA"]);
  assert.equal(eats(r.s).length, 0); assert.equal(r.p[D], undefined);
  // the same meal picked again for the slot that has passed counts at once, as a new record
  const n = tick(r.s, withPlanned(r.p, D, "lunch", bowl()), at("14:11"));
  assert.deepEqual([n.s.feedback.length, eats(n.s).length, new Set(n.s.feedback.map((f) => f.id)).size], [2, 1, 2]);
});
test("AC3: the cross on a meal ahead: out of the plan, with a record; nothing counts then or later", () => {
  const p: Planned = { [D]: { dinner: fish() } }, x = takeOut(base(), p[D].dinner, { date: D, slotId: "dinner", k: null }, { card: "n", meal: "nm" }, at("14:05").toISOString());
  assert.equal(x.entry, null); assert.deepEqual(x.state.feedback.map((f) => [f.id, f.status, f.meal.title]), [["n", "not-used", "Salmon & Rice"]]);
  const r = tick(x.state, withPlanned(p, D, "dinner", null), at("21:00")); assert.equal(eats(r.s).length, 0);
  const two = withDish(bowl(), fish()), y = takeOut(base(), two, { date: D, slotId: "dinner", k: 0 }, { card: "n", meal: "nm" }, "x");
  assert.deepEqual([y.entry!.title, y.state.feedback[0].meal.title], ["Salmon & Rice", "Skyr & Oats"]);
});
test("another meal eaten in the slot: the planned one is not counted next to it, and does not come back after the cross; its foods are kept", () => {
  let r = tick(base({ feedback: [ate("e1", "Rice", "lunch")] }), { [D]: { lunch: fish() } }, at("14:00"));
  assert.deepEqual([eats(r.s).length, r.p[D].lunch.settled], [1, "other"]);
  r = tick(outOfSlot(r.s, "e1"), r.p, at("14:01"));
  assert.equal(eats(r.s).length, 0); assert.equal(r.p[D], undefined);
  assert.deepEqual(r.s.feedback.map((f) => [f.meal.title, f.status]).sort(), [["Rice", "not-used"], ["Salmon & Rice", "not-used"]]);
});
test("a meal deleted on its page does not come back", () => {
  let r = tick(base(), { [D]: { lunch: fish() } }, at("14:00"));
  r = tick({ ...r.s, feedback: [] }, r.p, at("14:01")); assert.equal(r.s.feedback.length, 0); assert.equal(r.p[D], undefined);
});
test("AC9: the first thing I change makes it a meal I ate: Eaten, at the same time, in the same slot", () => {
  const r = tick(base(), { [D]: { lunch: bowl() } }, at("14:00")), f = r.s.feedback[0], g = changeCard(r.s, f.id, { notes: "Good" }).feedback[0];
  assert.deepEqual([f.asPlanned, "asPlanned" in g, g.createdAt, g.slot, g.notes], [true, false, f.createdAt, f.slot, "Good"]);
  const h = followed(f, [{ ...f.meal.items[0], grams: 300 }, f.meal.items[1]], "Skyr & Oats")!; assert.equal("asPlanned" in h, false, "a change on the Plate too");
  assert.equal(followed(f, f.meal.items, "Skyr & Oats"), null, "the same plate changes nothing"); assert.equal(touched(g), g);
});
test("AC8: the coach's line has the same meals and numbers, and says which nobody touched", () => {
  const r = tick(base(), { [D]: { breakfast: bowl(), lunch: fish() } }, at("14:00")), s = changeCard(r.s, r.s.feedback.find((f) => f.slot!.slotId === "lunch")!.id, { taste: "Good" });
  const l = dayLineOf({ date: D, today: D, slots: SLOTS, held: r.p[D], logged: eats(s), target: null, training: null });
  assert.deepEqual(l.slots.map((x) => [x.name, x.mark, x.clock ?? false]), [["Breakfast", "plan", true], ["Lunch", "plan", false]]);
  assert.equal(l.kcal, Math.round(dayLog(s.feedback, at("12:00")).kcal));
});
test("a meal taken out is a meal not eaten on purpose, so the day can still be full for the measured burn", () => {
  const y = (slotId: string, id: string) => ({ ...ate(id, "Rice", slotId), createdAt: atMeal(Y, "13:45"), slot: { date: Y, slotId, name: slotId, time: "13:45" } });
  const s = outOfSlot(base({ feedback: [y("breakfast", "a"), y("lunch", "b"), y("dinner", "c")] }), "c");
  const l = dayLineOf({ date: Y, today: D, slots: SLOTS, held: {}, logged: eats(s, Y), target: null, training: null, out: s.feedback });
  assert.deepEqual([l.byPlan, l.skipped, l.planned, l.full, l.slots[2].mark, l.slots[2].planned], [2, 1, 3, true, "skipped", "Rice"]);
  assert.equal(dayLineOf({ date: Y, today: D, slots: SLOTS, held: {}, logged: eats(s, Y), target: null, training: null }).full, false, "a slot never answered is still open");
});
test("a recipe counted by the clock alone is not From the kitchen; one I cooked is", () => {
  const f = { ...ate("e", "Rice", "lunch"), recipeId: "r1", asPlanned: true as const }, m: any = { id: "r1", title: "Rice" };
  assert.equal(kitchenMark(m, [f]).cooked, false); assert.equal(kitchenMark(m, [{ ...f, prep: { went: "as" } }]).cooked, true); assert.equal(kitchenMark(m, [touched(f)]).cooked, true);
});
test("a meal that counted keeps its foods when its recipe changes later", () => {
  const rec: any = { id: "r1", title: "Skyr & Oats", items: [it("a", skyr, 400)], portion: 400, savedAt: "x" };
  const p: Planned = { [D]: { lunch: bowl({ mealId: "r1", source: "mine", sig: "f-skyr:250|f-oats:80", settled: "ap" }), dinner: bowl({ mealId: "r1", source: "mine", sig: "f-skyr:250|f-oats:80" }) } };
  const n = refreshPlanned(p, [rec], D); assert.equal(n[D].lunch, p[D].lunch); assert.equal(n[D].dinner.items!.length, 1, "a meal ahead follows its recipe, as before");
});

// ---- the plate on the Plate
test("a plate planned in the slot goes on as that meal when its time passes", () => {
  const s = base({ items: bowl().items, title: "Skyr & Oats", plannedAt: { date: D, slotId: "lunch", was: null, had: 0 } }), r = tick(s, { [D]: { lunch: bowl() } }, at("14:00"));
  assert.deepEqual([r.s.plannedAt, r.s.recorded!.cardId, r.s.recorded!.live], [undefined, r.s.feedback[0].id, true]);
});
test("the cross on the plate's own meal takes it out and keeps the plate; with another dish there that one stays", () => {
  const two = withDish(fish(), bowl()), s = base({ items: bowl().items, plannedAt: { date: D, slotId: "dinner", was: fish(), add: true, had: 0 } });
  const mine = takeOut(s, two, { date: D, slotId: "dinner", k: 1 }, { card: "n", meal: "nm" }, "x");
  assert.deepEqual([mine.state.plannedAt, mine.entry!.title, mine.state.items.length], [undefined, "Salmon & Rice", 2]);
  const other = takeOut(s, two, { date: D, slotId: "dinner", k: 0 }, { card: "n", meal: "nm" }, "x");
  assert.deepEqual([other.state.plannedAt!.was, other.state.plannedAt!.add, other.entry!.title], [null, undefined, "Skyr & Oats"]);
});

// ---- the cook (AC6)
const cooked = (more: any = {}): any => ({ id: "c1", meal: { id: "cm", title: "Salmon & Rice", items: fish().items, portion: 350, savedAt: "x" }, status: "eaten", taste: "", notes: "", createdAt: at("19:00").toISOString(), photos: ["p1", "p2"], photo: "p2", photoSteps: [0, null], prep: { went: "not", different: "More salt" }, ...more });
const slotD = { date: D, slotId: "dinner", name: "Dinner", time: "20:00" }, slotL = { date: D, slotId: "lunch", name: "Lunch", time: "13:45" };
test("AC6: cooked before its time: one meal, with the photos and the answer, stands as planned and counts when the time passes", () => {
  const p: Planned = { [D]: { dinner: fish() } }, r = cookedInSlot(base(), p[D].dinner, cooked(), { slot: slotD, now: at("19:00") });
  assert.deepEqual([r.state.feedback[0].status, r.state.feedback[0].waits, r.entry!.cooked], ["prepared", true, "c1"]);
  assert.equal(eats(r.state).length, 0); assert.equal(dayLog(r.state.feedback, at("12:00")).prepared.length, 0, "it is no portion kept for later");
  assert.doesNotThrow(() => parseState(JSON.stringify(r.state)));
  const t = tick(r.state, withPlanned(p, D, "dinner", r.entry!), at("20:00"));
  assert.equal(t.s.feedback.length, 1); const f = t.s.feedback[0];
  assert.deepEqual([f.status, f.asPlanned, "waits" in f, f.photos, f.prep, f.createdAt], ["eaten", true, false, ["p1", "p2"], { went: "not", different: "More salt" }, atMeal(D, "20:00")]);
});
test("AC6: cooked after its time: the cook goes into the meal that counts, and its note, taste and photo stay", () => {
  let r = tick(base(), { [D]: { lunch: fish() } }, at("14:00")); const id = r.s.feedback[0].id;
  let c = cookedInSlot(r.s, r.p[D].lunch, cooked(), { slot: slotL, now: at("14:20") });
  assert.deepEqual([c.state.feedback.length, c.cardId, c.state.feedback[0].asPlanned, c.state.feedback[0].photos!.length, c.entry], [1, id, true, 2, undefined]);
  const s = changeCard(r.s, id, { notes: "With lemon", taste: "DaaM good", photo: "mine" });
  c = cookedInSlot(s, r.p[D].lunch, cooked(), { slot: slotL, now: at("14:20") });
  const f = c.state.feedback[0]; assert.deepEqual([f.notes, f.taste, f.photo, f.photos, f.photoSteps, f.slot!.slotId, "asPlanned" in f], ["With lemon", "DaaM good", "mine", ["mine", "p1", "p2"], [null, 0, null], "lunch", false]);
  assert.equal(tick(c.state, r.p, at("14:30")).n, 0);
});
test("AC6: the plate of a slot that counts already (the bug of row 1): the cook is written into that very meal", () => {
  const s = base({ feedback: [ate("live", "Salmon & Rice", "lunch", { notes: "Note" })] }), c = cookedInSlot(s, null, cooked(), { slot: slotL, live: "live", now: at("14:00") });
  assert.deepEqual([c.state.feedback.length, c.state.feedback[0].id, c.state.feedback[0].status, c.state.feedback[0].notes, c.state.feedback[0].photos], [1, "live", "eaten", "Note", ["p1", "p2"]]);
});
test("a batch, or a fitted portion, cooked as written keeps the amount the plan counts; changed foods count as cooked", () => {
  const big = cooked({ meal: { ...cooked().meal, items: [it("x", salmon, 600), it("y", rice, 800)], portion: 1400 } });
  assert.ok(sameShare(big.meal.items, fish().items));
  let r = cookedInSlot(base(), fish(), big, { slot: slotD, now: at("19:00") });
  assert.deepEqual(r.state.feedback[0].meal.items.map((i) => i.grams), [150, 200]); assert.equal(r.entry!.kcal, 572);
  const other = cooked({ meal: { ...cooked().meal, items: [it("x", salmon, 200), it("y", rice, 200)], portion: 400 } });
  r = cookedInSlot(base(), fish(), other, { slot: slotD, now: at("19:00") });
  assert.deepEqual([r.entry!.kcal, r.entry!.cooked, r.state.feedback[0].meal.items[0].grams], [676, "c1", 200]);
});
test("a cook in a slot that holds another dish stands next to it; a second dish added later keeps the cooked one", () => {
  let r = cookedInSlot(base(), bowl(), cooked(), { slot: slotD, now: at("19:00") });
  assert.deepEqual(r.entry!.dishes!.map((d) => [d.title, d.cooked]), [["Skyr & Oats", undefined], ["Salmon & Rice", "c1"]]);
  r = cookedInSlot(base(), fish(), cooked(), { slot: slotD, now: at("19:00") });
  const two = withDish(r.entry!, bowl()), kept = outWaiting(r.state, D, "dinner", two); assert.equal(kept, r.state);
  const t = tick(kept, { [D]: { dinner: two } }, at("20:01"));
  assert.deepEqual(eats(t.s).map((f) => [f.meal.title, f.photos?.length ?? 0]).sort(), [["Salmon & Rice", 2], ["Skyr & Oats", 0]]);
  assert.equal(dishItems(two, 0).length, 2);
});
test("cooked, then taken out or swapped before its time: the cook's record stays stored and never counts", () => {
  const r = cookedInSlot(base(), fish(), cooked(), { slot: slotD, now: at("19:00") });
  const x = takeOut(r.state, r.entry, { date: D, slotId: "dinner", k: null }, { card: "n", meal: "nm" }, "x");
  assert.deepEqual(x.state.feedback.map((f) => [f.id, f.status, f.photos!.length, "waits" in f]), [["c1", "not-used", 2, false]], "one record, not two");
  const w = outWaiting(r.state, D, "dinner", bowl()); assert.deepEqual([w.feedback[0].status, w.feedback[0].photos!.length], ["not-used", 2]);
  assert.equal(eats(tick(w, { [D]: { dinner: bowl() } }, at("21:00")).s).length, 1);
});
test("the same meal put in its slot again keeps its cook; another one does not take it", () => {
  const r = cookedInSlot(base(), fish(), cooked(), { slot: slotD, now: at("19:00") }), fb = r.state.feedback;
  assert.equal(keepCook(fb, D, "dinner", fish())!.cooked, "c1"); assert.equal(keepCook(fb, D, "dinner", bowl())!.cooked, undefined); assert.equal(keepCook(fb, D, "dinner", null), null);
  assert.deepEqual(keepCook(fb, D, "dinner", withDish(bowl(), fish()))!.dishes!.map((d) => d.cooked), [undefined, "c1"]);
});
test("which meal a cook is for", () => {
  const of = (c: any) => slotOfCook({ startedAt: at("12:00").toISOString(), ...c }, () => SLOTS);
  assert.equal(of({ plate: {} }), null); assert.equal(of({ plate: { pick: "snack" } }), null); assert.equal(slotOfCook(null, () => SLOTS), null);
  assert.deepEqual(of({ plate: { pick: "meal:lunch" } }), slotL); assert.deepEqual(of({ plate: { pick: "meal:lunch" }, cookedAt: at("12:00", Y).toISOString() })!.date, Y);
  assert.equal(of({ plate: { pick: "meal:dinner", plannedAt: { date: "2026-11-17", slotId: "dinner", was: null, had: 0 } } })!.date, "2026-11-17");
  assert.deepEqual(of({ filling: { date: Y, slotId: "dinner", name: "Dinner", time: "20:00" }, plate: {} }), { ...slotD, date: Y });
});

// ---- the account
function account() {
  const db: Record<string, Map<string, any>> = { foods: new Map(), recipes: new Map(), cards: new Map() };
  return {
    write(ups: Up[], dels: Del[]) { for (const u of ups) db[u.kind].set(u.id, { id: u.id, data: structuredClone(u.data), at: u.at }); for (const d of dels) db[d.kind].set(d.id, { id: d.id, data: null, at: d.at, deletedAt: d.deletedAt ?? d.at }); },
    read(): Remote { return structuredClone({ foods: [...db.foods.values()], recipes: [...db.recipes.values()], cards: [...db.cards.values()] }); },
  };
}
// a phone of that account: its state, its plan (which no account holds), and a sync at a time
function phone(acc: ReturnType<typeof account>, s: any, plan: Planned = {}) {
  const p = { s, plan, known: {} as Known, last: "" };
  return Object.assign(p, {
    sync(now: string) { p.known = forgetLost(p.s, p.known).known; const m = merge(p.s, acc.read(), p.known, p.last || now, { byHand: new Set() }); p.s = m.state; p.known = m.known; const c = changes(p.s, p.known, now, true, new Set()); acc.write(c.ups, c.dels); p.known = c.next; return { ups: c.ups.length, dels: c.dels.length }; },
    clock(now: Date) { const r = tick(p.s, p.plan, now); if (r.s !== p.s) p.last = now.toISOString(); p.s = r.s; p.plan = r.p; return r.n; },
  });
}
const iso = (t: string) => at(t).toISOString();
test("AC10: an account stored by 0.4.18 is read as it is: nothing is written, changed or deleted", () => {
  const acc = account(), cards = [ate("e1", "Rice", "lunch", { notes: "N" }), ate("p1", "Batch", "x", { status: "prepared", left: 3, slot: undefined }), ate("n1", "Out", "x", { status: "not-used", slot: undefined })].map((c) => JSON.parse(JSON.stringify(c)));
  acc.write(cards.map((d) => ({ kind: "cards" as const, id: d.id, data: d, at: iso("13:50") })) as Up[], []);
  const before = JSON.stringify(acc.read()), a = phone(acc, base(), { "2026-11-10": { lunch: fish() } });
  a.sync(iso("20:30")); assert.equal(a.clock(at("21:00")), 0); assert.deepEqual(a.sync(iso("21:01")), { ups: 0, dels: 0 });
  assert.equal(JSON.stringify(acc.read()), before); assert.equal(a.s.feedback.length, 3); assert.equal(a.plan["2026-11-10"].lunch.settled, undefined);
  const o = openState(JSON.stringify(base({ feedback: cards }))); assert.equal(o.aside.length, 0); assert.deepEqual(o.state!.feedback, cards);
});
test("a meal 0.4.18 took out with its numbers and no food opens again, with its name and its numbers", () => {
  const bare = { ...ate("b", "Apple", "x", { status: "not-used", slot: undefined }), gave: { kcal: 90, protein: 1 } }; bare.meal = { ...bare.meal, title: "Apple", items: [], portion: 1 };
  const o = openState(JSON.stringify(base({ feedback: [bare] }))), a = aggregate(o.state!.feedback[0].meal.items);
  assert.equal(o.aside.length, 0); assert.deepEqual([Math.round(a.calories!), Math.round(a.protein!), o.state!.feedback[0].meal.items[0].food.name], [90, 1, "Apple"]);
});
test("what the clock counted is on the account: after a sign-out and on a second phone the day is the same", () => {
  const acc = account(), a = phone(acc, base(), { [D]: { breakfast: bowl(), lunch: fish() } }); a.clock(at("14:00")); a.sync(iso("14:01"));
  const b = phone(acc, base()); b.sync(iso("14:05"));
  assert.deepEqual(eats(b.s).map((f) => [f.meal.title, f.asPlanned]), [["Skyr & Oats", true], ["Salmon & Rice", true]]);
  assert.equal(b.clock(at("14:06")), 0, "a phone with no plan adds nothing"); assert.deepEqual(b.sync(iso("14:07")), { ups: 0, dels: 0 });
});
test("taken out on the second phone, the first one does not count it again", () => {
  const acc = account(), a = phone(acc, base(), { [D]: { lunch: fish() } }); a.clock(at("14:00")); a.sync(iso("14:01"));
  const b = phone(acc, base()); b.sync(iso("14:05")); b.s = outOfSlot(b.s, a.s.feedback[0].id); b.last = iso("14:10"); assert.equal(b.sync(iso("14:10")).dels, 0);
  a.sync(iso("14:15")); a.clock(at("14:20")); a.sync(iso("14:21")); b.sync(iso("14:22"));
  for (const x of [a, b]) assert.deepEqual([x.s.feedback.length, x.s.feedback[0].status, x.s.feedback[0].meal.items.length], [1, "not-used", 2]); assert.equal(a.plan[D], undefined);
});
test("cooked on one phone, the second one shows it as planned and counts it at its time, once", () => {
  const acc = account(), c = cookedInSlot(base(), fish(), cooked(), { slot: slotD, now: at("19:00") }), a = phone(acc, c.state, { [D]: { dinner: c.entry! } }); a.sync(iso("19:01"));
  const b = phone(acc, base()); b.sync(iso("19:05")); assert.deepEqual(slotMeals(b.s.feedback, null, D, "dinner").map((x) => [x.kind, x.title, (x as any).only]), [["planned", "Salmon & Rice", true]]);
  b.clock(at("20:00")); b.sync(iso("20:01")); a.clock(at("20:02")); a.sync(iso("20:03")); b.sync(iso("20:04"));
  for (const x of [a, b]) assert.deepEqual([x.s.feedback.length, eats(x.s).length], [1, 1]);
});

// ---- DT386 (0.4.21, board Stories346; product model 3.11): a meal opened from its slot, against the account
const pot = (): any => ({ id: "r-pot", title: "Salmon pot", items: [it("o1", salmon, 600), it("o2", rice, 800)], portion: 350, makes: { n: 4, unit: "portions" }, savedAt: iso("09:00"), steps: ["Bake it"] });
const old = (): any => ({ id: "d1", title: "Salmon & Rice", items: [it("x1", salmon, 150), it("x2", rice, 200)], portion: 350, savedAt: iso("09:00"), steps: [], draft: true });
const entryPot = (n = 1) => withPieces(fromMeal(pot(), "mine"), n), sl = { date: D, slotId: "dinner" };
let ix = 0; const nid = () => `nx${ix++}`;
test("DT386: an account stored by 0.4.20, its Drafts too: opening a dinner writes nothing; my change is in the plan, and in the record once it counts", () => {
  const acc = account(); acc.write([pot(), old()].map((d) => ({ kind: "recipes" as const, id: d.id, data: d, at: iso("09:00") })) as Up[], []);
  const before = JSON.stringify(acc.read()), a = phone(acc, base(), { [D]: { dinner: entryPot() } }); a.sync(iso("10:00")); assert.equal(a.s.meals.length, 2);
  for (const t of ["10:01", "10:02"]) { a.s = placeSlot(a.s, sl, a.plan[D].dinner, 0, nid); assert.deepEqual(a.sync(iso(t)), { ups: 0, dels: 0 }); }
  assert.equal(JSON.stringify(acc.read()), before, "opened twice: the account is as it was, the Draft of 0.4.20 is there");
  const items = a.s.items.map((i) => (i.food.id === "f-rice" ? { ...i, grams: 250 } : i)), mine = entryOfPlate(a.plan[D].dinner, items, "Salmon pot", a.s.meals);
  a.s = { ...a.s, items, plannedAt: { ...a.s.plannedAt!, open: openOf(mine, { items, title: "Salmon pot" }, true) } }; a.plan = withPlanned(a.plan, D, "dinner", mine);
  assert.deepEqual(a.sync(iso("10:10")), { ups: 0, dels: 0 }); assert.equal(JSON.stringify(acc.read()), before, "the recipe is not touched");
  // the app closed and opened: the plate is still that meal, nothing is set aside
  const o = openState(JSON.stringify(a.s)); assert.equal(o.aside.length, 0); assert.equal(JSON.stringify(o.state!.plannedAt), JSON.stringify(a.s.plannedAt)); assert.equal(syncSlot(o.state!, refreshPlanned(a.plan, o.state!.meals, D), nid), o.state);
  a.clock(at("20:01")); assert.deepEqual(a.sync(iso("20:02")), { ups: 1, dels: 0 });
  assert.equal(a.s.plannedAt, undefined); assert.equal(a.s.recorded!.live, true); assert.equal(a.s.recorded!.slotMeal, true); assert.ok(stillSame(a.s.items, a.s.feedback.find((f) => f.id === a.s.recorded!.cardId)), "the Plate goes on into it");
  const b = phone(acc, base()); b.sync(iso("20:05")); const f = eats(b.s)[0];
  assert.deepEqual([f.meal.items.map((i) => Math.round(i.grams)), f.own, f.recipeId, b.s.meals.length], [[150, 250], true, "r-pot", 2]);
  assert.equal(openState(JSON.stringify(b.s)).state!.feedback[0].own, true);
});
test("DT386: cooked before its time and changed after: the account's record has my foods, once, on both phones", () => {
  const acc = account(), s0 = base({ meals: [pot()] }), c = cookedInSlot(s0, entryPot(), { ...cooked(), recipeId: "r-pot", meal: { ...pot(), id: "mm" } } as any, { slot: slotD, now: at("18:00") }), a = phone(acc, c.state, { [D]: { dinner: c.entry! } }); a.sync(iso("18:01"));
  assert.equal(a.plan[D].dinner.kcal, entryPot().kcal, "the cook made 4, my dinner is one of them");
  a.s = placeSlot(a.s, sl, a.plan[D].dinner, 0, nid); const items = a.s.items.map((i) => (i.food.id === "f-rice" ? { ...i, grams: 90 } : i)), mine = entryOfPlate(a.plan[D].dinner, items, "Salmon pot", a.s.meals);
  assert.equal(mine.cooked, a.plan[D].dinner.cooked); a.plan = withPlanned(a.plan, D, "dinner", mine); a.s = recordFollows(a.s, mine); a.last = iso("18:20"); a.sync(iso("18:20"));
  const b = phone(acc, base()); b.sync(iso("18:30")); a.clock(at("20:01")); a.sync(iso("20:02")); b.sync(iso("20:03"));
  for (const x of [a, b]) assert.deepEqual([x.s.feedback.length, eats(x.s).length, eats(x.s)[0].meal.items.map((i) => Math.round(i.grams))], [1, 1, [150, 90]]);
});
test("DT394: a recipe with a count stored by 0.4.21 stays as it is in the account; cooked for 8 goes with the meal, to both phones", () => {
  const acc = account(), had = { ...pot(), cook: { n: 6 } }; acc.write([{ kind: "recipes" as const, id: had.id, data: had, at: iso("09:00") }] as Up[], []);
  const a = phone(acc, base(), { [D]: { dinner: entryPot() } }); a.sync(iso("10:00")); assert.equal((a.s.meals[0] as any).cook.n, 6);
  const recipe = JSON.stringify(a.s.meals[0]), c = cookedInSlot(a.s, entryPot(), { ...cooked(), recipeId: "r-pot", cookedFor: { n: 8, unit: "portions" }, meal: { ...pot(), id: "mm" } } as any, { slot: slotD, now: at("18:00") });
  a.s = c.state; a.plan = { [D]: { dinner: c.entry! } }; a.sync(iso("18:01")); assert.equal(a.plan[D].dinner.kcal, entryPot().kcal, "my dinner is as planned, whatever I cooked");
  const b = phone(acc, base()); b.sync(iso("18:30")); a.clock(at("20:01")); a.sync(iso("20:02")); b.sync(iso("20:03"));
  for (const x of [a, b]) { const o = openState(JSON.stringify(x.s)); assert.equal(o.aside.length, 0); assert.deepEqual([eats(o.state!).length, eats(o.state!)[0].cookedFor], [1, { n: 8, unit: "portions" }]); assert.equal((o.state!.meals[0] as any).cook.n, 6); }
  assert.equal(JSON.stringify(a.s.meals[0]), recipe, "the recipe is not touched");
});
