// B177 (0.3.214, board Stories314; product model 1.5, R9): only eaten waits, against an account kept in memory. AC1: a plate
// set for a meal that passed is a draft and writes nothing to the account. AC3: once eaten, one meal goes up, once. AC11: meals
// the pencil logged before this release stay as they were, on both phones. AC2: the status follows.
import { test } from "node:test";
import assert from "node:assert/strict";
import { changes, merge, type Known, type Remote, type Up, type Del } from "./records";
import { plateStatus, draftWaits } from "./plateStatus";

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
const egg = { id: "f-egg", name: "Eggs", calories: 143, protein: 12.6 };
const skyr = { id: "f-skyr", name: "Skyr", calories: 63, protein: 11 };
const items = [{ id: "i1", food: egg, grams: 122, locked: false }, { id: "i2", food: skyr, grams: 250, locked: false }];
const card = (id: string, slotId: string, at: string) => ({ id, meal: { id: `m-${id}`, title: "Eggs & Skyr", items: structuredClone(items), portion: 372, savedAt: at }, status: "eaten", taste: "", notes: "", createdAt: at, slot: { date: at.slice(0, 10), slotId, name: slotId, time: at.slice(11, 16) } });
const base = (feedback: any[] = [], extra: any = {}) => ({ foods: [egg, skyr], meals: [], feedback, items: [], ...extra });

test("B177 AC11: a meal the pencil logged before this release stays, on this phone and on the other", () => {
  const acc = account();
  const a = phone(acc, base([card("old-1", "lunch", "2026-11-30T13:45:00")], { recorded: { cardId: "old-1", live: true } }));
  a.sync("2026-12-01T10:00:00");
  const b = phone(acc, base()); b.sync("2026-12-01T10:00:30");
  assert.deepEqual(b.s.feedback.map((f: any) => [f.id, f.slot.slotId]), [["old-1", "lunch"]]);
  assert.equal(plateStatus(a.s, true), "inplan", "the plate opened from that meal says In Plan (DT371)");
});

test("B177 AC1: a plate set for Lunch, its time passed, is a draft and sends no meal to the account", () => {
  const acc = account();
  const a = phone(acc, base([], { items: structuredClone(items), title: "" }));
  const c = a.sync("2026-12-01T14:00:00");
  assert.equal(c.ups.filter((u) => u.kind === "cards").length, 0, "no meal goes up");
  assert.equal(acc.cards().length, 0);
  assert.equal(plateStatus(a.s, false), "draft");
  assert.equal(draftWaits(a.s, false), true, "it waits on Today as a draft");
});

test("B177 AC3: once eaten, the meal goes up once, and the other phone has it once", () => {
  const acc = account();
  const a = phone(acc, base([], { items: structuredClone(items) }));
  a.sync("2026-12-01T14:00:00");
  a.edit("2026-12-01T14:05:00", (s) => ({ ...s, items: [], feedback: [card("new-1", "lunch", "2026-12-01T14:05:00")] }));
  a.sync("2026-12-01T14:05:00"); a.sync("2026-12-01T14:06:00");
  assert.equal(acc.cards().length, 1);
  const b = phone(acc, base()); b.sync("2026-12-01T14:07:00");
  assert.deepEqual(b.s.feedback.map((f: any) => [f.id, f.slot.slotId, f.status]), [["new-1", "lunch", "eaten"]]);
  assert.equal(draftWaits(a.s, false), false, "the plate is empty: no draft waits");
});
