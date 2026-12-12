// DT371 (0.4.5, board Stories323; product model 3.0, R9): the Plate saves by itself, against an account kept in memory.
// A plate put into a meal that has passed is eaten at once at the meal's own time; a meal ahead is planned and counts for
// nothing; the same meal tapped again takes the plate out; a change to a plate in a meal goes up at once; meals eaten
// before 0.4.5 keep their time and their foods. The tag: Draft or In Plan.
import { test } from "node:test";
import assert from "node:assert/strict";
import { changes, merge, type Known, type Remote, type Up, type Del } from "./records";
import { plateStatus, draftWaits } from "./plateStatus";
import { liveStatus } from "./plateLive";
import { atMeal } from "./plateMode";

function account() {
  const db: Record<string, Map<string, any>> = { foods: new Map(), recipes: new Map(), cards: new Map() };
  return {
    write(ups: Up[], dels: Del[]) { for (const u of ups) db[u.kind].set(u.id, { id: u.id, data: u.data, at: u.at }); for (const d of dels) db[d.kind].set(d.id, { id: d.id, data: null, at: d.at, deletedAt: d.deletedAt ?? d.at }); },
    read(): Remote { return { foods: [...db.foods.values()], recipes: [...db.recipes.values()], cards: [...db.cards.values()] }; },
    cards: () => [...db.cards.values()].filter((c) => c.data),
  };
}
function phone(acc: ReturnType<typeof account>, s: any) {
  const p = { s, known: {} as Known, last: "" };
  return Object.assign(p, {
    sync(now: string) { const m = merge(p.s, acc.read(), p.known, p.last || now); p.s = m.state; p.known = m.known; const c = changes(p.s, p.known, now, true); acc.write(c.ups, c.dels); p.known = c.next; return c; },
    edit(now: string, f: (s: any) => any) { p.s = f(p.s); p.last = now; },
  });
}
const skyr = { id: "f-skyr", name: "Skyr", calories: 63, protein: 11 }, oats = { id: "f-oats", name: "Oats", calories: 372, protein: 13 }, banana = { id: "f-ban", name: "Banana", calories: 89, protein: 1.1 };
const items = [{ id: "i1", food: skyr, grams: 250, locked: false }, { id: "i2", food: oats, grams: 80, locked: false }];
const card = (id: string, slotId: string, at: string, its = items) => ({ id, meal: { id: `m-${id}`, title: "Skyr & Oats", items: structuredClone(its), portion: its.reduce((n, i) => n + i.grams, 0), savedAt: at }, status: "eaten", taste: "", notes: "", createdAt: at, slot: { date: at.slice(0, 10), slotId, name: slotId, time: at.slice(11, 16) } });
const base = (feedback: any[] = [], extra: any = {}) => ({ foods: [skyr, oats, banana], meals: [], feedback, items: [], ...extra });

test("DT371 AC3: Lunch at 13:45 tapped at 18:00 is eaten at once, at 13:45; the tag says In Plan", () => {
  assert.equal(liveStatus({ date: "2026-11-15", time: "13:45" }, "2026-11-15", 18 * 60), "eaten");
  const at = atMeal("2026-11-15", "13:45");
  assert.equal(new Date(at).getHours() * 60 + new Date(at).getMinutes(), 13 * 60 + 45, "the meal's own time, not the time of the tap");
  const acc = account();
  const a = phone(acc, base([], { items: structuredClone(items) }));
  a.sync("2026-11-15T18:00:00");
  a.edit("2026-11-15T18:00:05", (s) => ({ ...s, feedback: [card("c1", "lunch", at)], recorded: { cardId: "c1", live: true } }));
  a.sync("2026-11-15T18:00:05");
  assert.equal(acc.cards().length, 1, "one meal goes up, at once");
  assert.equal(plateStatus(a.s, true), "inplan");
  assert.equal(draftWaits(a.s, true), false, "In Plan: no draft waits");
});

test("DT371 AC4: Dinner at 20:00 tapped at 18:00 is planned; nothing goes up as eaten", () => {
  assert.equal(liveStatus({ date: "2026-11-15", time: "20:00" }, "2026-11-15", 18 * 60), "planned");
  assert.equal(liveStatus({ date: "2026-11-16", time: "08:00" }, "2026-11-15", 18 * 60), "planned");
  const acc = account();
  const a = phone(acc, base([], { items: structuredClone(items), plannedAt: { date: "2026-11-15", slotId: "dinner", was: null, had: 0 } }));
  a.sync("2026-11-15T18:00:00");
  assert.equal(acc.cards().length, 0, "a planned meal counts for nothing");
  assert.equal(plateStatus(a.s, false), "inplan");
});

test("DT371 AC5: Lunch tapped again takes the plate out: the meal goes from the account, the foods stay, the tag says Draft", () => {
  const acc = account(), at = atMeal("2026-11-15", "13:45");
  const a = phone(acc, base([card("c1", "lunch", at)], { items: structuredClone(items), recorded: { cardId: "c1", live: true } }));
  a.sync("2026-11-15T18:00:00");
  a.edit("2026-11-15T18:01:00", (s) => ({ ...s, feedback: [], recorded: undefined }));
  a.sync("2026-11-15T18:01:00");
  assert.equal(acc.cards().length, 0, "Lunch is empty on the account");
  const b = phone(acc, base()); b.sync("2026-11-15T18:02:00");
  assert.equal(b.s.feedback.length, 0, "and on the other phone");
  assert.equal(a.s.items.length, 2, "the foods stay on the plate");
  assert.equal(plateStatus(a.s, false), "draft");
});

test("DT371 AC6: a banana added to the plate in Lunch is in Lunch at once, on the other phone too", () => {
  const acc = account(), at = atMeal("2026-11-15", "13:45");
  const a = phone(acc, base([card("c1", "lunch", at)], { items: structuredClone(items), recorded: { cardId: "c1", live: true } }));
  a.sync("2026-11-15T18:00:00");
  const more = [...items, { id: "i3", food: banana, grams: 120, locked: false }];
  a.edit("2026-11-15T18:03:00", (s) => ({ ...s, items: structuredClone(more), feedback: s.feedback.map((f: any) => ({ ...f, meal: { ...f.meal, items: structuredClone(more) } })) }));
  a.sync("2026-11-15T18:03:00");
  const b = phone(acc, base()); b.sync("2026-11-15T18:04:00");
  assert.deepEqual(b.s.feedback[0].meal.items.map((i: any) => i.food.name), ["Skyr", "Oats", "Banana"]);
  assert.equal(b.s.feedback[0].createdAt, at, "and it keeps its time, 13:45");
});

test("DT371: meals eaten before 0.4.5 keep their time and their foods, on both phones", () => {
  const acc = account();
  const old = [card("old-1", "lunch", "2026-11-30T13:45:00"), card("old-2", "dinner", "2026-11-30T19:10:00")];
  const a = phone(acc, base(structuredClone(old)));
  a.sync("2026-12-12T00:10:00");
  const b = phone(acc, base()); b.sync("2026-12-12T00:11:00");
  for (const s of [a.s, b.s]) assert.deepEqual(s.feedback.map((f: any) => [f.id, f.createdAt, f.meal.items.length]).sort(), [["old-1", "2026-11-30T13:45:00", 2], ["old-2", "2026-11-30T19:10:00", 2]]);
});
