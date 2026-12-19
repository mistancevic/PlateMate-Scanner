// DT383 (0.4.17, board DT383; AC6 and AC8; Coach Milan, Go 19 December 2026, 19:09), against an account kept in memory: an
// account as 0.4.16 stored it is unchanged by this release; a meal cleared in the sheet goes to the bin with all that was
// added, on every phone of the account; tapped back it is the same meal again; moved, it is one meal in its new slot.
import { test } from "node:test";
import assert from "node:assert/strict";
import { changes, merge, forgetLost, type Known, type Remote, type Up, type Del } from "./records";
import { addBin, binDels, binFromRemote, type BinEntry } from "./bin";
import { hasAdded, waitingOf, withAdded } from "./keptMeal";

function account() {
  const db: Record<string, Map<string, any>> = { foods: new Map(), recipes: new Map(), cards: new Map() };
  return {
    write(ups: Up[], dels: Del[]) { for (const u of ups) db[u.kind].set(u.id, { id: u.id, data: structuredClone(u.data), at: u.at }); for (const d of dels) db[d.kind].set(d.id, { id: d.id, data: null, at: d.at, deletedAt: d.deletedAt ?? d.at, ...(d.bin ? { bin: structuredClone(d.bin) } : {}), ...(d.purged ? { purged: true } : {}) }); },
    read(): Remote { return structuredClone({ foods: [...db.foods.values()], recipes: [...db.recipes.values()], cards: [...db.cards.values()] }); },
    cards: () => [...db.cards.values()].filter((c) => c.data).map((c) => c.data),
  };
}
// a phone with its bin, syncing as App.tsx does
function phone(acc: ReturnType<typeof account>, s: any) {
  const p = { s, known: {} as Known, last: "", hand: new Set<string>(), bin: [] as BinEntry[] };
  return Object.assign(p, {
    sync(now: string) {
      p.known = forgetLost(p.s, p.known).known;
      const remote = acc.read(), m = merge(p.s, remote, p.known, p.last || now, { byHand: p.hand }); p.s = m.state; p.known = m.known;
      p.bin = binFromRemote(p.bin, remote, p.s, new Set(), now).list;
      const c = changes(p.s, p.known, now, true, p.hand), dels = binDels(c.dels, p.bin, [], now);
      acc.write(c.ups, dels); p.known = c.next; for (const d of c.dels) p.hand.delete(`${d.kind}/${d.id}`);
      return { ups: c.ups.length, dels: dels.length };
    },
    // the cross on the stripe: as liveUndo
    clear(now: string, id: string) { const f = p.s.feedback.find((x: any) => x.id === id); if (hasAdded(f)) p.bin = addBin(p.bin, "cards", f, now); p.s = { ...p.s, feedback: p.s.feedback.filter((x: any) => x.id !== id), recorded: undefined }; p.hand.add(`cards/${id}`); p.last = now; },
    // a tap on a slot that has passed: as liveCommit and liveLog
    eat(now: string, slotId: string, time: string, newId: string) {
      const here = p.s.feedback.find((x: any) => x.id === p.s.recorded?.cardId);
      const kept = hasAdded(here) ? here : waitingOf(p.bin, p.s.items, p.s.feedback);
      if (here && kept !== here) p.s = { ...p.s, feedback: p.s.feedback.filter((x: any) => x.id !== here.id) };
      const card = withAdded(kept, { id: kept?.id ?? newId, meal: { id: `m-${newId}`, title: "Skyr & Oats", items: structuredClone(p.s.items), portion: 330, savedAt: now }, status: "eaten", taste: "", notes: "", createdAt: `2026-11-15T${time}:00`, slot: { date: "2026-11-15", slotId, name: slotId, time }, moment: "regular" } as any);
      p.bin = p.bin.filter((e) => e.k !== `cards/${card.id}`); p.hand.delete(`cards/${card.id}`);
      p.s = { ...p.s, feedback: [card, ...p.s.feedback.filter((x: any) => x.id !== card.id)], recorded: { cardId: card.id, live: true } }; p.last = now;
    },
    change(now: string, ch: any) { p.s = { ...p.s, feedback: p.s.feedback.map((f: any) => (f.id === p.s.recorded.cardId ? { ...f, ...ch } : f)) }; p.last = now; },
  });
}
const food = (id: string, name: string, calories: number, protein: number) => ({ id, name, calories, protein });
const skyr = food("f-skyr", "Skyr", 63, 11), oats = food("f-oats", "Oats", 372, 13);
const items = () => [{ id: "i1", food: { ...skyr }, grams: 250, locked: false }, { id: "i2", food: { ...oats }, grams: 80, locked: false }];
const base = (extra: any = {}) => ({ foods: [skyr, oats], meals: [], feedback: [], items: [], ...extra });
const added = { notes: "With cinnamon", taste: "DaaM good", photoSigs: ["sig-1"] };

