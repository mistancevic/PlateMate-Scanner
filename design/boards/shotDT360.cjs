// Board DT360 (Coach Milan 30 November 2026, 07:39 and 07:41: draw all new ones so I can see): on the Owner page, Health as
// a plain row, and a group Links to the tools outside the app. 60-1*: main, 0.3.207, a local run as the owner, with one meal
// the app cannot read so an alarm is open, and with none. 60-2* are drawn into the real page. CHROME=/usr/bin/google-chrome.
const path = require("node:path"), fs = require("node:fs"), { spawn } = require("node:child_process");
const ROOT = path.resolve(__dirname, "../..");
const { chromium } = require(path.resolve(ROOT, "node_modules/playwright"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/rs360"; fs.mkdirSync(R, { recursive: true });
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.items = [];
const bad = [{ id: "c-bad", meal: seed.meals[0], status: "cooked", taste: "", notes: "", createdAt: "2026-11-30T07:10:00.000Z", slot: { date: "2026-11-30", slotId: "breakfast", name: "Breakfast", time: "08:00" } }];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const PORT = process.env.PORT || "3774";
const OUT = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px";
(async () => {
  const s = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${PORT}/`); break; } catch { await sleep(500); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let n = 0;
  const open = async (alarm) => { const ctx = await b.newContext({ viewport: { width: 390, height: 760 }, deviceScaleFactor: 2, timezoneId: "Europe/Berlin", locale: "en-GB" }); const p = await ctx.newPage();
    await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.7.0.${++n}` });
    await p.addInitScript(([s, bad]) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify({ ...s, feedback: bad }));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConfirmedAt: "2026-10-06T09:00:00Z" }));
      localStorage.setItem("chefmealan-metrics-owner", "1"); localStorage.setItem("chefmealan-coach-demo", "1"); localStorage.setItem("seeded", "1"); }, [seed, alarm ? bad : []]);
    await p.goto(`http://127.0.0.1:${PORT}/today`); await sleep(2200);
    await p.locator("header .menu-button").click(); await sleep(800); await p.locator(".menu-row.owner-row").click(); await sleep(1200);
    await p.evaluate(() => { const st = document.createElement("style"); st.textContent = "header, .topbar, .bottom-nav, nav { position: static !important; } .bottom-nav, .chat-fab { display: none !important; } main { padding-bottom: 24px !important; }"; document.head.append(st); });
    return p; };
  const shot = async (p, name) => { await p.mouse.move(2, 2); await p.evaluate(() => scrollTo(0, 0)); await sleep(400); await p.screenshot({ path: `${R}/${name}.png`, fullPage: true }); console.log(name, await p.evaluate(() => document.documentElement.scrollHeight)); };
  // the new Owner page, drawn with the app's own rows: Health as the first row, and the group Links
  const draw = (p, alarm) => p.evaluate(([OUT, alarm]) => {
    const card = document.querySelector(".owner-health"), list = document.querySelector(".owner-list"), first = list.querySelector(".menu-row");
    const line = card.querySelector("small").textContent, icon = card.querySelector(".menu-icon").outerHTML, chev = first.lastElementChild.outerHTML;
    const row = document.createElement("div"); row.className = "menu-list"; row.style.cssText = `margin-bottom:12px;${OUT}${alarm ? ";border:2px solid var(--danger,#a8322a)" : ""}`;
    row.innerHTML = `<button class="menu-row">${icon}<span class="menu-row-text"><b>Health</b><small>${line}</small></span>${alarm ? '<span class="alarm-badge">1 alarm</span>' : ""}${chev}</button>`;
    card.replaceWith(row);
    // Share Chef Mealan: its row goes; a QR button sits at the right of the title (Coach Milan 30 November 07:56)
    const sh = list.querySelector(".owner-share"), qr = sh.querySelector(".menu-icon svg").outerHTML; sh.remove();
    const h2 = document.querySelector(".menu-title"), wrap = document.createElement("div"); wrap.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px";
    h2.replaceWith(wrap); h2.style.margin = "0"; wrap.append(h2);
    wrap.insertAdjacentHTML("beforeend", `<button class="icon" aria-label="Share Chef Mealan" style="${OUT};width:44px;height:44px;display:flex;align-items:center;justify-content:center;border-radius:12px;background:var(--card,#fff);border:1px solid var(--line,#d1dcf0);color:var(--blue,#2a72d9);flex:none">${qr.replace('width="20"', 'width="24"').replace('height="20"', 'height="24"')}</button>`);
    const ic = (d) => `<span class="menu-icon"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg></span>`;
    const I = { lang: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15 15 0 0 1 0 20a15 15 0 0 1 0-20"/>', board: '<rect x="3" y="3" width="7" height="18" rx="1"/><rect x="14" y="3" width="7" height="11" rx="1"/>', db: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.700 3.600 3 8 3s8-1.300 8-3V5"/><path d="M4 12c0 1.700 3.600 3 8 3s8-1.300 8-3"/>', photo: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-8 8"/>', tag: '<path d="M12 2H4v8l10 10 8-8z"/><circle cx="8" cy="6.500" r="1"/>' };
    const link = (i, name, small) => `<a class="menu-row" href="#">${ic(I[i])}<span class="menu-row-text"><b>${name}</b><small>${small}</small></span><span aria-hidden="true">↗</span></a>`;
    const g = document.createElement("div"); g.innerHTML = `<p class="label" style="margin-top:18px">Links</p><div class="menu-list" style="${OUT}">`
      + link("db", "Database backups", "Google Cloud: every evening, kept 30 days, and any minute of 7 days") + link("photo", "Deleted photo files", "Google Cloud: the bucket keeps them 30 days")
      + `<button class="menu-row">${ic(I.lang)}<span class="menu-row-text"><b>Translations</b><small>English, Srpski, Deutsch</small></span>${chev}</button>`
      + link("board", "Boards and Kanban", "The design canvas") + link("tag", "Releases", "Every version with its commit, on GitHub") + `</div><small style="display:block;color:var(--muted);margin-top:8px;line-height:1.4">↗ opens in a new tab.</small>`;
    list.after(g);
  }, [OUT, alarm]);
  try {
    let p = await open(true); await shot(p, "60-1a");
    await p.locator(".owner-health-open").click(); await sleep(1200); await shot(p, "60-1b");
    await p.locator(".menu-head .link").first().click(); await sleep(900);
    await draw(p, true); await shot(p, "60-2a");
    await p.locator(".health-acts button, .owner-health-open").count();
    // close the alarm on the server, then the calm page
    const h = await (await fetch(`http://127.0.0.1:${PORT}/api/health`)).json(); for (const a of h.alarms) await fetch(`http://127.0.0.1:${PORT}/api/health/alarms/${a.id}/close`, { method: "POST" });
    await p.context().close(); p = await open(false); await shot(p, "60-1c"); await draw(p, false); await shot(p, "60-2c");
    // 60-2d: the page Translations, drawn with the app's rows
    await p.evaluate((OUT) => { const m = document.querySelector(".menu-head").parentElement; const head = m.querySelector(".menu-head"); head.querySelector(".link").lastChild.textContent = " Owner";
      const row = (name, small, out) => `<${out ? 'a href="#"' : "div"} class="menu-row"${out ? "" : ' style="cursor:default"'}><span class="menu-row-text"><b>${name}</b><small>${small}</small></span>${out ? '<span aria-hidden="true">↗</span>' : ""}</${out ? "a" : "div"}>`;
      m.innerHTML = head.outerHTML + `<h2 class="menu-title">Translations</h2><p class="small">Every line of the app, by language. A table opens in a new tab.</p><div class="menu-list" style="${OUT}">`
        + row("English", "The source. 5,827 lines in the language files, and 976 words still written in the code. It has no table.", false) + row("Srpski", "5,827 lines, all confirmed", true) + row("Deutsch", "5,827 lines, Beta", true)
        + `</div><small style="display:block;color:var(--muted);margin-top:8px;line-height:1.4">A new language gets its row here.</small>`; scrollTo(0, 0); }, OUT);
    await shot(p, "60-2d"); await p.context().close();
  } catch (e) { console.log("ERR", e.message); }
  await b.close(); s.kill();
})();
