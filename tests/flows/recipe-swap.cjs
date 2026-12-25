// JOURNEY INVARIANT (DT83, Milan 23 October 2026, 16:49 and 20:00): a food in a recipe can be swapped, and the new one takes
// the old one's place with an amount the person chooses: The same energy or The same weight, both with their grams. The same
// food in another state (cooked rice to raw rice) leads with the same energy; a different food leads with the same weight.
// While editing, one line says what changed for one portion, before and after, and Undo takes back the last change; more
// than a fifth apart turns it amber. Add right after a Remove asks whether the new food takes the removed one's place; a food
// of its own asks for its grams and the recipe is not saved without them. The steps follow a swap (Milan 21:56): the food
// that takes another's place takes its place in the steps, and Undo takes that back too. Never rewrite these lines to fit
// a change.
// Moved by DT366 (0.4.10, board Stories328; Coach Milan's Go, 13 December 2026, 00:53): the recipe's own edit is the Plate
// as Recipe builder now. Edit recipe opens it; Swap is a swipe left on the food; Remove a swipe right; + Add foods the list;
// Save changes is Update my recipe. The lines above stand as they were.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Edit recipe opens Recipe builder, which saves by itself; Done leaves to the recipe's page. A food swapped makes a new recipe and Sarma stays as it was (R4); the line and its Undo stand in Recipe builder.
// Changed by DT397 (0.4.25, board Stories349, Coach Milan's Go, 25 December 2026, 09:27; product model 3.12, R4): the line is Chef Mealan's: which recipe has the food and what it took the place of, then the same numbers for one portion; past a fifth the numbers turn amber. Rice raw for cooked is a correction and stays in Sarma until Undo; beef for chicken is another dish.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path"), fs = require("node:fs");
const E = require("./edit-on-plate.cjs");
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8"));
seed.items = []; seed.feedback = [];
const ref = (id, name, kcal, protein, fats, carbs) => ({ id, name, brand: "", basis: "100g", calories: kcal, protein, fats, carbs, fiber: 0, readyToEat: false, source: "Reference table", notes: "", reviewedAt: "2026-10-01T08:00:00Z" });
// test data: a sarma written with cooked rice, 8 sarmas
seed.meals = [{ id: "sarma", title: "Sarma", savedAt: "2026-10-01T08:00:00Z", makes: { n: 8, unit: "sarmas" }, portion: 219,
  items: [[ref("cab", "Cabbage, raw", 25, 1.3, 0.1, 3.3), 800], [ref("min", "Beef mince, 15 % fat, raw", 215, 18.6, 15, 0), 500], [seed.foods.find((x) => x.name === "Rice, cooked"), 300], [ref("oni", "Onion, raw", 40, 1.1, 0.1, 7.6), 150]].map(([food, g], i) => ({ id: "s" + i, food, grams: g, locked: true })),
  steps: ["Soften the [[i:s0|cabbage]] leaves in hot water.", "Mix the [[i:s1|beef mince]] with the [[i:s2|rice]] and the [[i:s3|onion]].", "Roll the leaves around the filling and simmer for an hour."] }];
