// JOURNEY INVARIANT (Milan, 18 October 2026, 14:30 to 14:36, story R4 on canvas board RS2): a portion eaten from a batch stays
// linked to its recipe. You make the whole cheesecake; the slices left wait in Prepared for later, and that card knows its
// recipe. I ate one logs a meal that is In My recipes, never Save in My recipes, which would make a one-slice copy. A card from
// before this change finds its recipe by the recipe's name. A plate that is no recipe can still be saved from Today.
// Never rewrite these lines to fit a change.
// Changed by story R5 (Milan 17:23 to 19:00, board RS13): a linked meal shows Open the recipe in place of In My recipes, and I ate one asks which meal it is.
// Changed by story R16 (Milan 21:56 to 22:11, board RS15): the slices left are not followed, so no card waits for later; a slice
// reaches a day through the plan, and I ate it on Today logs it, linked to the cheesecake.
// 0.3.157 (DT308, the meal model; Coach Milan, Go 18 November 11:14), changed by the story: no meal is guessed, so Save on Eat asks for the meal; this walkthrough taps the marked one (eat-save.cjs).
// Changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026): the slice is cooked in the one cook and logged with I ate it › on Today, which asks for the meal when none is set; this walkthrough taps the marked one (cook-eat.cjs).
// Changed by DT372 (0.4.6, board Stories324): the tiles Recipe photo and Recipe link left the Plate; the recipe comes in from the Chef, A recipe, is read on Recipes and saved, then Put it on the Plate (recipe-in.cjs).
// Changed by B187 (0.4.19, board Stories342): the planned slice counts when its time has passed, not at a tap on I ate it.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): the recipe goes on the Plate from a slot of Today (recipe-in.cjs, on-plate.cjs); Put it on the Plate left the page of a recipe opened from Recipes.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8"));
seed.items = []; seed.meals = []; seed.feedback = [];
seed.goals = { ...seed.goals, calories: 2800, protein: 180, fats: 93, carbs: 300 };
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const it = (name, written, grams, role, calories, protein, part) => ({ name, written, grams, how: "recipe", role, calories, protein, fats: null, carbs: null, optional: false, part });
const read = { recipe: { title: "Protein cheesecake", source: "@highproteinbakes on Instagram", servings: 8, servingsUnit: "slices", servingsHow: "recipe", stated: null, steps: ["Crush the biscuits and mix with the melted butter.", "Beat the filling and bake at 320°F for 45 minutes."], items: [
  it("Digestive biscuits", "120g", 120, "base", 480, 7, "Base"), it("Butter", "40g", 40, "fat", 740, 0.7, "Base"),
  it("Low-fat quark", "500g", 500, "dairy", 67, 12, "Filling"), it("Cream cheese", "200g", 200, "cheese", 342, 6, "Filling"), it("Eggs", "2 large", 120, "protein", 143, 12.6, "Filling")] } };
