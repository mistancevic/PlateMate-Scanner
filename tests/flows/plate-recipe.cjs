// DT364 B (0.3.219, board Stories320; Coach Milan, Go 4 December 2026, 13:03 and 15:24; product model 1.9): the Plate builds
// recipes. A plate with steps is a recipe: the Steps card holds Makes [ ] portions, each portion's numbers and the steps, and
// the end is Save to My recipes and Prepare it ›; for a recipe of mine changed, Update my recipe or Save as a new one (R4).
// A plate with steps not saved is a Draft in My recipes. Edit recipe, Prep steps and a draft's card open the Plate.
// AC2 the photo, AC4 steps and portions, AC5 one portion, AC6 the draft, AC7 the doors, AC10 a plate with foods asks first,
// AC13 stored data (the app closed and opened after every write), AC14 Srpski and German at 360 px.
// SHOTS=<dir> keeps pictures.
// Changed by story DT379 (0.4.14, board Stories332; Coach Milan, Go 15 December 2026, 16:46): a door with foods on the Plate opens at once;
// the plate before is kept in My recipes as a Draft.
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
  const stepsCard = (p) => p.locator(".plate-steps");
  const tab = async (p, name) => { if (name === "Plate") return require("./chef.cjs").toPlate(p, 900); /* changed by DT370 */ await p.locator("nav button").filter({ hasText: name }).click(); await sleep(900); };
  try {
    // ---- AC4: steps on a plate with foods make it a recipe ----
    let { ctx, p } = await open("/plate", { plate: bowl });
    ok(await stepsCard(p).count() === 1 && await p.locator(".ps-makes").count() === 0, "AC4: a cooked plate has the Steps card as now, with no Makes before a step");
    ok(await p.locator(".plate-own-photo .photo-add-row").count() === 1, "AC2: the Plate has one row Add a photo under its name");
    await stepsCard(p).getByRole("button", { name: "Write my own" }).click(); await sleep(300);
    await p.locator(".own-steps textarea").fill("Brown the onion in the oil.\nAdd the chicken in pieces, 6 minutes.\nAdd the rice and twice its water, 15 minutes covered.");
    await p.getByRole("button", { name: "Keep my steps" }).click(); await sleep(900);
    ok(await p.locator(".ps-makes").count() === 1 && /Makes/.test(await p.locator(".ps-makes").innerText()) && await stepsCard(p).locator(".st-field").count() === 3, "AC4: the Steps card holds Makes [ ] servings and the three steps, in the steps editor");
    let end = (await p.locator(".plate-end-recipe").innerText()).replace(/\s+/g, " ");
    ok(/Save to My recipes/.test(end) && /Prepare it ›/.test(end), "AC4: the end under it reads Save to My recipes and Prepare it ›: " + end);
    ok(await p.locator(".plate-end-live, .plate-end:not(.plate-end-recipe)").count() === 0, "AC4: the plate's own end is not there twice");
    // ---- AC5: Makes 4, each portion ----
    await p.locator(".ps-makes input").fill("4"); await sleep(700);
    const each = (await p.locator(".ps-each").innerText()).trim();
    let s = await st(p);
    const kcal = Math.round((600 * chicken.calories + 300 * rice.calories + 20 * 884) / 100), prot = Math.round((600 * chicken.protein + 300 * rice.protein) / 100);
    ok(each === `Each serving: ${Math.round(kcal / 4).toLocaleString("en-GB")} kcal · ${Math.round(prot / 4)} g protein`, `AC5: Each portion: its energy and protein: ${each}`);
    ok(/This plate|As it stands/.test(await p.locator(".readout").first().innerText()) && new RegExp(kcal.toLocaleString("en-GB")).test(await p.locator(".readout").first().innerText()), "AC5: the PD card shows the whole plate: " + kcal);
    const txt = await main(p);
    ok(!/is an ingredient, not a food/.test(txt) && !/is over a portion of/.test(txt) && await p.locator(".gate-big").count() === 0, "AC5: no ingredient warning for the oil and no portion limit");
    ok(JSON.stringify(s.steps) === JSON.stringify(["Brown the onion in the oil.", "Add the chicken in pieces, 6 minutes.", "Add the rice and twice its water, 15 minutes covered."]) && s.makes?.n === 4, "AC13: the steps and Makes are the plate's, saved in the moment");
    // ---- AC6: the draft in My recipes ----
    let draft = s.meals.find((m) => m.draft);
    ok(draft && draft.steps.length === 3 && draft.makes?.n === 4 && draft.items.length === 3 && s.draftId === draft.id, "AC6: a plate with steps not saved is a draft in My recipes, with its foods, steps and Makes");
    await shot(p, "steps");
    await reopen(p, "/my-recipes");
    let tile = p.locator(".recipe-tile-draft");
    ok(await tile.count() === 1 && (await tile.locator(".tile-draft-tag").innerText()).trim() === "Draft", "AC6, AC13: after the app is opened again the draft's card is in My recipes, Draft on its picture");
    const tag = await tile.locator(".tile-draft-tag").boundingBox(), tb = await tile.boundingBox();
    ok(tag && tb && tb.x + tb.width - (tag.x + tag.width) <= 16 && tag.y - tb.y <= 16, "AC6: Draft stands in the top right corner of the picture");
    ok(/3 foods, 3 steps · Finish it on the Plate/.test(await tile.innerText()), "AC6: its line: 3 foods, 3 steps · Finish it on the Plate");
    await shot(p, "draft-card");
    // a new plate does not remove it
    await tab(p, "Plate"); await p.getByRole("button", { name: /Empty plate/ }).first().click(); await sleep(300); await p.getByRole("button", { name: /Sure\? Empty it|Tap again to empty/ }).first().click(); await sleep(900);
    s = await st(p);
    ok(s.items.length === 0 && !s.steps && !s.draftId && s.meals.filter((m) => m.draft).length === 1, "AC6: a new plate does not remove the draft; the plate lets go of its steps");
    ok(await p.locator(".ps-makes").count() === 0 && await p.locator(".plate-end-recipe").count() === 0, "AC6: the new plate is not a recipe");
    // the whole card opens it on the Plate
    await tab(p, "Recipes"); await p.locator(".recipe-tile-draft").click(); await sleep(1200);
    ok(/\/plate/.test(p.url()) && /Your draft from My recipes\. Finish it, then Save to My recipes\./.test(await main(p)) && (await st(p)).items.length === 3, "AC6: a tap on the card opens the draft on the Plate, with its line");
    ok(await stepsCard(p).locator(".st-field").count() === 3 && await p.locator(".ps-makes input").inputValue() === "4", "AC6: the Steps card is open with its steps and Makes 4");
    // Save to My recipes takes Draft off
    await p.locator(".plate-end-recipe .rb-save").click(); await sleep(900);
    s = await st(p);
    const saved = s.meals.find((m) => m.id === draft.id);
    ok(saved && !saved.draft && saved.makes?.n === 4 && saved.steps.length === 3 && s.meals.filter((m) => m.draft).length === 0, "AC6: Save to My recipes takes Draft off; the recipe saved makes 4");
    end = (await p.locator(".plate-end-recipe").innerText()).replace(/\s+/g, " ");
    ok(/Saved in My recipes/.test(end) && /Prepare it ›/.test(end), "AC4: once saved the end says Saved in My recipes, and Prepare it › stays: " + end);
    await reopen(p, "/my-recipes");
    ok(await p.locator(".recipe-tile-draft").count() === 0 && await p.locator(".tile-name").filter({ hasText: /^Chicken/ }).count() === 1, "AC13: opened again, the recipe is in My recipes once, no longer a draft");
    await ctx.close();

    // ---- R4 on the Plate: the saved recipe changed there asks Update my recipe or Save as a new one ----
    // (Edit recipe on a recipe's page keeps the page's own edit for now: Coach Milan 4 December, DT83's swap is not on the Plate yet)
    ({ ctx, p } = await open("/plate", { plate: bowl }));
    await stepsCard(p).getByRole("button", { name: "Write my own" }).click(); await sleep(300);
    await p.locator(".own-steps textarea").fill("Brown the chicken.\nAdd the rice."); await p.getByRole("button", { name: "Keep my steps" }).click(); await sleep(900);
    await p.locator(".ps-makes input").fill("2"); await sleep(500);
    await p.locator(".plate-end-recipe .rb-save").click(); await sleep(900);
    s = await st(p);
    const mine = s.meals.find((m) => !m.draft && m.id !== "m-omelette");
    ok(mine && s.builder?.door === "edit" && s.builder.recipeId === mine.id, "R4: once saved, the plate is that recipe of mine");
    await stepsCard(p).locator(".st-add").click(); await sleep(300); await p.keyboard.type("Serve warm."); await p.locator(".ps-makes input").click(); await sleep(800);
    end = (await p.locator(".plate-end-recipe").innerText()).replace(/\s+/g, " ");
    ok(/Update my recipe/.test(end) && /Save as a new one/.test(end) && /Prepare it ›/.test(end), "R4, R6: changed, the end asks Update my recipe or Save as a new one, and Prepare it › stays: " + end);
    await reopen(p, "/plate");
    ok((await st(p)).steps?.length === 3 && /Update my recipe/.test(await p.locator(".plate-end-recipe").innerText()), "AC13: opened again, the change is still on the Plate");
    await p.locator(".rb-update").click(); await sleep(900);
    s = await st(p);
    ok(s.meals.find((m) => m.id === mine.id).steps.length === 3 && s.meals.filter((m) => !m.draft).length === 2, "R4: Update my recipe changes the recipe; no second one");
    await p.locator(".ps-makes input").fill("3"); await sleep(500);
    await p.locator(".rb-save-new").click(); await sleep(900);
    s = await st(p);
    const nw = s.meals.find((m) => m.id !== mine.id && m.id !== "m-omelette");
    ok(nw && nw.makes?.n === 3 && nw.basedOn?.id === mine.id && s.meals.find((m) => m.id === mine.id).makes.n === 2, "R4: Save as a new one adds a recipe; the one I edited stays as it was");
    await reopen(p, "/my-recipes");
    s = await st(p);
    ok(s.meals.length === 3 && s.meals.filter((m) => m.draft).length === 0, "AC13: opened again: three recipes, each once, no draft");
    await shot(p, "r4");
    await ctx.close();

    // ---- AC7 and AC2: Prep steps on a dish of My meals ----
    ({ ctx, p } = await open("/my-recipes?list=meals"));
    await p.locator(".dish-tile").filter({ hasText: "Skyr oats" }).first().click(); await sleep(900);
    await p.locator(".dish-prep-steps").click(); await sleep(1200);
    s = await st(p);
    ok(/\/plate/.test(p.url()) && s.builder?.door === "prep" && s.items.length === 2 && !!s.platePhoto, "AC7: Prep steps opens the Plate with the dish's foods and its photo");
    ok(/From my meal Skyr oats, eaten 2 times\. Write its steps and how many servings it makes\./.test(await main(p)), "AC7: the door's line");
    ok(await p.locator(".plate-own-photo .photo-shown img").count() === 1 && await p.locator(".plate-own-photo .photo-add-row").count() === 0, "AC2: the dish's photo shows, 4:3");
    const ph = await p.locator(".plate-own-photo .photo-shown img").boundingBox();
    ok(ph && Math.abs(ph.width / ph.height - 4 / 3) < 0.02, "AC2: the photo is 4:3: " + (ph && Math.round(ph.width) + "x" + Math.round(ph.height)));
    ok(await stepsCard(p).locator(".st-field").count() === 1 && await p.locator(".ps-makes input").inputValue() === "", "AC7: the Steps card is open: Makes [ ] servings and the first step to write");
    end = (await p.locator(".plate-end-recipe").count()) ? await p.locator(".plate-end-recipe").innerText() : "";
    ok(/Save to My recipes/.test(end) && !/Prepare it/.test(end) && await p.locator(".plate-end-live, .prepare-it.pill-primary").count() === 0, "AC7: the end is Save to My recipes; Prepare it waits for a step: " + end);
    await shot(p, "prep-steps");
    await stepsCard(p).locator(".st-field").first().click(); await p.keyboard.type("Stir the oats into the skyr."); await p.locator(".ps-makes input").click(); await sleep(600);
    await p.locator(".ps-makes input").fill("1"); await sleep(600);
    s = await st(p);
    draft = s.meals.find((m) => m.draft);
    ok(draft && draft.fromMeal?.key && draft.title === "Skyr oats" && (draft.photoSigs ?? []).some(Boolean), "AC6: the dish with a step is a draft in My recipes, with the dish's photo");
    await p.locator(".rb-save").click(); await sleep(900);
    s = await st(p);
    const fromDish = s.meals.find((m) => m.id === draft.id);
    ok(fromDish && !fromDish.draft && fromDish.steps.length === 1 && (fromDish.photoSigs ?? []).some(Boolean), "AC2: on Save the plate's photo is the recipe's photo");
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
    ok(await p.locator(".plate-ask").count() === 0 && /You opened Oat pancake to edit, so this is a new plate\./.test(await main(p)), "AC10, changed by DT379: no question first; the message says what I opened");
    s = await st(p);
    ok(s.draftId === "m-draft" && s.items.length === 2 && s.meals.length === 3 && s.meals.some((m) => m.draft && m.id !== "m-draft" && m.items.length === 2) && s.oldPlate?.made === true, "AC10: the draft is on the Plate, and the plate before is kept in My recipes");
    await ctx.close();

    // ---- AC14: Srpski and German at 360 px ----
    for (const lang of ["sr-Latn", "de"]) {
      ({ ctx, p } = await open("/plate", { lang, width: 360, plate: bowl }));
      await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); s.steps = ["Korak jedan.", "Korak dva."]; s.makes = { n: 4, unit: "portions" }; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); });
      await reopen(p, "/plate");
      const fit = await p.evaluate(() => [".ps-makes", ".ps-each", ".plate-end-recipe .rb-save", ".plate-end-recipe .rb-prepare", ".plate-own-photo .photo-add-row"].map((sel) => { const e = document.querySelector(sel); if (!e) return `${sel}: missing`;
        const r = e.getBoundingClientRect(); return r.right <= innerWidth && r.left >= 0 && e.scrollWidth <= e.clientWidth + 1 ? "" : `${sel}: cut (${e.innerText.trim()})`; }).filter(Boolean));
      ok(fit.length === 0, `AC14: ${lang} at 360 px: Makes, Each portion, Save, Prepare it and Add a photo fit: ` + fit.join(" | "));
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `AC14: ${lang} at 360 px: nothing scrolls sideways`);
      await reopen(p, "/my-recipes");
      const t = await p.locator(".recipe-tile-draft").evaluate((e) => { const a = e.querySelector(".tile-draft-tag").getBoundingClientRect(), l = e.querySelector(".tile-draft-line"); return { inside: a.right <= e.getBoundingClientRect().right, line: l.scrollWidth <= l.clientWidth + 1, text: l.innerText }; });
      ok(t.inside && t.line, `AC14: ${lang} at 360 px: the draft's card fits: ${t.text}`);
      await ctx.close();
    }
    ok(errs.length === 0, "no page errors: " + errs.join(" | "));
  } catch (e) { ok(false, "the walkthrough ran to the end: " + e.message); }
  await b.close(); server.kill(); process.exit(fail ? 1 : 0);
})();
