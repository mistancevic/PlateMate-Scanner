// DT377 (build chat, 13 December 2026): the bottom menu: the Plate back as one tap, and where the Chef lives.
// a-*: the app as it is, main 0.4.10 (Chef in the middle; the Plate is two taps away). n-2*: option 1, drawn into the real
// app: Today, Plan, Plate, Recipes, Explorer, Chef; nothing floats; a coach's Clients moves into the menu ☰. n-3*: option 2:
// the Plate in the middle, Clients stays, the Chef as the round button of 0.4.2 over the page. Orange: the place tapped.
// Blue: what is new. Run: node design/boards/shotDT377.cjs
const { chromium } = require("playwright");
const { spawn } = require("node:child_process"); const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../.."); const R = process.env.BOARDS_SHOTS || "/home/claude/boards/dt377"; fs.mkdirSync(R, { recursive: true });
const S = require(path.join(__dirname, "seedDT346n.cjs"));
const OUT = "outline:3px solid #2a72d9;outline-offset:1px;border-radius:12px", TAP = "outline:3px solid #f0a81c;outline-offset:1px;border-radius:12px";
const NOTE = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px;background:#fff8d6;padding:8px 10px;margin:12px 0;font-size:14px;line-height:1.45;color:#172742;font-family:Nunito,system-ui,sans-serif;font-weight:400;text-align:left;display:block";
const img = (f) => "data:image/jpeg;base64," + fs.readFileSync(path.join(ROOT, "tests/flows", f)).toString("base64");
const DAY = "2026-12-01", T = "2026-12-01T14:00:00+01:00";
const lunch = { id: "f-l", meal: JSON.parse(JSON.stringify(S.bowl)), recipeId: "m-bowl", photo: img("plate.jpg"), status: "eaten", taste: "", notes: "", createdAt: `${DAY}T13:20:00+01:00`, ate: "all", slot: { date: DAY, slotId: "lunch", name: "Lunch", time: "13:45" } };
const burek = S.state.meals.find((m) => m.id === "m-burek");
const planned = { [DAY]: { dinner: { title: "Lazy Burek", kcal: 566, protein: 33, source: "mine", mealId: "m-burek", items: burek.items, portion: burek.portion } } };
const PLATE = '<svg class="plate-icon" width="42" height="26" viewBox="0 0 39 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3v5a2.4 2.4 0 0 0 4.8 0V3"/><path d="M4.4 3v18"/><circle cx="19.5" cy="12" r="8.4"/><circle cx="19.5" cy="12" r="3.6"/><circle cx="24.3" cy="7.2" r=".9" fill="currentColor" stroke="none"/><path d="M36.5 21V3c-2.4 1.3-3.2 3.8-3.2 7v3.2h3.2"/></svg>';
(async () => {
  const PORT = "3728", U = `http://127.0.0.1:${PORT}`;
  // job p: the version on production, 0.4.2, built in its own folder (git worktree add ../v042 v0.4.2; npm run build)
  const P = process.argv[2] === "p";
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: P ? (process.env.V042 || "/home/claude/v042") : ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 2500));
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const open = async (at = "/today", { W = 390, lang, items = false } = {}) => { const ctx = await b.newContext({ viewport: { width: W, height: 844 }, timezoneId: "Europe/Berlin", locale: "en-GB" }); const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date(T)); await p.addInitScript(S.init, { ...S.state, feedback: [lunch], items: items ? JSON.parse(JSON.stringify(S.bowl.items)).map((i) => ({ ...i, locked: false })) : [] });
    await p.addInitScript((pl) => localStorage.setItem("chefmealan-planned", JSON.stringify(pl)), planned);
    if (lang) await p.addInitScript((l) => localStorage.setItem("chefmealan-lang", l), lang);
    await p.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await require(path.join(ROOT, "tests/flows/adult.cjs"))(p);
    await p.goto(U + at); await p.waitForTimeout(1800); await p.addStyleTag({ content: "*{user-select:none!important}" }); return p; };
  const shot = async (p, name) => { await p.screenshot({ path: `${R}/${name}.png` }); console.log(name); };
  const css = (loc, c) => loc.first().evaluate((e, c) => { e.style.cssText += ";" + c; }, c);
  // option 1: the Chef's place takes the Plate; the Chef goes to the right end; a coach's Clients leaves the bar
  const NAV1 = (p, mark = true) => p.evaluate(([PLATE, OUT, mark]) => { const nav = document.querySelector("nav.bottom-nav"), chef = nav.querySelector('[data-nav="chef"]');
    const lab = document.documentElement.lang === "de" ? "Teller" : "Plate"; const c2 = chef.cloneNode(true); c2.dataset.nav = "chef2"; c2.classList.remove("active");
    chef.innerHTML = PLATE + `<span>${lab}</span>`; chef.dataset.nav = "plate"; nav.querySelector('[data-nav="clients"]')?.remove(); nav.appendChild(c2); nav.classList.add("six");
    if (mark) { chef.style.cssText += ";" + OUT; c2.style.cssText += ";" + OUT; } }, [PLATE, OUT, mark]);
  // option 2: the Chef's place takes the Plate; the Chef is the round button over the page, as in 0.4.2
  const NAV2 = (p, mark = true) => p.evaluate(([PLATE, OUT, mark]) => { const nav = document.querySelector("nav.bottom-nav"), chef = nav.querySelector('[data-nav="chef"]');
    const m = chef.querySelector("svg").cloneNode(true); m.setAttribute("width", "30"); m.setAttribute("height", "30"); m.style.color = "#fff"; m.querySelectorAll("*").forEach((e) => { for (const a of ["fill", "stroke"]) { const v = e.getAttribute(a); if (v && v !== "none") e.setAttribute(a, "#fff"); } });
    chef.innerHTML = PLATE + "<span>Plate</span>"; chef.dataset.nav = "plate";
    const f = document.createElement("button"); f.className = "chat-fab"; f.appendChild(m); document.querySelector("main").appendChild(f);
    if (mark) { chef.style.cssText += ";" + OUT; f.style.cssText += ";outline:3px solid #2a72d9;outline-offset:2px"; } }, [PLATE, OUT, mark]);
  const active = (p, which) => p.evaluate((which) => document.querySelectorAll("nav.bottom-nav button").forEach((x) => x.classList.toggle("active", x.dataset.nav === which)), which);
  try { let p;
    if (P) {
      p = await open(); await css(p.locator(".chat-fab"), "outline:3px solid #f0a81c;outline-offset:2px"); await shot(p, "p-3a");
      await p.locator(".chat-fab").evaluate((e) => { e.style.outline = ""; }); await p.locator(".chat-fab").click(); await p.waitForTimeout(1000); await shot(p, "p-3b"); await p.context().close();
      p = await open(); const pl = p.locator("nav.bottom-nav button").nth(2); await pl.click(); await p.waitForTimeout(1200); await shot(p, "p-3c");
      const bx = await pl.boundingBox(); await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down(); await p.waitForTimeout(700); await p.mouse.up(); await p.waitForTimeout(500); await shot(p, "p-3d"); await p.context().close();
      p = await open("/plate", { items: true }); await p.waitForTimeout(500); await shot(p, "p-3e");
      await p.locator(".chat-fab").click(); await p.waitForTimeout(1000); await shot(p, "p-3f"); await p.context().close();
      p = await open("/today?coachdemo"); await shot(p, "p-3g"); await p.context().close();
      await b.close(); server.kill(); process.exit(0);
    }
    // ---- DT377.1 as it is: the Plate is two taps away
    if (process.argv[2] !== "d") {
    p = await open(); await css(p.locator('nav [data-nav="chef"]'), TAP); await shot(p, "a-1a");
    await p.locator('nav [data-nav="chef"]').evaluate((e) => { e.style.outline = ""; }); await p.locator('nav [data-nav="chef"]').click(); await p.waitForTimeout(700);
    await css(p.locator('.chef-tile[data-start="meal"]'), TAP); await shot(p, "a-1b");
    await p.locator('.chef-tile[data-start="meal"]').click(); await p.waitForTimeout(1200); await shot(p, "a-1c"); await p.context().close();
    p = await open("/today?coachdemo"); await css(p.locator('nav [data-nav="clients"]'), "outline:3px solid #53627f;outline-offset:1px;border-radius:12px"); await shot(p, "a-1d");
    console.log("coach nav", await p.locator("nav.bottom-nav button").allInnerTexts()); await p.context().close();
    }
    const noFab = (p) => p.evaluate(() => document.querySelector(".chat-fab")?.remove());
    // 13 December, 16:46: neither option has the sheet. The Chef (in the menu, or the round button) opens the conversation,
    // as on production. A hold on Plate: the camera's modes, and under them New recipe and From my past meals. A hold on the
    // Chef: three of his quick starts. All words exist in the app.
    const IC = { plus: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="M12 5v14"/></svg>',
      past: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg>',
      eat: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>',
      left: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/></svg>',
      how: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 14c.2-1 .7-1.700 1.500-2.500 1-.9 1.500-2.200 1.500-3.500A6 6 0 0 0 6 8c0 1 .2 2.200 1.500 3.500.7.700 1.300 1.500 1.500 2.500"/><path d="M9 18h6"/><path d="M10 22h4"/></svg>' };
    const sheetTo = async (p, start) => { await p.locator('nav [data-nav="chef"]').click(); await p.waitForTimeout(600); await p.locator(`[data-start="${start}"]`).click(); await p.waitForTimeout(900); };
    // the hold on Plate (Coach Milan, 13 December, 17:04): three tiles in one row: Barcode, Label, New recipe
    const plateMenu = (p) => p.evaluate(([IC, OUT]) => { const m = document.querySelector(".plate-cam-menu"), row = m.querySelector(".plate-cam-modes"); m.querySelector(".plate-cam-top b").textContent = "Plate";
      [...row.querySelectorAll("button")].forEach((b) => { if (!/Barcode|Label/.test(b.textContent)) b.remove(); });
      const b = row.querySelector("button").cloneNode(false); b.innerHTML = IC.plus + "<span>New recipe</span>"; row.appendChild(b); row.style.gridTemplateColumns = "repeat(3, minmax(0, 1fr))"; m.style.cssText += ";" + OUT; }, [IC, OUT]);
    // the hold on the Chef: the small menu of Recipes, with the Chef's three quick starts, standing over where the Chef is
    const chefMenu = (p, sel) => p.evaluate(([IC, OUT, sel]) => { const m = document.querySelector(".recipe-add-menu"); m.querySelector(".plate-cam-top b").textContent = "Chef Mealan";
      const row = m.querySelector(".plate-cam-modes"), proto = row.querySelector("button"); row.innerHTML = "";
      for (const [ic, t] of [[IC.eat, "What should I eat now?"], [IC.left, "What's left today?"], [IC.how, "Show me how"]]) { const b = proto.cloneNode(false); b.innerHTML = ic + `<span>${t}</span>`; row.appendChild(b); }
      const at = document.querySelector(sel).getBoundingClientRect(), mw = m.getBoundingClientRect().width, c = at.left + at.width / 2, left = Math.max(12, Math.min(innerWidth - mw - 12, c - mw / 2));
      m.style.left = left + "px"; m.style.transform = "none"; const a = m.querySelector(".ra-arrow"); if (a) a.style.left = (c - left) + "px";
      if (sel === ".chat-fab") m.style.bottom = (innerHeight - at.top + 14) + "px"; m.style.cssText += ";" + OUT; }, [IC, OUT, sel]);
    for (const [N, nav, chefSel, k] of [[3, NAV1, 'nav [data-nav="chef2"]', "2"], [4, NAV2, ".chat-fab", "3"]]) {
      const one = N === 3;
      if (process.argv[2] === "d") { p = await open("/plate", { items: true }); await sheetTo(p, "camera"); await nav(p, false); await active(p, "plate"); await plateMenu(p); await shot(p, `n-${k}d`); await p.context().close(); continue; }
      p = await open(); await nav(p); await css(p.locator(chefSel), one ? TAP : "outline:3px solid #f0a81c;outline-offset:2px"); await shot(p, `n-${k}a`); await p.context().close();
      p = await open(); await sheetTo(p, "ask"); await nav(p, false); await noFab(p); await active(p, one ? "chef2" : "home"); await shot(p, `n-${k}b`); await p.context().close();
      p = await open("/plate", { items: true }); await nav(p, false); await active(p, "plate"); await css(p.locator('nav [data-nav="plate"]'), TAP); await shot(p, `n-${k}c`); await p.context().close();
      p = await open("/plate", { items: true }); await sheetTo(p, "camera"); await nav(p, false); await active(p, "plate"); await plateMenu(p); await shot(p, `n-${k}d`); await p.context().close();
      p = await open(); await sheetTo(p, "recipe"); await nav(p, false); await active(p, "home"); await chefMenu(p, chefSel); await shot(p, `n-${k}e`); await p.context().close();
    }
    if (process.argv[2] === "d") { await b.close(); server.kill(); process.exit(0); }
    // option 1: a coach's Clients in the menu ☰; German at 360 px. Option 2: a coach keeps Clients
    p = await open("/today?coachdemo"); await p.locator(".menu-button").click(); await p.waitForTimeout(700); await NAV1(p, false);
    await p.evaluate(([OUT, NOTE]) => { const row = document.querySelector("main .menu-row"); if (!row) return; const c = row.cloneNode(true); const t = c.querySelector(".menu-row-text") || c; const bEl = t.querySelector("b"), sm = t.querySelector("small");
      if (bEl) bEl.textContent = "Clients"; if (sm) sm.textContent = "2 things wait"; const ic = c.querySelector(".menu-icon"); if (ic) ic.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
      c.style.cssText += ";" + OUT; row.parentElement.insertBefore(c, row);
      const n = document.createElement("div"); n.style.cssText = NOTE; n.innerHTML = "<b>New, a coach only:</b> Clients is the first row of the menu ☰, with what waits. The ☰ button carries the count."; row.parentElement.insertBefore(n, row);
      const mb = document.querySelector(".menu-button"); mb.style.position = "relative"; const bd = document.createElement("span"); bd.className = "badge"; bd.textContent = "2"; bd.style.cssText = "position:absolute;top:-2px;right:-4px"; mb.appendChild(bd); mb.style.cssText += ";" + OUT; }, [OUT, NOTE]);
    await shot(p, "n-2f"); await p.context().close();
    p = await open("/today", { W: 360, lang: "de" }); await NAV1(p); await shot(p, "n-2g"); await p.context().close();
    p = await open("/today?coachdemo"); await NAV2(p, false); await shot(p, "n-3f"); await p.context().close();
  } catch (e) { console.log("ERR", e.message.slice(0, 600)); }
  await b.close(); server.kill(); process.exit(0);
})();
