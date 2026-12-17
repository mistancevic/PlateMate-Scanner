// DT382 (0.4.17, board Stories337; Coach Milan, Go 17 December 2026, 18:06; product model 3.6): the Plate saves by itself,
// New plate, and what is new or an edit. Plain state in, state out, and the stored data through an account in memory and a
// second phone, with the app closed and opened (parseState) after every write.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { freshState, parseState, asDish, type Food, type Ingredient, type Meal, type PilotState } from "./pilot";
import { changedToday, keepBoth, newPlate, nextName, openLeft, plateTag, savedAsIs, syncPlate, undoEdit, undoToBefore } from "./autoSave";
import { autoTitleOf, plateOfRecipe, withBase } from "./plateRecipe";
import { startNew } from "./onePlate";
import { changes, merge, type Known, type Remote, type Up, type Del } from "./records";

const seed = JSON.parse(readFileSync(new URL("../tests/flows/seed.json", import.meta.url), "utf8"));
const food = (re: RegExp): Food => seed.foods.find((f: any) => re.test(f.name));
const it = (id: string, f: Food, grams: number, x: Partial<Ingredient> = {}): Ingredient => ({ id, food: f, grams, locked: false, ...x });
const chicken = food(/^Chicken breast/), rice = food(/^Rice/), eggs = food(/^Eggs/), oats = food(/^Oats/);
const soup: Meal = { id: "m-soup", title: "Lentil soup", items: [it("l1", oats, 300), it("l2", rice, 200), it("l3", chicken, 15)], portion: 515, savedAt: "2026-10-20T10:00:00Z", steps: ["Simmer."], makes: { n: 2, unit: "portions" } };
const NOW = "2026-12-17T18:30:00.000Z";
let n = 0; const newId = () => `id-${++n}`;
const empty = (x: Partial<PilotState> = {}): PilotState => ({ ...freshState(), foods: [chicken, rice, eggs, oats], meals: [structuredClone(soup)], items: [], title: "", ...x });
// the app closed and opened: what the store keeps, read again
const reopen = (s: PilotState) => parseState(JSON.stringify(s));
// Edit recipe on Lentil soup, as the Plate opens it and settles its base
const editing = (s: PilotState = empty()) => withBase(plateOfRecipe(s, s.meals.find((m) => m.id === "m-soup")!, { door: "edit", recipeId: "m-soup" }, newId), autoTitleOf(soup.items));
const sync = (s: PilotState) => syncPlate(s, NOW, newId);
const mealOf = (s: PilotState, id: string) => s.meals.find((m) => m.id === id)!;

test("AC1: the first food puts the plate in My recipes at once; it follows the plate, one item, no Draft", () => {
  let s = sync({ ...empty(), items: [it("c1", chicken, 150)] });
  assert.equal(s.meals.length, 2); const id = s.draftId!; assert.ok(id);
  assert.equal(mealOf(s, id).title, "Chicken breast"); assert.equal(mealOf(s, id).draft, undefined);
  s = sync(reopen({ ...s, items: [...s.items, it("r1", rice, 180)] }));
  assert.equal(s.meals.length, 2, "the same item, not a second one"); assert.equal(mealOf(s, id).items.length, 2);
  assert.equal(mealOf(s, id).title, "Chicken breast & Rice");
  assert.equal(sync(s), s, "nothing changed, nothing written");
  assert.equal(reopen(s).meals.find((m) => m.id === id)?.items.length, 2, "after the app was closed");
});

test("AC2, AC3, AC4: New plate empties the Plate; the plate I left stays in My recipes, one row opens it again", () => {
  const s0 = sync({ ...empty(), items: [it("c1", chicken, 150), it("r1", rice, 180)] }), id = s0.draftId!;
  const r = newPlate(s0, NOW, newId);
  assert.equal(r.state.items.length, 0); assert.equal(r.state.draftId, undefined); assert.equal(r.state.oldPlate, undefined, "no message");
  assert.equal(r.left?.id, id); assert.equal(r.left?.title, "Chicken breast & Rice");
  const kept = mealOf(reopen(r.state), id);
  assert.deepEqual(kept.items.map((i) => [i.food.id, i.grams]), [[chicken.id, 150], [rice.id, 180]], "nothing lost");
  assert.equal(r.state.feedback.length, s0.feedback.length, "it counts in no day");
  const back = openLeft(r.state, r.left!);
  assert.equal(back.items.length, 2); assert.equal(back.draftId, id, "a tap on the row: the same plate, followed again");
  assert.equal(newPlate(empty(), NOW, newId).left, null, "an empty Plate leaves no row");
});

