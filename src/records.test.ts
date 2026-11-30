import { test } from "node:test";
import assert from "node:assert/strict";
import { changes, merge, sigOf, forgetLost, lostOf, type Known, type Remote, type Up, type Del } from "./records";
import { mayDropPhoto } from "./photos";

// an account in memory: what saveRecords writes and loadRecords reads
function account() {
  const db: Record<string, Map<string, any>> = { foods: new Map(), recipes: new Map(), cards: new Map() };
  return {
    write(ups: Up[], dels: Del[]) { for (const u of ups) db[u.kind].set(u.id, { id: u.id, data: u.data, at: u.at }); for (const d of dels) db[d.kind].set(d.id, { id: d.id, data: null, at: d.at, deletedAt: d.deletedAt ?? d.at, ...(d.bin != null && !d.purged ? { bin: d.bin } : d.purged ? { purged: true } : {}) }); },
    read(): Remote { return { foods: [...db.foods.values()], recipes: [...db.recipes.values()], cards: [...db.cards.values()] }; },
  };
}
const food = (id: string, name: string, extra: any = {}) => ({ id, name, calories: 100, protein: 10, ...extra });
const st = (foods: any[], meals: any[] = [], feedback: any[] = []) => ({ foods, meals, feedback, items: [] });
// a phone: its copy, what it knows, and a sync that reads then sends, as the app does
function phone(acc: ReturnType<typeof account>, s: any) {
  const p = { s, known: {} as Known, last: "" };
  return Object.assign(p, {
    sync(now: string, pulled = true) {
      const m = merge(p.s, acc.read(), p.known, p.last || now); p.s = m.state; p.known = m.known;
      const c = changes(p.s, p.known, now, pulled); acc.write(c.ups, c.dels); p.known = c.next;
      return c;
    },
    edit(now: string, f: (s: any) => any) { p.s = f(p.s); p.last = now; },
  });
}

test("two phones add a different food each: both are kept", () => {
  const acc = account();
  const a = phone(acc, st([food("f1", "Oats")]));
  a.sync("10:00");
  const b = phone(acc, st([])); b.sync("10:00:30");
  assert.deepEqual(b.s.foods.map((f: any) => f.name), ["Oats"], "the laptop gets the phone's food");
  a.edit("10:01", (s) => st([...s.foods, food("f2", "Skyr")]));
  b.edit("10:02", (s) => st([...s.foods, food("f3", "Quark")]));
  a.sync("10:01"); b.sync("10:02"); a.sync("10:03");
  assert.deepEqual(a.s.foods.map((f: any) => f.name).sort(), ["Oats", "Quark", "Skyr"]);
  assert.deepEqual(b.s.foods.map((f: any) => f.name).sort(), ["Oats", "Quark", "Skyr"]);
});
test("a food deleted on one phone goes on the other too, and doesn't come back", () => {
  const acc = account();
  const a = phone(acc, st([food("f1", "Oats"), food("f2", "Skyr")])); a.sync("10:00");
  const b = phone(acc, st([])); b.sync("10:00:30");
  b.edit("10:01", (s) => st(s.foods.filter((f: any) => f.id !== "f2"))); b.sync("10:01");
  a.sync("10:02");
  assert.deepEqual(a.s.foods.map((f: any) => f.name), ["Oats"], "gone on the phone");
  a.sync("10:03"); b.sync("10:04");
  assert.deepEqual(b.s.foods.map((f: any) => f.name), ["Oats"], "and it doesn't come back");
});
test("the same food changed on both: the later change wins, nothing else is touched", () => {
  const acc = account();
  const a = phone(acc, st([food("f1", "Oats"), food("f2", "Skyr")])); a.sync("10:00");
  const b = phone(acc, st([])); b.sync("10:00:30");
  a.edit("10:01", (s) => st(s.foods.map((f: any) => (f.id === "f1" ? { ...f, protein: 12 } : f)))); a.sync("10:01");
  b.edit("10:02", (s) => st(s.foods.map((f: any) => (f.id === "f1" ? { ...f, protein: 13 } : f)))); b.sync("10:02");
  a.sync("10:03");
  assert.equal(a.s.foods.find((f: any) => f.id === "f1").protein, 13, "the later change");
  assert.equal(a.s.foods.find((f: any) => f.id === "f2").name, "Skyr");
});
test("photos stay with the phone's copy; a phone that hasn't read the account never deletes", () => {
  const acc = account();
  const a = phone(acc, st([food("f1", "Oats", { photo: "data:image/jpeg;base64,AA", photos: ["data:image/jpeg;base64,BB"] })])); a.sync("10:00");
  assert.equal(acc.read().foods[0].data.photo, undefined, "no photo in the account record");
  assert.equal(acc.read().foods[0].data.photoCount, 1);
  const b = phone(acc, st([])); b.sync("10:00:30");
  b.edit("10:01", (s) => st(s.foods.map((f: any) => ({ ...f, protein: 11 })))); b.sync("10:01");
  a.sync("10:02");
  assert.equal(a.s.foods[0].protein, 11); assert.equal(a.s.foods[0].photo, "data:image/jpeg;base64,AA", "the photo stays");
  // a fresh phone that has not read the account: an empty copy sends no deleted notes
  const c = phone(acc, st([])); c.known = { "foods/f1": { sig: sigOf("foods", a.s.foods[0]), at: "10:01" } };
  const out = changes(c.s, c.known, "10:05", false);
  assert.equal(out.dels.length, 0);
});
test("recipes and cards are records too; cards stay newest first", () => {
  const acc = account();
  const card = (id: string, at: string) => ({ id, createdAt: at, status: "eaten", taste: "Good", notes: "", meal: { id: "m", title: "Bowl", items: [], portion: 1, savedAt: "" } });
  const a = phone(acc, st([], [{ id: "r1", title: "Bowl", items: [] }], [card("c1", "2026-10-06")])); a.sync("10:00");
  const b = phone(acc, st([], [], [card("c2", "2026-10-07")])); b.sync("10:01");
  assert.deepEqual(b.s.meals.map((m: any) => m.id), ["r1"]);
  assert.deepEqual(b.s.feedback.map((c: any) => c.id), ["c2", "c1"]);
});
test("a copy that lost most of its foods sends no deleted notes: a wrong copy is not a person deleting", () => {
  const foods = Array.from({ length: 10 }, (_, i) => food(`f${i}`, `Food ${i}`));
  const known: Known = Object.fromEntries(foods.map((f) => [`foods/${f.id}`, { sig: sigOf("foods", f), at: "10:00" }]));
  assert.equal(changes(st(foods.slice(0, 2)), known, "10:05", true).dels.length, 0, "8 of 10 gone: nothing deleted");
  assert.equal(changes(st(foods.slice(0, 9)), known, "10:05", true).dels.length, 1, "one gone: one deleted note");
});

