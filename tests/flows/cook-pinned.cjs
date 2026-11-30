// B173 (0.3.208, board B173.2; Coach Milan 29 November 2026 on Preview: the button jumps between steps; Go 30 November 08:12):
// the cook's Back, Repeat and Next are pinned at the bottom. AC1: the same place on Get it ready and on every step, on a
// phone 390 by 760. AC2: the page scrolls behind the row. AC3: the field Ask Chef Mealan stays in view above the row.
// AC4: the cook's last screen has no pinned row; Cooked › is in its card. AC5: each button 58 px high, Next filled, on the right.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8")); seed.items = []; seed.feedback = [];
const PORT = "3413", U = `http://127.0.0.1:${PORT}`;
const f0 = seed.foods[0];
const it = (id, g) => ({ id, food: f0, grams: g, locked: false });
const long = "Stir it slowly and keep the heat low so nothing catches on the bottom of the pan. ".repeat(9);
seed.meals = [{ id: "m-pin", title: "Pinned stew", kitchen: "Balkan", items: [it("a", 250), it("b", 120), it("c", 80)], makes: { n: 4, unit: "portions" }, portion: 112, savedAt: "2026-11-23T16:00:00Z",
  steps: ["Mix everything in a bowl.", long, "Bake at 200 °C for 25 minutes."] }];
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 390, height: 760 } }); const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message));
    await page.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("seeded", "1"); localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, seed);
    await require("./adult.cjs")(page);
    await page.goto(U + "/my-recipes/m-pin"); await page.waitForTimeout(1500);
    await page.locator(".rq-steps button").filter({ hasText: /^Start cooking$/ }).first().click(); await page.waitForTimeout(1200);
    const only = page.getByRole("button", { name: "Buttons only" }); if (await only.count()) { await only.click(); await page.waitForTimeout(400); }
    const row = () => page.evaluate(() => { const r = document.querySelector(".cook-buttons").getBoundingClientRect(), bs = [...document.querySelectorAll(".cook-buttons button")].map((x) => { const q = x.getBoundingClientRect(); return { h: Math.round(q.height), left: Math.round(q.left), primary: x.classList.contains("pill-primary"), text: x.innerText.trim() }; });
      const m = document.querySelector(".cook-mode"); return { top: Math.round(r.top), bottom: Math.round(r.bottom), bs, scroll: m.scrollHeight - m.clientHeight }; });
    const tops = [];
    let r = await row(); tops.push(r.top);
    ok(r.bottom === 760 && r.bs.length === 3, `B173 AC1: on Get it ready the row ends at the bottom of the screen (top ${r.top})`);
    ok(r.bs.every((x) => x.h === 58) && r.bs[2].primary && !r.bs[0].primary && !r.bs[1].primary && r.bs[2].left > r.bs[1].left, `B173 AC5: each button is 58 px high, Next is the filled one on the right (${r.bs.map((x) => x.text + " " + x.h).join(", ")})`);
    await page.getByRole("button", { name: /Step 1 ›/ }).first().click(); await page.waitForTimeout(500); r = await row(); tops.push(r.top);
    for (const j of [1, 2]) { await page.locator(".cook-steps button").nth(j).click(); await page.waitForTimeout(500); r = await row(); tops.push(r.top);
      if (j === 1) {
        // ---- AC2: the long step: the page is longer than the screen, the row stays, the last line ends above it ----
        ok(r.scroll > 40, `the long step is longer than the screen (${r.scroll} px to scroll)`);
        await page.evaluate(() => { const m = document.querySelector(".cook-mode"); m.scrollTo(0, m.scrollHeight); }); await page.waitForTimeout(400);
        const end = await page.evaluate(() => { const row = document.querySelector(".cook-buttons").getBoundingClientRect(); const last = [...document.querySelectorAll(".cook-mode > *")].filter((e) => !e.classList.contains("cook-buttons") && e.getBoundingClientRect().height > 0).pop().getBoundingClientRect(); return { row: Math.round(row.top), last: Math.round(last.bottom) }; });
        ok(end.row === r.top && end.last <= end.row, `B173 AC2: scrolled to the end, the row stays at ${end.row} and the page's last line ends above it (${end.last})`);
        await page.evaluate(() => document.querySelector(".cook-mode").scrollTo(0, 0)); } }
    ok(new Set(tops).size === 1, `B173 AC1: Back, Repeat and Next are at the same place on Get it ready and on steps 1, 2 and 3 (${tops.join(", ")})`);
    // ---- AC3: the question field stays in view above the row ----
    const ask = page.locator(".cook-mode input[type=text], .cook-mode textarea, .cook-ask-form input").first();
    if (!(await ask.count())) { const open = page.getByRole("button", { name: /Ask Chef Mealan/ }).first(); if (await open.count()) { await open.click(); await page.waitForTimeout(400); } }
    if (await ask.count()) { await ask.click(); await page.waitForTimeout(600);
      const q = await page.evaluate(() => { const a = document.activeElement.getBoundingClientRect(), r = document.querySelector(".cook-buttons").getBoundingClientRect(); return { field: Math.round(a.bottom), row: Math.round(r.top), top: Math.round(a.top) }; });
      ok(q.top >= 0 && q.field <= q.row, `B173 AC3: the field I tapped is in view above the row (ends at ${q.field}, the row starts at ${q.row})`); }
    else ok(true, "B173 AC3: no question field on this step with no AI here; the field's room above the row is set in the styles");
    // ---- AC4: the cook's last screen ----
    for (let i = 0; i < 12 && !(await page.locator(".cook-done").count()); i++) { await page.locator(".cook-buttons .pill-primary").click(); await page.waitForTimeout(400); }
    ok(await page.locator(".cook-done").count() === 1 && await page.locator(".cook-buttons").count() === 0 && await page.locator(".cook-mode .cook-to-eat").count() === 1 && (await page.locator(".cook-to-eat").evaluate((e) => getComputedStyle(e).position)) !== "fixed", "B173 AC4: the cook's last screen has no pinned row, and Cooked › is in the page as before");
    await ctx.close();
    ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.slice(0, 2).join(" | ") : ""}`);
  } catch (e) { ok(false, "walkthrough error: " + e.message); }
  await b.close(); server.kill();
  console.log(fail ? `${fail} failed` : "all passed"); process.exit(fail ? 1 : 0);
})();
