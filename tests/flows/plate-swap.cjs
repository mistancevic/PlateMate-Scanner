// DT366 (0.4.10, board Stories328; Coach Milan, Go 13 December 2026, 00:53; product model 3.1): DT83's swap on the Plate,
// and Edit recipe and Write my own open it. AC1 Edit recipe opens the Plate as Recipe builder; AC2 Swap searches every food;
// AC3 the same energy first for the same food; AC4 the same weight first for another; AC5 the change line; AC6 Undo; AC7 the
// steps follow; AC8 amber past a fifth; AC9 Add right after a Remove asks under the food, the list stays open; AC10 a food of
// its own waits for its grams; AC11 a take-off with ✓ On plate is a Remove; AC12 Write my own; AC13 the page has no edit of
// its own; AC14 stored, the app closed and opened after Update my recipe; AC15 Srpski and German at 360 px. At 390 and 360.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Edit recipe opens Recipe builder, a screen of its own, which saves by itself. A food swapped, taken out or added makes a new recipe and Sarma stays as it was (R4). A recipe with no steps opens by Add steps › in the place of Write my own.
// Changed by DT397 (0.4.25, board Stories349, Coach Milan's Go, 25 December 2026, 09:27; product model 3.12, R4): the line over the foods is Chef Mealan's.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path"), fs = require("node:fs");
const PORT = "3648", U = `http://127.0.0.1:${PORT}`;
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8"));
seed.items = []; seed.feedback = [];
const ref = (id, name, kcal, protein, fats, carbs) => ({ id, name, brand: "", basis: "100g", calories: kcal, protein, fats, carbs, fiber: 0, readyToEat: false, source: "Reference table", notes: "", reviewedAt: "2026-10-01T08:00:00Z" });
// the sarma of tests/flows/recipe-swap.cjs, written with cooked rice, 8 sarmas; and a bowl with no steps
seed.meals = [{ id: "sarma", title: "Sarma", savedAt: "2026-10-01T08:00:00Z", makes: { n: 8, unit: "sarmas" }, portion: 219,
  items: [[ref("cab", "Cabbage, raw", 25, 1.3, 0.1, 3.3), 800], [ref("min", "Beef mince, 15 % fat, raw", 215, 18.6, 15, 0), 500], [seed.foods.find((x) => x.name === "Rice, cooked"), 300], [ref("oni", "Onion, raw", 40, 1.1, 0.1, 7.6), 150]].map(([food, g], i) => ({ id: "s" + i, food, grams: g, locked: true })),
  steps: ["Soften the [[i:s0|cabbage]] leaves in hot water.", "Mix the [[i:s1|beef mince]] with the [[i:s2|rice]] and the [[i:s3|onion]].", "Roll the leaves around the filling and simmer for an hour."] },
  { id: "bowl", title: "Chicken rice bowl", savedAt: "2026-10-02T08:00:00Z", portion: 450, items: [[seed.foods.find((x) => x.name === "Chicken breast, cooked"), 200], [seed.foods.find((x) => x.name === "Rice, cooked"), 250]].map(([food, g], i) => ({ id: "b" + i, food, grams: g, locked: true })), steps: [] }];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await sleep(500); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  const open = async (W = 390, lang) => {
    const ctx = await b.newContext({ viewport: { width: W, height: 1400 } }); const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
    await p.addInitScript(([s, lang]) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "profile" }));
      localStorage.setItem("chefmealan-region", "munich"); if (lang) localStorage.setItem("chefmealan-lang", lang); localStorage.setItem("seeded", "1"); }, [seed, lang]);
    await require("./adult.cjs")(p);
    await p.goto(U + "/my-recipes"); await sleep(1200); return { ctx, p };
  };
  const st = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  const txt = async (p, sel) => ((await p.locator(sel).first().textContent()) ?? "").replace(/\s+/g, " ");
  // a sideways drag from a point of the row that is not a button or a field (the row's name is a button)
  const swipe = async (p, name, dx) => { const row = p.locator(".swipe-fg").filter({ hasText: name }).first(); await row.evaluate((e) => e.scrollIntoView({ block: "center" })); await sleep(200);
    const pt = await row.evaluate((r, dx) => { const b = r.getBoundingClientRect(), xs = []; for (let x = b.left + 40; x < b.right - 20; x += 8) xs.push(x); if (dx < 0) xs.reverse(); for (const fy of [0.75, 0.5, 0.9, 0.3]) for (const x of xs) { const e = document.elementFromPoint(x, b.top + b.height * fy); if (e && r.contains(e) && !e.closest("input,button,img")) return { x, y: b.top + b.height * fy }; } return { x: b.left + 40, y: b.top + b.height / 2 }; }, dx);
    await p.mouse.move(pt.x, pt.y); await p.mouse.down(); await p.mouse.move(pt.x + dx / 3, pt.y, { steps: 4 }); await p.mouse.move(pt.x + dx, pt.y, { steps: 6 }); await p.mouse.up(); await sleep(700); };
  const grams = (p, name) => p.locator(".swipe").filter({ hasText: name }).first().locator("input[type=number]").inputValue();
  const step2 = async (p) => ((await p.getByRole("textbox", { name: "Step 2" }).textContent()) ?? "").replace(/\s+/g, " ");
  const toSarma = async (p) => { await p.getByText("Sarma", { exact: true }).last().click(); await sleep(900); await p.getByRole("button", { name: "Edit recipe" }).click(); await sleep(1300); };
  try {
    for (const W of (process.env.ONLY_LANG ? [] : [390, 360])) {
      const at = ` (${W} px)`;
      let { ctx, p } = await open(W);
      // ---- AC13 and AC1
      await p.getByText("Sarma", { exact: true }).last().click(); await sleep(900);
      ok(await p.locator(".rq-editing, .rq-find, .rq-makes").count() === 0 && await p.getByRole("button", { name: "Edit recipe" }).count() === 1, "DT366 AC13: the page has no edit of its own; Edit recipe is there" + at);
      await p.getByRole("button", { name: "Edit recipe" }).click(); await sleep(1300);
      let s = await st(p);
      ok(/\/recipe-builder/.test(p.url()) && s.builder?.door === "edit" && s.builder.recipeId === "sarma" && s.items.length === 4 && (s.steps ?? []).length === 3 && s.makes?.n === 8, "DT366 AC1: Edit recipe opens Recipe builder with Sarma's foods, steps and 8 sarmas" + at);
      ok(/Your recipe, kept for every time\. Changes go into the recipe\./.test(await txt(p, "main")), "DT385 AC19: the line says what the place is for" + at);
      const SARMA0 = JSON.stringify(s.meals.find((m) => m.id === "sarma"));
      // ---- AC2, AC3
      await swipe(p, "Rice", -120);
      const sheet = p.locator(".sheet");
      ok(await sheet.locator(".rq-find input").count() === 1 && /Swap Rice, cooked for/.test(await sheet.textContent()), "DT366 AC2: Swap opens the search of every food" + at);
      await sheet.locator(".rq-find input").fill("raw rice"); await sleep(400);
      ok(await sheet.locator(".rq-find-row", { hasText: "Rice, white, raw" }).count() === 1, "DT366 AC2: raw rice finds Rice, white, raw" + at);
      await sheet.locator(".rq-find-row", { hasText: "Rice, white, raw" }).click(); await sleep(300);
      const box = p.getByRole("group", { name: "In place of Rice, cooked" }), ways = await box.getByRole("button").allTextContents();
      ok(/^The same energy: 105 g Rice, white, raw$/.test(ways[0]) && /^The same weight: 300 g Rice, white, raw$/.test(ways[1]) && /The same food, raw or cooked/.test(await box.textContent()), "DT366 AC3: the same energy first, both with grams: " + ways.slice(0, 2).join(" | ") + at);
      await box.getByRole("button", { name: /^The same energy/ }).click(); await sleep(700);
      // ---- AC5, AC7
      ok(await p.locator(".sheet").count() === 0 && await grams(p, "Rice, white") === "105" && (await st(p)).items.every((i) => i.food.name !== "Rice, cooked"), "DT366 AC3: raw rice takes its place, 105 g" + at);
      let line = await txt(p, ".rq-change");
      ok(/Rice, white, raw is in Sarma now, in the place of Rice, cooked\./.test(line) && /One sarma: 216 to 215 kcal, 14 to 14 g protein, PD 6\.6 to 6\.5\./.test(line), "DT366 AC5: the line over the foods: " + line.slice(0, 140) + at);
      ok(/105 g rice/.test(await step2(p)) && /The steps follow/.test(line), "DT366 AC7: step 2 says 105 g rice: " + (await step2(p)).slice(0, 80) + at);
      // ---- AC6
      await p.locator(".rq-change").getByRole("button", { name: "Undo" }).click(); await sleep(600);
      ok(await grams(p, "Rice") === "300" && await p.locator(".rq-change").count() === 0 && /300 g rice/i.test(await step2(p)), "DT366 AC6: Undo takes it back, in the steps too" + at);
      // ---- AC4, AC8
      await swipe(p, "Beef mince", -120);
      await p.locator(".sheet .rq-find input").fill("chicken"); await sleep(400);
      await p.locator(".sheet .rq-find-row", { hasText: "Chicken breast, cooked" }).first().click(); await sleep(300);
      const box2 = p.getByRole("group", { name: "In place of Beef mince, 15 % fat, raw" });
      ok(/^The same weight: 500 g Chicken breast, cooked$/.test((await box2.getByRole("button").allTextContents())[0]) && /A different food/.test(await box2.textContent()), "DT366 AC4: a different food: the same weight first" + at);
      await box2.getByRole("button", { name: /^The same weight/ }).click(); await sleep(600);
      ok(await p.locator(".rq-change-big").count() === 0, "DT366 AC8: within a fifth: not amber" + at);
      await p.locator(".swipe").filter({ hasText: "Chicken breast" }).first().locator("input[type=number]").fill("1000"); await sleep(500);
      ok(await p.locator(".rq-change-big").count() === 1 && /More than a fifth apart/.test(await txt(p, ".rq-change")), "DT366 AC8: past a fifth: amber, and it says so" + at);
      await p.locator(".swipe").filter({ hasText: "Chicken breast" }).first().locator("input[type=number]").fill("500"); await sleep(400);
      // ---- AC9, AC10
      await swipe(p, "Onion", 120);
      ok(!(await st(p)).items.some((i) => i.food.name === "Onion, raw"), "DT366 AC9: Onion swiped off" + at);
      { const a = p.getByRole("button", { name: /Add foods/ }).first(); if (await a.count()) { await a.click(); await sleep(700); } } // open already in Recipe builder
      const search = p.getByPlaceholder("Search a food, like salmon"); if (await search.count()) { await search.first().fill("oats"); await sleep(600); }
      const oats = p.locator(".row-food").filter({ hasText: "Oats" }).first();
      await oats.locator(".row-add").click(); await sleep(800);
      const box3 = p.getByRole("group", { name: "In place of Onion, raw" });
      ok((await st(p)).items.some((i) => i.food.name === "Oats") && await box3.count() === 1 && /removed just now\?/.test(await box3.textContent()) && await box3.getByRole("button", { name: "No, a food of its own" }).count() === 1, "DT366 AC9: the oats are on at once, the question under them" + at);
      ok(await p.locator(".row-food").filter({ hasText: "Oats" }).locator(".row-add.pill-done").count() >= 1 && await p.getByPlaceholder("Search a food, like salmon").count() >= 1, "DT366 AC9: the list stays open, the oats ✓ Added in it (F1)" + at);
      await box3.getByRole("button", { name: "No, a food of its own" }).click(); await sleep(500);
      ok(await grams(p, "Oats") === "", "DT366 AC10: a food of its own has no grams" + at);
      await p.locator(".rb-done").click(); await sleep(500);
      ok(await p.locator(".rb-steps").count() === 1 && /Set the grams of Oats, or remove it\./.test(await txt(p, "main")) && (await st(p)).meals.find((m) => m.id === "sarma").items.length === 4 && (await st(p)).meals.find((m) => m.id === "sarma").items.some((i) => i.food.name === "Onion, raw"), "DT366 AC10: Done waits for the grams" + at);
      await p.locator(".swipe").filter({ hasText: "Oats" }).first().locator("input[type=number]").fill("40"); await sleep(400);
      // put the rice swap back, then update
      await swipe(p, "Rice", -120); await p.locator(".sheet .rq-find input").fill("raw rice"); await sleep(400);
      await p.locator(".sheet .rq-find-row", { hasText: "Rice, white, raw" }).click(); await sleep(300);
      await p.getByRole("group", { name: "In place of Rice, cooked" }).getByRole("button", { name: /^The same energy/ }).click(); await sleep(600);
      await p.locator(".rb-done").click(); await sleep(1200);
      // ---- AC14: stored, the app closed and opened
      await p.reload(); await sleep(1500);
      s = await st(p); const sar = s.meals.find((m) => m.basedOn?.id === "sarma");
      ok(s.meals.filter((m) => m.basedOn?.id === "sarma").length === 1 && JSON.stringify(s.meals.find((m) => m.id === "sarma")) === SARMA0, "R4: Sarma stays as it was, and one new recipe has the changes: " + sar?.title + at);
      ok(sar.items.map((i) => `${i.food.name} ${i.grams}`).join(" | ") === "Cabbage, raw 800 | Chicken breast, cooked 500 | Rice, white, raw 105 | Oats 40" && /\[\[i:[^|]*\|rice\]\]/.test(sar.steps[1]) && sar.items.some((i) => sar.steps[1].includes(i.id) && i.food.name === "Rice, white, raw"), "DT366 AC14: kept, the app closed and opened: " + sar.items.map((i) => `${i.food.name} ${i.grams}`).join(" | ") + at);
      await ctx.close();
      // ---- AC11: a take-off with ✓ On plate is a Remove
      ({ ctx, p } = await open(W)); await toSarma(p);
      { const a = p.getByRole("button", { name: /Add foods/ }).first(); if (await a.count()) { await a.click(); await sleep(700); } } // open already in Recipe builder
      const search2 = p.getByPlaceholder("Search a food, like salmon"); if (await search2.count()) { await search2.first().fill("rice"); await sleep(600); }
      const on = p.getByRole("button", { name: "Take Rice, cooked off the plate" });
      if (await on.count()) { await on.first().click(); await sleep(600); }
      ok(!(await st(p)).items.some((i) => i.food.name === "Rice, cooked"), "DT366 AC11: ✓ Added takes the rice off" + at);
      if (await search2.count()) { await search2.first().fill("oats"); await sleep(600); }
      await p.locator(".row-food").filter({ hasText: "Oats" }).first().locator(".row-add").click(); await sleep(800);
      ok(await p.getByRole("group", { name: "In place of Rice, cooked" }).count() === 1, "DT366 AC11: the next Add asks about the rice's place" + at);
      await ctx.close();
      // ---- AC12: Write my own
      ({ ctx, p } = await open(W)); await p.getByText("Chicken rice bowl", { exact: true }).last().click(); await sleep(900);
      await p.locator(".recipe-row").click(); await sleep(1300); // changed by DT401 (0.4.28, AC6, AC7): a meal with no steps opens on the Plate; Make a recipe › goes on in it
      s = await st(p);
      ok(/\/recipe-builder/.test(p.url()) && s.builder?.recipeId === "bowl" && s.meals.length === 2 && await p.getByRole("textbox", { name: "Step 1" }).count() === 1, "DT366 AC12: Make a recipe › (it was Write my own, then Add steps ›) opens Recipe builder on step 1" + at);
      await ctx.close();
    }
    // ---- AC15: Srpski and German at 360 px
    for (const lang of ["sr-Latn", "de"]) {
      const { ctx, p } = await open(360, lang);
      await p.locator(".recipe-tile").filter({ hasText: "Sarma" }).first().click(); await sleep(900);
      await p.locator("button.pill-wide").filter({ hasText: lang === "de" ? /bearbeiten/ : /zmeni|Izmeni|uredi|Uredi/ }).first().click().catch(() => {}); await sleep(1300);
      if (!/\/recipe-builder/.test(p.url())) { const s0 = await st(p); ok(false, `DT366 AC15: ${lang}: Edit recipe did not open Recipe builder`); await ctx.close(); continue; }
      await swipe(p, /Rice|Reis|Pirina/, -120); await p.locator(".sheet .rq-find input").fill("raw rice"); await sleep(400);
      await p.locator(".sheet .rq-find-row").filter({ hasText: /Rice, white, raw|Pirinač|Reis/ }).first().click(); await sleep(300);
      const fits1 = await p.evaluate(() => [...document.querySelectorAll(".sheet .rq-swap, .sheet .rq-swap *")].every((e) => e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).overflow === "visible") && document.querySelector(".sheet").getBoundingClientRect().right <= innerWidth + 1);
      await p.locator(".sheet .rq-swap button.pill").first().click(); await sleep(600);
      const fits2 = await p.evaluate(() => { const c = document.querySelector(".rq-change"); return !!c && c.getBoundingClientRect().right <= innerWidth + 1 && [...c.querySelectorAll("*")].every((e) => e.getBoundingClientRect().right <= innerWidth + 1); });
      ok(fits1 && fits2, `DT366 AC15: ${lang} at 360 px: the choice and the change line fit`);
      await ctx.close();
    }
    ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.slice(0, 2).join("; ") : ""));
  } catch (e) { ok(false, "walkthrough error: " + e.message.split("\n")[0]); }
  await b.close(); server.kill();
  console.log(fail ? `${fail} FAILED` : "all ok"); process.exit(fail ? 1 : 0);
})();
