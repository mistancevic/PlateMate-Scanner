// JOURNEY (0.2.130, DT149, board Stories101 version 2; Tester 3, UX4; Coach Milan 29 October 00:14 and 00:58 Go): "The past is
// recording what I ate. The future is planning what I will eat. In the moment is what I eat." A meal for tomorrow from Plan is
// planning: the bar says Planning Friday's dinner, the line says Planning, the main button is Put it in Friday's dinner before
// Fit and after it, there is no Make it, nothing is logged or rated. A recipe planned for Friday says Change it on the Plate. A
// day gone by on Plan lists each meal: a planned one is I ate it, at its time; Add what you ate opens the Plate, Adding
// Wednesday's lunch: no Fit, one button puts it in at the meal's time, no rating. Which day? behind the Plate's pencil makes a
// plate tomorrow's lunch.
// 0.3.157 (DT308, the meal model; Coach Milan, Go 18 November 11:14), changed by the story: the meal line is the new one (the meal, then the day, date and time; Goes into your plan. for a meal to come; the words Planning and Eaten are gone from it). Which day? is gone: the calendar behind the pencil makes a plate tomorrow's lunch, and that plate has no Put it in button. A meal opened from Plan keeps Put it in Friday's dinner, as before.
// Changed by B150 (0.3.160, board B150; Coach Milan 19 November 01:00, Go): the meal line has a small title, Meal and day, and always a pencil; the X that took the meal off is gone (the row No meal selected, behind the pencil, does it); unset it says No meal selected; a tap on a meal keeps edit mode open, and the X in the pencil's place closes it.
// Changed by B186 (0.4.18, board Stories341): each slot in the sheet Plan it is a card that says what it holds: Not eaten, Nothing planned, Now, or the meal.
// Changed by B187 (0.4.19, board Stories342): a planned meal of a day gone by counts by the clock; an open slot is Pick a meal; I ate it and Add what you ate are gone.
const doneMeal = require("./done-meal.cjs"); // DT383: the sheet stays open after a tap; Done closes it
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.items = []; seed.feedback = [];
const F = (re) => seed.foods.find((f) => re.test(f.name));
const bowl = { id: "m-bowl", title: "Skyr bowl", items: [{ id: "b1", food: F(/^Skyr/), grams: 250, locked: true }, { id: "b2", food: F(/^Oats/), grams: 40, locked: true }, { id: "b3", food: F(/^Banana/), grams: 100, locked: true }], portion: 390, savedAt: "2026-10-20T08:00:00Z", steps: ["Stir the skyr smooth.", "Top with the oats and the sliced banana."] };
seed.meals = [bowl];
const k = (m) => ({ kcal: Math.round(m.items.reduce((s, i) => s + (i.food.calories * i.grams) / 100, 0)), protein: Math.round(m.items.reduce((s, i) => s + (i.food.protein * i.grams) / 100, 0)) });
const held = { title: "Skyr bowl", source: "mine", mealId: "m-bowl", items: bowl.items, portion: 390, ...k(bowl) };
const planned = { "2026-10-28": { dinner: held }, "2026-10-30": { breakfast: held } };
const PORT = "3322", U = `http://127.0.0.1:${PORT}`;
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const fails = []; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails.push(m); };
  const errs = [];
  try {
    const page = await b.newPage({ viewport: { width: 390, height: 1400 }, deviceScaleFactor: 1 });
    page.on("pageerror", (e) => errs.push(e.message));
    await page.clock.setFixedTime(new Date("2026-10-29T12:10:00"));
    await page.addInitScript(([s, planned]) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-planned", JSON.stringify(planned)); localStorage.setItem("chefmealan-clock-from", "2026-10-01");
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-20T16:00:00Z", source: "profile" }));
      localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 85, lifestyle: { weekdays: "work", hours: "fixed", slot: "9-5", move: "sitting", meals: 3 } }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-20T16:00:00Z", consentBodyAt: "2026-10-20T16:00:00Z", declaredAt: "2026-10-20T16:00:00Z", aiConfirmedAt: "2026-10-20T16:00:00Z" }));
      localStorage.setItem("seeded", "1"); }, [seed, planned]);
    await require("./adult.cjs")(page);
    const st = () => page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
    const plannedNow = () => page.evaluate(() => JSON.parse(localStorage.getItem("chefmealan-planned")));
    const toPlan = async () => { await page.goto(U + "/"); await page.waitForTimeout(800); await page.locator("nav button").filter({ hasText: "Plan" }).click(); await page.waitForTimeout(900); };
    const day = async (re) => { await page.getByRole("tab").filter({ hasText: re }).first().click(); await page.waitForTimeout(600); };
    const addTwo = async () => { for (const name of ["Skyr", "Rice"]) { await (await require("./more.cjs")(page)).fill(name); await page.waitForTimeout(300); await page.locator(".row-food").filter({ hasText: name }).filter({ hasNot: page.locator(".pill-done") }).getByRole("button", { name: "Add", exact: true }).first().click(); await page.waitForTimeout(400); } await (await require("./more.cjs")(page)).fill(""); }; // DT308 Release 2 (0.3.155): the foods are found by name
    // planning: tomorrow's dinner
    await toPlan(); await day(/30/);
    await page.getByRole("button", { name: /^Dinner at .*pick a meal/ }).click(); await page.waitForTimeout(500);
    await page.getByRole("button", { name: /Create a new meal on the Plate/ }).click(); await page.waitForTimeout(1000);
    const bar = async () => (await page.locator(".plan-line").first().innerText()).replace(/\s+/g, " ").replace(/^\s*plan\s*/i, "");
    ok(await page.locator(".phase-bar").count() === 0 && /^Dinner Friday, 30 October, [\d:]+ Goes into your plan\.$/.test((await bar()).trim()), "DT230: no bar; changed by DT308.1: the meal line says Dinner, Friday, and that it goes into your plan: " + (await bar()).trim());
    ok(/Dinner Friday, 30 October, 20:00 Goes into your plan\./.test(await bar()) && await page.locator(".plan-line .plan-line-x").count() === 0 && await page.locator(".plan-line .plan-line-pen").count() === 1, "the line says the day and that it goes into your plan; changed by B150: with its pencil, no X");
    await addTwo();
    const primary = async () => (await page.locator(".pill-primary").allTextContents()).map((x) => x.trim());
    ok((await primary()).includes("Put it in Friday's dinner"), "the main button: Put it in Friday's dinner, before Fit");
    await page.getByRole("button", { name: /Fit to my target/ }).click(); await page.waitForTimeout(1200);
    ok((await primary()).some((x) => x === "Put it in Friday's dinner") && await page.getByRole("button", { name: /^Make it$/ }).count() === 0, "after Fit: still Put it in, no Make it");
    ok(/Planned\. It counts once its time has passed\./.test(await page.locator("main").first().textContent()), "the plate says it is planned, and when it counts");
    await page.getByRole("button", { name: "Put it in Friday's dinner" }).first().click(); await page.waitForTimeout(800);
    ok(!!(await plannedNow())["2026-10-30"]?.dinner && !(await st()).feedback.some((f) => f.slot?.date === "2026-10-30"), "Friday's dinner is planned; nothing logged, nothing to rate");
    // a recipe planned for Friday: Change it on the Plate
    await toPlan(); await day(/30/);
    await page.locator(".plan-slot-set").first().click(); await page.waitForTimeout(900);
    ok(await page.getByRole("button", { name: /^Make it$/ }).count() === 0 && await page.getByRole("button", { name: "Change it on the Plate" }).count() === 1, "a recipe for Friday: Change it on the Plate, no Make it");
    await page.getByRole("button", { name: "Change it on the Plate" }).click(); await page.waitForTimeout(1000);
    ok(/^Breakfast Friday, 30 October, [\d:]+ (Planned|In your plan|Stands in).*$|^Breakfast Friday, 30 October, [\d:]+$/.test((await bar()).trim()) && !/Goes into your plan/.test(await bar()), "it opens as Friday's breakfast, in your plan (changed by DT386): " + (await bar()).trim());
    // a day gone by
    await toPlan(); await day(/28/);
    const past = page.locator(".plan-past");
    ok(/What you ate/.test(await past.textContent()) && await past.locator(".plan-slot").filter({ hasText: "Pick a meal" }).count() === 2 && await past.locator(".plan-slot-eaten").count() === 1 && !/I ate it|Add what you ate/.test(await past.textContent()), "yesterday: two open slots; the planned dinner counts by the clock, and nothing is asked");
    let fb = (await st()).feedback;
    const at = new Date(fb[0]?.createdAt);
    ok(fb.filter((f) => f.slot?.date === "2026-10-28").length === 1 && fb[0].slot?.date === "2026-10-28" && fb[0].slot?.slotId === "dinner" && at.getDate() === 28 && at.getHours() === 20 && !fb[0].taste, "it stands on Wednesday at 20:00, nothing rated");
    ok(/Skyr bowl/.test(await page.locator(".plan-past").textContent()) && /As planned/.test(await page.locator(".plan-past").textContent()) && /Dinner, 20:00/.test(await page.locator(".plan-past").textContent()), "the day shows it as eaten at dinner");
    await past.locator(".plan-slot").filter({ hasText: "Lunch" }).click(); await page.waitForTimeout(600); await page.locator(".pick-sheet .pick-plate").click(); await page.waitForTimeout(1000);
    ok(await page.locator(".phase-bar").count() === 0 && /^Lunch Wednesday, 28 October, 13:45$/.test((await bar()).trim()), "Adding Wednesday's lunch; changed by DT308.1: the line says Lunch, Wednesday, 28 October, 13:45");
    await addTwo();
    ok(await page.getByRole("button", { name: /Fit to my target/ }).count() === 0 && await page.getByRole("button", { name: /^Make it$|Lock the recipe|How to make it ›|How to eat it ›|Lock it and cook ›|Prepare it ›|Prepare it ›|Eat it ›/ }).count() === 0, "no Fit, no Prepare it or Eat it: it is what you ate (changed by DT312, 0.3.201: it was no Make)");
    await page.getByRole("button", { name: "Put it in Wednesday's lunch, eaten" }).click(); await page.waitForTimeout(800);
    fb = (await st()).feedback;
    const lunch = fb.find((f) => f.slot?.slotId === "lunch"), la = new Date(lunch?.createdAt);
    ok(!!lunch && lunch.slot.date === "2026-10-28" && la.getDate() === 28 && la.getHours() === 13 && la.getMinutes() === 45 && !lunch.taste, "added on Wednesday at 13:45, nothing rated");
    // Which day? behind the Plate's pencil
    await page.goto(U + "/"); await page.waitForTimeout(700); await require("./chef.cjs").toPlate(page); await page.waitForTimeout(800);
    // changed by DT308.1 (0.3.157): the calendar behind the pencil took the place of Which day?: the days on top, that day's meals
    await page.locator(".plan-line .plan-line-pen").click(); await page.waitForTimeout(300);
    ok(await page.getByRole("radiogroup", { name: "Which day" }).count() === 0 && await page.locator(".meal-line-open .pcal-day").count() >= 4, "your calendar sits behind the pencil: the days on top (Which day? is gone)");
    await page.locator(".meal-line-open .pcal-day").filter({ hasText: /^Fri 30$/ }).click(); await page.waitForTimeout(300);
    ok(/Nothing planned|Planned · /.test(await page.locator(".meal-line-open .pcal-rows").innerText()), "tomorrow's meals say what is planned");
    await page.locator(".meal-line-open .pcal-row").filter({ hasText: /^\s*Lunch/ }).click(); await page.waitForTimeout(500); await doneMeal(page);
    ok(/^Lunch Friday, 30 October, [\d:]+$/.test((await bar()).trim()) && await page.locator(".meal-line-open").count() === 0, "the plate is now Friday's lunch; changed by DT371: the sheet closes and the line has no Goes into your plan.: " + (await bar()).trim());
    ok(await page.getByRole("button", { name: /^Put it in/ }).count() === 0, "a meal set with the pencil has no Put it in button; changed by B151: the pencil itself plans the plate once it has foods");
    ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join("; ") : ""));
  } catch (e) { ok(false, "walkthrough error: " + e.message); }
  await b.close(); server.kill();
  console.log(fails.length ? `${fails.length} FAILED` : "all ok"); process.exit(fails.length ? 1 : 0);
})();
