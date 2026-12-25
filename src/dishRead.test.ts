import test from "node:test";
import assert from "node:assert/strict";
import type { Food, Ingredient, Meal } from "./pilot";
import { addMissing, missingIn, namedInWords, numberIn, picsFollow, recipeWith, stepBack, stepNeeds, stepWords } from "./dishRead";
import { REFERENCE, findReference, referenceFood } from "./reference";
import { chefCount } from "./recipeBuilder";
import { foodNames } from "./stepsState";
import { fromDraft, waterOut } from "./steps";

let k = 0; const id = () => `n${++k}`;
const it = (name: string, grams: number, x: Partial<Food> = {}): Ingredient => ({ id: id(), food: { id: id(), name, brand: "", basis: "100g", source: "", notes: "", reviewedAt: "", readyToEat: false, calories: 100, protein: 5, fats: 1, carbs: 10, fiber: 1, ...x } as Food, grams, locked: false });
const ref = (rid: string, grams: number) => ({ id: id(), food: referenceFood(REFERENCE.find((r) => r.id === rid)!, null, id), grams, locked: false }) as Ingredient;
const SOUP = [it("Lentils, dry", 300, { calories: 350 }), it("Carrots", 200), it("Tomatoes", 400), it("Olive oil", 15)];
const STEPS = ["Rinse the lentils. Cut the carrots.", "Warm the oil, add the carrots, 5 minutes.", "Add the lentils, the tomatoes and 1 litre of water. Simmer 25 minutes.", "Salt, pepper, serve."];
const said = (l: ReturnType<typeof missingIn>) => l.map((m) => `${m.key} ${m.grams}${m.guess ? "?" : ""}`).join(", ");
const water = (step: string, items = SOUP) => said(missingIn([step], items, [], 3));

