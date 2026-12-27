// DT385 (0.4.20, board Stories340; Coach Milan, Go 21 December 2026, 17:08; product model 3.10): Recipe builder has its own screen.
// One builder, two places. The Plate crafts a meal (Foods and the Plan, no steps). Recipe builder is a screen of its own in
// Recipes and crafts a recipe (Foods, Steps, Makes); it saves by itself and Done leaves; my plate does not move. A recipe is
// made from my plate by the last row of the Plate (Recipe, Make a recipe ›); the plate stays.
// Rows 3 to 7 of the board, AC1 to AC19. Stored data: the app is closed and opened again after each new write (the first food,
// a change, a step, a photo, Make a recipe, Plan it, Delete it), and a phone stored by 0.4.19 with a plate that had steps.
// SHOTS=<dir> keeps pictures.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const PORT = "3685", U = `http://127.0.0.1:${PORT}`;
const SHOTS = process.env.SHOTS || "";
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8"));
const food = (re) => seed.foods.find((f) => re.test(f.name));
const salmon = food(/^Salmon/), rice = food(/^Rice/), oats = food(/^Oats/), skyr = food(/^Skyr/);
const it = (id, f, g) => ({ id, food: structuredClone(f), grams: g, locked: false });
const PHOTO = "data:image/jpeg;base64," + fs.readFileSync(path.resolve(__dirname, "plate.jpg")).toString("base64");
// a recipe of mine with no steps and no photo, with Good for set and a count stored before 0.4.20
const bowl = { id: "r-bowl", title: "Salmon bowl", items: [it("b1", salmon, 300), it("b2", rice, 500)], portion: 400, makes: { n: 2, unit: "portions" }, savedAt: "2026-12-01T10:00:00Z", steps: [], goodFor: ["dinner"] };
const skyrOats = { id: "d-skyr", title: "Skyr oats", items: [it("s1", skyr, 200), it("s2", oats, 50)], portion: 250, savedAt: "2026-12-01T07:00:00Z" };
const card = (k, at) => ({ id: `c${k}`, meal: structuredClone(skyrOats), status: "eaten", taste: "", notes: "", createdAt: at, ate: "all", slot: { date: at.slice(0, 10), slotId: "breakfast", name: "Breakfast" } });
seed.meals = [bowl];
seed.feedback = [card(1, "2026-12-20T07:30:00+01:00"), card(2, "2026-12-19T07:30:00+01:00")];
const myPlate = [it("p1", salmon, 150), it("p2", rice, 200)];

