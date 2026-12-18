// DT383, drawn 18 December 2026 (Coach Milan 10:18 to 10:34: Draw so we can continue the discussion and brainstorm): the Plate is
// the calculator (what is on it and what it is worth), a next step moves it into a job, and Recipe builder is a screen of its own.
// Pictures from the app as built on branch dt382; the parts that do not exist yet are set in with the app's own classes.
// Run: CHROME=/usr/bin/google-chrome node design/boards/shotDT383.cjs (needs dist/server.cjs); ONLY=a,b picks jobs.
const fs = require("node:fs"), path = require("node:path"); const ROOT = path.resolve(__dirname, "../.."); process.chdir(ROOT);
const start = require(path.join(ROOT, "tests/flows/plate157.cjs"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/dt383"; fs.mkdirSync(R, { recursive: true }); const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const NEW = "outline:3px solid #2a72d9;outline-offset:2px", TAP = "outline:3px solid #f0a81c;outline-offset:2px", TAPIN = "outline:3px solid #f0a81c;outline-offset:-3px";
const seed = (x = {}) => (sd) => { const F = (n) => sd.foods.find((f) => f.name.startsWith(n)), mk = (id, name, calories, protein, fats, carbs, fiber, icon) => ({ ...F("Greek"), id, name, brand: "", calories, protein, fats, carbs, fiber, icon, photo: undefined });
  const oil = mk("f-oil", "Olive oil", 884, 0, 100, 0, 0, "🫒"), len = mk("f-len", "Lentils, dry", 350, 25, 1.5, 52, 15, "🫘"), car = mk("f-car", "Carrots", 41, 0.9, 0.2, 9.6, 2.8, "🥕"), tom = mk("f-tom", "Tomatoes", 18, 0.9, 0.2, 3.9, 1.2, "🍅");
  sd.foods = [...sd.foods, oil, len, car, tom]; const it = (id, l) => l.map(([f, g], i) => ({ id: id + i, food: f, grams: g, locked: false }));
  sd.meals = [{ id: "m-le", title: "Lentil soup", items: it("l", [[len, 300], [car, 200], [tom, 400], [oil, 15]]), portion: 305, makes: { n: 3, unit: "portions" }, steps: ["Rinse the lentils. Cut the carrots.", "Warm the oil, add the carrots, 5 minutes.", "Add the lentils, the tomatoes and 1 litre of water. Simmer 25 minutes.", "Salt, pepper, serve."], savedAt: "2026-11-10T10:00:00Z", photos: ["data:image/jpeg;base64," + fs.readFileSync(path.join(ROOT, "tests/flows/pot.jpg")).toString("base64")], cover: 0 },
    { id: "m-sk", title: "Skyr with oats", items: it("s", [[F("Skyr"), 250], [F("Oats"), 50]]), portion: 300, savedAt: "2026-11-08T10:00:00Z" }];
  if (x.cb) sd.meals.unshift({ id: "m-cb", title: "Chicken breast & Rice", items: it("c", [[F("Chicken breast"), 150], [F("Rice"), 180]]), portion: 330, savedAt: "2026-11-15T16:55:00Z" });
  if (x.mine) { sd.items = it("p", [[F("Chicken breast"), 150], [F("Rice"), 180]]); sd.title = ""; sd.plateAt = "2026-11-15T16:50:00.000Z"; } };
(async () => { const h = await start("3709"), sizes = fs.existsSync(`${R}/sizes.json`) ? JSON.parse(fs.readFileSync(`${R}/sizes.json`)) : {};
  const open = async (x) => { const p = await h.open({ foods: [], seed: seed(x) }); p.setDefaultTimeout(8000); await p.setViewportSize({ width: 390, height: 844 }); await p.addStyleTag({ content: ".toast{display:none!important}*{user-select:none!important}.prepare-it:not(.in-flow):not(.rb-prepare){position:static!important}" }); await p.waitForTimeout(900); return p; };
  const nav = async (p, n) => { await p.locator(`nav.bottom-nav [data-nav="${n}"]`).click(); await p.waitForTimeout(900); };
  const mark = (loc, css) => loc.first().evaluate((e, css) => (e.style.cssText += ";" + css), css), unmark = (p) => p.evaluate(() => document.querySelectorAll("[style*=outline]").forEach((e) => { e.style.outline = ""; }));
  const shot = async (p, name, y) => { let H = 844; if (y === "full") { H = await p.evaluate(() => document.documentElement.scrollHeight); y = 0; } else if (y === "end") { y = await p.evaluate(() => document.documentElement.scrollHeight - 844); }
    await p.setViewportSize({ width: 390, height: H }); await p.waitForTimeout(300); await p.evaluate((y) => scrollTo(0, typeof y === "number" ? y : 0), y); await p.waitForTimeout(250);
    const c = await p.context().newCDPSession(p); await c.send("Emulation.setDeviceMetricsOverride", { width: 390, height: H, deviceScaleFactor: 2, mobile: false }); await p.waitForTimeout(250); const r = await c.send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(`${R}/${name}.png`, Buffer.from(r.data, "base64"));
    await c.send("Emulation.clearDeviceMetricsOverride"); await c.detach(); await p.setViewportSize({ width: 390, height: 844 }); sizes[name] = [390, H]; console.log(name, H); };
  const swipeOut = async (p, name) => { const r = p.locator(".rows .swipe").filter({ hasText: name }).first(); await r.evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(300);
    const b = await r.boundingBox(), y = b.y + b.height / 2; await p.mouse.move(b.x + 60, y); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(b.x + 60 + i * 22, y); await p.waitForTimeout(30); } await p.mouse.up(); await p.waitForTimeout(1200); };
  // the Plate's top bar: no tag, a plain + in place of the pill New plate
  const plateTop = (p, o = {}) => p.evaluate((o) => { document.querySelector(".topbar .plate-status")?.style.setProperty("display", "none"); const b = document.querySelector(".topbar .new-plate"); if (!b) return; b.textContent = "+"; b.setAttribute("aria-label", "New plate");
    b.style.cssText = "min-width:44px;width:44px;height:44px;padding:0;border-radius:12px;font-size:26px;font-weight:500;line-height:1;display:grid;place-items:center;" + (o.tap ? "outline:3px solid #f0a81c;outline-offset:2px" : o.plain ? "" : "outline:3px solid #2a72d9;outline-offset:2px"); }, o);
  // the calculator: the Meal and day row stays at the top; no verdict against the plan and no Fit to my target until a meal is chosen
  const core = (p) => p.evaluate(() => { document.querySelector(".fit-top")?.style.setProperty("display", "none"); [...document.querySelectorAll(".pd-card *")].filter((e) => e.children.length === 0 && /your plan/.test(e.textContent)).forEach((e) => (e.style.display = "none"));
    const hp = document.querySelector(".step-head p"); if (hp) hp.textContent = "What is on it, and what it is worth."; document.querySelectorAll("main p.small.center").forEach((e) => (e.style.display = "none")); });
  // Keep it as a recipe: one button at the end of the foods, on the right
  const keep = (p, o = {}) => p.evaluate((o) => { document.querySelector(".x-keep")?.remove(); const d = document.createElement("div"); d.className = "x-keep"; d.style.cssText = "display:flex;justify-content:flex-end;margin:14px 0 4px";
    d.innerHTML = `<button class="pill" style="min-height:44px;padding:0 18px;${o.tap ? "outline:3px solid #f0a81c;outline-offset:2px" : o.plain ? "" : "outline:3px solid #2a72d9;outline-offset:2px"}">Keep it as a recipe</button>`; document.querySelector(".add-more-open").after(d); if (o.see) d.scrollIntoView({ block: "center" }); return scrollY; }, o);
  const unkeep = (p) => p.evaluate(() => document.querySelector(".x-keep")?.remove());
  // Recipe builder as a screen of its own: its title, Recipes lit, no Meal and day, no Fit to my target, the whole recipe in blue
  const builder = (p, o = {}) => p.evaluate((o) => { const h1 = document.querySelector(".topbar h1"); if (h1) { h1.textContent = "Recipe builder"; h1.style.whiteSpace = "nowrap"; } document.querySelector(".topbar .plate-status")?.style.setProperty("display", "none"); document.querySelector(".topbar .new-plate")?.style.setProperty("display", "none");
    const a = document.querySelector('nav.bottom-nav [data-nav="plate"]'), r = document.querySelector('nav.bottom-nav [data-nav="recipes"]'); if (a.className) { r.className = a.className; a.className = ""; }
    document.querySelector(".meal-line")?.style.setProperty("display", "none"); document.querySelector(".fit-top")?.style.setProperty("display", "none"); [...document.querySelectorAll(".pd-card *")].filter((e) => e.children.length === 0 && /your plan/.test(e.textContent)).forEach((e) => (e.style.display = "none"));
    [...document.querySelectorAll(".pd-card *")].filter((e) => e.children.length === 0 && /^This plate$/.test(e.textContent.trim())).forEach((e) => (e.textContent = "The whole recipe"));
    const pd = document.querySelector(".pd-card"); if (pd) pd.style.cssText += ";background:#2a6fdb";
    if (o.hint) { const hp = document.querySelector(".step-head p"); if (hp) hp.textContent = o.hint; } document.querySelectorAll("main p.small.center").forEach((e) => (e.style.display = "none")); }, o);
  const note = (p, html, btns) => p.evaluate(({ html, btns }) => { document.querySelectorAll(".plate-note, .edit-line").forEach((e) => (e.style.display = "none")); document.querySelector(".x-note")?.remove(); const d = document.createElement("div"); d.className = "bubble mealan chef-line x-note"; d.style.cssText = "outline:3px solid #2a72d9;outline-offset:2px;margin:12px 0";
    d.innerHTML = `<span class="bubble-tag tag-chef">CHEF MEALAN</span><div style="display:flex;gap:8px;align-items:flex-start"><p style="margin:4px 0;flex:1">${html}</p><span style="font-size:18px;line-height:1.2;color:var(--muted)">✕</span></div><div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px">${btns.map((b) => `<button class="pill">${b}</button>`).join("")}</div>`;
    (document.querySelector(".swipe-line") ?? document.querySelector(".rows")).after(d); d.scrollIntoView({ block: "center" }); return scrollY; }, { html, btns });
  const title = (p, t) => p.evaluate((t) => { const i = document.querySelector(".step-head input"); if (i) Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(i, t); }, t);
  const marks = (p, name) => p.evaluate((name) => document.querySelectorAll("main .recipe-tile").forEach((t) => { const k = t.querySelector(".tile-kind.meal"); if (!k) return; k.textContent = "No steps yet"; if (name && (t.querySelector(".tile-name")?.textContent ?? "") === name) t.style.cssText += ";outline:3px solid #2a72d9;outline-offset:2px"; }), name);
  const jobs = {
    // row 2: the Plate as the calculator
    a: async () => { let p = await open({}); await nav(p, "plate"); await plateTop(p); await shot(p, "n-2a", "full"); await p.context().close();
      p = await open({ mine: true }); await nav(p, "plate"); await plateTop(p); await core(p); await keep(p); await shot(p, "n-2b", "full");
      // row 3: a meal and a day, the row at the top
      await unmark(p); await plateTop(p, { plain: true }); await keep(p, { plain: true }); await mark(p.locator(".meal-line"), "outline:3px solid #f0a81c;outline-offset:4px;border-radius:8px"); await shot(p, "n-3a"); await unmark(p); await unkeep(p);
      await p.getByText("Choose a meal and a day").first().click(); await p.waitForTimeout(800);
      await mark(p.locator(".meal-sheet").getByText("Dinner", { exact: true }), "outline:3px solid #f0a81c;outline-offset:6px;border-radius:6px"); await shot(p, "n-3b"); await unmark(p);
      await p.locator(".meal-sheet").getByText("Dinner", { exact: true }).first().click(); await p.waitForTimeout(1200); await plateTop(p, { plain: true });
      await p.evaluate(() => { const hp = document.querySelector(".step-head p"); if (hp) hp.textContent = "A meal of your day. It is kept there."; const m = document.querySelector(".meal-line"); if (m) m.style.cssText += ";outline:3px solid #2a72d9;outline-offset:4px;border-radius:8px"; [...document.querySelectorAll(".pd-card *")].filter((e) => e.children.length === 0 && /your plan/.test(e.textContent)).forEach((e) => (e.style.display = "")); const f = document.querySelector(".fit-top"); if (f) { f.style.display = ""; f.style.cssText += ";outline:3px solid #2a72d9;outline-offset:2px"; } document.querySelectorAll("main p.small.center").forEach((e) => (e.style.display = "none")); });
      await keep(p, { plain: true }); await mark(p.locator('nav.bottom-nav [data-nav="plan"]'), TAPIN); await shot(p, "n-3c", "full"); await unmark(p); await unkeep(p);
      await nav(p, "plan"); await shot(p, "n-3d", "full");
      // row 5: shopping follows the plan, as it is
      await mark(p.getByRole("button", { name: /Make a shopping list/ }), TAP); await shot(p, "n-5a", "full"); await unmark(p);
      await p.getByRole("button", { name: /Make a shopping list/ }).first().click(); await p.waitForTimeout(1500); await shot(p, "n-5b", "full"); await p.context().close(); },
    // row 4: keep it as a recipe
    b: async () => { let p = await open({ mine: true }); await nav(p, "plate"); await plateTop(p, { plain: true }); await core(p); const y = await keep(p, { tap: true, see: true }); await shot(p, "n-4a", "end"); await p.context().close();
      p = await open({ cb: true }); await p.goto(h.U + "/my-recipes/m-cb"); await p.waitForTimeout(1300); await p.getByRole("button", { name: "Write my own", exact: true }).first().click(); await p.waitForTimeout(1600);
      await builder(p, { hint: "Kept in My recipes. Steps can come any time." }); await p.evaluate(() => { const h1 = document.querySelector(".topbar h1"); h1.style.cssText += ";outline:3px solid #2a72d9;outline-offset:4px;border-radius:6px"; const st = [...document.querySelectorAll("main .card, main section")].find((e) => /^Steps/.test(e.textContent.trim())); if (st) st.style.cssText += ";outline:3px solid #2a72d9;outline-offset:2px"; });
      await shot(p, "n-4b", "full"); await p.context().close(); p = await open({ cb: true }); await nav(p, "recipes"); await marks(p, "Chicken breast & Rice"); await shot(p, "n-4c"); await p.context().close(); },
    // row 6: nothing, and another plate
    c: async () => { let p = await open({ mine: true }); await nav(p, "plate"); await plateTop(p, { tap: true }); await core(p); await shot(p, "n-6a");
      await p.locator(".topbar .new-plate").click(); await p.waitForTimeout(900); await plateTop(p, { plain: true });
      await p.evaluate(() => { const left = document.querySelector(".plate-left"); left.querySelector("b").textContent = "The plate before"; left.querySelector("small").textContent = "Chicken breast, Rice · just now"; left.style.cssText += ";outline:3px solid #2a72d9;outline-offset:2px"; left.querySelector(".plate-left-open").style.cssText += ";outline:3px solid #f0a81c;outline-offset:-4px;border-radius:10px"; });
      await shot(p, "n-6b"); await unmark(p); await p.locator(".plate-left-open").click(); await p.waitForTimeout(1000); await plateTop(p, { plain: true }); await core(p); await shot(p, "n-6c"); await p.context().close(); },
    // row 7: a recipe for today, a bit different. The recipe's page names the job, not the tool
    d: async () => { let p = await open({}); await p.goto(h.U + "/my-recipes/m-le"); await p.waitForTimeout(1300);
      const put = p.getByRole("button", { name: "Put it on the Plate", exact: true }).first(); await put.evaluate((e) => e.scrollIntoView({ block: "center" })); const y0 = await p.evaluate(() => scrollY);
      await p.evaluate(() => { const s = document.querySelector(".rq-actions"); const [plan, put] = s.querySelectorAll("button"); plan.textContent = "Eat it or plan it"; plan.style.cssText += ";outline:3px solid #f0a81c;outline-offset:2px"; put.style.display = "none"; s.querySelector(".rq-under").textContent = "Pick the meal and the day. The Plate opens for your portion. The recipe stays as it is."; s.style.cssText += ";outline:3px solid #2a72d9;outline-offset:2px"; });
      await shot(p, "n-7a", y0); await p.context().close();
      p = await open({}); await p.goto(h.U + "/my-recipes/m-le"); await p.waitForTimeout(1300); await p.getByRole("button", { name: "Put it on the Plate", exact: true }).first().click(); await p.waitForTimeout(1500); await plateTop(p, { plain: true }); await p.locator(".meal-line .plan-line-pen").first().click(); await p.waitForTimeout(1000); await plateTop(p, { plain: true });
      const din = p.locator("main").getByText("Dinner", { exact: true }).first(); await mark(din, "outline:3px solid #f0a81c;outline-offset:6px;border-radius:6px"); await shot(p, "n-7b"); await unmark(p);
      await din.click(); await p.waitForTimeout(1200); await p.locator(".meal-line .plan-line-pen").first().click().catch(() => {}); await p.waitForTimeout(600); await plateTop(p, { plain: true });
      const HINT = "My portion of Lentil soup. Changes here are for this meal only.";
      await p.evaluate((HINT) => { const hp = document.querySelector(".step-head p"); if (hp) { hp.textContent = HINT; hp.style.cssText += ";outline:3px solid #2a72d9;outline-offset:3px;border-radius:4px"; } }, HINT);
      const r = p.locator(".rows .swipe").filter({ hasText: "Olive oil" }).first(); await mark(r, TAP); await shot(p, "n-7c", "full"); await unmark(p);
      await swipeOut(p, "Olive oil"); await plateTop(p, { plain: true }); await title(p, "Lentil soup"); await p.evaluate((HINT) => { const hp = document.querySelector(".step-head p"); if (hp) hp.textContent = HINT; }, HINT);
      const y2 = await note(p, "<b>Olive oil is out, for this meal.</b> Lentil soup in My recipes stays as it is.", ["Undo"]); await shot(p, "n-7d", y2); await p.context().close(); },
    // row 8: Edit recipe opens Recipe builder; a change goes in, and one note says what it touched
    e: async () => { let p = await open({}); await p.goto(h.U + "/my-recipes/m-le"); await p.waitForTimeout(1300);
      const ed = p.getByRole("button", { name: "Edit recipe", exact: true }).first(); await ed.evaluate((e) => e.scrollIntoView({ block: "center" })); const y0 = await p.evaluate(() => scrollY); await mark(ed, TAP); await shot(p, "n-8a", y0); await unmark(p);
      await ed.click(); await p.waitForTimeout(1600); await builder(p, { hint: "A change goes into Lentil soup. Undo brings it back." }); const r = p.locator(".rows .swipe").filter({ hasText: "Olive oil" }).first(); await mark(r, TAP); await shot(p, "n-8b", "full"); await unmark(p);
      await swipeOut(p, "Olive oil"); await builder(p, { hint: "A change goes into Lentil soup. Undo brings it back." }); await title(p, "Lentil soup");
      const y2 = await note(p, "<b>Olive oil is out of Lentil soup.</b> One portion is now 401 kcal; it was 446. Step 2 still names the oil.", ["Undo", "Keep both"]); await shot(p, "n-8c", y2); await p.context().close(); } };
  for (const [k, f] of Object.entries(jobs)) if (!ONLY.length || ONLY.includes(k)) { try { await f(); } catch (e) { console.log("ERR", k, e.message.slice(0, 300)); } }
  fs.writeFileSync(`${R}/sizes.json`, JSON.stringify(sizes)); await h.end(); })().catch((e) => { console.log("ERR", e.stack); process.exit(1); });
