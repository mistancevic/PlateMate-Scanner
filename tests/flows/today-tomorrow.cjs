// JOURNEY INVARIANT (Milan, 18 October 2026, 23:22 to 19 October 00:05, story R18 on canvas board RS17): Today says which
// day it is, Today: Monday, October 19, in What's in the plan. Under today's meals, the same card for tomorrow: Tomorrow:
// Tuesday, October 20, with its slots and meals. When tomorrow is planned it says Check tomorrow, else Plan tomorrow; so does
// the main button when the day is done; both open Plan on tomorrow. Today went by the plan, and the day's record, only when
// no slot of today is still to come; until then: Breakfast eaten, by the plan, and the open slots. Never rewrite these lines
// to fit a change.
// Changed by story R24 (Milan 00:06 to 00:16, board RS24): the day is said in its band, Today or Tomorrow with the date, not
// as a line inside the card. Everything else is unchanged.
// Changed by story DS rule D (Milan 07:06 to 07:30, boards DS1 and DS2): Today has no wide button, so there is no main
// button when the day is done; the Tomorrow card's row says Check tomorrow or Plan tomorrow and opens Plan on tomorrow.
// Changed by story DS6 K and M (Milan 10:21 to 11:26, board DS6): Today's meals is one card with its heading inside; no record
// box, the plan card's row says the day went by the plan.
// Changed by B187 (0.4.19, board Stories342): breakfast counts when 07:30 has passed.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8"));
const F = (n) => seed.foods.find((f) => f.name.startsWith(n));
const meal = (id, title, parts, n, from) => { const items = parts.map(([f, g], k) => ({ id: `${id}${k}`, food: F(f), grams: g, locked: true })); const w = items.reduce((s, i) => s + i.grams, 0); return { id, title, items, portion: Math.round(w / n), savedAt: "2026-10-12T10:00:00Z", ...(from ? { from } : {}) }; };
const crepes = meal("m1", "DaaM good protein crêpes", [["Eggs", 240], ["Milk", 500], ["Oats", 120], ["Whey", 60]], 4);
const pudding = meal("m2", "Chocolate quark pudding", [["Quark", 250], ["Whey", 25], ["Nutella", 15], ["Milk", 50]], 1, "coach");
seed.items = []; seed.feedback = []; seed.meals = [crepes, pudding];
seed.goals = { ...seed.goals, calories: 2800, protein: 180, fats: 93, carbs: 300 };
const planned = (m, source) => { const w = m.items.reduce((s, i) => s + i.grams, 0), r = Math.min(1, m.portion / w); const k = m.items.reduce((s, i) => s + (i.food.calories * i.grams) / 100, 0) * r, p = m.items.reduce((s, i) => s + (i.food.protein * i.grams) / 100, 0) * r; return { title: m.title, kcal: Math.round(k), protein: Math.round(p), source, mealId: m.id, items: m.items, portion: m.portion }; };
const U = "http://127.0.0.1:3235";
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT: "3235", GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const fails = []; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails.push(m); };
  const errs = [];
  const open = async (plan) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 1600 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    page.on("pageerror", (e) => errs.push(e.message));
    await page.clock.setFixedTime(new Date("2026-10-19T07:00:00"));
    await page.addInitScript(([s, plan]) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "exact" }));
      localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, kitchens: ["Italian"], plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: { weekdays: "work", hours: "fixed", move: "sitting", meals: 3 } }));
      localStorage.setItem("chefmealan-unlogged", JSON.stringify({}));
      localStorage.setItem("chefmealan-planned", JSON.stringify(plan));
      localStorage.setItem("seeded", "1"); }, [seed, plan]);
    await require("./adult.cjs")(page);
    await page.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    return page;
  };
  const text = (page, sel) => page.locator(sel).first().textContent().then((t) => t.replace(/\s+/g, " "));
  const at = async (page, t) => { await page.clock.setFixedTime(new Date(t)); await page.locator("nav button").filter({ hasText: "Plan" }).click(); await page.waitForTimeout(300); await page.locator("nav button").filter({ hasText: "Today" }).click(); await page.waitForTimeout(500); };
  try {
    // changed by DT373 (0.4.7, board Stories325, AC8; Coach Milan's Go, 12 December 2026, 14:48): Today is today's page of the
    // Plan. Tomorrow and its band left Today: the Plan's days row opens tomorrow. Today's meals are rows of one block.
    const page = await open({ "2026-10-19": { breakfast: planned(crepes, "mine") }, "2026-10-20": { breakfast: planned(crepes, "mine"), lunch: planned(pudding, "coach") } });
    await page.goto(U + "/"); await page.waitForTimeout(1300);
    ok(/^TodayMonday, October 19$/.test((await page.locator(".day-band").first().textContent()).trim()), "Today says which day, in its band: Today, Monday, October 19");
    ok(await page.locator(".day-band").count() === 1 && await page.locator(".tomorrow-plan").count() === 0 && !/Tomorrow/.test(await text(page, "main")), "DT373: no Tomorrow band and no Tomorrow card on Today");
    // 10:00, breakfast eaten: lunch and dinner still to come
    await at(page, "2026-10-19T10:00:00"); await page.evaluate(() => window.dispatchEvent(new Event("focus"))); await page.waitForTimeout(900);
    const rows = (await page.locator(".today-meals .today-row").allInnerTexts()).map((x) => x.replace(/\s+/g, " "));
    ok(rows.length === 3 && /^Breakfast, 07:30 DaaM good protein crêpes .*As planned/.test(rows[0]) && /^Lunch, 13:45 · next Pick a meal/.test(rows[1]) && /^Dinner, 20:00 Pick a meal/.test(rows[2]), "10:00: Breakfast eaten; Lunch next and Dinner, Pick a meal: " + rows.join(" | "));
    // 23:00, the day is done: no wide button; tomorrow is in the Plan
    await at(page, "2026-10-19T23:00:00");
    ok(await page.locator("main .pill-wide").count() === 0, "23:00: no wide button on Today");
    await page.locator("nav button").filter({ hasText: "Plan" }).click(); await page.waitForTimeout(700);
    await page.locator("button").filter({ hasText: /^\s*Tue 20\s*$/ }).first().click(); await page.waitForTimeout(700);
    ok(/Tuesday, 20 October/.test(await text(page, "main")) && /Chocolate quark pudding/.test(await text(page, "main")) && /DaaM good protein crêpes/.test(await text(page, "main")), "the Plan's days row opens Tuesday, with its meals");
    await page.context().close();
  } catch (e) { ok(false, "walkthrough error: " + e.message.split("\n").slice(0, 3).join(" / ")); }
  ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join("; ") : ""));
  await b.close(); server.kill();
  console.log(fails.length ? `${fails.length} FAILED` : "all ok"); process.exit(fails.length ? 1 : 0);
})();
