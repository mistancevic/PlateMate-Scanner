// The seed of board DT346: two recipes with steps, one saved plate with none, a recipe from the coach, and meals eaten on six days.
const fs = require("node:fs"), path = require("node:path"); const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(ROOT + "/tests/flows/seed.json", "utf8")); seed.items = [];
const food = (id, name, calories, protein, carbs, fats, fiber, extra = {}) => ({ ...seed.foods[0], id, name, brand: "", source: "label", calories, protein, carbs, fats, fiber, photo: undefined, photos: undefined, table: undefined, icon: undefined, places: [], ...extra });
const Q = food("q", "Körniger Frischkäse", 100, 12, 3, 4.5, 0), P = food("p", "Frischer Blätterteig", 400, 6, 36, 25, 1.5), E = food("e", "Eggs", 143, 12.6, 0.7, 9.5, 0, { source: "Reference table", refId: "egg" }), F = food("f", "Feta Leicht", 180, 17, 1, 12, 0),
  O = food("o", "Oats", 372, 13.5, 58.7, 7, 10), Y = food("y", "Skyr", 63, 11, 4, 0.2, 0), BL = food("bl", "Blueberries", 57, 0.7, 14.5, 0.3, 2.4), CH = food("ch", "Chicken breast", 110, 23, 0, 1.5, 0), RI = food("ri", "Rice, cooked", 130, 2.7, 28, 0.3, 0.4), BR = food("br", "Broccoli", 34, 2.8, 7, 0.4, 2.6),
  SP = food("sp", "Spaghetti, cooked", 158, 5.8, 31, 0.9, 1.8), GU = food("gu", "Guanciale", 655, 8, 0, 69, 0), PE = food("pe", "Pecorino", 387, 32, 0.2, 27, 0);
const it = (id, f, g, part) => ({ id, food: f, grams: g, locked: false, ...(part ? { part } : {}) });
const burek = { id: "m-burek", title: "Lazy Burek", kitchen: "Balkan", items: [it("a", Q, 250, "Filling"), it("b", P, 375, "Base"), it("d", E, 122, "Filling"), it("h", F, 150, "Filling")], makes: { n: 4, unit: "portions" }, portion: 224, savedAt: "2026-11-23T16:00:00Z",
  steps: ["Mix 250 g Körniger Frischkäse, 122 g eggs and 150 g Feta Leicht.", "Lay out 375 g Frischer Blätterteig, spread the filling, roll it up.", "Bake at 200 °C for 25 minutes."] };
const omelette = { id: "m-om", title: "Feta omelette", kitchen: "Balkan", items: [it("o1", E, 122), it("o2", F, 50)], portion: 172, savedAt: "2026-11-20T08:00:00Z", steps: ["Whisk 2 eggs with 50 g Feta Leicht.", "Cook in a hot pan for 4 minutes."] };
const bowl = { id: "m-bowl", title: "Chicken rice bowl", items: [it("b1", CH, 180), it("b2", RI, 200), it("b3", BR, 150)], portion: 530, savedAt: "2026-11-27T12:30:00Z" };
const oats = { id: "x-oats", title: "Skyr oats with blueberries", items: [it("x1", O, 60), it("x2", Y, 200), it("x3", BL, 100)], portion: 360, savedAt: "2026-11-21T07:00:00Z" };
const carb = { id: "x-carb", title: "Carbonara", items: [it("c1", SP, 280), it("c2", GU, 50), it("c3", E, 60), it("c4", PE, 30)], portion: 420, savedAt: "2026-11-28T19:30:00Z" };
const coachRec = { id: "m-coach", title: "Lentil soup", from: "coach", items: [it("l1", BR, 200), it("l2", RI, 150), it("l3", CH, 120)], makes: { n: 2, unit: "portions" }, portion: 235, savedAt: "2026-11-18T10:00:00Z", steps: ["Simmer everything for 25 minutes.", "Blend half of it."] };
const one = (m) => JSON.parse(JSON.stringify(m)); let n = 0;
const card = (m, at, slot, extra = {}) => ({ id: `f${++n}`, meal: one(m), status: "eaten", taste: "DaaM good", notes: "", createdAt: at, ate: "all", slot: { date: at.slice(0, 10), slotId: slot, name: slot[0].toUpperCase() + slot.slice(1), time: at.slice(11, 16) }, ...extra });
const feedback = [
  ...["21", "22", "24", "25", "26", "27", "28", "29", "30"].map((d) => card(oats, `2026-11-${d}T07:40:00+01:00`, "breakfast")),
  card(carb, "2026-11-28T19:40:00+01:00", "dinner"), card(carb, "2026-11-14T20:10:00+01:00", "dinner"),
  card(bowl, "2026-11-27T12:40:00+01:00", "lunch", { recipeId: "m-bowl" }), card(bowl, "2026-11-25T12:50:00+01:00", "lunch"), card(bowl, "2026-11-29T13:00:00+01:00", "lunch", { recipeId: "m-bowl" }),
  card({ ...burek, items: burek.items.map((i) => ({ ...i, grams: Math.round(i.grams / 4) })) }, "2026-11-23T18:30:00+01:00", "dinner", { recipeId: "m-burek" }), card({ ...burek, items: burek.items.map((i) => ({ ...i, grams: Math.round(i.grams / 4) })) }, "2026-11-24T12:30:00+01:00", "lunch", { recipeId: "m-burek" }),
].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
module.exports = { NOW: "2026-11-30T12:10:00+01:00", foods: { Q, P, E, F, O, Y, BL, CH, RI, BR, SP, GU, PE }, burek, omelette, bowl, oats, carb,
  state: { ...seed, foods: [...seed.foods, Q, P, E, F, O, Y, BL, CH, RI, BR, SP, GU, PE], meals: [bowl, burek, omelette, coachRec], feedback },
  init: (s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
    localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
    localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConfirmedAt: "2026-10-06T09:00:00Z" }));
    localStorage.setItem("seeded", "1"); } };
