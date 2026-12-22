// JOURNEY INVARIANT (Milan, 18 October 2026, 17:23 to 19:00, story R5 on canvas board RS13): Today is the day against the plan.
// On top, today against your goal: PD, kcal and protein eaten of the target (fat and carbs say at least when a food has no value).
// Under it, by time and importance: what comes next, with its one main action (the next meal, or Plan tomorrow when the day's
// meals are done); the batch as a way to eat it, where I ate one asks which meal it is; the plan; today's meals newest first, each
// with which meal it was, its numbers and its recipe, no foods. Never rewrite these lines to fit a change.
// Changed by story R16 (Milan 21:56 to 22:11, board RS15): Today follows the plan and the calendar, not what is left of a batch.
// No batch block; a planned meal shows in what comes next, with its picture, and I ate it logs it in one tap.
// Changed by story DS rule D (Milan 07:06 to 07:30, boards DS1 and DS2): Today has no wide button. A next meal with nothing
// planned is a card with Pick a meal and Make it on the Plate; late in the day the Tomorrow card opens tomorrow's plan.
// Changed by story DS4 F (Milan 08:33 to 08:58, board DS4): fat and carbs no longer say at least inside the number. A plus
// on the number, and one note under the numbers names the foods with no value; a food in your foods opens there.
// Changed by story DS6 J and L (Milan 10:21 to 11:26, board DS6): the note says why the plus, in a full sentence; Log a meal
// sits in Today's meals, not in Next.
// 0.3.157 (DT308, the meal model; Coach Milan, Go 18 November 11:14), changed by the story: no meal is guessed, so Save on Eat asks for the meal; this walkthrough taps the marked one (eat-save.cjs).
// Changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026, 22:19): the slice is cooked in the one cook and logged with I ate it › on Today (cook-eat.cjs); the Prep, Make and Eat pages are gone.
// Changed by DT372 (0.4.6, board Stories324): the tiles Recipe photo and Recipe link left the Plate; the recipe comes in from the Chef, A recipe, is read on Recipes and saved, then Put it on the Plate (recipe-in.cjs).
// Changed by B187 (0.4.19, board Stories342): the next planned meal counts when its time has passed.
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
const U = "http://127.0.0.1:3231";
const errsAll = [];
let b;
const open = async (state, at = "2026-10-18T12:20:00") => {
  const ctx = await b.newContext({ viewport: { width: 390, height: 1600 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errsAll.push(e.message));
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
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT: "3231", GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const fails = []; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails.push(m); };
  const errs = errsAll;
  const page = await open(seed, "2026-10-18T12:30:00");
  const text = (sel) => page.locator(sel).first().textContent().then((t) => t.replace(/\s+/g, " "));
  const at = async (t) => { await page.clock.setFixedTime(new Date(t)); await page.goto(U + "/"); await page.waitForTimeout(1200); };
  try {
    await page.route("**/api/recipe/read", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(read) }));
    await page.goto(U + "/plate"); await page.waitForTimeout(1300);
    await require("./recipe-in.cjs")(page, { files: [{ name: "a.png", mimeType: "image/png", buffer: PNG }], read: true });
    await require("./recipe-in.cjs").toPlate(page, { today: true }); await page.waitForTimeout(1300);
    await page.locator(".in-portion").getByRole("button", { name: "One slice, as the recipe makes it" }).click(); await page.waitForTimeout(500);
    // changed by DT312 (0.3.201): the one cook, Cooked ›, I ate it › on Today (the marked meal), How was it? › for the taste
    await require("./cook-eat.cjs").all(page, { taste: "DaaM good" }); await page.waitForTimeout(700);
    await at("2026-10-18T16:00:00");
    // changed by DT373 (0.4.7, board Stories325, AC1 and AC4; Coach Milan's Go, 12 December 2026, 14:48): Today is My goal
    // with the day's numbers and Today's meals. To set is on Me; what comes next is the next meal's row; a meal eaten is a
    // row with which meal, its numbers and when, and opens the meal, where its recipe is linked.
    const goal = await text("section.plan");
    ok(!/To set: /.test(goal) && /of 2,800 kcal/.test(goal) && /of 180 g protein/.test(goal) && /\d+\+ ?of \d+ g fat/.test(goal) && !/at least/.test(goal) && /Why the \+: .+ (has|have) no (fat or carbs|fat|carbs) value, so .+ counted without (it|them)\. The real numbers are higher\./.test(goal), "the goal card: today against it, fat and carbs with a plus and a note naming the food when a food has no value: " + goal.slice(0, 200));
    ok(/Why the \+: .*Digestive biscuits/.test(await text(".macro-gap")), "the note names the food with no value: " + (await text(".macro-gap")));
    const nextRow = page.locator(".today-row.is-next").first();
    ok(/Pick a meal/.test(await nextRow.innerText()) && await page.locator("main .pill-wide").count() === 0, "what comes next: the next meal's row, Pick a meal; no wide button");
    const meal = page.locator(".today-row.is-eaten").filter({ hasText: "Protein cheesecake" }).first();
    const mt = (await meal.textContent()).replace(/\s+/g, " ");
    ok(/kcal · \d+ g protein/.test(mt) && /Eaten \d\d:\d\d/.test(mt) && !/Digestive biscuits/.test(mt), "a meal: which meal, its numbers, when; no foods: " + mt);
    ok(!/from your batch/.test(await text("main")), "R16: no batch block: the 7 slices left are not Today's");
    // R16: the next meal planned with the cheesecake shows as the next row; I ate it logs it
    const nextName = ((await nextRow.locator(".today-row-label").textContent()) ?? "").split(",")[0].trim();
    await page.locator("nav button").filter({ hasText: "Plan" }).click(); await page.waitForTimeout(700);
    await page.locator(".plan-slot").filter({ hasText: new RegExp(nextName, "i") }).first().click(); await page.waitForTimeout(500);
    await page.locator(".pick-row").filter({ hasText: "Protein cheesecake" }).first().click(); await page.waitForTimeout(500);
    await page.locator("nav button").filter({ hasText: "Today" }).click(); await page.waitForTimeout(800);
    // Changed by story DT79 (board DT79): the cheesecake makes 8 slices, so it comes in the slices that fit dinner, over 1,000 kcal
    const planned = await text(".today-row.is-next");
    ok(/Protein cheesecake/.test(planned) && /Planned · [\d,]+ kcal · \d+ g protein/.test(planned), "R16: what comes next is the planned meal, with its numbers: " + planned);
    { const m = ((await nextRow.locator(".today-row-label").textContent()) ?? "").match(/(\d\d):(\d\d)/), d = new Date(await page.evaluate(() => Date.now())); const to = await page.evaluate(([h, mi]) => { const x = new Date(); x.setHours(h, mi + 1, 0, 0); return x.getTime(); }, [+m[1], +m[2]]); if (to > d.getTime()) await page.clock.setFixedTime(new Date(to)); await page.evaluate(() => window.dispatchEvent(new Event("focus"))); await page.waitForTimeout(900); }
    const eatenNext = page.locator(".today-row.is-eaten").filter({ hasText: new RegExp("^" + nextName, "i") }).first();
    ok(/Protein cheesecake/.test(await eatenNext.innerText()), "its time passes: it counts in its meal's row: " + (await eatenNext.innerText()).replace(/\s+/g, " ").slice(0, 80));
    await eatenNext.locator(".today-row-text").click(); await page.waitForTimeout(800);
    await page.locator(".past-meal .pm-recipe-link").click(); await page.waitForTimeout(800);
    ok(/Protein cheesecake/.test(await text(".rq")) && await page.locator(".rq-landed").count() === 0, "its recipe link opens its page, with no saved line");
    await at("2026-10-18T23:30:00");
    ok(await page.locator(".tomorrow-plan").count() === 0 && await page.locator("main .pill-wide").count() === 0 && !/from your batch/.test(await text("main")), "late in the day: no wide button and no Tomorrow on Today; tomorrow is the Plan's");
  } catch (e) { ok(false, "walkthrough error: " + e.message.split("\n").slice(0, 3).join(" / ")); }
  ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join("; ") : ""));
  await b.close(); server.kill();
  console.log(fails.length ? `${fails.length} FAILED` : "all ok"); process.exit(fails.length ? 1 : 0);
})();
