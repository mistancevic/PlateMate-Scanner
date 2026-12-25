// B160 (0.3.187, board Stories287; Coach Milan, Go 23 November 2026, 20:03): a recipe changed after a meal was logged from it.
// Cheese pie, eaten tonight at 18:00 (and at lunch, for the once-for-all case), or on Friday. Save changes with the foods
// changed asks once for all the meals from it today or yesterday; Update gives each the new foods at the share it had; Keep
// leaves them; older meals are not asked and one line says how many keep their foods; a change of the steps alone asks
// nothing; Save as a new recipe keeps this one as it is. The clock is Monday 23 November 2026, 19:00.
// Changed by DT366 (0.4.10, board Stories328; Coach Milan's Go, 13 December 2026, 00:53): Edit recipe opens the Plate; the
// change is made there and Update my recipe keeps it at once (DT364's way); the recipe's page then asks once about the
// meals of today and yesterday. Save as a new recipe is Save as a new one. The Plate's Update says no line about older meals.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Edit recipe opens Recipe builder, which saves by itself; Done leaves to the recipe's page. An amount is an edit of the recipe; a food taken out makes a new recipe and the first one stays (R4), in the place of Save as a new recipe (AC6). The question about meals eaten from it comes after Done.
// Changed by DT397 (0.4.25, board Stories349, Coach Milan's Go, 25 December 2026, 09:27; product model 3.12, R4): a main food taken out (the puff pastry) makes the new recipe; the eggs taken out are a correction, and the question about the meals comes for it too.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(__dirname, "seed.json"), "utf8")); seed.items = [];
const food = (id, name, calories, protein, carbs, fats) => ({ ...seed.foods[0], id, name, brand: "", source: "label", calories, protein, carbs, fats, fiber: 0, photo: undefined, photos: undefined });
const Q = food("q", "Grainy cream cheese", 100, 12, 3, 4.5), P = food("p", "Puff pastry", 400, 6, 36, 25), S = food("s", "Salt", 0, 0, 0, 0), E = food("e", "Eggs", 143, 12.6, 0.7, 9.5);
const it = (id, f, g) => ({ id, food: f, grams: g, locked: false });
const recipe = { id: "m-pie", title: "Cheese pie", items: [it("a", Q, 500), it("b", P, 375), it("c", S, 3), it("d", E, 122)], makes: { n: 4, unit: "portions" }, portion: 250, steps: ["Mix the cheese, salt and eggs.", "Bake at 200 °C for 25 minutes."], savedAt: "2026-11-23T16:00:00Z" };
const eaten = (id, at, slot) => ({ id, meal: { ...recipe, items: [it(id + "a", Q, 125), it(id + "b", P, 94), it(id + "c", S, 1), it(id + "d", E, 31)], portion: 251 }, recipeId: "m-pie", status: "eaten", taste: "", notes: "", createdAt: at, slot });
const DINNER = eaten("c1", "2026-11-23T17:00:00.000Z", { date: "2026-11-23", slotId: "dinner", name: "Dinner", time: "18:00" });
const LUNCH = eaten("c0", "2026-11-23T12:00:00.000Z", { date: "2026-11-23", slotId: "lunch", name: "Lunch", time: "13:00" });
const FRIDAY = eaten("c9", "2026-11-20T17:00:00.000Z", { date: "2026-11-20", slotId: "dinner", name: "Dinner", time: "18:00" });
const PORT = "3612", U = `http://127.0.0.1:${PORT}`;
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  const open = async (cards) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 1000 }, timezoneId: "Europe/Berlin" }); const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message));
    await page.clock.setFixedTime(new Date("2026-11-23T19:00:00+01:00"));
    await page.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z" }));
      localStorage.setItem("seeded", "1"); }, { ...seed, foods: [...seed.foods, Q, P, S, E], meals: [recipe], feedback: cards });
    await require("./adult.cjs")(page);
    await page.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await page.goto(U + "/my-recipes/m-pie"); await page.waitForTimeout(1500);
    return page;
  };
  const st = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  const grams = (c) => c.meal.items.map((i) => `${i.food.id}${Math.round(i.grams)}`).join(" ");
  const E = require("./edit-on-plate.cjs");
  const cheese = async (page, g) => { await E.edit(page); await E.grams(page, "Grainy cream cheese", g); };
  // Done, then the recipe's page, where the question waits
  const update = async (page) => { await E.save(page); if (!/my-recipes.m-pie/.test(page.url())) ok(false, "Done opens the recipe's page: " + page.url()); };
  try {
    // AC1, AC2: tonight's dinner, asked once, Update it
    let page = await open([DINNER]);
    await cheese(page, 250);
    await update(page);
    const ask = page.locator(".recipe-ask");
    ok(/The meal of Monday,? 23 November, 18:00 was made from this recipe\. Was it made this way\?/.test(await ask.innerText()), "AC1: asked once: " + (await ask.innerText()).split("\n")[0]);
    ok((await st(page)).meals[0].items[0].grams === 250 && grams((await st(page)).feedback[0]) === "q125 p94 s1 e31", "AC1, changed by DT385: the recipe is saved by itself; the meal waits for the answer");
    await page.getByRole("button", { name: "Update it" }).click(); await page.waitForTimeout(600);
    let s = await st(page);
    ok(s.meals[0].items[0].grams === 250 && grams(s.feedback[0]) === "q63 p94 s1 e31", "AC2: the recipe is saved; the dinner takes the new foods at its share: " + grams(s.feedback[0]));
    ok(/The meal of Monday,? 23 November, 18:00 follows the change\./.test(await page.locator(".recipe-saved-line").innerText()), "AC2: one line says it follows the change");
    await page.context().close();
    // AC3, and once for all: lunch and dinner, Keep them as they were
    page = await open([LUNCH, DINNER]);
    await cheese(page, 250);
    await update(page);
    ok(/The meals of Monday,? 23 November, 13:00 and Monday,? 23 November, 18:00 were made from this recipe\. Were they made this way\?/.test(await page.locator(".recipe-ask").innerText()), "once for all: " + (await page.locator(".recipe-ask").innerText()).split("\n")[0]);
    await page.getByRole("button", { name: "Keep them as they were" }).click(); await page.waitForTimeout(600);
    s = await st(page);
    ok(s.meals[0].items[0].grams === 250 && s.feedback.every((c) => grams(c) === "q125 p94 s1 e31"), "AC3: the recipe is saved; both meals keep their foods");
    ok(/keep their foods, as you ate them\./.test(await page.locator(".recipe-saved-line").innerText()), "AC3: one line says so");
    await page.context().close();
    // AC4: Friday, not asked
    page = await open([FRIDAY]);
    await cheese(page, 250);
    await update(page);
    s = await st(page);
    ok(await page.locator(".recipe-ask").count() === 0 && s.meals[0].items[0].grams === 250 && grams(s.feedback[0]) === "q125 p94 s1 e31", "AC4: an older meal is not asked about and keeps its foods");
    await page.context().close();
    // AC5: the steps alone ask nothing
    page = await open([DINNER]);
    await E.edit(page);
    const step = page.getByRole("textbox", { name: "Step 1" });
    await step.click(); await page.keyboard.press("End"); await page.keyboard.type(" Well."); await page.waitForTimeout(300);
    await update(page);
    ok(await page.locator(".recipe-ask").count() === 0 && /Well\./.test((await st(page)).meals[0].steps[0]) && await page.getByRole("button", { name: "Edit recipe" }).count() === 1, "AC5: a change of the steps alone asks nothing");
    await page.context().close();
    // the question waits also when Recipe builder is left by another tab, and it keeps the foods of before for a second change
    page = await open([DINNER]);
    await cheese(page, 300); await page.locator('nav.bottom-nav [data-nav="home"]').click(); await page.waitForTimeout(900);
    await page.goto(U + "/my-recipes/m-pie"); await page.waitForTimeout(1300);
    ok(await page.locator(".recipe-ask").count() === 1, "DT385: left by another tab, the question waits on the recipe's page, also after the app was closed and opened");
    await cheese(page, 250); await update(page); await page.getByRole("button", { name: "Update it" }).click(); await page.waitForTimeout(600);
    ok(grams((await st(page)).feedback[0]) === "q63 p94 s1 e31", "DT385: changed twice before the answer: the meal takes the new foods at its own share: " + grams((await st(page)).feedback[0]));
    await page.context().close();
    // DT397: a small food taken out is a correction: one recipe, and the question about tonight's meal
    page = await open([DINNER]);
    await E.edit(page); await E.swipe(page, "Eggs", 120); await page.waitForTimeout(600); await update(page); s = await st(page);
    ok(s.meals.length === 1 && s.meals[0].items.length === 3 && await page.locator(".recipe-ask").count() === 1 && grams(s.feedback[0]) === "q125 p94 s1 e31", "DT397 AC14: the eggs taken out stay a change of this recipe, and it asks about tonight's meal, which keeps its foods until I answer");
    await page.context().close();
    // AC6: a new recipe
    page = await open([DINNER]);
    await cheese(page, 250); await E.swipe(page, "Puff pastry", 120); await page.waitForTimeout(600); await E.save(page); await page.goto(U + "/my-recipes/m-pie"); await page.waitForTimeout(1200);
    s = await st(page);
    const fresh = s.meals.find((m) => m.id !== "m-pie"), first = s.meals.find((m) => m.id === "m-pie");
    ok(s.meals.length === 2 && fresh && fresh.items[0].grams === 250 && first.items[0].grams === 500 && grams(s.feedback[0]) === "q125 p94 s1 e31" && await page.locator(".recipe-ask").count() === 0, "AC6: a new recipe with the change; the first stays; no meal asked about: " + (fresh?.title ?? ""));
    await page.context().close();
    ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join("; ") : ""));
  } catch (e) { ok(false, "walkthrough error: " + e.message); }
  await b.close(); server.kill();
  console.log(fail ? `${fail} FAILED` : "all ok"); process.exit(fail ? 1 : 0);
})();
