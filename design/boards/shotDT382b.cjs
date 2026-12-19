// DT382, redrawn 18 December 2026, 09:18 (Coach Milan: Draw): the simple version. A name keeps a plate in My recipes; a plate with
// no name that I leave is let go, and one row brings it back; Recipes stays as it is; the mark No steps yet in place of Meal.
// Ways A (chips) and B (Earlier plates) are replaced at his word. Pictures from the app as built on branch dt382; the parts not
// built yet are set in with the app's own.
// Run: CHROME=/usr/bin/google-chrome node design/boards/shotDT382b.cjs (needs dist/server.cjs of branch dt382)
const fs = require("node:fs"), path = require("node:path"); const ROOT = path.resolve(__dirname, "../.."); process.chdir(ROOT);
const start = require(path.join(ROOT, "tests/flows/plate157.cjs"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/dt382"; fs.mkdirSync(R, { recursive: true }); const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const NEW = "outline:3px solid #2a72d9;outline-offset:2px", TAP = "outline:3px solid #f0a81c;outline-offset:2px", TAPIN = "outline:3px solid #f0a81c;outline-offset:-3px";
const seed = (x = {}) => (sd) => { const F = (n) => sd.foods.find((f) => f.name.startsWith(n)), mk = (id, name, calories, protein, fats, carbs, fiber, icon) => ({ ...F("Greek"), id, name, brand: "", calories, protein, fats, carbs, fiber, icon, photo: undefined });
  const oil = mk("f-oil", "Olive oil", 884, 0, 100, 0, 0, "🫒"), len = mk("f-len", "Lentils, dry", 350, 25, 1.5, 52, 15, "🫘"), car = mk("f-car", "Carrots", 41, 0.9, 0.2, 9.6, 2.8, "🥕"), tom = mk("f-tom", "Tomatoes", 18, 0.9, 0.2, 3.9, 1.2, "🍅");
  sd.foods = [...sd.foods, oil, len, car, tom]; const it = (id, l) => l.map(([f, g], i) => ({ id: id + i, food: f, grams: g, locked: false }));
  sd.meals = [{ id: "m-le", title: "Lentil soup", items: it("l", [[len, 300], [car, 200], [tom, 400], [oil, 15]]), portion: 305, makes: { n: 3, unit: "portions" }, steps: ["Rinse the lentils. Cut the carrots.", "Warm the oil, add the carrots, 5 minutes.", "Add the lentils, the tomatoes and 1 litre of water. Simmer 25 minutes.", "Salt, pepper, serve."], savedAt: "2026-11-10T10:00:00Z", photos: ["data:image/jpeg;base64," + fs.readFileSync(path.join(ROOT, "tests/flows/pot.jpg")).toString("base64")], cover: 0 },
    { id: "m-sk", title: "Skyr with oats", items: it("s", [[F("Skyr"), 250], [F("Oats"), 50]]), portion: 300, savedAt: "2026-11-08T10:00:00Z" }];
  if (x.mine) { sd.items = it("p", [[F("Chicken breast"), 150], [F("Rice"), 180]]); sd.title = ""; sd.plateAt = "2026-11-15T16:50:00.000Z"; } };
(async () => { const h = await start("3705"), sizes = fs.existsSync(`${R}/sizes.json`) ? JSON.parse(fs.readFileSync(`${R}/sizes.json`)) : {};
  const open = async (x) => { const p = await h.open({ foods: [], seed: seed(x) }); p.setDefaultTimeout(8000); await p.setViewportSize({ width: 390, height: 844 }); await p.addStyleTag({ content: ".toast{display:none!important}*{user-select:none!important}" }); await p.waitForTimeout(900); return p; };
  const nav = async (p, n) => { await p.locator(`nav.bottom-nav [data-nav="${n}"]`).click(); await p.waitForTimeout(900); };
  const mark = (loc, css) => loc.first().evaluate((e, css) => (e.style.cssText += ";" + css), css), unmark = (p) => p.evaluate(() => document.querySelectorAll("[style*=outline]").forEach((e) => { if (!e.classList.contains("x-new")) e.style.outline = ""; }));
  const shot = async (p, name, y) => { let H = 844; if (y && typeof y === "object") { H = y.h; y = 0; }
    await p.setViewportSize({ width: 390, height: H }); await p.waitForTimeout(300); await p.evaluate((y) => scrollTo(0, typeof y === "number" ? y : 0), y); await p.waitForTimeout(250);
    const c = await p.context().newCDPSession(p); await c.send("Emulation.setDeviceMetricsOverride", { width: 390, height: H, deviceScaleFactor: 2, mobile: false }); await p.waitForTimeout(250); const r = await c.send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(`${R}/${name}.png`, Buffer.from(r.data, "base64"));
    await c.send("Emulation.clearDeviceMetricsOverride"); await c.detach(); await p.setViewportSize({ width: 390, height: 844 }); sizes[name] = [390, H]; console.log(name, H); };
  const hint = (p, text) => p.evaluate((text) => { const e = document.querySelector(".step-head p"); e.textContent = text; e.style.cssText += ";outline:3px solid #2a72d9;outline-offset:3px;border-radius:4px"; }, text);
  const KEEP = "Name it to keep it in My recipes.", KEPT = "Kept in My recipes. Steps can come any time.", GONE = "Just now · no name, not kept";
  // the mark on a tile with no steps: No steps yet, in place of Meal (a proposed label)
  const marks = (p, name) => p.evaluate((name) => document.querySelectorAll("main .recipe-tile").forEach((t) => { const k = t.querySelector(".tile-kind.meal"); if (!k) return; k.textContent = "No steps yet"; if (name && (t.querySelector(".tile-name")?.textContent ?? "") === name) k.style.cssText += ";outline:3px solid #2a72d9;outline-offset:2px"; }), name);
  const hideTile = (p, re) => p.evaluate((src) => { const re = new RegExp(src); document.querySelectorAll("main .recipe-tile").forEach((t) => { if (re.test(t.querySelector(".tile-name")?.textContent ?? "")) t.style.display = "none"; }); }, re.source);
  const tabTap = (p) => mark(p.locator('nav.bottom-nav [data-nav="recipes"]'), TAPIN);
  const jobs = {
    e: async () => { let p = await open({ mine: true }); await nav(p, "plate"); await hint(p, KEEP); await mark(p.locator(".topbar .new-plate"), TAP); await shot(p, "n-3a"); await unmark(p);
      await p.locator(".topbar .new-plate").click(); await p.waitForTimeout(900);
      await p.evaluate((GONE) => { const left = document.querySelector(".plate-left"); left.querySelector("small").textContent = GONE; left.style.cssText += ";outline:3px solid #2a72d9;outline-offset:2px"; left.querySelector(".plate-left-open").style.cssText += ";outline:3px solid #f0a81c;outline-offset:-4px;border-radius:10px"; }, GONE);
      await shot(p, "n-3b"); await unmark(p); await p.locator(".plate-left-open").click(); await p.waitForTimeout(1000); await hint(p, KEEP); await shot(p, "n-3c"); await p.context().close(); },
    f: async () => { let p = await open({ mine: true }); await nav(p, "plate"); await hint(p, KEEP); await mark(p.locator(".step-head input").first(), TAP); await shot(p, "n-6a"); await unmark(p);
      await p.locator(".step-head input").first().fill("Chicken bowl"); await p.locator(".step-head input").first().blur(); await p.waitForTimeout(900);
      await hint(p, KEPT); await tabTap(p); await shot(p, "n-6b"); await unmark(p); await nav(p, "recipes");
      await marks(p, "Chicken bowl"); await shot(p, "n-6c"); await p.context().close(); },
    g: async () => { let p = await open({}); await p.goto(h.U + "/my-recipes/m-le"); await p.waitForTimeout(1300); await p.addStyleTag({ content: ".toast{display:none!important}" });
      const put = p.getByRole("button", { name: "Put it on the Plate", exact: true }).first(); await put.evaluate((e) => e.scrollIntoView({ block: "center" })); const y0 = await p.evaluate(() => scrollY); await mark(put, TAP); await shot(p, "n-7a", y0); await unmark(p);
      await put.click(); await p.waitForTimeout(1500); await p.addStyleTag({ content: ".toast{display:none!important}.prepare-it:not(.in-flow):not(.rb-prepare){position:static!important}" });
      const first = p.locator(".rows input").first(); const v = await first.inputValue(); await first.evaluate((e) => e.scrollIntoView({ block: "center" })); const y1 = await p.evaluate(() => scrollY); await mark(first, TAP); await shot(p, "n-7b", y1); await unmark(p); console.log("amount was", v);
      const fe = await first.elementHandle(); await fe.fill(String(Number(v) + 20)); await fe.press("Tab"); await p.waitForTimeout(1200);
      // not built yet: the name stays Lentil soup and no copy is made
      await p.evaluate(() => { const i = document.querySelector(".step-head input"); if (i) { const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set; set.call(i, "Lentil soup"); i.style.cssText += ";outline:3px solid #2a72d9;outline-offset:2px"; } });
      await tabTap(p); await shot(p, "n-7c"); await unmark(p); await nav(p, "recipes"); await hideTile(p, /, 2$/); await marks(p); await shot(p, "n-7d"); await p.context().close(); },
    h: async () => { let p = await open({}); await p.goto(h.U + "/my-recipes/m-le"); await p.waitForTimeout(1300); await p.getByRole("button", { name: "Edit recipe", exact: true }).first().click(); await p.waitForTimeout(1600);
      const i = await p.locator('.rows input[value="300"]').first().elementHandle(); await i.fill("280"); await i.press("Tab"); await p.waitForTimeout(1000); await p.locator(".edit-line .pill").filter({ hasText: "Keep both" }).click(); await p.waitForTimeout(1000);
      await p.addStyleTag({ content: ".toast{display:none!important}" }); await nav(p, "recipes"); await marks(p); await mark(p.locator("main .recipe-tile").filter({ hasText: "Lentil soup, 2" }), NEW); await shot(p, "n-4d"); await p.context().close(); },
    // another door: a recipe comes to the Plate while a plate with no name is on it. As built, and as 0.4.16 does: my plate is kept.
    i: async () => { let p = await open({ mine: true }); await p.goto(h.U + "/my-recipes/m-le"); await p.waitForTimeout(1300); await p.addStyleTag({ content: ".toast{display:none!important}" });
      const put = p.getByRole("button", { name: "Put it on the Plate", exact: true }).first(); await put.evaluate((e) => e.scrollIntoView({ block: "center" })); const y0 = await p.evaluate(() => scrollY); await mark(put, TAP); await shot(p, "n-8a", y0); await unmark(p);
      await put.click(); await p.waitForTimeout(1500); await p.addStyleTag({ content: ".toast{display:none!important}.prepare-it:not(.in-flow):not(.rb-prepare){position:static!important}" });
      await tabTap(p); await shot(p, "n-8b"); await unmark(p); await nav(p, "recipes"); await marks(p, "Chicken breast & Rice"); await shot(p, "n-8c"); await p.context().close(); } };
  for (const [k, f] of Object.entries(jobs)) if (!ONLY.length || ONLY.includes(k)) { try { await f(); } catch (e) { console.log("ERR", k, e.message.slice(0, 300)); } }
  fs.writeFileSync(`${R}/sizes.json`, JSON.stringify(sizes)); await h.end(); })().catch((e) => { console.log("ERR", e.stack); process.exit(1); });
