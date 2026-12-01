// Board B180 (Coach Milan 1 December 2026, 08:41: Draw B180). The Plate with a phone full of meals: what I see at each tap.
// The pictures are the same before and after: the fix changes the time, not the look. The times come from
// /home/claude/perf/measure.cjs (Chrome slowed 4 times, as a phone; 600 meals over 150 days, 33 foods).
const path = require("node:path"), fs = require("node:fs"), { spawn } = require("node:child_process");
const ROOT = path.resolve(__dirname, "../.."); const { chromium } = require(path.resolve(ROOT, "node_modules/playwright"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/rs180"; fs.mkdirSync(R, { recursive: true });
const H = require("/home/claude/perf/heavy.cjs"); const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const PORT = "3794";
const FIX = "header, .topbar, .bottom-nav, nav { position: static !important; } .bottom-nav, .chat-fab, .toast, .snack { display: none !important; }";
(async () => {
  const s = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${PORT}/`); break; } catch { await sleep(500); } }
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, timezoneId: "Europe/Berlin", locale: "en-GB" }); const p = await ctx.newPage(); p.setDefaultTimeout(30000);
  await p.clock.setFixedTime(new Date("2026-12-01T08:30:00+01:00")); await p.addInitScript(H.init, H.state); await require(ROOT + "/tests/flows/adult.cjs")(p);
  const fix = () => p.evaluate((FIX) => { if (document.getElementById("bfix")) return; const st = document.createElement("style"); st.id = "bfix"; st.textContent = FIX; document.head.append(st); }, FIX);
  const vshot = async (name, sel) => { await fix(); await p.mouse.move(2, 2); await sleep(400);
    const y = sel ? await p.evaluate((sel) => { const e = document.querySelector(sel); return e ? Math.max(0, e.getBoundingClientRect().top + scrollY - 90) : 0; }, sel) : 0;
    await p.screenshot({ path: `${R}/${name}.png`, fullPage: true, clip: { x: 0, y, width: 390, height: 844 } }); console.log(name, y); };
  await p.goto(`http://127.0.0.1:${PORT}/plate`); await p.locator(".plan-line-pen").waitFor(); await sleep(1500); await vshot("80-1a");
  await p.getByRole("button", { name: /^\+? ?Add$/ }).nth(7).click(); await sleep(1500); await vshot("80-1b", ".plate-card");
  await p.locator(".plan-line-pen").click(); await sleep(1200); await vshot("80-1c");
  await p.locator(".meal-line-open .pcal-row").filter({ hasText: /Dinner/ }).first().click(); await sleep(1500); await vshot("80-1d");
  await p.locator(".meal-line-open button", { hasText: /Wed 2/ }).first().click(); await sleep(1500); await vshot("80-1e");
  await b.close(); s.kill(); })();
