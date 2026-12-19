// DT383 (0.4.17, board DT383, row 17, AC8 and AC6): what a person added to an eaten meal is never lost when its slot is cleared
import { test } from "node:test";
import assert from "node:assert/strict";
import { hasAdded, waitingOf, withAdded, apart } from "./keptMeal";
import { addBin, restoreIn, type BinEntry } from "./bin";

const items = [{ id: "r1", food: { id: "f1", name: "Skyr", calories: 60, protein: 11 }, grams: 200 }, { id: "r2", food: { id: "f2", name: "Oats", calories: 370, protein: 13 }, grams: 40 }] as any[];
const bare = { id: "c1", meal: { id: "m1", title: "Skyr & Oats", items, portion: 240 }, status: "eaten", taste: "", notes: "", createdAt: "2026-11-15T12:45:00.000Z", slot: { date: "2026-11-15", slotId: "lunch", name: "Lunch", time: "13:45" }, dayType: "rest", moment: "regular", course: "dessert" } as any;

test("a meal as the slot's tap logs it has nothing added", () => {
  assert.equal(hasAdded(bare), false);
  assert.equal(hasAdded(undefined), false);
  assert.equal(hasAdded({ ...bare, notes: "  ", photos: [], photo: "" }), false);
});
test("every thing a person can add counts, and a field of a later release too", () => {
  for (const add of [{ notes: "With cinnamon" }, { taste: "DaaM good" }, { photo: "data:image/jpeg;base64,x" }, { photos: ["p"] }, { photoSigs: ["s"] }, { carry: { how: "light", at: "x" } }, { shared: { reason: "look", at: "x" } }, { prep: { went: "as" } }, { ate: "all" }, { recipeId: "m9" }, { left: 2 }, { somethingNew: "x" }])
    assert.equal(hasAdded({ ...bare, ...add } as any), true, JSON.stringify(add));
});
test("cleared, the meal waits in the bin, and the plate finds it again by its rows", () => {
  const card = { ...bare, notes: "With cinnamon", taste: "DaaM good" };
  const bin = addBin([], "cards", card, "2026-11-15T15:00:00.000Z");
  assert.equal(waitingOf(bin, items, [])?.notes, "With cinnamon");
  assert.equal(waitingOf(bin, [{ ...items[0], grams: 150 }], [])?.id, "c1", "an amount changed, a food gone: still this plate");
  assert.equal(waitingOf(bin, [{ ...items[0], id: "other" }], []), null, "another plate with the same food does not take it");
  assert.equal(waitingOf(bin, items, [card]), null, "restored already: it is not taken twice");
  assert.equal(waitingOf(addBin([], "cards", bare, "2026-11-15T15:00:00.000Z"), items, []), null);
  const later = addBin(bin, "cards", { ...card, id: "c2", notes: "Newer" }, "2026-11-15T16:00:00.000Z");
  assert.equal(waitingOf(later, items, [])?.notes, "Newer");
});
test("a recipe or a food in the bin is never taken for the meal", () => {
  const bin: BinEntry[] = [{ k: "recipes/m1", at: "2026-11-15T15:00:00.000Z", data: { ...bare, notes: "x" } }];
  assert.equal(waitingOf(bin, items, []), null);
});
test("eaten in a slot again: its id and all that was added stay, the slot, the time and the foods are the new ones", () => {
  const kept = { ...bare, notes: "With cinnamon", taste: "DaaM good", photo: "p", photoSigs: ["s"], carry: { how: "light", at: "x" } };
  const fresh = { id: "new", meal: { ...bare.meal, items: [items[0]] }, status: "eaten", taste: "", notes: "", createdAt: "2026-11-15T06:30:00.000Z", slot: { date: "2026-11-15", slotId: "breakfast", name: "Breakfast", time: "07:30" }, moment: "travel" } as any;
  const out = withAdded(kept, fresh) as any;
  assert.deepEqual([out.id, out.notes, out.taste, out.photo, out.photoSigs, out.carry], ["c1", "With cinnamon", "DaaM good", "p", ["s"], kept.carry]);
  assert.deepEqual([out.slot.slotId, out.createdAt, out.meal.items.length, out.moment], ["breakfast", fresh.createdAt, 1, "travel"]);
  assert.equal("dayType" in out, false); assert.equal("course" in out, false);
  const snack = { ...fresh }; delete snack.slot;
  assert.equal("slot" in withAdded(kept, snack), false, "a snack has no slot, and the old one does not stay");
  assert.equal(withAdded(null, fresh), fresh, "nothing kept: the write of 0.4.16");
});
test("Delete on the meal's page stays a delete: the plate does not bring that meal back, Restore does", () => {
  const card = { ...bare, notes: "With cinnamon" };
  const bin = addBin([], "cards", apart(card), "2026-11-15T15:00:00.000Z");
  assert.equal(waitingOf(bin, items, []), null);
  const back = restoreIn({ feedback: [] as any[] }, bin[0]).feedback[0];
  assert.deepEqual([back.id, back.notes, back.slot.slotId, back.meal.items.map((i: any) => [i.food.name, i.grams])], ["c1", "With cinnamon", "lunch", [["Skyr", 200], ["Oats", 40]]]);
});
