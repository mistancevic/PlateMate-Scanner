// Story B178 (0.3.202, board B178 on canvas Page 6; Coach Milan, Go 29 November 2026, 11:58). In 0.3.201 I ate it › stored a
// meal with no taste, and the app refused its whole stored copy at the next open (the red message Stored pilot data could not
// be read; the day empty). Here a phone opens with such a copy, as Coach Milan's backup of 29 November held it: three meals of
// today without the field. The app reads it, shows no red message, gives each the empty taste and saves again (AC2, AC3).
// Never rewrite these lines to fit a change: a stored copy the app wrote must always open.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Put it on the Plate left the page of a recipe opened from Recipes; the recipe goes on the Plate from a slot of Today (on-plate.cjs).
const doneMeal = require("./done-meal.cjs"); // DT383: the sheet stays open after a tap; Done closes it
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const PORT = "3588", U = `http://127.0.0.1:${PORT}`;
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.items = []; seed.title = "";
const food = (id, name, calories, protein, carbs, fats, fiber, extra = {}) => ({ ...seed.foods[0], id, name, brand: "", source: "label", calories, protein, carbs, fats, fiber, photo: undefined, photos: undefined, table: undefined, icon: undefined, places: [], ...extra });
const Q = food("q", "Körniger Frischkäse Tworog 2,5% Fett", 100, 12, 3, 4.5, 0, { barcode: "4056489000001" }), P = food("p", "Frischer Blätterteig", 400, 6, 36, 25, 1.5, { barcode: "4056489000002" }),
  E = food("e", "Eggs", 143, 12.6, 0.7, 9.5, 0, { source: "Reference table", refId: "egg" }), F = food("f", "Feta Leicht", 180, 17, 1, 12, 0, { barcode: "4056489000003" });
const it = (id, f, g, part) => ({ id, food: f, grams: g, locked: false, ...(part ? { part } : {}) });
const burek = { id: "m-burek", title: "Lazy Burek", kitchen: "Balkan", items: [it("a", Q, 250, "Filling"), it("b", P, 375, "Base"), it("d", E, 122, "Filling"), it("h", F, 150, "Filling")], makes: { n: 4, unit: "portions" }, portion: 224, savedAt: "2026-11-23T16:00:00Z",
  steps: ["Mix 250 g Körniger Frischkäse, 122 g eggs and 150 g Feta Leicht.", "Lay out 375 g Frischer Blätterteig, spread the filling, roll it up.", "Bake at 200 °C for 25 minutes."] };
const omelette = { id: "m-om", title: "Feta omelette", kitchen: "Balkan", items: [it("o1", E, 122), it("o2", F, 50)], portion: 172, savedAt: "2026-11-20T08:00:00Z", steps: ["Whisk 2 eggs with 50 g Feta Leicht.", "Cook in a hot pan for 4 minutes."] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const C = require("./cook-eat.cjs");
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await sleep(500); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const fails = [], errs = [];
  const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails.push(m); };
  try {
    const part = (m, g) => { const k = g / m.items.reduce((n, i) => n + i.grams, 0); return { ...m, id: "c-" + m.id + g, items: m.items.map((i) => ({ ...i, grams: Math.round(i.grams * k) })), portion: m.items.reduce((n, i) => n + Math.round(i.grams * k), 0) }; };
    // as 0.3.201 stored them: status, notes, the meal, its place, and no taste
    const card = (id, m, slotId, name, time, at) => ({ id, meal: m, status: "eaten", notes: "", createdAt: at, slot: { date: "2026-11-26", slotId, name, time }, ate: "all", recipeId: m.id.replace(/^c-|\d+$/g, "") });
    const stored = { ...seed, foods: [...seed.foods, Q, P, E, F], meals: [burek, omelette], feedback: [card("k1", part(burek, 224), "breakfast", "Breakfast", "07:30", "2026-11-26T06:40:00.000Z"), card("k2", part(omelette, 172), "breakfast", "Breakfast", "07:30", "2026-11-26T06:50:00.000Z"), { ...card("k3", part(burek, 448), "breakfast", "Breakfast", "07:30", "2026-11-26T07:00:00.000Z"), taste: null }] };
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, timezoneId: "Europe/Berlin" }); const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
    await p.clock.install({ time: new Date("2026-11-26T12:10:00+01:00") });
    await p.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
      localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: { weekdays: "work", hours: "fixed", move: "sitting", meals: 3 } }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: false, adultAt: "2026-10-06T09:00:00Z" }));
      localStorage.setItem("seeded", "1"); }, stored);
    await p.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await p.route("**/api/dish", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ makesIt: true, why: "", around: "", betterAs: "meal", holds: "" }) }));
    await p.route("**/api/members/foods**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, foods: [] }) }));
    const st = () => p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
    const body = async () => ((await p.locator("body").innerText()) ?? "").replace(/\s+/g, " ");
    const raw0 = JSON.parse(JSON.stringify(stored)).feedback;
    ok(raw0.length === 3 && !("taste" in raw0[0]) && !("taste" in raw0[1]) && raw0[2].taste === null, "the stored copy holds three meals with no taste, as 0.3.201 wrote them");
    await p.goto(U + "/today"); await p.waitForTimeout(400);
    ok(!/could not be read/.test(await body()), "B178 AC2: the app opens on that copy with no red message");
    await p.waitForTimeout(1800);
    let t = await body(), s = await st();
    ok(!/could not be read/.test(t) && /Lazy Burek/.test(t) && /Feta omelette/.test(t) && await p.locator(".today-meals .today-row.is-eaten").count() === 3, "B178 AC2: Today shows the three meals, each a row (DT373) ›");
    ok(s.feedback.length === 3 && s.feedback.every((f) => f.taste === "") && s.meals.length === 2 && s.foods.length === stored.foods.length, `B178 AC2: nothing is lost: 3 meals, 2 recipes and ${stored.foods.length} foods, and each meal now has the empty taste`);
    // AC3: the phone saves again: one more meal, then the app closed and opened
    await p.goto(U + "/my-recipes/m-om"); await p.waitForTimeout(1500); await require("./on-plate.cjs")(p);
    await p.locator(".plan-line-pen").click(); await p.waitForTimeout(400); await p.locator(".meal-line-open .pcal-row").filter({ hasText: /^\s*(✓\s*)?Lunch/ }).first().click(); await p.waitForTimeout(600); await doneMeal(p);
    await C.all(p, {});
    s = await st();
    const eaten = (x) => x.feedback.filter((f) => f.status === "eaten"); // the dish taken out of its slot with the cross stays stored as not used
    ok(eaten(s).length === 4 && s.feedback[0].slot?.slotId === "lunch" && s.feedback[0].taste === "", "B178 AC3: one more meal, cooked and logged with I ate it ›, is stored with the empty taste");
    await p.reload(); await p.waitForTimeout(2000); t = await body(); s = await st();
    ok(!/could not be read/.test(t) && eaten(s).length === 4 && await p.locator(".today-meals .today-row.is-eaten").count() === 4, "B178 AC3: the app closed and opened: no red message, and the four meals are there");
    await ctx.close();
    ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.slice(0, 3).join(" | ") : ""));
  } catch (e) { ok(false, "walkthrough error: " + (e && e.message)); }
  finally { await b.close(); server.kill(); process.exit(fails.length ? 1 : 0); }
})();
