// B186 (0.4.18, board Stories341; AC1, AC3, AC6 and AC7; Coach Milan, Go 20 December 2026, 11:04; product model 3.8, R9): a change
// of state deletes nothing. The rules of the cross in the sheet Plan it, and an account kept in memory: one stored by 0.4.17 is
// unchanged by this release, and a meal taken out of its slot stays on the account and on every phone of it, whole.
import { test } from "node:test";
import assert from "node:assert/strict";
import { changes, merge, forgetLost, type Known, type Remote, type Up, type Del } from "./records";
import { outOfSlot, planWithout, recordOfPlanned, samePlanned, slotMeals } from "./slotState";
import { parseState } from "./pilot";
import { withDish } from "./planned";
import { dayLog } from "./today";

const food = (id: string, name: string, calories: number, protein: number) => ({ id, name, calories, protein });
const skyr = food("f-skyr", "Skyr", 63, 11), oats = food("f-oats", "Oats", 372, 13), rice = food("f-rice", "Rice", 130, 2.7);
const items = () => [{ id: "i1", food: { ...skyr }, grams: 250, locked: false }, { id: "i2", food: { ...oats }, grams: 80, locked: false }];
const eaten = (more: any = {}): any => ({ id: "c1", meal: { id: "m1", title: "Skyr & Oats", items: items(), portion: 330, savedAt: "2026-11-15T12:45:00.000Z" }, status: "eaten", taste: "DaaM good", notes: "With cinnamon", createdAt: "2026-11-15T12:45:00.000Z", slot: { date: "2026-11-15", slotId: "lunch", name: "Lunch", time: "13:45" }, photoSigs: ["sig-1"], carry: { how: "light", at: "2026-11-15T13:30:00.000Z" }, moment: "regular", dayType: "rest", shared: { reason: "look", at: "2026-11-15T14:00:00.000Z" }, recipeId: "r1", ...more });
const plan = (more: any = {}): any => ({ title: "Skyr & Oats", kcal: 455, protein: 38, source: "plate", items: items(), portion: 330, ...more });
const IDS = { card: "n1", meal: "nm1" }, NOW = "2026-11-15T18:00:00.000Z";

