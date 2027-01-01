// B191 (0.4.43, board Stories362): my photo belongs to my meal, from the Plate to the recipe.
import { test } from "node:test";
import assert from "node:assert/strict";
import { startNew, undoNew } from "./onePlate";
import { newPlateParts } from "./plateRecipe";
import { openRbFromPlate, doneRbState } from "./recipeBuilder";
import { placeSlot, syncSlot } from "./slotPlate";
import { recipePhotosOf } from "./photos";
import type { PlannedMeal } from "./planned";
import type { PilotState } from "./pilot";
const P = "data:image/jpeg;base64,AAAA", Q = "data:image/jpeg;base64,BBBB", NOW = "2027-01-01T10:00:00.000Z", D = "2027-01-02"; let n = 0; const newId = () => `n${++n}`;
const f = (id: string) => ({ id, name: id, brand: "", basis: "100g", source: "manual", calories: 100, protein: 10, fats: 1, carbs: 5, fiber: 1 }) as any, it = (id: string, g: number) => ({ id: `i-${id}`, food: f(id), grams: g, locked: false }) as any;
const soup = () => [it("lentils", 175), it("carrots", 225)], base = (x: Partial<PilotState> = {}): PilotState => ({ items: soup(), title: "Lentil soup", portion: null, meals: [], feedback: [], foods: [], goals: {}, ...x }) as any;
const held = (): PlannedMeal => ({ title: "Lentil soup", kcal: 400, protein: 40, source: "plate", items: soup(), portion: 400 }), at = { date: D, slotId: "lunch", was: null, had: 0 }, inMeal = { name: "Lunch", date: D, how: "planned" as const };
const meal = (x: any = {}) => ({ id: "m1", title: "Lentil soup", items: soup(), portion: 400, savedAt: NOW, steps: [], ...x }), pics = (s: PilotState) => s.meals.map((m) => [m.id, recipePhotosOf(m).length]);
const photo = (x: any = {}) => ({ image: P, at: NOW, who: undefined, ...x }) as any;

test("B191 AC2 to AC4: planned with my photo, left, opened again: the photo is there, the recipe has it, one item", () => {
  const left = startNew(base({ platePhoto: P, plannedAt: at }), { did: "new", meal: inMeal, now: NOW, newId }); assert.equal(left.meals.length, 1); assert.equal(left.platePhoto, undefined);
  const on = placeSlot(left, { date: D, slotId: "lunch" }, held(), 0, newId); assert.equal(on.platePhoto, P);
  const done = doneRbState(openRbFromPlate(on, { now: NOW, newId, name: "Lentil soup" }), NOW, newId); assert.equal(done.meals.length, 1); assert.deepEqual(recipePhotosOf(done.meals[0]), [P]); assert.equal(done.platePhoto, P); assert.ok(done.plannedAt, "my plate stays in its slot");
  const again = startNew(done, { did: "new", meal: inMeal, now: NOW, newId }); assert.equal(again.meals.length, 1); assert.deepEqual(recipePhotosOf(again.meals[0]), [P]);
  assert.equal(syncSlot(on, { [D]: { lunch: { ...held(), items: [it("lentils", 200), it("carrots", 225)] } } }, newId).platePhoto, P, "the plan changed under the plate: the photo stays");
});
test("B191 AC2: an item with these foods and no photo gets it; one whose photos are on the other phone is not written over", () => {
  const s = startNew(base({ platePhoto: P, plannedAt: at, meals: [meal()] }), { did: "new", meal: inMeal, now: NOW, newId }); assert.deepEqual(pics(s), [["m1", 1]]);
  const l = startNew(base({ platePhoto: P, plannedAt: at, meals: [meal({ photoSigs: ["9:x"] })] }), { did: "new", meal: inMeal, now: NOW, newId }); assert.equal(l.meals.length, 2); assert.equal((l.meals.find((m) => m.id === "m1") as any).photo, undefined);
});
test("B191 AC5: a photo that joined my plate goes with it, and Undo brings it back; a plate I only looked at does not", () => {
  const s = startNew(base({ photo: photo({ joined: true }) }), { did: "new", now: NOW, newId }); assert.deepEqual(recipePhotosOf(s.meals[0]), [P]); const u = undoNew(s); assert.equal(u.photo?.image, P); assert.equal(u.meals.length, 0);
  assert.equal(recipePhotosOf(startNew(base({ photo: photo({ who: "idea" }) }), { did: "new", now: NOW, newId }).meals[0]).length, 0);
});
test("B191 AC6: a recipe of mine with no photo gets the one I add; one that has photos keeps its cover; one made from this plate is left alone", () => {
  const go = (m: any, s: any = {}) => startNew(base({ platePhoto: P, meals: [meal(m)], ...s }), { did: "new", now: NOW, newId }).meals;
  assert.deepEqual(recipePhotosOf(go({ steps: ["Cook."] })[0]), [P]); assert.deepEqual(recipePhotosOf(go({ steps: ["Cook."], photo: Q, photos: [] })[0]), [Q, P]);
  const made = go({ steps: ["Cook."], fromPlate: "lentils:175|carrots:225" }); assert.equal(made.length, 1); assert.equal(recipePhotosOf(made[0]).length, 0, "I took the photo out of the recipe: it does not come back");
  assert.equal(recipePhotosOf(go({ steps: ["Cook."], fromPlate: "lentils:175|carrots:225" }, { plateAt: "2027-01-02T10:00:00.000Z" })[0]).length, 1, "the same dish on a later plate: its photo goes in");
  const own = go({ photo: Q, photos: [] }, { ofMeal: { id: "m1" }, platePhoto: undefined, photo: photo() }); assert.deepEqual(recipePhotosOf(own[0]), [Q, P]);
});
test("B191 AC7, AC8: the name or the last food goes, the photo stays; a plate that is new lets it go", () => {
  const bare = base({ items: [], title: "Soop", platePhoto: P }); assert.equal(newPlateParts(bare, { ...bare, title: "" }).platePhoto, P);
  const one = base({ items: [it("lentils", 175)], title: "", platePhoto: P }), out = { ...one, items: [] }; assert.equal(newPlateParts(one, out, true).platePhoto, P); assert.equal(newPlateParts(one, out).platePhoto, undefined);
});
test("B191 AC9: with no photo on the plate nothing in my recipes changes", () => {
  const m = meal({ steps: ["Cook."], photo: Q, photos: [] }), s = startNew(base({ meals: [m] }), { did: "new", now: NOW, newId }); assert.equal(s.meals[0], m); assert.equal(s.meals.length, 1);
});