test("AC5: the tag says My recipe while I edit one of mine, New for everything else", () => {
  assert.equal(plateTag(empty()), "new");
  assert.equal(plateTag(sync({ ...empty(), items: [it("c1", chicken, 150)] })), "new");
  assert.equal(plateTag(editing()), "mine");
});

test("AC6: in Edit recipe a name or a step goes into the recipe at once; Undo brings back the one before", () => {
  const s0 = editing();
  const s = sync({ ...s0, title: "Red lentil soup", steps: ["Simmer.", "Add lemon."] });
  const m = mealOf(s, "m-soup");
  assert.equal(m.title, "Red lentil soup"); assert.deepEqual(m.steps, ["Simmer.", "Add lemon."]); assert.equal(s.meals.length, 1, "no copy");
  assert.equal(s.editLine?.kind, "edit"); assert.equal(plateTag(s), "mine");
  assert.ok(changedToday(m, new Date(NOW)), "Changed today on its page");
  const u = undoEdit(reopen(s));
  assert.equal(mealOf(u, "m-soup").title, "Lentil soup"); assert.deepEqual(mealOf(u, "m-soup").steps, ["Simmer."]); assert.equal(u.editLine, undefined);
  const later = undoToBefore(reopen(s).meals, "m-soup");
  assert.equal(later[0].title, "Lentil soup"); assert.equal(later[0].before, undefined, "Changed today, later: the version before is back");
});

test("AC7: an amount goes into the recipe, and the line says what changed, with Keep both; nothing more, it stays a correction", () => {
  const s0 = editing();
  const s = sync({ ...s0, items: s0.items.map((i) => (i.food.id === oats.id ? { ...i, grams: 280 } : i)) });
  assert.equal(mealOf(s, "m-soup").items.find((i) => i.food.id === oats.id)?.grams, 280);
  assert.equal(s.editLine?.kind, "amount"); assert.deepEqual(s.editLine?.changes, [{ food: "Oats", from: 300, to: 280 }]);
  assert.equal(s.meals.length, 1);
  const closed = sync({ ...s, editLine: undefined });
  assert.equal(closed, sync(closed), "with the line closed nothing more is written"); assert.equal(mealOf(closed, "m-soup").items[0].grams, 280);
});

test("AC8: Keep both: the recipe I opened stays as it was, the changed one is Lentil soup, 2, with the tag New", () => {
  const s0 = editing();
  const s1 = sync({ ...s0, items: s0.items.map((i) => (i.food.id === oats.id ? { ...i, grams: 280 } : i)) });
  const s = reopen(keepBoth(s1, NOW, newId));
  assert.deepEqual(mealOf(s, "m-soup").items.map((i) => i.grams), [300, 200, 15]); assert.equal(mealOf(s, "m-soup").before, undefined);
  const two = s.meals.find((m) => m.title === "Lentil soup, 2")!;
  assert.ok(two); assert.equal(two.items[0].grams, 280); assert.deepEqual(two.basedOn, { id: "m-soup", title: "Lentil soup" });
  assert.equal(s.title, "Lentil soup, 2"); assert.equal(plateTag(s), "new"); assert.equal(s.editLine?.kind, "kept");
  const more = sync({ ...s, items: s.items.map((i) => (i.food.id === rice.id ? { ...i, grams: 150 } : i)) });
  assert.equal(mealOf(more, two.id).items[1].grams, 150, "the plate goes on in Lentil soup, 2"); assert.deepEqual(mealOf(more, "m-soup").items.map((i) => i.grams), [300, 200, 15]);
  const u = undoEdit(more);
  assert.equal(u.meals.some((m) => m.id === two.id), false, "Undo: Lentil soup, 2 is gone"); assert.equal(plateTag(u), "mine");
});

test("AC9: a food removed or swapped makes Lentil soup, 2 at once; Lentil soup stays as it was; one Undo brings both back", () => {
  const s0 = editing();
  const amount = sync({ ...s0, items: s0.items.map((i) => (i.food.id === oats.id ? { ...i, grams: 280 } : i)) });
  const s = reopen(sync({ ...amount, items: amount.items.filter((i) => i.food.id !== chicken.id) }));
  assert.deepEqual(mealOf(s, "m-soup").items.map((i) => [i.food.id, i.grams]), soup.items.map((i) => [i.food.id, i.grams]), "as it was when I opened it");
  const two = s.meals.find((m) => m.title === "Lentil soup, 2")!;
  assert.deepEqual(two.items.map((i) => i.food.id), [oats.id, rice.id]); assert.equal(s.title, "Lentil soup, 2"); assert.equal(plateTag(s), "new");
  assert.equal(s.editLine?.kind, "food");
  const swapped = sync({ ...editing(empty()), items: editing().items.map((i) => (i.food.id === chicken.id ? { ...i, food: eggs } : i)) });
  assert.ok(swapped.meals.some((m) => m.title === "Lentil soup, 2"), "a swap too");
  const u = undoEdit(s);
  assert.equal(u.meals.length, 1); assert.deepEqual(u.items.map((i) => i.food.id), soup.items.map((i) => i.food.id)); assert.equal(u.title, "Lentil soup");
  assert.equal(nextName("Lentil soup", ["Lentil soup", "Lentil soup, 2"]), "Lentil soup, 3"); assert.equal(nextName("Lentil soup, 2", ["Lentil soup, 2"]), "Lentil soup, 3");
});