test("AC6: an eaten meal taken out keeps every field but its slot and its state", () => {
  const card = eaten(), s: any = { feedback: [card, eaten({ id: "c2" })], items: [] }, out = outOfSlot(s, "c1");
  const { slot: _s, ...rest } = card;
  assert.deepEqual(out.feedback[0], { ...rest, status: "not-used", outOf: card.slot });
  assert.equal("slot" in out.feedback[0], false);
  assert.equal(out.feedback[1], s.feedback[1], "another meal in the same slot is not touched");
  assert.equal(outOfSlot(s, "nobody"), s);
  const left = { ...s, feedback: [eaten({ status: "prepared", left: 3 })] };
  assert.equal(outOfSlot(left, "c1"), left, "portions left are no meal in a slot");
});
test("AC3: out of its slot the meal counts nowhere in the day", () => {
  const out = outOfSlot({ feedback: [eaten()], items: [] } as any, "c1");
  const log = dayLog(out.feedback, new Date("2026-11-15T18:00:00.000Z"));
  assert.deepEqual([log.logged.length, log.prepared.length], [0, 0]);
});
test("the cook it came from ends as when the meal is deleted (B167), and any other cook stays", () => {
  const s = (stage: string, cardId: string): any => ({ feedback: [eaten()], items: [], cook: { stage, cardId, title: "x" } });
  assert.equal(outOfSlot(s("carry", "c1"), "c1").cook, undefined);
  assert.deepEqual(outOfSlot(s("make", "c1"), "c1").cook, { stage: "make", cardId: undefined, title: "x" });
  assert.deepEqual(outOfSlot(s("carry", "c9"), "c1").cook, { stage: "carry", cardId: "c9", title: "x" });
});
test("AC6: a planned meal gets a record as it leaves the plan, with its foods as the plan counted them, and the app can read it", () => {
  const r = recordOfPlanned(plan({ mealId: "r1", source: "mine" }), null, IDS, NOW);
  assert.deepEqual([r.id, r.status, r.slot, r.recipeId, r.meal.id, r.meal.title, r.createdAt], ["n1", "not-used", undefined, "r1", "r1", "Skyr & Oats", NOW]);
  assert.deepEqual(r.meal.items.map((i) => [i.food.name, i.grams]), [["Skyr", 250], ["Oats", 80]]);
  const half = recordOfPlanned(plan({ amount: 0.5 }), null, IDS, NOW);
  assert.deepEqual(half.meal.items.map((i) => i.grams), [125, 40], "half a portion in the plan is half a portion in the record");
  const bare = recordOfPlanned({ title: "Apple", kcal: 90, protein: 1, source: "coach" }, null, IDS, NOW);
  assert.deepEqual([bare.meal.items.map((i) => i.food.name), bare.meal.portion > 0, bare.gave], [["Apple"], true, { kcal: 90, protein: 1 }], "a meal with no foods keeps its name and its numbers");
});
test("AC1, AC3: two dishes in one slot: a card each, and one taken out leaves the other", () => {
  const two = withDish(plan(), { title: "Rice", kcal: 260, protein: 5, source: "plate", items: [{ id: "i3", food: { ...rice }, grams: 200, locked: false }] as any, portion: 200 });
  const cards = slotMeals([], two, "2026-11-15", "dinner");
  assert.deepEqual(cards.map((c) => [c.kind, c.title, (c as any).k]), [["planned", "Skyr & Oats", 0], ["planned", "Rice", 1]]);
  assert.deepEqual(recordOfPlanned(two, 1, IDS, NOW).meal.items.map((i) => [i.food.name, i.grams]), [["Rice", 200]]);
  const left = planWithout(two, 1)!;
  assert.deepEqual([left.title, left.kcal, left.items!.length, left.dishes], ["Skyr & Oats", 455, 2, undefined]);
  assert.equal(planWithout(left, null), null, "the last one out: the slot is open");
});
test("AC1: what a slot shows: eaten first, else planned; a meal skipped on purpose and my own plate are not cards", () => {
  const all = [eaten(), eaten({ id: "c2", createdAt: "2026-11-15T13:10:00.000Z" }), eaten({ id: "c3", status: "not-used", slot: undefined })];
  assert.deepEqual(slotMeals(all, plan(), "2026-11-15", "lunch").map((c) => c.key), ["c1", "c2"]);
  assert.deepEqual(slotMeals(all, plan(), "2026-11-15", "lunch", "c1").map((c) => c.key), ["c2"]);
  assert.deepEqual(slotMeals([], plan({ skipped: true }), "2026-11-15", "lunch"), []);
  assert.deepEqual(slotMeals([], null, "2026-11-15", "lunch"), []);
});
test("AC3: a planned meal I ate is one meal: the cross takes it out of both; another planned meal stays where it is", () => {
  const e = eaten();
  assert.deepEqual(samePlanned(e, plan(), []), { same: true, keep: false });
  assert.deepEqual(samePlanned(e, plan({ title: "Other name", mealId: "r1" }), []), { same: true, keep: false });
  assert.deepEqual(samePlanned(e, plan({ amount: 2 }), []), { same: true, keep: true }, "other amounts in the plan: they get a record");
  assert.deepEqual(samePlanned(e, plan({ title: "Lentil soup" }), []), { same: false, keep: false });
  assert.deepEqual(samePlanned(e, plan(), [eaten({ id: "c2" })]), { same: false, keep: false }, "eaten twice: the other one is still that meal");
  assert.deepEqual(samePlanned(e, null, []), { same: false, keep: false });
});

