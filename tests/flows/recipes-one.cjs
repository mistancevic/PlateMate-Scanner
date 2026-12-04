// DT363 (0.4.0, board Stories319; Coach Milan, Go 4 December 2026, 13:03 and 19:10; product model 2.0, R8): Recipes as one
// list, the search full width with its filter icon (Source first), + Add a recipe under it with New recipe, Screenshot, Link,
// the same menu on a long press of Recipes from any tab, and New recipe as an empty Recipe builder on the Plate.
// AC1 one list, AC2 + Add and New recipe, AC3 search and Source, AC4 Save and Draft, AC5 Screenshot and Link, AC6 the long
// press, AC7 stored data (the app closed and opened), AC8 Srpski and German at 360 px. SHOTS=<dir> keeps pictures.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const PORT = "3638", U = `http://127.0.0.1:${PORT}`;
const SHOTS = process.env.SHOTS || "";
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8"));
const food = (re) => seed.foods.find((f) => re.test(f.name));
const eggs = food(/^Eggs/), oats = food(/^Oats/), skyr = food(/^Skyr/), rice = food(/^Rice/), chicken = food(/^Chicken breast/);
const it = (id, f, g) => ({ id, food: f, grams: g, locked: false });
const PHOTO = "data:image/jpeg;base64," + fs.readFileSync(path.resolve(__dirname, "plate.jpg")).toString("base64");
// three of mine (one made from a dish), one from the coach, and two dishes of My meals: Skyr oats (no recipe) and Rice bowl (its recipe)
const bowl = { id: "m-bowl", title: "Rice bowl", items: [it("r1", rice, 200), it("r2", chicken, 150)], portion: 350, savedAt: "2026-12-01T12:00:00Z", steps: ["Cook."] };
const omelette = { id: "m-om", title: "Oat omelette", items: [it("o1", eggs, 120), it("o2", oats, 40)], portion: 160, savedAt: "2026-11-20T08:00:00Z" };
const coachR = { id: "c-pan", title: "Coach pancakes", items: [it("c1", eggs, 120), it("c2", oats, 60)], portion: 180, savedAt: "2026-11-25T08:00:00Z", from: "coach" };
const skyrOats = { id: "d-skyr", title: "Skyr oats", items: [it("s1", skyr, 200), it("s2", oats, 50)], portion: 250, savedAt: "2026-12-03T07:00:00Z" };
const card = (k, meal, at, extra = {}) => ({ id: `c${k}`, meal: structuredClone(meal), status: "eaten", taste: "", notes: "", createdAt: at, ate: "all", slot: { date: at.slice(0, 10), slotId: "lunch", name: "Lunch" }, ...extra });
seed.items = []; seed.title = "";
seed.meals = [bowl, coachR, omelette];
seed.feedback = [card(1, skyrOats, "2026-12-04T07:30:00+01:00", { photo: PHOTO }), card(2, skyrOats, "2026-12-03T07:30:00+01:00"), card(3, bowl, "2026-12-02T12:30:00+01:00", { recipeId: "m-bowl" })];