(async () => {
  const U = "http://127.0.0.1:3247";
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT: "3247", GEMINI_API_KEY: "" }, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 2500));
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await b.newPage({ viewport: { width: 390, height: 1500 } });
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  await page.addInitScript((s) => { if (!localStorage.getItem("seeded")) {
    localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
    localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "profile" }));
    localStorage.setItem("seeded", "1"); } }, seed);
  const txt = async (sel) => ((await page.locator(sel).first().textContent()) ?? "").replace(/\s+/g, " ");
  const grams = (name) => E.gramsField(page, name).inputValue();
  const sheet = page.locator(".sheet");
  try {
    await require("./adult.cjs")(page);
    await page.goto(U + "/"); await page.waitForTimeout(900);
    await page.locator("nav button").filter({ hasText: "Recipes" }).click(); await page.waitForTimeout(700);
    await page.getByText("Sarma", { exact: true }).last().click(); await page.waitForTimeout(900);
    const SARMA0 = await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).meals.find((m) => m.id === "sarma").items.map((i) => `${i.food.name} ${i.grams}`).join(" | "));
    await E.edit(page);
    ok(await page.locator(".rq-change").count() === 0, "nothing changed yet, no line");

    // cooked rice to raw rice: the same energy first
    await E.swipe(page, "Rice", -120);
    ok(/Swap Rice, cooked for:/.test(await txt(".rq-find")), "the search says what it swaps");
    await sheet.getByLabel("Search my foods").fill("raw rice"); await page.waitForTimeout(300);
    await sheet.locator(".rq-find-row", { hasText: "Rice, white, raw" }).click(); await page.waitForTimeout(300);
    const box = page.getByRole("group", { name: "In place of Rice, cooked" });
    const ways = await box.getByRole("button").allTextContents();
    ok(/^The same energy: 105 g Rice, white, raw$/.test(ways[0]) && /^The same weight: 300 g Rice, white, raw$/.test(ways[1]), "raw for cooked: the same energy first, both with grams: " + ways.join(" | "));
    ok(/The same food, raw or cooked/.test(await box.textContent()), "it says why");
    await box.getByRole("button", { name: /^The same energy/ }).click(); await page.waitForTimeout(500);
    ok(await grams("Rice, white") === "105" && !(await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).items.some((i) => i.food.name === "Rice, cooked"))), "raw rice takes its place, 105 g");
    const step2 = async () => ((await page.getByRole("textbox", { name: "Step 2" }).textContent()) ?? "").replace(/\s+/g, " ");
    ok(/105 g rice/.test(await step2()) && !/300 g rice/.test(await step2()), "the steps follow: step 2 names the raw rice, 105 g: " + await step2());
    ok(!/not in any step/.test(await txt(".st")), "no food is left out of the steps");
    ok(/The steps follow: one step names Rice, white, raw where it named Rice, cooked\./.test(await txt(".rq-change")), "the line says the steps followed");
    let line = await txt(".rq-change");
    ok(/Rice, white, raw is in Sarma now, in the place of Rice, cooked\./.test(line) && /One sarma: 216 to 215 kcal, 14 to 14 g protein, PD 6\.6 to 6\.5\./.test(line), "the line says what changed for one sarma: " + line);
    await page.locator(".rq-change").getByRole("button", { name: "Undo" }).click(); await page.waitForTimeout(500);
    ok(await grams("Rice") === "300" && await page.locator(".rq-change").count() === 0 && /300 g rice/i.test(await step2()), "Undo takes it back, in the steps too");

    // a different food: the same weight first; more than a fifth apart turns the line amber
    await E.swipe(page, "Beef mince", -120);
    await sheet.getByLabel("Search my foods").fill("chicken"); await page.waitForTimeout(300);
    await sheet.locator(".rq-find-row", { hasText: "Chicken breast, cooked" }).first().click(); await page.waitForTimeout(300);
    const box2 = page.getByRole("group", { name: "In place of Beef mince, 15 % fat, raw" });
    ok(/^The same weight: 500 g Chicken breast, cooked$/.test((await box2.getByRole("button").allTextContents())[0]) && /A different food/.test(await box2.textContent()), "a different food: the same weight first");
    await box2.getByRole("button", { name: /^The same weight/ }).click(); await page.waitForTimeout(500);
    ok(await page.locator(".rq-change-big").count() === 0, "within a fifth: not amber");
    await E.grams(page, "Chicken breast", 1000);
    ok(await page.locator(".rq-change-big").count() === 1 && /More than a fifth apart/.test(await txt(".rq-change")), "more than a fifth apart: amber, and it says to check");
    await E.grams(page, "Chicken breast", 500);

    // Remove, then Add: in place of it, or a food of its own with its grams
    await E.swipe(page, "Onion", 120);
    { const add = page.getByRole("button", { name: /Add foods/ }).first(); if (await add.count()) { await add.click(); await page.waitForTimeout(600); } } // DT385 AC15: open already in Recipe builder
    const find = page.getByPlaceholder("Search a food, like salmon"); if (await find.count()) { await find.first().fill("oats"); await page.waitForTimeout(500); }
    await page.locator(".row-food").filter({ hasText: "Oats" }).first().locator(".row-add").click(); await page.waitForTimeout(700);
    const box3 = page.getByRole("group", { name: "In place of Onion, raw" });
    ok(/removed just now\?/.test(await box3.textContent()) && await box3.getByRole("button", { name: "No, a food of its own" }).count() === 1, "Add after Remove asks if it takes the onion's place");
    await box3.getByRole("button", { name: "No, a food of its own" }).click(); await page.waitForTimeout(400);
    ok(/onion is in a step but no longer in the recipe\./i.test(await txt(".st")), "a removed food still named in a step is said: " + (await txt(".st")).slice(-160));
    ok(await grams("Oats") === "", "a food of its own comes without grams, not 100 g");
    await E.save(page);
    ok(/Set the grams of Oats, or remove it\./.test(await txt("main")) && /\/recipe-builder/.test(page.url()), "Done waits for the grams");
    await E.grams(page, "Oats", 40);
    await E.save(page);
    const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).meals.map((m) => [m.id, m.items.map((i) => `${i.food.name} ${i.grams}`).join(" | "), m.basedOn?.id]).filter((m) => m[0] === "sarma" || m[2] === "sarma"));
    const fresh = saved.filter((m) => m[2] === "sarma"), mine = saved.find((m) => m[0] === "sarma");
    ok(fresh.length === 1 && fresh[0][1] === "Cabbage, raw 800 | Chicken breast, cooked 500 | Rice, cooked 300 | Oats 40", "saved by itself as one new recipe: " + JSON.stringify(fresh.map((m) => m[1])));
    ok(mine[1] === SARMA0, "R4: Sarma stays as it was: " + mine[1]);
    ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join("; ") : ""));
  } catch (e) { ok(false, "walkthrough error: " + e.message); }
  await b.close(); server.kill();
  console.log(fail ? `${fail} FAILED` : "all ok"); process.exit(fail ? 1 : 0);
})();
