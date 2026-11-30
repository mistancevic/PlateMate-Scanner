// DT346, release 1 (0.3.210, board Stories313; product model docs/product-model.md, version 1.3; Coach Milan, Go 30 November
// 2026, 17:59). AC1: two lists on top of Recipes, My recipes and Others, each with its number, and no Made by (My meals comes
// with release 2). AC2: Meal or Recipe on every tile and on the page. AC3: a saved meal gets its steps in Recipe builder and is
// a recipe after the save; the app is closed and opened after the save. AC8: the Plate saves a meal and I stay there; Open it in
// My recipes. AC10: Prepare it where it said Start cooking, and on a meal's page where it said Cook again. AC12: Recipe builder
// says its name, and the lines at its doors say so. AC13: How to's main button names where it goes. Swap is a round button.
// The lists in Srpski and German stay on one line at 360 px.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8")); seed.items = []; seed.feedback = [];
const PORT = "3418", U = `http://127.0.0.1:${PORT}`;
const f0 = seed.foods[0], f1 = seed.foods[1] ?? seed.foods[0], it = (id, f, g) => ({ id, food: f, grams: g, locked: false });
const bowl = { id: "m-bowl", title: "Chicken rice bowl", items: [it("b1", f0, 180), it("b2", f1, 200)], portion: 380, savedAt: "2026-11-27T12:30:00Z", steps: [] };
const burek = { id: "m-burek", title: "Lazy Burek", items: [it("a", f0, 250), it("b", f1, 375)], makes: { n: 4, unit: "portions" }, portion: 156, savedAt: "2026-11-23T16:00:00Z", steps: ["Mix the filling.", "Roll it up.", "Bake for 25 minutes."] };
const soup = { id: "m-coach", title: "Lentil soup", from: "coach", items: [it("l1", f0, 200), it("l2", f1, 150)], makes: { n: 2, unit: "portions" }, portion: 175, savedAt: "2026-11-18T10:00:00Z", steps: ["Simmer it.", "Blend half."] };
const card = (m, at, extra = {}) => ({ id: `c-${m.id}-${at}`, meal: JSON.parse(JSON.stringify(m)), status: "eaten", taste: "DaaM good", notes: "", createdAt: at, ate: "all", slot: { date: at.slice(0, 10), slotId: "lunch", name: "Lunch", time: at.slice(11, 16) }, ...extra });
seed.meals = [bowl, burek, soup];
const today = new Date().toISOString().slice(0, 10);
seed.feedback = [card(bowl, `${today}T11:40:00.000Z`, { recipeId: "m-bowl" }), card(burek, `${today}T07:30:00.000Z`, { recipeId: "m-burek" })];
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = []; let ip = 0;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const open = async (url, { lang = "", width = 390 } = {}) => {
    const ctx = await b.newContext({ viewport: { width, height: 900 } }); const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
    await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.46.0.${++ip}` });
    await p.addInitScript(([s, lang]) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("seeded", "1"); localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      if (lang) localStorage.setItem("chefmealan-lang", lang);
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, [seed, lang]);
    await require("./adult.cjs")(p);
    await p.goto(U + url); await sleep(1600); return { ctx, p };
  };
  const stored = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  const text = (p, sel) => p.locator(sel).first().innerText().then((t) => t.replace(/\s+/g, " ").trim()).catch(() => "");
  try {
    // ---- AC1 and AC2: the lists and the marks ----
    let { ctx, p } = await open("/my-recipes");
    const chips = await p.locator(".rc-lists .rc-list").allInnerTexts();
    // changed by DT346 release 2 (0.3.211): My meals is the third list
    ok(JSON.stringify(chips.map((x) => x.trim())) === JSON.stringify(["My recipes · 2", "Others · 1", "My meals · 2"]), `DT346 AC1: three lists on top, each with its number (${chips.join(" | ")})`);
    ok(await p.locator(".rc-lists .rc-list.on").innerText() === "My recipes · 2", "DT346 AC1: My recipes is open");
    ok(await p.getByRole("button", { name: /^Made by/ }).count() === 0, "DT346 AC1: no filter Made by");
    const hs = await p.locator(".rc-lists .rc-list").evaluateAll((bs) => bs.map((x) => Math.round(x.getBoundingClientRect().height)));
    ok(hs.every((h) => h >= 44), `the lists are chips 44 px high or more (${hs.join(", ")})`);
    ok(await p.locator(".rc-group-title").count() === 0 && /What I kept/.test(await text(p, ".rc-list-line")), "My recipes has no heading of its own, one line says what it holds");
    ok(await p.locator(".recipe-add").count() === 1, "Add a recipe stays in My recipes");
    const kind = (name) => p.locator(".recipe-tile").filter({ hasText: name }).locator(".tile-kind").innerText();
    ok(await kind("Chicken rice bowl") === "Meal" && await kind("Lazy Burek") === "Recipe", "DT346 AC2: a saved plate says Meal, a recipe with steps says Recipe");
    const sizes = await p.locator(".recipe-tile").first().evaluate((t) => { const a = t.querySelector(".tile-kind"), c = t.querySelector(".tile-mark"), A = getComputedStyle(a), C = getComputedStyle(c);
      return { same: A.fontSize === C.fontSize && A.fontWeight === C.fontWeight && A.paddingTop === C.paddingTop && A.paddingLeft === C.paddingLeft && Math.abs(a.getBoundingClientRect().height - c.getBoundingClientRect().height) < 1, row: Math.abs(a.getBoundingClientRect().top - c.getBoundingClientRect().top) < 1 }; });
    ok(sizes.same && sizes.row, "the mark has the size of the app's chip, side by side with From the kitchen");
    await p.locator(".rc-lists .rc-list").nth(1).click(); await sleep(600);
    ok(await p.locator(".recipe-tile").count() === 1 && /Lentil soup/.test(await text(p, ".recipe-tile")) && /list=others/.test(p.url()), "DT346 AC1: Others holds the coach's recipe, and the address keeps the list");
    ok(await p.locator(".recipe-add").count() === 0 && /your coach/i.test(await text(p, ".rc-group-title")), "Others keeps its groups by who made them; no Add a recipe");
    await p.reload(); await sleep(1400);
    ok(await p.locator(".rc-lists .rc-list.on").innerText() === "Others · 1", "a reload keeps Others open");
    await ctx.close();
    // ---- AC2, AC12, Swap and AC3: a saved meal becomes a recipe ----
    ({ ctx, p } = await open("/my-recipes/m-bowl"));
    ok(await text(p, ".rq-mark .tile-kind") === "Meal", "DT346 AC2: the page of a saved plate says Meal");
    ok(/With steps this meal becomes a recipe/.test(await text(p, ".rq-steps")) && /(Both open|Opens) Recipe builder/.test(await text(p, ".rq-both-builder")), "DT346 AC12: the Steps card says its buttons open Recipe builder");
    ok(await p.locator(".rq-start button").isDisabled() && /^Prepare it/.test(await text(p, ".rq-start button")), "DT346 AC10: Prepare it, grey while there are no steps");
    ok(/Opens Recipe builder/.test(await p.locator(".rq-under").filter({ hasText: "Recipe builder" }).first().innerText()), "DT346 AC12: the line under Edit recipe says it opens Recipe builder");
    await p.getByRole("button", { name: "Write my own" }).click(); await sleep(900);
    ok(await text(p, ".rq-editing") === "Recipe builder", "DT346 AC12: Write my own opens the page with the tag Recipe builder");
    const sw = await p.locator(".rq-food").first().evaluate((r) => { const s = r.querySelector(".rq-swap"), x = [...r.querySelectorAll(".rq-x")].pop(); const a = s.getBoundingClientRect(), c = x.getBoundingClientRect(); return { round: parseFloat(getComputedStyle(s).borderRadius) >= a.width / 2 - 0.5, same: Math.abs(a.width - c.width) < 1 && Math.abs(a.height - c.height) < 1, beside: Math.abs(a.top - c.top) < 2 && a.right <= c.left, label: s.getAttribute("aria-label"), old: !!r.querySelector(".rq-swap-link") }; });
    ok(sw.round && sw.same && sw.beside && /^Swap /.test(sw.label) && !sw.old, "Swap is a round button the size of the X, left of it, with its label for a screen reader");
    ok(await p.locator(".rq-becomes-line").count() === 0, "no line about becoming a recipe before a step is written");
    const field = p.locator(".rq-steps .st-field").first(); await field.click(); await p.keyboard.type("Cook the rice."); await sleep(300);
    ok(/When you save, this meal becomes a recipe/.test(await text(p, ".rq-becomes-line")), "DT346 AC3: with a step written, the line above Save says the save makes it a recipe");
    await p.getByRole("button", { name: "Save changes" }).click(); await sleep(900);
    const keep = p.getByRole("button", { name: /Keep them|Keep it/ }); if (await keep.count()) { await keep.first().click(); await sleep(600); }
    ok(/Chicken rice bowl is a recipe now/.test(await text(p, ".rq-became")) && await text(p, ".rq-mark .tile-kind") === "Recipe", "DT346 AC3: after the save the page says it is a recipe now, and its mark is Recipe");
    ok(!(await p.locator(".rq-start button").isDisabled()), "DT346 AC3: Prepare it is open");
    let st = await stored(p);
    ok(st.meals.filter((m) => m.title === "Chicken rice bowl").length === 1 && st.meals.find((m) => m.id === "m-bowl").steps.length === 1, "one item, not two: the same recipe has its step");
    ok(st.feedback.find((f) => f.meal.id === "m-bowl").meal.steps.length === 0, "the meal I ate is as it was");
    await ctx.close();
    // the app closed and opened after the write
    ctx = await b.newContext({ viewport: { width: 390, height: 900 } }); p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
    await p.addInitScript((s) => { localStorage.setItem("seeded", "1"); localStorage.setItem("platemate-pilot-v1", s); localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, JSON.stringify(st));
    await require("./adult.cjs")(p); await p.goto(U + "/my-recipes"); await sleep(1600);
    ok(await p.locator(".recipe-tile").filter({ hasText: "Chicken rice bowl" }).locator(".tile-kind").innerText() === "Recipe" && await p.locator(".recipe-tile").count() === 2, "DT346 AC3: closed and opened, the bowl is a recipe and nothing else changed in My recipes");
    await ctx.close();
    // ---- AC10 and AC12 on a recipe with steps; AC10 on the Plate ----
    ({ ctx, p } = await open("/my-recipes/m-burek"));
    ok(await text(p, ".rq-mark .tile-kind") === "Recipe" && await text(p, ".rq-start button") === "Prepare it ›" && /^Prepare it reads the steps/.test(await text(p, ".rq-start small")) === false, "DT346 AC10: a recipe with steps says Prepare it ›");
    ok(/Then Prepare it\. The recipe stays as it is/.test(await text(p, ".rq-actions")), "DT346 AC10: the line under Put it on the Plate names Prepare it");
    await p.getByRole("button", { name: "Edit recipe" }).click(); await sleep(800);
    ok(await text(p, ".rq-editing") === "Recipe builder" && await p.locator(".rq-becomes-line").count() === 0, "DT346 AC12: Edit recipe opens Recipe builder; a recipe already has steps, so no line about becoming one");
    await p.getByRole("button", { name: "Cancel" }).click(); await sleep(600);
    await p.getByRole("button", { name: "Put it on the Plate" }).click(); await sleep(1200);
    ok(await p.getByRole("button", { name: "Prepare it ›" }).count() >= 1 && await p.getByRole("button", { name: /Start cooking/ }).count() === 0, "DT346 AC10: on the Plate, Prepare it › where it said Start cooking ›");
    await ctx.close();
    // ---- AC10: a meal's page, Prepare it where it said Cook again ----
    ({ ctx, p } = await open("/today"));
    await p.locator(".log-row, .today-meal, .past-plate").filter({ hasText: "Lazy Burek" }).first().click().catch(() => {}); await sleep(900);
    if (!(await p.locator(".past-meal").count())) { await p.getByText("Lazy Burek").first().click(); await sleep(900); }
    ok(await p.locator(".past-meal .pm-again").innerText() === "Prepare it", "DT346 AC10: a meal whose recipe has steps says Prepare it, where it said Cook again");
    await p.goto(U + "/today"); await sleep(1200);
    await p.getByText("Chicken rice bowl").first().click(); await sleep(900);
    ok(await p.locator(".past-meal .pm-again").innerText() === "Put it on the Plate again", "DT346: a meal whose recipe has no steps says Put it on the Plate again");
    await ctx.close();
    // ---- AC8: the Plate saves a meal, and I stay ----
    ({ ctx, p } = await open("/plate"));
    await p.getByRole("button", { name: /^\+? ?Add$/ }).first().click(); await sleep(800);
    await p.getByRole("button", { name: "Save it to My recipes" }).click(); await sleep(1000);
    ok(/\/plate/.test(p.url()) && /Saved in My recipes, as a meal/.test(await text(p, ".pe-save")) && /You stay on the Plate/.test(await text(p, ".plate-end-stay")), "DT346 AC8: I stay on the Plate, and the line says it was saved as a meal");
    await p.locator(".plate-end-open").click(); await sleep(1200);
    ok(/\/my-recipes\//.test(p.url()) && await text(p, ".rq-mark .tile-kind") === "Meal", "DT346 AC8: Open it in My recipes shows it there, with the mark Meal");
    await ctx.close();
    // ---- AC13: How to names where it goes ----
    ({ ctx, p } = await open("/today"));
    await p.locator("header .menu-button").click(); await sleep(600); await p.locator(".menu-row", { hasText: "How to" }).first().click(); await sleep(800);
    const want = { "Cook hands free": "Open Recipes ›", "Scan a pack from any screen": "Open the scanner ›", "What should I eat now?": "Open the Plate ›", "A busy day": "Open Calendar ›" };
    for (const [sit, btn] of Object.entries(want)) {
      await p.locator(".ht-sit, .card").filter({ hasText: sit }).first().click(); await sleep(600);
      ok(await text(p, ".ht-try") === btn, `DT346 AC13: ${sit}: ${btn}`);
      if (sit === "Cook hands free") ok(/tap Prepare it\./.test(await text(p, ".ht-steps")), "DT346 AC10: How to says tap Prepare it");
      await p.locator(".ht-back, button", { hasText: "‹ How to" }).first().click(); await sleep(500);
    }
    await ctx.close();
    // ---- the lists in Srpski and German at 360 px ----
    for (const [lang, a, b2] of [["sr-Latn", "Moji recepti · 2", "Od drugih · 1"], ["de", "Meine Rezepte · 2", "Andere · 1"]]) {
      ({ ctx, p } = await open("/my-recipes", { lang, width: 360 }));
      const r = await p.locator(".rc-lists").evaluate((g) => { const bs = [...g.querySelectorAll(".rc-list")]; return { t: bs.map((x) => x.innerText.trim()), one: bs.every((x) => Math.abs(x.getBoundingClientRect().top - bs[0].getBoundingClientRect().top) < 1), fits: bs.every((x) => x.getBoundingClientRect().right <= innerWidth) && g.scrollWidth <= g.clientWidth + 1 }; });
      ok(r.t[0] === a && r.t[1] === b2 && r.t.length === 3 && r.one && r.fits, `${lang}: the lists on one line at 360 px (${r.t.join(" | ")})`);
      await ctx.close();
    }
  } catch (e) { ok(false, "walkthrough crashed: " + e.message.slice(0, 300)); }
  ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join(" | ").slice(0, 300) : ""));
  await b.close(); server.kill();
  console.log(fail ? `${fail} FAILED` : "all passed"); process.exit(fail ? 1 : 0);
})();
