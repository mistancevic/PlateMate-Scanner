// Board B177 (Coach Milan 1 December 2026, 00:04: draw it and I can judge). A plate is a draft until I confirm it (product
// model R9). 77-1* and 77-2*: main, 0.3.211, this repo built, the clock at 14:00 so lunch (13:45) has passed and dinner is
// ahead. 77-3* to 77-5*: the new flow, drawn into the real pages in the browser. A long page is two clips, -t and -b.
// The seed is seedDT346n.cjs with no meals eaten. CHROME=/usr/bin/google-chrome when Playwright has no browser of its own.
const path = require("node:path"), fs = require("node:fs"), { spawn } = require("node:child_process");
const ROOT = path.resolve(__dirname, "../.."); const { chromium } = require(path.resolve(ROOT, "node_modules/playwright"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/rs177"; fs.mkdirSync(R, { recursive: true });
const S = require("./seedDT346n.cjs"); const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const PORT = process.env.PORT || "3792";
const OUT = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px";
const FIX = "*:has(> .cook-mode) > *:not(.cook-mode), body:has(.cook-mode) header, body:has(.cook-mode) .topbar { display: none !important; } .cook-mode { position: static !important; overflow: visible !important; } .cook-mode .cook-buttons { position: static !important; } .cook-mode:has(.cook-buttons) { padding-bottom: 16px !important; } header, .topbar, .bottom-nav, nav, .cook-strip { position: static !important; } .bottom-nav, .chat-fab { display: none !important; } .toast, .snack { display: none !important; } .plate-card > .plate-end > .prepare-it.pill-primary, .plate-card > .ways-out-col > .pill-primary { position: static !important; box-shadow: none !important; width: 100% !important; } main { padding-bottom: 24px !important; }";
const STATE = { ...S.state, feedback: [] };
(async () => {
  const s = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${PORT}/`); break; } catch { await sleep(500); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let ip = 0;
  const fix = (p) => p.evaluate((FIX) => { if (document.getElementById("bfix")) return; const st = document.createElement("style"); st.id = "bfix"; st.textContent = FIX; document.head.append(st); }, FIX);
  const open = async (url) => { const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 2, timezoneId: "Europe/Berlin", locale: "en-GB" }); const p = await ctx.newPage(); p.setDefaultTimeout(8000);
    await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.77.0.${++ip}` });
    await p.clock.setFixedTime(new Date("2026-12-01T14:00:00+01:00")); await p.addInitScript(S.init, STATE); await require(path.resolve(ROOT, "tests/flows/adult.cjs"))(p);
    await p.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await p.goto(`http://127.0.0.1:${PORT}${url}`); await sleep(1900); await fix(p); return p; };
  const go = async (p, url) => { await p.goto(`http://127.0.0.1:${PORT}${url}`); await sleep(1700); await fix(p); };
  const Q_ = `const q = (s) => (s.startsWith("JS:") ? [eval(s.slice(3))].flat().filter(Boolean) : [...document.querySelectorAll(s)]);`;
  const shot = async (p, name, from, to) => { await p.mouse.move(2, 2); await sleep(350);
    if (!from) { await p.screenshot({ path: `${R}/${name}.png`, fullPage: true }); console.log(name, "full", await p.evaluate(() => document.documentElement.scrollHeight)); return; }
    const r = await p.evaluate(([Q_, from, to]) => { eval(Q_ + "globalThis.__q = q"); const q = globalThis.__q; const fa = q(from)[0], te = to ? q(to).pop() : null; if (!fa) return null; const a = fa.getBoundingClientRect(), e = te ? te.getBoundingClientRect() : a;
      return { y: a.top + scrollY - 12, h: e.bottom - a.top + 26 }; }, [Q_, from, to]);
    if (!r) { console.log(name, "MISSING", from); return; }
    await p.screenshot({ path: `${R}/${name}.png`, fullPage: true, clip: { x: 0, y: Math.max(0, r.y), width: 390, height: r.h } }); console.log(name, Math.round(r.h)); };
  const two = async (p, name, t0, t1, b0, b1) => { await shot(p, `${name}-t`, t0, t1); await shot(p, `${name}-b`, b0, b1); };
  const card = (t) => `JS:[...document.querySelectorAll('section.card, section, .card')].find((s) => s.innerText.trim().startsWith(${JSON.stringify(t)}))`;
  const txt = (p, sel) => p.evaluate((sel) => document.querySelector(sel)?.innerText.replace(/\n+/g, " / ").slice(0, 400) ?? "none", sel);
  const run = async (name, f) => { if (ONLY.length && !ONLY.some((o) => name.startsWith(o))) return; try { await f(); } catch (e) { console.log("ERR", name, e.message.slice(0, 300)); } };
  // the plate I build: eggs and skyr
  const build = async (p) => { await p.getByRole("button", { name: /^\+? ?Add$/ }).nth(7).click(); await sleep(700);
    await p.getByRole("button", { name: "+ Add more to your plate" }).click(); await sleep(700); await p.getByPlaceholder("Search all foods").fill("Skyr"); await sleep(900);
    await p.getByRole("button", { name: /^\+? ?Add$/ }).first().click(); await sleep(800); await p.getByRole("button", { name: "Close" }).first().click().catch(() => {}); await sleep(600); await fix(p); };
  const pen = async (p, meal) => { if (!(await p.locator(".meal-line-open").count())) { await p.locator(".plan-line-pen").click(); await sleep(500); } if (meal) { await p.locator(".meal-line-open .pcal-row").filter({ hasText: meal }).first().click(); await sleep(900); } };
  const TOP = ".plan-line", TOPEND = "JS:document.querySelector('.meal-line-open')?.parentElement?.querySelector('.meal-line-open ~ small, .meal-line-open ~ p') || document.querySelector('.meal-line-open')";
  const cook = async (p, meal) => { await p.getByRole("button", { name: "Put it on the Plate" }).click(); await sleep(1200);
    if (meal) { await pen(p, meal); await p.locator(".plan-line-close").click().catch(() => {}); await sleep(300); }
    await p.getByRole("button", { name: "Prepare it ›" }).first().click(); await sleep(1200); const only = p.getByRole("button", { name: "Buttons only" }); if (await only.count()) { await only.click(); await sleep(300); }
    for (let i = 0; i < 25 && !(await p.locator(".cook-to-eat").count()); i++) { const s1 = p.getByRole("button", { name: /Step 1 ›/ }).first(); if (await s1.count()) await s1.click(); else await p.locator(".cook-mode").getByRole("button", { name: /^Next ›|^Done/ }).first().click({ timeout: 4000 }).catch(() => {}); await sleep(350); } await fix(p); };
  // ================= In main, 0.3.211 =================
  await run("77-1", async () => { let p = await open("/plate"); await build(p); await pen(p, null);
    console.log("line open html", await p.evaluate(() => { const o = document.querySelector(".meal-line-open"); return o ? o.parentElement.className + " :: " + [...o.parentElement.children].map((c) => c.tagName + "." + c.className).join(" | ") : "none"; }));
    await shot(p, "77-1a"); await pen(p, /^\s*(✓\s*)?Lunch/); await shot(p, "77-1b");
    console.log("end", await txt(p, ".plate-end"));
    await go(p, "/today"); await shot(p, "77-1c", card("Today's meals"), card("Today's meals")); await p.context().close();
    p = await open("/plate"); await build(p); await pen(p, /Dinner/); await shot(p, "77-1d"); console.log("end dinner", await txt(p, ".plate-end")); await p.context().close(); });
  await run("77-2", async () => { const p = await open("/my-recipes/m-burek"); await cook(p, null); await shot(p, "77-2a");
    await p.locator(".cook-to-eat").click(); await sleep(1300); await fix(p); await shot(p, "77-2b", "header", card("Today"));
    await go(p, "/plate"); await shot(p, "77-2c", "header", "JS:[...document.querySelectorAll('button')].find((b) => b.innerText.trim() === 'Photo or scan')");
    await go(p, "/plan"); await p.locator(".menu-row", { hasText: /Lunch/ }).first().click(); await sleep(900); await shot(p, "77-2d");
    await p.locator("button, .menu-row").filter({ hasText: "Lazy Burek" }).first().click(); await sleep(1100); await fix(p); await shot(p, "77-2e");
    console.log("plan after", await txt(p, "main")); await p.context().close(); });
  // a cook with its meal, for the pictures the new flow is drawn into
  await run("77-x", async () => { const p = await open("/my-recipes/m-burek"); await cook(p, /^\s*(✓\s*)?Lunch/); await p.locator(".cook-to-eat").click(); await sleep(1300); await fix(p);
    console.log("card", await p.evaluate(() => document.querySelector(".next-cook")?.outerHTML.replace(/<svg[\s\S]*?<\/svg>/g, "<svg/>").replace(/\s+/g, " ").slice(0, 900) ?? "none"));
    await shot(p, "77-x-card", "header", ".next-meal");
    await p.locator(".next-cook").getByRole("button").first().click(); await sleep(1200); await fix(p); await shot(p, "77-x-ate"); console.log("after ate", (await txt(p, "main")).slice(0, 400)); await p.context().close(); });

  // ================= New: the flow whole (drawn into the real pages) =================
  const ED = (p, a) => p.evaluate(([a, OUT]) => { const mark = (e) => { if (e) e.style.cssText += ";" + OUT; };
    const sm = document.querySelector(".meal-line-small"); if (sm && a.small) { sm.textContent = a.small; mark(sm.closest(".meal-line")); }
    const ll = document.querySelector(".live-line"); if (ll && a.line) { ll.textContent = a.line; mark(ll); }
    const pe = document.querySelector(".plate-end"); if (pe && a.ends) { const pr = pe.querySelector(".prepare-it");
      for (const [where, cls, text] of a.ends) { const bt = document.createElement("button"); bt.type = "button"; bt.className = "pill pill-wide " + cls; bt.textContent = text; bt.style.cssText = "position:static;box-shadow:none;width:100%"; where === "before" ? pe.insertBefore(bt, pr) : pr.after(bt); }
      if (a.prepLow) pr.classList.remove("pill-primary"); mark(pe); }
    document.querySelectorAll(".pd-card .pd-slot, .plate-card .pd-tag").forEach(() => {}); }, [a, OUT]);
  const CARD = (p, head, title, small, btn, extra) => p.evaluate(([head, title, small, btn, extra, OUT]) => { const nm = document.querySelector(".next-meal"); const sec = document.createElement("section"); sec.className = "next-meal"; sec.id = "b177card";
    sec.innerHTML = `<div class="card next-planned next-cook" style="${OUT}"><p class="label next-head">${head}</p><div class="log-photo recipe-tile-blank"></div><div class="next-planned-text"><b>${title}</b><small>${small}</small></div><div class="button-row next-planned-acts"><button type="button" class="pill pill-small pill-primary">${btn}</button></div>${extra || ""}</div>`;
    nm.before(sec); }, [head, title, small, btn, extra, OUT]);
  // DT361's block Open (board Stories316): B177's two Today pieces are lines in it (Coach Milan 13:16)
  const OPEN = (p, lines) => p.evaluate(([lines, OUT]) => {
    document.querySelectorAll(".cook-strip, .missed-ask").forEach((e) => (e.style.display = "none"));
    const at = document.querySelector(".howto-today") || document.querySelector("section.plan");
    const sec = document.createElement("section"); sec.className = "card open-block"; sec.id = "b177open"; sec.style.cssText = OUT + ";padding:14px 14px 6px";
    sec.innerHTML = `<p class="card-head" style="margin:0 0 6px">Open <span class="muted" style="font-weight:600">· ${lines.length}</span></p>` + lines.map((l) => `<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:10px 0;border-top:1px solid var(--line, #e3e8f2)">
      <div style="flex:1;min-width:0;display:flex;flex-direction:column"><small class="muted" style="font-weight:700">${l.kind}</small><b>${l.title}</b>${l.sub ? `<small class="muted">${l.sub}</small>` : ""}</div>
      <button type="button" class="pill pill-small pill-primary" style="flex:none;min-width:96px;justify-content:center">${l.go}</button><button type="button" class="icon" aria-label="${l.x}" style="flex:none;width:32px;height:32px;font-size:18px;color:var(--muted)">✕</button>${l.extra ? `<div style="flex-basis:100%">${l.extra}</div>` : ""}</div>`).join("");
    at.before(sec); }, [lines, OUT]);
  const ROWS = `<p class="label" style="margin:2px 0 6px">Which meal was it?</p><div class="meal-line-open" style="margin:0"><div class="pcal-rows"><button type="button" class="pcal-row"><b>Breakfast</b><span>07:30 · not eaten</span></button><button type="button" class="pcal-row"><b>Lunch</b><span>13:45 · next</span></button><button type="button" class="pcal-row"><b>Dinner</b><span>20:00</span></button><button type="button" class="pcal-row"><b>Snack</b><span>now</span></button></div></div>`;
  await run("77-3", async () => { let p = await open("/plate"); await build(p); await pen(p, /^\s*(✓\s*)?Lunch/);
    await ED(p, { small: "Draft. Not counted yet.", line: "A draft for today's Lunch. Nothing counts until you confirm it below.", ends: [["after", "", "Put it in Lunch, eaten"]] });
    await two(p, "77-3b", "header", ".live-says", ".plate-end", ".plate-end"); await p.context().close();
    p = await open("/plate"); await build(p); await go(p, "/today");
    await CARD(p, "Lunch, 13:45 · a draft", "Eggs &amp; Skyr", "On your plate. Not counted yet.", "Go on ›"); await shot(p, "77-3c", "header", "#b177card"); await p.context().close(); });
  await run("77-4", async () => { const p = await open("/plate"); await build(p); await pen(p, /Dinner/); await shot(p, "77-4b", "header", ".live-says");
    await ED(p, { small: "Draft. Not in your plan yet.", line: "A draft for today's Dinner. Nothing goes into your plan until you confirm it below.", ends: [["before", "pill-primary", "Put it in Dinner"]], prepLow: true });
    await two(p, "77-4a", "header", ".live-says", ".plate-end", ".plate-end"); await p.context().close(); });
  await run("77-5", async () => { const p = await open("/my-recipes/m-burek"); await cook(p, null); await p.locator(".cook-to-eat").click(); await sleep(1300); await fix(p);
    const COOK = { kind: "Cooked at 14:00 · no meal yet", title: "Lazy Burek", sub: "Ready to eat", go: "I ate it", x: "End the cook" };
    await OPEN(p, [COOK]); await shot(p, "77-5b", "header", "#b177open");
    await go(p, "/today"); await OPEN(p, [{ ...COOK, extra: ROWS }]); await shot(p, "77-5c", "header", "#b177open");
    await go(p, "/plan"); await p.locator(".menu-row", { hasText: /Lunch/ }).first().click(); await sleep(900);
    await p.evaluate((OUT) => { const e = [...document.querySelectorAll("button, .menu-row")].find((x) => x.innerText.includes("Lazy Burek")); const d = document.createElement("div"); d.className = "card"; d.style.cssText = "margin:8px 0;padding:12px;" + OUT;
      d.innerHTML = `<b style="display:block;font-size:15px">You cooked Lazy Burek today at 14:00.</b><small style="display:block;margin:4px 0 10px">It has no meal yet. Is this that lunch?</small><div class="button-row"><button type="button" class="pill pill-small pill-primary">Yes, this is it</button><button type="button" class="pill pill-small">No, plan it again</button></div>`; e.after(d); }, OUT);
    await shot(p, "77-6a"); await p.evaluate(() => document.querySelector(".card[style*='outline']")?.remove());
    await p.locator("button, .menu-row").filter({ hasText: "Lazy Burek" }).first().click(); await sleep(1100); await fix(p);
    await p.evaluate((OUT) => { const e = [...document.querySelectorAll("small, span, p")].find((x) => /^my recipe/.test(x.innerText.trim())); if (!e) return; e.innerHTML = "Cooked at 14:00, ready to eat";
      const bt = document.createElement("button"); bt.type = "button"; bt.className = "pill pill-small pill-primary"; bt.textContent = "I ate it ›"; bt.style.marginTop = "8px"; e.after(bt); let n = e; for (let i = 0; i < 4 && n.parentElement && !/menu-row|slot|card/.test(n.className); i++) n = n.parentElement; n.style.cssText += ";" + OUT; }, OUT);
    await shot(p, "77-6b"); await p.context().close(); });
  await run("77-y", async () => { const p = await open("/my-recipes/m-burek"); await cook(p, /^\s*(✓\s*)?Lunch/); await p.locator(".cook-to-eat").click(); await sleep(1300); await fix(p);
    await p.locator(".next-cook").getByRole("button").first().click(); await sleep(1200); await fix(p); await shot(p, "77-5d", card("Today's meals"), card("Today's meals")); await p.context().close(); });

  // ================= Redrawn 1 December 2026 on product model 1.5, R9: saves in the moment, only eaten waits =================
  const TAG = (p, kind, small, line) => p.evaluate(([kind, small, line, OUT]) => {
    const st = { Draft: "background:#fff3c4;color:#6b4e00", Planned: "background:#e3edfb;color:#123a7a", Eaten: "background:#dff3e6;color:#17663a", Saved: "background:#dff3e6;color:#17663a" }[kind];
    // the plate's status as a document, in the bar beside Plate (Coach Milan 11:19: G; 11:23: Draft or Saved, for the document only)
    const h = document.querySelector("header, .topbar"), ttl = h ? [...h.querySelectorAll("*")].find((e) => e.children.length === 0 && e.textContent.trim() === "Plate") : null;
    if (ttl) { const s = document.createElement("span"); s.textContent = kind; s.style.cssText = `flex:none;margin-left:8px;display:inline-block;padding:2px 8px;border-radius:999px;font-size:12px;font-weight:800;white-space:nowrap;${st};${OUT};outline-offset:2px`; ttl.after(s);
      const goal = [...h.querySelectorAll("*")].find((e) => e.children.length === 0 && /Maintain/.test(e.textContent)); if (goal) { goal.style.minWidth = "0"; goal.style.overflow = "hidden"; goal.style.textOverflow = "ellipsis"; goal.style.whiteSpace = "nowrap"; } }
    const sm = document.querySelector(".meal-line-small"); if (sm) { if (small === null) sm.remove(); else if (small) sm.textContent = small; }
    const ll = document.querySelector(".live-line"); if (ll && line) { ll.textContent = line; ll.style.cssText += ";" + OUT; } }, [kind, small, line, OUT]);
  await run("77-7", async () => { let p = await open("/plate"); await build(p); await pen(p, null); await TAG(p, "Draft", undefined, null); await shot(p, "77-7a", "header", ".live-says"); await p.context().close();
    p = await open("/plate"); await build(p); await pen(p, /^\s*(✓\s*)?Lunch/);
    await TAG(p, "Draft", null, "Set for Lunch. It counts once you eat it."); await two(p, "77-7b", "header", ".live-says", ".plate-end", ".plate-end");
    // Today while the plate is a draft: a line in Open (DT361; Coach Milan 11:26, 13:16). A fresh phone, since
    // main still logs Lunch at the pencil: the draft is built and left with no meal, so the numbers are the draft's truth
    await p.context().close(); p = await open("/plate"); await build(p); await go(p, "/today"); await OPEN(p, [{ kind: "Draft on the Plate", title: "Eggs &amp; Skyr", go: "Go on ›", x: "Empty the plate" }]);
    await shot(p, "77-7c", "header", "#b177open"); await p.context().close();
    p = await open("/plate"); await build(p); await pen(p, /^\s*(✓\s*)?Lunch/); await p.locator(".plan-line-close").click().catch(() => {}); await sleep(500);
    await TAG(p, "Saved", undefined, null); await shot(p, "77-7d", "header", ".pd-card, .plate-card .card"); // the board uses its top 650 px (cropped after)
    await p.context().close(); });
  await run("77-8", async () => { const p = await open("/plate"); await build(p); await pen(p, /Dinner/);
    await TAG(p, "Saved", undefined, null); await shot(p, "77-8a", "header", ".live-says"); await p.context().close(); });
  await b.close(); s.kill();
})();