test("DT383 AC6: an account as 0.4.16 stored it comes down, is saved, and is byte for byte the same", () => {
  const acc = account();
  // every kind of record of 0.4.16: a meal eaten with all that can be on it, a snack, portions left, a recipe, a Draft, foods
  const cards = [
    { id: "c1", meal: { id: "m1", title: "Skyr & Oats", items: items(), portion: 330, savedAt: "2026-12-16T12:45:00.000Z" }, status: "eaten", createdAt: "2026-12-16T12:45:00.000Z", slot: { date: "2026-12-16", slotId: "lunch", name: "Lunch", time: "13:45" }, dayType: "rest", moment: "regular", carry: { how: "light", at: "2026-12-16T13:20:00.000Z" }, shared: { reason: "look", at: "2026-12-16T13:30:00.000Z" }, ...added },
    { id: "c2", meal: { id: "m2", title: "Oats", items: items().slice(1), portion: 80, savedAt: "2026-12-16T16:00:00.000Z" }, status: "eaten", taste: "", notes: "", createdAt: "2026-12-16T16:00:00.000Z", moment: "regular" },
    { id: "c3", meal: { id: "m3", title: "Lentil soup", items: items(), portion: 1200, savedAt: "2026-12-15T18:00:00.000Z" }, status: "prepared", left: 3, taste: "", notes: "", createdAt: "2026-12-15T18:00:00.000Z" }];
  const recipes = [{ id: "r1", title: "Lentil soup", items: items(), steps: ["a", "b"], makes: { n: 4, unit: "portions" }, savedAt: "2026-12-01T10:00:00.000Z" }, { id: "r2", title: "Skyr", items: items().slice(0, 1), draft: true, savedAt: "2026-12-16T10:00:00.000Z" }];
  acc.write([...[skyr, oats].map((d) => ({ kind: "foods" as const, id: d.id, data: d, at: "2026-12-16T17:00:00.000Z" })), ...recipes.map((d) => ({ kind: "recipes" as const, id: d.id, data: d, at: "2026-12-16T17:00:00.000Z" })), ...cards.map((d) => ({ kind: "cards" as const, id: d.id, data: d, at: "2026-12-16T17:00:00.000Z" }))], []);
  const before = JSON.stringify(acc.read());
  const a = phone(acc, { foods: [], meals: [], feedback: [], items: [] });
  a.sync("2026-12-20T08:00:00.000Z"); const second = a.sync("2026-12-20T08:01:00.000Z");
  assert.equal(JSON.stringify(acc.read()), before, "nothing on the account has changed");
  assert.deepEqual(second, { ups: 0, dels: 0 });
  assert.deepEqual([a.s.feedback.length, a.s.meals.length, a.s.foods.length], [3, 2, 2]);
  assert.deepEqual(a.s.feedback.find((f: any) => f.id === "c1"), cards[0]);
  assert.equal(a.bin.length, 0);
});

