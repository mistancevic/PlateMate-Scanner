// Boards B173, B174, B175 (Coach Milan 29 November 2026, after his look at 0.3.201: the cook's buttons jump between steps; no
// photo on the cooked meal's card on Today; then: yes, draw the three parts). Before: main, 0.3.201 (this repo, built).
// ROWS=new: a scratch build of main with the three changes (/home/claude/work/b202, not committed).
const path = require("node:path"), fs = require("node:fs"), { spawn } = require("node:child_process");
// ROWS=new shoots the new rows on a scratch build of main with the change (BOARD_ROOT, /home/claude/work/b312, not committed)
const NEW = process.env.ROWS === "new";
const ROOT = NEW ? (process.env.BOARD_ROOT || "/home/claude/work/b202") : (process.env.BEFORE_ROOT || path.resolve(__dirname, "../.."));
const { chromium } = require(path.resolve(__dirname, "../../node_modules/playwright"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/rs202"; fs.mkdirSync(R, { recursive: true });
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.items = [];
const food = (id, name, calories, protein, carbs, fats, fiber, extra = {}) => ({ ...seed.foods[0], id, name, brand: "", source: "label", calories, protein, carbs, fats, fiber, photo: undefined, photos: undefined, table: undefined, icon: undefined, places: [], ...extra });
const Q = food("q", "Körniger Frischkäse Tworog 2,5% Fett", 100, 12, 3, 4.5, 0, { barcode: "4056489000001" }), P = food("p", "Frischer Blätterteig", 400, 6, 36, 25, 1.5, { barcode: "4056489000002" }),
  E = food("e", "Eggs", 143, 12.6, 0.7, 9.5, 0, { source: "Reference table", refId: "egg" }), F = food("f", "Feta Leicht", 180, 17, 1, 12, 0, { barcode: "4056489000003" });
const it = (id, f, g, part) => ({ id, food: f, grams: g, locked: false, ...(part ? { part } : {}) });
const burek = { id: "m-burek", title: "Lazy Burek", kitchen: "Balkan", items: [it("a", Q, 250, "Filling"), it("b", P, 375, "Base"), it("d", E, 122, "Filling"), it("h", F, 150, "Filling")], makes: { n: 4, unit: "portions" }, portion: 224, savedAt: "2026-11-23T16:00:00Z",
  steps: ["Mix 250 g Körniger Frischkäse, 122 g eggs and 150 g Feta Leicht.", "Lay out 375 g Frischer Blätterteig, spread the filling, roll it up.", "Bake at 200 °C for 25 minutes."] };
const omelette = { id: "m-om", title: "Feta omelette", kitchen: "Balkan", items: [it("o1", E, 122), it("o2", F, 50)], portion: 172, savedAt: "2026-11-20T08:00:00Z", steps: ["Whisk 2 eggs with 50 g Feta Leicht.", "Cook in a hot pan for 4 minutes."] };
const PHOTO = "data:image/jpeg;base64," + fs.readFileSync(path.resolve(__dirname, "../../tests/flows/plate.jpg")).toString("base64"); burek.shots = [PHOTO];
const MARK = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px";
const NOTE = `${MARK};background:#fff8d6;padding:8px 10px;margin:12px 0;font-size:14px;line-height:1.45;color:#172742;font-family:Nunito,system-ui,sans-serif;font-weight:400;text-align:left;position:relative;z-index:5;white-space:normal`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const PORT = process.env.PORT || "3772";
const serve = async () => { const s = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${PORT}/`); break; } catch { await sleep(500); } } return s; };
const M = {};
(async () => {
  const s = await serve(); const b = await chromium.launch();
  const open = async (url, raw) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: raw ? 760 : 900 }, deviceScaleFactor: 2, timezoneId: "Europe/Berlin" }); const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date("2026-11-26T12:10:00+01:00"));
    await p.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConfirmedAt: "2026-10-06T09:00:00Z" }));
      localStorage.setItem("seeded", "1"); }, { ...seed, foods: [...seed.foods, Q, P, E, F], meals: [burek, omelette], feedback: [] });
    await require(path.resolve(__dirname, "../../tests/flows/adult.cjs"))(p);
    await p.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await p.route("**/api/dish", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ makesIt: true, why: "A Balkan pie.", around: "", better_as: "" }) }));
    await p.goto(`http://127.0.0.1:${PORT}${url}`); await sleep(1800);
    if (!raw) await p.evaluate(() => { const st = document.createElement("style"); st.textContent = "header, .topbar, .bottom-nav, nav { position: static !important; } .bottom-nav, .chat-fab { display: none !important; } .toast, .snack { display: none !important; } *:has(> .cook-mode) > *:not(.cook-mode), body:has(.cook-mode) header, body:has(.cook-mode) .topbar { display: none !important; } .cook-mode { position: static !important; overflow: visible !important; } .plate-card > .plate-end > .prepare-it.pill-primary, .plate-card > .ways-out-col > .pill-primary { position: static !important; box-shadow: none !important; width: 100% !important; } main { padding-bottom: 24px !important; }"; document.head.append(st); });
    return p;
  };
  // q: a CSS selector, or JS: an expression that gives elements
  const Q_ = `const q = (s) => (s.startsWith("JS:") ? [eval(s.slice(3))].flat().filter(Boolean) : [...document.querySelectorAll(s)]);`;
  const note = (p, sel, html, marks = []) => p.evaluate(([Q_, sel, html, marks, MARK, NOTE]) => { eval(Q_ + "globalThis.__q = q"); const q = globalThis.__q;
    for (const m of marks) q(m).forEach((e) => { e.dataset.bm = "1"; e.style.cssText += ";" + MARK; });
    const t = q(sel)[0]; if (!t) return "missing " + sel; const n = document.createElement("div"); n.className = "board-note"; n.style.cssText = NOTE; n.innerHTML = html; t.insertAdjacentElement("afterend", n); return "ok"; }, [Q_, sel, html, marks, MARK, NOTE]);
  const clean = (p) => p.evaluate(() => { document.querySelectorAll(".board-note").forEach((n) => n.remove()); document.querySelectorAll("[data-bm]").forEach((e) => { e.style.outline = ""; delete e.dataset.bm; }); });
  // a whole screen (one tall picture), or from one element to another when the screen starts lower down
  const shot = async (p, name, from, to) => { await p.mouse.move(2, 2); await sleep(400);
    if (!from) { await p.screenshot({ path: `${R}/${name}.png`, fullPage: true }); console.log(name, "full"); return; }
    const r = await p.evaluate(([Q_, from, to]) => { eval(Q_ + "globalThis.__q = q"); const q = globalThis.__q; const a = q(from)[0].getBoundingClientRect(), e = to ? q(to)[0]?.getBoundingClientRect() : null; const notes = [...document.querySelectorAll(".board-note")].map((n) => n.getBoundingClientRect().bottom);
      return { y: a.top + scrollY - 12, h: Math.max(e ? e.bottom : a.bottom, ...notes) - a.top + 26 }; }, [Q_, from, to]);
    await p.screenshot({ path: `${R}/${name}.png`, fullPage: true, clip: { x: 0, y: Math.max(0, r.y), width: 390, height: r.h } }); console.log(name, Math.round(r.h)); };
  // the design rules, measured: height (D10), corners (D16), weight, and the space above and below (D15)
  const measure = (p, key, sel) => p.evaluate(([Q_, sel]) => { eval(Q_ + "globalThis.__q = q"); const q = globalThis.__q; const e = q(sel)[0]; if (!e) return null; const r = e.getBoundingClientRect(), cs = getComputedStyle(e);
    const vis = (x) => x && x.getBoundingClientRect().height > 0 && getComputedStyle(x).display !== "none";
    let pr = e.previousElementSibling; while (pr && !vis(pr)) pr = pr.previousElementSibling; let nx = e.nextElementSibling; while (nx && !vis(nx)) nx = nx.nextElementSibling;
    return { h: Math.round(r.height), r: parseFloat(cs.borderTopLeftRadius), fw: cs.fontWeight, fs: parseFloat(cs.fontSize), above: pr ? Math.round(r.top - pr.getBoundingClientRect().bottom) : null, below: nx ? Math.round(nx.getBoundingClientRect().top - r.bottom) : null }; }, [Q_, sel]).then((m) => { M[key] = m; console.log("measure", key, JSON.stringify(m)); return m; });
  const px = (m) => (m ? `${m.h} px high${m.h < 44 ? ", under 44 px (D10)" : ""}, corners ${m.r >= 99 ? "round" : m.r + " px"}${m.r < 99 && m.r !== 14 ? ", not 14 px (D16)" : ""}` : "not found");
  const stored = (p, id) => p.evaluate((id) => JSON.parse(localStorage.getItem("platemate-pilot-v1")).meals.find((m) => m.id === id), id);
  const grams = (p, re, g) => p.getByLabel(re).first().fill(String(g)).then(() => p.getByLabel(re).first().press("Enter")).then(() => sleep(700));
  const tap = async (p, name) => { await p.getByRole("button", { name }).first().click(); await sleep(1000); };
  const topShot = async (p, name) => { await p.mouse.move(2, 2); await sleep(400); const h = await p.evaluate(() => Math.max(...[...document.querySelectorAll(".board-note")].map((n) => n.getBoundingClientRect().bottom + scrollY)) + 330); await p.screenshot({ path: `${R}/${name}.png`, fullPage: true, clip: { x: 0, y: 0, width: 390, height: h } }); console.log(name, Math.round(h)); };
  const btn = (t) => `JS:[...document.querySelectorAll('button')].filter((b) => b.offsetParent && b.innerText.trim() === ${JSON.stringify(t)}).pop()`;
  const addFood = async (p, f) => { if (await p.getByRole("button", { name: "+ Add more to your plate" }).count()) { await p.getByRole("button", { name: "+ Add more to your plate" }).click(); await sleep(500); }
    await p.getByPlaceholder("Search all foods").fill(f); await sleep(800); await p.getByRole("button", { name: /^\+? ?Add$/ }).first().click(); await sleep(700); await p.getByRole("button", { name: "Close" }).first().click().catch(() => {}); await sleep(300); };
  const N = NEW ? "2" : "1";
  const setMeal = async (p, meal) => { await p.locator(".plan-line-pen").click(); await sleep(400); await p.locator(".meal-line-open .pcal-row").filter({ hasText: new RegExp("^\\s*(✓\\s*)?" + meal) }).first().click(); await sleep(600); };
  const mark = (p, sels) => p.evaluate(([Q_, sels, MARK]) => { eval(Q_ + "globalThis.__q = q"); for (const m of sels) globalThis.__q(m).forEach((e) => { e.dataset.bm = "1"; e.style.cssText += ";" + MARK; }); }, [Q_, sels, MARK]);
  try {
    if (!process.env.ONLY) {
    // ---- B174: the cooked meal's card on Today ----
    let p = await open("/my-recipes/m-burek");
    await shot(p, `74-${N}a`, ".rq-actions", ".rq-actions"); await tap(p, "Put it on the Plate"); await setMeal(p, "Lunch");
    await shot(p, `74-${N}b`); await tap(p, "Start cooking ›");
    await p.getByRole("button", { name: "Buttons only" }).click(); await sleep(400);
    for (let i = 0; i < 25 && !(await p.locator(".cook-to-eat").count()); i++) { const s1 = p.getByRole("button", { name: /Step 1 ›/ }).first(); if (await s1.count()) await s1.click(); else await p.locator(".cook-mode").getByRole("button", { name: /^Next ›|^Done/ }).first().click(); await sleep(350); }
    await mark(p, [".cook-to-eat"]); await shot(p, `74-${N}c`); await clean(p); await p.locator(".cook-to-eat").click(); await sleep(1500);
    console.log("card", await p.locator(".next-cook").innerText().catch(() => "none"));
    await mark(p, [NEW ? ".next-cook .log-photo" : ".next-cook"]); await shot(p, `74-${N}d`, ".next-meal", ".next-meal"); await clean(p);
    await p.locator(".next-cook").getByRole("button", { name: "I ate it ›" }).click(); await sleep(1800);
    await shot(p, `74-${N}e`, "main", ".meal-how"); await p.context().close();
    // ---- B173: the cook's buttons, as the phone shows them (390 by 760, nothing restyled) ----
    p = await open("/my-recipes/m-burek", true); await p.locator(".rq-steps button").filter({ hasText: /^Start cooking$/ }).first().click(); await sleep(1200);
    const only = p.getByRole("button", { name: "Buttons only" }); if (await only.count()) { await only.click(); await sleep(400); }
    const view = async (name) => { await p.mouse.move(2, 2); await p.evaluate(() => document.querySelector(".cook-mode").scrollTo(0, 0)); await mark(p, [".cook-buttons"]); await sleep(300); const y = await p.evaluate(() => Math.round(document.querySelector(".cook-buttons").getBoundingClientRect().top)); await p.screenshot({ path: `${R}/${name}.png` }); console.log(name, "buttons at", y); };
    await view(`73-${N}a`);
    await p.getByRole("button", { name: /Step 1 ›/ }).first().click(); await sleep(500); await view(`73-${N}b`);
    // steps 2 and 3 by their tabs; then Next to the cook's last screen
    for (const [c, j] of [["c", 1], ["d", 2]]) { await p.locator(".cook-steps button").nth(j).click(); await sleep(500); await view(`73-${N}${c}`); }
    for (let i = 0; i < 12 && !(await p.locator(".cook-done").count()); i++) { await p.locator(".cook-buttons .pill-primary").click(); await sleep(400); }
    await p.evaluate(() => document.querySelector(".cook-mode").scrollTo(0, 0)); await p.screenshot({ path: `${R}/73-${N}e.png` });
    await p.context().close();
    // ---- B175: words that still name pages that are gone ----
    p = await open("/today"); await p.locator("header .menu-button").click(); await sleep(500); await p.locator(".howto-row").click(); await sleep(600);
    for (const [c, id] of [["a", "eatNow"], ["b", "bigBatch"], ["c", "fitTarget"], ["d", "handsFree"]]) {
      await p.locator(`.ht-${id}`).click(); await sleep(600);
      await mark(p, [`JS:[...document.querySelectorAll('.howto-one li, .howto-one ol > *')].filter((l) => /${NEW ? "Start cooking ›|Cooked ›|How was it|Put it on the Plate" : "Prepare it|Next: Eat|how many it made|Change it first"}/.test(l.innerText))`]);
      await shot(p, `75-${N}${c}`, ".howto-one", ".howto-one"); await clean(p); await p.locator(".ht-back").click(); await sleep(400); }
    await p.context().close();
    // the two lines on a recipe's page (Feta omelette, not cooked yet)
    p = await open("/my-recipes/m-om"); await mark(p, [".rq-mark small"]); await shot(p, `75-${N}e`, ".rq-mark", ".rq-mark"); await clean(p);
    await mark(p, [".rq-under"]); await shot(p, `75-${N}f`, ".rq-actions", ".rq-actions"); await p.context().close();
    }
    if (process.env.ONLY === "76")
    // ---- B176: How was it? for a whole recipe: one counter (a phone 360 wide, as Coach Milan's) ----
    { const p = await open("/my-recipes/m-burek"); await p.setViewportSize({ width: 360, height: 900 }); await tap(p, "Put it on the Plate");
      await p.getByRole("button", { name: /The whole recipe/ }).first().click(); await sleep(700); await setMeal(p, "Lunch"); await tap(p, "Start cooking ›");
      await p.getByRole("button", { name: "Buttons only" }).click(); await sleep(400);
      for (let i = 0; i < 25 && !(await p.locator(".cook-to-eat").count()); i++) { const s1 = p.getByRole("button", { name: /Step 1 ›/ }).first(); if (await s1.count()) await s1.click(); else await p.locator(".cook-mode").getByRole("button", { name: /^Next ›|^Done/ }).first().click(); await sleep(350); }
      await p.locator(".cook-to-eat").click(); await sleep(1500);
      await mark(p, [".next-cook .pill-primary"]); await p.locator(".next-meal").screenshot({ path: `${R}/76-${N}a.png` }); await clean(p);
      await p.locator(".next-cook").getByRole("button", { name: "I ate it ›" }).click(); await sleep(1800);
      await mark(p, [".meal-how"]); await p.locator(".log-card, .meal-card, article").filter({ has: p.locator(".meal-how") }).last().screenshot({ path: `${R}/76-${N}b.png` }).catch((e) => console.log("b", e.message)); await clean(p);
      await p.locator(".meal-how").first().click(); await sleep(900);
      await mark(p, NEW ? [".pm-made-open"] : [".pm-made"]); await p.locator(".pm-form").screenshot({ path: `${R}/76-${N}c.png` }); await clean(p);
      if (NEW) { await p.locator(".pm-made-open").click(); await sleep(400); await mark(p, [".pm-made"]); await p.locator(".pm-form").screenshot({ path: `${R}/76-${N}d.png` }); }
      console.log("76 done"); await p.context().close(); }
    // ---- B178: I ate it, then the app closed and opened (BOARD_ROOT=/home/claude/work/b178 for the new row) ----
    if (process.env.ONLY === "78") { const p = await open("/my-recipes/m-burek", true); await p.setViewportSize({ width: 390, height: 1100 }); await tap(p, "Put it on the Plate"); await setMeal(p, "Lunch"); await tap(p, "Start cooking ›");
      await p.getByRole("button", { name: "Buttons only" }).click(); await sleep(400);
      for (let i = 0; i < 25 && !(await p.locator(".cook-to-eat").count()); i++) { const s1 = p.getByRole("button", { name: /Step 1 ›/ }).first(); if (await s1.count()) await s1.click(); else await p.locator(".cook-mode").getByRole("button", { name: /^Next ›|^Done/ }).first().click(); await sleep(350); }
      await p.locator(".cook-to-eat").click(); await sleep(1500); await p.evaluate(() => document.querySelector(".next-meal").scrollIntoView({ block: "center" })); await mark(p, [".next-cook .pill-primary"]); await sleep(300); await p.screenshot({ path: `${R}/78-${N}a.png` }); await clean(p);
      await p.locator(".next-cook").getByRole("button", { name: "I ate it ›" }).click(); await sleep(1800); await p.evaluate(() => document.querySelector(".meal-how").scrollIntoView({ block: "center" })); await sleep(300); await p.screenshot({ path: `${R}/78-${N}b.png` });
      await p.reload(); await sleep(1500); console.log("78 after open:", (await p.locator("body").innerText()).includes("could not be read") ? "RED MESSAGE" : "no message", "cards", await p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).feedback.length));
      await p.screenshot({ path: `${R}/78-${N}c.png` }); await sleep(4500); await p.evaluate(() => { const h = document.querySelector(".meal-how"); if (h) h.scrollIntoView({ block: "center" }); }); await sleep(300); await p.screenshot({ path: `${R}/78-${N}d.png` });
      await p.context().close(); }
    // ---- B179: the phone's Recipes and Foods, lost from the phone and back (ONLY=79; the account does not run locally, so
    // "lost" is a phone with no recipes and no foods, and "back" is the same phone with them) ----
    if (process.env.ONLY === "79") for (const [n, lost] of [["1", true], ["2", false]]) { const p = await open("/today", true);
      if (lost) { await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); s.meals = []; s.foods = []; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); }); }
      await p.goto(`http://127.0.0.1:${PORT}/my-recipes`); await sleep(1800); if (!(await p.locator("main").innerText()).trim()) { await p.goto(`http://127.0.0.1:${PORT}/recipes`); await sleep(1500); }
      await p.screenshot({ path: `${R}/79-${n}a.png` }); await p.goto(`http://127.0.0.1:${PORT}/foods`); await sleep(1800); await p.screenshot({ path: `${R}/79-${n}b.png` }); console.log("79", n, p.url()); await p.context().close(); }
    // ---- DT358: what a person sees when the phone's copy has a part the app cannot read (ONLY=58). 58-1: main as it was in
    // 0.3.201 is shown on board B178; here the red message is made the same way: a stored meal with a status the app does not
    // know. 58-2 is drawn: the same phone on main with its day, and the new card put into the page in the browser. ----
    if (process.env.ONLY === "58") { const p = await open("/my-recipes/m-burek", true); await p.setViewportSize({ width: 390, height: 1100 }); await tap(p, "Put it on the Plate"); await setMeal(p, "Lunch"); await tap(p, "Start cooking ›");
      await p.getByRole("button", { name: "Buttons only" }).click(); await sleep(400);
      for (let i = 0; i < 25 && !(await p.locator(".cook-to-eat").count()); i++) { const s1 = p.getByRole("button", { name: /Step 1 ›/ }).first(); if (await s1.count()) await s1.click(); else await p.locator(".cook-mode").getByRole("button", { name: /^Next ›|^Done/ }).first().click(); await sleep(350); }
      await p.locator(".cook-to-eat").click(); await sleep(1500); await p.locator(".next-cook").getByRole("button", { name: "I ate it ›" }).click(); await sleep(1800);
      // new, drawn: the day as it is, and the card
      await p.reload(); await sleep(1800);
      await p.evaluate(() => { const goal = document.querySelector("main section, main .card"); const c = document.createElement("section"); c.className = "card"; c.style.cssText = "outline:3px solid #2a72d9;outline-offset:3px;margin:0 0 12px;display:flex;flex-direction:column;gap:8px";
        c.innerHTML = '<b style="font-size:17px">One meal on this phone could not be read</b><small style="color:var(--muted);font-size:14px;line-height:1.45">Nothing was deleted. That meal is kept aside on this phone for 30 days, and everything else is here. Your account is untouched.</small><div class="button-row" style="justify-content:flex-end"><button class="pill pill-small">Save it as a file</button><button class="pill pill-small pill-primary">OK</button></div>';
        goal.parentElement.insertBefore(c, goal); });
      await p.screenshot({ path: `${R}/58-2a.png` });
      // before: one meal the app does not know how to read
      await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); s.feedback[0].status = "cooked"; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); });
      await p.reload(); await sleep(1500); await p.screenshot({ path: `${R}/58-1a.png` }); console.log("58", (await p.locator("body").innerText()).includes("could not be read"));
      await p.context().close(); }
    // ---- DT359: deleting a recipe, and Recently deleted (ONLY=59). 59-1: main. 59-2 is drawn: the same pages on main with
    // the change put into the page in the browser. ----
    if (process.env.ONLY === "59") for (const n of ["1", "2"]) { const NEWD = n === "2"; const p = await open("/my-recipes/m-burek", true); await p.setViewportSize({ width: 390, height: 900 });
      const OUT = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px";
      const del = p.getByRole("button", { name: "Delete recipe" }); await del.scrollIntoViewIfNeeded(); await sleep(300); await p.screenshot({ path: `${R}/59-${n}a.png` });
      await del.click(); await sleep(500);
      if (NEWD) await p.evaluate((OUT) => { const c = document.querySelector(".dl-card"); const all = [...c.querySelectorAll("*")].filter((e) => /Your screenshot, from this phone/.test(e.textContent)); const t = all[all.length - 1]; const row = t && (t.closest("li") || t.parentElement); if (row) { const x = document.createElement("div"); x.style.cssText = OUT + ";background:#fff8d6;padding:8px 10px;margin:8px 0;font-size:14px;line-height:1.4"; x.innerHTML = "<b>For 30 days you can bring it back</b>, with its screenshot: Menu, Bin. After that it is removed from this phone and from your account."; row.parentElement.insertBefore(x, row.nextSibling); } }, OUT);
      await p.locator(".dl-card").evaluate((e) => e.scrollIntoView({ block: "end" })); await sleep(300); await p.screenshot({ path: `${R}/59-${n}b.png` }); console.log("card", (await p.locator(".dl-card").innerText()).replace(/\s+/g, " ").slice(0, 400));
      await p.locator(".dl-card .dl-go").click(); await sleep(1300);
      if (NEWD) await p.evaluate((OUT) => { const d = document.querySelector(".dl-done"); if (d) { d.style.cssText += ";" + OUT; d.innerHTML = "Lazy Burek is deleted. It is in the bin for 30 days. <button class=\"link\" style=\"font-weight:700\">Open the bin ›</button>"; } }, OUT);
      await p.evaluate(() => scrollTo(0, 0)); await sleep(300); await p.screenshot({ path: `${R}/59-${n}c.png` }); console.log("done", await p.locator(".dl-done").innerText().catch(() => "none"));
      if (NEWD) {
        await p.locator("header .menu-button").click(); await sleep(700);
        await p.evaluate((OUT) => { const rows = [...document.querySelectorAll(".menu-row")]; const foods = rows.find((r) => /Foods/.test(r.innerText)) || rows[0]; const x = foods.cloneNode(true); x.style.cssText = OUT; const b = x.querySelector("b"); if (b) b.textContent = "Bin"; const sm = x.querySelector("small"); if (sm) sm.textContent = "1 recipe · kept 30 days"; else if (b) b.insertAdjacentHTML("afterend", "<small style=\"display:block;font-weight:400;color:var(--muted)\">1 recipe · kept 30 days</small>"); foods.parentElement.insertBefore(x, foods.nextSibling); x.scrollIntoView({ block: "center" }); }, OUT);
        await sleep(300); await p.screenshot({ path: `${R}/59-2d.png` });
        // the page Recently deleted, drawn with the app's own classes
        await p.evaluate((OUT) => { const main = document.querySelector("main"); const img = (document.querySelector("img.log-photo, img.meal-thumb, img") || {}).src || "";
          main.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><button class="link">‹ Menu</button><button class="link">Close</button></div><h2 style="font-size:26px;font-weight:900;margin:0 0 6px">Bin</h2><p class="small" style="color:var(--muted);margin:0 0 14px;line-height:1.45">What you delete stays in the bin for 30 days, with its photos and screenshots. Then it is removed from this phone and from your account.</p>
            <p class="label">Recipes</p>
            <section class="card" style="${OUT};display:flex;flex-direction:column;gap:10px"><div style="display:flex;gap:12px;align-items:center"><div class="meal-thumb recipe-tile-blank" style="width:56px;height:56px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex:none;background:var(--tile, #dbe6fb)">🍽</div><div style="flex:1;min-width:0"><b>Lazy Burek</b><small style="display:block;color:var(--muted)">Deleted today · 30 days left · 4 foods, 3 steps, 1 screenshot</small></div></div>
              <div class="button-row" style="justify-content:flex-end"><button class="pill pill-small" style="min-height:44px">Delete for good</button><button class="pill pill-small pill-primary" style="min-height:44px">Restore</button></div></section>
            <p class="label" style="margin-top:16px">Meals and foods</p><section class="card"><small style="color:var(--muted)">Nothing deleted in the last 30 days.</small></section><button class="pill pill-wide" style="${OUT};margin-top:18px;min-height:48px;color:#a8322a;border-color:#a8322a">Empty the bin</button><small style="display:block;color:var(--muted);margin-top:8px;line-height:1.4">Empty the bin deletes everything in it for good, now. It asks once.</small>`; scrollTo(0, 0); }, OUT);
        await sleep(300); await p.screenshot({ path: `${R}/59-2e.png` }); }
      await p.context().close(); }
    // 59-2f: after Restore, Recipes has it again (main with the recipe, and the line drawn)
    if (process.env.ONLY === "59") { const p = await open("/my-recipes", true); await p.setViewportSize({ width: 390, height: 760 }); await sleep(600);
      await p.evaluate((OUT) => { const main = document.querySelector("main"); const x = document.createElement("p"); x.className = "small"; x.style.cssText = OUT + ";background:#e6f4ea;color:#0b5c2a;padding:10px 12px;margin:0 0 12px;font-weight:700"; x.textContent = "Lazy Burek is back, with its screenshot."; main.insertBefore(x, main.firstChild); }, "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px");
      await p.screenshot({ path: `${R}/59-2f.png` }); await p.context().close(); }
  } catch (e) { console.log("ERR", e.message); }
  await b.close(); s.kill();
})();