test("DT391 AC1: the soup's steps use water, salt and pepper that Foods does not have", () => {
  assert.equal(said(missingIn(STEPS, SOUP, [], 3)), "water 1000, salt 5?, pepper 1?");
  assert.equal(said(missingIn(["Linsen waschen, Karotten schneiden.", "Das Öl erhitzen, die Karotten 5 Minuten darin braten.", "Linsen, Tomaten und 1 Liter Wasser dazugeben. 25 Minuten köcheln.", "Mit Salz und Pfeffer würzen."], SOUP, [], 3)), "water 1000, salt 5?, pepper 1?");
  assert.equal(said(missingIn(["Operi sočivo. Iseckaj šargarepu.", "Zagrej ulje, dodaj šargarepu, 5 minuta.", "Dodaj sočivo, paradajz i 1 litar vode. Kuvaj 25 minuta.", "So, biber, serviraj."], SOUP, [], 3)), "water 1000, salt 5?, pepper 1?");
});
test("DT391 AC2: the amounts the steps give", () => {
  for (const [s, n] of [["Add 500 ml water.", 500], ["Pour in 1.5 l of hot water and stir.", 1500], ["Add 1/2 litre of water.", 500], ["Add ½ l water.", 500], ["Add 2 cups of water.", 500], ["Add a litre of water.", 1000], ["Water (250 ml), stir.", 250], ["1.000 ml Wasser dazugeben und die Linsen kochen.", 1000], ["Einen halben Liter Wasser und die Linsen dazugeben.", 500], ["Dodaj pola litra vode i kuvaj.", 500], ["Dodaj 2 dl tople vode i mešaj.", 200], ["Dodaj čašu vode.", 0], ["Add 3 tbsp water.", 45]] as [string, number][])
    if (n) assert.equal(water(s), `water ${n}`, s);
  assert.equal(said(missingIn(["Add 500 ml of water.", "Add another 200 ml of water and 1 tsp salt."], SOUP, [], 3)), "water 700, salt 6");
  assert.equal(numberIn("1 1/2"), 1.5);
  assert.equal(water("Cover with water and simmer."), "water 750?", "dry lentils take two and a half times their weight");
  assert.equal(water("Add a splash of water.", [it("Onion", 100)]), "water 50?");
});
test("DT391 AC1: water that is not in the dish is not missing", () => {
  for (const s of ["Rinse the lentils under cold water.", "Soak the beans in 2 litres of water overnight.", "Boil the pasta in 2 litres of salted water, then drain.", "Melt the chocolate over a water bath.", "Add the coconut water.", "Soften the cabbage leaves in hot water.", "Die Kartoffeln in Salzwasser kochen.", "Kartoffeln in kochendem Wasser garen.", "Kuvaj krompir u slanoj vodi.", "Slice the watermelon.", "Die Nudeln in Wasser kochen und abgießen.", "Skuvaj testeninu u vodi i ocedi.", "Isperi pirinač pod hladnom vodom."]) assert.equal(water(s), "", s);
  assert.equal(said(missingIn(["Boil the potatoes in water.", "Drain and mash."], SOUP, [], 2)), "", "poured off in the next step");
  assert.equal(water("Rinse the lentils and cover them with 1 litre of water."), "water 1000");
});
test("DT391 AC3: salt and pepper alone, or under For cooking, say nothing", () => {
  assert.equal(said(missingIn(["Fry the carrots.", "Salt, pepper, serve."], SOUP, [], 3)), "");
  assert.equal(said(missingIn(STEPS, SOUP, ["Salt", "Black pepper"], 3)), "water 1000");
  assert.equal(said(missingIn(STEPS, SOUP, ["Water"], 3)), "");
  assert.equal(said(missingIn(STEPS, [...SOUP, ref("water", 900)], [], 3)), "", "water is in Foods: no line");
  assert.equal(said(missingIn(["Add 1 litre of water, salt and the red pepper."], SOUP, [], 3)), "water 1000, salt 5?", "a red pepper is no black pepper");
  assert.equal(said(missingIn(["", ""], SOUP)), ""); assert.equal(said(missingIn(STEPS, [])), "");
});
test("DT391 AC2: they are in Foods; the foods of the library are used, the count and the steps' foods stay", () => {
  const miss = missingIn(STEPS, SOUP, [], 3), own = { ...it("Salt", 0).food, calories: 0 }, a = addMissing(SOUP, [own], miss, id);
  assert.deepEqual(a.items.slice(4).map((i) => `${i.food.name} ${i.grams}`), ["Water 1000", "Salt 5", "Black pepper 1"]);
  assert.equal(a.items[5].food.id, own.id); assert.equal(a.foods.length, 3); assert.equal(a.ids.length, 3);
  assert.equal(a.items.reduce((n, i) => n + i.grams, 0), 1921);
  assert.equal(chefCount(a.items), chefCount(SOUP)); assert.deepEqual(foodNames(a.items), foodNames(SOUP));
  assert.equal(recipeWith({ makes: { n: 3, unit: "portions" } } as Meal, a.items).portion, 640);
  assert.equal(said(missingIn(STEPS, a.items, [], 3)), "");
  assert.equal(findReference("water")[0].id, "water"); assert.equal(findReference("salt")[0].id, "salt");
  assert.ok(a.items.slice(4).every((i) => namedInWords(STEPS, i)));
});
test("DT391 AC4: the step that needs a food I took out, in the language of the steps", () => {
  const oil = SOUP[3], left = SOUP.slice(0, 3);
  assert.equal(stepNeeds(STEPS, [oil], left)?.n, 1);
  assert.equal(stepNeeds(["Karotten schneiden.", "Das Öl erhitzen und die Karotten braten."], [oil], left)?.n, 1);
  assert.equal(stepNeeds(["Iseckaj šargarepu.", "Prži šargarepu na ulju 5 minuta."], [oil], left)?.n, 1);
  assert.equal(stepNeeds([`Warm the [[i:${oil.id}|olive oil]].`], [oil], left)?.n, 0);
  assert.equal(stepNeeds(STEPS, [oil], [...left, it("Sunflower oil", 10)]), null, "the oil of the step may be the one that is left");
  assert.equal(stepNeeds(["Boil the pasta.", "Serve."], [oil], left), null);
  assert.equal(stepNeeds(["Bake on a baking tray."], [it("Baking powder", 5)], left), null);
  assert.equal(stepNeeds(["Slice the eggplant."], [it("Eggs", 100)], left), null);
  assert.equal(stepNeeds(["Fry the chicken until golden."], [it("Chicken breast, raw", 300)], left)?.n, 0);
  assert.equal(stepNeeds(["Dodaj belog luka."], [ref("garlic", 5)], [ref("onion", 100)])?.n, 0);
  assert.equal(stepNeeds(["Dodaj crni luk."], [ref("garlic", 5)], [ref("onion", 100)]), null);
  assert.equal(stepNeeds(["Skuvaj pirinač.", "Dodaj pirinča."], [ref("rice-white-raw", 100)], left)?.n, 0);
  assert.equal(stepNeeds(["Add the tomatoes."], [it("Tomato, raw", 100)], [])?.n, 0);
});
test("DT391 AC5, AC7: one step changes, its photo with it; Undo takes back only that", () => {
  const to = "Cook the carrots in a little of the water, 5 minutes.", now = STEPS.map((s, n) => (n === 1 ? to : s));
  assert.equal(stepNeeds(now, [SOUP[3]], SOUP.slice(0, 3)), null);
  assert.deepEqual(stepBack(now, 1, STEPS[1], to), STEPS);
  assert.deepEqual(stepBack([now[0], now[1], "Mine.", now[3]], 1, STEPS[1], to), [STEPS[0], STEPS[1], "Mine.", STEPS[3]]);
  assert.deepEqual(stepBack(["x", "I wrote it"], 1, "a", to), ["x", "I wrote it"]);
  assert.deepEqual(picsFollow({ stepPics: ["p"], stepPicMeta: [{ by: "me", step: STEPS[1] }] }, STEPS[1], to).stepPicMeta, [{ by: "me", step: to }]);
  assert.equal(stepWords("Warm the [[i:x|olive oil]]."), "Warm the olive oil.");
});
test("DT391 AC8: a draft of Chef Mealan's names water with its amount, salt and pepper, also when the library has them", () => {
  const two = [it("Lentils", 100), it("Carrots", 100)], d = ["Rinse {1}.", "Add {2} and 500 ml of water.", "Salt, pepper, serve."];
  assert.equal(fromDraft(d, two, ["Water", "Salt", "Black pepper"]).ok, true);
  assert.equal(fromDraft(["Rinse {1}.", "Add {2} and 500 ml of milk.", "Serve."], two, []).ok, false);
  assert.equal(waterOut("500 ml of hot water").trim(), "of hot water");
});