(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = []; let ip = 0, shotN = 0;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${String(++shotN).padStart(2, "0")}-${name}.png`, fullPage: true }); };
  const open = async (url, { lang = "", width = 390, plate = [], more = {} } = {}) => {
    const s = { ...structuredClone(seed), ...structuredClone(more) }; if (!more.items) s.items = structuredClone(plate); if (more.title === undefined) s.title = "";
    const ctx = await b.newContext({ viewport: { width, height: 900 }, timezoneId: "Europe/Berlin" }); const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
    await p.clock.install({ time: new Date("2026-12-21T16:00:00+01:00") });
    await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.50.0.${++ip}` });
    await p.addInitScript(([s, lang]) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("seeded", "1"); localStorage.setItem("platemate-pilot-v1", s);
      if (lang) localStorage.setItem("chefmealan-lang", lang);
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, [JSON.stringify(s), lang]);
    await require("./adult.cjs")(p);
    await p.goto(U + url); await sleep(1600);
    const notNow = p.getByRole("button", { name: "Not now" }); if (await notNow.count()) { await notNow.first().click(); await sleep(400); }
    return { ctx, p };
  };
  const st = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  // close the app and open it again on the same phone, on the address it had
  const reopen = async (p) => { await p.reload(); await sleep(1700); };
  const main = async (p) => (await p.locator("main").innerText()).replace(/\s+/g, " ");
  const head = async (p) => (await p.locator("header.topbar h1").innerText()).trim();
  const lit = async (p) => (await p.locator("nav.bottom-nav button.active").innerText()).trim();
  const plateFoods = (s) => (s.rb ? s.rb.plate.items ?? [] : s.items).map((i) => `${i.food.name}:${Math.round(i.grams)}`).join("|");
  const addFood = async (p, name) => { await p.locator(".row-food").filter({ hasText: name }).first().getByRole("button", { name: /Add/ }).click(); await sleep(900); };
  const newRecipe = async (p) => { await p.locator("nav.bottom-nav [data-nav=\"recipes\"]").click(); await sleep(700); await p.getByRole("button", { name: /Add a recipe/ }).first().click(); await sleep(500); await p.locator(".recipe-add-menu .ra-new").click(); await sleep(1200); };
  const fits = (p, sel) => p.evaluate((sel) => [...document.querySelectorAll(sel)].every((e) => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= innerWidth + 1), sel);
  try {
    // ---- Row 3: I write a new recipe. AC1, AC2, AC3, AC4, AC14, AC15, AC16, AC18, AC19 ----
    let { ctx, p } = await open("/plate", { plate: myPlate });
    const before = plateFoods(await st(p));
    ok(/What you eat now\. Changes count for this meal only\./.test(await main(p)), "DT385 AC19: the Plate says what it is for under its name");
    ok(await p.locator(".plate-steps").count() === 0 && await p.getByRole("button", { name: /Save to My recipes/ }).count() === 0, "DT385 AC5: the Plate has no steps and no recipe card");
    await newRecipe(p); await shot(p, "3b-new");
    ok(await head(p) === "Recipe builder" && await lit(p) === "Recipes", "DT385 AC1: New recipe opens Recipe builder: its name in the top bar, Recipes lit");
    ok(/Your recipe, kept for every time\. Changes go into the recipe\./.test(await main(p)), "DT385 AC19: Recipe builder says what it is for under its name");
    ok(await p.locator(".plan-block").count() === 0 && await p.locator(".fit-top").count() === 0, "DT385 AC1: no Plan block and no Fit to my target");
    ok(/Your foods go here\./.test(await main(p)) && await p.locator(".rb-ph-food").count() === 2 && await p.locator(".rb-foods .add-more-top button").count() === 0, "DT385 AC15: one Foods block: Your foods go here over two empty rows, Add foods open with no ✕");
    ok(await p.locator(".pd-card.pd-empty .pd-empty-go").count() === 0 && await p.locator(".pd-card.pd-empty").count() === 1, "DT385 AC15: the empty PD card has no link");
    const search = p.locator(".search-strong input.plate-search").first();
    ok(await search.getAttribute("placeholder") === "Search a food, like salmon" && await p.locator(".search-strong .search-strong-icon").count() > 0, "DT385 AC16: the search has its icon and the hint Search a food, like salmon");
    ok(/Your steps go here\./.test(await main(p)) && await p.locator(".rb-ph-step").count() === 2 && await p.locator(".rb-add-steps").count() === 1, "DT385 AC18: the one empty Steps block with Add steps");
    let s = await st(p);
    ok(s.meals.length === 1 && plateFoods(s) === before, "DT385 AC2: an empty recipe is not kept; my plate waits as it was");
    await p.locator(".step-head input.title-input").first().fill("Salmon rice"); await sleep(400);
    await addFood(p, "Salmon, cooked");
    ok(/✓ Added/.test(await p.locator(".row-food").filter({ hasText: "Salmon, cooked" }).first().innerText()), "DT385: a food in Recipe builder's Add foods says Added");
    s = await st(p); let made = s.meals.find((m) => m.title === "Salmon rice");
    ok(!!made && made.items.length === 1 && !made.draft, "DT385 AC2: the first food puts the recipe in My recipes");
    await reopen(p); s = await st(p);
    ok(await head(p) === "Recipe builder" && (await p.locator(".rb-steps").count()) === 1 && s.meals.some((m) => m.title === "Salmon rice"), "DT385 AC2: closed and opened, Recipe builder opens again with the recipe");
    if (!(await p.locator(".row-food").filter({ hasText: "Rice, cooked" }).count())) { await p.getByRole("button", { name: /Add foods/ }).first().click(); await sleep(500); }
    await addFood(p, "Rice, cooked"); await p.locator(".add-more-top button").first().click().catch(() => {}); await sleep(400);
    const makes = (await p.locator(".rb-makes").innerText()).replace(/\s+/g, " ");
    ok(/Makes \d+ /.test(makes) && /Chef Mealan's count, from the foods/.test(makes) && await p.locator(".rb-makes input").count() === 0 && await p.locator(".rb-makes-pen").count() === 1, "DT385 AC14: Makes is the last line under the foods, Chef Mealan's count with a pen, no box to type in: " + makes);
    s = await st(p); made = s.meals.find((m) => m.title === "Salmon rice");
    ok(made.items.length === 2 && made.makes?.by === "chef", "DT385 AC2: every change after the first food is in My recipes, the Chef's count with it");
    await p.locator(".rb-makes-pen").click(); await sleep(300); await p.locator(".rb-makes input").fill("3"); await p.locator(".rb-makes input").press("Enter"); await sleep(700);
    ok(/Makes 3 /.test(await p.locator(".rb-makes").innerText()) && /Your count/.test(await p.locator(".rb-makes").innerText()), "DT385 AC14: the pen sets my count: Your count");
    await p.locator(".rb-add-steps").click(); await sleep(500);
    ok(await p.locator(".rb-steps .st-field").count() === 1 && await p.evaluate(() => document.activeElement?.classList.contains("st-field")), "DT385 AC18: Add steps opens the first row to type");
    ok(await p.locator(".rb-steps .st-field").first().getAttribute("data-placeholder") === "Write the first step.", "DT385 AC14: an empty step field says Write the first step.");
    await p.keyboard.type("Cook the rice."); await p.locator(".step-head").first().click(); await sleep(800);
    const under = p.locator(".st-under").first();
    ok(await under.locator(".st-add").count() === 1 && await under.locator(".st-photo").count() === 1, "DT385 AC11: + Photo beside + Add a step under the step");
    s = await st(p); made = s.meals.find((m) => m.title === "Salmon rice");
    ok(JSON.stringify(made.steps) === JSON.stringify(["Cook the rice."]) && made.makes.n === 3 && made.makes.by === undefined, "DT385 AC2: the step and my count are in the recipe");
    await reopen(p); s = await st(p);
    ok(JSON.stringify(s.meals.find((m) => m.title === "Salmon rice").steps) === JSON.stringify(["Cook the rice."]), "DT385 AC2: closed and opened, the step is kept");
    ok(plateFoods(s) === before && !s.oldPlate && s.meals.length === 2, "DT385 AC4: my plate still has Salmon and Rice; no message and no other new item in My recipes");
    await shot(p, "3f-steps");
    await p.locator(".rb-done").click(); await sleep(1200);
    ok(await head(p) === "Recipes" && /Salmon rice/.test(await main(p)) && await p.locator(".rq").count() === 1, "DT385 AC3: Done opens the recipe's page");
    s = await st(p);
    ok(!s.rb && plateFoods(s) === before && s.items.length === 2, "DT385 AC4: Done gives the Plate back as it was");
    await require("./chef.cjs").toPlate(p, 900);
    ok(/Salmon/.test(await main(p)) && await p.locator(".rb-steps").count() === 0, "DT385 AC4: the Plate shows my plate, not the recipe");
    await ctx.close();

    // ---- Row 4: I add a photo. AC11 ----
    ({ ctx, p } = await open("/my-recipes"));
    await newRecipe(p);
    await p.locator(".plate-photo-add").first().click(); await sleep(400);
    const box = p.locator(".photo-add-box");
    ok(await box.count() === 1 && /Add a photo/.test(await box.innerText()) && await box.locator(".pb-camera").count() === 1 && await box.locator(".pb-mine").count() === 1, "DT385 AC11: Add a photo opens the small box: Camera, My photos");
    ok(await box.locator(".pb-draw.pb-off").count() === 1 && /Draw one needs a food first\./.test(await box.innerText()), "DT385 AC11: with no food, Draw one is there, greyed, and the line says it needs a food first");
    await box.locator(".pb-draw").click({ force: true }); await sleep(300);
    ok(await p.locator(".photo-add-box").count() === 1, "DT385 AC11: greyed Draw one does nothing");
    await box.locator(".plate-cam-x").click(); await sleep(300);
    await addFood(p, "Salmon, cooked");
    await p.locator(".plate-photo-add").first().click(); await sleep(400);
    ok(await p.locator(".photo-add-box .pb-draw.pb-off").count() === 0 && /Chef Mealan draws it from the foods/.test(await p.locator(".photo-add-box").innerText()), "DT385 AC11: with a food, Draw one draws from the foods");
    await p.locator(".photo-add-box .pb-mine input").setInputFiles(path.resolve(__dirname, "plate.jpg")); await sleep(1500);
    s = await st(p);
    const r4 = s.meals.find((m) => m.id === s.builder?.recipeId);
    ok(!!r4 && !!(r4.photo || (r4.photos ?? [])[0] || (r4.photoSigs ?? [])[0]), "DT385 AC11: the photo I chose is the recipe's photo, kept by itself");
    await p.locator(".rb-add-steps").click(); await sleep(400); await p.keyboard.type("Fry the salmon."); await p.locator(".step-head").first().click(); await sleep(700);
    await p.locator(".st-under .st-photo").first().click(); await sleep(400);
    ok(await p.locator(".photo-add-box").count() === 1 && await p.locator(".photo-add-box .pb-draw").count() === 0, "DT385 AC11: + Photo opens the small box for that step, with no Draw one");
    await p.locator(".photo-add-box .pb-mine input").setInputFiles(path.resolve(__dirname, "plate.jpg")); await sleep(1500);
    s = await st(p); const r4b = s.meals.find((m) => m.id === s.builder?.recipeId);
    ok(((r4b.stepPics ?? []).filter(Boolean).length === 1 || (r4b.stepPicSigs ?? []).filter(Boolean).length === 1) && r4b.stepPicMeta?.[0]?.step === "Fry the salmon.", "DT385 AC11: the step's photo is the recipe's, on that step");
    await reopen(p); s = await st(p);
    ok((() => { const m = s.meals.find((m) => m.id === r4b.id); return ((m.stepPics ?? []).filter(Boolean).length === 1 || (m.stepPicSigs ?? []).filter(Boolean).length === 1) && m.stepPicMeta?.[0]?.step === "Fry the salmon."; })(), "DT385 AC11: closed and opened, the step's photo is kept");
    await ctx.close();

    // ---- Row 5: a recipe from my plate. AC5, AC6, AC19 ----
    ({ ctx, p } = await open("/plate", { plate: myPlate, more: { title: "My salmon plate", plannedAt: { date: "2026-12-21", slotId: "dinner" } } }));
    const plateBefore = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); return JSON.stringify([s.items, s.title, s.plannedAt]); });
    const row = p.locator(".recipe-row");
    ok(await row.count() === 1 && /Recipe/.test(await row.innerText()) && /Write how to make it, so you can make it again\./.test(await row.innerText()) && /Make a recipe ›/.test(await row.innerText()), "DT385 AC5: the last row of the Plate: Recipe, Write how to make it, so you can make it again (DT401), Make a recipe ›");
    await shot(p, "5a-row");
    await row.locator(".recipe-row-go").click(); await sleep(1200);
    ok(await head(p) === "Recipe builder" && await lit(p) === "Recipes", "DT385 AC5: Make a recipe › opens Recipe builder, in Recipes");
    ok(await p.locator(".step-head input.title-input").first().inputValue() === "My salmon plate" && await p.locator(".rb-steps .st-field").count() === 1, "DT385 AC5: with the plate's name and foods, and the first step open");
    s = await st(p);
    ok(s.meals.some((m) => m.title === "My salmon plate" && m.items.length === 2), "DT385 AC5: the recipe saves itself there");
    await p.locator(".rb-steps .st-field").first().click(); await p.keyboard.type("Warm the rice."); await p.locator(".step-head").first().click(); await sleep(700);
    await reopen(p);
    await p.locator(".rb-done").click(); await sleep(1000);
    await require("./chef.cjs").toPlate(p, 900);
    const plateAfter = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); return JSON.stringify([s.items, s.title, s.plannedAt]); });
    ok(plateAfter === plateBefore, "DT385 AC5: the plate is not moved or changed and counts where I planned it");
    const row2 = (await p.locator(".recipe-row").innerText()).replace(/\s+/g, " ");
    ok(/My salmon plate is in Recipes\./.test(row2) && /Open ›/.test(row2), "DT385 AC5: once made, the row says it is in Recipes (DT401), with Open ›: " + row2);
    await p.locator(".recipe-row").click(); await sleep(1000);
    ok(/My salmon plate/.test(await main(p)) && await p.locator(".rq").count() === 1, "DT385 AC5: Open › opens the recipe's page");
    await ctx.close();

    // ---- Row 6: I plan a recipe from its page. AC10, AC12, AC17, AC7 ----
    ({ ctx, p } = await open(`/my-recipes/${bowl.id}`, { plate: myPlate }));
    const page = await main(p);
    ok(await p.locator(".rq .plan-block").count() === 1 && !/What do you do with it\?/.test(page) && !/Put it on the Plate/.test(page), "DT385 AC10: the Plate's own Plan block on the recipe's page; What do you do with it? and Put it on the Plate are gone");
    ok(await p.locator(".rq-goodfor").count() === 0, "DT385 AC12: no Good for on the page");
    ok(await p.locator(".rq .plate-photo-add").count() === 1 && await p.locator(".rq-nopic").count() === 0, "DT385 AC17: with no photo the page shows the Add a photo row");
    ok(await p.locator(".rq-food .rq-food-pic").count() === 2 && /Makes 2 servings/.test(await p.locator(".rq-makes-line").innerText()) && /Your count/.test(await p.locator(".rq-makes-line").innerText()), "DT385 AC17: Foods with pictures, Makes as the last line, a count stored before 0.4.20 is Your count");
    ok(/Your steps go here\./.test(page) && await p.locator(".rq .rb-add-steps").count() === 1 && /Add steps ›/.test(await p.locator(".rq .rb-add-steps").innerText()) && await p.getByRole("button", { name: /^Prepare it/ }).count() === 0, "DT385 AC17, AC18: no steps: the empty Steps block and Add steps ›, no grey Prepare it");
    ok(/Meal/.test(await p.locator(".rq-mark").innerText()) && !/No steps yet/.test(await p.locator(".rq-mark").innerText()), "DT385 AC7, changed by DT401: with no steps the mark says Meal");
    ok(await p.locator(".rq-delete, .dl-card").count() === 0 && await p.locator(".rq-add-many").count() === 0, "DT385 AC11: the page holds no Delete recipe and no Add photos to the steps");
    await shot(p, "6a-page");
    const plateNow = plateFoods(await st(p));
    await p.locator(".rq .plan-block").click(); await sleep(600);
    ok(await p.locator(".meal-sheet").count() === 1, "DT385 AC10: Plan it opens the sheet");
    const slot = p.locator(".meal-sheet button").filter({ hasText: /Dinner/ }).first();
    await slot.click(); await sleep(700);
    const mineCard = p.locator(".meal-sheet .slot-mine");
    ok(await mineCard.count() === 1 && /Dinner/.test(await mineCard.innerText()) && /Salmon bowl/.test(await mineCard.innerText()) && /Planned/.test(await mineCard.innerText()) && await mineCard.locator(".slot-x").count() === 1, "DT385 AC10, R9: the sheet stays open and the slot is the Plate's card: what it holds, Planned, its cross");
    await mineCard.locator(".slot-x").click(); await sleep(600);
    ok(await p.locator(".meal-sheet .slot-mine").count() === 0 && await p.locator(".meal-sheet button.slot-open").filter({ hasText: /Dinner/ }).count() === 1, "DT385 AC10, R9: the cross takes it out again, in the same place");
    await p.locator(".meal-sheet button.slot-open").filter({ hasText: /Dinner/ }).first().click(); await sleep(600);
    await p.locator(".meal-sheet .meal-sheet-done button").click(); await sleep(700);
    ok(await p.locator(".rq").count() === 1 && await p.locator(".rq .plan-block.is-set").count() === 1, "DT385 AC10: Done keeps me on the recipe's page with the Plan block filled");
    const planned = await p.evaluate(() => JSON.parse(localStorage.getItem("chefmealan-planned") || localStorage.getItem("platemate-planned") || "{}"));
    const inPlan = Object.values(planned).some((d) => Object.values(d ?? {}).some((m) => m && (m.mealId === "r-bowl" || m.dishes?.some((x) => x.mealId === "r-bowl"))));
    ok(inPlan || /Dinner/.test(await p.locator(".rq .plan-block").innerText()), "DT385 AC10: the meal is in the Plan");
    ok(plateFoods(await st(p)) === plateNow, "DT385 AC10: the Plate is not touched");
    await reopen(p);
    ok(await p.locator(".rq .plan-block.is-set").count() === 1, "DT385 AC10: closed and opened, the block is still filled");
    s = await st(p);
    ok(JSON.stringify(s.meals.find((m) => m.id === "r-bowl").goodFor) === JSON.stringify(["dinner"]), "DT385 AC12: Good for stays stored");
    // Add steps › on the page opens Recipe builder with the first step open
    await p.locator(".rq .rb-add-steps").click(); await sleep(1200);
    ok(await head(p) === "Recipe builder" && await p.locator(".rb-steps .st-field").count() === 1, "DT385 AC18: Add steps › on the page opens Recipe builder with the first row open");
    await ctx.close();

    // a slot that holds another meal shows it, with its cross, and is no button for this recipe
    ({ ctx, p } = await open(`/my-recipes/${bowl.id}`, { plate: myPlate, more: { title: "My salmon plate" } }));
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); const i = structuredClone(s.items); localStorage.setItem("chefmealan-planned", JSON.stringify({ "2026-12-21": { dinner: { title: "Fish pie", kcal: 500, protein: 40, source: "plate", items: i, portion: 350 } } })); });
    await reopen(p); await p.locator(".rq .plan-block").click(); await sleep(600);
    const held = p.locator(".meal-sheet .slot-card").filter({ hasText: "Fish pie" });
    ok(await held.count() === 1 && await held.evaluate((e) => e.tagName !== "BUTTON") && await held.locator(".slot-x").count() === 1, "DT385 AC10, R9: a slot that holds another meal shows it with its cross; nothing in it is replaced");
    await ctx.close();

    // ---- AC6: Prep steps on a dish of My meals opens the same Recipe builder ----
    ({ ctx, p } = await open("/my-recipes"));
    await p.locator(".dish-tile").filter({ hasText: "Skyr oats" }).first().click(); await sleep(1100); // changed by DT401: on the Plate, then Make a recipe ›
    await p.locator(".recipe-row").click(); await sleep(1200);
    ok(await head(p) === "Recipe builder" && await p.locator(".rb-steps").count() === 1, "DT385 AC6: Prep steps opens the same Recipe builder");
    await ctx.close();

    // ---- Row 7: I delete a recipe. AC13 ----
    ({ ctx, p } = await open(`/my-recipes/${bowl.id}`));
    await p.getByRole("button", { name: "Edit recipe" }).first().click(); await sleep(1200);
    ok(await head(p) === "Recipe builder", "DT385 AC11: Edit recipe on the page opens Recipe builder");
    const del = p.locator(".rb-delete");
    ok(await del.count() === 1 && await p.locator(".rb-done-row .rb-delete + .rb-done").count() === 1, "DT385 AC13: Delete recipe on Done's row, on its left");
    await del.click(); await sleep(400);
    const ask = (await p.locator(".rb-del-ask").innerText()).replace(/\s+/g, " ");
    ok(/Delete this recipe\?/.test(ask) && /30 days/.test(ask) && /Menu, then Bin, then Restore/.test(ask) && !/Salmon bowl/.test(ask) && await p.locator(".rb-delete").count() === 0, "DT385 AC13: Chef Mealan's line in its place: the question, the bin, how to bring it back; no title: " + ask);
    await p.locator(".rb-del-x").click(); await sleep(300);
    ok(await p.locator(".rb-delete").count() === 1 && (await st(p)).meals.some((m) => m.id === "r-bowl"), "DT385 AC13: the ✕ brings the button back and keeps the recipe");
    await p.locator(".rb-delete").click(); await sleep(300); await shot(p, "7b-ask");
    await p.locator(".rb-del-it").click(); await sleep(1500);
    s = await st(p);
    const bin = await p.evaluate(() => JSON.parse(localStorage.getItem("chefmealan-bin") || "[]"));
    ok(!s.meals.some((m) => m.id === "r-bowl") && JSON.stringify(bin).includes("r-bowl"), "DT385 AC13: Delete it puts the recipe in the bin");
    ok(await head(p) === "Recipes" && !/Salmon bowl/.test(await main(p)) && !/deleted/i.test(await main(p)), "DT385 AC13: Recipes shows it gone, with no other message");
    ok(s.feedback.length === 2, "DT385 AC13: meals eaten stay in their days");
    await reopen(p);
    ok(!(await st(p)).meals.some((m) => m.id === "r-bowl"), "DT385 AC13: closed and opened, it stays in the bin");
    await ctx.close();

    // ---- AC8, data first: a phone stored by 0.4.19 with a plate that had steps (a Draft in My recipes) ----
    const draft = { id: "r-draft", title: "Lentil soup", items: [it("l1", rice, 300)], portion: 300, savedAt: "2026-12-19T10:00:00Z", steps: ["Boil the lentils."], draft: true };
    ({ ctx, p } = await open("/plate", { more: { meals: [bowl, draft], items: [it("l1", rice, 300)], title: "Lentil soup", steps: ["Boil the lentils.", "Season it."], makes: { n: 3, unit: "portions" }, builder: { door: "draft" }, draftId: "r-draft" } }));
    await sleep(800); s = await st(p);
    ok(await head(p) === "Recipe builder" && /Lentil soup/.test(await p.locator(".step-head input.title-input").first().inputValue()), "DT385 AC8: a 0.4.19 plate with steps opens in Recipe builder");
    const soup = s.meals.find((m) => m.id === "r-draft");
    ok(!!soup && JSON.stringify(soup.steps) === JSON.stringify(["Boil the lentils.", "Season it."]) && soup.makes?.n === 3, "DT385 AC8: its steps and Makes are in its recipe in My recipes");
    await p.locator(".rb-done").click(); await sleep(1000); s = await st(p);
    ok(!s.steps && !s.builder && s.items.length === 0 && s.meals.some((m) => m.id === "r-bowl" && m.goodFor) && s.meals.find((m) => m.id === "r-draft").steps.length === 2, "DT385 AC8: the Plate has no steps; every recipe is there with all it had");
    await ctx.close();

    // ---- AC9: Srpski and German at 360 px ----
    for (const lang of ["sr-Latn", "de"]) {
      ({ ctx, p } = await open("/plate", { lang, width: 360, plate: myPlate }));
      ok(await fits(p, ".recipe-row, .recipe-row *, .step-head p"), `DT385 AC9: ${lang}, the Recipe row and the purpose line fit at 360 px`);
      await p.locator(".recipe-row-go").click(); await sleep(1200);
      ok(await fits(p, ".rb-steps, .rb-steps *, .rb-makes, .rb-makes *, .rb-done-row, .rb-done-row *, .search-strong"), `DT385 AC9: ${lang}, Recipe builder's new rows fit at 360 px`);
      await shot(p, `9-${lang}`);
      await ctx.close();
    }
  } catch (e) { console.log("FAIL threw: " + (e && e.stack || e)); fail++; }
  ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.slice(0, 3).join(" | ") : ""));
  await b.close(); server.kill();
  console.log(fail ? `${fail} FAILED` : "all passed");
  process.exit(fail ? 1 : 0);
})();
