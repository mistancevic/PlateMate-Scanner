// Story DT312, one cook for every way in (0.3.201, board DT312 on canvas Page 6; Coach Milan, Go 28 November 2026, 22:19).
// The Plate ends with one filled, pinned main step: Prepare it for a plate to cook, Eat it for a plate that is ready. There
// is no Prep page, no Make page, no Prep, Make, Eat bar and no How do you want to eat it?. Every way in opens the same cook on
// Get it ready; a dish with no steps says Done there. The cook ends with How did the cooking go? and Cooked, which leads to
// Today. There the meal waits: in its meal's place when a meal was set on the Plate, on the strip when not. I ate it logs at
// once (one portion of a recipe that makes 4); with no meal set it first asks Which meal was it?. The logged meal's card has
// How was it?, which opens the meal's page with what the Eat page asked. A cooked meal that waits is asked about once, 30
// minutes after the later of its mealtime and Cooked, and is never logged by itself. The meal set on the Plate survives
// closing the app. The checks name the acceptance criteria of the board's agreement block: DT312 AC1 to AC17.
// B178 (0.3.202, board B178): after I ate it › the app is closed and opened: no red message, the meal is there (AC1, AC4, AC5).
// Changed by B187 (0.4.19, board Stories342): a dish cooked for a meal of the day ends its cook at Cooked, stands in that meal and counts by the clock; a dish cooked in no slot still has I ate it.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Put it on the Plate left the page of a recipe opened from Recipes; the recipe goes on the Plate from a slot of Today (on-plate.cjs). The steps of a new dish are written in Recipe builder, opened by the Plate's last row (rb.cjs), so AC5 and AC11 go that way; AC15, Save in My recipes from the meal's page, is a dish cooked with no steps written.
// Changed by DT393 (0.4.27, board Stories350; product model 3.13): the tag beside Plate names the slot and its day; in no slot there is no tag.
// Changed by DT375 (0.4.36, board Stories356): after Cooked and before the meal's time its card says Cooked, not Planned.
const doneMeal = require("./done-meal.cjs"); // DT383: the sheet stays open after a tap; Done closes it
const { chromium } = require("playwright");
const CE = require("./cook-eat.cjs");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const PORT = "3587", U = `http://127.0.0.1:${PORT}`;
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.items = []; seed.title = "";
const food = (id, name, calories, protein, carbs, fats, fiber, extra = {}) => ({ ...seed.foods[0], id, name, brand: "", source: "label", calories, protein, carbs, fats, fiber, photo: undefined, photos: undefined, table: undefined, icon: undefined, places: [], ...extra });
const Q = food("q", "Körniger Frischkäse Tworog 2,5% Fett", 100, 12, 3, 4.5, 0, { barcode: "4056489000001" }), P = food("p", "Frischer Blätterteig", 400, 6, 36, 25, 1.5, { barcode: "4056489000002" }),
  E = food("e", "Eggs", 143, 12.6, 0.7, 9.5, 0, { source: "Reference table", refId: "egg" }), F = food("f", "Feta Leicht", 180, 17, 1, 12, 0, { barcode: "4056489000003" });
const it = (id, f, g, part) => ({ id, food: f, grams: g, locked: false, ...(part ? { part } : {}) });
const burek = { id: "m-burek", title: "Lazy Burek", kitchen: "Balkan", items: [it("a", Q, 250, "Filling"), it("b", P, 375, "Base"), it("d", E, 122, "Filling"), it("h", F, 150, "Filling")], makes: { n: 4, unit: "portions" }, portion: 224, savedAt: "2026-11-23T16:00:00Z",
  steps: ["Mix 250 g Körniger Frischkäse, 122 g eggs and 150 g Feta Leicht.", "Lay out 375 g Frischer Blätterteig, spread the filling, roll it up.", "Bake at 200 °C for 25 minutes."] };
