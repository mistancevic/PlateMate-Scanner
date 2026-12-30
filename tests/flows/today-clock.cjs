// B187 (0.4.19, board Stories342; Coach Milan, Go 20 December 2026, 15:58; product model 3.9, R9): Today by the clock. A meal in a
// slot counts once the slot's time has passed and says As planned; a cross takes out what I did not eat; nothing is asked. The
// clock is moved past each slot, and the app is closed and opened after every new write: after a meal counted, after the cross,
// after the first note, and after a cook. No account here; the account is in src/clock.test.ts.
const start = require("./plate157.cjs"), CE = require("./cook-eat.cjs"), closeMeal = require("./close-meal.cjs");
const fs = require("node:fs"), path = require("node:path");
const PORT = "3664", DAY = "2026-11-15", YD = "2026-11-14", OLD = "2026-11-12", PNG = "data:image/jpeg;base64," + fs.readFileSync(path.join(__dirname, "plate.jpg")).toString("base64");
const ASKS = /I ate it|Did you eat it|Not yet|Not after all|Undo|I skipped it|I ate something else|Nothing added|Add what you ate|Not added yet/;
(async () => { const h = await start(PORT); const { ok } = h; try {
  const one = (t) => t.replace(/\s+/g, " ").trim();
  const iso = (t, d = DAY) => `${d}T${t}:00+01:00`;
  const F = (sd, n) => sd.foods.find((f) => f.name.startsWith(n)), its = (sd, id, l) => l.map(([n, g], i) => ({ id: id + i, food: F(sd, n), grams: g, locked: false }));
  const M = { breakfast: ["Eggs & Oats", [["Egg", 150], ["Oats", 60]]], lunch: ["Skyr & Oats", [["Skyr", 250], ["Oats", 80]]], dinner: ["Salmon & Rice", [["Salmon", 180], ["Rice", 250]]] };
  const sum = (l) => l.reduce((a, x) => ({ k: a.k + x.food.calories * x.grams / 100, p: a.p + x.food.protein * x.grams / 100 }), { k: 0, p: 0 });
  const entry = (sd, s, more = {}) => { const [title, l] = M[s], x = its(sd, "p" + s, l), n = sum(x); return { title, kcal: Math.round(n.k), protein: Math.round(n.p), source: "plate", items: x, portion: l.reduce((a, [, g]) => a + g, 0), ...more }; };
  // the plan of each day named, and the app opened at a time on Today
  const open = async (time, days = { [DAY]: ["breakfast", "lunch", "dinner"] }, o = {}) => { const planned = {};
    const p = await h.open({ foods: [], planned, time: iso(time), seed: (sd) => { for (const [d, ss] of Object.entries(days)) { planned[d] = {}; for (const s of ss) planned[d][s] = entry(sd, s); } if (o.seed) o.seed(sd, planned); } });
    await h.tab(p, "Today"); return p; };
  const at = async (p, t, d = DAY) => { await p.clock.setSystemTime(new Date(iso(t, d))); await p.evaluate(() => window.dispatchEvent(new Event("focus"))); await p.waitForTimeout(500); await h.tab(p, "Plan"); await h.tab(p, "Today"); };
  const reopen = async (p, t, d = DAY, to = "Today") => { const c = p.context(); await p.waitForTimeout(900); await p.close(); const q = await c.newPage(); q.on("pageerror", (e) => h.errs?.push(e.message)); await q.clock.install({ time: new Date(iso(t, d)) }); await require("./adult.cjs")(q); await q.goto(h.U + "/"); await q.waitForTimeout(1800); await h.tab(q, to); return q; };
  const rows = async (p) => (await p.locator(".today-meals .today-row").allInnerTexts()).map(one);
  const kcal = async (p) => one(await p.locator(".plan .plan-row").first().innerText());
  const cross = async (p, t) => { await p.locator(".today-row, .past-plate").filter({ hasText: t }).first().locator(".slot-x").click(); await p.waitForTimeout(900); };
  const bin = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("chefmealan-bin") || "[]").length);
  const shot = async (p, n) => { if (process.env.SHOT) { await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: path.join(process.env.SHOT, n + ".png"), fullPage: true }); } };

  // the photo of the meal on the cook's last screen: the same two doors as everywhere, Take a photo or From my photos
  const photo = async (p) => { await p.locator(".cook-mode").getByText("Photo of your meal").first().click(); await p.waitForTimeout(500); await p.locator(".pp-gallery input[type=file], .pp-camera input[type=file]").last().setInputFiles(path.join(__dirname, "plate.jpg")); await p.waitForTimeout(1200); };
  // ---- row 3: the day as planned, and I tap nothing
  let p = await open("07:00"), r = await rows(p), s = await h.st(p);
  ok(r.length === 3 && r.every((x) => /Planned · \d+ kcal · \d+ g protein/.test(x)) && /^0 of .* 0 of 2,200 kcal/.test(await kcal(p)) && !s.feedback.length, "B187 AC2: 07:00, three meals ahead say Planned and count for nothing: " + JSON.stringify(r));
  ok(!ASKS.test(await h.main(p)) && await p.locator(".today-meals .slot-x").count() === 3, "B187 AC5, AC3: nothing asks, and every meal has its cross");
  await at(p, "13:00"); r = await rows(p); s = await h.st(p);
  ok(/^Breakfast, 07:30 Eggs & Oats As planned · 458 kcal · 27 g protein$/.test(r[0]) && /^Lunch, 13:45( · next)? Skyr & Oats Planned/.test(r[1]) && / 458 of 2,200 kcal 27 of/.test(await kcal(p)), "B187 AC1: 13:00, breakfast counts by itself and says As planned: " + JSON.stringify(r) + " " + await kcal(p));
  ok(s.feedback.length === 1 && s.feedback[0].status === "eaten" && s.feedback[0].slot.slotId === "breakfast" && s.feedback[0].createdAt === "2026-11-15T06:30:00.000Z", "B187 AC1: it is stored as breakfast at 07:30, not at the time I looked");
  await shot(p, "t-a"); await at(p, "14:25"); r = await rows(p);
  ok(/As planned · 458 kcal · 38 g/.test(r[1]) && /Dinner, 20:00 · next Salmon & Rice Planned · 699 kcal · 43 g/.test(r[2]) && / 915 of 2,200 kcal 65 of/.test(await kcal(p)) && !ASKS.test(await h.main(p)), "B187 AC1: 14:25, lunch counts too, dinner is ahead: " + JSON.stringify(r) + " " + await kcal(p));
  await shot(p, "t-b"); p = await reopen(p, "14:40"); s = await h.st(p);
  ok(s.feedback.length === 2 && / 915 of 2,200 kcal/.test(await kcal(p)), "B187 AC1: closed and opened again: the same numbers, each meal counted once");
  // AC8: the Plate and Chef Mealan see the same day
  const left = await p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).feedback.filter((f) => f.status === "eaten").length); ok(left === 2, "B187 AC8: two meals eaten, for every screen that reads the day");
  await at(p, "20:30"); ok(/ 1,614 of 2,200 kcal 108 of/.test(await kcal(p)) && (await rows(p)).every((x) => /As planned/.test(x)), "B187 AC1: 20:30, the day is done and I tapped nothing: " + await kcal(p));
  await shot(p, "t-c");
  // the sheet Plan it says the same words
  await h.tab(p, "Plate"); await p.locator(".meal-line .plan-line-pen, .plan-block-go").first().click(); await p.waitForTimeout(600); let t = one(await p.locator(".meal-sheet").innerText());
  ok((t.match(/✓ As planned · /g) || []).length === 3 && !/Eaten/.test(t), "B187: the sheet Plan it says As planned too: " + t.slice(0, 200)); await p.context().close();

  // ---- row 4: the cross
  p = await open("14:25"); await cross(p, "Skyr & Oats"); r = await rows(p); s = await h.st(p);
  ok(/^Lunch, 13:45( · next)? Pick a meal$/.test(r[1]) && / 458 of 2,200 kcal/.test(await kcal(p)) && !ASKS.test(await h.main(p)), "B187 AC3: the cross on Lunch: open at once, the numbers without it, nothing asked: " + JSON.stringify(r));
  let f = s.feedback.find((q) => q.meal.title === "Skyr & Oats");
  ok(f && f.status === "not-used" && !f.slot && f.meal.items.length === 2 && await bin(p) === 0 && !(await h.plan(p))[DAY].lunch, "B187 AC4: the meal is stored, in no slot; the bin is empty");
  await cross(p, "Salmon"); r = await rows(p); s = await h.st(p);
  ok(/^Dinner, 20:00.* Pick a meal$/.test(r[2]) && / 458 of 2,200 kcal/.test(await kcal(p)) && s.feedback.length === 3 && s.feedback.filter((q) => q.status === "not-used").length === 2, "B187 AC3: the same cross before its time: " + JSON.stringify(r)); await shot(p, "x-d");
  p = await reopen(p, "21:00"); s = await h.st(p); r = await rows(p);
  ok(s.feedback.length === 3 && r.filter((x) => /Pick a meal/.test(x)).length === 2 && / 458 of 2,200 kcal/.test(await kcal(p)), "B187 AC4: closed and opened after 20:00: both stay out, both stay stored: " + JSON.stringify(r)); await p.context().close();

  // ---- AC9, AC4: the page, the first note, and the cross on a meal with a note, a taste and a photo
  p = await open("14:25"); await p.locator(".today-row").filter({ hasText: "Skyr" }).locator(".today-row-text").click(); await p.waitForTimeout(800);
  ok(await p.locator(".past-meal .pm-change").count() === 1 && /Skyr & Oats/.test(await h.main(p)), "B187 AC9: a tap on the card opens the page of an eaten meal");
  await p.locator(".past-meal .pm-change").click(); await p.waitForTimeout(700); await p.locator(".pm-form").getByRole("button", { name: "DaaM good", exact: true }).click(); await p.locator(".pm-notes textarea").fill("With cinnamon"); await p.locator(".pm-save-changes").click(); await p.waitForTimeout(1200);
  p = await reopen(p, "14:40"); s = await h.st(p); f = s.feedback.find((q) => q.slot?.slotId === "lunch"); r = await rows(p);
  ok(f.notes === "With cinnamon" && f.taste === "DaaM good" && s.feedback.length === 2 && /^Lunch, 13:45 Skyr & Oats Eaten 13:45 · 458 kcal/.test(r[1]), "B187 AC9: closed and opened: the note and the taste are on it, and it says Eaten now: " + JSON.stringify(r));
  await cross(p, "Skyr & Oats"); p = await reopen(p, "14:50"); s = await h.st(p); f = s.feedback.find((q) => q.meal.title === "Skyr & Oats");
  ok(f.status === "not-used" && !f.slot && f.notes === "With cinnamon" && f.taste === "DaaM good" && s.feedback.length === 2 && await bin(p) === 0 && /Pick a meal/.test((await rows(p))[1]), "B187 AC4: the cross keeps the note and the taste, closed and opened too"); await p.context().close();

  // ---- row 5 (and row 1, the bug): a plate that counts already, cooked
  p = await h.open({ foods: ["Egg", "Oats"], time: iso("13:50") }); await p.locator(".meal-line .plan-line-pen").first().click(); await p.waitForTimeout(500); await h.row(p, "Lunch", ".meal-sheet").click(); await p.waitForTimeout(700); await closeMeal(p); await p.waitForTimeout(700);
  await CE.start(p); await CE.toEnd(p); t = one(await p.locator(".cook-mode").innerText());
  ok(/Cooked/.test(t) && !/I ate it|waits on every page/.test(t), "B187 AC6: the cook's last screen has no line about I ate it: " + t.slice(-160));
  await shot(p, "n-b"); await photo(p);
  await CE.cooked(p); s = await h.st(p); r = await rows(p);
  ok(s.feedback.length === 1 && s.feedback[0].status === "eaten" && s.feedback[0].slot.slotId === "lunch" && s.feedback[0].prep?.went === "as" && !s.cook && /^Lunch, 13:45 .* Eaten 13:45/.test(r[1]), "B187 AC6: Cooked: one meal, with my answer about the cooking; it counts and no cook waits: " + JSON.stringify(r));
  ok(await p.locator(".today-row.is-eaten img").count() === 1, "B187 AC6: the photo of the cook is on that meal");
  await shot(p, "n-c"); await at(p, "14:25"); ok(!ASKS.test(await h.main(p)) && await p.locator(".eat-ask, .open-block").count() === 0, "B187 AC5: 35 minutes later nothing is asked");
  p = await reopen(p, "14:30"); s = await h.st(p); ok(s.feedback.length === 1 && s.feedback[0].prep?.went === "as" && !s.cook && !ASKS.test(await h.main(p)), "B187 AC6: closed and opened: the same one meal"); await p.waitForTimeout(800); ok(await p.locator(".today-row.is-eaten img").count() === 1, "B187 AC6: closed and opened: the photo is still on it"); await p.context().close();

  // ---- a planned recipe, prepared from Today before its time
  const RID = "r-soup", withRecipe = (sd, planned) => { const items = its(sd, "r", [["Salmon", 180], ["Rice", 250]]); sd.meals = [{ id: RID, title: "Salmon bowl", items, portion: 430, savedAt: "2026-11-01T10:00:00.000Z", steps: ["Cook the rice.", "Fry the salmon."], stepsFor: ["Salmon, cooked", "Rice, cooked"] }]; planned[DAY].dinner = { ...entry(sd, "dinner"), title: "Salmon bowl", source: "mine", mealId: RID, items: structuredClone(items) }; };
  p = await open("19:00", { [DAY]: ["breakfast"] }, { seed: withRecipe });
  await p.locator(".today-row").filter({ hasText: "Salmon bowl" }).locator(".today-row-text").click(); await p.waitForTimeout(900); t = await h.main(p);
  ok(!/I ate it/.test(t), "B187 AC5: the page a planned meal opens has no I ate it");
  await p.getByRole("button", { name: /^Prepare it/ }).first().click(); await p.waitForTimeout(1500);
  ok(await p.locator(".cook-mode").count() === 1, "the cook opened"); await CE.toEnd(p); t = one(await p.locator(".cook-mode").innerText()); ok(!/I ate it|waits on every page/.test(t), "B187 AC6: no line about I ate it here either");
  await photo(p); await CE.cooked(p);
  s = await h.st(p); r = await rows(p); let pl = await h.plan(p);
  ok(s.feedback.filter((q) => q.slot?.slotId === "dinner").length === 1 && s.feedback.find((q) => q.slot?.slotId === "dinner").status === "prepared" && !s.cook && r.length === 3 && /^Dinner, 20:00.* Salmon bowl Cooked · 699 kcal/.test(r[2]) && / 458 of 2,200 kcal/.test(await kcal(p)), "B187 AC6: cooked at 19:00, dinner says Cooked (DT375; it was Planned) and counts for nothing yet: " + JSON.stringify(r));
  ok(!ASKS.test(await h.main(p)), "B187 AC5: nothing asks whether I ate it"); ok(await p.locator(".today-row.is-planned img").count() === 1, "B187 AC6: the cook's photo is on the planned card"); await shot(p, "cooked-ahead");
  await h.tab(p, "Plan"); ok(!/I ate it|ready to eat/.test(await h.main(p)), "B187 AC5: nor does the Plan");
  p = await reopen(p, "19:30"); await at(p, "20:05"); s = await h.st(p); r = await rows(p); f = s.feedback.filter((q) => q.slot?.slotId === "dinner");
  ok(f.length === 1 && f[0].status === "eaten" && f[0].prep?.went === "as" && f[0].recipeId === RID && /Salmon bowl As planned · 699 kcal/.test(r[2]) && / 1,157 of 2,200 kcal/.test(await kcal(p)), "B187 AC6: 20:05, closed and opened in between: it counts, once, with the cook on it: " + JSON.stringify(r) + await kcal(p));
  await cross(p, "Salmon bowl"); s = await h.st(p); ok(s.feedback.find((q) => q.recipeId === RID).status === "not-used" && s.feedback.find((q) => q.recipeId === RID).prep?.went === "as" && s.feedback.length === 2, "B187 AC4: and the cross keeps the cook's answer"); await p.context().close();

  // ---- a cook 0.4.18 left waiting for I ate it, in Lunch
  p = await open("14:25", { [DAY]: [] }, { seed: (sd) => { const items = its(sd, "w", [["Egg", 150], ["Oats", 60]]); sd.cook = { id: "ck", startedAt: "2026-11-15T12:30:00.000Z", cookedAt: "2026-11-15T12:50:00.000Z", title: "Eggs & Oats", stage: "eat", steps: 2, plate: { items, title: "Eggs & Oats", portion: null, pick: "meal:lunch", recorded: { cardId: "L", date: DAY, slot: "Lunch", at: "2026-11-15T12:45:00.000Z", live: true } }, inView: false, ui: { step: "after", ticks: ["s0", "s1"], went: "not", different: "More salt", final: PNG } }; sd.feedback = [{ id: "L", meal: { id: "mL", title: "Eggs & Oats", items, portion: 210, savedAt: "2026-11-15T12:45:00.000Z" }, status: "eaten", taste: "", notes: "Mine", createdAt: "2026-11-15T12:45:00.000Z", slot: { date: DAY, slotId: "lunch", name: "Lunch", time: "13:45" } }]; } });
  await p.waitForTimeout(2500); s = await h.st(p); r = await rows(p);
  ok(!s.cook && s.feedback.length === 1 && s.feedback[0].notes === "Mine" && s.feedback[0].prep?.different === "More salt" && /^Lunch, 13:45 Eggs & Oats Eaten 13:45/.test(r[1]) && !ASKS.test(await h.main(p)), "B187 AC6, AC10: a cook that waited from 0.4.18 ends into its meal by itself, and Today stays in view: " + JSON.stringify(r) + JSON.stringify(s.feedback.map((q) => [q.id, q.notes, q.prep, q.photos?.length])) + !!s.cook); await p.context().close();

  // ---- a dish cooked in no slot still has I ate it
  p = await h.open({ foods: ["Egg", "Oats"], time: iso("16:00") }); await CE.start(p); await CE.toEnd(p); t = one(await p.locator(".cook-mode").innerText()); await CE.cooked(p); await h.tab(p, "Today");
  ok(/waits on every page/.test(t) && await p.locator(".open-cook .open-go").count() === 1 && /I ate it/.test(await h.main(p)), "B187, not changed: a dish cooked in no slot waits for I ate it"); await p.context().close();

  // ---- row 6: the Plan
  const day14 = async (p) => { await h.tab(p, "Plan"); await p.getByRole("tab").filter({ hasText: /14/ }).first().click(); await p.waitForTimeout(700); };
  p = await open("21:00", { [OLD]: ["lunch"], [YD]: ["breakfast", "lunch", "dinner"], [DAY]: ["breakfast", "lunch"] }, {}); await p.evaluate(() => localStorage.setItem("chefmealan-clock-from", "2026-11-14")); p = await reopen(p, "21:00"); s = await h.st(p);
  ok(s.feedback.filter((q) => q.slot.date === YD).length === 3 && !s.feedback.some((q) => q.slot.date === OLD), "B187: the app opened a day later counts yesterday too; a day before the clock counted is left alone (AC10)");
  await h.tab(p, "Plan"); let cards = (await p.locator(".plan-slot").allInnerTexts()).map(one);
  ok(/^Breakfast, 07:30 Eggs & Oats ✓ As planned · 458 kcal · 27 g protein$/.test(cards[0]) && await p.locator(".plan-slot-eaten .slot-x").count() === 2 && /^Dinner, 20:00 Pick a meal$/.test(cards[2]), "B187 AC7: the Plan, today: the Plan's own card, with the cross: " + JSON.stringify(cards)); await shot(p, "z-t");
  await day14(p); cards = (await p.locator(".plan-past .plan-slot").allInnerTexts()).map(one); t = await h.main(p);
  ok(cards.length === 3 && cards.every((x) => /✓ As planned · /.test(x)) && /1,614 of 2,200 kcal/.test(t) && !ASKS.test(t), "B187 AC7: a day gone by has the same cards and no question: " + JSON.stringify(cards)); await shot(p, "z-a");
  await cross(p, "Salmon"); cards = (await p.locator(".plan-past .plan-slot").allInnerTexts()).map(one); t = await h.main(p);
  ok(/^Dinner, 20:00 Pick a meal$/.test(cards[2]) && / 915 of 2,200 kcal/.test(t) && !ASKS.test(t), "B187 AC7: the cross there: the Plan's own open slot, and the numbers: " + JSON.stringify(cards)); await shot(p, "z-b");
  await p.locator(".plan-past .plan-slot").filter({ hasText: "Pick a meal" }).click(); await p.waitForTimeout(700); ok(await p.locator(".pick-sheet").count() === 1, "B187 AC7: a tap on it opens Pick a meal");
  await p.locator(".pick-sheet .pick-row").first().click(); await p.waitForTimeout(1000); cards = (await p.locator(".plan-past .plan-slot").allInnerTexts()).map(one); s = await h.st(p);
  ok(/✓ As planned/.test(cards[2]) && s.feedback.filter((q) => q.status === "eaten" && q.slot.date === YD).length === 3, "B187 AC7: a meal picked for a slot gone by counts at once: " + JSON.stringify(cards));
  await p.getByRole("tab").filter({ hasText: /12/ }).first().click(); await p.waitForTimeout(700); cards = (await p.locator(".plan-past .plan-slot").allInnerTexts()).map(one); t = await h.main(p);
  ok(/^Lunch, 13:45 Skyr & Oats Planned · 458 kcal/.test(cards[1]) && !/As planned/.test(t) && !/458 of 2,200/.test(t), "B187 AC10: a day from before counts as it did: " + JSON.stringify(cards));
  p = await reopen(p, "21:10"); s = await h.st(p); ok(s.feedback.filter((q) => q.status === "eaten").length === 5 && s.feedback.length === 6, "B187: closed and opened: five meals count, one is taken out and stored");
  // the same plan, a day as it was skipped before
  await p.context().close();

  // ---- three languages at 360 px
  for (const [lang, word] of [["en", "As planned"], ["sr-Latn", "Kako je planirano"], ["de", "Wie geplant"]]) {
    p = await open("14:25", undefined, { seed: (sd, planned) => { planned[DAY].lunch.title = "Skyr natural with oats, blueberries and a spoon of peanut butter"; } }); await p.setViewportSize({ width: 360, height: 740 }); await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.reload(); await p.waitForTimeout(1800);
    for (const nav of ["home", "plan"]) { await p.locator(`nav [data-nav="${nav}"]`).click(); await p.waitForTimeout(800);
      const g = await p.evaluate(() => [...document.querySelectorAll(".today-meals .today-row, .plan-slot-eaten")].map((e) => { const x = e.querySelector(".slot-x")?.getBoundingClientRect(), b = e.getBoundingClientRect(); return { t: e.innerText.replace(/\s+/g, " "), w: x ? Math.round(x.width) : 0, ht: x ? Math.round(x.height) : 0, in: !x || x.right <= b.right + 1, cut: [...e.querySelectorAll("b, small")].some((q) => q.scrollWidth > q.clientWidth + 1 && getComputedStyle(q).overflow !== "visible") }; }));
      const wide = await p.evaluate(() => document.documentElement.scrollWidth), txt = g.map((x) => x.t).join(" | ");
      ok(g.length >= 2 && g.every((x) => x.in && x.w >= 44 && x.ht >= 44) && wide <= 360 && (txt.match(new RegExp(word, "g")) || []).length === 2 && (lang === "en" || !/As planned|Planned|undefined/.test(txt)), `B187: ${lang} at 360 px, ${nav}: the cards fit, the cross is 44 by 44, in its words: ${txt} (${wide})`);
      await shot(p, `${lang}-${nav}`); }
    await p.context().close();
  }
} catch (e) { ok(false, "the walk went through: " + e.message + "\n" + e.stack.split("\n").slice(1, 4).join("\n")); } await h.end(); })();
