// One recipe, a batch each time you cook it (DT81, Milan 23 October 13:26 to 15:17, board DT81). Sarma makes 8. Two lunches
// planned take more than 8; the recipe page says so on its label and offers to cook what the plan takes; the foods follow;
// the shopping list buys for that batch; on the Plate the batch is counted after cooking (it made one more), and the plan's
// sarmas are that batch's share from then on.
// 0.3.157 (DT308, the meal model; Coach Milan, Go 18 November 11:14), changed by the story: no meal is guessed, so Save on Eat asks for the meal; this walkthrough taps the marked one (eat-save.cjs). no meal is guessed, so this walkthrough sets the meal with the pencil first (set-meal.cjs), where a meal's size matters.
// Changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026, 22:19): the batch is cooked in the one cook and logged with I ate it › on Today; how many it made, how many you ate, what a dish from scratch makes and A portion are on the meal's page (How was it? ›). The Plate's guess of how many meals a big plate is, asked on the Eat page, is gone.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): how many the recipe makes is the last line of Foods on its page, Makes 8 sarmas, Your count (AC17); it stood under the name.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path"), fs = require("node:fs");
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8"));
const f = (n) => seed.foods.find((x) => x.name === n);
seed.items = []; seed.feedback = [];
seed.meals = [{ id: "sarma", title: "Sarma", savedAt: "2026-10-01T08:00:00Z", makes: { n: 8, unit: "sarmas" }, portion: 133,
  items: [["Rice, cooked", 400], ["Chicken breast, cooked", 360], ["Milk 1.5%", 300]].map(([n, g], i) => ({ id: "s" + i, food: f(n), grams: g, locked: true })) }];
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT: "3194", GEMINI_API_KEY: "" }, stdio: ["ignore", "pipe", "pipe"] });
  await new Promise((r) => setTimeout(r, 2500));
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await b.newPage({ viewport: { width: 390, height: 1500 }, deviceScaleFactor: 1 });
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.clock.install({ time: new Date("2026-12-21T11:00:00") }); // DT385: a slot is ahead at any hour it runs
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  await page.addInitScript((s) => { if (!localStorage.getItem("seeded")) {
    localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
    localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "profile" }));
    localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 80, plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: { meals: 3, window: { from: "07:30", to: "20:00" } } }));
    localStorage.setItem("seeded", "1"); } }, seed);
  await require("./adult.cjs")(page);
  await page.goto("http://127.0.0.1:3194/"); await page.waitForTimeout(900);
  const txt = async (sel) => ((await page.locator(sel).first().textContent()) ?? "").replace(/\s+/g, " ");
  const store = () => page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).meals.find((m) => m.id === "sarma"));
  const nav = async (t) => { if (t === "Plate") return require("./chef.cjs").toPlate(page); /* changed by DT370 */ await page.locator("nav button").filter({ hasText: t }).click(); await page.waitForTimeout(700); };
  // two lunches of it
  await nav("Plan");
  for (const k of [1, 2]) {
    await page.evaluate((k) => { const c = [...document.querySelectorAll(".day-strip .choice")]; c[c.findIndex((x) => x.classList.contains("is-today")) + k].click(); }, k); await page.waitForTimeout(300);
    await page.getByRole("button", { name: /Lunch at .*pick a meal/ }).click(); await page.waitForTimeout(400);
    await page.locator(".pick-sheet .pick-row", { hasText: /sarmas?/ }).first().click(); await page.waitForTimeout(400);
  }
  const planned = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem("chefmealan-planned"))).flatMap((d) => Object.values(d)).filter((m) => m.mealId === "sarma").reduce((a, m) => a + (m.amount || 1), 0));
  ok(planned > 8, `two lunches take ${planned} sarmas, more than the 8 the recipe makes`);
  // the recipe page: the label, and Cook it with what the plan takes
  await nav("Recipes");
  await page.getByText("Sarma", { exact: true }).last().click(); await page.waitForTimeout(900);
  ok(/^Makes 8 sarmas/.test(await txt(".rq-foods .rq-makes-line")), "the last line of Foods: " + await txt(".rq-foods .rq-makes-line"));
  // changed by DT349 (0.3.193): the Cook it card is Servings, chips one tap; the plan's number is a chip of its own
  ok(/^8$/.test(await txt(".rq-howmuch .choice.on")) && /^8 sarmas: /.test(await txt(".rq-howmuch .rq-choice-line")), "Servings starts as written: " + (await txt(".rq-howmuch .rq-choice-line")).slice(0, 60));
  await page.locator(".rq-howmuch .rq-chips .choice").filter({ hasText: new RegExp(`^${planned}$`) }).click(); await page.waitForTimeout(500);
  ok(new RegExp(`^${planned} sarmas: `).test(await txt(".rq-howmuch .rq-choice-line")) && new RegExp(`Foods for ${planned} sarmas`).test(await txt(".rq-foods")), "Servings takes the plan's number: " + (await txt(".rq-howmuch .rq-choice-line")).slice(0, 90));
  ok(new RegExp(`${Math.round(400 * planned / 8)} g`).test(await txt(".rq-foods")), `the foods follow: rice ${Math.round(400 * planned / 8)} g for ${planned}`);
  ok((await store()).cook?.n === planned, "the recipe keeps the batch to cook; the recipe itself stays at 8");
  // the shopping list buys for that batch
  await nav("Plan");
  await page.getByRole("button", { name: "Make a shopping list" }).click(); await page.waitForTimeout(500);
  ok(new RegExp(`Sarma: cook ${planned}, for the ${planned} planned\\.`).test(await txt(".sheet")), "the list buys for the batch: " + await txt(".shop-batch"));
  await page.locator(".sheet").getByRole("button", { name: "Close" }).first().click(); await page.waitForTimeout(300);
  // cook it on the Plate, count what it made: one more
  await nav("Recipes");
  await page.getByText("Sarma", { exact: true }).last().click(); await page.waitForTimeout(900);
  // changed by DT385: from a slot of Today (on-plate.cjs)
  // changed by DT386 (0.4.21): from its slot it is one portion; this walkthrough is about the whole batch, on the Plate as the recipe
  await require("./on-plate.cjs")(page);
  const plateG = await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).items.reduce((s, i) => s + i.grams, 0));
  ok(Math.abs(plateG - 1060 * planned / 8) <= 2, `the Plate holds the batch for ${planned}: ${Math.round(plateG)} g`);
  // changed by DT312 (0.3.201, board DT312): the one cook, Cooked ›, I ate it › on Today, which logs one sarma; how many it made
  // and how many you ate are asked on the meal's page (How was it? ›), where the Eat page had them
  const CE = require("./cook-eat.cjs");
  await CE.all(page);
  await CE.how(page, { open: true });
  // B176 (0.3.209): what it made is a line, of 6 sarmas made · Change; Change opens the count, labelled The recipe made
  ok(new RegExp(`of ${planned} sarmas made`).test(await txt("main")), `of ${planned} sarmas made, as cooked`);
  await page.locator(".pm-made-open").click(); await page.waitForTimeout(300);
  const made = page.getByRole("group", { name: "How many it made" });
  ok(new RegExp(`The recipe made\\s*−\\s*${planned}\\s*sarmas`).test(((await made.textContent()) ?? "").replace(/\s+/g, " ")), `The recipe made ${planned}, as cooked`);
  await made.getByRole("button", { name: "It made one more" }).click(); await page.waitForTimeout(300);
  ok((await made.locator("b").textContent()).trim() === String(planned + 1) && new RegExp(`${planned + 1 - 1} sarmas left`).test(await txt("main")), `counted: the recipe made ${planned + 1}, ${planned} left`);
  await page.locator(".pm-form").getByRole("button", { name: "DaaM good", exact: true }).click();
  await page.locator(".pm-save-changes").click(); await page.waitForTimeout(1000);
  const m = await store();
  ok(m.batch?.cooked === planned && m.batch?.made === planned + 1 && !m.cook && m.makes.n === 8, `the batch is kept: cooked for ${planned}, made ${planned + 1}; the recipe still makes 8`);
  // the plan's sarmas are now that batch's share
  const per = await page.evaluate(() => { const ms = Object.values(JSON.parse(localStorage.getItem("chefmealan-planned"))).flatMap((d) => Object.values(d)).filter((m) => m.mealId === "sarma"); return ms.map((x) => [x.servings, Math.round(x.kcal / (x.amount || 1))]); });
  const whole = await page.evaluate(() => { const r = JSON.parse(localStorage.getItem("platemate-pilot-v1")).meals.find((m) => m.id === "sarma"); return r.items.reduce((s, i) => s + i.food.calories * i.grams / 100, 0); });
  const want = Math.round(whole * planned / 8 / (planned + 1));
  ok(per.length === 2 /* two lunches (DT386: no slot of today) */ && per.every(([s, k]) => s === planned + 1 && Math.abs(k - want) <= 1), `a planned sarma is now 1/${planned + 1} of the batch: ${JSON.stringify(per)}, about ${want} kcal`);
  // from scratch: no recipe yet; the foods on the Plate are what you cook, and the save asks what it made
  await nav("Plate");
  // changed by DT148 (0.2.129): + Add a food now sits under the foods; the quick picks' Add is the exact name
  // changed by DT308 Release 2 (0.3.155): the second food is found under + Add more to your plate
  await page.getByRole("button", { name: "Add", exact: true }).first().click(); await page.waitForTimeout(300);
  await (await require("./more.cjs")(page)).fill("Rice"); await page.waitForTimeout(300);
  await page.locator(".add-more .row-food").first().getByRole("button", { name: "Add", exact: true }).click(); await page.waitForTimeout(300);
  await page.getByRole("button", { name: /^(Fit to my target|Make it an? \w+)$/ }).first().click(); await page.waitForTimeout(900);
  // changed by DT312: the Plate's main step, I ate it › on Today; what it makes is asked on the meal's page, with Save in My recipes
  await CE.all(page, { meal: "Snack" }); await CE.how(page, { open: true });
  await page.locator(".pm-form").getByRole("button", { name: "DaaM good", exact: true }).click();
  await page.locator(".pm-keep").getByRole("button", { name: "Yes, save it" }).click(); await page.waitForTimeout(200);
  // about one meal: the save says nothing about it, one plate unless you say more (DT81, Milan 15:53 and 15:55)
  ok(await page.getByRole("group", { name: "What it makes" }).count() === 0 && await page.getByRole("button", { name: "It makes more than one" }).count() === 1, "about one meal: no question, only It makes more than one");
  await page.getByRole("button", { name: "It makes more than one" }).click(); await page.waitForTimeout(200);
  const ask = page.getByRole("group", { name: "What it makes" });
  ok(await ask.count() === 1, "a tap asks what it makes");
  await ask.getByLabel("How many it makes").fill("10"); await ask.getByLabel("Of what").fill("sarma");
  await page.locator(".pm-save-changes").click(); await page.waitForTimeout(1000);
  const fresh = await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).meals.find((m) => m.id !== "sarma"));
  ok(fresh && fresh.makes?.n === 10 && fresh.makes.unit === "sarmas", "the new recipe makes 10 sarmas: " + JSON.stringify(fresh && fresh.makes));
  // clearly more than one meal: the save asks, with the Plate's guess in it
  await nav("Plate");
  // changed by DT148 (0.2.129): + Add a food now sits under the foods; the quick picks' Add is the exact name
  // changed by DT308 Release 2 (0.3.155): the second food is found under + Add more to your plate
  await page.getByRole("button", { name: "Add", exact: true }).first().click(); await page.waitForTimeout(300);
  await (await require("./more.cjs")(page)).fill("Rice"); await page.waitForTimeout(300);
  await page.locator(".add-more .row-food").first().getByRole("button", { name: "Add", exact: true }).click(); await page.waitForTimeout(300);
  for (const inp of await page.locator('input[aria-label^="Grams of"]').all()) { await inp.fill("900"); }
  await page.waitForTimeout(300);
  // changed by DT312: a big plate eaten is logged by I ate it ›; on the meal's page you say what it makes, and that you ate a
  // portion of it. The Plate's guess of how many meals it is (DT81) was on the Eat page and is not asked any more.
  // changed by DT371 (0.4.5): the pencil eats it; Snack, which is now, so the walkthrough does not hang on the clock. Its own
  // name, so the meal is not read as the recipe of the same foods saved above (a meal carries a recipe by its name)
  { const t = page.locator(".title-input").first(); await t.fill("Big chicken and rice"); await t.blur(); await page.waitForTimeout(300); }
  await CE.all(page, { meal: "Snack" }); await CE.how(page, { open: true });
  await page.locator(".pm-form").getByRole("button", { name: "DaaM good", exact: true }).click();
  await page.locator(".pm-keep").getByRole("button", { name: "Yes, save it" }).click(); await page.getByRole("button", { name: "It makes more than one" }).click(); await page.waitForTimeout(200);
  const big = page.getByRole("group", { name: "What it makes" }), guess = "3";
  await big.getByLabel("How many it makes").fill(guess);
  ok(await big.getByRole("button", { name: "A portion", exact: true }).count() === 1 && await big.locator("button.choice").first().innerText() === "All of it", "a dish that makes several: All of it, or A portion");
  await big.getByRole("button", { name: "A portion", exact: true }).click();
  await page.locator(".pm-save-changes").click(); await page.waitForTimeout(1000);
  const st = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); return { m: s.meals[0], f: s.feedback.filter((x) => x.status === "eaten")[0] }; });
  const kc = (items) => items.reduce((a, i) => a + i.food.calories * i.grams / 100, 0);
  ok(st.m.makes?.n === Number(guess) && Math.abs(kc(st.f.meal.items) - kc(st.m.items) / Number(guess)) < 2, `saved as ${guess} portions, and today counts one of them`);
  ok(errs.length === 0, "no page errors " + errs.join(" | "));
  await b.close(); server.kill();
  console.log(fail ? `${fail} FAILED` : "all ok"); process.exit(fail ? 1 : 0);
})();
