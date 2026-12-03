// DT363 (0.3.217, board Stories319; product model 1.9, R8; Coach Milan, Go 3 December 2026, 08:35). AC1: Add a recipe in
// My recipes is one row of three tiles, New recipe, Screenshot, Link, and the first recipe shows on a phone 390 by 844 with
// no scrolling. AC2: New recipe opens Recipe builder as an empty template. AC3: Save to My recipes once it has a name and a
// food; Cancel writes nothing. AC4: Screenshot and Link take a recipe in as before. AC5: a long press on Recipes from any
// tab opens the same three in a small menu above the icon; X or a tap outside closes it; a short tap opens Recipes. AC6:
// after the write the app is closed and opened, and every other recipe, meal and photo is as it was. AC7: Srpski and
// German at 360 px. The account is the one of tests/flows/my-meals.cjs.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const SRC = fs.readFileSync(path.join(__dirname, "my-meals.cjs"), "utf8");
eval(SRC.slice(SRC.indexOf("const seed = "), SRC.indexOf("(async () => {")).replace(/const PORT = "\d+"/, 'const PORT = "3634"').replace(/^const /gm, "var ").replace(/^let /gm, "var "));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await sleep(500); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = []; let ip = 0;
  let kept = JSON.stringify(seed);
  const open = async (url, { lang = "", width = 390, height = 844 } = {}) => {
    const ctx = await b.newContext({ viewport: { width, height }, hasTouch: false }); const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
    await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.217.0.${++ip}` });
    await p.addInitScript(([s, lang]) => { if (sessionStorage.getItem("seeded")) return; sessionStorage.setItem("seeded", "1"); localStorage.setItem("platemate-pilot-v1", s);
      if (lang) localStorage.setItem("chefmealan-lang", lang);
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, [kept, lang]);
    await require("./adult.cjs")(p);
    await p.route("**/api/recipe/read", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await p.goto(U + url); await sleep(1600); return { ctx, p };
  };
  const stored = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  const text = (p, sel) => p.locator(sel).first().innerText().then((t) => t.replace(/\s+/g, " ").trim()).catch(() => "");
  const hold = async (p, name) => { const bx = await p.locator(`.bottom-nav [data-nav="${name}"]`).boundingBox(); await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down(); await sleep(750); await p.mouse.up(); await sleep(400); };
  // the meals I ate, the recipes there were and the foods there were, as they were (a food picked from the table may join)
  const sig = (st) => JSON.stringify([st.feedback.map((f) => [f.id, f.createdAt, f.meal.items.map((i) => [i.food.name, i.grams]), Boolean(f.photo || f.photoSig || f.photos?.length)]),
    seed.meals.map((m) => JSON.stringify(((st.meals.find((x) => x.id === m.id) || {}).items ?? []).map((i) => [i.food.id, i.grams]))), seed.foods.every((f) => st.foods.some((x) => x.id === f.id))]);
  let base = null; // the account as the app first stored it: photos live as files, so stored is compared with stored
  try {
    // ---- AC1: one row of three, the first recipe above the fold ----
    let { ctx, p } = await open("/my-recipes"); base = await stored(p);
    const tiles = (await p.locator(".recipe-add .recipe-add-tiles > *").allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
    ok(tiles.join(" | ") === "New recipe | Screenshot | Link", "DT363 AC1: Add a recipe is three tiles: " + tiles.join(" | "));
    const row = await p.locator(".recipe-add .recipe-add-tiles > *").evaluateAll((xs) => xs.map((x) => { const r = x.getBoundingClientRect(); return [Math.round(r.top), Math.round(r.height), Math.round(r.width)]; }));
    ok(new Set(row.map((r) => r[0])).size === 1 && new Set(row.map((r) => r[2])).size === 1 && new Set(row.map((r) => r[1])).size === 1 && row.every((r) => r[1] >= 44), "DT363 AC1: one row, one width, 44 px or more: " + JSON.stringify(row));
    const first = await p.locator(".tile-name").first().evaluate((e) => e.getBoundingClientRect().bottom);
    const navTop = await p.locator(".bottom-nav").evaluate((e) => e.getBoundingClientRect().top);
    ok(first < navTop, `DT363 AC1: the first recipe's name shows above the fold (${Math.round(first)} < ${Math.round(navTop)})`);
    ok(await p.locator(".recipe-add").getByText(/From a link or screenshots/).count() === 0, "DT363 AC1: no line of explanation");
    // ---- AC2: New recipe, an empty template ----
    await p.locator(".ra-new").click(); await sleep(700);
    ok(/^New recipe\. Give it a name/.test(await text(p, ".rq-builder-line")) && await p.locator(".rq-editing").innerText() === "Recipe builder", "DT363 AC2: Recipe builder opens, its first line says what to do");
    ok(await p.locator(".rq-name.rq-name-empty").innerText() === "Name your recipe" && await p.locator("[aria-label^='Grams of']").count() === 0, "DT363 AC2: no name and no foods");
    const saveBtn = p.getByRole("button", { name: "Save to My recipes" });
    ok(await saveBtn.isDisabled(), "DT363 AC3: Save waits for a name and a food");
    // ---- AC3: Cancel writes nothing ----
    const before = await stored(p);
    await p.getByRole("button", { name: "Cancel" }).click(); await sleep(500);
    ok(JSON.stringify((await stored(p)).meals) === JSON.stringify(before.meals) && await p.locator(".recipe-add").count() === 1, "DT363 AC3: Cancel writes nothing and goes back to My recipes");
    // ---- AC3: a name and a food, then Save ----
    await p.locator(".ra-new").click(); await sleep(600);
    await p.locator(".rq-name").click(); await p.getByLabel("Name of the recipe").fill("Lentil stew"); await p.getByLabel("Name of the recipe").press("Enter"); await sleep(300);
    ok(await saveBtn.isDisabled(), "DT363 AC3: a name alone is not enough");
    await p.getByRole("button", { name: "Add a food" }).click(); await p.getByLabel("Search my foods").fill("oats"); await sleep(300);
    await p.locator(".rq-find-row", { hasText: "Oats" }).first().click(); await sleep(300);
    await p.getByLabel("Grams of Oats").fill("80"); await sleep(200);
    ok(!(await saveBtn.isDisabled()), "DT363 AC3: with a name and a food, Save is on");
    await saveBtn.click(); await sleep(900);
    let st = await stored(p); const made = st.meals.filter((m) => m.title === "Lentil stew");
    ok(made.length === 1 && made[0].items.length === 1 && made[0].items[0].grams === 80 && !made[0].fromMeal, "DT363 AC3: My recipes has Lentil stew once, with its food");
    const a = JSON.parse(sig(st)), z = JSON.parse(sig(base));
    ok(st.meals.length === seed.meals.length + 1 && sig(st) === sig(base), "DT363 AC6: every other recipe, meal and photo is as it was" + (sig(st) === sig(base) ? "" : ": " + [0, 1, 2].filter((k) => JSON.stringify(a[k]) !== JSON.stringify(z[k])).join(",") + " " + JSON.stringify(a[1]).slice(0, 300) + " | " + JSON.stringify(z[1]).slice(0, 300)));
    kept = JSON.stringify(st); await ctx.close();
    ({ ctx, p } = await open("/my-recipes")); st = await stored(p);
    const names = (await p.locator(".tile-name").allInnerTexts()).map((x) => x.trim());
    ok(st.meals.filter((m) => m.title === "Lentil stew").length === 1 && sig(st) === sig(base) && names.includes("Lentil stew"), "DT363 AC6: closed and opened, the recipe is there once and the rest as it was: " + names.join(", ") + " " + (sig(st) === sig(base)));
    kept = JSON.stringify(st);
    // ---- AC4: Link and Screenshot as before ----
    await p.locator(".ra-link").click(); await sleep(400);
    ok(await p.getByLabel(/link/i).first().count() === 1 && await p.locator(".rq, .rq-builder-line").count() === 0, "DT363 AC4: Link opens the link card, as Paste a link did");
    await ctx.close();
    ({ ctx, p } = await open("/my-recipes"));
    await p.locator(".ra-shot input[type=file]").setInputFiles({ name: "r.jpg", mimeType: "image/jpeg", buffer: fs.readFileSync(path.join(__dirname, "plate.jpg")) }); await sleep(900);
    ok(await p.locator("main img").count() > 0 && /screenshot|Read/i.test(await text(p, "main")), "DT363 AC4: Screenshot takes the picture in, as Use a screenshot did");
    await ctx.close();
    // ---- AC5: the long press on Recipes, from any tab ----
    ({ ctx, p } = await open("/today"));
    await hold(p, "recipes");
    const menu = p.locator(".recipe-add-menu");
    ok(await menu.count() === 1 && (await menu.locator(".recipe-add-tiles > *").allInnerTexts()).map((t) => t.trim()).join(" | ") === "New recipe | Screenshot | Link", "DT363 AC5: a long press on Recipes opens Add a recipe with the same three");
    const mb = await menu.boundingBox(), rb = await p.locator('.bottom-nav [data-nav="recipes"]').boundingBox(), ab = await menu.locator(".ra-arrow").boundingBox();
    ok(mb.y + mb.height <= rb.y && Math.abs((ab.x + ab.width / 2) - (rb.x + rb.width / 2)) < 6, "DT363 AC5: the menu stands above Recipes, its point on the icon");
    ok(/\/today/.test(p.url()), "DT363 AC5: the press itself opens nothing else");
    await menu.getByRole("button", { name: "Close" }).click(); await sleep(300);
    ok(await menu.count() === 0 && /\/today/.test(p.url()), "DT363 AC5: X closes it and nothing else happens");
    await hold(p, "recipes"); await p.mouse.click(30, 120); await sleep(300);
    ok(await menu.count() === 0 && /\/today/.test(p.url()), "DT363 AC5: a tap outside closes it and nothing else happens");
    await hold(p, "recipes"); await menu.locator(".ra-new").click(); await sleep(900);
    ok(/my-recipes/.test(p.url()) && /^New recipe\./.test(await text(p, ".rq-builder-line")), "DT363 AC5: New recipe in the menu opens the empty Recipe builder in Recipes");
    await ctx.close();
    ({ ctx, p } = await open("/plan")); const menu2 = p.locator(".recipe-add-menu");
    await hold(p, "recipes"); await menu2.locator(".ra-link").click(); await sleep(700);
    ok(/my-recipes/.test(p.url()) && await p.getByLabel(/link/i).first().count() === 1, "DT363 AC5: Link in the menu opens My recipes at the link card");
    await p.locator(".bottom-nav button").first().click(); await sleep(400);
    await p.locator('.bottom-nav [data-nav="recipes"]').click(); await sleep(700);
    ok(await menu2.count() === 0 && await p.locator(".recipe-add").count() === 1, "DT363 AC5: a short tap opens Recipes as now");
    await ctx.close();
    // ---- AC7: Srpski and German at 360 px ----
    for (const lang of ["sr-Latn", "de"]) {
      ({ ctx, p } = await open("/my-recipes", { lang, width: 360 }));
      const fit = await p.evaluate(() => { const ts = [...document.querySelectorAll(".recipe-add .recipe-add-tiles > *")]; return { n: ts.length, w: [...new Set(ts.map((t) => Math.round(t.getBoundingClientRect().width) + "x" + Math.round(t.getBoundingClientRect().height)))], over: ts.some((t) => t.scrollWidth > t.clientWidth + 1), h: Math.min(...ts.map((t) => t.getBoundingClientRect().height)), page: document.documentElement.scrollWidth > 360 }; });
      ok(fit.n === 3 && fit.w.length === 1 && !fit.over && fit.h >= 44 && !fit.page, `DT363 AC7 ${lang}: three tiles, one width, words fit: ` + JSON.stringify(fit));
      await hold(p, "recipes");
      const m = await p.evaluate(() => { const e = document.querySelector(".recipe-add-menu"); const r = e.getBoundingClientRect(); return { l: r.left, r: r.right, over: [...e.querySelectorAll(".recipe-add-tiles > *")].some((t) => t.scrollWidth > t.clientWidth + 1) }; });
      ok(m.l >= 0 && m.r <= 360 && !m.over, `DT363 AC7 ${lang}: the menu fits at 360 px: ` + JSON.stringify(m));
      await ctx.close();
    }
  } catch (e) { ok(false, "no error: " + e.message.slice(0, 300)); }
  ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join(" | ") : ""));
  await b.close(); server.kill();
  console.log(fail ? `${fail} FAILED` : "all ok");
  process.exit(fail ? 1 : 0);
})();