// Milan's test, 7 October 2026: a bar scanned with two photos on the phone showed on the laptop without its photos; a photo
// added on the laptop never reached the phone. The record now says which photos the food has, and the other phone fetches them.
import { photosWanted, withPhotos, photosOf, sig } from "./photos";
const J = (x: string) => `data:image/jpeg;base64,${x.repeat(30)}`;
// what fetching the files gives: the photos the first phone sent, by key
const fetchFor = (s: any, from: any) => { const all = photosOf(from), got = new Map<string, string>(); for (const k of photosWanted(s).keys()) if (all.has(k)) got.set(k, all.get(k)!); return got; };

test("photos added on one phone reach the other, whole, and nothing is sent back", () => {
  const acc = account();
  const phoneA = phone(acc, st([food("bar", "Protein bar", { photo: J("T"), photos: [J("A"), J("B")] })])); phoneA.sync("10:00");
  const laptop = phone(acc, st([])); laptop.sync("10:01");
  assert.equal(laptop.s.foods[0].photos, undefined, "the record carries no photos");
  assert.deepEqual([...photosWanted(laptop.s).keys()].sort(), ["food:bar", "food:bar:1", "food:bar:2"]);
  const got = fetchFor(laptop.s, phoneA.s);
  laptop.s = withPhotos(laptop.s, got, new Set(got.keys()));
  assert.deepEqual(laptop.s.foods[0].photos, [J("A"), J("B")]); assert.equal(laptop.s.foods[0].photo, J("T"));
  assert.equal(laptop.sync("10:02").ups.length, 0, "the laptop sends nothing back");
  assert.equal(photosWanted(laptop.s).size, 0);
});

test("a photo added on the laptop replaces the phone's set; the phone never sends its older set back", () => {
  const acc = account();
  const p = phone(acc, st([food("pam", "PAM bar", { photos: [] })])); p.sync("10:00");
  const laptop = phone(acc, st([])); laptop.sync("10:01");
  laptop.edit("10:02", (s) => st(s.foods.map((f: any) => ({ ...f, photo: J("t"), photos: [J("shot")] })))); laptop.sync("10:02");
  const c = p.sync("10:03");
  assert.equal(c.ups.length, 0, "the phone doesn't send its empty set back");
  assert.equal(p.s.foods[0].photos, undefined, "its old set is let go, to be fetched");
  const got = fetchFor(p.s, laptop.s);
  p.s = withPhotos(p.s, got, new Set(got.keys()));
  assert.deepEqual(p.s.foods[0].photos, [J("shot")]);
  assert.equal(p.sync("10:04").ups.length, 0);
});

test("half a set is never taken: a photo still on its way leaves the food waiting", () => {
  const acc = account();
  const a = phone(acc, st([food("f", "Skyr", { photo: J("t"), photos: [J("1"), J("2")] })])); a.sync("10:00");
  const b = phone(acc, st([])); b.sync("10:01");
  const got = fetchFor(b.s, a.s); got.delete("food:f:2");
  b.s = withPhotos(b.s, got, new Set(got.keys()));
  assert.equal(b.s.foods[0].photos, undefined);
  assert.equal(b.sync("10:02").ups.length, 0, "nothing sent while waiting");
  // the phone's own store fills a set only with photos whose fingerprint matches
  const wrong = new Map([["food:f", J("t")], ["food:f:1", J("1")], ["food:f:2", J("old")]]);
  assert.equal(withPhotos(b.s, wrong).foods[0].photos, undefined);
  assert.equal(sig(J("2")) === sig(J("old")), false);
});

test("a photo removed on one phone goes on the other, from its own store", () => {
  const acc = account();
  const a = phone(acc, st([food("f", "Skyr", { photo: J("t"), photos: [J("1"), J("2")] })])); a.sync("10:00");
  const b = phone(acc, st([])); b.sync("10:01");
  const all = photosOf(a.s); b.s = withPhotos(b.s, all, new Set(all.keys())); b.sync("10:01:30");
  a.edit("10:02", (s) => st(s.foods.map((f: any) => ({ ...f, photos: [J("1")] })))); a.sync("10:02");
  b.sync("10:03");
  b.s = withPhotos(b.s, all); // the store still holds all three; only the matching ones are taken
  assert.deepEqual(b.s.foods[0].photos, [J("1")]);
  assert.equal(b.sync("10:04").ups.length, 0);
});

