// Today reads the plan, 0.2.3 (canvas S "Today eats and counts" and "Today through the day", H8 to H14): the day's slots as
// rows on Today, a row opens the Plate for the slot, Save records the meal as by the plan and the row leaves, a meal from
// outside counts as extra, the line counts both, and the record card appears once every planned slot is eaten. Recipes: Open.
// Changed by story R19 (Milan 06:04 to 06:41, board RS18): a row opens the meal, with its slot on top; Change it on the Plate
// there opens the Plate for the slot, as the row did. Everything after is unchanged.
// Changed by story DS6 K (Milan 10:21 to 11:26, board DS6): the record box goes; the plan card's row says how the day went
// (Today went by the plan) and Today's meals says the extras.
// 0.3.157 (DT308, the meal model; Coach Milan, Go 18 November 11:14), changed by the story: the meal line is the new one (a planned meal: the meal, its day and time, with an X; the Plate on its own: No meal selected). The meal from outside has no meal set, so Save on Eat asks; this walkthrough taps Snack, which is off the plan, and it counts as the extra as before.
// Changed by B150 (0.3.160, board B150; Coach Milan 19 November 01:00, Go): the meal line has a small title, Meal and day, and always a pencil; the X that took the meal off is gone (the row No meal selected, behind the pencil, does it); unset it says No meal selected; a tap on a meal keeps edit mode open, and the X in the pencil's place closes it.
// changed by DT349 (0.3.193, AC9): Change it first is Put it on the Plate, in What do you do with it?
// Changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026, 22:19): a plate goes by its main step to Today, where I ate it › logs it (as a snack here) and How was it? › takes the taste; there is no way to pick and no Eat page.
// Changed by DT364 A (0.3.218; Coach Milan 4 December 14:07, Go): the unset meal line says Choose a meal and a day, with Nothing counts until you choose. under it; the row No meal selected is gone, and a tap on the chosen meal again (.pcal-off) takes it off.
// Changed by B187 (0.4.19, board Stories342): it starts at 07:00, and the two planned meals count when their time has passed, with no tap.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Put it on the Plate left the page of a recipe opened from Recipes; the recipe goes on the Plate from a slot of Today (on-plate.cjs).
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path"), fs = require("node:fs");
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8"));
const skyr = seed.foods.find((f) => /skyr/i.test(f.name)), oats = seed.foods.find((f) => /^oats/i.test(f.name)), chicken = seed.foods.find((f) => /chicken/i.test(f.name));
seed.meals = [
  { id: "m1", title: "Morning skyr", items: [{ id: "i1", food: skyr, grams: 300, locked: true }, { id: "i2", food: oats, grams: 50, locked: true }], portion: 350, savedAt: "2026-10-01T08:00:00Z" },
  { id: "m2", title: "Chicken bowl", items: [{ id: "i3", food: chicken, grams: 200, locked: true }], portion: 200, savedAt: "2026-10-01T08:00:00Z" },
];
seed.items = [];
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT: "3196" }, stdio: ["ignore", "pipe", "pipe"] });
  await new Promise((r) => setTimeout(r, 2500));
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await b.newPage({ viewport: { width: 390, height: 1500 }, deviceScaleFactor: 2 });
  // today at 16:00, as when it was written: the walkthrough reads the same at any hour (after 21:00 the eating window turned the plate into a snack)
  await page.clock.install({ time: new Date(new Date().setHours(7, 0, 0, 0)) }); await page.clock.resume(); // time flows from 07:00, so two cards never share a time
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const click = async (re) => { await page.getByRole("button", { name: re }).first().click({ timeout: 5000 }); await page.waitForTimeout(400); };
  // through the Plate's steps after Make it as it is: a way when there are several foods, Continue for one, then photos, rating, Save
  const cook = async (keep) => {
    // changed by DT312 (0.3.201): the Plate's main step, the cook when there is something to cook, I ate it › on Today, How was it? ›
    // changed by DT308.11 (0.3.157): a plate with no meal set is asked for its meal; the meal from outside is a snack, off the plan
    // a plate that is no recipe is saved in My recipes from its meal's page, when asked (keep); nothing is saved by itself
    await require("./cook-eat.cjs").all(page, { meal: "Snack", taste: "DaaM good", ...(keep ? { keep: true } : {}) });
    await page.waitForTimeout(600);
  };
  const passes = async (h, m) => { await page.clock.setSystemTime(new Date(new Date().setHours(h, m, 0, 0))); await page.evaluate(() => window.dispatchEvent(new Event("focus"))); await page.waitForTimeout(900); };
  const key = (() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; })();
  await page.addInitScript(([s, key]) => { if (!localStorage.getItem("seeded")) {
    localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
    localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "recomp", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
    localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "each", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, plan: Array(7).fill({ work: true, kind: "strength", intensity: "hard", when: "evening", minutes: 60 }), lifestyle: { meals: 2, window: { from: "08:00", to: "19:00" } } }));
    // two slots, both planned from My recipes
    localStorage.setItem("chefmealan-planned", JSON.stringify({ [key]: { lunch: { title: "Morning skyr", kcal: 376, protein: 40, source: "mine", mealId: "m1", items: s.meals[0].items, portion: 350 }, dinner: { title: "Chicken bowl", kcal: 330, protein: 62, source: "mine", mealId: "m2", items: s.meals[1].items, portion: 200 } } }));
    localStorage.setItem("seeded", "1"); } }, [seed, key]);
  await require("./adult.cjs")(page);
  await page.goto("http://127.0.0.1:3196/"); await page.waitForTimeout(900);
  // Today: the two slots as rows, nothing eaten yet
  // changed by DT373 (0.4.7, board Stories325; Coach Milan's Go, 12 December 2026, 14:48): What's in the plan, its line and
  // the day's record are gone from Today; the day's slots are the rows of Today's meals, a meal eaten says Eaten on its row
  const rowsNow = () => page.evaluate(() => Array.from(document.querySelectorAll(".today-meals .today-row")).map((r) => r.innerText.replace(/\s+/g, " ").trim()));
  const slotRow = (re) => page.locator(".today-meals .today-row").filter({ hasText: re }).first().locator(".today-row-text");
  let rs = await rowsNow();
  ok(rs.length === 2 && /^Lunch, 08:00.* Morning skyr/.test(rs[0]) && /^Dinner, 19:00.* Chicken bowl/.test(rs[1]), "Today's meals shows the day's slots with their meals: " + rs.join(" | "));
  // a row opens the Plate for that slot, in eat mode
  await slotRow(/^Lunch, 08:00/).click(); await page.waitForTimeout(600);
  await page.locator(".rq-slot-change").click(); await page.waitForTimeout(900); // changed by DT386 (0.4.21)
  ok(/^Lunch \w+, \d+ \w+, 08:00$/.test((await page.locator(".plan-line").innerText()).replace(/\s+/g, " ").trim().replace(/^\s*plan\s*/i, "")) && await page.locator(".plan-line .plan-line-x").count() === 0, "changed by DT308.1 and B150: the Plate's line says Lunch, its day and 08:00, with its pencil and no X: " + (await page.locator(".plan-line").innerText()).replace(/\s+/g, " ").replace(/^\s*plan\s*/i, ""));
  ok(await page.locator(".title-input").inputValue() === "Morning skyr", "the meal's name is the title");
  ok(await page.getByRole("button", { name: /Put it in/ }).count() === 0, "no Put it in: this is eating, not planning");
  // a new name on the Plate reaches the slot at once (Milan, 11 October 2026). Changed by DT386 (model 3.11, R6): in a slot it is for that
  // meal only, so the recipe keeps its name
  await page.locator(".title-input").click(); await page.keyboard.press("Control+A"); await page.keyboard.type("Skyr at noon", { delay: 20 }); await page.keyboard.press("Enter"); await page.waitForTimeout(300);
  await page.getByRole("button", { name: /^Recipes$/ }).first().click(); await page.waitForTimeout(500);
  ok(await page.getByRole("button", { name: "Open Skyr at noon" }).count() === 0 && await page.getByRole("button", { name: "Open Morning skyr" }).count() === 1, "Recipes keeps the recipe's name");
  await page.getByRole("button", { name: /^Today$/ }).first().click(); await page.waitForTimeout(500);
  ok(/Skyr at noon/.test(await page.locator(".today-meals").textContent()), "Today's row shows the new name");
  await passes(8, 1); // B187: its time passes, and it counts by itself
  // back on Today: the row left, the card says by the plan, the line counts 1 of 2
  await page.getByRole("button", { name: /^Today$/ }).first().click(); await page.waitForTimeout(500);
  rs = await rowsNow();
  ok(/^Lunch, 08:00 .*As planned/.test(rs[0]) && !/As planned/.test(rs[1]) && !/Morning skyr/.test(rs.join(" ")), "the slot whose time has passed says As planned on its row; dinner still to come: " + rs.join(" | "));
  ok(await page.locator(".day-record").count() === 0, "no record yet, a slot is still to come");
  // a meal from outside: the Plate without a slot, saved: extra, Off the plan
  await require("./chef.cjs").toPlate(page, 0); /* changed by DT370 */ await page.waitForTimeout(500);
  // changed by DT386 (0.4.21): the plate opened for Lunch still is that lunch, counted by the clock; Empty plate starts the next one
  ok(/^Lunch .*08:00/.test((await page.locator(".plan-line").innerText()).replace(/\s+/g, " ").trim().replace(/^\s*plan\s*/i, "")), "the Plate still is my lunch: " + (await page.locator(".plan-line").innerText()).replace(/\s+/g, " "));
  { const e = page.locator(".plate-empty-link").first(); if (await e.count()) { await e.click(); await page.waitForTimeout(300); await e.click(); await page.waitForTimeout(700); } await page.locator(".title-input").click(); await page.keyboard.press("Control+A"); await page.keyboard.press("Backspace"); await page.keyboard.press("Enter"); await page.waitForTimeout(400); } // the plate opened for Lunch is still there (B187: nothing was tapped to eat it)
  await page.getByRole("button", { name: /^Add$/ }).first().click(); await page.waitForTimeout(300);
  await cook(true);
  await page.getByRole("button", { name: /^Today$/ }).first().click(); await page.waitForTimeout(500);
  ok(await page.locator(".today-meals .today-row.is-eaten").count() === 2, "the extra is a row of Today's meals too: " + (await rowsNow()).join(" | "));
  // the last slot eaten: the record
  await passes(19, 1);
  await page.getByRole("button", { name: /^Today$/ }).first().click(); await page.waitForTimeout(500);
  ok(await page.locator(".today-meals .today-row.is-eaten").count() === 3 && await page.locator(".day-record, section.cooking, .logged-line").count() === 0, "every planned slot has passed: three rows that count; no record box, no plan card (DT373)");
  // Recipes (0.2.5+r11, R7, R10): a tile opens the recipe's page; Make it puts the recipe on the Plate with its name, nothing decided
  await page.getByRole("button", { name: /^Recipes$/ }).first().click(); await page.waitForTimeout(500);
  ok(await page.locator(".recipe-tile").count() >= 1 && await page.locator(".recipe-tile .pill").count() === 0, "a tile has no buttons; the tile itself opens the recipe");
  const meals = await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).meals.map((m) => m.title));
  ok(meals.length === 3 && meals.filter((t) => t === "Morning skyr").length === 1, "eating a planned recipe as it stands saves no copy; the extra was saved: " + meals.join(", "));
  // DT385: a recipe goes on the Plate from a slot ahead, and today has none left: the next morning
  await page.clock.setSystemTime(new Date(new Date().setHours(30, 0, 0, 0))); await page.evaluate(() => window.dispatchEvent(new Event("focus"))); await page.waitForTimeout(900);
  await page.locator(".recipe-tile", { hasText: "Morning skyr" }).click(); await page.waitForTimeout(500);
  await require("./on-plate.cjs")(page); await page.waitForTimeout(600);
  const head = await page.evaluate(() => { const i = document.querySelector(".title-input"); return i ? "input:" + i.value : "h2:" + (document.querySelector("h2")?.textContent ?? ""); }); ok(/Morning skyr|Chicken bowl/.test(head), "the Plate opens with the recipe's name: " + head);
  ok(await page.getByRole("button", { name: /^(Fit to my target|Make it an? \w+)$/ }).count() === 1, "on the first step, with Fit to my target");
  ok(errs.length === 0, errs.length ? "page errors: " + errs.join(" | ") : "no page errors");
  await b.close(); server.kill();
  process.exit(fail ? 1 : 0);
})();
