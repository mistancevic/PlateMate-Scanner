// DT379 (0.4.14, board Stories332; product model 3.4, R11): one plate at a time, and no screen in its way
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { freshState, parseState, type Food, type Ingredient, type Meal, type PilotState } from "./pilot";
import { bringBack, canTogether, cutName, endNotes, isDishAsIs, keepPlate, nameOfFoods, sayParts, setAside, startNew, together } from "./onePlate";
import { closeCook, startCook, swapIn, swapOut } from "./cooking";
import { newPlateParts, syncDraft } from "./plateRecipe";
import { syncPlate } from "./autoSave";
import { stripPhotos } from "./cloud";
import { changes, merge, type Known, type Remote, type Up, type Del } from "./records";
import { looseIn, loosePhotosOf } from "./photos";

const seed = JSON.parse(readFileSync(new URL("../tests/flows/seed.json", import.meta.url), "utf8"));
const food = (re: RegExp): Food => ({ ...seed.foods.find((f: any) => re.test(f.name)), photo: "data:image/png;base64," + "F".repeat(3000) });
const it = (id: string, f: Food, grams: number, x: Partial<Ingredient> = {}): Ingredient => ({ id, food: f, grams, locked: false, ...x });
const chicken = food(/^Chicken breast/), rice = food(/^Rice/), eggs = food(/^Eggs/), oats = food(/^Oats/);
const soup: Meal = { id: "m-soup", title: "Lentil soup", items: [it("l1", eggs, 120), it("l2", oats, 60)], portion: 180, savedAt: "2026-10-20T10:00:00Z", steps: ["Simmer."] };
const AT = "2026-12-15T11:50:00.000Z", NOW = "2026-12-15T12:05:00.000Z";
let n = 0; const newId = () => `id-${++n}`;
const base = (x: Partial<PilotState> = {}): PilotState => ({ ...freshState(), foods: [chicken, rice, eggs, oats], meals: [structuredClone(soup)], title: "Chicken and rice", items: [it("c1", chicken, 150), it("c2", rice, 180)], plateAt: AT, ...x });
const go = (s: PilotState, x: Partial<Parameters<typeof startNew>[1]> = {}) => { const s1 = startNew(s, { did: "dish", dish: "Lentil soup", join: soup.items, now: NOW, newId, ...x }); return { ...s1, items: structuredClone(soup.items), title: "Lentil soup" }; };
const ok = (s: PilotState) => parseState(JSON.stringify(s));

