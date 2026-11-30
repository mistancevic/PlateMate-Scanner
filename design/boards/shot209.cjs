// Boards B174 and B176, redrawn 30 November 2026 on Coach Milan's questions of 08:12. Both rows from main, 0.3.208; the new
// row is drawn into the real page in the browser (no scratch build). B174: the recipe's page is shot whole, so its photo is
// seen before it turns up on Today's card. B176: the link Not 4? sits right under Chef Mealan's sentence.
// ONLY=74 or ONLY=76. CHROME=/usr/bin/google-chrome when Playwright has no browser of its own. The helpers are shot202.cjs's.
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
  const s = await serve(); const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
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
    const OUTL = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px";
    const cookTo = async (p) => { await p.getByRole("button", { name: "Buttons only" }).click(); await sleep(400);
      for (let i = 0; i < 25 && !(await p.locator(".cook-to-eat").count()); i++) { const s1 = p.getByRole("button", { name: /Step 1 ›/ }).first(); if (await s1.count()) await s1.click(); else await p.locator(".cook-mode").getByRole("button", { name: /^Next ›|^Done/ }).first().click(); await sleep(350); } };
    // B174: the recipe has a photo of its own (not only the screenshot it was made from), so its page shows it
    if (process.env.ONLY === "74") { burek.photo = PHOTO; delete burek.shots; }
    if (process.env.ONLY === "74") for (const n of ["1", "2"]) { const D = n === "2";
      let p = await open("/my-recipes/m-burek"); await shot(p, `74-${n}a`);
      await tap(p, "Put it on the Plate"); await setMeal(p, "Lunch"); await shot(p, `74-${n}b`); await tap(p, "Start cooking ›"); await cookTo(p);
      await mark(p, [".cook-to-eat"]); await shot(p, `74-${n}c`); await clean(p); await p.locator(".cook-to-eat").click(); await sleep(1500);
      if (D) await p.evaluate(([OUTL, src]) => { const c = document.querySelector(".next-cook"), t = c.querySelector(".next-planned-text"); const row = document.createElement("div"); row.style.cssText = "display:flex;gap:12px;align-items:center";
        t.replaceWith(row); row.innerHTML = `<img src="${src}" alt="" style="width:56px;height:56px;border-radius:12px;object-fit:cover;flex:none;${OUTL}">`; row.append(t); }, [OUTL, PHOTO]);
      else await mark(p, [".next-cook"]);
      await shot(p, `74-${n}d`, ".next-meal", ".next-meal"); await clean(p);
      await p.locator(".next-cook").getByRole("button", { name: "I ate it ›" }).click(); await sleep(1800);
      await shot(p, `74-${n}e`, "main", ".meal-how"); await p.context().close(); }
    if (process.env.ONLY === "76") for (const n of ["1", "2"]) { const D = n === "2";
      const p = await open("/my-recipes/m-burek"); await p.setViewportSize({ width: 360, height: 900 }); await tap(p, "Put it on the Plate");
      await p.getByRole("button", { name: /The whole recipe/ }).first().click(); await sleep(700); await setMeal(p, "Lunch"); await tap(p, "Start cooking ›"); await cookTo(p);
      await p.locator(".cook-to-eat").click(); await sleep(1500);
      await mark(p, [".next-cook .pill-primary"]); await p.locator(".next-meal").screenshot({ path: `${R}/76-${n}a.png` }); await clean(p);
      await p.locator(".next-cook").getByRole("button", { name: "I ate it ›" }).click(); await sleep(1800);
      await mark(p, [".meal-how"]); await p.locator(".log-card, .meal-card, article").filter({ has: p.locator(".meal-how") }).last().screenshot({ path: `${R}/76-${n}b.png` }).catch((e) => console.log("b", e.message)); await clean(p);
      await p.locator(".meal-how").first().click(); await sleep(900);
      if (!D) { await mark(p, [".pm-made"]); await p.locator(".pm-form").screenshot({ path: `${R}/76-1c.png` }); }
      else {
        // 2c (Coach Milan 30 November 09:01 and 09:03): one question, the heading. One counter with its label, I ate. What the
        // recipe made is a line under it, with Change. 2d: Change opens the second counter in that line's place, labelled.
        await p.evaluate((OUTL) => { const box = document.querySelector(".pm-portions"), made = box.querySelector(".pm-made"), chef = box.querySelector(".chef-line"); globalThis.__made = made; made.remove(); chef.remove();
          const ate = box.querySelector(".pm-count"); ate.insertAdjacentHTML("afterbegin", `<span style="font-weight:700;margin-right:6px;${OUTL}">I ate</span>`);
          const line = `<div class="pm-made-line" style="${OUTL};flex-basis:100%;display:flex;align-items:center;gap:6px;min-height:44px;font-size:15px;color:var(--muted)"><span>of 4 portions made ·</span><button type="button" class="link" style="font-weight:700;min-height:44px">Change</button></div>`;
          const kcal = [...ate.children].find((e) => /kcal/.test(e.textContent) && !e.querySelector("button")); if (kcal) kcal.insertAdjacentHTML("beforebegin", line); else ate.insertAdjacentHTML("afterend", line); }, OUTL);
        await p.locator(".pm-form").screenshot({ path: `${R}/76-2c.png` });
        await p.evaluate((OUTL) => { const l = document.querySelector(".pm-made-line"), made = globalThis.__made; made.style.cssText += ";" + OUTL + ";flex-basis:100%;flex-wrap:wrap;margin:6px 0"; const lab = made.querySelector("small"); if (lab) lab.outerHTML = '<span style="font-weight:700;flex-basis:100%">The recipe made</span>'; l.replaceWith(made); }, OUTL);
        await p.locator(".pm-form").screenshot({ path: `${R}/76-2d.png` }); }
      console.log("76", n, "done"); await p.context().close(); }
  } catch (e) { console.log("ERR", e.message); }
  await b.close(); s.kill();
})();
