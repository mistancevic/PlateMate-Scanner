// DT211 v9, DT212 v4 and DT214 v2 (0.3.53, boards Stories158, Stories159 and Stories162; Coach Milan 2 November 12:52 to
// 12:54, all as proposed, Go): one cook, from Prepare it to how it carried you. Prepare it sits in the recipe's Steps
// block and opens cook mode; Make has + Photo on each step, the final photo and How did the cooking go?, Chef Mealan's line;
// leaving keeps everything and a strip says where it stands; coming back, Chef Mealan asks to go on; Eat asks how much and
// how it tasted; 30 minutes on, the last answer closes the cook. A plate from earlier asks Did you eat it?, alone; Save for
// later waits at the top of the Plate with Continue; Prepare it never adds to a plate; a food while cooking asks where it goes.
// Changed by story DT313 (0.3.159, board Stories250; Coach Milan, Go 18 November 15:56): check 10 reads the question a
// recipe gets now, on the photo's screen: the question is the line under Chef Mealan's, and the two buttons are as before.
// 0.3.157 (DT308, the meal model; Coach Milan, Go 18 November 11:14), changed by the story: no meal is guessed, so Save on Eat asks for the meal; this walkthrough taps the marked one (eat-save.cjs).
// changed by DT349 (0.3.193, AC9): Change it first is Put it on the Plate, in What do you do with it?
// Changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026, 22:19): the cook is the whole of making it: the ticks and step photos are made in the cook, closing it leads to Today, Go on › opens it again with no question, it ends with Cooked ›, and the meal is logged by I ate it › on Today with the taste and the words given on its page (How was it? ›). The bar, the Make page and the Eat page are gone.
// Changed by DT364 A (0.3.218; Coach Milan 4 December 14:07, Go): an empty plate shows the grey PD card (.pd-empty) under On your plate, with Add a food to see its PD and numbers, in place of the drawn plate and Nothing on your plate yet.; Today's draft line says Finish it ›.
// Changed by story DT379 (0.4.14, board Stories332; Coach Milan, Go 15 December 2026, 16:46): a plate from yesterday opens as I left it, with
// one line; Prepare it and Put it on the Plate ask nothing.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Put it on the Plate left the page of a recipe opened from Recipes; the recipe goes on the Plate from a slot of Today (on-plate.cjs). The page has no notes on step photos and no grey Prepare it: with no steps, the empty Steps block and Add steps ›.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8"));
// B163 (0.3.189): basic foods (a pack read from a label keeps its capitals in a step)
const food = (id, name, calories, protein, carbs, fats, fiber) => ({ ...seed.foods[0], source: "Reference table", id, name, brand: "", calories, protein, carbs, fats, fiber, photo: undefined, photos: undefined, icon: "🍽️", barcode: undefined, table: undefined, places: [] });
const items = [[160, food("c", "Chicken breast, raw", 120, 22.5, 0, 2.6, 0)], [80, food("r", "Basmati rice, dry", 356, 8.5, 78, 0.9, 1.3)], [120, food("s", "Spinach, fresh", 23, 2.9, 3.6, 0.4, 2.2)], [8, food("o", "Olive oil", 884, 0, 0, 100, 0)]].map(([g, f]) => ({ id: f.id, grams: g, locked: false, food: f }));
const STEPS = ["Rinse [[i:r|rice]] and cook it 12 minutes.", "Cut [[i:c|chicken]] into strips.", "Fry the chicken in [[i:o|olive oil]] 6 minutes.", "Add [[i:s|spinach]] and stir 2 minutes."];
const skyr = food("k", "Skyr, natural", 63, 11, 4, 0.2, 0), peas = food("p", "Peas, green", 81, 5.4, 14.5, 0.4, 5.7);
seed.items = []; seed.feedback = [];
seed.foods = [...seed.foods.filter((f) => f.id !== "k" && f.id !== "p"), skyr, peas];
seed.meals = [{ id: "m-bowl", title: "Chicken rice bowl", items, portion: 368, steps: STEPS, stepsFor: items.map((i) => i.food.name), savedAt: "2026-10-28T10:00:00Z" },
  { id: "m-nos", title: "Skyr bowl", items: [{ id: "k", grams: 250, locked: false, food: skyr }], portion: 250, savedAt: "2026-10-28T10:00:00Z" }];
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const PORT = "3344", B = `http://127.0.0.1:${PORT}`;
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(B + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  const open = async (plate = {}, time = "2026-11-02T12:00:00") => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message));
    await page.clock.install({ time: new Date(time) });
    await page.addInitScript((s) => {
      if (!sessionStorage.getItem("seeded")) { localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); sessionStorage.setItem("seeded", "1"); }
      const synth = { speak: () => {}, cancel: () => {}, getVoices: () => [] };
      Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
      window.SpeechSynthesisUtterance = function (t) { this.text = t; };
      Object.defineProperty(navigator, "wakeLock", { value: { request: async () => ({ release: async () => {} }) }, configurable: true });
      delete window.SpeechRecognition; delete window.webkitSpeechRecognition;
    }, { ...seed, ...plate });
    await require("./adult.cjs")(page);
    await page.goto(B + "/"); await page.waitForTimeout(900);
    return { ctx, page };
  };
  const nav = (page, t) => t === "Plate" ? require("./chef.cjs").toPlate(page, 0) /* changed by DT370 */ : page.locator("nav button").filter({ hasText: t }).first().click();
  const store = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  const toRecipe = async (page, t = "Chicken rice bowl") => { await nav(page, "Recipes"); await page.waitForTimeout(500); await page.locator(".recipe-tile").filter({ hasText: t }).first().click(); await page.waitForTimeout(600); };
  try {
    // ---- 1. the recipe: one Prepare it, in the Steps block; grey with why when there are no steps ----
    let { ctx, page } = await open();
    await toRecipe(page);
    const steps = page.locator(".rq-steps");
    ok(await steps.getByRole("button", { name: "Prepare it ›", exact: true }).count() === 1, "Prepare it sits at the end of the Steps block");
    ok(/4 steps, read aloud\. Say next, back or repeat\. A second phone can show them\./.test(await steps.textContent()), "its line says what it does");
    ok(await page.getByRole("button", { name: "Cook it as written" }).count() === 0, "Cook it as written is gone");
    ok(await page.locator(".rq .plan-block").count() === 1 && await page.getByRole("button", { name: "Put it on the Plate" }).count() === 0, "DT385 AC10: the Plan block is there, in the place of Put it on the Plate");
    ok(!/Photos for the steps/.test(await steps.textContent()) && await steps.locator(".rq-step-pic").count() === 0 && await steps.getByRole("button", { name: /Add photos to the steps/ }).count() === 0, "no + slots on the recipe, no note and no Add photos to the steps (DT385 AC11, AC17)");
    ok(!/No picture yet|Draw a picture|\+ Picture/.test(await page.locator("main").textContent()), "Photo is the one word: no Picture on the recipe");
    await toRecipe(page, "Skyr bowl");
    ok(await page.locator(".rq-steps").getByRole("button", { name: /^Prepare it/ }).count() === 0 && /Your steps go here\./.test(await page.locator(".rq-steps").textContent()) && await page.locator(".rq-steps .rb-add-steps").count() === 1, "no steps: no Prepare it to tap; the empty Steps block with Add steps › (DT385 AC17, AC18; it was grey, with why)");
    // ---- 2. Prepare it opens cook mode; Make keeps every tick and photo ----
    await toRecipe(page);
    await steps.getByRole("button", { name: "Prepare it ›", exact: true }).click(); await page.waitForTimeout(1200);
    ok(await page.locator(".cook-mode").count() === 1, "Prepare it opens cook mode, the steps read aloud");
    const main = () => page.locator("main").textContent();
    // changed by DT312 (0.3.201, board DT312): the cook is the whole of it. No Prep, Make, Eat bar and no Make page under the
    // cook: the ticks and the step photos are made in the cook itself
    const CE = require("./cook-eat.cjs"), cm = page.locator(".cook-mode");
    ok(await page.locator(".phase-bar").count() === 0 && await page.locator(".mk-check").count() === 0, "DT312: no Prep, Make, Eat bar, and no Make page with ticks under the cook");
    { const only = cm.getByRole("button", { name: "Buttons only" }); if (await only.count()) { await only.first().click(); await page.waitForTimeout(300); } }
    await cm.locator(".cook-ready").getByRole("button", { name: "Step 1 ›" }).first().click(); await page.waitForTimeout(400);
    await cm.getByRole("button", { name: /^Next ›$/ }).click(); await page.waitForTimeout(400);
    await cm.locator(".cook-add-pic").click(); await cm.locator(".pp-camera input").setInputFiles({ name: "s.png", mimeType: "image/png", buffer: PNG }); await page.waitForTimeout(800);
    ok(await cm.locator("img.cook-pic").count() === 1, "the photo shows on its step, in the cook");
    await cm.getByRole("button", { name: /^Next ›$/ }).click(); await page.waitForTimeout(400);
    let st = await store(page);
    ok(st.cook && st.cook.inView && st.cook.ui.ticks.length === 2 && Object.keys(st.cook.ui.stepPhotos).length === 1 && st.cook.recipeId === "m-bowl", "the cook keeps the ticks and the photo from the first tap");
    ok(st.meals.find((m) => m.id === "m-bowl").stepPicMeta?.[1]?.by === "me", "the step photo is the recipe's step photo, the step had none");
    // ---- 3. leave: the Plate is free, the strip says where it stands ----
    await cm.getByRole("button", { name: "✕ Close" }).click(); await page.waitForTimeout(1200);
    // changed by DT379 (AC8): Close leads back to the recipe's page, where the cook was started; Today says where it stands
    ok(/\/my-recipes/.test(page.url()) && await page.locator(".cook-mode").count() === 0, "DT379 AC8: Close leads back to the recipe");
    await nav(page, "Today"); await page.waitForTimeout(700);
    // changed by DT373 (0.4.7, board Stories325): on Today the cook is in Today's meals: its meal's row, or its line
    const onToday = ".cook-strip, .open-cook, .today-row.next-cook";
    ok(/Cooking now(\s·\s)?Chicken rice bowl · step 3 of 4|Chicken rice bowl\s*Cooking now · step 3 of 4/.test(await page.locator(onToday).first().textContent()), "DT312: Today: Cooking now, the dish, the step");
    const goal = await page.locator("section.plan").boundingBox(), strip = await page.locator(onToday).first().boundingBox();
    ok(strip.y > goal.y + goal.height - 1, "the strip sits under the My goal block, never above the title");
    await nav(page, "Plate"); await page.waitForTimeout(700);
    st = await store(page);
    ok(st.items.length === 0 && st.cook.plate.items.length === 4, "the Plate is free; the dish waits with the cook");
    ok(/Add a food to see its PD and numbers/.test(await main()) && await page.locator(".cook-strip, .open-cook").count() === 1, "the Plate is empty, with the cook's strip"); // DT308 (0.3.154): What are you craving? is gone from the page
    // ---- 4. a food while cooking asks where it goes ----
    await (await require("./more.cjs")(page)).fill("Skyr"); await page.waitForTimeout(400); // DT308 (0.3.154, board Stories236): a food of yours is found in From the list
    await page.locator(".rows .row-food").filter({ hasText: "Skyr, natural" }).first().getByRole("button", { name: /Add/ }).click(); await page.waitForTimeout(700);
    ok(/You are cooking Chicken rice bowl\. Shall I use this skyr in it, put it on the Plate, or keep it in your foods\?/.test(await main()), "Chef Mealan asks: use it in the dish, put it on the Plate, or keep it in your foods");
    await page.getByRole("button", { name: "Use it in Chicken rice bowl" }).click(); await page.waitForTimeout(900);
    ok(/what does it replace in Chicken rice bowl, or does it add to it\?/.test(await main()) && await page.locator(".cook-mode").count() === 0, "Use it: what it replaces, or Add it");
    await page.getByRole("button", { name: "In place of spinach" }).click(); await page.waitForTimeout(900);
    { let all = ""; for (const b1 of await cm.locator(".cook-step-btn").all()) { await b1.click(); await page.waitForTimeout(200); all += " " + await cm.innerText(); }
      ok(await cm.count() === 1 && /120 g skyr/i.test(all), "DT312: the cook goes on, and its steps follow: the skyr in the spinach's place"); } // B163: the seed's skyr is a pack, its capital stays
    await cm.getByRole("button", { name: "✕ Close" }).click(); await page.waitForTimeout(1200);
    // ---- 5. coming back: Go on opens the cook where it was left ----
    await nav(page, "Recipes"); await page.waitForTimeout(500);
    ok(await page.locator(".cook-strip, .open-cook").count() === 0, "no strip on Recipes (Coach Milan 19:00: Today and the Plate only)");
    await nav(page, "Plan"); await page.waitForTimeout(500);
    ok(await page.locator(".cook-strip, .open-cook").count() === 0, "no strip on Plan either");
    await nav(page, "Today"); await page.waitForTimeout(500);
    await page.locator(".cook-strip .cs-main, .open-cook .open-go").click(); await page.waitForTimeout(1200);
    st = await store(page);
    ok(await cm.count() === 1 && st.cook.ui.ticks.length === 2 && Object.keys(st.cook.ui.stepPhotos).length === 1, "DT312: Go on › opens the cook again, with no question between; the ticks and the photo are all there");
    await cm.getByRole("button", { name: "✕ Close" }).click(); await page.waitForTimeout(1000);
    await nav(page, "Today"); await page.waitForTimeout(500); // changed by DT379: Close leads back to the recipe
    await page.reload(); await page.waitForTimeout(1200);
    await page.locator(".cook-strip .cs-main, .open-cook .open-go").first().click(); await page.waitForTimeout(1200);
    ok(await cm.count() === 1 && (await store(page)).cook.ui.ticks.length === 2, "the app closed and opened again: nothing lost");
    // ---- 6. Cooked, then I ate it on Today, then How was it? ----
    await CE.toEnd(page);
    ok(/How did the cooking go\?/.test(await cm.innerText()) && (await cm.locator(".cook-to-eat").innerText()).trim() === "Cooked ›", "DT312: the cook ends with How did the cooking go? and Cooked ›");
    await CE.cooked(page);
    ok(/Ready to eat|Cooked, ready to eat/.test(await page.locator("body").innerText()) && (await store(page)).feedback.length === 0, "DT312: Cooked › leads to Today, where the meal waits; nothing is logged yet");
    await CE.ate(page);
    // DT225 v2 (0.3.61, board Stories166): your words go on the recipe, only for you; changed by DT312: asked on the meal's page
    await CE.how(page, { taste: "DaaM good", note: "I felt so energized." });
    st = await store(page);
    ok(st.cook && st.cook.stage === "carry" && st.cook.cardId === st.feedback[0].id && st.feedback[0].photoSteps?.[0] === 1, "eaten: the cook waits for the last question; the card keeps the step's photo with its step");
    await nav(page, "Today"); await page.waitForTimeout(600);
    // changed by DT373 (0.4.7, board Stories325; F16): the blue strip with the Chef's question left Today; the Plate keeps it
    ok(await page.locator(".cook-strip, .open-cook").count() === 0 && await page.locator(".today-meals .today-row.is-eaten").count() === 1, "DT373: after eating, no strip on Today; the meal is its row");
    // ---- DT218 (0.3.58, board Stories164): Go on opens the question on the meal's card at once; a ✕ on the strip; none on Explorer ----
    await nav(page, "Plate"); await page.waitForTimeout(500);
    ok(/Eaten 12:\d\d · Chicken rice bowl · Chef Mealan asks how you feel in \d+ min/.test(await page.locator(".cook-strip").textContent()), "the Plate's strip says when Chef Mealan asks, in F16's words");
    const xb = await page.locator(".cook-strip .cs-end, .open-cook .open-x").boundingBox();
    ok(xb && xb.width >= 44 && xb.height >= 44, "DT218: after eating the strip has a ✕, 44 px");
    await page.locator(".cook-strip .cs-main, .open-cook .open-go").click(); await page.waitForTimeout(900);
    ok(/Today/.test(await page.locator("h1, .app-title, header").first().textContent()) && /How do you feel after it\?/.test(await page.locator(".pm-chef-ask").first().textContent()), "DT218, DT373: Go on lands on the meal, opened from Today, with the question on it");
    await page.locator(".past-meal .pm-back").first().click(); await page.waitForTimeout(500);
    await nav(page, "Explorer"); await page.waitForTimeout(500);
    ok(await page.locator(".cook-strip, .open-cook").count() === 0, "no strip on Explorer (Coach Milan 18:30)");
    await nav(page, "Today"); await page.waitForTimeout(500);
    // ---- 7. 30 minutes on ----
    await page.clock.fastForward("31:00"); await page.reload(); await page.waitForTimeout(1200);
    await page.locator(".today-meals .today-row.is-eaten .today-row-text").first().click(); await page.waitForTimeout(800);
    ok(/How do you feel after it\?/.test(await page.locator(".pm-chef-ask").first().textContent()), "30 minutes on: the question on the meal, in F16's words");
    ok(/Your answer closes the cook/.test(await page.locator(".pm-chef-ask").first().textContent()), "the answer closes the cook, it says so");
    await page.locator(".pm-chef-ask").getByRole("button", { name: "Answer ›" }).click(); await page.waitForTimeout(300);
    await page.locator(".pm-chef-ask .carry-acts button").first().click(); await page.waitForTimeout(500);
    st = await store(page);
    ok(!st.cook && st.feedback[0].carry?.how === "light" && await page.locator(".cook-strip, .open-cook").count() === 0, "answered: the strip goes, the card keeps it all");
    await toRecipe(page);
    ok(/Your cooks/.test(await main()) && /As the steps say: 1 of 1/.test(await page.locator(".rq-cooks").textContent()), "the recipe collects its cooks");
    // DT225 v2: every time you ate it, at the end of the recipe, under its buttons
    const log = page.locator(".rq-eats"), logText = (await log.textContent()).replace(/\s+/g, " ");
    const editY = (await page.getByRole("button", { name: "Edit recipe" }).boundingBox()).y, logY = (await log.boundingBox()).y;
    ok(/Every time you ate it/.test(logText) && /Only you see this\./.test(logText) && /Today, 12:\d\d · cooked/.test(logText) && /DaaM good/.test(logText) && /you felt: light and awake/.test(logText) /* F16 (DT373) */ && /“I felt so energized\.”/.test(logText) && logY > editY, "DT225: the row of this meal, under Edit recipe: " + logText.slice(0, 200));
    await ctx.close();
    // ---- 8. a plate from yesterday asks, alone; Save for later; Continue ----
    const PLATE = { items: [{ id: "a", food: items[0].food, grams: 170, locked: false }, { id: "b", food: peas, grams: 150, locked: false }, { id: "c", food: items[1].food, grams: 80, locked: false }], title: "", plateAt: "2026-11-01T13:11:00" };
    ({ ctx, page } = await open(PLATE, "2026-11-02T00:42:00"));
    await nav(page, "Plate"); await page.waitForTimeout(800);
    ok(/This plate is from yesterday, 13:11\. No day and time slot are picked for it/.test(await main()) && !/Did you eat it\?/.test(await main()), "changed by DT379 and DT383: a plate from earlier opens as I left it, with one line");
    ok(await page.locator(".plate-card").count() === 1 && await page.locator(".chef-ask").count() === 0, "changed by DT379: the foods show; nothing asks");
    // a plate saved for later before 0.4.14 is still listed, with Continue (DT379 AC17)
    await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); s.later = [{ id: "l-old", at: s.plateAt, kind: "plate", plate: { items: s.items, title: "", plateAt: s.plateAt, portion: null } }]; s.items = []; s.plateAt = undefined; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); }); await page.reload(); await page.waitForTimeout(1200);
    ok(/Saved for later/.test(await page.locator(".later-card").textContent()) && /yesterday, 13:11 · 3 foods/.test(await page.locator(".later-card").textContent()), "it waits at the top of the Plate, with Continue");
    ok(await page.locator(".plate-card").count() === 1 && (await store(page)).items.length === 0, "the Plate is free");
    // DT227 (0.3.61, board Stories167): Remove in sight, with one more tap
    ok(/Continue puts it back on the Plate\. It stays 7 days\./.test(await page.locator(".later-card").textContent()) && await page.locator(".later-card .lr-x").count() === 1, "DT227: a ✕ on the row; the hint about swiping is gone");
    await page.locator(".later-card .lr-x").click(); await page.waitForTimeout(200);
    ok(await page.getByRole("button", { name: "Tap again to remove" }).count() === 1 && await page.getByRole("button", { name: "Keep" }).count() === 1, "DT227: ✕ asks once more: Tap again to remove, or Keep");
    await page.getByRole("button", { name: "Keep" }).click(); await page.waitForTimeout(200);
    ok(await page.getByRole("button", { name: "Continue" }).count() === 1 && ((await store(page)).later ?? []).length === 1, "DT227: Keep keeps it");
    await page.getByRole("button", { name: "Continue" }).click(); await page.waitForTimeout(700);
    st = await store(page);
    ok(st.items.length === 3 && !(st.later ?? []).length, "Continue puts it back");
    ok(/This plate is from yesterday, 13:11\./.test(await main()), "back as it was, from yesterday, with its line");
    await nav(page, "Today"); await page.waitForTimeout(400); await nav(page, "Plate"); await page.waitForTimeout(600);
    ok(/This plate is from yesterday/.test(await main()) && (await store(page)).items.length === 3, "the line stays while the plate is as I left it");
    // ---- 9. Prepare it never adds to a plate ----
    await toRecipe(page);
    await page.locator(".rq-steps").getByRole("button", { name: "Prepare it ›", exact: true }).click(); await page.waitForTimeout(900);
    await page.waitForTimeout(600); st = await store(page);
    ok(st.cook && st.cook.inView && st.items.length === 4 && !(st.later ?? []).length && st.cook.free.items.length === 3 && await page.locator(".cook-mode").count() === 1, "changed by DT379: the recipe on its own plate, cooking at once; my plate is set aside, not in Saved for later");
    await page.locator(".cook-mode button").filter({ hasText: "Close" }).first().click(); await page.waitForTimeout(900);
    await nav(page, "Plate"); await page.waitForTimeout(700);
    ok((await store(page)).items.length === 3, "Close, then Plate: my plate is back");
    ok(await page.locator(".later-card").count() === 0, "DT227: Saved for later stays off a Plate that is being worked on");
    await ctx.close();
    // ---- DT227: a recipe with a draft on the Plate points to it ----
    ({ ctx, page } = await open({ later: [{ id: "l-1", at: "2026-11-02T11:20:00", kind: "cook", cook: { id: "c-1", startedAt: "2026-11-02T11:00:00", title: "Chicken rice bowl", recipeId: "m-bowl", stage: "make", plate: { items, title: "Chicken rice bowl", fromRecipe: "m-bowl" }, ui: { ticks: ["s0"] }, steps: 4 } }] }));
    await toRecipe(page);
    ok(/Saved for later on the Plate/.test(await page.locator(".rq-saved").textContent()) && /Cooking, today, 11:00 · 1 of 4 steps ticked/.test(await page.locator(".rq-saved").textContent()), "DT227: the recipe says its draft waits on the Plate");
    await page.locator(".rq-saved").getByRole("button", { name: "Continue ›" }).click(); await page.waitForTimeout(900);
    st = await store(page);
    ok(st.cook?.recipeId === "m-bowl" && !(st.later ?? []).length, "DT227: Continue opens the draft on the Plate");
    await ctx.close();
    // ---- 10. the plate's question at 360 px: the buttons inside, one under the other ----
    ({ ctx, page } = await open({ ...PLATE, plateAt: "2026-11-02T11:40:00" }));
    await page.setViewportSize({ width: 360, height: 780 });
    await toRecipe(page);
    await require("./on-plate.cjs")(page, { keep: true }); // DT386: the message goes when the meal is taken out of its slot
    const box = await page.locator(".plate-note").boundingBox(), go = await page.locator(".plate-note-go button").boundingBox();
    ok(await page.locator(".plate-ask").count() === 0 && /was on your Plate\. You put .+ on the Plate, so this is a new plate\./.test(await page.locator(".plate-note").innerText()) && go.x >= box.x && go.x + go.width <= box.x + box.width && await page.locator(".plate-card").count() === 1, "changed by DT379: no question; the message and Put them together fit at 360 px, and the plate shows");
    await ctx.close();
    ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.join(" | ") : ""}`);
  } catch (e) { ok(false, "walkthrough crashed: " + (e && e.message)); }
  await b.close(); server.kill();
  console.log(fail ? `${fail} failed` : "all ok");
  process.exit(fail ? 1 : 0);
})();
