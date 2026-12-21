// DT216 and DT217 v2 (0.3.56, board Stories163; Coach Milan 2 November 15:54 to 16:38, Go): a plate with flour or a raw egg is
// cooked and never gets the bowl steps; a recipe that kept the bowl steps gets new ones, and Lock the recipe keeps them. Cook
// mode keeps the whole step on top and reads it one move at a time under it: one food, or one action; Next and Back go move
// by move, the last move ticks the step. The AI is off here: the steps are written by hand, the moves made in code.
// Changed by DT385 (0.4.20, board Stories340; model 3.10): the steps are written in Recipe builder, from the Plate's Recipe row.
// Changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026, 22:19): the crêpes get their steps in the Plate's Steps card; Prepare it › keeps them with the recipe and opens the cook at once; the cook ends with How did the cooking go? and Cooked ›, which leads to Today; I ate it › logs the meal with its photo.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8"));
// B163 (0.3.189): these are basic foods (a pack read from a label would keep its capitals in a step)
const food = (id, name, calories, protein, carbs, fats, fiber) => ({ ...seed.foods[0], source: "Reference table", id, name, brand: "", calories, protein, carbs, fats, fiber, photo: undefined, photos: undefined, icon: "🍽️", barcode: undefined, table: undefined, places: [] });
const crepes = [[104, food("eg", "Eggs", 143, 12.6, 0.7, 9.5, 0)], [100, food("mi", "Milk 1.5%", 47, 3.4, 4.9, 1.5, 0)], [35, food("wf", "Wheat flour, white", 364, 10, 76, 1, 2.7)], [180, food("qu", "Quark, low fat", 67, 12, 4, 0.2, 0)], [81, food("ba", "Banana", 89, 1.1, 22.8, 0.3, 2.6)]].map(([g, f]) => ({ id: f.id, grams: g, locked: false, food: f }));
const g = (i) => `${i.grams} g ${i.food.name}`;
const BOWL = [`Put ${g(crepes[3])} in a bowl.`, `Add ${[0, 1, 2, 4].map((k) => g(crepes[k])).join(" and ")} and stir until it's one colour.`];
const bowlItems = [[160, food("c", "Chicken breast, raw", 120, 22.5, 0, 2.6, 0)], [80, food("r", "Basmati rice, dry", 356, 8.5, 78, 0.9, 1.3)], [120, food("s", "Spinach, fresh", 23, 2.9, 3.6, 0.4, 2.2)]].map(([gr, f]) => ({ id: f.id, grams: gr, locked: false, food: f }));
seed.items = []; seed.feedback = [];
seed.meals = [{ id: "m-cr", title: "Protein crepes", items: crepes, portion: 500, steps: BOWL, stepsFor: crepes.map((i) => i.food.name), way: "All in one", savedAt: "2026-11-02T10:00:00Z" },
  { id: "m-bowl", title: "Chicken rice bowl", items: bowlItems, portion: 360, steps: ["Cook [[i:r|rice]] 12 minutes.", "Fry [[i:c|chicken]] 6 minutes.", "Put [[i:r|rice]], [[i:c|chicken]] and [[i:s|spinach]] in a bowl and stir."], stepsFor: bowlItems.map((i) => i.food.name), savedAt: "2026-10-28T10:00:00Z" }];
