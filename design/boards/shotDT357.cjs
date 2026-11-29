// Board DT357 (Coach Milan 29 November 2026, 22:58: draw it): one place for the owner's tools, with Health.
// 57-1*: main, 0.3.205, a local run as the owner (no account: the local phone is the owner, the coach demo flag gives Admin).
// 57-2*, 57-4*, 57-5a are drawn: the same real pages on main with the change put into the page in the browser.
// Nothing in the app changes for a drawing. CHROME=/usr/bin/google-chrome when Playwright has no browser of its own.
const path = require("node:path"), fs = require("node:fs"), { spawn } = require("node:child_process");
const ROOT = process.env.BEFORE_ROOT || path.resolve(__dirname, "../..");
const { chromium } = require(path.resolve(__dirname, "../../node_modules/playwright"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/rs357"; fs.mkdirSync(R, { recursive: true });
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.items = [];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PORT = process.env.PORT || "3773";
const OUT = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px";
const NOTE = `${OUT};background:#fff8d6;padding:8px 10px;margin:12px 0;font-size:14px;line-height:1.45;color:#172742;font-weight:400;text-align:left`;
const RED = "#b3261e";
const serve = async () => { const s = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${PORT}/`); break; } catch { await sleep(500); } } return s; };
// the pieces drawn into the page; they use the app's own classes (card, menu-row, pill, label, small)
const DRAW = `
const OUT = ${JSON.stringify(OUT)}, RED = ${JSON.stringify(RED)};
const head = (back) => '<div class="menu-head"><button class="link">‹ ' + back + '</button><button class="link">Close</button></div>';
const icon = (d) => '<span class="menu-icon"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg></span>';
const IC = { owner: '<path d="M12 2 4 5v6c0 5 3.4 9.3 8 11 4.6-1.700 8-6 8-11V5z"/><path d="M12 8v4"/><path d="M12 16h.01"/>', health: '<path d="M3 12h4l3-8 4 16 3-8h4"/>', admin: '<path d="M12 2 4 5v6c0 5 3.4 9.300 8 11 4.6-1.700 8-6 8-11V5z"/><path d="m9 12 2 2 4-4"/>', dev: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>', metrics: '<path d="M3 3v18h18"/><path d="m7 15 4-5 3 3 5-7"/>', costs: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>', share: '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3M21 17v4h-4"/>', deploy: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/><path d="M5 21h14"/>', support: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/>' };
const row = (ic, name, small, extra) => '<button class="menu-row"' + (extra && extra.style ? ' style="' + extra.style + '"' : '') + '>' + icon(IC[ic]) + '<span class="menu-row-text"><b>' + name + '</b>' + (small ? '<small>' + small + '</small>' : '') + '</span>' + ((extra && extra.badge) || '') + '<span aria-hidden="true">›</span></button>';
const badge = (t) => '<span style="background:' + RED + ';color:#fff;border-radius:999px;padding:2px 9px;font-size:12.5px;font-weight:700;margin-right:6px;white-space:nowrap">' + t + '</span>';
const alarm = (o) => '<section class="card" style="display:flex;flex-direction:column;gap:8px;border:2px solid ' + (o.closed ? 'var(--line,#d1dcf0)' : RED) + (o.mark ? ';' + OUT : '') + '"><div style="display:flex;gap:8px;align-items:center;justify-content:space-between"><b style="font-size:17px">' + o.title + '</b>' + (o.closed ? '<span style="background:#e6f4ea;color:#0b5c2a;border-radius:999px;padding:2px 9px;font-size:12.5px;font-weight:700">Closed</span>' : badge('Open').replace('margin-right:6px', 'margin-right:0')) + '</div><small style="font-size:14px;line-height:1.45;color:var(--muted)">' + o.text + '</small><div class="dev-row"><span>Version</span><b>' + o.v + '</b></div><div class="dev-row"><span>First seen</span><b>' + o.first + '</b></div><div class="dev-row"><span>Last seen</span><b>' + o.last + '</b></div><div class="dev-row"><span>E-mail</span><b>' + o.acc + '</b></div>' + (o.closed ? '<small style="color:var(--muted)">Closed by you, ' + o.closed + '.</small>' : '<div class="button-row" style="justify-content:flex-end"><button class="pill pill-small pill-primary" style="min-height:44px">Close alarm</button></div>') + '</section>';
const A1 = { title: 'Records set aside', text: 'A phone could not read 1 meal and set it aside. Nothing was deleted.', v: '0.3.205', first: '29 Nov, 12:08', last: '29 Nov, 12:08', acc: 'name@example.com (you)' };
const A2 = { title: 'Records missing', text: 'An account had 44 recipes yesterday and 0 today, and the phone deleted none by hand.', v: '0.3.201', first: '29 Nov, 11:16', last: '29 Nov, 11:16', acc: 'name@example.com (you)' };
const logRow = (t, v, what, state, mark) => '<li style="padding:8px 0;border-bottom:1px solid var(--line,#d1dcf0);font-size:14px;line-height:1.4' + (mark ? ';' + OUT + ';background:#fff8d6;padding:8px' : '') + '"><b>' + t + '</b> · ' + v + '<br>' + what + '<br><span style="color:' + (state === 'open' ? RED : '#0b5c2a') + ';font-weight:700">' + (state === 'open' ? 'Open' : state) + '</span></li>';
const log = (s1, s2, mark) => '<p class="label" style="margin-top:18px">The critical log</p><section class="card"><ul style="list-style:none;margin:0;padding:0">' + logRow('29 Nov, 12:08', '0.3.205', 'Records set aside · meals: 1 · 1 phone', s1, mark) + logRow('29 Nov, 11:16', '0.3.201', 'Records missing · recipes: 44 to 0, foods: 31 to 0', s2) + '</ul><small style="display:block;margin-top:10px;color:var(--muted);line-height:1.4">Kept for 90 days. A line holds the version, the kind, the counts and the account. Only you see the e-mail. No food, no recipe, no photo.</small></section>';
const health = (closed, mark) => head('Owner') + '<h2 class="menu-title">Health</h2><p class="small">Only you see this. What phones reported and what the server noticed. An alarm stays until you close it.</p><p class="label">Alarms</p>' + (closed ? '<section class="card" style="' + OUT + '"><b style="color:#0b5c2a">No open alarms</b><small style="display:block;color:var(--muted);margin-top:4px">The last one was closed today, 12:20.</small></section>' : alarm({ ...A1, mark: mark === 'alarms' }) + '<div style="height:12px"></div>' + alarm(A2)) + log(closed ? 'Closed by you, 29 Nov, 12:20' : 'open', closed ? 'Closed by you, 29 Nov, 12:19' : 'open', mark === 'entry');
globalThis.__d = { head, row, badge, health, icon, IC, OUT, RED };
`;
(async () => {
  const s = await serve(); const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const open = async (url, owner = true) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, timezoneId: "Europe/Berlin" }); const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date("2026-11-29T12:10:00+01:00"));
    await p.addInitScript(([s, owner]) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConfirmedAt: "2026-10-06T09:00:00Z" }));
      if (owner) { localStorage.setItem("chefmealan-metrics-owner", "1"); localStorage.setItem("chefmealan-coach-demo", "1"); }
      localStorage.setItem("seeded", "1"); }, [seed, owner]);
    await p.goto(`http://127.0.0.1:${PORT}${url}`); await sleep(1800);
    return p;
  };
  // the page as one tall picture: bars not pinned, the bottom bar and the round button out of the way
  const flat = (p) => p.evaluate(() => { if (document.getElementById("flat")) return; const st = document.createElement("style"); st.id = "flat"; st.textContent = "header, .topbar, .bottom-nav, nav { position: static !important; } .bottom-nav, .chat-fab { display: none !important; } .toast, .snack { display: none !important; } main { padding-bottom: 24px !important; }"; document.head.append(st); });
  const shot = async (p, name) => { await flat(p); await p.mouse.move(2, 2); await p.evaluate(() => scrollTo(0, 0)); await sleep(400); await p.screenshot({ path: `${R}/${name}.png`, fullPage: true }); const h = await p.evaluate(() => document.documentElement.scrollHeight); console.log(name, h); };
  const menu = async (p) => { await p.locator("header .menu-button").click(); await sleep(700); };
  const go = async (p, name) => { await p.locator(".menu-row").filter({ hasText: name }).first().click(); await sleep(1500); };
  const back = async (p) => { await p.locator(".menu-head .link").first().click(); await sleep(600); };
  const draw = (p) => p.evaluate(DRAW);
  // the body of the Menu's page: everything in main after the header
  const setPage = (p, fn, arg) => p.evaluate(([fn, arg]) => { const m = document.querySelector(".menu-head").parentElement; const d = globalThis.__d; m.innerHTML = eval("(" + fn + ")")(d, arg); scrollTo(0, 0); }, [fn.toString(), arg]);
  const backWord = (p, w) => p.evaluate((w) => { const l = document.querySelector(".menu-head .link"); l.innerHTML = l.innerHTML.replace(/Menu|Settings/, w); }, w);
  try {
    // ---- DT357.1: main, 0.3.205 ----
    let p = await open("/today"); await menu(p); await shot(p, "57-1a");
    await go(p, "Admin"); await shot(p, "57-1b"); await back(p);
    await go(p, "Settings"); await shot(p, "57-1c"); await go(p, "Dev data"); await shot(p, "57-1d"); await back(p); await back(p);
    await go(p, "Metrics"); await shot(p, "57-1e"); await back(p);
    await go(p, "Running costs"); await shot(p, "57-1f"); await back(p);
    await go(p, "Share Chef Mealan"); await shot(p, "57-1g"); await back(p);
    await go(p, "Support"); await shot(p, "57-1h"); await back(p);
    // ---- DT357.2: new, drawn ----
    await draw(p);
    // 2a: the Menu with one row, Owner; the four old rows are gone
    await p.evaluate(() => { const d = globalThis.__d; const rows = [...document.querySelectorAll(".menu-list .menu-row")]; const by = (t) => rows.find((r) => r.querySelector("b")?.textContent.trim() === t);
      const admin = by("Admin"); admin.insertAdjacentHTML("beforebegin", d.row("owner", "Owner", "Only you · Health, Admin, Dev data, Metrics", { style: d.OUT, badge: d.badge("2 alarms") }));
      for (const t of ["Admin", "Share Chef Mealan", "Metrics", "Running costs"]) by(t)?.remove(); });
    await shot(p, "57-2a");
    // 2b: the Owner page
    const keep = await p.evaluate(() => document.querySelector(".menu-head").parentElement.innerHTML);
    await setPage(p, (d) => d.head("Menu") + '<h2 class="menu-title">Owner</h2><p class="small">Only you see this page. Your tools in one place.</p>'
      + `<section class="card" style="${d.OUT};border:2px solid ${d.RED};display:flex;flex-direction:column;gap:6px"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px"><span style="display:flex;align-items:center;gap:10px">${d.icon(d.IC.health)}<b style="font-size:17px">Health</b></span>${d.badge("2 open alarms").replace("margin-right:6px", "margin-right:0")}</div><small style="font-size:14px;line-height:1.45;color:var(--muted)">Records set aside on 1 phone, 0.3.205, today 12:08. Records missing in 1 account, 0.3.201, today 11:16.</small><div class="button-row" style="justify-content:flex-end"><button class="pill pill-small pill-primary" style="min-height:44px">Open Health ›</button></div></section>`
      + '<div class="menu-list" style="margin-top:14px">' + d.row("admin", "Admin", "People and roles, coach links, the trackers") + d.row("dev", "Dev data", "View the app as, this phone, saves, photos") + d.row("deploy", "Deploy", "Preview, Promote, Rollback: each opens GitHub") + d.row("metrics", "Metrics", "") + d.row("costs", "Running costs", "") + d.row("share", "Share Chef Mealan", "") + d.row("support", "Support tools", "Backup, Restore, the log: opens Support") + '</div>');
    await shot(p, "57-2b");
    await setPage(p, (d) => d.health(false, "alarms")); await shot(p, "57-2c");
    await setPage(p, (d) => d.health(true)); await shot(p, "57-2d");
    await p.evaluate((h) => { document.querySelector(".menu-head").parentElement.innerHTML = h; }, keep);
    // the pages that stay: shot again with the back link's new word. The drawn Menu is not live, so each is opened fresh.
    await p.context().close(); p = await open("/today"); await menu(p);
    await go(p, "Admin"); await backWord(p, "Owner"); await shot(p, "57-2e"); await back(p);
    await go(p, "Settings"); await go(p, "Dev data"); await backWord(p, "Owner");
    // 2l first, from the whole page: Deploy alone, as its own page; then 2f: Dev data without Deploy (Move means move)
    const dev = await p.evaluate(() => document.querySelector(".menu-head").parentElement.innerHTML);
    await p.evaluate((OUT) => { const m = document.querySelector(".menu-head").parentElement; const dep = m.querySelector(".deploy-block"); document.querySelector(".menu-title").textContent = "Deploy"; [...m.children].forEach((c) => { if (!c.matches(".menu-head, .menu-title") && c !== dep && !c.contains(dep)) c.remove(); }); const t = dep.querySelector(":scope > b"); if (t) t.remove(); dep.style.cssText += ";" + OUT; dep.insertAdjacentHTML("beforebegin", '<p class="small">Only you see this. Each row opens its page on GitHub, where Run workflow starts it.</p>'); }, OUT);
    await shot(p, "57-2l");
    await p.evaluate(([h, NOTE]) => { const m = document.querySelector(".menu-head").parentElement; m.innerHTML = h; const dep = m.querySelector(".deploy-block"); const n = document.createElement("div"); n.style.cssText = NOTE; n.innerHTML = "Deploy is not here any more. It is its own row on the Owner page."; dep.replaceWith(n); }, [dev, NOTE]);
    await shot(p, "57-2f"); await p.context().close(); p = await open("/today"); await menu(p);
    await go(p, "Metrics"); await backWord(p, "Owner"); await shot(p, "57-2g"); await back(p);
    await go(p, "Running costs"); await backWord(p, "Owner"); await shot(p, "57-2h"); await back(p);
    await go(p, "Share Chef Mealan"); await backWord(p, "Owner"); await shot(p, "57-2i"); await back(p);
    await go(p, "Support"); await shot(p, "57-2j"); await back(p);
    // 2k: Settings without Dev data (Move means move)
    await go(p, "Settings"); await p.evaluate(([OUT, NOTE]) => { const r = [...document.querySelectorAll("main button, main a")].find((e) => /Dev data/.test(e.innerText)); const n = document.createElement("div"); n.style.cssText = NOTE; n.innerHTML = "Dev data is not here any more. It is on the Owner page."; r.replaceWith(n); }, [OUT, NOTE]);
    await shot(p, "57-2k"); await p.context().close();
    // ---- DT357.3 and .4: a record set aside, on the owner's phone and on a tester's ----
    for (const who of ["owner", "tester"]) {
      p = await open("/today", who === "owner");
      await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); const at = new Date("2026-11-29T08:10:00+01:00").toISOString();
        s.feedback = [{ id: "c-bad", meal: s.meals[0], status: "cooked", taste: "", notes: "", createdAt: at, slot: { date: "2026-11-29", slotId: "breakfast", name: "Breakfast", time: "08:00" } }]; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); });
      await p.reload(); await sleep(1800); console.log(who, "card", await p.locator(".aside-card").innerText().catch(() => "none"));
      if (who === "owner") { await shot(p, "57-3a");
        await p.evaluate((OUT) => { const acts = document.querySelector(".aside-card .aside-acts"); acts.insertAdjacentHTML("beforebegin", `<button class="link" style="${OUT};align-self:flex-start;font-weight:700;min-height:44px;padding:0 4px">Open the log ›</button>`); }, OUT);
        await shot(p, "57-4a"); await menu(p); await draw(p); await setPage(p, (d) => d.health(false, "entry").replace("‹ Owner", "‹ Today")); await shot(p, "57-4b"); }
      else await shot(p, "57-4c");
      await p.context().close(); }
    // ---- DT357.5: where Promote is started. Drawn: the lines the workflow would print; not a picture of GitHub. ----
    { const ctx = await b.newContext({ viewport: { width: 780, height: 300 }, deviceScaleFactor: 2 }); const q = await ctx.newPage();
      const line = (n, t, c) => `<div style="display:flex;gap:14px"><span style="color:#6e7681;width:22px;text-align:right">${n}</span><span style="color:${c || "#e6edf3"};white-space:pre-wrap">${t}</span></div>`;
      await q.setContent(`<body style="margin:0;background:#0d1117;font:14px/1.7 ui-monospace,Menlo,Consolas,monospace;padding:16px 18px;width:744px"><div style="color:#e6edf3;font-weight:700;margin-bottom:8px;font-family:system-ui,sans-serif">Promote · step 1 of 4 · Health</div>${line(1, "Health, asked of chefmealan.com before Promote")}${line(2, "Open alarms: 2", "#ff7b72")}${line(3, "  Records set aside · 1 phone · 0.3.205 · 29 Nov 12:08", "#ffa657")}${line(4, "  Records missing · 1 account · 0.3.201 · 29 Nov 11:16", "#ffa657")}${line(5, "Promote goes on. Nothing waits. Close them on the Owner page, Health.")}${line(6, "")}${line(7, "With none open the step prints one line:", "#6e7681")}${line(8, "Health: no open alarms.", "#7ee787")}</body>`);
      await q.screenshot({ path: `${R}/57-5a.png`, fullPage: true }); console.log("57-5a"); await ctx.close(); }
  } catch (e) { console.log("ERR", e.message); }
  await b.close(); s.kill();
})();
