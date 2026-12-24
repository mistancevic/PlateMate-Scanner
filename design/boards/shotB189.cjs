// Board B189 (Coach Milan 24 December 2026, 15:52: Draw): Health counts only after the foods have arrived. The pages are the
// real built app, main 0.4.23, with 20 foods. The alarms come from the real rule in server.ts (two reports, 20 then 0). The
// row Copy on the phone and its words in the log are drawn into the real page.
const path = require("node:path"), fs = require("node:fs"), { spawn } = require("node:child_process");
const ROOT = path.resolve(__dirname, "../.."); const { chromium } = require(path.join(ROOT, "node_modules/playwright"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/b189"; fs.mkdirSync(R, { recursive: true });
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.items = [];
// twenty of the app's own starter foods, written out by: npx tsx, STARTER_FOODS.slice(0, 20) of src/starter.ts
seed.foods = JSON.parse(fs.readFileSync(process.env.FOODS || "/home/claude/w/starter.json", "utf8"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), sizes = {};
const OUT = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:8px";
(async () => {
  const b = await chromium.launch({ executablePath: process.env.CHROME });
  const run = async (port, reports, shots) => {
    const s = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT: port, GEMINI_API_KEY: "" }, stdio: "ignore" }), U = `http://127.0.0.1:${port}`;
    for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await sleep(500); } }
    try {
      for (const foods of reports) await fetch(U + "/api/health/signal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "counts", v: "0.4.23", dev: "p1", counts: { recipes: 2, foods, meals: 3 }, del: { recipes: 0, foods: 0, meals: 0 } }) });
      const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: "Europe/Berlin" }); const p = await ctx.newPage();
      // the picture's own phone sends no report, so the alarm is only the one drawn on
      await p.route("**/api/health/signal", (r) => r.fulfill({ json: { ok: true } }));
      await p.addInitScript((s) => { localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConfirmedAt: "2026-10-06T09:00:00Z" })); localStorage.setItem("chefmealan-metrics-owner", "1"); localStorage.setItem("chefmealan-coach-demo", "1"); }, seed);
      const shot = async (n) => { await p.evaluate(() => { const st = document.createElement("style"); st.textContent = ".chat-fab,.bottom-nav,.toast,.snack{display:none!important} header,.topbar{position:static!important}"; document.head.append(st); scrollTo(0, 0); }); await p.mouse.move(2, 2); await sleep(500);
        const h = Math.min(n === "a-foods" ? 844 : 1000, await p.evaluate(() => document.documentElement.scrollHeight)); await p.setViewportSize({ width: 390, height: h }); await sleep(200); await p.screenshot({ path: `${R}/${n}.png` }); await p.setViewportSize({ width: 390, height: 844 }); sizes[n] = [390, h]; };
      const health = async () => { await p.goto(U + "/today"); await sleep(1800); await p.locator("header .menu-button").click(); await sleep(700); await p.locator(".menu-row.owner-row, .owner-row").first().click(); await sleep(900); await p.locator(".owner-health").click(); await sleep(1500); };
      await shots(p, { U, shot, health });
      await ctx.close();
    } finally { s.kill(); }
  };
  await run("3971", [20, 0], async (p, { U, shot, health }) => {
    await p.goto(U + "/foods"); await sleep(2000); await shot("a-foods");
    await health(); console.log((await p.locator(".health-alarm").innerText()).replace(/\s+/g, " ")); await shot("a-alarm");
    const draw = (v) => p.evaluate(([v, OUT]) => { document.querySelector(".b189")?.remove(); const rows = [...document.querySelectorAll(".health-alarm .dev-row")].filter((r) => !r.classList.contains("health-mail")), r = document.createElement("div"); r.className = "dev-row b189"; r.style.cssText = OUT + ";background:#fff8d6"; r.innerHTML = `<span>Copy on the phone</span><b>${v}</b>`; rows.at(-1).after(r);
      const li = document.querySelector(".health-log li"); const o = li.querySelector(".b189l"); if (o) { o.nextSibling.remove(); o.remove(); } const sp = document.createElement("span"); sp.className = "b189l"; sp.style.cssText = "background:#fff8d6;color:inherit;font-weight:400;" + OUT.replace("outline-offset:3px", "outline-offset:1px"); sp.textContent = v === "Was there" ? "The phone's copy was there" : "The phone's copy was gone"; const br = document.createElement("br"); li.querySelector("br:last-of-type").after(sp, br); }, [v, OUT]);
    await draw("Was there"); await shot("n-there"); await draw("Was gone"); await shot("n-gone");
  });
  await run("3972", [20, 20], async (p, { shot, health }) => { await health(); await shot("n-none"); });
  fs.writeFileSync(path.join(__dirname, "sizesB189.json"), JSON.stringify(sizes, null, 1)); console.log(sizes); await b.close();
})();
