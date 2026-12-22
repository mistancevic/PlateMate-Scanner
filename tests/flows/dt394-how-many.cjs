// DT394 (0.4.22, board Stories345; Coach Milan, Go 22 December 2026, 17:17): Prepare it knows how many I cook. It asks nothing: it
// opens on Get it ready for what the recipe makes, says it in one line, and a pen opens the numbers and a field for another. The
// count belongs to one cook; the recipe stays as written; the log on its page says cooked for 8. AC1 to AC11. The app is closed
// and opened after the count is changed. SHOTS=<dir> keeps pictures.
// Changed by DT395 (0.4.23, board Stories347): the microphone in the corner in place of the hands free card and the row below; the lit number says the step.
const start = require("./plate157.cjs"), CE = require("./cook-eat.cjs"), path = require("node:path");
const PORT = "3694", SHOTS = process.env.SHOTS || "", DAY = "2026-11-15";
(async () => { const h = await start(PORT); const { ok } = h; try {
  const one = (t) => String(t ?? "").replace(/\s+/g, " ").trim();
  const F = (sd, id, name, calories, protein, fats = 1, carbs = 10) => ({ ...sd.foods.find((f) => f.name.startsWith("Greek")), id, name, brand: "", calories, protein, fats, carbs, fiber: 2, photo: undefined });
  const its = (sd, k, l) => l.map(([n, g, c, p], i) => ({ id: k + i, food: F(sd, "f-" + k + i, n, c, p), grams: g, locked: false }));
  const soup = (sd, more = {}) => ({ id: "m-le", title: "Lentil soup", items: its(sd, "l", [["Lentils, dry", 300, 350, 25], ["Carrots", 200, 41, 1], ["Tomatoes", 400, 18, 1], ["Olive oil", 15, 884, 0]]), portion: 305, makes: { n: 3, unit: "portions" }, steps: ["Rinse [[i:l0|lentils]]. Cut the carrots.", "Warm the oil, add the carrots.", "Simmer 25 minutes."], savedAt: "2026-11-10T10:00:00Z", ...more });
  const cookies = (sd, more = {}) => ({ id: "m-ck", title: "Oat cookies", items: its(sd, "k", [["Oats", 270, 372, 13], ["Butter", 120, 741, 1], ["Honey", 90, 304, 0]]), portion: 27, makes: { n: 18, unit: "cookies" }, steps: ["Mix [[i:k0|oats]] with the butter.", "Bake 15 minutes."], savedAt: "2026-11-09T10:00:00Z", ...more });
  const LONG = "Slow roasted chicken thighs with sweet potatoes, red peppers and thyme";
  const open = async (meals, o = {}) => { const p = await h.open({ foods: [], ...o, seed: (sd) => { sd.meals = meals(sd); if (o.more) o.more(sd); } }); p.setDefaultTimeout(9000); return p; };
  const page = async (p, id) => { await p.goto(h.U + "/my-recipes/" + id); await p.waitForTimeout(1300); };
  const prep = async (p) => { await p.locator(".rq-steps").getByRole("button", { name: /›$/ }).last().click(); await p.waitForTimeout(1300); };
  const list = async (p) => (await p.locator(".cook-ready-food").allInnerTexts()).map((t) => one(t).replace(/^✓ /, "").toLowerCase()).join(", ");
  const line = async (p) => one(await p.locator(".cook-many-line").innerText()), pen = (p) => p.locator(".cook-many-pen").click(), field = (p) => p.locator(".cook-many-other");
  const lit = async (p) => (await p.locator(".cook-many-row .choice.on").allInnerTexts()).map(one).join(","), chips = async (p) => (await p.locator(".cook-many-row .choice").allInnerTexts()).map(one).join(",");
  const reopen = async (p) => { await p.waitForTimeout(900); const c = p.context(); await p.close(); const q = await c.newPage(); q.setDefaultTimeout(9000); await q.clock.install({ time: new Date(`${DAY}T18:05:00+01:00`) }); await q.goto(h.U + "/today"); await q.waitForTimeout(1600); return q; };
  const recipe = (s, id) => s.meals.find((m) => m.id === id);
  let shotN = 0; const shot = async (p, n) => { if (SHOTS) { await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: path.join(SHOTS, `${String(++shotN).padStart(2, "0")}-${n}.png`), fullPage: true }); } };

  // ---- 1a: the page. A count stored with the recipe by 0.4.21 is there from the start ----
  let p = await open((sd) => [soup(sd, { cook: { n: 6 } }), cookies(sd)]); await page(p, "m-le"); const was = JSON.stringify(recipe(await h.st(p), "m-le"));
  ok(await p.locator(".rq-howmuch").count() === 0 && /300 g/.test(await p.locator(".rq-foods").innerText()) && /^Foods\b(?! for)/.test(one(await p.locator(".rq-foods > b").first().innerText())), "AC8: no Servings block; Foods has the recipe's own amounts");
  ok(/^Makes 3 servings/.test(one(await p.locator(".rq-makes-line").innerText())), "AC8: Makes 3 servings is the last line of Foods"); await shot(p, "1a");
  // ---- 1b ----
  await prep(p);
  ok(await p.locator(".cook-ready").count() === 1 && await line(p) === "For 3 servings The recipe makes 3" && await p.locator(".cook-many-row").count() === 0, "AC1, AC3: it opens on Get it ready for 3, one line, nothing asked: " + await line(p));
  ok(await list(p) === "300 g lentils, 200 g carrots, 400 g tomatoes, 15 g olive oil", "AC9: the 6 stored before is not read: " + await list(p));
  ok(one(await p.locator(".cook-top").innerText()) === "✕ Close Steps", "AC10 (DT395: the microphone in the corner): the top row: " + one(await p.locator(".cook-top").innerText()));
  { const s = await p.locator(".cook-steps").boundingBox(), n = await p.locator(".cook-name").boundingBox(); ok(one(await p.locator(".cook-name").innerText()) === "Lentil soup" && n.y >= s.y + s.height, "AC10: the name under the numbers"); } await shot(p, "1b");
  // ---- 1c ----
  await pen(p); ok(await chips(p) === "1,2,3,4,5" && await lit(p) === "3" && await field(p).getAttribute("placeholder") === "Other" && await field(p).inputValue() === "", "AC4: 1 to 5, 3 lit, and the field Other"); await shot(p, "1c");
  await p.locator(".cook-many-row .choice").filter({ hasText: /^2$/ }).click(); await p.waitForTimeout(200);
  ok(/^200 g lentils, 133 g carrots/.test(await list(p)) && /^For 2 servings/.test(await line(p)), "AC4: a tap on 2 changes the amounts at once: " + await list(p));
  // ---- 1d, 1e ----
  await field(p).click(); await p.keyboard.type("8"); await p.waitForTimeout(200);
  ok(/^200 g lentils/.test(await list(p)) && await lit(p) === "", "AC6: while I type nothing changes, no chip is lit");
  await p.keyboard.press("Enter"); await p.waitForTimeout(300);
  ok(await list(p) === "800 g lentils, 533 g carrots, 1.1 kg tomatoes, 40 g olive oil" && await line(p) === "For 8 servings The recipe makes 3" && await field(p).inputValue() === "8" && await lit(p) === "" && await field(p).evaluate((e) => e.classList.contains("on")), "AC2, AC6: Done: everything is for 8: " + await list(p)); await shot(p, "1e");
  await field(p).fill("7,5x"); ok(await field(p).inputValue() === "75", "AC6: digits only"); await field(p).fill(""); await p.locator(".cook-name").click(); await p.waitForTimeout(200); ok(/^For 8/.test(await line(p)), "AC6: empty brings 8 back");
  await field(p).fill("0"); await p.locator(".cook-name").click(); await p.waitForTimeout(200); ok(/^For 8/.test(await line(p)), "AC6: 0 brings 8 back");
  await field(p).fill("21"); await p.locator(".cook-name").click(); await p.waitForTimeout(200); ok(/^For 20/.test(await line(p)) && /20 servings is the most at once\./.test(one(await p.locator(".cook-many").innerText())), "AC7: 21 takes 20 and says so: " + one(await p.locator(".cook-many > small").innerText()));
  await field(p).fill("8"); await p.locator(".cook-name").click(); await p.waitForTimeout(200); ok(/^For 8/.test(await line(p)) && !/most at once/.test(await p.locator(".cook-many").innerText()), "AC6: a tap elsewhere is Done too");
  // the steps say it too, and the app is closed and opened
  await p.locator(".cook-step-btn").first().click(); await p.waitForTimeout(400);
  ok(/Rinse 800 g lentils/i.test(one(await p.locator(".cook-step").innerText())) && one(await p.locator(".cook-top").innerText()) === "✕ Close Steps" && await p.locator(".cook-step-btn.on").innerText() === "1" && await p.locator(".cook-many").count() === 0, "AC2, AC10: step 1 says 800 g lentils; 1 is lit on top");
  p = await reopen(p); let s = await h.st(p); ok(s.cook?.ui?.forN === 8 && recipe(s, "m-le").cook?.n === 6, "AC9: closed and opened: the cook has 8, the recipe still has the 6 stored before");
  await p.locator(".cook-strip .cs-main, .open-cook .open-go").first().click(); await p.waitForTimeout(1300);
  ok(/^For 8 servings/.test(await line(p)) && /^800 g lentils/.test(await list(p)), "AC9: gone on: For 8 servings, 800 g lentils");
  // ---- cooked and eaten: 1f ----
  await CE.toEnd(p); ok(one(await p.locator(".cook-name").innerText()) === "Lentil soup" && /Steps/.test(await p.locator(".cook-top").innerText()), "AC10: the same top at the end");
  await CE.cooked(p); await CE.ate(p, "Snack"); await p.waitForTimeout(600); s = await h.st(p); const f = s.feedback[0], g = f.meal.items.reduce((a, i) => a + i.grams, 0);
  ok(f.status === "eaten" && f.cookedFor?.n === 8 && Math.abs(g - 305) < 1, `AC11: eaten: one serving, ${Math.round(g)} g, cooked for ${f.cookedFor?.n}`);
  { const a = JSON.parse(was), b = recipe(s, "m-le"); ok(JSON.stringify(a.items) === JSON.stringify(b.items) && b.makes.n === 3 && b.cook?.n === 6, "AC11, AC9: the recipe is as it was, its foods, its 3, and what was stored with it"); }
  p = await reopen(p); await page(p, "m-le");
  ok(/· cooked for 8 1 portion, 305 g/.test(one(await p.locator(".rq-eats").innerText())), "AC11: the log says cooked for 8: " + one(await p.locator(".rq-eats .re-row").first().innerText()));
  ok(/300 g/.test(await p.locator(".rq-foods").innerText()) && /^Makes 3 servings/.test(one(await p.locator(".rq-makes-line").innerText())) && !/as you set it last/.test(await h.main(p)), "AC11: Foods for 3, Makes 3 servings, no line about the last time"); await shot(p, "1f");
  await prep(p); ok(/^For 3 servings/.test(await line(p)) && /^300 g lentils/.test(await list(p)), "AC1, AC11: Prepare it opens with 3 again"); await p.context().close();

  // ---- row 2: pieces ----
  p = await open((sd) => [cookies(sd), cookies(sd, { id: "m-sa", title: "Sarma", makes: { n: 7, unit: "sarmas" } }), soup(sd, { id: "m-big", title: "Big soup", makes: { n: 24, unit: "portions" } })]); await page(p, "m-ck"); await prep(p);
  ok(await line(p) === "For 18 cookies The recipe makes 18", "AC3: in the recipe's word: " + await line(p)); await pen(p);
  ok(await chips(p) === "9,18,36" && await lit(p) === "18", "AC5: half, one, two batches: " + await chips(p));
  await p.locator(".cook-many-row .choice").filter({ hasText: "36" }).click(); await p.waitForTimeout(200); ok(/^540 g oats, 240 g butter/.test(await list(p)), "AC5: 36: " + await list(p)); await shot(p, "2d");
  await field(p).fill("150"); await field(p).blur(); await p.waitForTimeout(200); ok(/^For 100 cookies/.test(await line(p)) && /100 cookies is the most at once/.test(await p.locator(".cook-many").innerText()), "AC7: 150 takes 100: " + await line(p)); await shot(p, "2e");
  await CE.toEnd(p); await CE.cooked(p); await CE.ate(p, "Snack"); await page(p, "m-ck"); ok(/cooked for 100 cookies 1 cookie/.test(one(await p.locator(".rq-eats").innerText())), "AC11: the log in the recipe's word: " + one(await p.locator(".rq-eats .re-row").first().innerText()));
  await page(p, "m-sa"); await prep(p); await pen(p); ok(await chips(p) === "4,7,14", "AC5: an odd half is rounded up: " + await chips(p)); await p.locator(".cook-top button").first().click(); await p.waitForTimeout(700);
  await page(p, "m-big"); await prep(p); ok(/^For 24 servings/.test(await line(p)), "AC7: a recipe that makes 24 is cooked as it is"); await pen(p); ok(await field(p).inputValue() === "24" && await lit(p) === "", "AC7: 24 stands in the field"); await p.context().close();

  // ---- a cook begun before this release at 6 of 3 goes on with 6 ----
  p = await open((sd) => [soup(sd, { cook: { n: 6 } })], { more: (sd) => { const m = soup(sd); sd.cook = { id: "c1", startedAt: `${DAY}T17:30:00+01:00`, title: "Lentil soup", recipeId: "m-le", stage: "make", back: "m-le", steps: 3, plateRecipeId: "m-le", ui: { step: "made", ticks: [], stepPhotos: {}, went: "as", ate: "all", eatN: 1, pmode: "whole", title: "" }, plate: { items: m.items.map((i, k) => ({ ...i, id: "o" + k, grams: i.grams * 2 })), title: "Lentil soup", portion: null, fromRecipe: "m-le" } }; } });
  await p.goto(h.U + "/today"); await p.waitForTimeout(1300); await p.locator(".cook-strip .cs-main, .open-cook .open-go").first().click(); await p.waitForTimeout(1300);
  ok(/^For 6 servings/.test(await line(p)) && /^600 g lentils/.test(await list(p)), "AC9: a cook begun before the release at 6 goes on with 6: " + await line(p));
  await CE.toEnd(p); await CE.cooked(p); await CE.ate(p, "Snack"); s = await h.st(p); { const x = s.feedback[0]; ok(Math.abs(x.meal.items.reduce((a, i) => a + i.grams, 0) - 305) < 1 && x.cookedFor?.n === 6, "and one serving of it is eaten"); } await p.context().close();

  // ---- from a slot of the plan: my portion stays as planned, the pot is for the count ----
  p = await open((sd) => [soup(sd)], { planned: { [DAY]: {} } }); await page(p, "m-le"); await p.locator(".rq .plan-block").click(); await p.waitForTimeout(500); await p.locator(".meal-sheet button.slot-open").filter({ hasText: /Dinner/ }).first().click(); await p.waitForTimeout(500); await p.locator(".meal-sheet-done button").click(); await p.waitForTimeout(500);
  const kcal = (await h.plan(p))[DAY].dinner.kcal; await h.tab(p, "Plan"); await p.locator(".plan-slot-set").filter({ hasText: "Lentil soup" }).first().click(); await p.waitForTimeout(1300); await prep(p);
  ok(/^For 3 servings/.test(await line(p)) && /^300 g lentils/.test(await list(p)), "AC1: Prepare it from a planned dinner is for what the recipe makes: " + await line(p));
  await pen(p); await p.locator(".cook-many-row .choice").filter({ hasText: /^5$/ }).click(); await CE.toEnd(p); await CE.cooked(p); await p.waitForTimeout(500); s = await h.st(p); const d = (await h.plan(p))[DAY].dinner, c = s.feedback.find((x) => x.meal.title === "Lentil soup");
  ok(d.kcal === kcal && c?.cookedFor?.n === 5, `the dinner stays ${kcal} kcal, its record says cooked for 5`); await p.context().close();

  // ---- row 3: a long name, 360 wide, in three languages ----
  for (const lang of ["en", "sr-Latn", "de"]) {
    p = await open((sd) => [soup(sd, { title: LONG })]); await p.setViewportSize({ width: 360, height: 780 }); await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await page(p, "m-le"); await prep(p); { const q = p.locator(".rq-lang-cook .pill:not(.pill-primary)"); if (await q.count()) { await q.first().click(); await p.waitForTimeout(1300); } } await pen(p); await field(p).fill("21"); await field(p).blur(); await p.waitForTimeout(300);
    const w = await p.evaluate(() => ({ wide: document.documentElement.scrollWidth, name: document.querySelector(".cook-name").textContent, cut: [...document.querySelectorAll(".cook-top *, .cook-name, .cook-many *")].filter((e) => e.tagName !== "INPUT" && !e.closest("svg") && e.clientWidth && e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent), small: [...document.querySelectorAll(".cook-many button, .cook-many input")].filter((e) => { const r = e.getBoundingClientRect(); return r.height < 44 || r.width < 32; }).map((e) => e.outerHTML.slice(0, 60)) }));
    ok(w.wide <= 360 && w.name === LONG && !w.cut.length && !w.small.length, `AC10: ${lang}, 360 wide: the whole name, nothing cut: ` + JSON.stringify(w)); console.log("     " + one(await p.locator(".cook-top").innerText()) + " | " + one(await p.locator(".cook-many").innerText())); await shot(p, "3-" + lang);
    await p.locator(".cook-step-btn").first().click(); await p.waitForTimeout(300); ok(one(await p.locator(".cook-name").innerText()) === LONG, `AC10: ${lang}: the same on a step`); await p.context().close(); }
} catch (e) { ok(false, "ran to the end: " + e.message.split("\n").slice(0, 3).join(" ")); } await h.end(); })();
