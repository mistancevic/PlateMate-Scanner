// What a recipe makes (DT80, Milan 23 October 12:26 and 12:27, board DT80). A sarma recipe saved from the Plate says nothing
// about what it makes, so the Plate divides it by weight into portions. Edit recipe, Makes 8 sarma: the page counts one sarma,
// a lunch already planned turns into the sarmas that keep its kcal, Plan counts in sarmas, and the page says what the plan takes.
// changed by B168 (0.3.193): the recipe page's PD card is the whole recipe as written; one serving is in the Nutrition table
// Changed by DT366 (0.4.10, board Stories328): Edit recipe opens the Plate; Makes [ ] on its Steps card takes the number and
// keeps the recipe's unit, so a recipe with no unit makes servings (Coach Milan 13 December 2026: merge as drawn; naming the
// unit, sarmas, on the Plate is a ticket of its own). The search for a food without a label is the Plate's Swap.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Edit recipe opens Recipe builder, where Makes is Chef Mealan's count with a pen (AC14); the page says it as the last line of Foods (AC17).
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path"), fs = require("node:fs");
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8"));
const f = (n) => seed.foods.find((x) => x.name === n);
seed.items = []; seed.feedback = [];
// test data: 1,060 g of foods saved with a 265 g portion, so the Plate divides it into 4 portions
seed.meals = [{ id: "sarma", title: "Sarma", savedAt: "2026-10-01T08:00:00Z", portion: 265,
  items: [["Rice, cooked", 400], ["Chicken breast, cooked", 360], ["Milk 1.5%", 300]].map(([n, g], i) => ({ id: "s" + i, food: f(n), grams: g, locked: true })) }];
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT: "3195" }, stdio: ["ignore", "pipe", "pipe"] });
  await new Promise((r) => setTimeout(r, 2500));
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await b.newPage({ viewport: { width: 390, height: 1500 }, deviceScaleFactor: 1 });
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  await page.addInitScript((s) => { if (!localStorage.getItem("seeded")) {
    localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
    localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "profile" }));
    localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 80, plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: { meals: 3, window: { from: "07:30", to: "20:00" } } }));
    localStorage.setItem("seeded", "1"); } }, seed);
  await require("./adult.cjs")(page);
  await page.goto("http://127.0.0.1:3195/"); await page.waitForTimeout(900);
  const txt = async (sel) => ((await page.locator(sel).first().textContent()) ?? "").replace(/\s+/g, " ");
  const num = (s) => Number(String(s).replace(/,/g, ""));
  // plan it before it says what it makes: portions
  await page.getByRole("button", { name: /^Plan$/ }).first().click(); await page.waitForTimeout(500);
  await page.evaluate(() => { const c = [...document.querySelectorAll(".day-strip .choice")]; c[c.findIndex((x) => x.classList.contains("is-today")) + 1].click(); });
  await page.waitForTimeout(300);
  await page.getByRole("button", { name: /Lunch at .*pick a meal/ }).click(); await page.waitForTimeout(400);
  await page.locator(".pick-sheet .pick-row", { hasText: /portions?/ }).filter({ hasText: "Sarma" }).first().click(); await page.waitForTimeout(400);
  const before = await txt(".plan-slot-wrap .plan-pieces");
  const kcalBefore = num((await txt(".plan-slot-wrap:has(.plan-pieces)")).match(/([\d,]+) kcal/)[1]);
  ok(/\d+ portions?/.test(before), "before: Plan counts the Plate's portions: " + before);
  // Edit recipe: Makes 8 sarma
  await page.locator("nav button").filter({ hasText: "Recipes" }).click(); await page.waitForTimeout(700);
  await page.getByText("Sarma", { exact: true }).last().click(); await page.waitForTimeout(900);
  const E = require("./edit-on-plate.cjs");
  await E.edit(page);
  ok(/\/recipe-builder/.test(page.url()) && /Makes \d+ .*Chef Mealan's count/.test(await txt(".rb-makes")) && await page.locator(".rb-makes-pen").count() === 1, "Edit recipe opens Recipe builder, which says what it makes, with a pen: " + await txt(".rb-makes"));
  // Changed by story DT81 (Milan 23 October 15:51): the search finds foods without a label, words in any order
  await E.swipe(page, "Rice", -120);
  await page.locator(".sheet .rq-find input").fill("raw rice"); await page.waitForTimeout(300);
  ok(await page.locator(".sheet .rq-find-row", { hasText: "Rice, white, raw" }).count() === 1 && /a food without a label/.test(await txt(".sheet .rq-find")), "the search: raw rice finds Rice, white, raw, a food without a label");
  await page.locator(".sheet").getByRole("button", { name: "Close the search" }).click(); await page.waitForTimeout(300);
  await page.locator(".rb-makes-pen").click(); await page.locator(".rb-makes input").fill("8"); await page.locator(".rb-makes input").press("Enter"); await page.waitForTimeout(600);
  await E.save(page);
  await page.goto("http://127.0.0.1:3195/my-recipes"); await page.waitForTimeout(900);
  await page.getByText("Sarma", { exact: true }).last().click(); await page.waitForTimeout(900);
  const pageText = await txt(".rq");
  ok(/Makes 8 servings\s*Your count/.test(pageText) && /1 SERVING/.test(pageText), "the page: Makes 8 servings, and one serving's numbers in the Nutrition table: " + pageText.slice(0, 200));
  ok(/^8 (servings|portions): \d+ on \w+ lunch\. \d+ (servings?|portions?) left\./.test(await txt(".rq-planned")), "the page says what the plan takes: " + await txt(".rq-planned"));
  // Plan: the lunch is now in sarmas, about the same kcal
  await page.locator("nav button").filter({ hasText: "Plan" }).click(); await page.waitForTimeout(700);
  // (the app was opened again on the way back from the Plate, so the Plan starts on today: tomorrow, as above)
  await page.evaluate(() => { const c = [...document.querySelectorAll(".day-strip .choice")]; c[c.findIndex((x) => x.classList.contains("is-today")) + 1].click(); }); await page.waitForTimeout(400);
  const after = await txt(".plan-slot-wrap .plan-pieces");
  const kcalAfter = num((await txt(".plan-slot-wrap:has(.plan-pieces)")).match(/([\d,]+) kcal/)[1]);
  ok(/\d+ (servings?|portions?)/.test(after) && /of the 8 it makes/.test(after), "after: Plan counts in the 8 it makes: " + after);
  ok(Math.abs(kcalAfter - kcalBefore) / kcalBefore <= 0.15, `the lunch keeps about its kcal: ${kcalBefore} before, ${kcalAfter} after`);
  ok(errs.length === 0, "no page errors " + errs.join(" | "));
  await b.close(); server.kill();
  console.log(fail ? `${fail} FAILED` : "all ok"); process.exit(fail ? 1 : 0);
})();
