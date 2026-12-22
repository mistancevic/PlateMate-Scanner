// DT211 v8 (0.3.53): Prepare it in the recipe's Steps block opens cook mode. Earlier: DT174 (0.3.16, board Stories121; Coach Milan 30 October 16:39 Go): two doors on a recipe, Cook it as written straight to
// HOWTO: fitTarget (DT260): this walkthrough follows How to's situation fitTarget; when it fails after a screen changed, update that situation's steps in src/i18n/en.json
// Make and Change it first through the Plate; Prepare it on Make opens cook mode: one big step, read aloud, steered by voice
// or by tap; timers from the step; how much from the amounts cooked; every finished step ticked on Make; voice asked once.
// The browser's speech is stood in for: a stand-in recognition hears what the walkthrough says, a stand-in voice records.
// changed by DT349 (0.3.193, AC9): Change it first is Put it on the Plate, in What do you do with it?
// Changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026, 22:19): Prepare it opens the cook with no Make page under it. Stop leads to Today, where Go on › opens the cook again at the step left; the cook's last screen asks How did the cooking go? and ends with Cooked ›.
// Changed by story DT379 (0.4.14, board Stories332; Coach Milan, Go 15 December 2026, 16:46): Prepare it starts at once; the plate that was
// there is set aside, and nothing asks about it.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Put it on the Plate left the page of a recipe opened from Recipes; the recipe goes on the Plate from a slot of Today (on-plate.cjs).
// Changed by DT395 (0.4.23, board Stories347): the microphone in the corner in place of the hands free card and the row below; the lit number says the step.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8"));
// B163 (0.3.189): these are basic foods (a pack read from a label would keep its capitals in a step)
const food = (id, name, calories, protein, carbs, fats, fiber) => ({ ...seed.foods[0], source: "Reference table", id, name, brand: "", calories, protein, carbs, fats, fiber, photo: undefined, photos: undefined, icon: "🍽️" });
const items = [[160, food("c", "Chicken breast, raw", 120, 22.5, 0, 2.6, 0)], [80, food("r", "Basmati rice, dry", 356, 8.5, 78, 0.9, 1.3)], [120, food("s", "Spinach, fresh", 23, 2.9, 3.6, 0.4, 2.2)], [8, food("o", "Olive oil", 884, 0, 0, 100, 0)], [6, food("g", "Garlic", 149, 6.4, 33, 0.5, 2.1)]].map(([g, f]) => ({ id: f.id, grams: g, locked: false, food: f }));
const STEPS = [
  "Rinse [[i:r|rice]] and bring it to the boil in 200 ml water. Cover and cook on low heat for 12 minutes.",
  "Cut [[i:c|chicken]] into strips. Season with salt and pepper.",
  "Slice [[i:g|garlic]] thin.",
  "Heat [[i:o|olive oil]] in a pan on medium high heat. Fry the chicken 6 minutes, turning once, until no pink is left inside.",
  "Add [[i:s|spinach]] and the garlic. Stir 2 minutes, until the spinach wilts.",
  "Put the rice in a bowl and the chicken and spinach on top.",
];
seed.items = []; seed.feedback = [];
const lent = [[300, food("l", "Red lentils, dry", 352, 24.6, 63, 1.1, 10.7)], [1000, food("w", "Vegetable stock", 5, 0.2, 0.7, 0.1, 0)]].map(([g, f]) => ({ id: f.id, grams: g, locked: false, food: f }));
seed.meals = [{ id: "m-soup", title: "Lentil soup for four", items: lent, portion: 1300, makes: { n: 4, unit: "portions" }, steps: ["Rinse [[i:l|lentils]].", "Simmer them in [[i:w|stock]] for 25 minutes."], stepsFor: lent.map((i) => i.food.name), savedAt: "2026-10-27T10:00:00Z" }, { id: "m-bowl", title: "Chicken rice bowl", items, portion: 374, steps: STEPS, stepsFor: items.map((i) => i.food.name), savedAt: "2026-10-28T10:00:00Z" }];
const PORT = "3194", B = `http://127.0.0.1:${PORT}`;
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(B + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  const open = async (ears) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 } });
    const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message));
    await page.clock.install({ time: new Date("2026-10-30T18:40:00") });
    await page.addInitScript(([s, ears]) => {
      if (!sessionStorage.getItem("seeded")) { localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); sessionStorage.setItem("seeded", "1"); }
      // the stand-in voice: what is read aloud is kept
      window.__spoken = [];
      // the stand-in voice says when it has finished, as a phone does (0.3.54: nothing is heard while it speaks)
      // __holdVoice: the voice keeps reading until something stops it (0.3.55, cut in)
      window.__cancels = 0;
      const synth = { speak: (u) => { window.__spoken.push(u.text); if (!window.__holdVoice) queueMicrotask(() => u.onend && u.onend()); }, cancel: () => { window.__cancels++; }, getVoices: () => [] };
      Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
      window.SpeechSynthesisUtterance = function (t) { this.text = t; };
      // the stand-in screen lock
      window.__locks = 0;
      Object.defineProperty(navigator, "wakeLock", { value: { request: async () => { window.__locks++; return { release: async () => {} }; } }, configurable: true });
      // the stand-in ears: the walkthrough says something with __say
      if (ears) {
        window.__recs = [];
        window.SpeechRecognition = function () { const me = this; window.__recs.push(me); me.start = () => { me.on = true; }; me.stop = () => { me.on = false; }; };
        window.__say = (text) => { const r = window.__recs.filter((x) => x.on).at(-1); if (!r) return false; const res = [{ 0: { transcript: text }, isFinal: true, length: 1 }]; r.onresult({ results: res }); return true; };
      } else { delete window.SpeechRecognition; delete window.webkitSpeechRecognition; }
    }, [seed, ears]);
    await require("./adult.cjs")(page);
    return { ctx, page };
  };
  try {
    const { page } = await open(true);
    const say = async (t) => { const r = await page.evaluate((t) => window.__say(t), t); await page.waitForTimeout(250); return r; };
    const toRecipe = async () => { await page.goto(B + "/"); await page.waitForTimeout(900); await page.locator("nav button").filter({ hasText: "Recipes" }).click(); await page.waitForTimeout(500); await page.locator(".recipe-tile").filter({ hasText: "Chicken rice bowl" }).click(); await page.waitForTimeout(500); };
    await toRecipe();
    // DT211 v8 (0.3.53): Cook it as written gave way to Prepare it, at the end of the Steps block; it opens cook mode
    ok(await page.locator(".rq-steps").getByRole("button", { name: "Prepare it ›", exact: true }).count() === 1 && await page.locator(".rq .plan-block").count() === 1 && await page.getByRole("button", { name: /^(Put it on the Plate|Cook it as written)$/ }).count() === 0, "the recipe has Prepare it in its Steps block, and the Plan block (DT385 AC10: in the place of Put it on the Plate)");
    ok(await page.getByRole("button", { name: "Make it", exact: true }).count() === 0, "no Make it");
    // Change it first: the Plate, to edit
    await require("./on-plate.cjs")(page);
    ok(await page.getByRole("button", { name: "Fit to my target" }).count() > 0 && !/Make: /.test(await page.locator("h2").first().textContent().catch(() => "")), "Put it on the Plate opens the Plate to edit");
    // Prepare it: straight to Make, cook mode open
    await toRecipe();
    await page.locator(".rq-steps").getByRole("button", { name: "Prepare it ›", exact: true }).click(); await page.waitForTimeout(1000);
    // the plate still holds the foods from Put it on the Plate: nothing asks about them (DT379 AC8)
    ok(await page.getByRole("button", { name: /Clear my plate|Save my plate/ }).count() === 0, "DT379: a plate with foods on it is not asked about");
    ok(await page.locator(".cook-mode").count() === 1 && await page.locator(".mk-check").count() === 0 && !/Make: /.test(await page.locator("h2").first().textContent().catch(() => "")), "DT312: Prepare it goes straight to the cook; there is no Make page with steps to tick");
    const cm = page.locator(".cook-mode"); await require("./ready.cjs")(page);
    ok(await cm.count() === 1 && /1 of 6/.test(await require("./cook-at.cjs")(cm)), "Prepare it opens cook mode on step 1 of 6");
    ok(await page.evaluate(() => window.__locks) >= 1, "cook mode asks the phone to keep the screen on");
    ok(!/Cook hands free|Buttons only/.test(await cm.textContent()) && /Google or Apple turns your voice into words\./.test(await cm.locator(".cook-voice-row").textContent()), "DT395: nothing is asked; one line says who hears the voice");
    ok((await page.evaluate(() => window.__spoken.length)) === 0, "nothing is read aloud before voice is on");
    ok(/Start 12 min timer/.test(await cm.textContent()), "a step that names minutes offers its timer");
    await cm.getByRole("button", { name: "Voice on" }).click(); await page.waitForTimeout(400);
    ok((await page.evaluate(() => window.__spoken.at(-1))) === "Step 1. Rinse 80 grams rice and bring it to the boil in 200 millilitres water. Cover and cook on low heat for 12 minutes.", "voice on: the step is read aloud, amounts in words");
    ok(/Listening/.test(await cm.locator(".cook-voice-row").textContent()) && await cm.locator(".cook-mic.on").count() === 1, "DT395: the microphone is on, and the line says it is listening");
    await say("next");
    ok(/2 of 6/.test(await require("./cook-at.cjs")(cm)) && /^Step 2\. Cut 160 grams chicken/.test(await page.evaluate(() => window.__spoken.at(-1))), "next: step 2, read aloud");
    // 0.3.54 (Coach Milan 14:20): the microphone hears the phone read step 2; its own words are not a command, so no answer and no circle
    const told = await page.evaluate(() => window.__spoken.length);
    await say("Cut 160 grams chicken into strips. Season with salt and pepper.");
    ok(/2 of 6/.test(await require("./cook-at.cjs")(cm)) && (await page.evaluate(() => window.__spoken.length)) === told, "its own words heard back: nothing said, nothing done, no circle");
    // 0.3.55 (Coach Milan 14:47): while it reads, a command cuts in; its own words still do nothing
    await page.evaluate(() => { window.__holdVoice = true; window.__cancels = 0; });
    await cm.getByRole("button", { name: /Repeat/ }).click(); await page.waitForTimeout(250);
    const told2 = await page.evaluate(() => window.__spoken.length);
    await say("Cut 160 grams chicken into strips.");
    ok(/2 of 6/.test(await require("./cook-at.cjs")(cm)) && (await page.evaluate(() => window.__spoken.length)) === told2, "while it reads, its own words do nothing");
    await say("next");
    ok(/3 of 6/.test(await require("./cook-at.cjs")(cm)) && (await page.evaluate(() => window.__cancels)) >= 1, "next cuts in: the reading stops, step 3");
    await page.evaluate(() => { window.__holdVoice = false; });
    await say("back");
    ok(/2 of 6/.test(await require("./cook-at.cjs")(cm)), "back cuts in too: step 2");
    await say("How much rice?");
    ok(/80 g rice\. In step 1\.|80 g basmati rice\. In step 1\./.test(await cm.locator(".cook-heard").textContent()), "how much rice: the amount cooked, and its step");
    await say("back");
    ok(/1 of 6/.test(await require("./cook-at.cjs")(cm)), "back: step 1");
    await say("what's left");
    ok(/5 steps after this one\. Next: Cut 160 g chicken/.test(await cm.locator(".cook-heard").textContent()), "what's left: how many, and the next step");
    await cm.getByRole("button", { name: /Start 12 min timer/ }).click(); await page.waitForTimeout(300);
    await say("timer 5 minutes");
    ok(await cm.locator(".cook-timer").count() === 2 && /Rice/.test(await cm.locator(".cook-timers").textContent()), "two timers run side by side, named after their step");
    await page.clock.runFor(5 * 60 * 1000 + 2000); await page.waitForTimeout(400);
    ok(/done/.test(await cm.locator(".cook-timer").nth(1).textContent()) && (await page.evaluate(() => window.__spoken)).some((x) => /timer is done/.test(x)), "a timer that ends shows done and says which");
    await say("the onions smell lovely");
    { const spokenNow = await page.evaluate(() => window.__spoken);
    ok(/Sorry, say that again\?/.test(await cm.locator(".cook-heard").textContent()) && spokenNow[spokenNow.length - 1] === "Sorry, say that again?" && /^You can say: next, back, repeat, how much \w+, timer 5 minutes, what's left, stop\. Start with Chef to ask about the dish\.$/.test(await cm.locator(".cook-can-say").textContent()), "DT221: something else said: the phone says only Sorry, say that again?; the words you can say stay on the screen, not read aloud"); }
    // close keeps the ticks
    await say("next"); await say("next");
    ok(/3 of 6/.test(await require("./cook-at.cjs")(cm)), "two steps on");
    await say("stop"); await page.waitForTimeout(300);
    await page.waitForTimeout(900);
    // changed by DT379 (AC8): stop leads back to the recipe, where the cook was started; Today says where it stands
    ok(await page.locator(".cook-mode").count() === 0 && /Chicken rice bowl/.test(await page.locator("main").innerText()) && /\/my-recipes/.test(page.url()), "DT379 AC8: stop closes the cook and leads back to the recipe");
    await page.locator("nav button").filter({ hasText: "Today" }).click(); await page.waitForTimeout(700);
    ok(await page.locator(".cook-mode").count() === 0 && /Cooking now/.test(await page.locator(".cook-strip, .open-cook").innerText()) && /step 3 of 6/.test(await page.locator(".cook-strip, .open-cook").innerText()), "DT312: Today: Cooking now, step 3 of 6 (the two finished steps are kept)");
    ok(/Go on ›/.test(await page.locator(".cook-strip, .open-cook").innerText()), "Today says Go on ›");
    await page.locator(".cook-strip .cs-main, .open-cook .open-go").click(); await page.waitForTimeout(1200);
    ok(/3 of 6/.test(await require("./cook-at.cjs")(cm)) && await cm.locator(".cook-mic.on").count() === 1, "it goes on at step 3, and voice is still on");
    for (let i = 0; i < 4; i++) { await cm.getByRole("button", { name: /^(Next ›|Done ✓)$/ }).click(); await page.waitForTimeout(200); }
    ok(/Done\. Enjoy your meal\./.test(await cm.textContent()), "the last step's Done: done");
    ok(await cm.getByRole("button", { name: "Make: step photos and notes ›" }).count() === 0 && /How did the cooking go\?/.test(await cm.textContent()), "DT312: the link to the Make page is gone; How did the cooking go? is asked here");
    ok(await cm.getByRole("button", { name: "Cooked ›", exact: true }).count() === 1, "DT312: the cook ends with Cooked ›");
    // a recipe that makes 4: as written means the whole pot, so the steps say the whole recipe's amounts
    await page.goto(B + "/"); await page.waitForTimeout(900); await page.locator("nav button").filter({ hasText: "Recipes" }).click(); await page.waitForTimeout(500); await page.locator(".recipe-tile").filter({ hasText: "Lentil soup" }).click(); await page.waitForTimeout(500);
    await page.locator(".rq-steps").getByRole("button", { name: "Prepare it ›", exact: true }).click(); await page.waitForTimeout(1200); await require("./ready.cjs")(page);
    ok(/300 g lentils/.test(await cm.locator(".cook-text").textContent()), "a recipe that makes 4, as written: the whole pot's amounts in the cook");
    await say("stop");
    // a browser that can't listen: buttons steer, the voice can still read
    const two = await open(false); const p2 = two.page;
    await p2.goto(B + "/"); await p2.waitForTimeout(900); await p2.locator("nav button").filter({ hasText: "Recipes" }).click(); await p2.waitForTimeout(500); await p2.locator(".recipe-tile").filter({ hasText: "Chicken rice bowl" }).click(); await p2.waitForTimeout(500);
    await p2.locator(".rq-steps").getByRole("button", { name: "Prepare it ›", exact: true }).click(); await p2.waitForTimeout(1200);
    const c2 = p2.locator(".cook-mode"); await require("./ready.cjs")(p2);
    ok(await c2.locator(".cook-mic").count() === 0 && /This browser can't listen/.test(await c2.textContent()), "no speech recognition: no ask, the buttons steer");
    await c2.getByRole("button", { name: "Next ›" }).click(); await p2.waitForTimeout(200);
    ok(/2 of 6/.test(await require("./cook-at.cjs")(c2)), "Next works without voice");
    await two.ctx.close();
    ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join(" | ") : ""));
  } catch (e) { console.log("FAIL " + e.message); fail++; }
  await b.close(); server.kill();
  console.log(fail ? `${fail} failed` : "all ok"); process.exit(fail ? 1 : 0);
})();
