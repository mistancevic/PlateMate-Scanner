// DT346, release 2 (0.3.211, board Stories313; product model docs/product-model.md, version 1.3, part 5; Coach Milan, Go 30
// November 2026, 17:59). AC4: My meals fills by itself, one line per dish, the most eaten first, only meals eaten. AC5: Prep
// steps opens Recipe builder with the dish's foods; Save to My recipes makes one recipe, Cancel makes nothing. AC6: the dish
// stays, says Has a recipe and opens it; the recipe's line of origin opens the dish. AC7 and AC11: a meal in its day points at
// its recipe, or at the meal I saved. AC9: every recipe, meal and photo of the account is there after each write, with the
// app closed and opened. The three lists stay on one line at 360 px in Srpski and German.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8")); seed.items = [];
const PORT = "3419", U = `http://127.0.0.1:${PORT}`;
const PHOTO = "data:image/jpeg;base64," + fs.readFileSync(path.resolve(__dirname, "plate.jpg")).toString("base64");
const f0 = seed.foods[0], f1 = seed.foods[1] ?? seed.foods[0], f2 = seed.foods[2] ?? seed.foods[0];
const it = (id, f, g) => ({ id, food: f, grams: g, locked: false });
const oats = { id: "x-oats", title: "Skyr oats", items: [it("o1", f0, 60), it("o2", f1, 200)], portion: 260, savedAt: "2026-11-01T07:00:00Z" };
const bowl = { id: "m-bowl", title: "Chicken rice bowl", items: [it("b1", f1, 180), it("b2", f2, 200)], portion: 380, savedAt: "2026-11-27T12:30:00Z", steps: [] };
const burek = { id: "m-burek", title: "Lazy Burek", items: [it("k1", f0, 250), it("k2", f2, 375)], makes: { n: 4, unit: "portions" }, portion: 156, savedAt: "2026-11-23T16:00:00Z", steps: ["Mix.", "Roll.", "Bake."] };
const day = (n, h) => { const d = new Date(); d.setDate(d.getDate() - n); d.setHours(h, 40, 0, 0); return d.toISOString(); };
let k = 0;
const card = (m, at, extra = {}) => ({ id: `c${++k}`, meal: JSON.parse(JSON.stringify(m)), status: "eaten", taste: "DaaM good", notes: "", createdAt: at, ate: "all", slot: { date: at.slice(0, 10), slotId: "lunch", name: "Lunch", time: "12:40" }, ...extra });
seed.meals = [bowl, burek];
seed.feedback = [card(oats, day(0, 7), { photo: PHOTO }), card({ ...oats, title: "SKYR  oats" }, day(1, 7)), card(oats, day(2, 7)),
  card(bowl, day(0, 12), { recipeId: "m-bowl" }), card(bowl, day(3, 12)),
  card({ ...burek, items: burek.items.map((i) => ({ ...i, grams: i.grams / 4 })) }, day(4, 12), { recipeId: "m-burek" }),
  card(oats, day(0, 9), { status: "prepared" })].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = []; let ip = 0;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  // the account as stored on this phone; each write is followed by closing the app and opening it with what was stored
  let kept = JSON.stringify(seed);
  const open = async (url, { lang = "", width = 390 } = {}) => {
    const ctx = await b.newContext({ viewport: { width, height: 900 } }); const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
    await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.47.0.${++ip}` });
    await p.addInitScript(([s, lang]) => { if (sessionStorage.getItem("seeded")) return; sessionStorage.setItem("seeded", "1"); localStorage.setItem("platemate-pilot-v1", s);
      if (lang) localStorage.setItem("chefmealan-lang", lang);
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, [kept, lang]);
    await require("./adult.cjs")(p);
    await p.goto(U + url); await sleep(1600); return { ctx, p };
  };
  const stored = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  const text = (p, sel) => p.locator(sel).first().innerText().then((t) => t.replace(/\s+/g, " ").trim()).catch(() => "");
  // changed by DT363 (0.4.0, board Stories319): the three lists are Source lines in the filter panel; no count line, no What I kept line
  const SRC = require("./source.cjs");
  const toMeals = async (p) => { await SRC(p, "My meals"); await sleep(300); };
  const sources = async (p) => { await SRC.open(p); const t = (await p.locator(".rb-panel .rb-source").allInnerTexts()).map((x) => x.replace(/\s+/g, " ").trim()); await p.locator(".rb-filter-icon").click(); await sleep(200); return t; };
  // AC9: what the account held is all there: every meal I ate as it was, every recipe, every photo
  // the meals compared by what they hold: id, when, the foods and their grams, the photo kept (the app keeps photos as files)
  const sig = (f) => JSON.stringify([f.id, f.createdAt, f.status, f.recipeId ?? null, f.meal.title, f.meal.items.map((i) => [i.food.name, i.grams]), Boolean(f.photo || f.photoSig || f.photos?.length)]);
  let base = null;
  const whole = (st, _before, label) => {
    if (!base) base = st; const before = base;
    const eaten = JSON.stringify(before.feedback.map(sig)), now = JSON.stringify(st.feedback.map(sig));
    const recipes = before.meals.every((m) => st.meals.some((x) => x.id === m.id && JSON.stringify(x.items) === JSON.stringify(m.items) && JSON.stringify(x.steps ?? []) === JSON.stringify(m.steps ?? [])));
    ok(now === eaten && recipes && st.foods.length === before.foods.length, `DT346 AC9: ${label}: every meal I ate, recipe and photo is as it was`);
  };
  try {
    // ---- AC4: My meals ----
    let { ctx, p } = await open("/my-recipes");
    const chips = await sources(p);
    ok(chips.slice(1).join(" | ") === "My recipes 2 | Others 0 | My meals 3", `DT346 AC1, changed by DT363: three lists in Source, each with its number (${chips.join(" | ")})`);
    await toMeals(p);
    ok(/list=meals/.test(p.url()) && await p.locator(".dish-tile").count() === 3, "DT346 AC4, changed by DT363: My meals: 3 dishes");
    const tiles = await p.locator(".dish-tile").evaluateAll((ts) => ts.map((t) => ({ name: t.querySelector(".tile-name").innerText.trim(), eaten: t.querySelector(".dish-eaten").innerText.trim(), mark: t.querySelector(".dish-has")?.innerText.trim() ?? "", img: !!t.querySelector("img") })));
    ok(tiles.map((t) => t.name).join(" | ") === "Skyr oats | Chicken rice bowl | Lazy Burek", "DT346 AC4: one line per dish, the most eaten first: " + tiles.map((t) => t.name).join(" | "));
    ok(tiles[0].eaten === "Eaten 3 times · last today" && tiles[2].eaten.startsWith("Eaten once"), `DT346 AC4: how often and when last; capitals and spaces aside one dish; the prepared meal not counted (${tiles[0].eaten}; ${tiles[2].eaten})`);
    ok(tiles[0].img && tiles[0].mark === "" && tiles[1].mark === "Saved in My recipes ›" && tiles[2].mark === "Has a recipe ›", "a dish shows its photo; the bowl is saved as a meal, Lazy Burek has a recipe");
    await p.reload(); await sleep(1500);
    ok((await SRC.on(p)).startsWith("My meals"), "a reload keeps My meals open");
    whole(await stored(p), seed, "opening My meals");
    // the search
    await p.getByLabel("Search recipes").fill("rice"); await sleep(300);
    ok((await p.locator(".dish-tile .tile-name").allInnerTexts()).join() === "Chicken rice bowl" && await p.locator(".recipe-tile").count() === 1, "a search finds a dish by its name");
    await p.getByLabel("Search recipes").fill(""); await sleep(300);
    // ---- AC5: Prep steps, and Cancel makes nothing ----
    await p.locator(".dish-tile").first().click(); await sleep(900);
    ok(/Eaten 3 times, the last today/.test(await text(p, ".pm-when")) && /My meals/.test(await text(p, ".pm-back")), "DT346.6a: the dish's page says how often, with the way back to My meals");
    ok(await p.locator(".dish-prep-steps").innerText() === "Prep steps ›" && /Opens Recipe builder/.test(await text(p, ".dish-prep small")) && await p.locator(".rq-eats .re-row").count() === 3, "DT346 AC5: Prep steps ›, the line under it, and every time I ate it");
    // changed by DT364 B (0.3.219, board Stories320, DT364.5b): Prep steps opens the Plate as Recipe builder, with the dish's
    // foods, its line and the Steps card open; nothing is written to My recipes before a step; Save to My recipes on the Plate
    await p.locator(".dish-prep-steps").click(); await sleep(1200);
    ok(/\/plate/.test(p.url()) && /From my meal Skyr oats, eaten 3 times\. Write its steps and how many servings it makes\./.test(await text(p, "main")), "DT346 AC5, changed by DT364 B: Prep steps opens the Plate as Recipe builder, and says where the foods came from");
    let st = await stored(p);
    const grams = st.items.map((i) => i.grams);
    ok(grams.join(",") === "60,200", "DT346 AC5: the foods and amounts are filled in: " + grams.join(","));
    ok(st.meals.length === 2 && await p.locator(".plate-steps .st-field").count() === 1, "DT346 AC5, changed by DT364 B: before a step nothing is written to My recipes; the first step waits to be written");
    // ---- AC5, changed by DT382 (0.4.17, product model 3.6): no Save to My recipes; the first step puts it there by itself ----
    await p.locator(".plate-steps .st-field").first().click(); await p.keyboard.type("Stir the oats into the skyr."); await p.locator(".ps-makes input").click(); await sleep(1500);
    st = await stored(p);
    const made = st.meals.filter((m) => m.fromMeal);
    ok(made.length === 1 && st.meals.length === 3 && !made[0].draft && made[0].steps.length === 1 && made[0].title === "Skyr oats" && made[0].items.length === 2, "DT346 AC5, changed by DT382: the first step makes one recipe by itself, with its step and the dish's foods");
    await p.locator(".plate-end-open").click(); await sleep(1200);
    ok(await text(p, ".rq-mark .tile-kind") === "Recipe" && /^Mine\. From my meal Skyr oats, eaten 3 times ›$/.test(await text(p, ".rq-from-meal")), "DT346.6c: the recipe opens, says Recipe and where it came from");
    whole(st, seed, "after Save to My recipes");
    kept = JSON.stringify(st); await ctx.close();
    // ---- AC6: closed and opened; the dish stays and leads to the recipe, and back ----
    ({ ctx, p } = await open("/my-recipes?list=meals"));
    const t2 = await p.locator(".dish-tile").evaluateAll((ts) => ts.map((t) => [t.querySelector(".tile-name").innerText.trim(), t.querySelector(".dish-has")?.innerText.trim() ?? ""]));
    ok(t2.length === 3 && t2[0][0] === "Skyr oats" && t2[0][1] === "Has a recipe ›", "DT346 AC6: closed and opened, the dish is still there and says Has a recipe");
    ok((await sources(p))[1] === "My recipes 3", "the recipe is in My recipes");
    await p.locator(".dish-tile").first().click(); await sleep(900);
    ok(await text(p, ".rq-mark .tile-kind") === "Recipe" && await p.locator(".rq-editing").count() === 0, "DT346 AC6: a tap opens the recipe");
    await p.locator(".rq-from-meal").click(); await sleep(900);
    ok(/Eaten 3 times/.test(await text(p, ".pm-when")) && await p.locator(".dish-prep-steps").count() === 0 && /Has a recipe: Skyr oats/.test(await text(p, ".pm-recipe-link")), "DT346 AC6: the line of origin opens the dish, which now points at its recipe");
    whole(await stored(p), seed, "closed and opened");
    await ctx.close();
    // ---- AC7 and AC11: a meal in its day ----
    ({ ctx, p } = await open("/today"));
    await p.locator(".today-row").filter({ hasText: "Skyr oats" }).first().locator(".today-row-text").click(); await sleep(900); // changed by DT373: the meal's row
    ok(/^Has a recipe: Skyr oats ›$/.test(await text(p, ".pm-recipe-link")), "DT346 AC7: a meal I ate that has a recipe says so, with the recipe's name");
    await p.locator(".pm-recipe-link").click(); await sleep(1200);
    ok(/\/my-recipes\//.test(p.url()) && await text(p, ".rq-mark .tile-kind") === "Recipe", "DT346 AC7: a tap opens the recipe");
    await ctx.close();
    ({ ctx, p } = await open("/today"));
    await p.locator(".today-row").filter({ hasText: "Chicken rice bowl" }).first().locator(".today-row-text").click(); await sleep(900); // changed by DT373: the meal's row
    if (await p.locator(".past-meal").count()) {
      ok(/^Saved in My recipes, as a meal ›$/.test(await text(p, ".pm-recipe-link")), "DT346 AC11: a meal I saved with no steps says Saved in My recipes, as a meal");
      await p.locator(".pm-recipe-link").click(); await sleep(1200);
      ok(await text(p, ".rq-mark .tile-kind") === "Meal", "DT346 AC11: a tap opens it in My recipes, as a meal");
    } else ok(false, "DT346 AC11: today's bowl opens");
    whole(await stored(p), seed, "after the links");
    await ctx.close();
    // ---- the three lists at 360 px in Srpski and German ----
    for (const lang of ["sr-Latn", "de"]) {
      ({ ctx, p } = await open("/my-recipes", { lang, width: 360 }));
      // changed by DT363 (0.4.0): the lists are Source lines in the filter panel; each fits on its line at 360 px
      await SRC.open(p);
      const r = await p.locator(".rb-panel .rb-source").evaluateAll((bs) => ({ t: bs.map((x) => x.innerText.replace(/\s+/g, " ").trim()), fits: bs.every((x) => x.getBoundingClientRect().right <= innerWidth && x.scrollWidth <= x.clientWidth + 1), hs: bs.map((x) => Math.round(x.getBoundingClientRect().height)) }));
      ok(r.t.length === 4 && r.fits, `${lang}: the four Source lines fit at 360 px (${r.t.join(" | ")})`);
      ok(r.hs.every((h) => h >= 40 && h === r.hs[0]), `${lang}: the lines are the panel's lines (DT347), all the same height (${r.hs.join(", ")})`);
      await p.screenshot({ path: `/tmp/lists-${lang}.png`, clip: { x: 0, y: 0, width: 360, height: 420 } }).catch(() => {});
      await p.locator(".rb-filter-icon").click(); await sleep(200);
      await SRC(p, 3); await sleep(300);
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth) && !/Eaten|My meals/.test(await text(p, "main")), `${lang}: My meals in the language, no sideways scroll`);
      await ctx.close();
    }
  } catch (e) { ok(false, "walkthrough crashed: " + e.message.slice(0, 300)); }
  ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join(" | ").slice(0, 300) : ""));
  await b.close(); server.kill();
  console.log(fail ? `${fail} FAILED` : "all passed"); process.exit(fail ? 1 : 0);
})();
