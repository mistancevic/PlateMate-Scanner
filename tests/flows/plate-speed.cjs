// B180 (0.3.212, board Stories315; Coach Milan, Go 1 December 2026, 09:05). AC1 to AC5: on a phone full of meals (600 meals
// over 150 days, 33 foods), with the processor slowed 4 times as a phone, the Plate never freezes for a second or more: open
// it, add a food, tap the pencil of Meal and day, tap Dinner, tap another day. Frozen time is the sum of the tasks over 50 ms
// from the tap until the screen is still. In 0.3.211 these were 2.6 to 7.1 seconds.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): the Plate has no save button; its last row, Recipe, is what stands at its end once it has a food.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path");
const S = require(path.resolve(__dirname, "../../design/boards/seedDT346n.cjs"));
const PORT = "3431", U = `http://127.0.0.1:${PORT}`, LIMIT = 1000;
const F = Object.values(S.foods); const it = (id, f, g) => ({ id, food: f, grams: g, locked: false });
const dishes = Array.from({ length: 40 }, (_, k) => ({ id: `d${k}`, title: `Dish ${k}`, items: [0, 1, 2, 3].map((j) => it(`d${k}i${j}`, F[(k + j * 3) % F.length], 50 + ((k * 7 + j * 13) % 200))), portion: 400, savedAt: "2026-10-01T10:00:00Z" }));
const slots = [["breakfast", "07:40"], ["lunch", "12:50"], ["dinner", "19:30"], ["snack", "16:00"]];
const feedback = []; let n = 0; const day0 = new Date("2026-11-30T12:00:00Z");
for (let d = 0; d < 150; d++) { const dt = new Date(day0.getTime() - d * 864e5).toISOString().slice(0, 10);
  for (const [s, t] of slots) { const m = dishes[(d * 3 + s.length) % 40]; feedback.push({ id: `h${++n}`, meal: JSON.parse(JSON.stringify(m)), status: "eaten", taste: "DaaM good", notes: "", createdAt: `${dt}T${t}:00+01:00`, ate: "all", slot: { date: dt, slotId: s, name: s, time: t }, ...(n % 5 === 0 ? { recipeId: S.burek.id } : {}) }); } }
const state = { ...S.state, meals: [...S.state.meals, ...dishes.slice(0, 25)], feedback: feedback.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1)) };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await sleep(500); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Berlin", locale: "en-GB" }); const p = await ctx.newPage(); p.setDefaultTimeout(30000);
    p.on("pageerror", (e) => errs.push(e.message)); await p.setExtraHTTPHeaders({ "X-Forwarded-For": "10.80.0.1" });
    await p.clock.setFixedTime(new Date("2026-12-01T08:30:00+01:00")); await p.addInitScript(S.init, state); await require("./adult.cjs")(p);
    await p.addInitScript(() => { window.__lt = []; new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push(e.duration); }).observe({ type: "longtask", buffered: true }); });
    await p.goto(U + "/today"); await p.getByText("Today", { exact: true }).first().waitFor(); await sleep(1500);
    const cdp = await ctx.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
    const frozen = async () => { await sleep(500); return Math.round(await p.evaluate(() => { const x = window.__lt.reduce((a, c) => a + c, 0); window.__lt = []; return x; })); };
    await p.evaluate(() => { window.__lt = []; });
    const step = async (ac, what, f) => { await f(); const ms = await frozen(); ok(ms < LIMIT, `${ac} ${what}: frozen ${ms} ms (under ${LIMIT})`); };
    await step("AC1", "open the Plate", async () => { await p.goto(U + "/plate"); await p.locator(".plan-line-pen").waitFor(); });
    await step("AC2", "add a food", async () => { await p.getByRole("button", { name: /^\+? ?Add$/ }).nth(7).click(); await p.locator(".recipe-row").first().waitFor(); }); // DT371: no Eat it to wait for; the end of the plate
    await step("AC3", "tap the pencil", async () => { await p.locator(".plan-line-pen").click(); await p.locator(".meal-line-open .pcal-row").first().waitFor(); });
    await step("AC4", "tap Dinner", async () => { await p.locator(".meal-line-open .pcal-row").filter({ hasText: /Dinner/ }).first().click(); await p.locator(".meal-line-meal", { hasText: "Dinner" }).waitFor(); });
    // DT383 (0.4.17): the sheet stays open after the tap on Dinner
    await step("AC5", "tap Wed 2", async () => { await p.locator(".meal-line-open button", { hasText: /Wed 2/ }).first().click(); await p.locator(".meal-line-open .pcal-row", { hasText: /Lunch.*nothing planned|nothing planned/ }).first().waitFor(); });
    ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.join(" | ") : ""}`);
  } catch (e) { ok(false, "walkthrough ran: " + e.message.split("\n")[0]); }
  await b.close(); server.kill();
  console.log(fail ? `${fail} FAILED` : "all passed"); process.exit(fail ? 1 : 0);
})();