test("a recipe's photos travel as fingerprints, never as pictures, and stay with the phone that has them", async () => {
  const { clean } = await import("./records");
  const P = (n: number) => `data:image/jpeg;base64,${"B".repeat(40 + n)}`;
  const c = clean("recipes", { id: "m1", title: "Eggs", items: [], photo: P(1), photos: [P(2)] });
  assert.equal(c.photo, undefined); assert.equal(c.photos, undefined);
  assert.equal(c.photoSigs.length, 2); assert.equal(c.photoCount, 1);
});

test("R1 (0.2.29): a recipe in the account with the page's codes in its names reads as letters, and the clean copy goes back up", () => {
  const acc = account();
  const rec = { id: "r1", title: "Apple fritters", items: [], portion: 0, savedAt: "2026-10-18T00:00:00Z", source: { name: "Sally McKenney, Sally&#039;s Baking", from: "link", at: "2026-10-18T00:00:00Z" } };
  acc.write([{ kind: "recipes", id: "r1", data: rec, at: "2026-10-18T00:30:00Z" }], []);
  // a phone that has the same recipe, cleaned when the app opened, and one that has nothing yet
  const a = phone(acc, st([], [{ ...rec, source: { ...rec.source, name: "Sally McKenney, Sally's Baking" } }]));
  const b = phone(acc, st([]));
  b.sync("2026-10-18T01:00:00Z");
  assert.equal(b.s.meals[0].source.name, "Sally McKenney, Sally's Baking");
  a.sync("2026-10-18T01:01:00Z");
  assert.equal(a.s.meals[0].source.name, "Sally McKenney, Sally's Baking");
  assert.equal(acc.read().recipes[0].data.source.name, "Sally McKenney, Sally's Baking", "the account holds the clean name");
});

// ---- B179 (0.3.203, board B179): a phone whose copy went wrong ----
const recipe = (id: string) => ({ id, title: "R " + id, items: [], portion: 1, savedAt: "2026-11-01T10:00:00Z" });
const card = (id: string) => ({ id, meal: recipe("m" + id), status: "eaten", taste: "", notes: "", createdAt: "2026-11-20T10:00:00Z" });
const many = <T,>(n: number, f: (id: string) => T, p: string) => Array.from({ length: n }, (_, i) => f(p + i));
// a phone with everything, synced; then its copy is lost the way 0.3.201 lost it: recipes and foods gone, cards still there
function lostPhone(nFoods: number, nRecipes: number) {
  const acc = account();
  const a = phone(acc, st(many(nFoods, (id) => food(id, id), "f"), many(nRecipes, recipe, "r"), many(97, card, "c")));
  a.sync("2026-11-20T10:00:00Z");
  a.s = { ...a.s, foods: [], meals: [] };
  return { acc, a };
}
test("B179 AC1: 97 meals, no recipes, no foods, a full list: the recipes and foods come from the account again, and nothing is deleted there", () => {
  const { acc, a } = lostPhone(120, 40);
  // as 0.3.202 does: the list says the phone has them, so they are skipped, and the safety valve sends no deleted notes
  const before = merge(a.s, acc.read(), a.known, "2026-11-29T10:00:00Z");
  assert.equal(before.state.meals.length, 0); assert.equal(before.state.foods.length, 0);
  // B179: the lost entries leave the list first
  const f = forgetLost(a.s, a.known);
  assert.equal(f.lost, 160);
  a.known = f.known;
  const c = a.sync("2026-11-29T12:00:00Z");
  assert.equal(a.s.meals.length, 40); assert.equal(a.s.foods.length, 120); assert.equal(a.s.feedback.length, 97);
  assert.equal(c.dels.length, 0); assert.equal(c.ups.length, 0);
  assert.equal(acc.read().recipes.filter((r) => r.data).length, 40); assert.equal(acc.read().foods.filter((r) => r.data).length, 120);
});
test("B179 AC2 and AC4: a phone that started from an empty copy starts with an empty list: every record comes in, also when there are only 3 recipes", () => {
  const acc = account();
  const a = phone(acc, st(many(4, (id) => food(id, id), "f"), many(3, recipe, "r")));
  a.sync("2026-11-20T10:00:00Z");
  // with the old list, 3 recipes gone is under the safety valve: the phone would send three deleted notes
  const old = changes({ ...a.s, foods: [], meals: [] }, a.known, "2026-11-29T10:00:00Z", true);
  assert.equal(old.dels.length, 7);
  // B179: the state started from empty, so the list does too (src/App.tsx, startedEmpty)
  const b = phone(acc, st([], []));
  const c = b.sync("2026-11-29T12:00:00Z");
  assert.equal(b.s.meals.length, 3); assert.equal(b.s.foods.length, 4); assert.equal(c.dels.length, 0);
});
test("B179 AC3: a real delete stays a delete: one recipe of 40 deleted is not taken back, and its deleted note is sent", () => {
  const acc = account();
  const a = phone(acc, st(many(20, (id) => food(id, id), "f"), many(40, recipe, "r")));
  a.sync("2026-11-20T10:00:00Z");
  a.edit("2026-11-29T10:00:00Z", (s) => ({ ...s, meals: s.meals.filter((m: any) => m.id !== "r7") }));
  const f = forgetLost(a.s, a.known);
  assert.equal(f.lost, 0); assert.deepEqual(lostOf(a.s, a.known, "recipes"), []);
  a.known = f.known;
  const c = a.sync("2026-11-29T12:00:00Z");
  assert.equal(a.s.meals.length, 39); assert.deepEqual(c.dels.map((d) => d.id), ["r7"]);
  // five deleted at once is still a person: under the measure
  a.edit("2026-11-29T13:00:00Z", (s) => ({ ...s, meals: s.meals.slice(5) }));
  assert.equal(forgetLost(a.s, a.known).lost, 0);
});
test("B179 AC6: photos of recipes and foods the phone lost are kept, in the account and on the phone", () => {
  const { a } = lostPhone(120, 40);
  for (const k of ["meal:r3", "meal:r3:2", "src:r3:1", "step:r3:1", "food:f9", "food:f9:1"]) assert.equal(mayDropPhoto(k, a.s, a.known), false, k);
  // also while the list is not loaded yet, or after it started empty
  assert.equal(mayDropPhoto("meal:r3", a.s, {}), false);
  // a card's photo while the card is on the phone and has no second photo: as before
  assert.equal(mayDropPhoto("fb:c1", a.s, a.known), false);
});
test("B179 AC7: a recipe I deleted loses its photos once its deleted note is on the list; a removed cover goes as before", () => {
  const acc = account();
  const a = phone(acc, st([food("f1", "Oats")], [recipe("r1"), { ...recipe("r2"), photos: [] }]));
  a.sync("2026-11-20T10:00:00Z");
  a.edit("2026-11-29T10:00:00Z", (s) => ({ ...s, meals: s.meals.filter((m: any) => m.id !== "r1") }));
  assert.equal(mayDropPhoto("meal:r1", a.s, a.known), false, "not before the note");
  a.sync("2026-11-29T10:01:00Z");
  assert.equal(a.known["recipes/r1"].sig, "-");
  assert.equal(mayDropPhoto("meal:r1", a.s, a.known), true);
  assert.equal(mayDropPhoto("meal:r2", a.s, a.known), true, "the recipe is here and its cover was removed");
  // a phone with no account has no list: the photo goes with its recipe, as before
  assert.equal(mayDropPhoto("meal:r1", a.s, null), true);
  assert.equal(mayDropPhoto("loose:abc", a.s, a.known), true);
});