// ---- the account
function account() {
  const db: Record<string, Map<string, any>> = { foods: new Map(), recipes: new Map(), cards: new Map() };
  return {
    write(ups: Up[], dels: Del[]) { for (const u of ups) db[u.kind].set(u.id, { id: u.id, data: structuredClone(u.data), at: u.at }); for (const d of dels) db[d.kind].set(d.id, { id: d.id, data: null, at: d.at, deletedAt: d.deletedAt ?? d.at }); },
    read(): Remote { return structuredClone({ foods: [...db.foods.values()], recipes: [...db.recipes.values()], cards: [...db.cards.values()] }); },
    cards: () => [...db.cards.values()].filter((c) => c.data).map((c) => c.data),
  };
}
function phone(acc: ReturnType<typeof account>, s: any) {
  const p = { s, known: {} as Known, last: "" };
  return Object.assign(p, { sync(now: string) {
    p.known = forgetLost(p.s, p.known).known;
    const m = merge(p.s, acc.read(), p.known, p.last || now, { byHand: new Set() }); p.s = m.state; p.known = m.known;
    const c = changes(p.s, p.known, now, true, new Set()); acc.write(c.ups, c.dels); p.known = c.next; return { ups: c.ups.length, dels: c.dels.length };
  } });
}
test("AC7: an account as 0.4.17 stored it, with two meals in one slot, comes down, is saved, and is byte for byte the same", () => {
  const acc = account(), at = "2026-12-19T20:00:00.000Z";
  const cards = [eaten(), eaten({ id: "c2", createdAt: "2026-11-15T13:10:00.000Z" }), eaten({ id: "c3", status: "not-used", slot: undefined, notes: "From an old cook" }), eaten({ id: "c4", status: "prepared", left: 2, slot: undefined })].map((c) => JSON.parse(JSON.stringify(c)));
  const recipes = [{ id: "r1", title: "Skyr & Oats", items: items(), steps: ["a"], savedAt: at }];
  acc.write([...[skyr, oats].map((d) => ({ kind: "foods" as const, id: d.id, data: d, at })), ...recipes.map((d) => ({ kind: "recipes" as const, id: d.id, data: d, at })), ...cards.map((d) => ({ kind: "cards" as const, id: d.id, data: d, at }))] as Up[], []);
  const before = JSON.stringify(acc.read()), a = phone(acc, { foods: [], meals: [], feedback: [], items: [] });
  a.sync("2026-12-20T12:00:00.000Z"); const second = a.sync("2026-12-20T12:01:00.000Z");
  assert.equal(JSON.stringify(acc.read()), before);
  assert.deepEqual(second, { ups: 0, dels: 0 });
  assert.equal(slotMeals(a.s.feedback, null, "2026-11-15", "lunch").length, 2);
});
test("AC6: taken out on one phone, the meal is on the account and on the other phone, whole, and nothing is deleted", () => {
  const acc = account(), start = { foods: [skyr, oats], meals: [], feedback: [JSON.parse(JSON.stringify(eaten()))], items: [] };
  const a = phone(acc, start), b = phone(acc, { foods: [], meals: [], feedback: [], items: [] });
  a.sync("2026-11-15T18:00:00.000Z"); b.sync("2026-11-15T18:00:10.000Z");
  a.s = outOfSlot(a.s, "c1"); a.s = { ...a.s, feedback: [recordOfPlanned(plan(), null, IDS, NOW), ...a.s.feedback] }; a.last = "2026-11-15T18:01:00.000Z";
  const w = a.sync("2026-11-15T18:01:00.000Z"); b.sync("2026-11-15T18:01:10.000Z"); a.sync("2026-11-15T18:01:20.000Z");
  assert.equal(w.dels, 0);
  for (const list of [acc.cards(), a.s.feedback, b.s.feedback]) {
    const c = list.find((x: any) => x.id === "c1"), n = list.find((x: any) => x.id === "n1");
    assert.deepEqual([list.length, c.status, c.slot, c.notes, c.taste, c.photoSigs, c.meal.items.length], [2, "not-used", undefined, "With cinnamon", "DaaM good", ["sig-1"], 2]);
    assert.deepEqual([n.status, n.meal.items.length], ["not-used", 2]);
  }
});
