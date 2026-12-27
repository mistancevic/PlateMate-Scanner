// DT401 (0.4.28, board Stories351; Coach Milan, Go 27 December 2026, 21:04; product model 3.14): Recipes holds every meal and recipe.
// Two kinds: a meal is foods together from the first food, a recipe is a meal with steps. AC1 to AC15 of the board, rows 2 to 7. The
// app is closed and opened again after each new write. What the account holds is in src/dt401.test.ts, with two phones.
// SHOTS=<dir> keeps pictures.
const fs = require("node:fs"), path = require("node:path");
const start = require("./plate157.cjs"), SHOTS = process.env.SHOTS || "";
const sd = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8"));
const mk = (id, name, k, p, f, c, fi, icon) => ({ ...sd.foods[0], id, name, brand: "", notes: "", source: "reference", calories: k, protein: p, fats: f, carbs: c, fiber: fi, icon, photo: undefined, photos: undefined });
const F = [mk("sal", "Salmon", 208, 20, 13, 0, 0, "🐟"), mk("ric", "Rice, cooked", 130, 2.7, 0.3, 28, 0.4, "🍚"), mk("len", "Lentils, dry", 350, 25, 1.5, 52, 15, "🫘"), mk("car", "Carrots", 41, 0.9, 0.2, 9.6, 2.8, "🥕"), mk("bun", "Burger bun", 270, 9, 4, 48, 3, "🍞"), mk("bee", "Beef patty", 250, 18, 20, 0, 0, "🍔"), mk("fri", "French fries", 312, 3.4, 15, 41, 3.8, "🍟"), mk("sky", "Skyr, natural", 63, 11, 0.2, 4, 0, "🥛"), mk("egg", "Eggs", 143, 12.6, 9.5, 0.7, 0, "🥚")];
const it = (l, a = "i") => l.map(([k, g], i) => ({ id: a + i + k, food: F.find((f) => f.id === k), grams: g, locked: false }));
const POT = "data:image/jpeg;base64," + fs.readFileSync(path.resolve(__dirname, "pot.jpg")).toString("base64"), PLATE = "data:image/jpeg;base64," + fs.readFileSync(path.resolve(__dirname, "plate.jpg")).toString("base64");
const DAY = "2026-11-15", SAL = [["sal", 150], ["ric", 150]], BUR = [["bun", 80], ["bee", 150], ["fri", 150]], SOUP = [["len", 100], ["car", 100]];
const soup = { id: "m-le", title: "Lentil soup", items: it(SOUP, "s"), portion: 200, steps: ["Simmer 25 minutes."], savedAt: "2026-11-10T10:00:00Z", photo: POT, photos: [POT] };
const ate = { id: "fb1", status: "eaten", createdAt: "2026-11-13T18:40:00.000Z", taste: "DaaM good", notes: "Too much salt on the fries.", ate: "all", photo: PLATE, photos: [PLATE], slot: { date: "2026-11-13", slotId: "dinner", name: "Dinner", time: "19:40" }, meal: { id: "ml1", title: "Burger and fries", items: it(BUR, "z"), portion: 380, savedAt: "2026-11-13T18:40:00.000Z" } };
const STEPS = { steps: ["Heat the oven to 200 °C and bake {3}, 20 minutes.", "Fry {2}, 4 minutes on each side, until no pink is left.", "Toast {1} and serve with {3}."] };
(async () => {
  const h = await start("3699"), { ok, st, main } = h; let k = 0;
  const wait = (p, ms = 700) => p.waitForTimeout(ms), shot = async (p, n) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${String(++k).padStart(2, "0")}-${n}.png`, fullPage: true }); };
  const open = async (o = {}) => { const p = await h.open({ foods: [], time: DAY + "T17:10:00+01:00", ...o, seed: (s) => { s.foods = structuredClone(F); s.meals = [structuredClone(soup)]; o.seed?.(s); } }); await p.route("**/api/steps", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(STEPS) })); return p; };
  const again = async (p) => { await wait(p, 900); await p.reload(); await wait(p, 1700); };
  const recipes = async (p) => { await p.locator('nav [data-nav="recipes"]').click(); await wait(p); };
  const tile = (p, name) => p.locator(".recipe-tile").filter({ has: p.locator(".tile-name", { hasText: new RegExp(`^${name}$`) }) });
  const kind = async (p, name) => (await tile(p, name).locator(".tile-kind").allInnerTexts()).join(","), bar = async (p) => (await p.locator(".topbar").innerText()).replace(/\s+/g, " ").trim();
  const note = async (p) => ((await p.locator(".plate-was").count()) ? (await p.locator(".plate-was").innerText()).replace(/\s+/g, " ") : "");
  const name = (p) => p.locator(".title-input").first().inputValue(), planned = async (p) => (await h.plan(p))[DAY] ?? {};
  const sal = (s) => { s.items = it(SAL, "p"); s.title = "Salmon and rice"; };

  // ---- row 2, AC1, AC2: from the first food, then another one ----
  let p = await open(); await h.tab(p, "Plate");
  ok(/\+ New/.test(await bar(p)) && !(await p.locator(".plate-tag").count()), "AC2: + New stands in the Plate's top bar; no tag beside Plate");
  await p.locator(".title-input").first().fill("My dinner"); await wait(p, 900); await recipes(p); ok(!(await tile(p, "My dinner").count()), "AC1: a title alone is no meal");
  await h.tab(p, "Plate"); await p.locator(".title-input").first().fill(""); await h.addFood(p, "Salmon"); await h.closeMore(p); await wait(p); await recipes(p);
  ok((await kind(p, "Salmon")) === "Meal", "AC1: with the first food it is a meal in Recipes, named from its foods"); await again(p); await recipes(p); ok((await tile(p, "Salmon").count()) === 1, "AC1: closed and opened, it is there, once");
  await p.context().close();
  p = await open({ seed: (s) => { sal(s); s.platePhoto = PLATE; } }); await h.tab(p, "Plate"); await p.locator(".plate-new").click(); await wait(p); await shot(p, "2c");
  ok((await st(p)).items.length === 0 && /You started a new plate\. The meal that was on the Plate is in Recipes\./.test(await note(p)), "AC2: the Plate is empty and the line says where the meal is");
  { const go = await p.locator(".plate-was .plate-note-go button").boundingBox(), box = await p.locator(".plate-was").boundingBox(), x = await p.locator(".plate-was .plate-note-x").boundingBox(); ok(go.x + go.width > box.x + box.width - 40 && x.y < go.y && x.x > box.x + box.width / 2, "AC2: Undo stands on the right, the ✕ on the first row"); }
  await p.getByRole("button", { name: "Undo", exact: true }).click(); await wait(p); { const s = await st(p); ok(s.items.length === 2 && s.meals.length === 1 && !!s.platePhoto && (await name(p)) === "Salmon and rice" && !(await note(p)), "AC2: Undo: the meal is back as it was, with its photo, and there is no second one"); }
  await p.locator(".plate-new").click(); await wait(p); await again(p); await recipes(p); await shot(p, "2d");
  ok((await kind(p, "Salmon and rice")) === "Meal" && (await tile(p, "Salmon and rice").locator("img").count()) === 1 && !/Draft|Eaten|today/i.test(await tile(p, "Salmon and rice").innerText()), "AC2, AC5, AC14: closed and opened, one tile: its photo, the numbers and Meal, no day and no count");
  await tile(p, "Salmon and rice").click(); await wait(p, 1100); ok(/^Plate/.test(await bar(p)) && (await name(p)) === "Salmon and rice" && (await st(p)).items.length === 2, "AC2, AC6: a tap opens it on the Plate as I left it");
  const id = (await st(p)).meals.find((m) => m.title === "Salmon and rice").id; await h.addFood(p, "Carrots"); await h.closeMore(p); await wait(p); await p.locator(".plate-new").click(); await again(p);
  { const m = (await st(p)).meals.filter((x) => x.title === "Salmon and rice"); ok(m.length === 1 && m[0].id === id && m[0].items.length === 3, "AC6: a change goes into the same meal: still one"); }
  // AC9: the search
  await recipes(p); await p.getByPlaceholder("Search recipes and meals").fill("salmon"); await wait(p); ok((await p.locator(".recipe-tile").count()) === 1, "AC9: the search finds it by its name");
  await p.getByPlaceholder("Search recipes and meals").fill(""); await wait(p);
  // AC12: I do not need it
  await tile(p, "Salmon and rice").click(); await wait(p, 1000); const em = p.locator(".plate-empty-end button"); await em.click(); await wait(p, 300); await em.click(); await again(p);
  ok(!(await st(p)).meals.some((m) => m.title === "Salmon and rice") && (await st(p)).items.length === 0, "AC12: Empty plate, tapped twice: gone from the Plate and from Recipes");
  ok(await p.evaluate(() => /Salmon and rice/.test(JSON.stringify({ ...localStorage })) ), "AC12: it is in the bin, as every recipe I delete"); await p.context().close();

  // ---- row 3, AC4: something else comes ----
  const dinner = { title: "Lentil soup", kcal: 391, protein: 26, source: "mine", mealId: "m-le", items: it(SOUP, "s"), portion: 200, servings: 1, amount: 1, usual: 1 };
  p = await open({ planned: { [DAY]: { dinner } }, seed: sal }); await p.locator('nav [data-nav="plan"]').click(); await wait(p); await p.locator(".plan-slot-set").filter({ hasText: "Lentil soup" }).first().click(); await wait(p, 1200); await p.locator(".rq-slot-change").click(); await wait(p, 1200); await shot(p, "3b");
  ok(/You put another meal on the Plate\. The one that was there before is in Recipes\./.test(await note(p)) && /Put them together/.test(await note(p)), "AC4: one short line, and Put them together");
  await again(p); await recipes(p); ok((await tile(p, "Salmon and rice").count()) === 1 && (await kind(p, "Lentil soup")) === "Recipe", "AC4: my meal is in Recipes; the soup is one tile, a recipe");
  await tile(p, "Salmon and rice").click(); await wait(p, 1000); ok(!(await note(p)) && (await planned(p)).dinner?.title === "Lentil soup" && (await st(p)).items.length === 2, "AC4: opened again, the soup stays in its slot and nothing is said");
  await p.context().close();

  // ---- row 4, AC5: I plan it ----
  p = await open({ seed: sal }); await h.tab(p, "Plate"); await p.locator(".plan-block").first().click(); await wait(p, 1000); await p.locator(".meal-sheet button").filter({ hasText: "Dinner" }).first().click(); await wait(p, 700); await p.locator(".meal-sheet-done button").click(); await wait(p);
  ok(/Dinner Sunday, 15 November, 20:00/.test((await p.locator(".plan-block").innerText()).replace(/\s+/g, " ")) && !(await p.locator(".plate-tag").count()), "AC5: only the Plan block says the slot and the day"); await shot(p, "4c");
  await recipes(p); const t4 = async () => (await tile(p, "Salmon and rice").innerText()).replace(/\s+/g, " "); const before = await t4(); ok((await kind(p, "Salmon and rice")) === "Meal" && !/Dinner|today|Eaten/i.test(before), "AC5: its tile says Meal, and no day");
  await h.tab(p, "Plate"); await p.locator(".plate-new").click(); await wait(p); ok(!(await note(p)), "AC4: a meal in a slot stays there: no line"); await again(p); await recipes(p); ok((await t4()) === before && (await st(p)).meals.length === 1, "AC5, AC14: off the Plate, closed and opened, the same tile and no copy");
  await tile(p, "Salmon and rice").click(); await wait(p, 1000); ok(/Dinner Sunday/.test((await p.locator(".plan-block").innerText()).replace(/\s+/g, " ")) && (await st(p)).plannedAt?.slotId === "dinner", "AC6: one with a slot still to come opens in its slot"); await p.locator(".plate-new").click(); await wait(p, 900);
  await p.clock.setSystemTime(new Date(DAY + "T21:10:00+01:00")); await again(p); await wait(p, 900); ok((await st(p)).feedback.some((f) => f.status === "eaten" && f.meal.title === "Salmon and rice"), "AC5: after 20:00 it is eaten, by the clock"); await recipes(p); ok((await t4()) === before, "AC5: eaten, its tile is the same");
  await p.locator('nav [data-nav="home"], nav [data-nav="today"]').first().click(); await wait(p, 900); await p.locator(".today-row, .past-plate").filter({ hasText: "Salmon and rice" }).first().locator(".slot-x").click(); await wait(p, 900);
  { const out = (await st(p)).feedback.find((f) => f.meal.title === "Salmon and rice"); ok(out?.status === "not-used", "AC5: the cross takes it out"); await again(p); await recipes(p); ok((await t4()) === before, "AC5: out of the Plan, its tile is the same"); }
  await tile(p, "Salmon and rice").click(); await wait(p, 1000); { const e2 = p.locator(".plate-empty-end button"); await e2.click(); await wait(p, 300); await e2.click(); await again(p); await recipes(p); ok(!(await tile(p, "Salmon and rice").count()), "AC12: taken out and emptied, it is gone from Recipes"); }
  await p.context().close();

  // ---- row 5, AC6 to AC8: a restaurant meal becomes my recipe ----
  p = await open({ seed: (s) => { s.feedback = [structuredClone(ate)]; } }); await recipes(p); await shot(p, "5a");
  ok((await kind(p, "Burger and fries")) === "Meal" && !/Eaten|Friday/.test(await tile(p, "Burger and fries").innerText()) && (await tile(p, "Burger and fries").locator("img").count()) === 1, "AC5: one I ate: its photo and Meal, no line Eaten once");
  await tile(p, "Burger and fries").click(); await wait(p, 1100); await shot(p, "5b"); { const s = await st(p); ok(/^Plate/.test(await bar(p)) && s.items.length === 3 && !s.recorded && !s.plannedAt && (await p.locator(".plate-photo-shown img").count()) === 1, "AC6: the normal Plate, with the photo and the foods, in no slot"); }
  ok(/Every time you ate it/.test(await main(p)) && /Friday 13 November/.test(await main(p)) && /Write how to make it, so you can make it again\./.test(await main(p)) && !/Keep this/.test(await p.locator(".recipe-row").innerText()), "AC6, AC7: Every time you ate it at its end; the row Recipe says what I add");
  await p.locator(".plate-new").click(); await again(p); { const s = await st(p); ok(s.meals.length === 1 && s.feedback.length === 1, "AC6: only looked at: nothing new"); }
  await recipes(p); await tile(p, "Burger and fries").click(); await wait(p, 1000); await p.locator(".recipe-row").click(); await wait(p, 1100); await shot(p, "5d");
  ok(/^Recipe builder/.test(await bar(p)) && /Write the steps, and this meal is a recipe\./.test(await main(p)), "AC7: Recipe builder: with no steps yet it is a meal"); await again(p); await recipes(p); ok((await tile(p, "Burger and fries").count()) === 1 && (await kind(p, "Burger and fries")) === "Meal", "AC7: left there with no steps: one tile, Meal");
  await tile(p, "Burger and fries").click(); await wait(p, 1000); ok(/^Plate/.test(await bar(p)), "AC6: a meal with no steps opens on the Plate, also when I began it in Recipe builder"); await p.locator(".recipe-row").click(); await wait(p, 1100);
  ok(/^Recipe builder/.test(await bar(p)) && (await st(p)).meals.length === 2, "AC7: Make a recipe goes on in that same meal: no second one");
  await p.getByRole("button", { name: "Draft the steps" }).first().click(); await wait(p, 1500); ok(!/this meal is a recipe/.test(await main(p)), "AC7: with steps the line is the recipe's own"); await shot(p, "5g");
  await p.getByRole("button", { name: "Done", exact: true }).first().click(); await wait(p, 1200); await shot(p, "5h"); { const t = await main(p); ok(/On paper/.test(t) && !/Cooked first/.test(t) && !/Your cooks/.test(t) && /Every time you ate it/.test(t), "AC8: my recipe says On paper; what I ate in the restaurant is no cook of it"); }
  await again(p); await recipes(p); ok((await tile(p, "Burger and fries").count()) === 1 && (await kind(p, "Burger and fries")) === "Recipe" && /On paper/.test(await tile(p, "Burger and fries").innerText()), "AC7: closed and opened: one tile, Recipe");
  // a new name and other foods for the recipe do not lose Friday
  await wait(p, 1500); await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); const r = s.meals.find((m) => m.title === "Burger and fries"); r.title = "My burger"; r.items = r.items.slice(0, 2); r.portion = 230; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); }); await p.reload(); await wait(p, 1700); await recipes(p);
  ok((await tile(p, "My burger").count()) === 1 && !(await tile(p, "Burger and fries").count()), "AC8: renamed, still one tile"); await tile(p, "My burger").click(); await wait(p, 1000);
  await p.locator(".rq-eats .re-row").first().click(); await wait(p, 1200); await shot(p, "5j"); { const t = await main(p), b = await p.locator(".plan-block").first().innerText(); ok(/^Plate/.test(await bar(p)) && /What you ate\. Changes count for this meal only\./.test(t) && /Dinner\s+Friday, 13 November, 19:40/.test(b), "AC8: a tap on Friday opens the normal Plate, in its slot and on its day");
    ok(/1,059/.test(t) && (await p.locator(".plate-photo-shown img").count()) === 1, "AC8: the burger as I ate it, with its photo"); ok(!(await note(p)), "AC8: and no line about the Plate"); ok(!(await p.locator(".fit-top").count()) && !(await p.locator(".plate-empty-end").count()) && !/isn't logged today|Add one of these|Fit calculates|is about \d+ kcal/.test(t), "AC8: no Fit, no advice, no Empty plate");
    ok(/How was it\?/i.test(t) && /DaaM good/.test(t) && /Too much salt on the fries\./.test(t) && /Delete this meal/.test(t) && /My burger is in Recipes\./.test(t), "AC8: How was it?, Delete this meal, and the way to its recipe"); }
  // How was it? opens what the old page asked
  await p.locator(".how-block").click(); await wait(p, 600); { const t = await main(p); ok(/How much did you eat\?/.test(t) && /Your words/.test(t) && /Photo/.test(t) && !/Yes, save it/.test(t), "AC8: the pen opens how much, how it was, my words and the photo; nothing asks to save"); }
  await p.locator(".pm-notes textarea").fill("Next time no fries."); await p.locator(".pm-bare .choice").filter({ hasText: /^Good$/ }).click(); await p.locator(".pm-save-changes").click(); await wait(p, 1000); await shot(p, "5k");
  ok(/Next time no fries\./.test(await main(p)) && (await st(p)).feedback[0].taste === "Good" && (await st(p)).feedback[0].createdAt === ate.createdAt, "AC8: saved in that meal, at its own time");
  // a food changed there goes into that meal only
  await p.locator('.plate-card input[type="number"], .plate-card input[inputmode="decimal"], .plate-card input[inputmode="numeric"]').first().fill("100"); await wait(p, 900); { const s = await st(p); ok(Math.round(s.feedback[0].meal.items.find((i) => i.food.id === "bun").grams) === 100 && Math.round(s.meals.find((m) => m.title === "My burger").items[0].grams) === 80, "AC8: a change counts for this meal only; the recipe stays"); }
  await recipes(p); await h.tab(p, "Plate"); ok((await st(p)).items.length === 0 && (await st(p)).feedback.length === 1, "the meal I ate leaves the Plate with me and stays in its day");
  await recipes(p); await tile(p, "My burger").click(); await wait(p, 900); await p.locator(".rq-eats .re-row").first().click(); await wait(p, 1100); await p.locator(".how-delete .pm-delete").click(); await wait(p, 300); ok(/It leaves/.test(await main(p)) && (await st(p)).feedback.length === 1, "AC8: Delete this meal asks first"); await p.locator(".how-delete .pm-sure").click(); await again(p);
  { const s = await st(p); ok(s.feedback.length === 0 && s.meals.some((m) => m.title === "My burger") && s.items.length === 0, "AC8: deleted, the meal is gone and my recipe stays"); } await p.context().close();

  // ---- row 6, AC10, AC11, AC13: what 0.4.27 stored ----
  const later = Array.from({ length: 10 }, (_, n) => ({ id: `l${n}`, at: "2026-11-01T10:00:00.000Z", kind: "plate", plate: { items: it([["sal", 100 + n]], `l${n}`), title: `Plate ${n}`, portion: null, ...(n === 2 ? { photo: { image: PLATE, at: "2026-11-01T10:00:00.000Z", who: "now" } } : {}) } }));
  const drafts = [{ id: "d1", title: "Skyr bowl", items: it([["sky", 250], ["car", 60]], "d"), portion: 310, draft: true, savedAt: "2026-11-11T10:00:00Z", photo: PLATE, photos: [PLATE] }, { id: "d2", title: "Half a stew", items: it(SOUP, "e"), portion: 200, draft: true, steps: ["Cut the carrots."], savedAt: "2026-11-11T11:00:00Z" }];
  p = await open({ seed: (s) => { s.meals = [...structuredClone(drafts), structuredClone(soup)]; s.later = later; s.feedback = [structuredClone(ate)]; sal(s); } }); await wait(p, 900); await recipes(p); await shot(p, "6b");
  { const t = await main(p), s = await st(p); ok(!/Draft/.test(t) && (await kind(p, "Skyr bowl")) === "Meal" && (await tile(p, "Skyr bowl").locator("img").count()) === 1 && (await kind(p, "Half a stew")) === "Recipe", "AC10: a Draft is a meal, one with steps a recipe, each with all it had");
    let all = true; for (let n = 0; n < 10; n++) all = all && (await tile(p, `Plate ${n}`).count()) === 1 && s.meals.find((m) => m.title === `Plate ${n}`)?.items[0].grams === 100 + n; ok(all && !(s.later ?? []).length, "AC11: all ten plates kept for later are meals in Recipes, two weeks old too"); ok((await tile(p, "Plate 2").locator("img").count()) === 1, "AC11: with its photo");
    ok(["Lentil soup", "Burger and fries", "Salmon and rice"].every((x) => t.includes(x)) && s.meals.find((m) => m.id === "m-le").steps.length === 1 && s.feedback.length === 1, "AC13: every recipe and meal is there"); }
  const n1 = (await st(p)).meals.length; await again(p); ok((await st(p)).meals.length === n1, "AC13: opened again, nothing is made twice"); await h.tab(p, "Plate"); ok((await name(p)) === "Salmon and rice" && !/Saved for later/.test(await main(p)), "AC13: my plate stands as it was; no block Saved for later");
  await recipes(p); await tile(p, "Skyr bowl").click(); await wait(p, 1000); ok(/^Plate/.test(await bar(p)) && (await st(p)).items.length === 2, "AC6: the old Draft opens on the Plate"); await recipes(p); await tile(p, "Half a stew").click(); await wait(p, 900); ok(/Cut the carrots/.test(await main(p)), "AC10: the one with steps opens its page"); await p.context().close();

  // only looking changes no amount: 92 g of eggs stay 92 g, in a meal of mine and in one I ate (the Plate makes whole eggs of a new meal)
  p = await open({ seed: (s) => { s.meals.push({ id: "m-om", title: "Omelette", items: it([["egg", 92], ["car", 40]], "o"), portion: 132, savedAt: "2026-11-11T10:00:00Z" }); const c = structuredClone(ate); c.meal.title = "Eggs and fries"; c.meal.portion = 242; c.meal.items = it([["egg", 92], ["fri", 150]], "q"); s.feedback = [c]; } });
  await recipes(p); await tile(p, "Omelette").click(); await wait(p, 1300); await recipes(p); await tile(p, "Eggs and fries").click(); await wait(p, 1200); await p.locator(".rq-eats .re-row").first().click(); await wait(p, 1500); await again(p);
  { const s = await st(p); ok(s.meals.find((m) => m.id === "m-om").items[0].grams === 92 && s.feedback[0].meal.items[0].grams === 92 && s.meals.length === 2 && s.feedback.length === 1, "AC6, AC8, AC13: only looked at, every amount is as it was"); } await p.context().close();

  // ---- row 7, AC3: a long press on Plate ----
  p = await open({ seed: sal }); await p.locator('nav button').first().click(); await wait(p);
  { const b = await p.locator('nav [data-nav="plate"]').boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await wait(p, 900); await p.mouse.up(); await wait(p, 500); }
  ok(/Barcode\s+Label\s+New plate/.test((await p.locator(".hold-menu").innerText()).replace(/\s+/g, " ")) && !/New recipe/.test(await p.locator(".hold-menu").innerText()), "AC3: Barcode, Label and New plate"); await shot(p, "7b"); await p.locator('.hold-menu [data-tile="new"]').click(); await wait(p, 900);
  ok(/^Plate/.test(await bar(p)) && (await st(p)).items.length === 0 && /You started a new plate/.test(await note(p)), "AC3: New plate does the same as + New");
  { const b = await p.locator('nav [data-nav="recipes"]').boundingBox(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await p.mouse.down(); await wait(p, 900); await p.mouse.up(); await wait(p, 500); ok(/New recipe/.test(await p.locator(".recipe-add-menu").innerText()), "AC3: New recipe stays under a long press on Recipes"); } await p.context().close();

  // ---- AC15: three languages at 360 px ----
  for (const lang of ["sr-Latn", "de"]) { p = await open({ seed: (s) => { sal(s); s.feedback = [structuredClone(ate)]; } }); await p.setViewportSize({ width: 360, height: 760 }); await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.reload(); await wait(p, 1700); await p.locator('nav [data-nav="plate"]').click(); await wait(p);
    const fits = () => p.evaluate(() => document.documentElement.scrollWidth <= 360 && [...document.querySelectorAll(".topbar h1, .topbar button, .plate-was button, .recipe-row *, .how-block *, .how-delete button")].every((e) => e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).display === "inline"));
    const a = await fits(); await shot(p, `${lang}-plate`); await p.locator(".plate-new").click(); await wait(p); const c = await fits(); await shot(p, `${lang}-new`); await recipes(p); await tile(p, "Burger and fries").click(); await wait(p, 1000); const d = await fits(); await p.locator(".rq-eats .re-row").first().click(); await wait(p, 1100); const e = await fits(); await shot(p, `${lang}-eaten`);
    ok(a && c && d && e, `AC15: ${lang}: every word fits at 360 px (${[a, c, d, e]})`); await p.context().close(); }
  console.log(h.fails.length ? `${h.fails.length} FAILED` : "all ok"); await h.end();
})().catch((e) => { console.log("FAIL crashed: " + e.message.slice(0, 600) + (e.stack.match(/hold-all.cjs:\d+/) || [""])[0]); process.exit(1); });
