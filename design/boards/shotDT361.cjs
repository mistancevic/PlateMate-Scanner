// Board DT361 (Coach Milan 1 December 2026, 12:02: OK. Let's test it visually). Today with what waits on me: in main, 0.3.212,
// each in its own shape and place; new, one block Open. The phone at 14:00: breakfast (07:30) planned and not eaten, Lazy
// Burek cooked with no meal set, and a plate left as a draft (eggs). The new flow is drawn into the real Today.
const path = require("node:path"), fs = require("node:fs"), { spawn } = require("node:child_process");
const ROOT = path.resolve(__dirname, "../.."); const { chromium } = require(path.resolve(ROOT, "node_modules/playwright"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/rs361"; fs.mkdirSync(R, { recursive: true });
const S = require("./seedDT346n.cjs"); const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const PORT = "3796";
const OUT = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px";
const FIX = "header, .topbar, .bottom-nav, nav, .cook-strip { position: static !important; } .bottom-nav, .chat-fab, .toast, .snack { display: none !important; } *:has(> .cook-mode) > *:not(.cook-mode), body:has(.cook-mode) header { display: none !important; } .cook-mode { position: static !important; overflow: visible !important; } .cook-mode .cook-buttons { position: static !important; }";
(async () => {
  const s = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${PORT}/`); break; } catch { await sleep(500); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 2, timezoneId: "Europe/Berlin", locale: "en-GB" }); const p = await ctx.newPage(); p.setDefaultTimeout(8000);
  await p.clock.setFixedTime(new Date("2026-12-01T14:00:00+01:00")); await p.addInitScript(S.init, { ...S.state, feedback: [] }); await require(ROOT + "/tests/flows/adult.cjs")(p);
  const fix = () => p.evaluate((FIX) => { if (document.getElementById("bfix")) return; const st = document.createElement("style"); st.id = "bfix"; st.textContent = FIX; document.head.append(st); }, FIX);
  const go = async (u) => { await p.goto(`http://127.0.0.1:${PORT}${u}`); await sleep(1700); await fix(); };
  const shot = async (name) => { await fix(); await p.mouse.move(2, 2); await sleep(400); await p.screenshot({ path: `${R}/${name}.png`, fullPage: true }); console.log(name, await p.evaluate(() => document.documentElement.scrollHeight)); };
  // breakfast planned: Plan, Breakfast, the first meal offered
  await go("/plan"); await p.locator(".menu-row", { hasText: /Breakfast/ }).first().click(); await sleep(800);
  await p.locator(".menu-row, button").filter({ hasText: "Skyr bowl with berries" }).first().click(); await sleep(1000);
  // Lazy Burek cooked, no meal set
  await go("/my-recipes/m-burek"); await p.getByRole("button", { name: "Put it on the Plate" }).click(); await sleep(1200);
  await p.getByRole("button", { name: "Prepare it ›" }).first().click(); await sleep(1200); const only = p.getByRole("button", { name: "Buttons only" }); if (await only.count()) { await only.click(); await sleep(300); }
  for (let i = 0; i < 25 && !(await p.locator(".cook-to-eat").count()); i++) { const s1 = p.getByRole("button", { name: /Step 1 ›/ }).first(); if (await s1.count()) await s1.click(); else await p.locator(".cook-mode").getByRole("button", { name: /^Next ›|^Done/ }).first().click({ timeout: 4000 }).catch(() => {}); await sleep(350); }
  await p.locator(".cook-to-eat").click(); await sleep(1300);
  // In main: Today as it is
  await go("/today"); await shot("61-1a");
  console.log(await p.evaluate(() => [...document.querySelectorAll("main > *, main section, .missed-ask, .cook-strip")].map((e) => e.className).filter(Boolean).slice(0, 40).join(" | ")));
  // New: the block Open under My goal, where the cook strip stood; the strip, the plan's question and nothing else moves into it
  const OPEN = (lines) => p.evaluate(([lines, OUT]) => {
    document.querySelectorAll(".cook-strip, .missed-ask").forEach((e) => (e.style.display = "none"));
    const at = document.querySelector(".howto-today") || document.querySelector("section.plan");
    const sec = document.createElement("section"); sec.className = "card open-block"; sec.style.cssText = OUT + ";padding:14px 14px 6px";
    sec.innerHTML = `<p class="card-head" style="margin:0 0 6px">Open <span class="muted" style="font-weight:600">· ${lines.length}</span></p>` + lines.map((l) => `<div style="display:flex;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--line, #e3e8f2)">
      <div style="flex:1;min-width:0;display:flex;flex-direction:column"><small class="muted" style="font-weight:700">${l.kind}</small><b>${l.title}</b>${l.sub ? `<small class="muted">${l.sub}</small>` : ""}${l.extra || ""}</div>
      <button type="button" class="pill pill-small pill-primary" style="flex:none;min-width:96px;justify-content:center">${l.go}</button>${l.x ? `<button type="button" class="icon" aria-label="${l.x}" style="flex:none;width:32px;height:32px;font-size:18px;color:var(--muted)">✕</button>` : ""}</div>`).join("");
    if (!lines.length) return; at.before(sec); }, [lines, OUT]);
  const L = { cook: { kind: "Cooked at 14:00 · no meal yet", title: "Lazy Burek", sub: "Ready to eat", go: "I ate it", x: "End the cook" },
    draft: { kind: "Draft on the Plate", title: "Eggs", go: "Go on ›", x: "Empty the plate" },
    bf: { kind: "Breakfast, 07:30 · time passed", title: "Skyr bowl with berries", sub: "Did you have it?", go: "I ate it", x: "I skipped it" } };
  // Coach Milan 13:11: every line the same: one button with the same words (no › where it stays in the block) and ✕
  // a plate left as a draft: one food on the Plate, then back to Today
  await go("/plate"); await p.getByRole("button", { name: /^\+? ?Add$/ }).nth(7).click(); await sleep(800);
  await go("/today"); await OPEN([L.cook, L.draft, L.bf]); await shot("61-2a");
  // I ate it on the breakfast line: logged for real (through the plan's own button), the line goes
  await go("/today"); await p.locator(".missed-ask").getByRole("button", { name: /I ate it/ }).first().click(); await sleep(1200);
  await go("/today"); await OPEN([L.cook, L.draft]); await shot("61-2b");
  // the rest resolved for real: Lazy Burek eaten (the strip's I ate it), the plate emptied; nothing is open, the block is gone
  await go("/today"); await p.locator(".cook-strip .cs-main").click().catch((e) => console.log("strip", e.message.slice(0, 80))); await sleep(1500);
  // main already asks Which meal was it? on the Plate when the strip's I ate it has no meal: Lunch
  await p.locator(".pcal-row").filter({ hasText: /Lunch/ }).first().click().catch((e) => console.log("lunch", e.message.slice(0, 80))); await sleep(1500);
  await go("/plate"); await p.getByRole("button", { name: /Empty plate/ }).first().click().catch((e) => console.log("empty", e.message.slice(0, 80))); await sleep(600);
  const again = p.getByRole("button", { name: /Empty|Yes|Tap again/ }); if (await again.count()) { await again.first().click().catch(() => {}); await sleep(600); }
  await go("/today"); console.log("left", await p.evaluate(() => [...document.querySelectorAll(".cook-strip, .missed-ask")].map((e) => e.innerText.slice(0, 60)).join(" | ")));
  await shot("61-2c");
  await b.close(); s.kill(); })();