const U = "http://127.0.0.1:3225";
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT: "3225", GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const fails = []; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails.push(m); };
  const errs = [];
  const open = async (state, at = "2026-10-18T12:20:00") => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 1600 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errs.push(e.message));
    await page.clock.setFixedTime(new Date(at));
    await page.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "exact" }));
      localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, kitchens: ["Italian"], plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: { weekdays: "work", hours: "fixed", move: "sitting", meals: 3 } }));
      localStorage.setItem("chefmealan-unlogged", JSON.stringify({}));
      localStorage.setItem("seeded", "1"); }, state);
    await require("./adult.cjs")(page);
    await page.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    return page;
  };
  const state = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  // changed by DT373 (0.4.7, board Stories325): a meal eaten today is a row of Today's meals; its recipe is on the meal, opened
  // from the row (the cards on Today had the link and Save in My recipes)
  const cardOf = (page, title) => page.locator(".today-meals .today-row.is-eaten").filter({ hasText: title });
  const onMeal = async (page, row) => { await row.locator(".today-row-text").click(); await page.waitForTimeout(700);
    const pm = page.locator(".past-meal"); const r = { link: await pm.locator(".pm-recipe-link").count(), save: await pm.locator(".pm-save").count() };
    await pm.locator(".pm-back").first().click(); await page.waitForTimeout(600); return r; };
  try {
    // ---- the whole cheesecake made, one slice eaten, 7 for later ----
    const page = await open(seed);
    await page.route("**/api/recipe/read", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(read) }));
    await page.goto(U + "/plate"); await page.waitForTimeout(1300);
    await require("./recipe-in.cjs")(page, { files: [{ name: "a.png", mimeType: "image/png", buffer: PNG }], read: true });
    await require("./recipe-in.cjs").toPlate(page, { today: true }); await page.waitForTimeout(1300);
    // R15 (Milan 15:55 to 16:16, board RS12): the plate now starts with the whole recipe; this journey picks the portion it had.
    await page.locator(".in-portion").getByRole("button", { name: "One slice, as the recipe makes it" }).click(); await page.waitForTimeout(500);
    // changed by DT312 (0.3.201, board DT312): the Plate ends with Prepare it ›, the cook with Cooked ›, which leads to Today;
    // I ate it › logs the slice at once, and How was it? › on its card takes the taste (cook-eat.cjs). No Prep page, no Eat page.
    await require("./cook-eat.cjs").all(page, { taste: "DaaM good" }); await page.waitForTimeout(700);
    let st = await state(page);
    const recipe = st.meals.find((m) => m.title === "Protein cheesecake");
    ok(!!recipe && !st.feedback.some((f) => f.status === "prepared"), "R16: the cheesecake is in My recipes; no card waits for the 7 left");
    // R16: a slice for the next meal goes in through the plan
    const byClock = async (page, name) => { const t = await page.evaluate((n) => { const m = [...document.querySelectorAll(".today-row-label")].map((e) => e.textContent).find((x) => x.startsWith(n)); const h = m.match(/(\d\d):(\d\d)/); const d = new Date(); d.setHours(+h[1], +h[2], 30, 0); return d.getTime() > Date.now() ? d.getTime() : null; }, name); if (t) { await page.clock.setSystemTime(new Date(t)); await page.evaluate(() => window.dispatchEvent(new Event("focus"))); } await page.waitForTimeout(900); };
    await page.locator("nav button").filter({ hasText: "Today" }).click(); await page.waitForTimeout(800);
    const nextName = ((await page.locator(".today-row.is-next .today-row-label").first().textContent()) ?? "").split(",")[0].trim();
    await page.locator("nav button").filter({ hasText: "Plan" }).click(); await page.waitForTimeout(700);
    await page.locator(".plan-slot").filter({ hasText: new RegExp(nextName, "i") }).first().click(); await page.waitForTimeout(500);
    await page.locator(".pick-row").filter({ hasText: "Protein cheesecake" }).first().click(); await page.waitForTimeout(500);
    await page.locator("nav button").filter({ hasText: "Today" }).click(); await page.waitForTimeout(800);
    ok(/Protein cheesecake/.test(await page.locator(".today-row.is-next").textContent()) && await page.locator(".today-row.is-next .slot-x").count() === 1, "R16: Today's next meal is the planned slice, with its cross");
    await byClock(page, nextName);
    st = await state(page);
    const eaten = st.feedback.filter((f) => f.status === "eaten" && f.meal.title === "Protein cheesecake");
    ok(eaten.length === 2 && eaten.every((f) => f.recipeId === recipe.id), "its time passes: a slice counts, linked to the cheesecake");
    const cards = cardOf(page, "Protein cheesecake");
    const n = [await cards.count(), JSON.stringify(await onMeal(page, cards.nth(0))), JSON.stringify(await onMeal(page, cards.nth(1)))];
    ok(n[0] === 2 && n.slice(1).every((x) => x === JSON.stringify({ link: 1, save: 0 })), "both cheesecake meals, opened from Today, link their recipe; no Save in My recipes " + JSON.stringify(n));
    ok(st.meals.filter((m) => m.title === "Protein cheesecake").length === 1, "no one-slice copy in My recipes");
    await page.context().close();

    // ---- a card from before: no link, but the recipe's name; and a plate that is no recipe ----
    const at = "2026-10-18T09:00:00.000Z";
    const old = { ...st.feedback.find((f) => f.status === "eaten"), id: "old1", createdAt: at }; delete old.recipeId;
    const mine = { ...old, id: "own1", meal: { ...old.meal, id: "plate1", title: "My lunch bowl" } };
    const p2 = await open({ ...seed, meals: st.meals, feedback: [old, mine] });
    await p2.goto(U + "/"); await p2.waitForTimeout(1200);
    ok((await onMeal(p2, cardOf(p2, "Protein cheesecake").first())).link === 1, "a card from before finds its recipe by name: In My recipes");
    ok((await onMeal(p2, cardOf(p2, "My lunch bowl").first())).save === 1, "a plate that is no recipe can still be saved from its meal");
    await p2.context().close();
  } catch (e) { ok(false, "walkthrough error: " + e.message.split("\n").slice(0, 3).join(" / ")); }
  ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join("; ") : ""));
  await b.close(); server.kill();
  console.log(fails.length ? `${fails.length} FAILED` : "all ok"); process.exit(fails.length ? 1 : 0);
})();
