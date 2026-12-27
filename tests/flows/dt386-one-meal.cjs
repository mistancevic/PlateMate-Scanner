// DT386 (0.4.21, board Stories346; Coach Milan, Go 22 December 2026, 13:20; product model 3.11): one meal, one page. A tap on a meal
// of my day opens the meal itself: a planned recipe has one page from Today and from the Plan, every other meal opens on the Plate,
// with no sheet and no copy. A change there is saved in its slot. Rows 3 to 5 of the board, AC1 to AC13. Each meal is opened twice;
// opening writes nothing; the app is closed and opened after each new write. SHOTS=<dir> keeps pictures.
// Changed by DT393 (0.4.27, board Stories350; product model 3.13): the tag beside Plate names the slot and its day; in no slot there is no tag.
const start = require("./plate157.cjs"), CE = require("./cook-eat.cjs"), swipe = require("./swipe.cjs");
const path = require("node:path");
const PORT = "3686", DAY = "2026-11-15", NEXT = "2026-11-16", SHOTS = process.env.SHOTS || "";
(async () => { const h = await start(PORT); const { ok } = h; try {
  const one = (t) => t.replace(/\s+/g, " ").trim(), iso = (t, d = DAY) => `${d}T${t}:00+01:00`;
  const its = (sd, id, l) => l.map(([n, g], i) => ({ id: id + i, food: structuredClone(sd.foods.find((f) => f.name.startsWith(n))), grams: g, locked: false }));
  const sum = (x) => x.reduce((a, i) => ({ k: a.k + i.food.calories * i.grams / 100, p: a.p + i.food.protein * i.grams / 100 }), { k: 0, p: 0 });
  const meal = (title, items, more = {}) => { const n = sum(items); return { title, kcal: Math.round(n.k), protein: Math.round(n.p), source: "plate", items, portion: items.reduce((a, i) => a + i.grams, 0), ...more }; };
  const pot = (sd) => ({ id: "r-pot", title: "Salmon pot", items: its(sd, "o", [["Salmon", 600], ["Rice", 800]]), portion: 350, makes: { n: 4, unit: "portions" }, steps: ["Cook the rice", "Bake the salmon"], savedAt: "2026-11-01T10:00:00Z" });
  const ofPot = (r, n = 1) => { const t = sum(r.items); return { title: r.title, kcal: Math.round(t.k / 4) * n, protein: Math.round(t.p / 4) * n, source: "mine", mealId: r.id, items: structuredClone(r.items), portion: 350, servings: 4, amount: n, usual: n }; };
  const DIN = [["Salmon", 180], ["Rice", 80]];
  // the app opened on a tab, with the plan and the recipes given
  const open = async (fill, tab = "Plan", o = {}) => { const planned = {}; const p = await h.open({ foods: [], planned, ...o, seed: (sd) => fill(sd, planned) }); await h.tab(p, tab); return p; };
  const reopen = async (p, tab, t = "18:20", d = DAY) => { await p.waitForTimeout(900); const c = p.context(); await p.close(); const q = await c.newPage(); await q.clock.install({ time: new Date(iso(t, d)) }); await q.goto(h.U + "/today"); await q.waitForTimeout(1600); if (tab) await h.tab(q, tab); return q; };
  const day = async (p, n) => { await p.locator(".day-strip button").filter({ hasText: String(n) }).last().click(); await p.waitForTimeout(500); };
  const inPlan = (p, t) => p.locator(".plan-slot-set").filter({ hasText: t }).first(), onToday = (p, t) => p.locator(".today-meals .today-row").filter({ hasText: t }).first();
  const tapPlan = async (p, t) => { await inPlan(p, t).click(); await p.waitForTimeout(1300); }, tapToday = async (p, t) => { await onToday(p, t).locator(".today-row-text").click(); await p.waitForTimeout(1300); };
  const grams = (p, n) => p.locator(`input[aria-label^="Grams of ${n}"]`).first();
  const set = async (p, n, g) => { await grams(p, n).fill(String(g)); await grams(p, n).blur(); await p.waitForTimeout(900); };
  const tag = (p) => require("./slot-of.cjs")(p) /* DT401: the Plan block says it, no tag */, foods = (s) => s.items.map((i) => `${i.food.name.split(",")[0]} ${Math.round(i.grams)}`).join(", ");
  const kept = (s) => s.meals.map((m) => m.title + (m.draft ? " (Draft)" : "")).join(", "), pd = async (l) => (one(await l.innerText()).match(/PD ([\d.]+)/) || [])[1];
  const note = (p) => p.locator(".plate-was").count();
  let shotN = 0; const shot = async (p, n) => { if (SHOTS) { await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: path.join(SHOTS, `${String(++shotN).padStart(2, "0")}-${n}.png`), fullPage: true }); } };

  // ---- row 3 and 4: a dinner made on the Plate. AC1 to AC5, AC13 ----
  let p = await open((sd, pl) => { pl[DAY] = { dinner: meal("Salmon dinner", its(sd, "d", DIN)) }; });
  let was = JSON.stringify(await h.plan(p)); await tapPlan(p, "Salmon dinner"); let t = await h.main(p), s = await h.st(p);
  ok(await p.locator(".sheet").count() === 0 && foods(s) === "Salmon 180, Rice 80", "AC1: a tap in the Plan: the Plate opens with its foods, no sheet: " + foods(s));
  ok(/Dinner, today/.test(await tag(p)) && /^Dinner Sunday, 15 November, 20:00/.test(await h.line(p)) && !/Put it in|Eat it|Goes into your plan/.test(t), "AC2: the tag says Dinner, today, the Plan block says Dinner with its day and time, no Put it in, no Eat it: " + await tag(p) + " | " + await h.line(p));
  ok(JSON.stringify(await h.plan(p)) === was && s.meals.length === 0 && !await note(p), "Opening it writes nothing: the plan is the same, My recipes too, Chef Mealan says nothing"); await shot(p, "3b");
  const plateOf = async () => one(await p.locator(".target-card, .pd-card, .plate-card").first().innerText().catch(async () => h.main(p)));
  await set(p, "Rice", 150); s = await h.st(p); let m = (await h.plan(p))[DAY].dinner;
  ok(m.items[1].grams === 150 && m.kcal === Math.round(sum(m.items).k) && m.title === "Salmon dinner", `AC3: rice 80 to 150 g is in the plan at once: ${m.kcal} kcal`);
  const bigPd = (await h.main(p)).match(/PD ([\d.]+) Energy/)[1];
  await h.tab(p, "Plan"); ok(one(await inPlan(p, "Salmon dinner").innerText()).includes(`${m.kcal} kcal · ${m.protein} g`), "AC3: the Plan shows it: " + one(await inPlan(p, "Salmon dinner").innerText()));
  ok(await pd(inPlan(p, "Salmon dinner")) === bigPd && one(await p.locator(".plan-row").first().innerText()).startsWith(bigPd), `AC13: PD ${bigPd} on the Plate, in the row and for the day: ` + one(await p.locator(".plan-row").first().innerText())); await shot(p, "3d");
  await h.tab(p, "Today"); ok(one(await onToday(p, "Salmon dinner").innerText()).includes(`Planned · ${m.kcal} kcal`), "AC3: Today shows it");
  p = await reopen(p, "Today"); was = JSON.stringify(await h.plan(p)); ok(JSON.parse(was)[DAY].dinner.items[1].grams === 150, "AC3: closed and opened: it is there");
  await tapToday(p, "Salmon dinner"); s = await h.st(p); ok(foods(s) === "Salmon 180, Rice 150" && /Dinner, today/.test(await tag(p)) && /^Dinner Sunday/.test(await h.line(p)), "AC5: from Today the same Plate opens: " + foods(s));
  await h.tab(p, "Plan"); await tapPlan(p, "Salmon dinner"); await h.tab(p, "Today"); await tapToday(p, "Salmon dinner"); s = await h.st(p);
  ok(s.meals.length === 0 && !s.oldPlate && !await note(p) && JSON.stringify(await h.plan(p)) === was, "AC4: opened three times: one meal, nothing new in My recipes, no message: " + kept(s)); await shot(p, "4b");
  // AC7: the Plan block, then the cross
  await p.locator(".meal-line .plan-line-pen").first().click(); await p.waitForTimeout(600); await h.row(p, "Dinner", ".meal-sheet").locator(".slot-x").click(); await p.waitForTimeout(600); await shot(p, "4c");
  await p.locator(".meal-sheet .meal-sheet-done button").click(); await p.waitForTimeout(600); s = await h.st(p);
  ok(!(await h.plan(p))[DAY]?.dinner && foods(s) === "Salmon 180, Rice 150" && !/, (today|tomorrow)/.test(await tag(p)), "AC7: the cross: the slot is open and the meal stays, on the Plate: " + foods(s));
  p = await reopen(p, "Today"); s = await h.st(p); ok(/Dinner, 20:00.* Pick a meal/.test(one(await p.locator(".today-meals").innerText())) && s.items.length === 2, "AC7: closed and opened: the slot is open, the meal is stored"); await p.context().close();

  // ---- AC6: another plate was open ----
  p = await open((sd, pl) => { sd.items = its(sd, "x", [["Skyr", 250], ["Oats", 40]]); pl[DAY] = { dinner: meal("Salmon dinner", its(sd, "d", DIN)) }; pl[NEXT] = { lunch: meal("Rice lunch", its(sd, "l", [["Rice", 250], ["Egg", 104]])) }; });
  await tapPlan(p, "Salmon dinner"); s = await h.st(p); t = one(await p.locator(".plate-was").first().innerText().catch(() => ""));
  ok(foods(s) === "Salmon 180, Rice 80" && s.meals.length === 1 && s.meals[0].draft && /The one that was there before is in Recipes\./.test(t), "AC6: my skyr and oats are kept, and the message says where: " + t); await shot(p, "6");
  await h.tab(p, "Plan"); await day(p, 16); await tapPlan(p, "Rice lunch"); s = await h.st(p);
  ok(foods(s) === "Rice 250, Eggs 104" && s.meals.length === 1 && !await note(p) && (await h.plan(p))[DAY].dinner.items.length === 2, "From one meal of my day to another: no copy, no message: " + kept(s) + " | " + foods(s) + " | " + await note(p));
  // a meal of another day, left and opened again, also after the app was closed
  await set(p, "Rice", 200); await h.tab(p, "Recipes"); await h.tab(p, "Plate"); s = await h.st(p);
  ok(/Lunch, tomorrow/.test(await tag(p)) && /^Lunch .*16 November/.test(await h.line(p)), "Another tab and back: tomorrow's lunch is still that meal: " + await h.line(p));
  p = await reopen(p, "Plate"); ok(/Lunch, tomorrow/.test(await tag(p)) && /^Lunch /.test(await h.line(p)), "Closed and opened: it still is: " + await h.line(p)); await set(p, "Rice", 220);
  ok((await h.plan(p))[NEXT].lunch.items[0].grams === 220 && (await h.st(p)).meals.length === 1, "and a change goes into tomorrow's lunch");
  // emptied in the Plan: the plate does not put itself back
  await h.tab(p, "Plan"); await day(p, 16); await swipe(p, inPlan(p, "Rice lunch"), "right"); await p.waitForTimeout(700); await h.tab(p, "Plate"); s = await h.st(p);
  ok(!(await h.plan(p))[NEXT] && s.items.length === 2 && !/, (today|tomorrow)/.test(await tag(p)), "Emptied by a swipe in the Plan: it stays out, its foods stay on the Plate"); await p.context().close();

  // Put them together: my foods join that dinner
  p = await open((sd, pl) => { sd.items = its(sd, "x", [["Skyr", 250]]); pl[DAY] = { dinner: meal("Salmon dinner", its(sd, "d", DIN)) }; }); await tapPlan(p, "Salmon dinner");
  await p.locator(".plate-was").getByRole("button", { name: /Put them together/ }).click(); await p.waitForTimeout(1200); s = await h.st(p); m = (await h.plan(p))[DAY].dinner;
  ok(m.items.length === 3 && m.items.some((i) => /^Skyr/.test(i.food.name)) && /Dinner, today/.test(await tag(p)) && s.meals.length === 0, "Put them together: my skyr is in that dinner, one meal: " + foods(s)); await p.context().close();

  // ---- row 5: a recipe that makes 4, planned. AC8, AC9 ----
  p = await open((sd, pl) => { const r = pot(sd); sd.meals = [r]; pl[DAY] = { dinner: ofPot(r) }; pl[NEXT] = { dinner: ofPot(r) }; });
  const page = async () => ({ block: one(await p.locator(".rq .plan-block").innerText()), btn: await p.locator(".rq-slot-change").allInnerTexts(), t: await h.main(p), prep: await p.locator(".rq").getByRole("button", { name: /Prepare it/ }).count() });
  await tapPlan(p, "Salmon pot"); const a = await page(); await shot(p, "5a");
  await h.tab(p, "Today"); await tapToday(p, "Salmon pot"); const b = await page();
  for (const [x, n] of [[a, "the Plan"], [b, "Today"]]) ok(/Dinner Sunday, 15 November, 20:00/.test(x.block) && x.btn.length === 1 && x.btn[0] === "Change it on the Plate" && /For Sunday's dinner only\. The recipe stays as it is\./.test(x.t) && x.prep > 0 && !/What do you do with it|Swap it|Empty the slot|Skip it today|Put it on the Plate/.test(x.t), `AC8: from ${n}: the Plan block says Dinner, Prepare it, one button Change it on the Plate: ${x.block}`);
  ok(a.t.replace(/.*?Salmon pot/, "") === b.t.replace(/.*?Salmon pot/, ""), "AC8: the page is the same from both");
  was = JSON.stringify(await h.plan(p)); await p.locator(".rq-slot-change").click(); await p.waitForTimeout(1300); s = await h.st(p);
  ok(foods(s) === "Salmon 150, Rice 200" && s.items[0].dish?.n === 1 && s.items[0].dish?.of === 4 && /1 of 4/.test(await h.main(p)) && /^Dinner Sunday/.test(await h.line(p)) && JSON.stringify(await h.plan(p)) === was, "AC9: the Plate holds 1 of 4 in Dinner, and nothing is written: " + foods(s)); await shot(p, "5c");
  await p.locator(".dish-row .dish-portions .icon").last().click(); await p.waitForTimeout(900); m = (await h.plan(p))[DAY].dinner;
  ok(m.amount === 2 && m.servings === 4 && m.mealId === "r-pot" && m.kcal === 2 * JSON.parse(was)[DAY].dinner.kcal, "AC9: 2 of 4 is two portions of the recipe in that dinner: " + m.kcal);
  p = await reopen(p, "Today"); await h.tab(p, "Plate"); await (async () => { await h.addFood(p, "Skyr"); await h.closeMore(p); })(); m = (await h.plan(p))[DAY].dinner; s = await h.st(p);
  ok(m.own === 2 && m.mealId === "r-pot" && m.items.length === 3 && s.meals.length === 1 && s.meals[0].items.map((i) => i.grams).join() === "600,800" && (await h.plan(p))[NEXT].dinner.amount === 1, "AC9: a food more is for that dinner only: the recipe and tomorrow's dinner stay");
  p = await reopen(p, "Plan"); await tapPlan(p, "Salmon pot"); s = await h.st(p); ok(s.items.length === 3 && /Dinner, today/.test(await tag(p)) && s.meals.length === 1 && (await h.plan(p))[DAY].dinner.own === 2, "AC9: closed, opened, tapped: my dinner as I changed it: " + foods(s));
  ok(/stays as it is/.test(one(await p.locator(".recipe-row").innerText())), "AC9: the Recipe row leads to the recipe: " + one(await p.locator(".recipe-row").innerText())); await p.context().close();

  // ---- AC10: cooked once, on Today once ----
  for (const from of ["page", "Plate"]) {
    p = await open((sd, pl) => { const r = pot(sd); sd.meals = [r]; pl[DAY] = { dinner: ofPot(r) }; }, "Today"); await tapToday(p, "Salmon pot");
    if (from === "Plate") { await p.locator(".rq-slot-change").click(); await p.waitForTimeout(1300); await CE.start(p); } else { await p.locator(".rq").getByRole("button", { name: /Prepare it/ }).first().click(); await p.waitForTimeout(1500); }
    await CE.toEnd(p); await CE.cooked(p); await h.tab(p, "Today"); const rows = (await p.locator(".today-meals .today-row").allInnerTexts()).map(one).filter((x) => /Salmon pot/.test(x)); m = (await h.plan(p))[DAY].dinner; s = await h.st(p);
    ok(rows.length === 1 && /^Dinner, 20:00/.test(rows[0]) && !!m.cooked && s.feedback.length === 1, `AC10: prepared from the ${from}: Dinner holds it, Today shows it once: ` + JSON.stringify(rows));
    p = await reopen(p, "Today", "20:30"); s = await h.st(p); ok(s.feedback.length === 1 && s.feedback[0].status === "eaten" && (await p.locator(".today-meals .today-row").filter({ hasText: "Salmon pot" }).count()) === 1, "AC10: after 20:00 it counts once"); await p.context().close();
  }

  // ---- AC11: Fit it on the Plate; AC12: every other meal ----
  p = await open((sd, pl) => { const r = pot(sd), st = { title: "Skyr bowl with berries", kcal: 1, protein: 1, source: "starter" }; void st;
    const a1 = meal("Pot", its(sd, "u", [["Salmon", 150], ["Rice", 200]]).map((i) => i)), b1 = meal("Skyr", its(sd, "v", [["Skyr", 200]])); sd.meals = [];
    pl[DAY] = { dinner: { title: "Pot + Skyr", kcal: a1.kcal + b1.kcal, protein: a1.protein + b1.protein, source: "plate", items: [...a1.items, ...b1.items], portion: 550, dishes: [{ title: "Pot", kcal: a1.kcal, protein: a1.protein, source: "plate", n: 2 }, { title: "Skyr", kcal: b1.kcal, protein: b1.protein, source: "plate", n: 1 }] } };
    pl[NEXT] = { lunch: { ...ofPot(r), mealId: "gone" }, dinner: meal("Plain rice", its(sd, "w", [["Rice", 400], ["Salmon", 30]])) }; });
  await tapPlan(p, "Pot"); s = await h.st(p); ok(foods(s) === "Salmon 150, Rice 200, Skyr 200" && new Set(s.items.map((i) => i.dish?.id)).size === 2 && /^Dinner Sunday/.test(await h.line(p)), "AC12: a meal of two dishes: both on the Plate, each a dish: " + foods(s)); was = JSON.stringify(await h.plan(p)); await shot(p, "12-two");
  await h.tab(p, "Plan"); await day(p, 16); await tapPlan(p, "Salmon pot"); s = await h.st(p); ok(foods(s) === "Salmon 150, Rice 200" && /^Lunch /.test(await h.line(p)) && JSON.stringify(await h.plan(p)) === was, "AC12: a meal whose recipe I deleted: my portion of it: " + foods(s));
  await h.tab(p, "Plan"); await day(p, 16); await p.locator(".plan-slot-wrap").filter({ hasText: "Plain rice" }).getByRole("button", { name: "Fit it on the Plate" }).click(); await p.waitForTimeout(1300); s = await h.st(p);
  ok(foods(s) === "Rice 400, Salmon 30" && /^Dinner Monday/.test(await h.line(p)), "AC11: Fit it on the Plate opens the same Plate: " + foods(s)); await set(p, "Salmon", 200); m = (await h.plan(p))[NEXT].dinner; ok(m.items[1].grams === 200 && m.title === "Plain rice", "AC11: the new amounts are in its slot");
  await h.tab(p, "Plan"); await day(p, 17); await p.locator(".plan-slot").filter({ hasText: "Lunch" }).first().click(); await p.waitForTimeout(700); t = one(await p.locator(".sheet").first().innerText()); ok(/Chicken, rice and greens/.test(t), "An open slot still opens Pick a meal: " + t.slice(0, 160));
  await p.locator(".sheet .pick-row, .sheet button").filter({ hasText: "Chicken, rice and greens" }).first().click(); await p.waitForTimeout(900); m = (await h.plan(p))["2026-11-17"].lunch; await tapPlan(p, "Chicken, rice and greens"); s = await h.st(p);
  ok(m.source === "starter" && s.items.length === 4 && /^Lunch Tuesday/.test(await h.line(p)) && s.meals.length === 0, "AC12: a starter opens on the Plate the same way: " + foods(s)); await p.context().close();

  // ---- the plan of 0.4.20 with that plate on the Plate: linked, nothing doubled ----
  p = await open((sd, pl) => { const x = its(sd, "d", DIN); sd.items = structuredClone(x); sd.title = "Salmon dinner"; sd.pick = "meal:dinner"; sd.plannedAt = { date: DAY, slotId: "dinner", was: null, had: 0 }; pl[DAY] = { dinner: meal("Salmon dinner", x) }; });
  was = JSON.stringify((await h.plan(p))[DAY].dinner.items); await tapPlan(p, "Salmon dinner"); s = await h.st(p);
  ok(foods(s) === "Salmon 180, Rice 80" && s.meals.length === 0 && !await note(p) && JSON.stringify((await h.plan(p))[DAY].dinner.items) === was, "A plate put in the plan by 0.4.20: the same plate opens, no copy"); await p.context().close();
} catch (e) { ok(false, "crashed: " + (e?.stack ?? e)); } await h.end(); })();