// ---- DT358 (0.3.204, board DT358, AC5, AC6, AC8): the exchange, with deleted by hand only ----
import { takeRecord } from "./pilot";
import { addAside, asideCount, pruneAside, unseenAside } from "./aside";
// a phone as 0.3.204 runs it: forgetLost, merge with byHand and take, changes with byHand; a hand delete is written down
function phone204(acc: ReturnType<typeof account>, s: any) {
  const p = { s, known: {} as Known, last: "", hand: new Set<string>(), refused: [] as string[] };
  return Object.assign(p, {
    sync(now: string) {
      p.known = forgetLost(p.s, p.known).known;
      const m = merge(p.s, acc.read(), p.known, p.last || now, { byHand: p.hand, take: takeRecord as any }); p.s = m.state; p.known = m.known; p.refused.push(...m.refused.map((r) => `${r.kind}/${r.id}`));
      const c = changes(p.s, p.known, now, true, p.hand); acc.write(c.ups, c.dels); p.known = c.next; for (const d of c.dels) p.hand.delete(`${d.kind}/${d.id}`);
      return c;
    },
    del(now: string, kind: "foods" | "recipes" | "cards", id: string) { const key = kind === "foods" ? "foods" : kind === "recipes" ? "meals" : "feedback"; p.s = { ...p.s, [key]: p.s[key].filter((x: any) => x.id !== id) }; p.hand.add(`${kind}/${id}`); p.last = now; },
    lose(f: (s: any) => any) { p.s = f(p.s); }, // the copy changes with nobody deleting anything
  });
}
const real = { food: (id: string) => ({ id, name: id, brand: "", basis: "100g", source: "test", notes: "", reviewedAt: "2026-09-21", readyToEat: true, calories: 100, protein: 10, fats: 1, carbs: 1, fiber: 0 }),
  recipe: (id: string) => ({ id, title: "R " + id, savedAt: "2026-11-01T10:00:00Z", portion: 100, items: [{ id: "i" + id, food: { id: "f" + id, name: "x", brand: "", basis: "100g", source: "test", notes: "", reviewedAt: "2026-09-21", readyToEat: true, calories: 100, protein: 10, fats: 1, carbs: 1, fiber: 0 }, grams: 100, locked: false }] }) };