test("AC10: a recipe as a start: changed nothing, no copy; a food or an amount changed, a new one saved by itself", () => {
  const two = { ...structuredClone(soup), id: "m-two", makes: { n: 2, unit: "portions" } } as Meal;
  const on = { ...empty({ meals: [two] }), title: two.title, items: asDish(two) };
  assert.ok(savedAsIs(on)); assert.equal(sync(on), on, "no copy");
  const s = sync({ ...on, items: on.items.map((i, k) => (k === 0 ? { ...i, grams: i.grams + 20 } : i)) });
  assert.equal(s.meals.length, 2); assert.equal(s.title, "Lentil soup, 2"); assert.equal(mealOf(s, s.draftId!).items.some((i) => i.dish), false);
  assert.deepEqual(mealOf(s, "m-two"), two, "the recipe stays");
});

test("an edit opened from elsewhere starts with no message about the plate I had; the plate I had is in My recipes", () => {
  const s0 = sync({ ...empty(), items: [it("c1", chicken, 150)] });
  const s = startNew(s0, { did: "edit", dish: "Lentil soup", now: NOW, newId });
  assert.equal(s.oldPlate, undefined); assert.equal(s.meals.length, 2);
});

// ---- AC12: through an account in memory and a second phone, with the app closed and opened after each write ----
function account() {
  const db: Record<string, Map<string, any>> = { foods: new Map(), recipes: new Map(), cards: new Map() };
  return { write(ups: Up[], dels: Del[]) { for (const u of ups) db[u.kind].set(u.id, { id: u.id, data: structuredClone(u.data), at: u.at }); for (const d of dels) db[d.kind].set(d.id, { id: d.id, data: null, at: d.at, deletedAt: d.deletedAt ?? d.at, bin: d.bin ?? null }); },
    read(): Remote { return { foods: [...db.foods.values()], recipes: [...db.recipes.values()], cards: [...db.cards.values()] } as Remote; } };
}
function phone(acc: ReturnType<typeof account>, s: any) {
  const p = { s, known: {} as Known, last: "" };
  return Object.assign(p, { sync(now: string) { const m = merge(p.s, acc.read(), p.known, p.last || now); p.s = reopen(m.state); p.known = m.known; const c = changes(p.s, p.known, now, true); acc.write(c.ups, c.dels); p.known = c.next; },
    edit(now: string, f: (s: PilotState) => PilotState) { p.s = reopen(f(p.s)); p.last = now; } });
}
test("AC12: a plate saved by itself and Lentil soup, 2 after Keep both reach the account and a second phone; Lentil soup is as it was", () => {
  const acc = account(), a = phone(acc, empty()); a.sync("2026-12-17T18:00:00");
  a.edit("2026-12-17T18:01:00", (s) => sync({ ...s, items: [it("c1", chicken, 150), it("r1", rice, 180)] })); a.sync("2026-12-17T18:01:30");
  const plateId = a.s.draftId;
  a.edit("2026-12-17T18:02:00", (s) => newPlate(s, NOW, newId).state); a.sync("2026-12-17T18:02:30");
  a.edit("2026-12-17T18:03:00", (s) => editing(s));
  a.edit("2026-12-17T18:04:00", (s) => sync({ ...s, items: s.items.map((i) => (i.food.id === oats.id ? { ...i, grams: 280 } : i)) })); a.sync("2026-12-17T18:04:30");
  a.edit("2026-12-17T18:05:00", (s) => keepBoth(s, NOW, newId)); a.sync("2026-12-17T18:05:30");
  const b = phone(acc, { ...empty(), meals: [] }); b.sync("2026-12-17T18:06:00");
  const titles = b.s.meals.map((m: Meal) => m.title).sort();
  assert.deepEqual(titles, ["Chicken breast & Rice", "Lentil soup", "Lentil soup, 2"]);
  assert.ok(b.s.meals.some((m: Meal) => m.id === plateId));
  assert.deepEqual(b.s.meals.find((m: Meal) => m.id === "m-soup").items.map((i: Ingredient) => i.grams), [300, 200, 15]);
  assert.equal(b.s.meals.find((m: Meal) => m.title === "Lentil soup, 2").items[0].grams, 280);
});