// DT382 (0.4.17, product model 3.6): no Draft any more; the plate is in My recipes as a normal item
test("AC10: a new plate starts; mine is in My recipes, whole, and the store reads it", () => {
  const s = ok(go(base())), d = s.meals[0];
  assert.equal(d.title, "Chicken and rice"); assert.equal(d.draft, undefined); assert.equal(d.items.length, 2); assert.equal(d.portion, 330);
  assert.deepEqual(sayParts(s.oldPlate!), { before: "", name: "Chicken and rice", after: " was on your Plate. You put Lentil soup on the Plate, so this is a new plate. Chicken and rice is saved in My recipes. No meal and day were chosen for it, so it does not count in any day's kcal and protein." });
  assert.ok(canTogether(s.oldPlate));
});
test("AC10b: Put them together: my plate with its time and photo, the new dish next to it, the Draft copy gone", () => {
  const photo = { image: "data:image/jpeg;base64," + "A".repeat(3000), at: AT };
  const s = together(ok(go(base({ photo, pick: null }))));
  assert.deepEqual(s.items.map((i) => i.food.id), [chicken, rice, eggs, oats].map((f) => f.id)); assert.equal(s.title, "Chicken and rice"); assert.equal(s.plateAt, AT); assert.equal(s.photo?.image, photo.image);
  assert.deepEqual(s.meals.map((m) => m.id), ["m-soup"]); assert.equal(s.oldPlate, undefined);
});
test("AC10b: a copy I changed since stays, also when the plates are put together", () => {
  const s0 = go(base()); s0.meals = s0.meals.map((m) => (m.id === s0.oldPlate!.id ? { ...m, items: [...m.items, it("x", oats, 40)] } : m));
  assert.equal(together(s0).meals.length, 2);
});
test("no second copy: a plate that is my recipe as it stands, at any size, or its own draft", () => {
  const asDish = soup.items.map((i) => ({ ...i, grams: i.grams / 2, dish: { id: "m-soup", title: "Lentil soup", of: 2, n: 1, base: i.grams / 2 } }));
  const k = keepPlate(base({ items: asDish, title: "Lentil soup" }), NOW, newId);
  assert.equal(k.made, false); assert.equal(k.draft, false); assert.equal(k.state.meals.length, 1);
  const s = go(base({ items: asDish, title: "Lentil soup" }), { dish: "Pancakes" });
  assert.match(sayParts(s.oldPlate!).after, /Lentil soup is saved in My recipes\. No meal/);
  const changed = keepPlate(base({ items: [asDish[0], { ...asDish[1], grams: 90 }], title: "Lentil soup" }), NOW, newId);
  assert.equal(changed.made, true); assert.equal(changed.state.meals.length, 2); assert.equal(changed.state.meals[1].items[1].grams, 60);
  const drafted = syncDraft(base({ steps: ["Cook."] }), NOW, newId, "x"), k2 = keepPlate(drafted, NOW, newId);
  assert.equal(k2.made, false); assert.equal(k2.draft, false); assert.equal(k2.state.meals.length, 2);
});
// DT382 (0.4.17, R4): a recipe of mine in Edit recipe has every change in it already (src/autoSave.ts): a new plate keeps it
// as it is and makes no copy
test("nothing lost: a recipe of mine in Edit recipe is kept as it is, with no copy", () => {
  const s = base({ items: structuredClone(soup.items), title: "Lentil soup", steps: ["Simmer.", "Add lemon."], makes: { n: 2, unit: "portions" }, builder: { door: "edit", recipeId: "m-soup", base: "x" } });
  const k = keepPlate(s, NOW, newId);
  assert.equal(k.id, "m-soup"); assert.equal(k.made, false); assert.equal(k.state.meals.length, 1); ok(k.state);
});
test("a plate whose foods have no amount cannot be a recipe: it waits in Saved for later", () => {
  const k = keepPlate(base({ items: [it("z", chicken, 0)] }), NOW, newId);
  assert.equal(k.kept, false); assert.equal(k.state.later?.length, 1); assert.equal(k.state.meals.length, 1); ok(k.state);
});
test("a new recipe that takes the name of a Draft never writes over that Draft", () => {
  const s0 = go(base()), d = s0.meals[0];
  const s = syncDraft({ ...s0, items: [it("n1", oats, 50)], title: "Chicken and rice", builder: { door: "new" }, draftId: undefined, oldPlate: undefined }, NOW, newId, "Oats");
  assert.deepEqual(s.meals.find((m) => m.id === d.id), d); assert.equal(s.meals.length, 3);
});
test("a plate kept in My recipes, opened again, is followed, steps or not", () => {
  const s0 = go(base()), d = s0.meals[0];
  const s = syncPlate({ ...s0, items: [it("c1", chicken, 200)], title: d.title, builder: { door: "draft" }, draftId: d.id, oldPlate: undefined }, NOW, newId);
  assert.equal(s.meals.length, 2); assert.equal(s.meals.find((m) => m.id === d.id)!.items[0].grams, 200);
});
test("AC9: with nothing on the Plate nothing is said and nothing is saved; an empty Recipe builder gives way, one I wrote in stays", () => {
  const s = startNew(base({ items: [], title: "", builder: { door: "new" } }), { did: "dish", now: NOW, newId });
  assert.equal(s.oldPlate, undefined); assert.equal(s.meals.length, 1); assert.equal(s.builder, undefined);
  assert.deepEqual(startNew(base({ items: [], title: "", builder: { door: "new" }, steps: ["Rinse."] }), { did: "dish", now: NOW, newId }).steps, ["Rinse."]);
});
test("AC14: a plate in a meal: the last sentence says where it stays, and there is no Put them together", () => {
  const s = go(base({ recorded: { cardId: "x", date: "2026-12-15", slot: "Lunch", at: AT } as any }), { meal: { name: "Lunch", date: "2026-12-15", how: "planned" } });
  assert.equal(canTogether(s.oldPlate), false); assert.equal(s.recorded, undefined);
  assert.match(sayParts(s.oldPlate!, new Date("2026-12-15T13:00:00")).after, /is saved in My recipes\. It stays in Lunch today, planned, with its \d+ kcal and \d+ g protein\.$/);
});
test("AC15: the name", () => {
  const five = [chicken, rice, eggs, oats, oats].map((f, i) => it("m" + i, f, 100));
  assert.equal(nameOfFoods(five), "Chicken breast, Rice and 3 more"); assert.equal(nameOfFoods(five.slice(0, 2)), "Chicken breast & Rice");
  assert.equal(cutName("Sunday roast with potatoes, carrots and gravy"), "Sunday roast with potatoes…"); assert.equal(cutName("Lentil soup"), "Lentil soup"); assert.equal(cutName("A".repeat(40)).length, 31);
  const s = go(base({ items: five, title: "" })); assert.equal(s.meals[0].title, "Chicken breast, Rice and 3 more"); assert.equal(s.oldPlate!.say!.name, "Chicken breast, Rice and 3 more");
  const long = go(base({ title: "Sunday roast with potatoes, carrots and gravy" })); assert.equal(long.meals[0].title, "Sunday roast with potatoes, carrots and gravy"); assert.equal(long.oldPlate!.say!.name, "Sunday roast with potatoes…");
});
test("AC3, AC4: a food changed or a meal chosen ends the line for this plate, for good", () => {
  const old = base({ plateAt: "2020-01-01T10:00:00.000Z" }), moved = { ...old, items: [old.items[0]] };
  assert.equal(endNotes(old, moved).plateAsked, "2020-01-01T10:00:00.000Z");
  assert.equal(endNotes(old, { ...old, pick: "meal:lunch" }).plateAsked, "2020-01-01T10:00:00.000Z");
  assert.equal(endNotes(old, { ...old, preferences: "x" }).plateAsked, undefined);
});
test("AC10b: the message goes with my first change, not with the Plate's own settling", () => {
  const s = go(base()), eggsWhole = { ...s, items: s.items.map((i) => ({ ...i, grams: i.grams + 2 })) };
  assert.ok(endNotes(s, eggsWhole).oldPlate);
  const set = { ...s, oldPlate: { ...s.oldPlate!, settled: true as const } };
  assert.equal(endNotes(set, { ...set, items: eggsWhole.items }).oldPlate, undefined); assert.equal(endNotes(s, { ...s, items: [s.items[0]] }).oldPlate, undefined);
  assert.equal(endNotes(set, { ...set, pick: "meal:dinner" }).oldPlate, undefined);
  const gone = { ...s, items: [], title: "" }; assert.equal(newPlateParts(s, gone).oldPlate, undefined);
});
test("AC8: preparing: my plate is set aside whole and comes back whole, in every way the cook can end", () => {
  const mine = ok(base({ steps: ["Fry."], makes: { n: 2, unit: "portions" }, draftId: "d", builder: { door: "new" }, pick: "meal:lunch", plannedAt: { date: "2026-12-15", slotId: "lunch", was: null, had: 0 } as any }));
  const same = (s: PilotState) => { for (const k of ["items", "title", "plateAt", "steps", "makes", "draftId", "builder", "pick", "plannedAt"] as const) assert.deepEqual(s[k], mine[k], k); assert.deepEqual(s.meals, mine.meals); assert.equal(s.later, undefined); assert.equal(s.aside, undefined); };
  const a = ok(setAside(mine, { recipeId: null, back: "m-soup" }));
  assert.equal(a.items.length, 0); assert.equal(a.steps, undefined); same(bringBack(a));
  // tapped twice: the first plate is the one kept
  same(bringBack(setAside({ ...a, items: structuredClone(soup.items), title: "Lentil soup" }, { back: "m-soup" })));
  const c = ok(startCook({ ...a, items: structuredClone(soup.items), title: "Lentil soup" }, { title: "Lentil soup", recipeId: "m-soup" }));
  assert.equal(c.cook?.back, "m-soup"); assert.equal(c.title, "Lentil soup"); assert.equal(c.aside, undefined);
  // Close, the app closed and opened, Go on, and the end
  const out = swapOut(c); same(out); same(swapOut(ok(c))); same(closeCook(c)); same(swapOut(swapIn(ok(out)))); same(closeCook(swapIn(out)));
});
test("AC17: through the account and back: the plate kept for Put them together and the plate set aside, with no photo in the copy", () => {
  const photo = { image: "data:image/jpeg;base64," + "A".repeat(3000), at: AT };
  for (const s of [go(base({ photo })), setAside(base({ photo }), { back: "m-soup" }), startCook({ ...setAside(base({ photo }), {}), items: structuredClone(soup.items), title: "Lentil soup" }, { title: "Lentil soup" })]) {
    const up = JSON.parse(JSON.stringify(stripPhotos(s))); assert.ok(!/base64/.test(JSON.stringify(up)), "no photo rides as text");
    const back = looseIn(up as PilotState, loosePhotosOf(s)), b = s.oldPlate?.back ?? s.aside?.plate ?? s.cook!.free!, r = back.oldPlate?.back ?? back.aside?.plate ?? back.cook!.free!;
    assert.deepEqual(r.items!.map((i) => [i.food.id, i.grams]), b.items!.map((i) => [i.food.id, i.grams])); assert.equal(r.photo!.image, photo.image); assert.equal(r.plateAt, AT);
  }
});
test("the same dish at any size is that dish; another amount of one food is not", () => {
  assert.equal(isDishAsIs(soup.items.map((i) => ({ ...i, grams: i.grams * 3 })), soup.items), true); assert.equal(isDishAsIs([soup.items[0], { ...soup.items[1], grams: 90 }], soup.items), false); assert.equal(isDishAsIs([], []), false);
});

