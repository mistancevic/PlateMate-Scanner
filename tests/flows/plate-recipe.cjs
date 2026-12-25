// DT364 B (0.3.219, board Stories320; Coach Milan, Go 4 December 2026, 13:03 and 15:24; product model 1.9): the Plate builds
// recipes. A plate with steps is a recipe: the Steps card holds Makes [ ] portions, each portion's numbers and the steps, and
// the end is Save to My recipes and Prepare it ›; for a recipe of mine changed, Update my recipe or Save as a new one (R4).
// A plate with steps not saved is a Draft in My recipes. Edit recipe, Prep steps and a draft's card open the Plate.
// AC2 the photo, AC4 steps and portions, AC5 one portion, AC6 the draft, AC7 the doors, AC10 a plate with foods asks first,
// AC13 stored data (the app closed and opened after every write), AC14 Srpski and German at 360 px.
// SHOTS=<dir> keeps pictures.
// Changed by story DT379 (0.4.14, board Stories332; Coach Milan, Go 15 December 2026, 16:46): a door with foods on the Plate opens at once;
// the plate before is kept in My recipes as a Draft.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): the Plate has no steps; a recipe is built in Recipe builder, which keeps it by itself and Done leaves. The Plate stays as it was, so nothing new is a Draft; a Draft kept by 0.4.19 opens there and Done takes Draft off.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const PORT = "3637", U = `http://127.0.0.1:${PORT}`;
const SHOTS = process.env.SHOTS || "";
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8"));
const food = (re) => seed.foods.find((f) => re.test(f.name));
const eggs = food(/^Eggs/), oats = food(/^Oats/), skyr = food(/^Skyr/), base = food(/^Rice/);
// raw foods, weighed raw, so the plate is one you cook (the Steps card shows, as now)
const raw = (id, name, calories, protein, fats, carbs) => ({ ...structuredClone(base), id, name, brand: "typical values, check your pack", calories, protein, fats, carbs, fiber: 0, serving: undefined });
const chicken = raw("f-chicken-raw", "Chicken breast, raw", 120, 23, 2.6, 0), rice = raw("f-rice-raw", "Rice, white, dry", 360, 7, 0.6, 79), oil = raw("f-olive-oil", "Olive oil", 884, 0, 100, 0);
seed.foods.push(chicken, rice, oil);
const it = (id, f, g) => ({ id, food: f, grams: g, locked: false });
const bowl = [it("b1", chicken, 600), it("b2", rice, 300), it("b3", oil, 20)];
// a recipe of mine with steps, and a dish of My meals (eaten twice, with a photo)
const PHOTO = "data:image/jpeg;base64," + fs.readFileSync(path.resolve(__dirname, "plate.jpg")).toString("base64");
const omelette = { id: "m-omelette", title: "Oat omelette", items: [it("o1", eggs, 180), it("o2", oats, 40)], portion: 110, makes: { n: 2, unit: "portions" }, savedAt: "2026-11-20T08:00:00Z", steps: ["Whisk the eggs.", "Stir in the oats.", "Fry 4 minutes."] };
const skyrOats = { id: "d-skyr", title: "Skyr oats", items: [it("s1", skyr, 200), it("s2", oats, 50)], portion: 250, savedAt: "2026-12-01T07:00:00Z" };
const card = (k, at, extra = {}) => ({ id: `c${k}`, meal: structuredClone(skyrOats), status: "eaten", taste: "", notes: "", createdAt: at, ate: "all", slot: { date: at.slice(0, 10), slotId: "breakfast", name: "Breakfast" }, ...extra });
seed.meals = [omelette];
seed.feedback = [card(1, "2026-12-03T07:30:00+01:00", { photo: PHOTO }), card(2, "2026-12-02T07:30:00+01:00")];