(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = []; let ip = 0, shotN = 0;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${String(++shotN).padStart(2, "0")}-${name}.png` }); };
  const open = async (url, { lang = "", width = 390, plate = [] } = {}) => {
    const s = structuredClone(seed); s.items = structuredClone(plate);
    const ctx = await b.newContext({ viewport: { width, height: 844 }, timezoneId: "Europe/Berlin", hasTouch: false }); const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
    await p.clock.install({ time: new Date("2026-12-04T19:00:00+01:00") });
    await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.51.0.${++ip}` });
    await p.addInitScript(([s, lang]) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("seeded", "1"); localStorage.setItem("platemate-pilot-v1", s);
      if (lang) localStorage.setItem("chefmealan-lang", lang);
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, [JSON.stringify(s), lang]);
    await require("./adult.cjs")(p);
    await p.route("**/api/members**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ recipes: [], owner: false }) }));
    await p.goto(U + url); await sleep(1600);
    const notNow = p.getByRole("button", { name: "Not now" }); if (await notNow.count()) { await notNow.first().click(); await sleep(400); }
    return { ctx, p };
  };
  const st = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  const main = async (p) => (await p.locator("main").innerText()).replace(/\s+/g, " ");
  const names = (p) => p.locator("main .recipe-tile .tile-name").allInnerTexts();
  const hold = async (p, sel, ms = 700) => { const bx = await p.locator(sel).boundingBox(); await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down(); await sleep(ms); await p.mouse.up(); await sleep(400); };
  try {
    // ---- AC1: one list ----
    let { ctx, p } = await open("/my-recipes");
    const n1 = await names(p);
    ok(JSON.stringify(n1) === JSON.stringify(["Skyr oats", "Rice bowl", "Coach pancakes", "Oat omelette"]), "AC1: one list, newest first: my recipes, the coach's, and my meals: " + n1.join(" | "));
    ok(n1.filter((x) => x === "Rice bowl").length === 1, "AC1: a dish saved as a recipe shows once, as the recipe");
    ok(await p.locator(".rc-lists, .rc-list").count() === 0 && await p.locator(".recipe-add").count() === 0 && await p.locator(".rc-list-line, .rb-count").count() === 0, "AC1: no chips, no Add a recipe card, no count, no line What I kept");
    const sb = await p.locator(".rb-top .rb-search").boundingBox(), mb = await p.locator("main").boundingBox();
    ok(sb && mb && sb.width >= mb.width - 40, `AC1: the search is full width: ${Math.round(sb.width)} of ${Math.round(mb.width)}`);
    const add = await p.locator(".rb-top .rb-add").boundingBox();
    ok(add && Math.round(add.height) === 48 && add.y > sb.y && (await p.locator(".rb-top .rb-add").innerText()).trim() === "Add a recipe", "AC1: under the search one row + Add a recipe, 48 high");
    const pic = await p.locator("main .recipe-tile").first().locator("img, .recipe-tile-blank").first().boundingBox();
    ok(pic && pic.y + pic.height <= 844 - 70, "AC1: the first card's picture shows on 390 by 844 without scrolling");
    await shot(p, "one-list");
    // ---- AC3: search and Source ----
    await p.locator(".rb-top .rb-search").fill("oats"); await sleep(500);
    const n3 = await names(p);
    ok(n3.includes("Skyr oats") && n3.includes("Oat omelette") && n3.includes("Coach pancakes") && !n3.includes("Rice bowl"), "AC3: the search finds in my recipes, others' and my meals: " + n3.join(" | "));
    await p.locator(".rb-top .rb-search").fill(""); await sleep(300);
    await p.locator(".rb-filter-icon").click(); await sleep(400);
    const titles = (await p.locator(".rb-panel .rb-sheet-title").allInnerTexts()).map((x) => x.trim());
    ok(titles[0] === "Source" && titles[1] === "Sort" && titles[2] === "Kitchen", "AC3: Source first, then Sort, then the filters of now: " + titles.slice(0, 3).join(", "));
    const src = (await p.locator(".rb-panel .rb-source").allInnerTexts()).map((x) => x.replace(/\s+/g, " ").trim());
    ok(JSON.stringify(src) === JSON.stringify(["All 4", "My recipes 2", "Others 1", "My meals 2"]), "AC3: Source: All, My recipes, Others, My meals, with their numbers: " + src.join(" | "));
    await shot(p, "source");
    await p.locator(".rb-panel .rb-source").filter({ hasText: "My meals" }).click(); await sleep(300);
    await p.locator(".rb-panel-actions .pill-primary").click(); await sleep(400);
    // My meals stays as it was (the board: Already works, must not change): every dish, the one with a recipe says so
    ok((await names(p)).slice().sort().join() === "Rice bowl,Skyr oats" && await p.locator(".dish-tile").count() === 2 && await p.locator(".dish-tile .dish-has").count() === 1 && /list=meals/.test(p.url()), "AC3: Source My meals shows my meals only, as before: " + (await names(p)).join(" | "));
    await p.locator(".rb-filter-icon").click(); await sleep(300); await p.locator(".rb-panel .rb-source").filter({ hasText: "All" }).click(); await p.locator(".rb-panel-actions .pill-primary").click(); await sleep(300);
    // ---- AC2: + Add a recipe ----
    await p.locator(".rb-top .rb-add").click(); await sleep(500);
    const menu = p.locator(".recipe-add-menu");
    ok(await menu.count() === 1 && /Add a recipe/.test(await menu.innerText()) && JSON.stringify((await menu.locator(".plate-cam-mode").allInnerTexts()).map((x) => x.trim())) === JSON.stringify(["New recipe", "Screenshot", "Link"]) && await menu.locator(".plate-cam-x").count() === 1, "AC2: a small menu: New recipe, Screenshot, Link and X");
    const mb2 = await menu.boundingBox(), ab = await p.locator(".rb-top .rb-add").boundingBox();
    ok(mb2.y >= ab.y + ab.height, "AC2: the menu opens under + Add a recipe");
    await shot(p, "add-menu");
    await menu.locator(".plate-cam-x").click(); await sleep(300);
    ok(await p.locator(".recipe-add-menu").count() === 0 && /\/my-recipes/.test(p.url()), "AC2: X closes it, nothing else happens");
    await p.locator(".rb-top .rb-add").click(); await sleep(400);
    await p.locator(".recipe-add-menu .ra-new").click(); await sleep(1200);
    let s = await st(p);
    ok(/\/plate/.test(p.url()) && s.builder?.door === "new" && s.items.length === 0 && !s.title && !(s.steps ?? []).length, "AC2: New recipe opens Recipe builder with no name, no foods and no steps");
    ok(/New recipe\. Name it, add its foods, then how many servings it makes and the steps\./.test(await main(p)) && await p.locator(".title-input").getAttribute("placeholder") === "Name your recipe", "AC2: Recipe builder says its name at the door: Name your recipe");
    ok(await p.locator(".readout.pd-empty").count() === 1 && await p.locator(".meal-line").count() === 1 && await p.locator(".plate-steps .st-field").count() === 1 && await p.locator(".ps-makes").count() === 1, "DT364.6c (redrawn, row 10): Meal and day and the grey PD card in their place; Steps with Makes and the first step");
    ok(await p.locator(".plate-own-photo .photo-add-row").count() === 1 && /Foods/.test(await p.locator(".ways-head-second").innerText()) && await p.locator("input.plate-search").getAttribute("placeholder") === "Search a food to add", "DT364 AC8: Add a photo, Foods with the search");
    ok(await p.locator(".rb-save").isDisabled() && /Save waits for a name and a food\./.test(await main(p)), "AC4: Save to My recipes is off until a name and a food");
    await shot(p, "new-recipe");
    // ---- AC4: no food, nothing written; then a name and a food: a Draft; Save ----
    await p.locator(".title-input").fill("Egg muffins"); await p.locator(".title-input").blur(); await sleep(600);
    s = await st(p);
    ok(s.meals.length === 3, "AC4: with no food nothing is written to My recipes");
    await p.locator("input.plate-search").fill("Eggs"); await sleep(500);
    await p.locator(".row-food").filter({ hasText: "Eggs" }).first().getByRole("button", { name: /Add/ }).click(); await sleep(900);
    s = await st(p);
    ok(s.meals.filter((m) => m.draft).length === 1 && s.meals.find((m) => m.draft).title === "Egg muffins", "AC4: with a food and no Save it waits in My recipes once, marked Draft");
    ok(await p.locator(".readout.pd-empty").count() === 0 && await p.locator(".readout.pd-card").count() === 1, "DT364 AC9: the first food fills the PD card in colour");
    await p.goto(U + "/my-recipes"); await sleep(1500);
    ok((await names(p)).filter((x) => x === "Egg muffins").length === 1 && await p.locator(".recipe-tile-draft").count() === 1, "AC4, AC7: closed and opened, the draft is in My recipes once");
    await p.locator(".recipe-tile-draft").click(); await sleep(1200);
    ok(!(await p.locator(".rb-save").isDisabled()), "AC4: with a name and a food Save is on");
    await p.locator(".rb-save").click(); await sleep(900);
    s = await st(p);
    ok(s.meals.filter((m) => m.title === "Egg muffins").length === 1 && !s.meals.find((m) => m.title === "Egg muffins").draft && s.meals.length === 4, "AC4: Save to My recipes: the recipe once, no draft");
    await p.goto(U + "/my-recipes"); await sleep(1500);
    s = await st(p);
    ok(s.meals.length === 4 && ["m-bowl", "c-pan", "m-om"].every((id) => s.meals.some((m) => m.id === id)) && s.feedback.length === 3, "AC7: opened again, the recipe is there once and every other recipe and meal is as it was");
    await ctx.close();

    // ---- AC5: Screenshot and Link ----
    ({ ctx, p } = await open("/my-recipes"));
    await p.locator(".rb-top .rb-add").click(); await sleep(400);
    await p.locator(".recipe-add-menu .ra-link").click(); await sleep(600);
    ok(await p.getByLabel("Link to a recipe").count() === 1 && /\/my-recipes/.test(p.url()), "AC5: Link does what Paste a link does: the link card");
    await p.getByRole("button", { name: "Cancel" }).first().click(); await sleep(300);
    await p.locator(".rb-top .rb-add").click(); await sleep(400);
    await p.locator(".recipe-add-menu .ra-shot input").setInputFiles(path.resolve(__dirname, "plate.jpg")); await sleep(1500);
    ok(await p.locator(".in-card img").count() >= 1, "AC5: Screenshot does what Use a screenshot does: the screenshot waits to be read");
    await ctx.close();

    // ---- AC6: the long press on Recipes, from any tab ----
    ({ ctx, p } = await open("/today"));
    await hold(p, '.bottom-nav [data-nav="recipes"]');
    const lm = p.locator(".recipe-add-menu");
    ok(await lm.count() === 1 && /\/today/.test(p.url()) || (await lm.count() === 1 && !/\/my-recipes/.test(p.url())), "AC6: a long press on Recipes opens the small menu, the tab stays");
    const lb = await lm.boundingBox(), nb = await p.locator('.bottom-nav [data-nav="recipes"]').boundingBox();
    ok(lb.y + lb.height <= nb.y, "AC6: the menu stands above the icon");
    await shot(p, "long-press");
    await p.mouse.click(20, 120); await sleep(400);
    ok(await p.locator(".recipe-add-menu").count() === 0 && !/\/my-recipes/.test(p.url()), "AC6: a tap outside closes it, nothing else happens");
    await hold(p, '.bottom-nav [data-nav="recipes"]'); await p.locator(".recipe-add-menu .ra-new").click(); await sleep(1200);
    ok(/\/plate/.test(p.url()) && (await st(p)).builder?.door === "new", "AC6: a tap on New recipe opens it");
    await p.locator('.bottom-nav [data-nav="recipes"]').click(); await sleep(900);
    ok(/\/my-recipes/.test(p.url()) && await p.locator(".recipe-add-menu").count() === 0, "AC6: a short tap opens Recipes as now");
    await ctx.close();

    // ---- AC8: Srpski and German at 360 px ----
    for (const lang of ["sr-Latn", "de"]) {
      ({ ctx, p } = await open("/my-recipes", { lang, width: 360 }));
      const f1 = await p.evaluate(() => [".rb-top .rb-search", ".rb-top .rb-add"].map((sel) => { const e = document.querySelector(sel); const r = e.getBoundingClientRect(); return r.right <= innerWidth && e.scrollWidth <= e.clientWidth + 1 ? "" : sel; }).filter(Boolean));
      ok(f1.length === 0 && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `AC8: ${lang} at 360 px: the search and + Add a recipe fit: ` + f1.join(" "));
      await p.locator(".rb-filter-icon").click(); await sleep(300);
      const f2 = await p.evaluate(() => [...document.querySelectorAll(".rb-panel .rb-source")].every((e) => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= innerWidth));
      ok(f2, `AC8: ${lang} at 360 px: Source fits`);
      await p.locator(".rb-filter-icon").click(); await sleep(300);
      await p.locator(".rb-top .rb-add").click(); await sleep(400);
      const t = await p.evaluate(() => [...document.querySelectorAll(".recipe-add-menu .plate-cam-mode")].map((e) => { const r = e.getBoundingClientRect(); const s = e.querySelector("span"); return { w: Math.round(r.width), h: Math.round(r.height), fit: s.scrollWidth <= s.clientWidth + 1 && r.right <= innerWidth }; }));
      ok(t.length === 3 && t.every((x) => x.fit && x.h >= 44 && x.w >= 44) && new Set(t.map((x) => x.w)).size === 1 && new Set(t.map((x) => x.h)).size === 1, `AC8: ${lang} at 360 px: the three tiles fit, one size, 44 px or more: ` + JSON.stringify(t));
      await ctx.close();
    }
    ok(errs.length === 0, "no page errors: " + errs.join(" | "));
  } catch (e) { ok(false, "the walkthrough ran to the end: " + e.message); }
  await b.close(); server.kill(); process.exit(fail ? 1 : 0);
})();
