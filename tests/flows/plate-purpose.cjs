// JOURNEY INVARIANT (Milan, 18 October 2026, 12:52 to 13:06, story R11 on canvas board RS8): what the plate is for, in the
// line's section. With nothing picked, the line names the meal the clock is in, as a guess, off the plan. What is it for
// offers Exploring, the day's meals and a snack; Exploring sizes nothing; a meal picked sizes the plate for it, the line
// gives its numbers, and the meal counts as that meal by the plan on Today. The whole line opens the section; Done closes
// it. The old When is this for reads What kind of moment. Never rewrite these lines to fit a change.
// 0.3.157 (DT308, the meal model; Coach Milan, Go 18 November 11:14), changed by the story: DT308.1 and DT308.9 replace R11's line and section. No meal is guessed: the line says No meal selected. The whole line still opens the section, which is now your calendar (today's meals, a snack and Just looking as its rows, in place of the chips of What is it for); the pencil closes it; a meal tapped is set, with an X. What still holds from R11: a meal picked sizes the plate for it and counts as that meal by the plan on Today, and the moment's question reads What kind of moment.
// Changed by B150 (0.3.160, board B150; Coach Milan 19 November 01:00, Go): the meal line has a small title, Meal and day, and always a pencil; Just looking and the X that took the meal off are gone (the row No meal selected does it); a tap on a meal keeps edit mode open, and the X in the pencil's place closes it.
// Changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026, 22:19): a plate kept as it is goes by the Plate's main step to Today, where I ate it › logs it as the meal set; the Prep, Make and Eat pages are gone.
// Changed by DT364 A (0.3.218; Coach Milan 4 December 14:07, Go): the unset meal line says Choose a meal and a day, with Nothing counts until you choose. under it; the row No meal selected is gone, and a tap on the chosen meal again (.pcal-off) takes it off.
// Changed by DT371 (0.4.5, board Stories323): Meal and day on a plate you build is a sheet that closes by itself after a tap; close-meal.cjs closes the sheet or edit mode, whichever is open.
// Changed by B186 (0.4.18, board Stories341): each slot in the sheet Plan it is a card that says what it holds: Not eaten, Nothing planned, Now, or the meal.
// Changed by B187 (0.4.19, board Stories342): the planned dinner counts when 20:00 has passed; there is no I ate it.
const doneMeal = require("./done-meal.cjs"); // DT383: the sheet stays open after a tap; Done closes it
const closeMeal = require("./close-meal.cjs");
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8"));
seed.items = []; seed.meals = []; seed.feedback = []; seed.goals = { ...seed.goals, calories: 2800, protein: 180, fats: 93, carbs: 300 };
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT: "3223", GEMINI_API_KEY: "" }, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 2500));
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await b.newPage({ viewport: { width: 390, height: 900 } });
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  await page.clock.setFixedTime(new Date("2026-10-18T12:30:00"));
  await page.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
    localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "exact" }));
    localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, kitchens: ["Italian"], plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: { weekdays: "work", hours: "fixed", move: "sitting", meals: 3 } }));
    localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z" }));
    localStorage.setItem("seeded", "1"); }, seed);
  await page.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
  try {
    await require("./adult.cjs")(page);
    await page.goto("http://127.0.0.1:3223/"); await page.waitForTimeout(1200);
    await require("./chef.cjs").toPlate(page); await page.waitForTimeout(600);
    const line = async () => (await page.locator(".plan-line .meal-line-text").first().innerText()).replace(/\s+/g, " ").trim().replace(/^\s*plan\s*/i, "");
    // changed by DT308.1 and DT308.9 (0.3.157): no meal is guessed; the calendar took the place of What is it for
    ok(/^Pick a day and a time slot\b/.test(await line()), "nothing picked: the line says No meal selected; no meal is named by the clock: " + await line());
    // changed by B150 (0.3.160): the line or its pencil opens edit mode; the last row says No meal selected
    // and is marked while no meal is set; the pencil turns into an X that closes edit mode; a tap on a meal keeps it open
    await page.locator(".plan-line .meal-line-text").first().click(); await page.waitForTimeout(300);
    const rows = (await page.locator(".meal-line-open .pcal-row .slot-text > small:first-child").allTextContents()).map((t) => t.replace(/^✓\s*/, "").replace(/,.*$/, "").trim());
    ok(rows.join("|") === "Breakfast|Lunch|Dinner|Snack" && await page.locator(".for-row").count() === 0, "the whole line opens your calendar: today's meals, a snack and No meal selected: " + rows.join(", "));
    ok(await page.locator(".meal-line-open .pcal-row.on").count() === 0 && await page.locator(".meal-line-open .pcal-looking").count() === 0, "changed by DT364 A: no row is marked and there is no row No meal selected: no meal is a guess");
    ok(await page.locator(".chef-line").filter({ hasText: "What kind of moment?" }).count() === 1 && await page.locator("p.label").filter({ hasText: "When is this for?" }).count() === 0, "the moment's question reads What kind of moment?, in Chef Mealan's line (DT213)");
    ok(await page.locator(".plan-line-done").count() === 0 && await page.locator(".meal-sheet-top .plan-line-close").count() === 1, "changed by DT371: the calendar is a sheet with its ✕ in its head; no Done");
    await closeMeal(page); await page.waitForTimeout(300);
    ok(await page.locator(".meal-line-open").count() === 0 && /^Pick a day and a time slot\b/.test(await line()) && !/Make it a/.test(await page.locator("main").textContent()), "the X closes it with no meal set: not sized for a meal, and nothing offers to make it a meal");
    await page.locator(".plan-line-pen").click(); await page.waitForTimeout(300);
    await page.locator(".meal-line-open .pcal-row").filter({ hasText: /^\s*Dinner/ }).click(); await page.waitForTimeout(300); await doneMeal(page);
    ok(await page.locator(".meal-line-open").count() === 0 && await page.locator(".plan-line-x").count() === 0, "changed by DT371: the tap sets the meal and closes the sheet; no X that takes the meal off");
    await closeMeal(page); await page.waitForTimeout(300);
    ok(/^Dinner\s+\w+, \d+ \w+, \d\d:\d\d$/.test(await line()), "Dinner: the line says the meal, the day, date and time: " + await line());
    ok(await page.locator(".meal-line-open").count() === 0 && await page.locator(".plan-line-pen").count() === 1, "closed, the line keeps its pencil");
    // a plate for dinner, kept as it is, counts as dinner on Today
    await page.locator(".row-food").filter({ hasText: "Skyr, natural" }).getByRole("button", { name: /Add/ }).click(); await page.waitForTimeout(500);
    ok(await page.getByRole("button", { name: "Fit to my target" }).count() === 1 && /Dinner is about/.test(await page.locator(".plate-card").textContent()), "the plate is sized for dinner: Dinner is about, Fit to my target");
    // changed by DT312 (0.3.201): the Plate's main step, then I ate it › on Today, then How was it? › for the taste (cook-eat.cjs)
    // changed by DT371 (product model 3.0, R9): at 12:30 Dinner is ahead, so the plate is planned; a planned meal counts only
    // once I say I ate it on Today. The clock moves to 20:30 while Today shows, and Today's I ate it eats it
    { const x = page.locator(".add-more-top button").first(); if (await x.count()) { await x.click(); await page.waitForTimeout(300); } }
    await page.locator("nav button").filter({ hasText: "Today" }).click(); await page.waitForTimeout(600);
    await page.clock.setFixedTime(new Date("2026-10-18T20:30:00"));
    await page.locator("nav button").filter({ hasText: "Plan" }).click(); await page.waitForTimeout(400);
    await page.locator("nav button").filter({ hasText: "Today" }).click(); await page.waitForTimeout(800);
    await page.evaluate(() => window.dispatchEvent(new Event("focus"))); await page.waitForTimeout(1500); // B187 (0.4.19): its time has passed, so it counts by itself
    await require("./cook-eat.cjs").how(page, { taste: "Good" }); await page.waitForTimeout(600);
    if (!/today/.test(page.url())) { await page.locator("nav button").filter({ hasText: "Today" }).click(); await page.waitForTimeout(600); }
    // R5 (Milan 17:23 to 19:00, board RS13): which meal it was is its own line; By the plan is its mark
    // changed by DT373 (0.4.7): the meal is the Dinner row of Today's meals, Eaten
    if (await page.locator(".past-meal .pm-back").count()) { await page.locator(".past-meal .pm-back").first().click(); await page.waitForTimeout(600); }
    const nums = ((await page.locator(".today-meals .today-row.is-eaten").first().innerText()) || "").replace(/\s+/g, " ").trim();
    ok(/^Dinner\b/.test(nums) && /Eaten/.test(nums) && (await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).feedback.find((f) => f.status === "eaten")?.slot?.slotId)) === "dinner", "Today counts it as dinner: " + nums);
    await require("./chef.cjs").toPlate(page); await page.waitForTimeout(600);
    // changed by DT371: the plate eaten on Today is no longer the plan's, and no meal is set on it (its foods stay; slice C)
    { const st = await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1"))); ok(!st.plannedAt && st.recorded && st.recorded.live && st.recorded.cardId === st.feedback[0].id, "B187: the plate on the Plate is that dinner now; what I change on it goes on into it"); }
    ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join("; ") : ""));
  } catch (e) { ok(false, "walkthrough error: " + e.message.split("\n").slice(0, 3).join(" / ")); }
  await b.close(); server.kill();
  console.log(fail ? `${fail} FAILED` : "all ok"); process.exit(fail ? 1 : 0);
})();