const omelette = { id: "m-om", title: "Feta omelette", kitchen: "Balkan", items: [it("o1", E, 122), it("o2", F, 50)], portion: 172, savedAt: "2026-11-20T08:00:00Z", steps: ["Whisk 2 eggs with 50 g Feta Leicht.", "Cook in a hot pan for 4 minutes."] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await sleep(500); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const fails = [], errs = [];
  const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails.push(m); };
  // Thursday 26 November 2026, 12:10 in Berlin, the day and the time the board DT312 is drawn on; three meals (07:30, 13:45, 20:00)
  const open = async (url, time = "2026-11-26T12:10:00+01:00") => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, timezoneId: "Europe/Berlin" }); const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
    await p.clock.install({ time: new Date(time) });
    await p.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
      localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: { weekdays: "work", hours: "fixed", move: "sitting", meals: 3 } }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: false, adultAt: "2026-10-06T09:00:00Z" }));
      localStorage.setItem("seeded", "1"); }, { ...seed, foods: [...seed.foods, Q, P, E, F], meals: [burek, omelette], feedback: [] });
    await p.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await p.route("**/api/dish", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ makesIt: true, why: "", around: "", betterAs: "meal", holds: "" }) }));
    await p.route("**/api/members/foods**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, foods: [] }) }));
    await p.goto(U + url); await p.waitForTimeout(1800);
    return p;
  };
  const st = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  const main = async (p) => ((await p.locator("main").innerText()) ?? "").replace(/\s+/g, " ");
  const body = async (p) => ((await p.locator("body").innerText()) ?? "").replace(/\s+/g, " ");
  const tab = async (p, name) => { if (name === "Plate") return require("./chef.cjs").toPlate(p, 900); /* changed by DT370 */ await p.locator("nav button").filter({ hasText: name }).click(); await p.waitForTimeout(900); };
  const tap = async (p, name) => { await p.getByRole("button", { name }).first().click(); await p.waitForTimeout(1100); };
  const addFood = async (p, n) => { await (await require("./more.cjs")(p)).fill(n); await p.waitForTimeout(500); await p.locator(".row-food").filter({ hasText: n }).first().getByRole("button", { name: /Add/ }).click(); await p.waitForTimeout(700); };
  const closeMore = async (p) => { const x = p.locator(".add-more-top button").first(); if (await x.count()) { await x.click(); await p.waitForTimeout(300); } };
  const setMeal = async (p, meal) => { await p.locator(".plan-line-pen").click(); await p.waitForTimeout(400); await p.locator(".meal-line-open .pcal-row").filter({ hasText: new RegExp("^\\s*(✓\\s*)?" + meal) }).first().click(); await p.waitForTimeout(600); await doneMeal(p); };
  // the Plate's main step: the one filled, pinned button
  // changed by DT364 B (0.3.219): a plate with steps is a recipe; its end is Save to My recipes and Prepare it › (.rb-prepare)
  const mainStep = (p) => p.locator(".plate-card > .plate-end > .prepare-it.pill-primary, .plate-card > .ways-out-col > .pill-primary, .plate-end-recipe .rb-prepare").first();
  const box = (p, loc) => loc.evaluate((e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e), nav = document.querySelector("nav").getBoundingClientRect(); return { h: Math.round(r.height), top: Math.round(r.top), bottom: Math.round(r.bottom), radius: parseFloat(cs.borderTopLeftRadius), pos: cs.position, weight: cs.fontWeight, left: Math.round(r.left), navTop: Math.round(nav.top), filled: e.classList.contains("pill-primary") }; });
  const gone = async (p) => { const t = await body(p); return await p.locator(".phase-bar").count() === 0 && !/How do you want to eat it|Lock it and cook|Prepare it(?! ›)|Make it this way|Cooked\. Next: Eat|Eat: how was it/.test(t); }; // DT346 (0.3.210): Prepare it › is the main step again
  const buttonsOnly = async (p) => { const x = p.getByRole("button", { name: "Buttons only" }); if (await x.count()) { await x.first().click(); await p.waitForTimeout(400); } };
  const toEnd = async (p) => { for (let i = 0; i < 25 && !(await p.locator(".cook-to-eat").count()); i++) { const s1 = p.getByRole("button", { name: /Step 1 ›/ }).first(); if (await s1.count()) await s1.click(); else await p.locator(".cook-mode").getByRole("button", { name: /^Next ›|^Done/ }).first().click(); await p.waitForTimeout(350); } };
  const grams = (f) => Math.round(f.meal.items.reduce((n, i) => n + i.grams, 0));
  try {
    // ---- AC1, AC3, AC4, AC6, AC8, AC10, AC13, AC14, AC15, AC17: Lazy Burek from My recipes, lunch set on the Plate ----
    let p = await open("/my-recipes/m-burek"); await require("./on-plate.cjs")(p); await setMeal(p, "Lunch");
    let ms = mainStep(p);
    ok((await ms.innerText()).trim() === "Prepare it ›" && (await box(p, ms)).filled && !/Prepare it(?! ›)/.test(await body(p)), "DT312 AC1: Lazy Burek from My recipes: the Plate's one filled button says Prepare it ›, and there is no Prepare it");
    ok(await p.locator(".mk-on-plate").count() === 1 && /What you make/.test(await main(p)) && await p.locator(".in-steps-plate").count() === 1, "DT312 AC1: What you make and the recipe's steps are on the Plate");
    const b0 = await box(p, ms); await p.mouse.wheel(0, 900); await p.waitForTimeout(400); const b1 = await box(p, ms); await p.mouse.wheel(0, 2500); await p.waitForTimeout(400); const b2 = await box(p, ms);
    ok(await p.evaluate(() => document.documentElement.scrollHeight > innerHeight + 300) && b0.pos === "fixed" && b0.top === b1.top && b1.top === b2.top && b0.bottom <= b0.navTop && b0.navTop - b0.bottom <= 16, `DT312 AC3: the Plate is longer than the screen, and the main step stays above the tab bar while I scroll (${b0.navTop - b0.bottom} px above it)`);
    ok(b0.h === 48 && b0.radius === 14 && b0.weight === "700" && b0.left === 16, `DT312 AC3: it is 48 px high with 14 px corners, weight 700, 16 px from the side (${b0.h}, ${b0.radius}, ${b0.weight}, ${b0.left})`);
    await ms.click(); await p.waitForTimeout(1300);
    ok(await gone(p), "DT312 AC4: its main step opens no Prep page, no Make page, no Prep, Make, Eat bar and no How do you want to eat it?");
    ok(await p.locator(".cook-mode").count() === 1 && await p.locator(".cook-ready").count() === 1 && /Get it ready/i.test(await body(p)), "DT312 AC6: Prepare it on the Plate opens the cook on Get it ready");
    await buttonsOnly(p); await toEnd(p);
    ok(/How did the cooking go\?/.test(await body(p)) && (await p.locator(".cook-to-eat").innerText()).trim() === "Cooked ›" && await p.locator(".cook-went").count() === 1, "DT312 AC8: after the last step: How did the cooking go? and Cooked ›");
    await p.locator(".cook-to-eat").click(); await p.waitForTimeout(1500);
    let card = p.locator(".today-meals .today-row").filter({ hasText: /^Lunch/ }).first(), by = await st(p);
    ok(await p.locator("nav button.on, nav button[aria-current]").filter({ hasText: "Today" }).count() >= 1 || /\/(today)?$/.test(new URL(p.url()).pathname), "DT312 AC8: Cooked › takes me to Today");
    ok(await card.count() === 1 && /Lunch, 13:45/.test(await card.innerText()) && /Lazy Burek/.test(await card.innerText()) && /Cooked · /.test(await card.innerText()) && !/I ate it|ready to eat/.test(await card.innerText()) && by.feedback.length === 1 && by.feedback[0].slot.slotId === "lunch" && !by.cook, "DT312 AC10, changed by B187: lunch was set: Today shows Lazy Burek in lunch's place, one meal, with no I ate it (Cooked since DT375)");
    ok(await p.locator(".cook-strip, .open-cook").count() === 0, "DT312 AC10: with its meal's place on Today, the strip is not drawn there");
    ok((await box(p, card.locator(".slot-x"))).h >= 44, "B187: its cross is at least 44 px high");
    // AC17: the app is closed and opened
    await p.reload(); await p.waitForTimeout(1800); card = p.locator(".today-meals .today-row").filter({ hasText: /^Lunch/ }).first();
    ok(await card.count() === 1 && /Lunch, 13:45/.test(await card.innerText()) && /Lazy Burek/.test(await card.innerText()), "DT312 AC17: the app closed and opened: Today still shows it in lunch's place");
    await CE.byClock(p); await p.waitForTimeout(900);
    let s = await st(p), f = s.feedback.find((x) => x.status === "eaten");
    ok(!!f && f.slot?.slotId === "lunch" && await p.locator(".pcal").count() === 0 && !/Which meal was it/.test(await body(p)), "DT312 AC17: nothing asks Which meal was it?: it is lunch");
    ok(!!f && grams(f) === 224 && s.feedback.filter((x) => x.status === "eaten").length === 1, `DT312 AC13: logged at once in lunch's place; a recipe that makes 4 is logged as one portion (${f ? grams(f) : "none"} g of 897)`);
    ok(/Today/.test(await p.locator("nav button.on, nav [aria-current]").first().innerText().catch(() => "Today")) && await p.locator(".cook-mode").count() === 0 && await gone(p) && !s.cook?.inView, "DT312 AC13: with no page between: I am on Today");
    // changed by DT373 (0.4.7, board Stories325; Coach Milan's Go, 12 December 2026, 14:48, point 3): How was it? left the
    // eaten meal's row on Today and stays on the meal, opened from the row: Change it asks How was it? while no taste is given
    const eatenRow = () => p.locator(".today-meals .today-row.is-eaten").first();
    ok(await eatenRow().count() === 1 && await p.locator(".meal-how").count() === 0 && (await box(p, eatenRow())).h >= 44, "DT312 AC14, DT373: the logged meal is a row of Today's meals (at least 44 px high), with no How was it? on it");
    // B178 (0.3.202, board B178; Coach Milan, Go 29 November 2026, 11:58): the app closed and opened after I ate it ›
    await p.reload(); await p.waitForTimeout(1800); s = await st(p);
    ok(!/could not be read/.test(await body(p)) && s.feedback.filter((x) => x.status === "eaten").length === 1 && s.feedback[0].taste === "", "B178 AC1: I ate it ›, the app closed and opened: no red message, the lunch is there, stored with the empty taste");
    ok(await eatenRow().count() === 1 && /Lazy Burek/.test(await eatenRow().innerText()), "B178 AC4: its row is still there");
    await CE.how(p, { open: true });
    ok((await p.locator(".pm-form-title").innerText()).trim() === "How was it?" && (await p.locator(".pm-save-changes").innerText()).trim() === "Save", "DT312 AC14: it opens the meal's page with the title How was it? and Save");
    ok(/of 4 portions made/.test(await main(p)) && (await p.locator(".pm-count:not(.pm-made) > b").innerText()).trim() === "1", "DT312 AC15, as B176 (0.3.209) asks it: I ate 1, of 4 portions made");
    await p.getByRole("button", { name: "One more", exact: true }).click(); await p.waitForTimeout(300);
    ok(/1,0\d\d kcal|1,1\d\d kcal/.test(await p.locator(".pm-ate-kcal").innerText()), "DT312 AC15: two portions: the kcal number has its comma (" + (await p.locator(".pm-ate-kcal").innerText()).trim() + ")");
    await p.getByRole("button", { name: "Good", exact: true }).click(); await p.locator(".pm-save-changes").click(); await p.waitForTimeout(1200);
    s = await st(p); f = s.feedback.find((x) => x.status === "eaten");
    ok(!!f && Math.abs(grams(f) - 449) <= 1 && !!f.taste, `DT312 AC15: Save: two portions (${f ? grams(f) : "none"} g) and the taste are on the meal`);
    await p.context().close();

    // ---- AC6: the same cook from the recipe's page ----
    p = await open("/my-recipes/m-burek");
    await p.locator(".rq-steps").getByRole("button", { name: "Prepare it" }).click(); await p.waitForTimeout(1600);
    ok(await p.locator(".cook-mode").count() === 1 && await p.locator(".cook-ready").count() === 1 && await gone(p), "DT312 AC6: Prepare it on Lazy Burek's page in My recipes opens the same cook on Get it ready");
    // ---- AC9: leaving the cook on step 1 of 3 ----
    await buttonsOnly(p); await require("./ready.cjs")(p); await p.waitForTimeout(600);
    ok(/STEP 1|Step 1/.test(await p.locator(".cook-mode").innerText()), "DT312 AC9, given: I am on step 1 of 3");
    await p.getByRole("button", { name: "✕ Close" }).click(); await p.waitForTimeout(1300);
    // changed by DT379 (0.4.14, AC8): closing leads back to the recipe's page, where the cook was started; Today says where it stands
    ok(await p.locator(".cook-mode").count() === 0 && /\/my-recipes/.test(p.url()), "DT379 AC8: closing the cook leads back to the recipe");
    await p.locator("nav button").filter({ hasText: "Today" }).first().click(); await p.waitForTimeout(800);
    let strip = p.locator(".cook-strip, .open-cook");
    ok(await p.locator(".cook-mode").count() === 0 && await strip.count() === 1 && /Cooking now/.test(await strip.innerText()) && /step 1 of 3/.test(await strip.innerText()) && /Go on ›/.test(await strip.innerText()) && /Your day|Today/.test(await body(p)) && await gone(p), "DT312 AC9: Today says Cooking now with Go on ›");
    await strip.locator(".cs-main, .open-go").click(); await p.waitForTimeout(1400);
    ok(await p.locator(".cook-mode").count() === 1 && await gone(p), "DT312 AC9: Go on › opens the cook again, with no page between");
    await require("./ready.cjs")(p);
    ok(/STEP 1|Step 1/.test(await p.locator(".cook-mode").innerText()) && /Mix 250 g/.test(await p.locator(".cook-mode").innerText()), "DT312 AC9: on step 1 again");
    await p.context().close();

    // ---- AC1, AC5, AC6, AC7, AC11, AC15: a new dish, eggs and salmon, no meal set ----
    p = await open("/plate"); await addFood(p, "Eggs"); await addFood(p, "Salmon"); await closeMore(p);
    ms = mainStep(p);
    ok((await ms.innerText()).trim() === "Prepare it ›", "DT312 AC1: a new dish to cook (eggs and salmon): Prepare it ›");
    // AC7 first: no steps written
    await ms.click(); await p.waitForTimeout(1300); await buttonsOnly(p);
    const done = p.locator(".cook-ready").getByRole("button", { name: "Done ›" });
    ok(await p.locator(".cook-ready").count() === 1 && await done.count() >= 1 && !/Step 1/.test(await p.locator(".cook-ready").innerText()), "DT312 AC7: a dish with no steps written: the cook's button on Get it ready says Done ›, not Step 1");
    await done.first().click(); await p.waitForTimeout(600);
    ok(await p.locator(".cook-to-eat").count() === 1 && /How did the cooking go\?/.test(await body(p)), "DT312 AC7: Done › leads to the cook's end");
    await p.getByRole("button", { name: "✕ Close" }).click(); await p.waitForTimeout(1200);
    await p.context().close();
    p = await open("/plate"); await addFood(p, "Eggs"); await addFood(p, "Salmon"); await closeMore(p);
    ok((await box(p, mainStep(p))).pos !== "fixed", "DT312 AC3, changed by DT371 (Coach Milan 12 December 08:14): Prepare it › for a new dish sits in the flow, not pinned");
    const RB = require("./rb.cjs"); await RB.make(p);
    await RB.write(p, ["Fry the salmon for 3 minutes on each side.", "Scramble the eggs next to it.", "Put both on a warm plate.", "Salt at the table."]);
    const stepsCard = p.locator(".rb-steps"), rbBtn = await p.locator(".rb-prepare").evaluate((e) => getComputedStyle(e).position);
    ok(rbBtn !== "fixed", "DT312 AC3, changed by DT385: Prepare it in Recipe builder is not pinned, so nothing covers the field I type the steps in");
    ok(await RB.isOpen(p) && await stepsCard.locator(".st-field").count() === 4 && /Fry the salmon for 3 minutes on each side\./.test(await stepsCard.innerText()) && /Salt at the table\./.test(await stepsCard.innerText()) && await gone(p), "DT312 AC5, changed by DT385: the four steps I wrote show in Recipe builder's steps editor");
    let s0 = await st(p); const made = s0.meals.find((m) => m.fromPlate);
    ok(!!made && !made.draft && made.steps.length === 4 && s0.meals.length === 3 && s0.rb.plate.items.length === 2, "DT385 AC5: the recipe is in My recipes once, with its four steps; my plate waits as it was");
    await RB.prepare(p);
    ok(await p.locator(".cook-mode").count() === 1 && await p.locator(".cook-ready").count() === 1 && await gone(p), "DT312 AC6: the same cook on Get it ready for a new dish");
    await buttonsOnly(p); await toEnd(p); await p.locator(".cook-to-eat").click(); await p.waitForTimeout(1500);
    strip = p.locator(".cook-strip, .open-cook");
    ok(await p.locator(".next-cook").count() === 0 && await strip.count() === 1 && /Ready to eat/.test(await strip.innerText()) && /I ate it/.test(await strip.innerText()), "DT312 AC11, B177: no meal was set: Today shows it in Open, Ready to eat, with I ate it");
    await strip.locator(".cs-main, .open-go").click(); await p.waitForTimeout(1500);
    // B177 (0.3.214): Which meal was it? is asked in the line on Today
    ok(/Which meal was it\?/.test(await body(p)) && await p.locator(".open-which .pcal-row").count() >= 3 && (await st(p)).feedback.length === 0, "DT312 AC11, B177 AC8: I ate it asks Which meal was it? in its line, before it logs");
    await p.locator(".open-which .pcal-row").filter({ hasText: /Lunch/ }).first().click(); await p.waitForTimeout(2200); await doneMeal(p);
    s = await st(p); f = s.feedback.find((x) => x.status === "eaten");
    ok(!!f && f.slot?.slotId === "lunch" && f.meal.items.length === 2 && f.recipeId === made.id && s.meals.length === 3 && !s.meals.some((m) => m.draft), "DT312 AC11, changed by DT385: a tap on Lunch logs it as lunch, as a meal of the recipe I made; My recipes holds it once");
    await p.reload(); await p.waitForTimeout(1800); s = await st(p);
    ok(!/could not be read/.test(await body(p)) && s.feedback.filter((x) => x.status === "eaten").length === 1 && s.feedback[0].taste === "" && await p.locator(".today-meals .today-row.is-eaten").count() === 1, "B178 AC5: logged from the strip with Which meal was it?, the app closed and opened: no red message, the meal is there");
    await p.context().close();

    // ---- AC15: a new dish cooked with no steps written, and its meal's page ----
    p = await open("/plate"); await addFood(p, "Eggs"); await addFood(p, "Salmon"); await closeMore(p); await setMeal(p, "Lunch");
    await mainStep(p).click(); await p.waitForTimeout(1300); await buttonsOnly(p);
    await p.locator(".cook-ready").getByRole("button", { name: "Done ›" }).first().click(); await p.waitForTimeout(600);
    await p.locator(".cook-to-eat").click(); await p.waitForTimeout(1500); await CE.byClock(p); await p.waitForTimeout(600);
    await CE.how(p, { open: true });
    ok(/Save in My recipes/.test(await main(p)) && await p.getByRole("button", { name: "Yes, save it" }).count() === 1, "DT312 AC15: a new dish: the meal's page offers Save in My recipes");
    await p.getByRole("button", { name: "Yes, save it" }).click(); await p.waitForTimeout(300); await p.getByRole("button", { name: /It makes more than one/ }).click(); await p.waitForTimeout(300);
    ok(await p.locator(".pm-makes input").count() === 2 && /It makes/.test(await p.locator(".pm-makes").innerText()), "DT312 AC15: with It makes N");
    await p.locator(".pm-makes input").first().fill("2"); await p.getByRole("button", { name: "Good", exact: true }).click(); await p.locator(".pm-save-changes").click(); await p.waitForTimeout(1300);
    s = await st(p); const kept = s.meals.find((m) => !["m-burek", "m-om"].includes(m.id));
    ok(!!kept && kept.makes?.n === 2 && kept.items.length === 2 && !kept.draft && s.meals.length === 3, "DT312 AC15: Save: the dish is in My recipes once, and it makes 2");
    await p.context().close();

    // ---- AC2, AC12: skyr and a banana, nothing to cook ----
    p = await open("/plate"); await addFood(p, "Skyr"); await addFood(p, "Banana"); await closeMore(p);
    // changed by DT371 (0.4.5, board Stories323, AC1): nothing to cook, so there is no main step and no Eat it; the pencil
    // eats it in its meal (plate-saves.cjs)
    ok(await mainStep(p).count() === 0 && !/Eat it/.test(await body(p)) && await p.locator(".plate-steps").count() === 0 && await p.locator(".meal-line .plan-line-pen").count() === 1, "DT312 AC2, AC12, changed by DT371: nothing to cook and no steps (skyr and a banana): no main step, no Eat it; the pencil sets its meal");
    await p.context().close();

    // ---- AC15: Feta omelette changed for one plate ----
    p = await open("/my-recipes/m-om"); await require("./on-plate.cjs")(p); await setMeal(p, "Lunch");
    const g = p.getByLabel(/Grams of Feta/i).first(); await g.fill("80"); await g.press("Enter"); await p.waitForTimeout(800);
    await mainStep(p).click(); await p.waitForTimeout(1300); await buttonsOnly(p); await toEnd(p); await p.locator(".cook-to-eat").click(); await p.waitForTimeout(1500);
    await CE.byClock(p); await p.waitForTimeout(600);
    await CE.how(p, { open: true });
    ok(await p.getByRole("button", { name: "Update my recipe" }).count() === 1 && await p.getByRole("button", { name: "Save as a new recipe" }).count() === 1 && await p.getByRole("button", { name: "Only this time" }).count() === 1, "DT312 AC15: a changed recipe for one plate asks Update my recipe, Save as a new recipe or Only this time");
    await p.getByRole("button", { name: "Update my recipe" }).click(); await p.getByRole("button", { name: "Good", exact: true }).click(); await p.locator(".pm-save-changes").click(); await p.waitForTimeout(1300);
    s = await st(p);
    ok(s.meals.find((m) => m.id === "m-om").items.find((i) => i.food.id === "f").grams === 80, "DT312 AC15: Update my recipe: Feta omelette now has 80 g of feta");
    await p.context().close();

    // ---- AC16, changed by B187: a meal cooked for Lunch, 13:45, at 12:10: it stands as planned, counts at 13:45, and nothing is asked ----
    const asks = /I ate it|Did you eat|Not yet|Not after all/;
    p = await open("/my-recipes/m-burek"); await require("./on-plate.cjs")(p); await setMeal(p, "Lunch");
    await mainStep(p).click(); await p.waitForTimeout(1300); await buttonsOnly(p); await toEnd(p); await p.locator(".cook-to-eat").click(); await p.waitForTimeout(1500);
    const lunch = p.locator(".today-meals .today-row").filter({ hasText: /^Lunch/ });
    ok(/Lazy Burek/.test(await lunch.innerText()) && /Cooked · /.test(await lunch.innerText()) && (await st(p)).feedback.every((x) => x.status === "prepared") && !asks.test(await body(p)), "B187 AC6: at 12:10, cooked: Lunch says Cooked (DT375; it was Planned), nothing counts yet, and nothing is asked");
    for (const t of ["13:46", "14:15", "18:00"]) { await p.clock.setSystemTime(new Date(`2026-11-26T${t}:00+01:00`)); await p.evaluate(() => window.dispatchEvent(new Event("focus"))); await p.waitForTimeout(600); await tab(p, "Plan"); await tab(p, "Today");
      ok(await lunch.count() === 1 && /As planned · /.test(await lunch.innerText()) && (await st(p)).feedback.length === 1 && !asks.test(await body(p)), `B187 AC5: ${t}: Lunch counts once, As planned, and nothing is asked`); }
    // the cross, in the place of Not after all
    await lunch.locator(".slot-x").click(); await p.waitForTimeout(1200);
    s = await st(p);
    ok(!s.cook && s.feedback.filter((x) => x.status === "eaten").length === 0 && /Pick a meal/.test(await lunch.innerText()) && await p.locator(".cook-mode").count() === 0, "B187 AC3: the cross: Lunch is open, nothing counts, and I stay on Today");
    ok(s.feedback.some((x) => x.status === "not-used" && /Lazy Burek/.test(x.meal.title)), "DT312 AC16: the dish is kept as not used, as a meal not used was kept before");
    await p.context().close();

    // ---- AC18: Srpski and German: the new words, on the way from the Plate to the logged meal ----
    const L = { "sr-Latn": { start: "Pripremi ›", cooked: "Skuvano ›", planned: "Skuvano · ", clock: "Kako je planirano", how: "Kakav je bio? ›", eat: "Jedi ›", done: "Gotovo ›" },
      de: { start: "Zubereiten ›", cooked: "Gekocht ›", planned: "Gekocht · ", clock: "Wie geplant", how: "Wie war es? ›", eat: "Jetzt essen ›", done: "Fertig ›" } };
    const EN = /Prepare it ›|Eat it ›|Cooked ›|Ready to eat|I ate it|How was it\?|Not yet|Not after all|Did you eat|Planned|Cooked|As planned|Which meal was it|Nothing is logged/;
    for (const [lang, x] of Object.entries(L)) {
      p = await open("/my-recipes/m-burek"); await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.reload(); await p.waitForTimeout(1800);
      await require("./on-plate.cjs")(p); await setMeal(p, lang === "de" ? "Mittag" : "Ru");
      const seen = [];
      ms = mainStep(p); seen.push((await ms.innerText()).trim()); const okStart = seen[0] === x.start;
      await ms.click(); await p.waitForTimeout(1300);
      { const only = p.locator(".cook-ask button").last(); if (await only.count()) { await only.click(); await p.waitForTimeout(400); } }
      for (let i = 0; i < 30 && !(await p.locator(".cook-to-eat").count()); i++) { const r1 = p.locator(".cook-ready .pill-primary, .cook-ready .cook-ready-skip").first(); if (await r1.count()) await r1.click(); else await p.locator(".cook-mode .pill-primary").first().click(); await p.waitForTimeout(350); }
      const cookedT = (await p.locator(".cook-to-eat").innerText()).trim(), endT = await p.locator(".cook-mode").innerText();
      await p.locator(".cook-to-eat").click(); await p.waitForTimeout(1500);
      // changed by B187: Lunch stands as planned, counts at its time, and nothing is asked
      const lunchRow = p.locator(".today-meals .today-row").nth(1), cardT = await lunchRow.innerText();
      await p.clock.setSystemTime(new Date("2026-11-26T14:30:00+01:00")); await p.evaluate(() => window.dispatchEvent(new Event("focus"))); await p.waitForTimeout(600); await p.locator("nav button").nth(1).click(); await p.waitForTimeout(700); await p.locator("nav button").first().click(); await p.waitForTimeout(900);
      const askT = await lunchRow.innerText(), asked = await p.locator(".eat-ask, .open-ask, .open-block").count();
      await CE.how(p, { open: true });
      const howT = (await p.locator(".pm-form-title").innerText()).trim() + " ›";
      const pageT = await p.locator(".pm-form").innerText();
      ok(okStart && cookedT === x.cooked && cardT.includes(x.planned) && askT.includes(x.clock) && !asked && howT === x.how, `DT312 AC18, changed by B187, ${lang}: Prepare it, Cooked, the card after it (Cooked since DT375), As planned and How was it? are in the language: ${[seen[0], cookedT, x.planned, x.clock, howT].join(" | ")}`);
      ok(!EN.test(endT) && !EN.test(cardT) && askT.length > 20 && !EN.test(askT) && !EN.test(pageT), `DT312 AC18, ${lang}: no new English line on the cook's end, Today's card, the meal once it counts, or the meal's page: ` + askT.replace(/\s+/g, " ").slice(0, 90));
      await p.context().close();
      p = await open("/plate"); await p.evaluate((l) => { localStorage.setItem("chefmealan-lang", l); const st0 = JSON.parse(localStorage.getItem("platemate-pilot-v1")); const sk = st0.foods.find((f) => /Skyr/.test(f.name)); localStorage.setItem("platemate-pilot-v1", JSON.stringify({ ...st0, items: [{ id: "sk1", food: sk, grams: 200, locked: false }], title: "" })); }, lang); await p.reload(); await p.waitForTimeout(1800);
      ok(await mainStep(p).count() === 0 && await p.locator(".meal-line").count() === 1, `DT312 AC18, changed by DT371, ${lang}: a plate ready to eat has no Eat it in any language`);
      await p.context().close();
    }
    ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.slice(0, 3).join(" | ") : ""));
  } catch (e) { ok(false, "walkthrough error: " + (e && e.message)); }
  finally { await b.close(); server.kill(); process.exit(fails.length ? 1 : 0); }
})();
