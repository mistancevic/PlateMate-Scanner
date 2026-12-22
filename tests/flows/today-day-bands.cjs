// JOURNEY INVARIANT (Milan, 20 October 2026, 00:06 to 00:16, story R24 on canvas board RS24): Today keeps the day in sight:
// a band for Today, Tomorrow and Earlier, each with its date, on top while you scroll through that day. Today holds the goal,
// the next meal, the plan, the meals and Getting to know you; Tomorrow its plan; Earlier the last few days. A planned meal
// whose time has passed asks under its row: Did you have it? I ate it logs it as planned, Change it opens the Plate for it,
// Skipped it closes it on purpose. A recipe put on the Plate presets What is it? from its foods, a one-portion recipe too.
// Never rewrite these lines to fit a change.
// Changed by story R24, 01:02 to 01:30 (Milan: the band sticking to the top looks weird; then it looks like the Plan tomorrow
// button, board RS26): the day is a header with a blue line under it, in the page. Everything else is unchanged.
// Changed by story DS7 N (Milan 11:26, board DS7): Earlier says the last two days; two day cards with the exact day, each
// opens that day in Plan; older days are in Plan. Added: DS6 L and M checks, Next is always a card, the cards' headings inside.
// 0.3.157 (DT308, the meal model; Coach Milan, Go 18 November 11:14), changed by the story: the meal line says No meal selected, with what the plate is (Sweet, a DaaM) under it.
// Changed by B187 (0.4.19, board Stories342): a meal whose time has passed counts by itself; Skip it today is there for a meal ahead.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8"));
const F = (re) => seed.foods.find((f) => re.test(f.name));
const meal = (id, title, parts, n, from) => { const items = parts.map(([f, g], k) => ({ id: `${id}${k}`, food: F(f), grams: g, locked: true })); const w = items.reduce((s, i) => s + i.grams, 0); return { id, title, items, portion: Math.round(w / n), savedAt: "2026-10-12T10:00:00Z", ...(from ? { from } : {}) }; };
const crepes = meal("m1", "DaaM good protein crêpes", [[/^Eggs/, 240], [/^Milk/, 500], [/^Oats/, 120], [/^Whey/, 60]], 4);
const pudding = meal("m2", "Chocolate quark pudding", [[/^Quark/, 250], [/^Whey/, 25], [/^Nutella/, 15], [/^Milk/, 50]], 1, "coach");
const sarma = meal("m3", "Sarma", [[/chicken/i, 800], [/^Rice/, 1200], [/^Oats/, 200]], 8);
seed.items = []; seed.feedback = []; seed.meals = [crepes, sarma, pudding];
seed.goals = { ...seed.goals, calories: 2800, protein: 180, fats: 93, carbs: 300 };
const planned = (m, source) => { const w = m.items.reduce((s, i) => s + i.grams, 0), r = Math.min(1, m.portion / w); const k = m.items.reduce((s, i) => s + (i.food.calories * i.grams) / 100, 0) * r, p = m.items.reduce((s, i) => s + (i.food.protein * i.grams) / 100, 0) * r; return { title: m.title, kcal: Math.round(k), protein: Math.round(p), source, mealId: m.id, items: m.items, portion: m.portion }; };
const PLAN = { "2026-10-19": { breakfast: planned(crepes, "mine"), lunch: planned(sarma, "mine"), dinner: planned(pudding, "coach") }, "2026-10-20": { breakfast: planned(crepes, "mine") } };
const U = "http://127.0.0.1:3240";
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT: "3240", GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const fails = []; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails.push(m); };
  const errs = [];
  const open = async (at) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, timezoneId: "Europe/Berlin" });
    const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message));
    await page.clock.setFixedTime(new Date(at));
    await page.addInitScript(([s, plan]) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-12T08:00:00Z", source: "exact" }));
      localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, kitchens: ["Italian"], plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: { weekdays: "work", hours: "fixed", move: "sitting", meals: 3 } }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-05T08:00:00Z", consentBodyAt: "2026-10-05T08:00:00Z", declaredAt: "2026-10-05T08:00:00Z" }));
      localStorage.setItem("chefmealan-unlogged", JSON.stringify({}));
      localStorage.setItem("chefmealan-planned", JSON.stringify(plan));
      localStorage.setItem("seeded", "1"); }, [seed, PLAN]);
    await require("./adult.cjs")(page);
    await page.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await page.route("**/api/members", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ recipes: [] }) }));
    await page.goto(U + "/"); await page.waitForTimeout(1500);
    await page.locator("nav button").filter({ hasText: "Today" }).click(); await page.waitForTimeout(700);
    return page;
  };
  try {
    // changed by DT373 (0.4.7, board Stories325; Coach Milan's Go, 12 December 2026, 14:48): Today is one day, its band and two
    // blocks, My goal and Today's meals. Tomorrow and Earlier are the Plan's. A planned meal whose time has passed holds I ate
    // it on its row; I skipped it is inside the meal, opened from the row.
    // ---- 13:00: the band; breakfast has passed, lunch is next ----
    const page = await open("2026-10-19T11:00:00Z");
    const bands = await page.locator(".day-band").allTextContents();
    ok(JSON.stringify(bands) === JSON.stringify(["TodayMonday, October 19"]), "one band, Today: " + bands.join(" | "));
    ok(await page.locator(".plan-day").count() === 0, "no small blue day line inside the cards");
    const st = await page.locator(".day-band").first().evaluate((e) => { const c = getComputedStyle(e); return { pos: c.position, bg: c.backgroundColor, line: c.borderBottomColor, w: c.borderBottomWidth }; });
    ok(st.pos !== "sticky" && st.bg === "rgba(0, 0, 0, 0)" && st.line === "rgb(42, 114, 217)" && st.w === "3px", "the day is a header, not a button: no fill, a blue line under it, in the page");
    const order = await page.evaluate(() => { const at = (sel) => { const e = document.querySelector(sel); return e ? e.getBoundingClientRect().top + scrollY : -1; }; return { band: at(".day-band"), plan: at("section.plan"), meals: at(".today-meals") }; });
    ok(order.band < order.plan && order.plan < order.meals, "Today's band, then My goal, then Today's meals");
    const bRow = page.locator(".today-row").filter({ hasText: /^Breakfast, 07:30/ }).first();
    ok(/DaaM good protein crêpes/.test(await bRow.innerText()) && await bRow.locator("button").count() === 1 && await page.locator(".missed-ask, .open-missed").count() === 0, "breakfast, 07:30, has passed: its row holds its cross; nothing is asked");
    const log = await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).feedback.map((f) => `${f.meal.title}:${f.slot?.slotId}`));
    ok(log.includes("DaaM good protein crêpes:breakfast") && /As planned/.test(await page.locator(".today-row").filter({ hasText: /^Breakfast/ }).first().innerText()), "breakfast counts as planned; its row says so");
    // ---- 19:00: Skip it today, inside the meal, closes dinner on purpose; at 21:40 it stays skipped ----
    const p2 = await open("2026-10-19T17:00:00Z");
    ok(await p2.locator(".today-row.is-eaten").count() === 2 && await p2.locator(".today-row.is-planned").count() === 1, "19:00: breakfast and lunch count, dinner is ahead");
    // changed by DT386 (0.4.21): Skip it today left the page with its slot card; a dinner skipped before keeps its words and its Undo
    await p2.evaluate(() => { const k = "chefmealan-planned", p = JSON.parse(localStorage.getItem(k)); p["2026-10-19"].dinner.skipped = true; localStorage.setItem(k, JSON.stringify(p)); }); await p2.reload(); await p2.waitForTimeout(1500);
    const dRow = p2.locator(".today-row").filter({ hasText: /^Dinner, 20:00/ }).first();
    ok(/Skipped on purpose/.test(await dRow.innerText()) && await dRow.getByRole("button", { name: "Undo" }).count() === 1 && await p2.locator(".today-row.is-eaten").count() === 2, "a dinner skipped before is skipped on purpose, with Undo");
    await p2.clock.setFixedTime(new Date("2026-10-19T19:40:00Z")); await p2.evaluate(() => window.dispatchEvent(new Event("focus"))); await p2.waitForTimeout(900);
    ok(/Skipped on purpose/.test(await dRow.innerText()) && await p2.locator(".today-row.is-eaten").count() === 2, "21:40: a skipped dinner does not count");
    // ---- DS6 M, changed by DT373: one block, Today's meals, its heading inside; no Next card, no day cards ----
    ok(await p2.locator(".today-meals .card-head").filter({ hasText: "Today's meals" }).count() === 1 && await p2.locator(".next-meal, .days .day-card, section.cooking").count() === 0, "M, DT373: one block, Today's meals, its heading inside; no Next, no What's in the plan, no day cards");
    await p2.locator("nav button").filter({ hasText: "Plan" }).click(); await p2.waitForTimeout(700);
    await p2.getByRole("button", { name: "Week before" }).click(); await p2.waitForTimeout(500);
    await p2.locator(".day-strip button").filter({ hasText: /Sun 18/ }).first().click(); await p2.waitForTimeout(700);
    ok(/18 October/.test(await p2.locator("main").textContent()), "N, DT373: yesterday is in the Plan's days row");
    await p2.locator("nav button").filter({ hasText: "Today" }).click(); await p2.waitForTimeout(700);
    // ---- a one-portion recipe presets What is it? ----
    await require("./chef.cjs").toPlate(p2); await p2.waitForTimeout(700);
    await require("./chef.cjs").now(p2, 0) /* changed by DT370 */; await p2.waitForTimeout(400); await p2.locator(".pc-input input").fill("pudding"); await p2.locator(".pc-input input").press("Enter"); await p2.waitForTimeout(1500); // DT308.3 (0.3.154, board Stories236): the craving is typed in Chef Mealan's chat // DT301 (0.3.149, board Stories223): what you typed shows on Find ideas
    await p2.locator(".pc-card").filter({ hasText: "pudding" }).first().locator(".pc-add").click(); await p2.waitForTimeout(900);
    ok(/Sweet, a DaaM/.test(await p2.locator(".plan-line").textContent()), "the quark pudding on the Plate: Sweet, a DaaM, preset from its foods");
    ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.join(" | ") : ""}`);
  } catch (e) { ok(false, "ran to the end: " + e.message.split("\n")[0]); }
  finally { await b.close(); server.kill(); }
  console.log(fails.length ? `${fails.length} failed` : "all passed");
  process.exit(fails.length ? 1 : 0);
})();