const realCard = (id: string, extra: object = {}) => ({ id, meal: real.recipe("m" + id), status: "eaten", taste: "", notes: "", createdAt: "2026-11-20T10:00:00Z", ...extra });
const full = (acc: ReturnType<typeof account>, nFoods: number, nRecipes: number, nCards: number) => { const a = phone204(acc, st(many(nFoods, real.food, "f"), many(nRecipes, real.recipe, "r"), many(nCards, (id) => realCard(id), "c"))); a.sync("2026-11-20T10:00:00Z"); return a; };
const alive = (acc: ReturnType<typeof account>) => ({ foods: acc.read().foods.filter((r) => r.data).length, recipes: acc.read().recipes.filter((r) => r.data).length, cards: acc.read().cards.filter((r) => r.data && !r.deletedAt).length });
test("DT358 AC5: a copy that lacks 3 recipes its list names: no deleted note, and the 3 are taken from the account again", () => {
  const acc = account(), a = full(acc, 4, 3, 2);
  // before DT358 (no byHand): three deleted notes, the hole of five records or fewer
  assert.equal(changes({ ...a.s, meals: [] }, a.known, "2026-11-29T10:00:00Z", true).dels.length, 3);
  a.lose((s) => ({ ...s, meals: [] }));
  const c = a.sync("2026-11-29T10:00:00Z");
  assert.equal(c.dels.length, 0); assert.equal(a.s.meals.length, 3); assert.deepEqual(alive(acc), { foods: 4, recipes: 3, cards: 2 });
});
test("DT358 AC6: a recipe deleted by hand is deleted in the account and on a second phone, and does not come back", () => {
  const acc = account(), a = full(acc, 4, 3, 2), b = phone204(acc, st([], [], [])); b.sync("2026-11-21T10:00:00Z");
  assert.equal(b.s.meals.length, 3);
  a.del("2026-11-29T10:00:00Z", "recipes", "r1");
  const c = a.sync("2026-11-29T10:01:00Z");
  assert.deepEqual(c.dels.map((d) => d.id), ["r1"]); assert.equal(a.hand.size, 0); assert.equal(a.known["recipes/r1"].sig, "-");
  b.sync("2026-11-29T10:02:00Z"); assert.deepEqual(b.s.meals.map((m: any) => m.id).sort(), ["r0", "r2"]);
  a.sync("2026-11-29T10:03:00Z"); assert.equal(a.s.meals.length, 2, "it stays deleted on the phone that deleted it");
  assert.deepEqual(alive(acc), { foods: 4, recipes: 2, cards: 2 });
});
test("DT358 AC8: every case ends with the account holding every record that was not deleted by hand", () => {
  // a lost copy: everything gone from the phone, the list full
  { const acc = account(), a = full(acc, 120, 40, 97); a.lose((s) => ({ ...s, foods: [], meals: [], feedback: [] })); const c = a.sync("2026-11-29T10:00:00Z");
    assert.equal(c.dels.length, 0); assert.deepEqual(alive(acc), { foods: 120, recipes: 40, cards: 97 }); assert.equal(a.s.meals.length, 40); assert.equal(a.s.feedback.length, 97); }
  // a part set aside: one meal the app cannot read left the phone at the open; the account's copy of it is as bad
  { const acc = account(), a = full(acc, 4, 3, 5); acc.write([{ kind: "cards", id: "c2", data: realCard("c2", { status: "cooked" }), at: "2026-11-28T10:00:00Z" }], []);
    a.lose((s) => ({ ...s, feedback: s.feedback.filter((x: any) => x.id !== "c2") })); const c = a.sync("2026-11-29T10:00:00Z");
    assert.equal(c.dels.length, 0); assert.deepEqual(a.refused, ["cards/c2"]); assert.equal(a.s.feedback.length, 4, "the unreadable meal is not taken into the phone's copy");
    assert.equal(acc.read().cards.find((r) => r.id === "c2")!.data.status, "cooked", "and it stays in the account, untouched");
    // a later release can read it: it comes back by itself
    acc.write([{ kind: "cards", id: "c2", data: realCard("c2"), at: "2026-11-30T10:00:00Z" }], []); a.sync("2026-11-30T10:01:00Z"); assert.equal(a.s.feedback.length, 5); }
  // five records or fewer, all missing: nothing deleted
  { const acc = account(), a = full(acc, 2, 1, 1); a.lose((s) => ({ ...s, foods: [], meals: [], feedback: [] })); const c = a.sync("2026-11-29T10:00:00Z");
    assert.equal(c.dels.length, 0); assert.deepEqual(alive(acc), { foods: 2, recipes: 1, cards: 1 }); }
  // two phones, one loses its copy while the other deletes one food by hand: only that food goes
  { const acc = account(), a = full(acc, 10, 8, 6), b = phone204(acc, st([], [], [])); b.sync("2026-11-21T10:00:00Z");
    b.del("2026-11-29T09:00:00Z", "foods", "f3"); b.sync("2026-11-29T09:01:00Z");
    a.lose((s) => ({ ...s, foods: [], meals: [] })); const c = a.sync("2026-11-29T10:00:00Z");
    assert.equal(c.dels.length, 0); assert.deepEqual(alive(acc), { foods: 9, recipes: 8, cards: 6 }); assert.equal(a.s.foods.length, 9); assert.equal(a.s.meals.length, 8); }
});
test("DT358 AC2 and AC3: what is set aside is kept once per record, counted for the card, and dropped after 30 days", () => {
  let l = addAside([], [{ kind: "cards", id: "c1", data: { a: 1 } }], null, "2026-11-29T10:00:00Z");
  l = addAside(l, [{ kind: "cards", id: "c1", data: { a: 1 } }, { kind: "recipes", id: "r1", data: {} }], null, "2026-11-29T11:00:00Z");
  assert.deepEqual(l.map((e) => e.k), ["cards/c1", "recipes/r1"], "the same record is not kept twice");
  assert.deepEqual(asideCount(l), { meals: 1, recipes: 1, foods: 0, whole: false, n: 2 });
  const seen = l.map((e) => ({ ...e, seen: true })); assert.equal(unseenAside(seen).length, 0);
  assert.equal(unseenAside(addAside(seen, [{ kind: "cards", id: "c1", data: {} }], null, "2026-11-30T10:00:00Z")).length, 0, "after OK the card does not come again for that part");
  assert.equal(asideCount(addAside([], [], "{bad", "2026-11-29T10:00:00Z")).whole, true);
  assert.equal(pruneAside(l, new Date("2026-12-28T12:00:00Z").getTime()).length, 2); assert.equal(pruneAside(l, new Date("2026-12-30T12:00:00Z").getTime()).length, 0);
});

