// JOURNEY INVARIANT (Milan, 20 October 2026, 07:06 to 07:30, boards DS1 and DS2): the design system's button rules.
// A: one filled, wide button per screen, the main step; every other action is outlined. B: a card's buttons share one row
// under everything else in the card, the card's full width. C: an answer is a chip, never a button. D: Today has no wide
// button; a next meal with nothing planned is a card with Pick a meal and Make it on the Plate. E: Back sits top left,
// above the step bar, and says where it goes. Never rewrite these lines to fit a change.
// Added by stories DS4 G and DS5 H (Milan 08:49 to 09:30, boards DS4 and DS5): a page's title comes first, under Back: a
// recipe's name before its photo. On /built a link inside a sentence is underlined, and each part has one filled button.
// Added by story DT305 (Coach Milan 16 November 2026, 10:04 to 10:49, boards Stories230 and Stories231; written down in
// docs/rules/design.md as D6 and D7): an answer to tick sits under its question in its own block; the buttons of a section sit
// under the whole section in one row. Guarded on the read of a photo, in photo-read.cjs.
// Added by story DT349 (Coach Milan 24 November 2026, 07:42; 25 November 13:16 and 14:26; written down as D14): I, every PD
// card is PdCard, PD and its words on the left, the title and its rows on the right, its numbers under the card.
// Changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026, 22:19): rule E is checked on the Plate itself: the step pages with the bar (Prep, Make, Eat) are gone, so there is no step bar for Back to sit above.
// Changed by B187 (0.4.19, board Stories342): the one button on a meal of Today is its cross.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): the recipe's page has the Plan block in the place of What do you do with it? and Put it on the Plate, no Good for, and with no steps the empty Steps block with Add steps › in the place of the grey Prepare it and Write my own (AC10, AC12, AC17, AC18).
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8"));
const F = (re) => seed.foods.find((f) => re.test(f.name));
const meal = (id, title, parts, n, from) => { const items = parts.map(([f, g], k) => ({ id: `${id}${k}`, food: F(f), grams: g, locked: true })); const w = items.reduce((s, i) => s + i.grams, 0); return { id, title, items, portion: Math.round(w / n), savedAt: "2026-10-12T10:00:00Z", ...(from ? { from } : {}) }; };
const crepes = meal("m1", "DaaM good protein crêpes", [[/^Eggs/, 240], [/^Milk/, 500], [/^Oats/, 120], [/^Whey/, 60]], 4);
const pudding = meal("m2", "Chocolate quark pudding", [[/^Quark/, 250], [/^Whey/, 25], [/^Nutella/, 15], [/^Milk/, 50]], 1, "coach");
const sarma = meal("m3", "Sarma", [[/chicken/i, 800], [/^Rice/, 1200], [/^Oats/, 200]], 8);
seed.items = []; seed.meals = [crepes, sarma, pudding];
const one = (m) => { const w = m.items.reduce((s, i) => s + i.grams, 0), r = m.portion / w; const items = m.items.map((i) => ({ ...i, grams: Math.round(i.grams * r) })); return { ...m, items, portion: items.reduce((s, i) => s + i.grams, 0) }; };
seed.feedback = [{ id: "f1", meal: one(crepes), status: "eaten", recipeId: "m1", taste: "", notes: "", createdAt: "2026-10-19T06:10:00.000Z" }];
seed.goals = { ...seed.goals, calories: 2800, protein: 180, fats: 93, carbs: 300 };
const planned = (m, source) => { const w = m.items.reduce((s, i) => s + i.grams, 0), r = Math.min(1, m.portion / w); const k = m.items.reduce((s, i) => s + (i.food.calories * i.grams) / 100, 0) * r, p = m.items.reduce((s, i) => s + (i.food.protein * i.grams) / 100, 0) * r; return { title: m.title, kcal: Math.round(k), protein: Math.round(p), source, mealId: m.id, items: m.items, portion: m.portion }; };
let PLAN = { "2026-10-19": { breakfast: planned(crepes, "mine"), lunch: planned(sarma, "mine"), dinner: planned(pudding, "coach") }, "2026-10-20": { breakfast: planned(crepes, "mine") } };
const U = "http://127.0.0.1:3242";
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT: "3242", GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const fails = []; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails.push(m); };
  const errs = [];
  const open = async (at, plan = PLAN) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, timezoneId: "Europe/Berlin" });
    const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message));
    await page.clock.setFixedTime(new Date(at));
    await page.addInitScript(([s, plan]) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-12T08:00:00Z", source: "exact" }));
      localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, kitchens: ["Italian"], plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: { weekdays: "work", hours: "fixed", move: "sitting", meals: 3 } }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-05T08:00:00Z", consentBodyAt: "2026-10-05T08:00:00Z", declaredAt: "2026-10-05T08:00:00Z" }));
      localStorage.setItem("chefmealan-unlogged", JSON.stringify({}));
      localStorage.setItem("chefmealan-planned", JSON.stringify(plan));
      localStorage.setItem("seeded", "1"); }, [seed, plan]);
    await require("./adult.cjs")(page);
    await page.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await page.route("**/api/members", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ recipes: [] }) }));
    await page.goto(U + "/"); await page.waitForTimeout(1500);
    await page.locator("nav button").filter({ hasText: "Today" }).click(); await page.waitForTimeout(700);
    return page;
  };
  const filled = (page, scope = "main") => page.locator(scope).locator("button.pill, a.pill").evaluateAll((bs) => bs.filter((b) => { const r = b.getBoundingClientRect(); return r.width > 4 && /rgb\(42, 114, 217\)|rgb\(31, 95, 199\)/.test(getComputedStyle(b).backgroundColor); }).map((b) => b.textContent.trim()));
  const row = (loc) => loc.evaluateAll((bs) => bs.map((b) => { const r = b.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; }));
  try {
    // ---- B and C on Today, 13:00 ----
    const page = await open("2026-10-19T11:00:00Z");
    // changed by DT373 (0.4.7, board Stories325; Coach Milan's Go, 12 December 2026, 14:48): Next, its card and Did you have
    // it? are rows of Today's meals. A row holds one button, at its right edge; How do you feel after it? is on the meal.
    const nr = page.locator(".today-row.is-next").first(), cb = await nr.boundingBox();
    const nb = await row(nr.locator("button"));
    ok(nb.length === 1 && cb.x + cb.width - (nb[0][0] + nb[0][2]) <= 16, "B, DT373: the next meal's row holds one button, its cross, at its right edge");
    const pr = page.locator(".today-row.is-eaten").filter({ hasText: /^Breakfast/ }).first(), ab = await pr.boundingBox(), mb = await row(pr.locator("button"));
    ok(mb.length === 1 && ab.x + ab.width - (mb[0][0] + mb[0][2]) <= 16, "B, DT373: a meal whose time passed holds its cross, one button, at the row's right edge");
    await page.locator(".today-row.is-eaten").filter({ hasText: "crêpes" }).filter({ hasText: "Eaten" }).locator(".today-row-text").click(); await page.waitForTimeout(800);
    await page.locator(".pm-chef-ask").getByRole("button", { name: "Answer ›" }).click(); await page.waitForTimeout(300);
    const carry = page.locator(".pm-chef-ask .carry-acts button");
    ok(await carry.count() === 3 && (await carry.evaluateAll((bs) => bs.every((b) => b.classList.contains("choice") && !b.classList.contains("pill")))), "C: How do you feel after it? answers are chips");
    // ---- A: the recipe page has one filled button, Make it; the Plate's food list adds are outlined ----
    await page.locator("nav button").filter({ hasText: "Recipes" }).click(); await page.waitForTimeout(700);
    await page.locator(".recipe-tile, .recipe-card").filter({ hasText: "Sarma" }).first().click(); await page.waitForTimeout(900);
    // DT211 v8 (0.3.53): the one filled button is Prepare it, in the Steps block; grey while the recipe has no steps
    ok((await filled(page)).length === 0 && await page.locator(".rq-start button").count() === 0, "A: Sarma has no steps yet: no Prepare it, and nothing is filled: " + (await filled(page)).join(", "));
    { const g = page.locator(".rq-steps .rb-add-steps"), r = await g.boundingBox(), c = await page.locator(".rq-steps").boundingBox(); ok(await g.evaluate((b) => b.classList.contains("pill")) && r.height >= 44 && c.x + c.width - (r.x + r.width) <= 24, "A, B: Add steps › is a button, on the right, not a link"); }
    const rb = await page.locator("main button").filter({ hasText: /^\s*Recipes\s*$/ }).first().boundingBox(), hero = await page.locator(".rq-hero, .rq-own-photo").first().boundingBox(); // 0.3.134: a recipe with no photo shows the card in its place
    ok(rb && hero && rb.y < hero.y && rb.x < 60, "E: the recipe page's Back, Recipes, sits top left above the photo");
    const nb2 = await page.locator(".rq-name").first().boundingBox();
    ok(nb2 && rb && hero && nb2.y > rb.y && nb2.y < hero.y, "G: the recipe's name comes first, under Back, before the photo");
    // ---- I (D14, DT349 AC7): the recipe page's PD card is PdCard, and its numbers open under it ----
    const pdCardOk = async (card, what) => {
      const c = await card.boundingBox(), n = await card.locator(".pd-num > b").boundingBox(), r = await card.locator(".rd-rows").boundingBox();
      const tops = await card.locator(".readout-top span").evaluateAll((ss) => ss.map((x) => [x.textContent.trim(), Math.round(x.getBoundingClientRect().left)]));
      ok(c && n && r && n.x < r.x && tops.length === 2 && tops[0][1] > tops[1][1] && tops[1][0] === "PD", `I: ${what}: PD and its number on the left, the title and Energy, Weight, Protein on the right: ${JSON.stringify(tops)}`);
    };
    const rc = page.locator(".rq-readout").first();
    ok(await rc.evaluate((x) => x.classList.contains("pd-card")), "I: the recipe page's PD card is PdCard");
    await pdCardOk(rc, "the recipe page");
    if (await rc.locator(".letters-row").count()) { await rc.locator(".letters-row").click(); await page.waitForTimeout(400);
      ok(await rc.locator(".nut").count() === 0 && await page.locator(".rq-readout + .nut").count() === 1, "I: the recipe's numbers open under the card, not inside it");
      await rc.locator(".letters-row").click(); await page.waitForTimeout(300); }
    await require("./chef.cjs").toPlate(page); await page.waitForTimeout(800);
    const f0 = await filled(page);
    ok(f0.length <= 1 && !f0.some((t) => /Add/.test(t)), "A: on the Plate no Add in the food list is filled: " + f0.join(", "));
    // ---- E: Back on a Plate step, top left above the step bar, and where it goes ----
    await page.locator("nav button").filter({ hasText: "Recipes" }).click(); await page.waitForTimeout(700);
    await page.locator(".recipe-tile, .recipe-card").filter({ hasText: "Sarma" }).first().click(); await page.waitForTimeout(900);
    // changed by DT349 (0.3.193, AC9): Change it first is Put it on the Plate, in What do you do with it?
    await require("./on-plate.cjs")(page);
    // ---- I (D14, DT349 AC7): the Plate's PD card is the same component ----
    const pc = page.locator("main .readout.pd-card").first();
    ok(await pc.count() === 1, "I: the Plate's PD card is PdCard");
    if (await pc.count()) { await pdCardOk(pc, "the Plate"); ok(await pc.locator(".nut").count() === 0, "I: no numbers inside the Plate's card"); }
    // changed by DT312 (0.3.201, board DT312): the step pages with the Prep, Make, Eat bar are gone, so rule E has no step bar
    // to sit above. The Plate's main step opens the cook or Today, never a step page; where a Back still stands it is top left.
    ok(await page.locator(".step-head .phase-bar").count() === 0 && await page.getByRole("button", { name: /^Eat it ›$/ }).count() === 0 && await page.getByRole("button", { name: /^Prepare it ›$/ }).count() <= 1 && await page.locator(".prepare-it.pill-primary:not(.in-flow)").count() === 0, "E, DT312: the Plate has no step bar; changed by DT371: no Eat it, and nothing pinned at the bottom (Prepare it ›, for a plate to cook, stays in the flow)");
    { const bks = await page.locator("main .back-top").evaluateAll((els) => els.map((e) => Math.round(e.getBoundingClientRect().x))); ok(bks.every((x) => x < 60), "E: a Back on the Plate sits top left: " + JSON.stringify(bks)); }
    ok(await page.locator("main .back:not(.back-top)").count() === 0, "E: no Back at the bottom of the step");
    // ---- D: Today has no wide button; a meal with nothing planned is a row, Pick a meal ----
    // changed by DT373 (0.4.7, board Stories325): tomorrow is the Plan's; a meal with nothing planned is a row of Today's
    // meals that says Pick a meal and opens the Plan on that meal
    const p2 = await open("2026-10-19T19:40:00Z");
    ok(await p2.locator("main .pill-wide").count() === 0, "D: in the evening Today has no wide button");
    ok(await p2.locator(".tomorrow-plan").count() === 0 && !/Tomorrow/.test(await p2.locator("main").textContent()), "D, DT373: tomorrow is in the Plan, not on Today");
    const p3 = await open("2026-10-19T09:30:00Z", { "2026-10-19": { breakfast: PLAN["2026-10-19"].breakfast }, "2026-10-20": PLAN["2026-10-20"] });
    const open3 = p3.locator(".today-row").filter({ hasText: /^Lunch/ }).first();
    ok(/Pick a meal/.test(await open3.textContent()) && await p3.locator("main .pill-wide").count() === 0, "D: lunch with nothing planned is a row, Pick a meal, not a wide button");
    await open3.click(); await p3.waitForTimeout(900);
    ok(/\/plan/.test(p3.url()), "D, DT373: Pick a meal opens the Plan on lunch: " + p3.url());
    // ---- F: a food of yours with no fat or carbs: the plus, the note names it, and its name opens it in Foods ----
    const p5 = await open("2026-10-19T11:00:00Z");
    await p5.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); const f = { ...s.foods[0], id: "bar1", name: "Protein bar", calories: 380, protein: 30, fats: null, carbs: null };
      s.foods.push(f); s.feedback.push({ id: "fbar", meal: { id: "mbar", title: "Protein bar", items: [{ id: "i1", food: f, grams: 60, locked: true }], portion: 60, savedAt: "2026-10-19T08:00:00Z" }, status: "eaten", taste: "", notes: "", createdAt: "2026-10-19T08:30:00.000Z" });
      localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); });
    await p5.reload(); await p5.waitForTimeout(1500); await p5.locator("nav button").filter({ hasText: "Today" }).click(); await p5.waitForTimeout(700);
    const gt = (await p5.locator("section.plan").textContent()).replace(/\s+/g, " ");
    ok(/\d+\+ ?of \d+ g fat/.test(gt) && /Why the \+: Protein bar has no fat or carbs value, so fat and carbs are counted without it\. The real numbers are higher\./.test(gt) && !/at least/.test(gt), "F: 11+ of 93 g fat, and the note: Why the +: Protein bar has no fat or carbs value, so fat and carbs are counted without it.");
    await p5.locator(".macro-gap").getByRole("button", { name: "Protein bar" }).click(); await p5.waitForTimeout(900);
    ok(/Protein bar/.test(await p5.locator("main").textContent()) && await p5.locator(".macro-gap").count() === 0, "F: its name opens it in Foods");
    // ---- H: /built: a choice is chips; a link in a sentence is underlined; one filled button at the books ----
    const p4 = await b.newPage({ viewport: { width: 390, height: 844 } });
    await p4.goto(U + "/built"); await p4.waitForTimeout(1500);
    ok(await p4.locator(".bt-sub a").first().evaluate((a) => getComputedStyle(a).textDecorationLine === "underline"), "H: a link inside a sentence is underlined");
    // BP1 (0.3.51): one filled button per part of the page: Try it at the top, Notify me at the books, Email Milan at the end
    const btns = await p4.locator(".bt-btn").evaluateAll((bs) => bs.map((x) => [x.textContent.trim(), /rgb\(42, 114, 217\)/.test(getComputedStyle(x).backgroundColor)]));
    ok(JSON.stringify(btns.filter((x) => x[1]).map((x) => x[0])) === JSON.stringify(["Try it: the calculator on the home page", "Notify me", "Email Milan"]), "H: one filled button per part: " + JSON.stringify(btns));
    ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.join(" | ") : ""}`);
  } catch (e) { ok(false, "ran to the end: " + e.message.split("\n")[0]); }
  finally { await b.close(); server.kill(); }
  console.log(fails.length ? `${fails.length} failed` : "all passed");
  process.exit(fails.length ? 1 : 0);
})();
