// JOURNEY INVARIANT (Milan, 19 October 2026, 22:27 to 23:15, story R22 on canvas board RS21): What is it? on the Plate, in
// place of Meal or Dessert: Savoury, Sweet, a DaaM (Dessert as a Meal) or Both. Each is a full meal; a small thing is a Snack.
// Picked, the line says it, and what is offered follows it on a plate of your own too: Savoury holds sweet foods back, a DaaM
// savoury ones, Both nothing, and Both puts a main and a sweet finish on the plate as two parts. Nothing picked, everything is
// offered. Sweet or DaaM in a craving sets it. On Me, the taste is chips (Vanilla and Chocolate among them) and your own words;
// Chef Mealan gets the chips in their fixed words. Never rewrite these lines to fit a change.
// 0.3.157 (DT308, the meal model; Coach Milan, Go 18 November 11:14), changed by the story: the meal line is the new one (DT308.1): what the plate is (Savoury; Sweet, a DaaM; Savoury and sweet) stands under No meal selected or under the meal, no longer after a dot on one line. What R22 says still holds: picked, the line says it.
// Changed by B150 (0.3.160, board B150; Coach Milan 19 November 01:00, Go): the meal line has a small title, Meal and day, and always a pencil; the X that took the meal off is gone (the row No meal selected, behind the pencil, does it); unset it says No meal selected; a tap on a meal keeps edit mode open, and the X in the pencil's place closes it.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8"));
seed.items = []; seed.feedback = []; seed.meals = [];
seed.goals = { ...seed.goals, calories: 2800, protein: 180, fats: 93, carbs: 300 };
const U = "http://127.0.0.1:3239";
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT: "3239", GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const fails = []; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails.push(m); };
  const errs = [], asked = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 390, height: 1600 }, deviceScaleFactor: 1, timezoneId: "Europe/Berlin" });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errs.push(e.message));
    await page.clock.setFixedTime(new Date("2026-10-19T17:30:00Z"));
    await page.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "exact" }));
      localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, kitchens: ["Italian"], plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: { weekdays: "work", hours: "fixed", move: "sitting", meals: 3 } }));
      localStorage.setItem("chefmealan-unlogged", JSON.stringify({}));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConfirmedAt: "2026-10-06T09:00:00Z" }));
      localStorage.setItem("seeded", "1"); }, seed);
    await require("./adult.cjs")(page);
    await page.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await page.route("**/api/members", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ recipes: [] }) }));
    await page.route("**/api/crave", (r) => { asked.push(JSON.parse(r.request().postData() || "{}")); const one = { title: "Chocolate quark cream", why: "Sweet and full of protein.", how: [], items: [{ name: "Quark, low fat (Magerquark)", grams: 250, calories: 67, protein: 12, fats: 0.2, carbs: 4 }, { name: "Nutella", grams: 15, calories: 539, protein: 6.3, fats: 30.9, carbs: 57.5 }] }; return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(/chocolate/.test(asked[asked.length - 1].craving) ? { ideas: [one] } : { error: "no-idea", message: "Chef Mealan has no idea for that right now. Try other words." }) }); });
    await page.goto(U + "/"); await page.waitForTimeout(1500);

    // ---- Me: the taste as chips ----
    await page.getByRole("button", { name: "Menu" }).click(); await page.waitForTimeout(400);
    await page.getByRole("button", { name: /^Me\b/ }).first().click(); await page.waitForTimeout(700);
    // Changed by DT167 (0.3.9, board Stories119): Taste moved from the bottom of Me into Lifestyle, under Nutrition; what it checks is unchanged
    await page.locator(".me-rows .menu-row", { hasText: "Lifestyle" }).click(); await page.waitForTimeout(500);
    const card = page.locator(".taste-card");
    ok(await card.getByRole("group", { name: "I like" }).getByRole("button", { name: "Vanilla" }).count() === 1 && await card.getByRole("group", { name: "I like" }).getByRole("button", { name: "Chocolate" }).count() === 1, "Lifestyle: I like has Vanilla and Chocolate");
    for (const [g, c] of [["I like", "Vanilla"], ["I like", "Chocolate"], ["I like", "Spicy"], ["Rather not", "Sour"], ["Rather not", "Spicy"], ["How I eat", "Quick to make"]]) { await card.getByRole("group", { name: g }).getByRole("button", { name: c }).click(); await page.waitForTimeout(150); }
    const chips = await page.evaluate(() => JSON.parse(localStorage.getItem("chefmealan-personal")).tasteChips);
    ok(JSON.stringify(chips) === JSON.stringify({ like: ["Vanilla", "Chocolate"], not: ["Sour", "Spicy"], how: ["Quick to make"] }), "the chips are kept; Spicy rather not clears Spicy liked: " + JSON.stringify(chips));
    await card.getByLabel("Your taste in your own words").fill("keep the chocolate flavour"); await page.waitForTimeout(300);
    await page.getByRole("button", { name: /Close/ }).first().click().catch(() => {}); await page.waitForTimeout(300);

    // ---- the Plate: What is it? ----
    await require("./chef.cjs").toPlate(page); await page.waitForTimeout(800);
    await page.locator(".meal-line .plan-line-pen").first().click(); await page.waitForTimeout(400);
    const what = page.getByRole("radiogroup", { name: "What is it?" });
    ok(await what.getByRole("button").allTextContents().then((t) => t.join("|")) === "Savoury|Sweet, a DaaM|Both", "What is it?: Savoury, Sweet, a DaaM, Both");
    ok(await page.getByRole("radiogroup", { name: "Kind of plate" }).count() === 0 && await page.locator("main button", { hasText: /^Dessert$/ }).count() === 0, "Meal or Dessert is gone; a small thing is a Snack");
    ok(/Nothing picked: everything is offered/.test(await page.locator(".taste-hint").textContent()), "nothing picked: everything is offered");
    const search = page.getByLabel(/^Search (all (my )?)?foods$/);
    const shown = async (q) => { await search.fill(q); await page.waitForTimeout(300); return page.locator(".rows .row-food").filter({ hasText: q }).count(); };
    ok(await shown("Nutella") > 0, "nothing picked: Nutella is offered");
    await what.getByRole("button", { name: "Savoury" }).click(); await page.waitForTimeout(300);
    const line = async () => ((await page.locator(".plan-line").textContent()) ?? "").replace(/^\s*plan\s*/i, "");
    ok(/Savoury(Plan it)?$/.test((await line()).trim()), "the line says Savoury");
    ok(await shown("Nutella") === 0 && /Nutella is in your foods, but it doesn't go with this dish/.test(await page.locator(".held-back").textContent()), "Savoury holds Nutella back on a plate of your own, and says so");
    await what.getByRole("button", { name: "Sweet, a DaaM" }).click(); await page.waitForTimeout(300);
    ok(/Sweet, a DaaM(Plan it)?$/.test((await line()).trim()) && /tastes like dessert/.test(await page.locator(".taste-hint").textContent()), "Sweet, a DaaM: the line and the hint");
    ok(await shown("Chicken") === 0 && await shown("Nutella") > 0, "a DaaM holds chicken back and offers Nutella");
    await what.getByRole("button", { name: "Sweet, a DaaM" }).click(); await page.waitForTimeout(300);
    ok(!/DaaM/.test(await line()) && await shown("Chicken") > 0, "a tap on the one picked clears it: everything offered again");

    // ---- Both: a main and a sweet finish ----
    await what.getByRole("button", { name: "Both" }).click(); await page.waitForTimeout(300);
    ok(/Savoury and sweet(Plan it)?$/.test((await line()).trim()), "Both: the line says Savoury and sweet");
    await require("./close-meal.cjs")(page); // DT371 (0.4.5): What is it? sits in the Meal and day sheet; it closes before the foods
    await search.fill("Chicken"); await page.waitForTimeout(300);
    await page.locator(".rows .row-food").filter({ hasText: "Chicken" }).first().getByRole("button", { name: /Add/ }).click(); await page.waitForTimeout(600);
    await require("./chef.cjs").toPlate(page); await page.waitForTimeout(500);
    await (await require("./more.cjs")(page)).fill("Vanilla ice"); await page.waitForTimeout(300);
    await page.locator(".rows .row-food").filter({ hasText: "Vanilla ice cream" }).first().getByRole("button", { name: /Add/ }).click(); await page.waitForTimeout(600);
    const parts = await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).items.map((i) => `${i.food.name}:${i.part}`));
    ok(parts.includes("Chicken breast, cooked:Main") && parts.includes("Vanilla ice cream:Sweet finish"), "Both: the chicken in Main, the ice cream in Sweet finish: " + parts.join(", "));

    // ---- a craving sets it; Chef Mealan gets the chips ----
    await page.locator(".plate-empty-link").click(); await page.waitForTimeout(200); await page.locator(".plate-empty-link").click(); await page.waitForTimeout(600);
    // Changed by story DT301 (0.3.149, board Stories223): the dishes and foods show on Find ideas, which asks Chef Mealan too
    // Changed by story DT308.3 (0.3.154, board Stories236): the craving is typed in Chef Mealan's chat, through his round icon
    await require("./chef.cjs").now(page, 0) /* changed by DT370 */; await page.waitForTimeout(400); await page.locator(".pc-input input").fill("chocolate daam"); await page.locator(".pc-input input").press("Enter"); await page.waitForTimeout(1200);
    await page.locator(".pc-card .pc-add").first().click(); await page.waitForTimeout(900);
    ok(/Sweet, a DaaM/.test(await page.locator(".plan-line").textContent()), "chocolate daam, his idea taken: the plate is a DaaM");
    await page.locator(".plate-empty-link").click(); await page.waitForTimeout(200); await page.locator(".plate-empty-link").click(); await page.waitForTimeout(600);
    await require("./chef.cjs").now(page, 0) /* changed by DT370 */; await page.waitForTimeout(400); await page.locator(".pc-input input").fill("tiramisu"); await page.locator(".pc-input input").press("Enter"); await page.waitForTimeout(1200);
    const t = asked[asked.length - 1]?.tastes;
    ok(t && JSON.stringify(t.likes) === JSON.stringify(["Vanilla", "Chocolate"]) && JSON.stringify(t.rather_not) === JSON.stringify(["Sour", "Spicy"]) && t.own_words === "keep the chocolate flavour", "Chef Mealan is asked with the chips and your words: " + JSON.stringify(t));
    ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.join(" | ") : ""}`);
  } catch (e) { ok(false, "ran to the end: " + e.message.split("\n")[0]); }
  finally { await b.close(); server.kill(); }
  console.log(fails.length ? `${fails.length} failed` : "all passed");
  process.exit(fails.length ? 1 : 0);
})();
