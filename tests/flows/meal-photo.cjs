// JOURNEY (0.2.108, board Stories75, DT127; Milan 25 October 14:26 to 16:29): a photo of the meal in front of you. One tap on
// HOWTO: photoLog (DT260): this walkthrough follows How to's situation photoLog; when it fails after a screen changed, update that situation's steps in src/i18n/en.json
// Today or the Plate, the read lands on the Plate as estimates (~, a range, a tap to correct), the photo stays on it (small in
// the line, large with the foods over it), the three gates read it, Chef Mealan's line says what to do by code, and the
// buttons log it now: Ate it, Ate half (the other half kept on Today), Not mine. A food read from the photo gets no
// ingredient line (the olive oil in the dressing). The read is a stand-in (no AI here).
// Changed by story DT305 (0.3.151, boards Stories230 and Stories231; Coach Milan 16 November 2026, Go 11:35): a photo you take
// waits on the photo screen, and Read the plate reads it; the read shows alone, and Change the foods opens the plate this
// walkthrough is about.
// 0.3.157 (DT308, the meal model; Coach Milan, Go 18 November 11:14), changed by the story: no meal is guessed from a photo, so this walkthrough sets the meal with the pencil (set-meal.cjs) on the photo's plate; the gates and Chef Mealan's card with Ate it and Ate half then work as before.
// Changed by story DT307 (0.3.163, board DT307; Coach Milan, Go 19 November 11:36): + Add more stands left of Continue on the Plate, so Continue on the Plate is tapped by its own name (.rv-continue)
// Changed by story DT306 (0.3.163, board DT306; Coach Milan, Go 19 November 11:36): Chef Mealan's card asks Did you eat it? with All of it, Half, Part of it and Don't count it, and Done is its one button; with no meal selected the card is his word alone
// Changed by story DT306 (0.3.163, board DT306; Coach Milan, Go 19 November 11:36): Don't count it is an answer to Did you eat it? on Chef Mealan's card, then Done; with no meal selected the card has no buttons, so not-counted.cjs sets a meal first
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8"));
seed.items = []; seed.meals = []; seed.feedback = [];
seed.goals = { ...seed.goals, calories: 2750, protein: 180, fats: 90, carbs: 300 };
const PORT = "3272", U = `http://127.0.0.1:${PORT}`;
const PHOTO = "data:image/jpeg;base64," + fs.readFileSync(path.join(ROOT, "tests/flows/plate.jpg")).toString("base64");
const READ = { dish: "Grilled chicken with rice and salad", foods: [
  { name: "Chicken breast, grilled", grams: 180, low: 140, high: 240, calories: 165, protein: 31, fats: 3.6, carbs: 0, fiber: 0, confidence: "medium" },
  { name: "Rice, cooked", grams: 150, low: 120, high: 200, calories: 130, protein: 2.7, fats: 0.3, carbs: 28, fiber: 0.4, confidence: "medium" },
  { name: "Mixed salad, dressed", grams: 90, low: 60, high: 120, calories: 60, protein: 1.2, fats: 4.5, carbs: 3.5, fiber: 1.5, confidence: "medium" },
  { name: "Olive oil", grams: 8, low: 5, high: 15, calories: 884, protein: 0, fats: 100, carbs: 0, fiber: 0, confidence: "low" },
], unsure: { name: "Chicken breast, grilled", options: [180, 350] } };
const BIG = { dish: "Schnitzel with fries", foods: [
  { name: "Pork schnitzel, breaded, fried", grams: 300, low: 240, high: 360, calories: 290, protein: 20, fats: 18, carbs: 12, fiber: 0.5, confidence: "medium" },
  { name: "Fries", grams: 250, low: 200, high: 320, calories: 312, protein: 3.4, fats: 15, carbs: 41, fiber: 3.5, confidence: "medium" },
], unsure: null };
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  const fails = []; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails.push(m); };
  const errs = [];
  const page = await (await b.newContext({ viewport: { width: 390, height: 1400 }, deviceScaleFactor: 1, permissions: ["camera"] })).newPage();
  page.on("pageerror", (e) => errs.push(e.message));
  await page.clock.setFixedTime(new Date("2026-10-25T13:05:00"));
  await page.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
    localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "exact" }));
    localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, kitchens: ["Balkan", "Italian"], plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: { weekdays: "work", hours: "fixed", move: "sitting", meals: 3, window: { from: "07:00", to: "21:00" } } }));
    localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConfirmedAt: "2026-10-06T09:00:00Z" }));
    localStorage.setItem("seeded", "1"); }, seed);
  await require("./adult.cjs")(page);
  let read = READ; const sent = [];
  await page.route("**/api/plate-photo", async (r) => { sent.push(r.request().postDataJSON()); r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(read) }); });
  await page.route("**/api/dish", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ makesIt: true, why: "A plain lunch plate.", around: "", better_as: "" }) }));
  await page.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
  await page.route("**/api/members/foods**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, foods: [] }) }));
  const text = async (sel = "main") => (await page.locator(sel).first().textContent()).replace(/\s+/g, " ");
  const st = () => page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  // 0.2.110 (DT130): Photo of my meal opens the meal camera; the shutter reads at once
  const snap = async (sel) => { await page.locator(sel).click(); await page.waitForTimeout(1500); await page.locator("#camera-shutter-button").click(); await page.waitForTimeout(400); if (await page.locator(".cam-analyze").count()) await page.locator(".cam-analyze").click(); await page.waitForTimeout(1500); if (await page.locator(".pa-screen").count()) { await page.getByRole("button", { name: "Read the plate" }).click(); await page.waitForTimeout(2200); } if (await page.locator(".rv-change .rv-continue").count()) { await page.locator(".rv-change .rv-continue").click(); await page.waitForTimeout(600); } };

  // DT138 (0.2.122): Today has no Photo of my meal; the Plate has it
  await page.goto(U + "/"); await page.waitForTimeout(1500);
  ok(await page.locator(".mp-card").count() === 0, "DT138: Today has no Photo of my meal card");
  await page.goto(U + "/plate"); await page.waitForTimeout(1500);
  await snap(".mp-button");
  await require("./set-meal.cjs")(page); await page.waitForTimeout(600);
  ok(sent.length === 1 && /^data:image\/jpeg;base64,/.test(sent[0].image) && Array.isArray(sent[0].library), "DT127: the photo goes to the read, with your food names");
  ok(/\/plate/.test(page.url()) || await page.locator(".plate-card").count() === 1, "DT127: the read lands on the Plate");
  // the rows as estimates, the photo in the line
  const s1 = await st();
  ok(s1.items.length === 4 && s1.items.every((i) => i.est && i.est.low <= i.grams && i.grams <= i.est.high) && s1.title === "Grilled chicken with rice and salad", "DT127: four rows at the read's grams, each an estimate with its range; the dish is the title");
  ok(s1.items.some((i) => /salad/i.test(i.food.name) && i.food.source === "estimate" && i.food.calories === 60) && s1.foods.some((f) => /salad/i.test(f.name)), "DT127: the dressed salad is an estimate with the read's values, added to your foods");
  ok(await page.locator(".mp-big img").count() === 1 && /Your photo, 13:05\. 4 foods read, amounts estimated/.test(await text(".mp-big-say")), "DT230: the photo large on top, with the time");
  ok(await page.getByRole("button", { name: "📷 Retake" }).count() === 1 && await page.locator(".mp-add-photo").count() === 1, "DT230: under the photo its own buttons, Retake and ＋ Photo");
  ok(await page.locator(".plate-card .mp-est").count() === 4, "DT127: a ~ before each estimated amount");
  // no ingredient line for the oil read from the photo
  ok(await page.locator(".gate-card").count() === 1 && !/Olive oil is an ingredient/.test(await text(".gate-card")), "DT127: the olive oil read from the photo gets no ingredient line (C6 note)");
  // the one question
  ok(/is the chicken breast about 180 g or 350 g\?/.test(await text(".mp-ask")), "DT127: one question, the food the read is least sure about, two amounts");
  await page.locator(".mp-ask").getByRole("button", { name: "~350 g" }).click(); await page.waitForTimeout(500);
  const s2 = await st();
  ok(s2.items.find((i) => /chicken/i.test(i.food.name)).grams === 350 && !s2.items.find((i) => /chicken/i.test(i.food.name)).est && !s2.photo.unsure && await page.locator(".mp-ask").count() === 0, "DT127: the answer sets the amount, drops its estimate and closes the question");
  ok(await page.locator(".plate-card .mp-est").count() === 3, "DT127: the corrected row has no ~");
  // the photo large, with the foods over it
  const tags = await page.locator(".mp-tags span").allTextContents();
  ok(await page.locator(".mp-big img").count() === 1 && tags.length === 4 && tags.some((t) => /^Chicken breast 350 g$/.test(t)) && tags.some((t) => /^Rice ~150 g$/.test(t)), "DT127: the photo large, each food named over it at its amount: " + tags.join(" | "));

  // Chef Mealan's line and the buttons
  const say = await text(".mp-say");
  ok(/^Chef Mealan: Eat it as it is\. About [\d,]+( to [\d,]+)? kcal and \d+ g protein, a full lunch for your day/.test(say), "DT127: the line by code: eat it as it is, the energy as a range, the protein: " + say);
  const opts = (await page.locator(".mp-say .mp-eat .pa-opt").allTextContents()).map((x) => x.trim()), btns = (await page.locator(".mp-say button").allTextContents()).map((x) => x.trim());
  ok(opts.join() === "All of it,Half,Part of it,Don't count it" && btns.join() === "Done" && await page.locator(".mp-done").isDisabled(), "DT306: Did you eat it? with four answers, and Done the one button, off until an answer: " + opts.join() + " / " + btns.join());
  // All of it, then Done, logs it now, with the photo, at the meal of the moment
  await page.locator(".mp-eat .pa-opt").filter({ hasText: "All of it" }).click(); await page.waitForTimeout(200); await page.locator(".mp-done").click(); await page.waitForTimeout(600);
  const s3 = await st();
  const card = s3.feedback.find((f) => f.status === "eaten");
  ok(card && card.meal.title === "Grilled chicken with rice and salad" && card.slot && /lunch/i.test(card.slot.name) && !card.meal.items.some((i) => i.est), "DT127: Ate it logs the plate as eaten, as lunch; the estimate marks do not travel");
  // the photos live in their own store, not in the saved state: the card on Today shows it
  // changed by DT373 (0.4.7, board Stories325): Today's meals are rows with no picture; the photo is on the meal, opened from its row
  await page.locator(".today-row").filter({ hasText: "Grilled chicken with rice and salad" }).locator(".today-row-text").click(); await page.waitForTimeout(800);
  ok(await page.locator(".past-meal img").count() >= 1, "DT127, DT373: the meal, opened from its row on Today, carries the photo");
  await page.locator(".past-meal .pm-back").first().click(); await page.waitForTimeout(600);
  ok(s3.items.length === 0 && !s3.photo && /Today/.test(await text("header, .topbar, main")), "DT127: the plate is empty and the photo gone; back on Today");
  // the restaurant plate: one portion (changed by DT133, 0.2.113: portions, not half)
  read = BIG;
  await require("./chef.cjs").toPlate(page); await page.waitForTimeout(600);
  ok(await page.locator(".mp-button").count() === 1, "DT127: the Plate has Photo of my meal next to Manual and Scan");
  await snap(".mp-button");
  // DT247 (0.3.96, board Stories183): a second photo minutes after the lunch asks once; here it is more of that lunch
  ok(await page.locator(".dish-ask").count() === 1, "DT247: the second photo asks once: dessert to your lunch, or its own snack");
  await page.locator(".dish-ask .ca-go button").filter({ hasText: /^Dessert to your/ }).click(); await page.waitForTimeout(600); if (await page.locator(".rv-change .rv-continue").count()) { await page.locator(".rv-change .rv-continue").click(); await page.waitForTimeout(600); }
  const big = await text(".mp-say");
  ok(/^Chef Mealan: Be aware: this plate is about 2 portions of your (lunch|dinner), about [\d,]+ to [\d,]+ kcal for a (lunch|dinner) of about [\d,]+\. Eat one portion and keep the rest\./.test(big), "DT133: the big plate in portions, by code from the size line: " + big);
  ok((await page.locator(".mp-say .button-row button").allTextContents()).slice(0, 2).join() === "Ate one portion,Ate it all", "DT133: Ate one portion first, then Ate it all");
  await page.getByRole("button", { name: "Ate one portion" }).click(); await page.waitForTimeout(600);
  // DT285 (0.3.139): the test camera gives the same picture twice, so the same photo is already the lunch; it was eaten twice
  if (await page.locator(".same-ask").count()) { await page.locator(".same-ask").getByRole("button", { name: "Keep both" }).click(); await page.waitForTimeout(600); }
  const s4 = await st();
  const half = s4.feedback.filter((f) => f.meal.title.startsWith("Schnitzel"));
  ok(half.length === 2 && half.some((f) => f.status === "eaten" && f.meal.items[0].grams === 150) && half.some((f) => f.status === "prepared" && /the other portion$/.test(f.meal.title)), "DT133: one portion logged as eaten, the other portion kept on Today");
  // Not mine clears it
  read = READ;
  await require("./chef.cjs").toPlate(page); await page.waitForTimeout(600);
  await snap(".mp-button");
  // DT247: again minutes after a meal: it asks once; its own snack this time
  await page.locator(".dish-ask .ca-go button").filter({ hasText: "Its own snack" }).click(); await page.waitForTimeout(400); if (await page.locator(".rv-change .rv-continue").count()) { await page.locator(".rv-change .rv-continue").click(); await page.waitForTimeout(600); }
  // DT278 (0.3.145, board Stories218): Don't count it in place of Not mine: the plate stays, not counted, kept with its day
  await require("./not-counted.cjs")(page); await page.waitForTimeout(300);
  const s5 = await st();
  ok(s5.items.length > 0 && s5.photo?.who === "idea" && s5.photo.served && s5.photo.served.mine === false && /Not counted in your day/.test(await page.locator(".sv-plate").innerText()), "DT278: Don't count it keeps the plate, not counted in your day");
  ok(!/Add one of these from your foods/.test(await page.locator("main").innerText()), "DT278: no coaching on a plate that is not counted");
  await page.locator(".sv-plate").getByRole("button", { name: "Keep it ›" }).click(); await page.waitForTimeout(500);
  const s6 = await st();
  ok(s6.items.length === 0 && !s6.photo && (s6.served ?? []).some((x) => x.mine === false), "DT278: Keep it clears the Plate; the plate stays under Served");
  ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join(" | ") : ""));
  await b.close(); server.kill();
  console.log(fails.length ? `${fails.length} FAILED` : "all ok");
  process.exit(fails.length ? 1 : 0);
})();