// ---- through an account in memory and a second phone ----
function account() {
  const db: Record<string, Map<string, any>> = { foods: new Map(), recipes: new Map(), cards: new Map() };
  return { write(ups: Up[], dels: Del[]) { for (const u of ups) db[u.kind].set(u.id, { id: u.id, data: structuredClone(u.data), at: u.at }); for (const d of dels) db[d.kind].set(d.id, { id: d.id, data: null, at: d.at, deletedAt: d.deletedAt ?? d.at, bin: d.bin ?? null }); },
    read(): Remote { return { foods: [...db.foods.values()], recipes: [...db.recipes.values()], cards: [...db.cards.values()] } as Remote; }, recipe: (id: string) => db.recipes.get(id) };
}
function phone(acc: ReturnType<typeof account>, s: any) {
  const p = { s, known: {} as Known, last: "" };
  return Object.assign(p, { sync(now: string) { const m = merge(p.s, acc.read(), p.known, p.last || now); p.s = m.state; p.known = m.known; const c = changes(p.s, p.known, now, true); acc.write(c.ups, c.dels); p.known = c.next; },
    edit(now: string, f: (s: PilotState) => PilotState) { p.s = f(p.s); p.last = now; } });
}
test("AC17: the plate kept in My recipes reaches the account and a second phone whole; put together, the copy goes there too, and nothing else", () => {
  const acc = account(), a = phone(acc, base()); a.sync("2026-12-15T12:00:00");
  a.edit("2026-12-15T12:05:00", (s) => go(s)); a.sync("2026-12-15T12:05:30");
  const b = phone(acc, { ...base(), items: [], meals: [] }); b.sync("2026-12-15T12:06:00");
  const id = a.s.oldPlate!.id, d = b.s.meals.find((m: Meal) => m.id === id)!;
  assert.equal(d.draft, undefined); assert.equal(d.title, "Chicken and rice"); assert.deepEqual(d.items.map((i: Ingredient) => [i.food.id, i.grams]), [[chicken.id, 150], [rice.id, 180]]);
  ok(b.s);
  a.edit("2026-12-15T12:07:00", together); a.sync("2026-12-15T12:07:30"); b.sync("2026-12-15T12:08:00");
  assert.deepEqual(a.s.meals.map((m: Meal) => m.id), ["m-soup"]); assert.deepEqual(b.s.meals.map((m: Meal) => m.id), ["m-soup"]); assert.equal(acc.recipe(id).data, null);
  // preparing writes nothing to My recipes on either phone
  a.edit("2026-12-15T12:09:00", (s) => setAside(s, { back: "m-soup" })); a.sync("2026-12-15T12:09:30"); b.sync("2026-12-15T12:10:00");
  assert.equal(b.s.meals.length, 1); assert.equal(bringBack(a.s).items.length, 4);
});