test("DT383 AC8: cleared, the meal is off the account's day and in the bin of every phone with what was added; tapped back, it is eaten again", () => {
  const acc = account(), a = phone(acc, base({ items: items() })), b = phone(acc, base());
  a.sync("2026-11-15T18:00:00"); a.eat("2026-11-15T18:01:00", "lunch", "13:45", "c1"); a.sync("2026-11-15T18:01:10");
  a.change("2026-11-15T18:02:00", added); a.sync("2026-11-15T18:02:10"); b.sync("2026-11-15T18:02:20");
  assert.equal(b.s.feedback[0].notes, "With cinnamon");
  a.clear("2026-11-15T18:03:00", "c1"); a.sync("2026-11-15T18:03:10"); b.sync("2026-11-15T18:03:20");
  assert.equal(acc.cards().length, 0, "it counts nowhere");
  for (const p of [a, b]) assert.deepEqual([p.s.feedback.length, p.bin.length, p.bin[0].data.notes, p.bin[0].data.taste, p.bin[0].data.photoSigs], [0, 1, "With cinnamon", "DaaM good", ["sig-1"]]);
  a.eat("2026-11-15T18:04:00", "lunch", "13:45", "c9"); a.sync("2026-11-15T18:04:10"); b.sync("2026-11-15T18:04:20"); a.sync("2026-11-15T18:04:30");
  assert.equal(acc.cards().length, 1, "once, not twice");
  for (const p of [a, b]) assert.deepEqual([p.bin.length, p.s.feedback.length, p.s.feedback[0].id, p.s.feedback[0].notes, p.s.feedback[0].taste, p.s.feedback[0].slot.slotId], [0, 1, "c1", "With cinnamon", "DaaM good", "lunch"]);
});

test("DT383 AC8: cleared and tapped back before the account hears of it: nothing is deleted there", () => {
  const acc = account(), a = phone(acc, base({ items: items() }));
  a.eat("2026-11-15T18:01:00", "lunch", "13:45", "c1"); a.change("2026-11-15T18:02:00", added); a.sync("2026-11-15T18:02:10");
  a.clear("2026-11-15T18:03:00", "c1"); a.eat("2026-11-15T18:03:05", "lunch", "13:45", "c9");
  assert.equal(a.sync("2026-11-15T18:03:10").dels, 0);
  assert.deepEqual(acc.cards().map((c) => [c.id, c.notes]), [["c1", "With cinnamon"]]);
});

test("DT383 AC8: moved from Lunch to Breakfast: one meal, at Breakfast, with all of it, on the other phone too; nothing in the bin", () => {
  const acc = account(), a = phone(acc, base({ items: items() })), b = phone(acc, base());
  a.eat("2026-11-15T18:01:00", "lunch", "13:45", "c1"); a.change("2026-11-15T18:02:00", added); a.sync("2026-11-15T18:02:10"); b.sync("2026-11-15T18:02:20");
  a.eat("2026-11-15T18:03:00", "breakfast", "07:30", "c9"); a.sync("2026-11-15T18:03:10"); b.sync("2026-11-15T18:03:20");
  for (const p of [a, b]) assert.deepEqual([p.bin.length, p.s.feedback.map((f: any) => [f.id, f.slot.slotId, f.createdAt, f.notes, f.taste])], [0, [["c1", "breakfast", "2026-11-15T07:30:00", "With cinnamon", "DaaM good"]]]);
});

test("DT383 AC8: with nothing added, clearing and moving write what 0.4.16 wrote, and the bin stays empty", () => {
  const acc = account(), a = phone(acc, base({ items: items() }));
  a.eat("2026-11-15T18:01:00", "lunch", "13:45", "c1"); a.sync("2026-11-15T18:01:10");
  a.eat("2026-11-15T18:02:00", "breakfast", "07:30", "c2"); 
  assert.deepEqual(a.s.feedback.map((f: any) => [f.id, f.slot.slotId]), [["c2", "breakfast"]], "a new record, as before");
  a.hand.add("cards/c1"); a.sync("2026-11-15T18:02:10"); a.clear("2026-11-15T18:03:00", "c2"); a.sync("2026-11-15T18:03:10");
  assert.deepEqual([acc.cards().length, a.bin.length], [0, 0]);
});