// ---- DT359 (0.3.205, board DT359, AC4, AC5, AC7, AC8): the bin, with the exchange against an account in memory ----
import { addBin, binAlive, binDels, binFromRemote, daysLeft, pruneBin, restoreIn, type BinEntry } from "./bin";
// a phone as 0.3.205 runs it: the bin follows the account after the merge; the notes carry the bin's content; a purge goes without
function phone205(acc: ReturnType<typeof account>, s: any) {
  const p = { s, known: {} as Known, last: "", hand: new Set<string>(), bin: [] as BinEntry[], purge: [] as string[] };
  const key = (kind: string) => (kind === "foods" ? "foods" : kind === "recipes" ? "meals" : "feedback");
  const has = (k: string) => p.s[key(k.split("/")[0])].some((x: any) => x.id === k.split("/")[1]);
  return Object.assign(p, {
    sync(now: string) {
      p.known = forgetLost(p.s, p.known).known;
      const remote = acc.read();
      const m = merge(p.s, remote, p.known, p.last || now, { byHand: p.hand, take: takeRecord as any }); p.s = m.state; p.known = m.known;
      const b = binFromRemote(p.bin, remote, p.s, new Set(p.purge), now); p.bin = b.list; p.purge.push(...b.expired);
      const c = changes(p.s, p.known, now, true, p.hand);
      const purge = p.purge.filter((k) => !has(k));
      const dels = binDels(c.dels, p.bin, purge, now); acc.write(c.ups, dels);
      for (const d of dels) if (d.purged) c.next[`${d.kind}/${d.id}`] = { sig: "-", at: d.at };
      p.known = c.next; for (const d of c.dels) p.hand.delete(`${d.kind}/${d.id}`); p.purge = [];
      return { ...c, dels };
    },
    del(now: string, kind: "foods" | "recipes" | "cards", id: string) { const x = p.s[key(kind)].find((y: any) => y.id === id); p.bin = addBin(p.bin, kind, x, now); p.s = { ...p.s, [key(kind)]: p.s[key(kind)].filter((y: any) => y.id !== id) }; p.hand.add(`${kind}/${id}`); p.last = now; },
    restore(now: string, k: string) { const e = p.bin.find((x) => x.k === k)!; p.bin = p.bin.filter((x) => x.k !== k); p.s = restoreIn(p.s, e); p.hand.delete(k); p.last = now; },
    purgeNow(k: string) { p.bin = p.bin.filter((x) => x.k !== k); p.purge.push(k); },
    open(now: string) { const x = pruneBin(p.bin, now); p.bin = x.list; p.purge.push(...x.expired); },
    keys() { return new Set(p.bin.map((e) => e.k)); },
  });
}
const full205 = (acc: ReturnType<typeof account>) => { const a = phone205(acc, st(many(3, real.food, "f"), [{ ...real.recipe("r1"), photos: ["data:image/jpeg;base64,AAAA"], steps: ["a", "b", "c"] }, real.recipe("r2")], [realCard("c1"), realCard("c2")])); a.sync("2026-11-20T10:00:00Z"); return a; };
const rec = (acc: ReturnType<typeof account>, kind: "foods" | "recipes" | "cards", id: string) => acc.read()[kind].find((r) => r.id === id)!;
test("DT359 AC7: a deleted note keeps the record's content for the bin, without its photos, and a fresh phone can restore it", () => {
  const acc = account(), a = full205(acc);
  a.del("2026-11-29T10:00:00Z", "recipes", "r1"); a.sync("2026-11-29T10:01:00Z");
  const r = rec(acc, "recipes", "r1");
  assert.equal(r.data, null); assert.equal(r.deletedAt, "2026-11-29T10:00:00Z"); assert.equal(r.bin.title, "R r1"); assert.equal(r.bin.steps.length, 3);
  assert.equal(r.bin.photos, undefined, "photos are files, never inside the note"); assert.ok(r.bin.photoSigs.length >= 1);
  // a phone that signs in fresh: the recipe is not in its Recipes, it is in its bin, and Restore brings it back for both
  const b = phone205(acc, st([], [], [])); b.sync("2026-11-30T09:00:00Z");
  assert.equal(b.s.meals.some((m: any) => m.id === "r1"), false); assert.deepEqual([...b.keys()], ["recipes/r1"]);
  b.restore("2026-11-30T09:05:00Z", "recipes/r1"); b.sync("2026-11-30T09:06:00Z");
  assert.equal(rec(acc, "recipes", "r1").data.title, "R r1"); assert.equal(rec(acc, "recipes", "r1").deletedAt ?? null, null); assert.equal(rec(acc, "recipes", "r1").bin, undefined);
});
test("DT359 AC4, AC8: deleted on one phone, listed on the second; restored there, it is back on both, also on a phone that held the old note", () => {
  const acc = account(), a = full205(acc), b = phone205(acc, st([], [], [])); b.sync("2026-11-21T10:00:00Z");
  a.del("2026-11-29T10:00:00Z", "recipes", "r1"); a.del("2026-11-29T10:00:30Z", "foods", "f2"); a.del("2026-11-29T10:00:40Z", "cards", "c1"); a.sync("2026-11-29T10:01:00Z");
  b.sync("2026-11-29T11:00:00Z");
  assert.equal(b.s.meals.length, 1); assert.equal(b.s.foods.length, 2); assert.equal(b.s.feedback.length, 1);
  assert.deepEqual([...b.keys()].sort(), ["cards/c1", "foods/f2", "recipes/r1"]);
  assert.equal(b.known["recipes/r1"].sig, "-");
  b.restore("2026-11-29T12:00:00Z", "recipes/r1"); b.restore("2026-11-29T12:00:10Z", "cards/c1"); b.sync("2026-11-29T12:01:00Z");
  assert.equal(b.s.meals.length, 2);
  // phone A still holds the old deleted notes and the bin entries
  assert.equal(a.known["recipes/r1"].sig, "-"); assert.equal(a.keys().has("recipes/r1"), true);
  const c = a.sync("2026-11-29T13:00:00Z");
  assert.equal(c.dels.length, 0, "no deleted note goes out again");
  assert.equal(a.s.meals.some((m: any) => m.id === "r1"), true); assert.equal(a.s.feedback.some((f: any) => f.id === "c1"), true);
  assert.deepEqual([...a.keys()], ["foods/f2"], "what was restored on the other phone left this bin; the food is still in it");
  assert.equal(rec(acc, "recipes", "r1").data.title, "R r1");
  b.sync("2026-11-29T14:00:00Z"); assert.equal(b.s.meals.length, 2); assert.equal(rec(acc, "recipes", "r1").deletedAt ?? null, null);
});
test("DT359 AC5: 31 days later the bin is empty, the account's note has no content, and the photos may go", () => {
  const acc = account(), a = full205(acc), b = phone205(acc, st([], [], [])); b.sync("2026-11-21T10:00:00Z");
  a.del("2026-11-29T10:00:00Z", "recipes", "r1"); a.sync("2026-11-29T10:01:00Z"); b.sync("2026-11-29T11:00:00Z");
  assert.equal(mayDropPhoto("meal:r1", a.s, a.known, a.keys()), false, "in the bin: its photo stays");
  assert.equal(mayDropPhoto("meal:r1", a.s, a.known, new Set()), true);
  assert.equal(binAlive("2026-11-29T10:00:00Z", "2026-12-29T09:59:00Z"), true); assert.equal(daysLeft("2026-11-29T10:00:00Z", "2026-11-29T18:00:00Z"), 30); assert.equal(daysLeft("2026-11-29T10:00:00Z", "2026-12-28T18:00:00Z"), 1);
  // the second phone opens first, 31 days later: it removes the content from the account
  b.open("2026-12-30T10:00:00Z"); assert.equal(b.bin.length, 0); b.sync("2026-12-30T10:01:00Z");
  const r = rec(acc, "recipes", "r1"); assert.equal(r.bin, undefined); assert.equal(r.purged, true); assert.equal(r.data, null); assert.ok(r.deletedAt);
  // the first phone has not opened since: its entry goes with the next exchange, and its photo may go
  a.sync("2026-12-30T12:00:00Z"); assert.equal(a.bin.length, 0); assert.equal(mayDropPhoto("meal:r1", a.s, a.known, a.keys()), true);
  // and a phone that reads a note with content past its 30 days removes it, with nobody's bin naming it
  const acc2 = account(), x = full205(acc2); x.del("2026-11-29T10:00:00Z", "foods", "f1"); x.sync("2026-11-29T10:01:00Z");
  const y = phone205(acc2, st([], [], [])); y.sync("2026-12-31T10:00:00Z"); assert.equal(y.bin.length, 0); assert.equal(rec(acc2, "foods", "f1").bin, undefined); assert.equal(rec(acc2, "foods", "f1").purged, true);
});
test("DT359 AC6, AC11: Delete for good and Empty the bin remove the content at once, on every phone; a delete not sent yet goes out without content", () => {
  const acc = account(), a = full205(acc), b = phone205(acc, st([], [], [])); b.sync("2026-11-21T10:00:00Z");
  a.del("2026-11-29T10:00:00Z", "recipes", "r1"); a.del("2026-11-29T10:00:10Z", "cards", "c1"); a.sync("2026-11-29T10:01:00Z"); b.sync("2026-11-29T11:00:00Z"); assert.equal(b.bin.length, 2);
  a.purgeNow("recipes/r1"); a.sync("2026-11-29T12:00:00Z");
  assert.equal(rec(acc, "recipes", "r1").bin, undefined); assert.equal(rec(acc, "recipes", "r1").purged, true); assert.equal(rec(acc, "cards", "c1").bin.id, "c1");
  b.sync("2026-11-29T13:00:00Z"); assert.deepEqual([...b.keys()], ["cards/c1"]); assert.equal(b.s.meals.some((m: any) => m.id === "r1"), false);
  // Empty the bin on the second phone
  for (const k of [...b.keys()]) b.purgeNow(k); b.sync("2026-11-29T14:00:00Z"); a.sync("2026-11-29T15:00:00Z");
  assert.equal(a.bin.length, 0); assert.equal(rec(acc, "cards", "c1").bin, undefined); assert.equal(a.s.feedback.some((f: any) => f.id === "c1"), false);
  // deleted and deleted for good before the exchange: one note, no content
  a.del("2026-11-29T16:00:00Z", "foods", "f1"); a.purgeNow("foods/f1"); const c = a.sync("2026-11-29T16:01:00Z");
  assert.equal(c.dels.length, 1); assert.equal(rec(acc, "foods", "f1").bin, undefined); assert.equal(rec(acc, "foods", "f1").purged, true);
  // a record that is on the phone is never purged, whatever the list says
  assert.equal(binDels([], [], [], "x").length, 0);
});
test("DT359 AC2, AC3, AC9: Restore puts each back where it was, with no account too; a restore before the exchange sends nothing", () => {
  const acc = account(), a = full205(acc);
  a.del("2026-11-29T10:00:00Z", "cards", "c2"); a.del("2026-11-29T10:00:05Z", "foods", "f2"); a.del("2026-11-29T10:00:09Z", "recipes", "r1");
  a.restore("2026-11-29T10:05:00Z", "cards/c2"); a.restore("2026-11-29T10:05:01Z", "foods/f2"); a.restore("2026-11-29T10:05:02Z", "recipes/r1");
  assert.equal(a.bin.length, 0); assert.equal(a.s.foods.length, 3); assert.equal(a.s.meals.length, 2); assert.equal(a.s.feedback.length, 2);
  const c = a.sync("2026-11-29T10:06:00Z"); assert.equal(c.dels.length, 0);
  assert.equal(rec(acc, "recipes", "r1").data.title, "R r1"); assert.equal(rec(acc, "cards", "c2").deletedAt ?? null, null);
  // the pure pieces, as a phone with no account uses them
  let bin: BinEntry[] = addBin([], "recipes", { id: "x1", title: "Lazy Burek", items: [1, 2, 3, 4], steps: ["a", "b", "c"], photos: ["data:image/png;base64,AA"] }, "2026-11-29T10:00:00Z", true);
  assert.equal(bin[0].data.photos.length, 1, "with no photo store the photos stay inside the entry");
  const s2: any = restoreIn(st([], [], []), bin[0]); assert.equal(s2.meals[0].title, "Lazy Burek"); assert.equal(s2.meals[0].photos.length, 1);
  assert.equal(restoreIn(s2, bin[0]), s2, "never twice");
  bin = addBin(bin, "recipes", { id: "x1", title: "Lazy Burek 2", items: [] }, "2026-11-30T10:00:00Z"); assert.equal(bin.length, 1); assert.equal(bin[0].data.title, "Lazy Burek 2");
  assert.equal(pruneBin(bin, "2026-12-29T10:00:00Z").list.length, 1); assert.deepEqual(pruneBin(bin, "2026-12-30T10:00:01Z").expired, ["recipes/x1"]);
});
test("DT359: a change on another phone after my delete, before my note went out: my delete stands and its content is in the bin", () => {
  const acc = account(), a = full205(acc), b = phone205(acc, st([], [], [])); b.sync("2026-11-21T10:00:00Z");
  a.del("2026-11-29T10:00:00Z", "recipes", "r2");
  b.s = { ...b.s, meals: b.s.meals.map((m: any) => (m.id === "r2" ? { ...m, title: "R r2 changed" } : m)) }; b.last = "2026-11-29T10:30:00Z"; b.sync("2026-11-29T10:31:00Z");
  a.sync("2026-11-29T11:00:00Z");
  assert.equal(a.s.meals.some((m: any) => m.id === "r2"), false); assert.equal(rec(acc, "recipes", "r2").bin.title, "R r2"); assert.equal(a.keys().has("recipes/r2"), true);
});

