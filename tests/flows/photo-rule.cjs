// DT365 (0.3.217, board Stories321; design rule D15 in docs/rules/design.md; Coach Milan, Go 4 December 2026, 13:03).
// AC1 the place, AC2 a photo, AC3 no photo, AC4 cards, AC5 one component, AC6 stored data, AC7 three languages.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): a recipe's page with no photo has the Add a photo row of the Plate, which opens Recipe builder (AC17).
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8")); seed.items = [];
const PORT = "3635", U = `http://127.0.0.1:${PORT}`;
const PHOTO = "data:image/jpeg;base64," + fs.readFileSync(path.resolve(__dirname, "plate.jpg")).toString("base64");
const f0 = seed.foods[0], f1 = seed.foods[1] ?? seed.foods[0], f2 = seed.foods[2] ?? seed.foods[0];
const it = (id, f, g) => ({ id, food: f, grams: g, locked: false });
const oats = { id: "x-oats", title: "Skyr oats", items: [it("o1", f0, 60), it("o2", f1, 200)], portion: 260, savedAt: "2026-11-01T07:00:00Z" };
const burek = { id: "m-burek", title: "Lazy Burek", items: [it("k1", f0, 250), it("k2", f2, 375)], makes: { n: 4, unit: "portions" }, portion: 156, savedAt: "2026-11-23T16:00:00Z", steps: ["Mix.", "Roll.", "Bake."] };
const pie = { id: "m-pie", title: "Photo Pie", items: [it("p1", f1, 200), it("p2", f2, 100)], makes: { n: 2, unit: "portions" }, portion: 150, savedAt: "2026-11-25T16:00:00Z", steps: ["Bake."], photo: PHOTO };
const day = (n, h) => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(h, 40, 0, 0); return d.toISOString(); };
let k = 0;
const card = (m, at, extra = {}) => ({ id: `c${++k}`, meal: JSON.parse(JSON.stringify(m)), status: "eaten", taste: "DaaM good", notes: "", createdAt: at, ate: "all", slot: { date: at.slice(0, 10), slotId: "lunch", name: "Lunch" }, ...extra });
seed.meals = [burek, pie];
seed.feedback = [card(oats, day(0, 7), { photo: PHOTO }), card(oats, day(1, 7)), card(burek, day(2, 12), { recipeId: "m-burek" })].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = []; let ip = 0;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const kept = JSON.stringify(seed);
  const open = async (url, { lang = "", width = 390 } = {}) => {
    const ctx = await b.newContext({ viewport: { width, height: 900 } }); const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
    await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.48.0.${++ip}` });
    await p.addInitScript(([s, lang]) => { if (sessionStorage.getItem("seeded")) return; sessionStorage.setItem("seeded", "1"); localStorage.setItem("platemate-pilot-v1", s);
      if (lang) localStorage.setItem("chefmealan-lang", lang);
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, [kept, lang]);
    await require("./adult.cjs")(p);
    await p.goto(U + url); await sleep(1600); return { ctx, p };
  };
  const stored = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  const box = (p, sel) => p.locator(sel).first().evaluate((e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); const m = e.closest("main").getBoundingClientRect();
    return { w: r.width, h: r.height, radius: cs.borderTopLeftRadius, fit: cs.objectFit, mainW: m.width, inShown: Boolean(e.closest(".photo-shown")) }; });
  const openRecipe = async (p, name) => { await p.locator(".tile-name").filter({ hasText: name }).first().click(); await sleep(1000); };
  try {
    for (const width of [390, 360]) {
      // ---- AC3, AC1: a recipe with no photo: one row, 48 high, dashed, corners 14, centred; no tall block, no Add tile ----
      let { ctx, p } = await open("/my-recipes", { width }); await openRecipe(p, "Lazy Burek");
      const row = p.locator(".photo-add-row").first();
      const r = await row.evaluate((e) => { const b = e.getBoundingClientRect(), cs = getComputedStyle(e), t = e.querySelector("span").getBoundingClientRect(); const head = e.closest("main").querySelector("h1, h2, .rp-title, .rq-title");
        return { h: b.height, radius: cs.borderTopLeftRadius, dash: cs.borderTopStyle, centre: Math.abs((t.left + t.right) / 2 - ((b.left + b.right) / 2 + 13)), w: b.width, words: e.innerText.trim(), inside: t.left - b.left >= 12 && b.right - t.right >= 12 }; });
      ok(Math.round(r.h) === 48 && r.radius === "14px" && r.dash === "dashed" && r.words === "Add a photo", `${width}: DT365 AC3: no photo, one row 48 high, dashed, corners 14 (${Math.round(r.h)}, ${r.radius}, ${r.dash})`);
      ok(r.centre < 16 && r.inside, `${width}: DT365 AC3: the camera and words centred, 12 or more from the edges (${Math.round(r.centre)})`);
      ok(!(await p.locator(".rq-thumbs").isVisible()) && await p.locator(".rq .photo-add-row").count() === 1 && !/A photo makes the recipe easy to find/.test(await p.locator("main").innerText()), `${width}: DT365 AC3: no tall block, no Add tile, one place to add a photo`);
      await ctx.close();
      // ---- AC2, AC1: a recipe with a photo: full width, 4:3, filled, corners 20 ----
      ({ ctx, p } = await open("/my-recipes", { width })); await openRecipe(p, "Photo Pie");
      let im = await box(p, ".rq-hero img");
      ok(Math.abs(im.h / im.w - 0.75) < 0.01 && im.radius === "20px" && im.fit === "cover" && im.inShown && im.w >= im.mainW - 48, `${width}: DT365 AC2: a recipe's photo full width, 4:3, filled, corners 20 (${Math.round(im.w)} × ${Math.round(im.h)}, ${im.radius})`);
      await ctx.close();
      // ---- AC2 on a dish's page ----
      // changed by DT401 (0.4.28, AC6): a meal I ate opens on the Plate, with its photo there
      ({ ctx, p } = await open("/my-recipes?list=meals", { width })); await p.locator(".dish-tile").filter({ hasText: "Skyr oats" }).first().click(); await sleep(1100);
      im = await box(p, ".plate-photo-shown img");
      ok(Math.abs(im.h / im.w - 0.75) < 0.01 && im.radius === "20px" && im.fit === "cover" && im.inShown, `${width}: DT365 AC2: a dish's photo 4:3, filled, corners 20, not a square (${Math.round(im.w)} × ${Math.round(im.h)})`);
      // ---- AC4: cards 150 high, a photo or none ----
      await p.goto(U + "/my-recipes?list=meals"); await sleep(1200);
      const mh = await p.locator(".dish-tile img, .dish-tile .recipe-tile-blank").evaluateAll((es) => es.map((e) => Math.round(e.getBoundingClientRect().height)));
      ok(mh.length >= 2 && mh.every((h) => h === 150), `${width}: DT365 AC4: My meals, every card's picture 150 high (${mh.join(", ")})`);
      await ctx.close();
      ({ ctx, p } = await open("/my-recipes", { width }));
      const rh = await p.locator(".recipe-tile-blank, .recipe-tile-photo img, .recipe-tile > img").evaluateAll((es) => es.map((e) => Math.round(e.getBoundingClientRect().height)));
      ok(rh.length >= 2 && rh.every((h) => h === 150), `${width}: DT365 AC4: My recipes, every card's picture 150 high, a photo or none (${rh.join(", ")})`);
      // ---- AC6: nothing stored changes ----
      const st = await stored(p);
      ok(st.meals.find((m) => m.id === "m-pie") && (st.meals.find((m) => m.id === "m-pie").photo || st.meals.find((m) => m.id === "m-pie").photoSigs?.length) && st.feedback.length === seed.feedback.length, `${width}: DT365 AC6: every recipe, meal and photo is there`);
      await ctx.close();
    }
    // ---- AC7: Srpski and German at 360 px ----
    for (const lang of ["sr-Latn", "de"]) {
      const { ctx, p } = await open("/my-recipes", { lang, width: 360 }); await p.locator(".recipe-tile").filter({ hasText: "Lazy Burek" }).first().click(); await sleep(1000);
      const f = await p.locator(".photo-add-row").first().evaluate((e) => { const b = e.getBoundingClientRect(), t = e.querySelector("span").getBoundingClientRect(); return { words: e.innerText.trim(), inside: t.left - b.left >= 12 && b.right - t.right >= 12, one: t.height < 30 }; });
      ok(f.inside && f.one, `DT365 AC7: ${lang} at 360 px: ${f.words} fits on one line inside the row`);
      await ctx.close();
    }
  } catch (e) { ok(false, "walkthrough crashed: " + e.message.slice(0, 300)); }
  ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join(" | ").slice(0, 300) : ""));
  await b.close(); server.kill();
  console.log(fail ? `${fail} FAILED` : "all passed"); process.exit(fail ? 1 : 0);
})();