const PORT = "3345", B = `http://127.0.0.1:${PORT}`;
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(B + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  const open = async (plate = {}) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message));
    await page.clock.install({ time: new Date("2026-11-02T12:00:00") });
    await page.addInitScript((s) => {
      if (!sessionStorage.getItem("seeded")) { localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); localStorage.setItem("chefmealan-cook-voice", "off"); sessionStorage.setItem("seeded", "1"); }
      window.__spoken = [];
      Object.defineProperty(window, "speechSynthesis", { value: { speak: (u) => { window.__spoken.push(u.text); queueMicrotask(() => u.onend && u.onend()); }, cancel: () => {}, getVoices: () => [] }, configurable: true });
      window.SpeechSynthesisUtterance = function (t) { this.text = t; };
      Object.defineProperty(navigator, "wakeLock", { value: { request: async () => ({ release: async () => {} }) }, configurable: true });
      delete window.SpeechRecognition; delete window.webkitSpeechRecognition;
    }, { ...seed, ...plate });
    await require("./adult.cjs")(page);
    await page.goto(B + "/plate"); await page.waitForTimeout(1200);
    return { ctx, page };
  };
  const store = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  try {
    // ---- DT216: the crêpes, a recipe that kept the bowl steps ----
    let { ctx, page } = await open({ items: structuredClone(crepes), title: "Protein crepes", plateAt: "2026-11-02T11:50:00" });
    const main = () => page.locator("main").textContent();
    ok(await page.getByRole("button", { name: "Prepare it ›", exact: true }).count() === 1 && await page.getByRole("button", { name: /^Prepare it$|Lock the recipe/ }).count() === 0, "DT312: the Plate's main step says Prepare it ›; no Prepare it");
    // changed by DT385 (0.4.20, board Stories340; model 3.10): the Plate has no steps. The steps are written in Recipe builder,
    // opened by the Plate's last row, Make a recipe › (a copy of the plate); its Prepare it opens the cook on that recipe
    ok(await page.locator(".plate-steps").count() === 0 && !/How do you want to eat it/.test(await main()), "flour and eggs: no Steps card on the Plate, never the bowl ways (DT385: the steps are written in Recipe builder)");
    await page.locator(".recipe-row .recipe-row-go").click(); await page.waitForTimeout(1200);
    ok(await page.locator(".rb-steps .st-field").count() === 1 && !/stir until it's one colour/.test(await main()), "DT385: Make a recipe › opens Recipe builder with the first step open; the bowl steps the recipe kept are not shown");
    await page.locator(".rb-steps .st-field").first().click();
    const lines = ["Whisk 104 g eggs and 100 g milk and 35 g flour until smooth.", "Heat a pan and cook thin crêpes, 2 minutes a side.", "Spread 180 g quark and 81 g banana on top and roll them up."];
    for (const [k, l] of lines.entries()) { await page.keyboard.type(l); if (k < lines.length - 1) { await page.keyboard.press("Enter"); await page.waitForTimeout(250); } }
    await page.locator(".step-head").first().click(); await page.waitForTimeout(600);
    ok(/Whisk 104 g eggs/.test(await page.locator(".rb-steps").textContent()) && await page.locator(".rb-steps .st-field").count() === 3, "DT385: the steps I wrote show in Recipe builder's steps editor");
    await page.locator(".rb-prepare").click(); await page.waitForTimeout(1200);
    let r = (await store(page)).meals.find((m) => m.fromPlate && m.title === "Protein crepes");
    ok(r && r.steps.length === 3 && /Whisk 104 g eggs/.test(r.steps[0]) && !r.way && (await store(page)).meals.find((m) => m.id === "m-cr").way === "All in one", "Prepare it keeps the new steps with the recipe made from the plate; the recipe that kept the bowl way stays as it was");
    // ---- DT217 v2: the whole step on top, the moves under it ----
    // DT312: the cook is open already: no Make page and no second Prepare it
    const cm = page.locator(".cook-mode"); await require("./ready.cjs")(page);
    ok(/Whisk 104 g eggs and 100 g milk and 35 g flour until smooth\./.test(await cm.locator(".cook-text").textContent()), "the whole step stays on top");
    ok(/READ ALOUD, ONE AT A TIME · 1 OF 4/.test(await cm.locator(".cook-moves-head").textContent()) && await cm.locator(".cook-move").count() === 4, "under it the moves: 1 of 4");
    ok(JSON.stringify(await cm.locator(".cook-move").allTextContents()) === JSON.stringify(["▶Add 104 g eggs.", "Add 100 g milk.", "Add 35 g flour.", "Whisk them until smooth."]), "one food a move, then the action: " + JSON.stringify(await cm.locator(".cook-move").allTextContents()));
    await cm.getByRole("button", { name: /Next/ }).click(); await page.waitForTimeout(200);
    ok(/2 OF 4/.test(await cm.locator(".cook-moves-head").textContent()) && await cm.locator(".cook-move.done").count() === 1 && /Add 100 g milk/.test(await cm.locator(".cook-move.on").textContent()), "Next: the next move; the one before ticked");
    await cm.getByRole("button", { name: /Back/ }).click(); await page.waitForTimeout(200);
    ok(/1 OF 4/.test(await cm.locator(".cook-moves-head").textContent()), "Back: the move before");
    for (let i = 0; i < 4; i++) { await cm.getByRole("button", { name: /Next/ }).click(); await page.waitForTimeout(150); }
    ok(await cm.locator(".cook-moves").count() === 0 && /Heat a pan/.test(await cm.locator(".cook-text").textContent()) && await cm.getByRole("tab", { name: "Step 1, done" }).count() === 1, "Next on the last move ticks step 1; step 2 has one move: the step itself");
    await cm.getByRole("button", { name: /Back/ }).click(); await page.waitForTimeout(200);
    ok(/4 OF 4/.test(await cm.locator(".cook-moves-head").textContent()), "Back from step 2 goes to step 1's last move");
    await cm.getByRole("tab", { name: /^Step 3/ }).click(); await page.waitForTimeout(200);
    ok(/1 OF 3/.test(await cm.locator(".cook-moves-head").textContent()) && await cm.getByRole("button", { name: /Next/ }).count() === 1, "a number button jumps to a step's first move; Next until its last move");
    await cm.getByRole("button", { name: /Next/ }).click(); await cm.getByRole("button", { name: /Next/ }).click(); await page.waitForTimeout(200);
    ok(/3 OF 3/.test(await cm.locator(".cook-moves-head").textContent()) && await cm.getByRole("button", { name: "Done ✓" }).count() === 1, "the last move of the last step says Done");
    await cm.getByRole("button", { name: "Done ✓" }).click(); await page.waitForTimeout(300);
    // DT222 (0.3.60, board Stories165): done leads to Eat: the meal's photo, big, then Cooked. Next: Eat; Make is a small link
    ok(/Done\. Enjoy your meal\./.test(await cm.locator(".cook-done").textContent()) && /^3 steps(, \d+ minutes?)?\. Now a photo of your plate, then eat\.$/.test(await cm.locator(".cook-done small").textContent()) && !/On Make: add photos/.test(await cm.textContent()), "DT222: done, the steps, and the next step; no paragraph: " + await cm.locator(".cook-done small").textContent());
    ok(await cm.locator(".cook-meal-take").count() === 1 && await cm.getByRole("button", { name: "Cooked ›" }).count() === 1 && await cm.getByRole("button", { name: "‹ Last step" }).count() === 1 && await cm.getByRole("button", { name: "Make: step photos and notes ›" }).count() === 0 && /How did the cooking go\?/.test(await cm.textContent()), "DT222, DT312: Photo of your meal, How did the cooking go?, Cooked ›, and ‹ Last step; the link to the Make page is gone");
    await cm.locator(".cook-meal-take").click(); await cm.locator(".pp-camera input").setInputFiles(path.resolve(__dirname, "plate.jpg")); await page.waitForTimeout(900);
    ok(await cm.locator(".cook-meal-shot img").count() === 1 && await cm.locator(".cook-meal-take").count() === 0 && /Take it again/.test(await cm.locator(".cook-meal-shot").textContent()), "DT222: the photo shows, Take it again under it");
    await cm.getByRole("button", { name: "Cooked ›" }).click(); await page.waitForTimeout(1500);
    ok(await page.locator(".cook-mode").count() === 0 && /Ready to eat/.test(await page.locator("body").innerText()) && /I ate it/.test(await page.locator("body").innerText()), "DT312, B177: Cooked › leads to Today, where the meal waits: Ready to eat, I ate it");
    await require("./cook-eat.cjs").ate(page);
    { const f = (await store(page)).feedback.find((x) => x.status === "eaten");
      ok(!!f && (f.hasPhoto || !!f.photo) && f.photoCount === 1, "DT222, DT312: I ate it › logs the meal with the photo taken in the cook"); }
    await ctx.close();
    // ---- a recipe's steps with food chips: the moves from the chips, the timer on its move ----
    ({ ctx, page } = await open());
    await page.locator("nav button").filter({ hasText: "Recipes" }).click(); await page.waitForTimeout(500);
    await page.locator(".recipe-tile").filter({ hasText: "Chicken rice bowl" }).first().click(); await page.waitForTimeout(500);
    await page.locator(".rq-steps").getByRole("button", { name: "Prepare it ›", exact: true }).click(); await page.waitForTimeout(900);
    const c2 = page.locator(".cook-mode"); await require("./ready.cjs")(page);
    ok(await c2.locator(".cook-moves").count() === 0 && await c2.getByRole("button", { name: /Start 12 min timer/ }).count() === 1, "step 1, one food: the step itself, with its timer");
    // DT223 (0.3.60, board Stories165): a step without a picture has Add a photo of this step; the photo is kept with the recipe
    ok(await c2.locator(".cook-add-pic").count() === 1 && /📷 Add a photo of this step/.test(await c2.locator(".cook-add-pic").textContent()), "DT223: a step without a picture: Add a photo of this step");
    await c2.locator(".cook-add-pic").click(); await c2.locator(".pp-camera input").setInputFiles(path.resolve(__dirname, "plate.jpg")); await page.waitForTimeout(1000);
    const kept = (await store(page)).meals.find((m) => m.id === "m-bowl");
    ok(await c2.locator(".cook-pic").count() === 1 && /Your photo · kept with the recipe/.test(await c2.locator(".cook-pic-label").textContent()) && /Add another photo/.test(await c2.locator(".cook-pic-label").textContent()) && await c2.locator(".cook-add-pic").count() === 0 && kept.stepPicMeta?.[0]?.by === "me", "DT223: the photo on top of its step, kept with the recipe; Add another photo (DT276 step 2)");
    await c2.getByRole("button", { name: /Next/ }).click(); await c2.getByRole("button", { name: /Next/ }).click(); await page.waitForTimeout(200);
    const mv = await c2.locator(".cook-move").allTextContents();
    ok(mv.length === 4 && /Add 80 g rice/.test(mv[0]) && /Add 160 g chicken/.test(mv[1]) && /Add 120 g spinach/.test(mv[2]) && /Put them in a bowl and stir\./.test(mv[3]), "step 3, three foods from the recipe's chips: Add each, then the action: " + JSON.stringify(mv));
    await ctx.close();
    ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.join(" | ") : ""}`);
  } catch (e) { ok(false, "walkthrough crashed: " + (e && e.message)); }
  await b.close(); server.kill();
  console.log(fail ? `${fail} failed` : "all ok");
  process.exit(fail ? 1 : 0);
})();