(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = []; let ip = 0, shotN = 0;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${String(++shotN).padStart(2, "0")}-${name}.png`, fullPage: true }); };
  // the app on a phone; plate: the foods on the Plate at the start
  const open = async (url, { lang = "", width = 390, plate = [] } = {}) => {
    const s = structuredClone(seed); s.items = structuredClone(plate); s.title = "";
    const ctx = await b.newContext({ viewport: { width, height: 900 }, timezoneId: "Europe/Berlin" }); const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
    await p.clock.install({ time: new Date("2026-12-04T16:00:00+01:00") });
    await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.50.0.${++ip}` });
    await p.addInitScript(([s, lang]) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("seeded", "1"); localStorage.setItem("platemate-pilot-v1", s);
      if (lang) localStorage.setItem("chefmealan-lang", lang);
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, [JSON.stringify(s), lang]);
    await require("./adult.cjs")(p);
    await p.goto(U + url); await sleep(1600);
    const notNow = p.getByRole("button", { name: "Not now" }); if (await notNow.count()) { await notNow.first().click(); await sleep(400); }
    return { ctx, p };
  };
  const st = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  // AC13: close the app and open it again on the same phone
  const reopen = async (p, url) => { await p.goto(U + url); await sleep(1600); };
  const main = async (p) => (await p.locator("main").innerText()).replace(/\s+/g, " ");
  const stepsCard = (p) => p.locator(".rb-steps"), RB = require("./rb.cjs");
  const plateOf = (s) => (s.rb ? s.rb.plate.items : s.items) ?? []; // my plate, which waits while Recipe builder is open
  const setMakes = async (p, n) => { const pen = p.locator(".rb-makes-pen"); if (await pen.count()) { await pen.click(); await sleep(300); } await p.locator(".rb-makes input").fill(String(n)); await p.locator(".rb-makes input").press("Enter"); await sleep(700); };
  const tab = async (p, name) => { if (name === "Plate") return require("./chef.cjs").toPlate(p, 900); /* changed by DT370 */ await p.locator("nav button").filter({ hasText: name }).click(); await sleep(900); };
  try {
    // ---- AC4: a plate with foods becomes a recipe with steps ----
    let { ctx, p } = await open("/plate", { plate: bowl });
    ok(await p.locator(".plate-steps, .ps-makes, .rb-steps").count() === 0 && await p.locator(".recipe-row .recipe-row-go").count() === 1, "AC4, changed by DT385: the Plate has no steps and no Makes; its last row makes a recipe");
    ok(await p.locator(".plate-own-photo .photo-add-row, .plate-photo-add").count() === 1, "AC2: the Plate has one row Add a photo under its name");
    await RB.make(p); const LINES = ["Brown the onion in the oil.", "Add the chicken in pieces, 6 minutes.", "Add the rice and twice its water, 15 minutes covered."];
    ok(await RB.isOpen(p) && await p.locator(".rb-makes").count() === 1 && await p.locator(".rb-prepare").count() === 0, "AC4: Recipe builder holds Makes and the steps; Prepare it waits for a step");
    await RB.write(p, LINES);
    ok(await stepsCard(p).locator(".st-field").count() === 3 && /Makes/.test(await p.locator(".rb-makes").innerText()), "AC4: Makes and the three steps, in the steps editor");
    ok(await p.locator(".rb-prepare").count() === 1 && /Prepare it ›/.test(await p.locator(".rb-prepare").innerText()) && await p.locator(".rb-done").count() === 1 && await p.locator(".rb-save, .plate-end-live, .plate-end").count() === 0, "AC4: Prepare it › under the steps and Done; no Save, and no end of a plate");
    // ---- AC5: Makes 4, each portion ----
    await setMakes(p, 4);
    let s = await st(p);
    const kcal = Math.round((600 * chicken.calories + 300 * rice.calories + 20 * 884) / 100), prot = Math.round((600 * chicken.protein + 300 * rice.protein) / 100);
    const each = (await p.locator(".ps-each").innerText()).trim();
    ok(each === `Each serving: ${Math.round(kcal / 4).toLocaleString("en-GB")} kcal · ${Math.round(prot / 4)} g protein`, `AC5: Each portion: its energy and protein: ${each}`);
    ok(new RegExp(kcal.toLocaleString("en-GB")).test(await main(p)), "AC5: the PD card shows the whole recipe: " + kcal);
    const txt = await main(p);
    ok(!/is an ingredient, not a food/.test(txt) && !/is over a portion of/.test(txt) && await p.locator(".gate-big").count() === 0, "AC5: no ingredient warning for the oil and no portion limit");
    const kept = () => s.meals.find((m) => m.id !== "m-omelette");
    ok(s.meals.length === 2 && JSON.stringify(kept().steps) === JSON.stringify(LINES) && kept().makes?.n === 4 && kept().items.length === 3 && !kept().draft, "AC13: the foods, the steps and Makes are the recipe's, saved in the moment, and it is no Draft");
    const firstId = kept().id;
    await shot(p, "steps");
    await reopen(p, "/my-recipes"); s = await st(p);
    ok(await p.locator(".recipe-tile-draft").count() === 0 && await p.locator(".tile-name").filter({ hasText: /^Chicken/ }).count() === 1 && JSON.stringify(kept().steps) === JSON.stringify(LINES) && kept().makes?.n === 4, "AC13: opened again without Done, the recipe is in My recipes once, whole");
    ok(plateOf(s).map((i) => i.grams).join() === "600,300,20", "AC6, changed by DT385: the plate it was made from is there as it was");
    // a new plate does not remove it
    await tab(p, "Plate"); await p.getByRole("button", { name: /Empty plate/ }).first().click(); await sleep(300); await p.getByRole("button", { name: /Sure\? Empty it|Tap again to empty/ }).first().click(); await sleep(900);
    s = await st(p);
    ok(plateOf(s).length === 0 && s.meals.length === 2 && kept().steps.length === 3 && s.meals.every((m) => !m.draft), "AC6: a new plate does not remove the recipe");
    await ctx.close();

    // ---- AC6: a Draft kept by an earlier version ----
    const DRAFT = { id: "m-draft", title: "Chicken pot", items: bowl.map((i) => structuredClone(i)), portion: 230, makes: { n: 4, unit: "portions" }, savedAt: "2026-12-03T08:00:00Z", steps: LINES, draft: true };
    seed.meals = [omelette, DRAFT];
    ({ ctx, p } = await open("/my-recipes"));
    let tile = p.locator(".recipe-tile-draft");
    ok(await tile.count() === 1 && (await tile.locator(".tile-draft-tag").innerText()).trim() === "Draft", "AC6: the draft's card is in My recipes, Draft on its picture");
    const tag = await tile.locator(".tile-draft-tag").boundingBox(), tb = await tile.boundingBox();
    ok(tag && tb && tb.x + tb.width - (tag.x + tag.width) <= 16 && tag.y - tb.y <= 16, "AC6: Draft stands in the top right corner of the picture");
    ok(/3 foods, 3 steps · Finish it in Recipe builder/.test(await tile.innerText()), "AC6: its line: " + (await tile.innerText()).replace(/\s+/g, " "));
    await shot(p, "draft-card");
    await tile.click(); await sleep(1200);
    ok(/\/recipe-builder/.test(p.url()) && await RB.isOpen(p) && (await st(p)).items.length === 3, "AC6: a tap on the card opens the draft in Recipe builder");
    ok(await stepsCard(p).locator(".st-field").count() === 3 && /Makes 4 /.test((await p.locator(".rb-makes").innerText()).replace(/\s+/g, " ")), "AC6: with its steps and Makes 4");
    await reopen(p, "/my-recipes"); s = await st(p);
    ok(s.meals.find((m) => m.id === "m-draft")?.draft === true && await p.locator(".recipe-tile-draft").count() === 1, "AC6, AC13: left without Done, it is still a Draft, whole");
    await p.locator(".recipe-tile-draft").click(); await sleep(1200); await RB.done(p); s = await st(p);
    const saved = s.meals.find((m) => m.id === "m-draft");
    ok(saved && !saved.draft && saved.makes?.n === 4 && JSON.stringify(saved.steps) === JSON.stringify(LINES) && s.meals.length === 2, "AC6: Done takes Draft off; the recipe makes 4 and has its steps");
    await reopen(p, "/my-recipes");
    ok(await p.locator(".recipe-tile-draft").count() === 0 && await p.locator(".tile-name").filter({ hasText: /^Chicken pot/ }).count() === 1, "AC13: opened again, the recipe is in My recipes once, no longer a draft");
    await ctx.close(); seed.meals = [omelette];

    // ---- R4: a recipe of mine changed: a step or an amount is an edit in place. Changed by DT397 (0.4.25, board Stories349, Coach Milan's Go, 25 December 2026, 09:27; product model 3.12, R4): a food added is a correction too, and stays in it ----
    ({ ctx, p } = await open("/my-recipes/m-omelette"));
    await RB.edit(p);
    await stepsCard(p).locator(".st-add").last().click(); await sleep(300); await p.keyboard.type("Serve warm."); await p.locator(".step-head").first().click(); await sleep(800);
    await reopen(p, "/my-recipes"); s = await st(p);
    ok(s.meals.length === 1 && s.meals[0].steps.length === 4 && s.meals[0].steps[3] === "Serve warm.", "R4, AC13: a step added is in the recipe, no second one, also after the app is opened again");
    await reopen(p, "/my-recipes/m-omelette"); await RB.edit(p); await setMakes(p, 3); s = await st(p);
    ok(s.meals.length === 1 && s.meals[0].makes.n === 3, "R4: Makes changes in the recipe");
    if (!(await p.locator(".row-food").filter({ hasText: "Skyr" }).count())) { await p.getByRole("button", { name: /Add foods/ }).first().click(); await sleep(600); }
    if (!(await p.locator(".row-food").filter({ hasText: "Skyr" }).count())) { await p.locator("input.plate-search").first().fill("skyr"); await sleep(900); }
    await p.locator(".row-food").filter({ hasText: "Skyr" }).first().getByRole("button", { name: /Add/ }).click(); await sleep(900); await RB.done(p); s = await st(p);
    const old = s.meals.find((m) => m.id === "m-omelette");
    ok(s.meals.length === 1 && old.items.length === 3 && old.steps.length === 4 && old.makes.n === 3, "R4: a food added stays in the recipe I opened, with its steps and its count");
    ok(old.before?.was.items.map((i) => i.grams).join() === "180,40" && old.before.was.steps.length === 3, "R4: its foods, amounts and steps from before today stay stored with it");
    await reopen(p, "/my-recipes"); s = await st(p);
    ok(s.meals.length === 1 && s.meals.every((m) => !m.draft), "AC13: opened again: one recipe, no draft");
    await shot(p, "r4");
    await ctx.close();

    // ---- AC7 and AC2: Prep steps on a dish of My meals ----
    ({ ctx, p } = await open("/my-recipes?list=meals"));
    await p.locator(".dish-tile").filter({ hasText: "Skyr oats" }).first().click(); await sleep(900);
    await p.locator(".dish-prep-steps").click(); await sleep(1200);
    s = await st(p);
    ok(/\/recipe-builder/.test(p.url()) && await RB.isOpen(p) && s.items.length === 2 && !!(s.platePhoto || s.meals.find((m) => m.title === "Skyr oats")), "AC7: Prep steps opens Recipe builder with the dish's foods and its photo");
    const img = p.locator(".plate-own-photo img, .photo-shown img").first(), ph = await img.boundingBox();
    ok(ph && Math.abs(ph.width / ph.height - 4 / 3) < 0.02, "AC2: the dish's photo shows, 4:3: " + (ph && Math.round(ph.width) + "x" + Math.round(ph.height)));
    ok(await stepsCard(p).locator(".st-field").count() === 1 && await p.locator(".rb-makes").count() === 1 && await p.locator(".rb-prepare").count() === 0, "AC7: Makes, and the first step to write; Prepare it waits for a step: " + [await stepsCard(p).locator(".st-field").count(), await p.locator(".rb-makes").count(), await p.locator(".rb-prepare").count()]);
    await shot(p, "prep-steps");
    await RB.write(p, ["Stir the oats into the skyr."]); await setMakes(p, 1);
    s = await st(p); const fromDish = s.meals.find((m) => m.title === "Skyr oats");
    ok(fromDish && !fromDish.draft && fromDish.fromMeal?.key && fromDish.steps.length === 1 && (fromDish.photoSigs ?? []).some(Boolean), "AC2, AC6: the dish with a step is a recipe of mine, with the dish's photo");
    await RB.done(p);
    await reopen(p, "/my-recipes?list=meals");
    ok(/Has a recipe|Recipe/.test(await p.locator(".dish-tile").filter({ hasText: "Skyr oats" }).first().innerText()), "AC13: opened again, the dish leads to its recipe");
    // added by DT363 (0.4.0): in the one list (All) the dish saved as a recipe shows once, as the recipe
    await reopen(p, "/my-recipes");
    ok(await p.locator(".dish-tile").filter({ hasText: "Skyr oats" }).count() === 0 && await p.locator(".recipe-tile:not(.dish-tile)").filter({ hasText: "Skyr oats" }).count() === 1, "DT363 AC1: in All the dish shows once, as its recipe");
    await ctx.close();

    // ---- AC10: a door with foods on the Plate asks first; the plate before is kept ----
    seed.meals = [omelette, { ...structuredClone(omelette), id: "m-draft", title: "Oat pancake", draft: true }];
    ({ ctx, p } = await open("/my-recipes", { plate: [it("x1", skyr, 150), it("x2", oats, 60)] }));
    seed.meals = [omelette];
    await p.locator(".recipe-tile-draft").click(); await sleep(1000);
    await sleep(200);
    ok(await p.locator(".plate-ask").count() === 0 && await p.locator(".plate-note").count() === 0 && await RB.isOpen(p), "AC10, changed by DT385: no question and no message: Recipe builder opens over a plate that waits");
    s = await st(p);
    ok(s.builder?.recipeId === "m-draft" && s.meals.length === 2 && !s.oldPlate && plateOf(s).map((i) => i.grams).join() === "150,60", "AC10: the draft is in Recipe builder; my plate waits, and nothing new is in My recipes");
    await tab(p, "Plate"); s = await st(p); ok(s.items.map((i) => i.grams).join() === "150,60" && /Skyr/.test(await main(p)), "AC10: the Plate shows my plate as it was");
    await ctx.close();

    // ---- AC14: Srpski and German at 360 px ----
    seed.meals = [omelette, DRAFT];
    for (const lang of ["sr-Latn", "de"]) {
      ({ ctx, p } = await open("/my-recipes", { lang, width: 360, plate: bowl }));
      const t = await p.locator(".recipe-tile-draft").evaluate((e) => { const a = e.querySelector(".tile-draft-tag").getBoundingClientRect(), l = e.querySelector(".tile-draft-line"); return { inside: a.right <= e.getBoundingClientRect().right, line: l.scrollWidth <= l.clientWidth + 1, text: l.innerText }; });
      ok(t.inside && t.line, `AC14: ${lang} at 360 px: the draft's card fits: ${t.text}`);
      await p.locator(".recipe-tile-draft").click(); await sleep(1300);
      const fit = await p.evaluate(() => [".rb-makes", ".ps-each", ".rb-done", ".rb-prepare", ".plate-photo-add"].map((sel) => { const e = document.querySelector(sel); if (!e) return `${sel}: missing`;
        const r = e.getBoundingClientRect(); return r.right <= innerWidth && r.left >= 0 && e.scrollWidth <= e.clientWidth + 1 ? "" : `${sel}: cut (${e.innerText.trim()})`; }).filter(Boolean));
      ok(fit.length === 0, `AC14: ${lang} at 360 px: Makes, Each portion, Done, Prepare it and Add a photo fit: ` + fit.join(" | "));
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `AC14: ${lang} at 360 px: nothing scrolls sideways`);
      await ctx.close();
    }
    ok(errs.length === 0, "no page errors: " + errs.join(" | "));
  } catch (e) { ok(false, "the walkthrough ran to the end: " + e.message); }
  await b.close(); server.kill(); process.exit(fail ? 1 : 0);
})();