// DT346 release 2 (0.3.211, board Stories313, AC9): a recipe made in Recipe builder from a dish of My meals travels to the
// account with its line of origin, and a second phone gets it; the meals I ate go and come back as they were.
test("DT346 AC9: a recipe from My meals keeps fromMeal through the account; the meals I ate stay as they were", () => {
  const acc = account();
  const oats = { id: "x", title: "Skyr oats", items: [{ id: "i1", food: food("f1", "Oats"), grams: 60 }], portion: 60, savedAt: "10:00" };
  const cards = [1, 2, 3].map((n) => ({ id: `c${n}`, meal: structuredClone(oats), status: "eaten", createdAt: `2026-11-2${n}T07:40:00Z` }));
  const a = phone(acc, st([food("f1", "Oats")], [], cards)); a.sync("10:00");
  const before = JSON.stringify(a.s.feedback);
  const recipe = { ...structuredClone(oats), id: "r1", steps: ["Stir."], fromMeal: { key: "skyr oats|oats", title: "Skyr oats" } };
  a.edit("10:01", (s) => ({ ...s, meals: [recipe, ...s.meals] })); a.sync("10:01");
  const b = phone(acc, st([])); b.sync("10:02");
  assert.deepEqual(b.s.meals.find((m: any) => m.id === "r1")?.fromMeal, { key: "skyr oats|oats", title: "Skyr oats" }, "the other phone has the line of origin");
  assert.equal(b.s.feedback.length, 3, "the other phone has the three meals");
  assert.equal(JSON.stringify(a.s.feedback), before, "the meals I ate are as they were");
});
