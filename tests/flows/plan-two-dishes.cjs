// Story DT308.11, a meal that already holds something (0.3.157, board Stories242, frames d to g; Coach Milan, Go
// 18 November 11:14; Add as another dish is the main button, 18 November 10:53). Plan it on a plate: the calendar's row
// says what the meal holds. A tap on it opens one question right under the row, with three answers: Cancel, Replace it,
// Add as another dish. Add as another dish: the meal holds both, and Plan shows both. Replace it: the plate takes its
// place; the meal that was there leaves the plan and stays in My recipes. Cancel: nothing changes and the calendar stays
// open. The same question for Ate it on a meal already eaten. A meal that holds two dishes is still one meal for everything
// that reads the plan: the day's numbers count both, Today shows it and logs both, the shopping list has both dishes' foods.
// The checks name the rows of the build brief (D3 to D7).
// Changed by B151 (0.3.171, board B151; Coach Milan, Go 21 November 11:26): Plan it and Ate it left the end of a plate you
// build yourself. The pencil plans or logs the plate, and a meal that already holds a dish asks right in the pencil's
// block: Replace it, or Add as another dish. Until you answer, the plate is one more dish, so nothing is lost; there is no
// Cancel, No meal selected takes the plate out again. The plate stays on the Plate, and no message is needed. What reads
// the plan afterwards (Plan, Today, the shopping list) is as it was.
// Changed by DT364 A (0.3.218; Coach Milan 4 December 14:07, Go): the unset meal line says Choose a meal and a day, with Nothing counts until you choose. under it; the row No meal selected is gone, and a tap on the chosen meal again (.pcal-off) takes it off.
// Changed by DT371 (0.4.5, board Stories323): Meal and day on a plate you build is a sheet that closes by itself after a tap; close-meal.cjs closes the sheet or edit mode, whichever is open.
// Changed by B186 (0.4.18, board Stories341; Coach Milan, Go 20 December 2026): the question Replace it or Add as another dish is gone from the sheet
// Plan it; D4, D6 and the question for an eaten meal went with it. Two dishes stored in one slot by an earlier release stay, and this walks
// through what reads them (D5), and through the two cards the sheet shows for them.
// Changed by B187 (0.4.19, board Stories342): Today shows each dish of a planned meal as a card of its own, and both count when the time has passed.
// Changed by DT393 (0.4.27, board Stories350; product model 3.13): the tag beside Plate names the slot and its day; in no slot there is no tag.
const doneMeal = require("./done-meal.cjs"); // DT383: the sheet stays open after a tap; Done closes it
const closeMeal = require("./close-meal.cjs");
const start = require("./plate157.cjs");
const PORT = "3563";
(async () => { const h = await start(PORT); const { ok } = h; try {
  const pen = async (q) => { await q.locator(".plan-line-pen").click(); await q.waitForTimeout(400); };
  const mon = async (q) => { await q.locator(".meal-line-open .pcal-day").filter({ hasText: "Mon 16" }).click(); await q.waitForTimeout(400); };
  const empty = async (q) => { await q.locator(".plate-empty-link").click(); await q.waitForTimeout(300); await q.locator(".plate-empty-link").click(); await q.waitForTimeout(800); };
  let p = await h.open({ foods: ["Rice", "Chicken"] });
  await pen(p); await mon(p); await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(700); await doneMeal(p);
  ok((await h.plan(p))["2026-11-16"]?.lunch?.title === "Rice & Chicken breast", "Given: Monday's lunch holds Rice & Chicken breast, planned with the pencil");
  await closeMeal(p); await p.waitForTimeout(300);
  await empty(p);
  ok((await h.plan(p))["2026-11-16"]?.lunch?.title === "Rice & Chicken breast" && /^Pick a day and a time slot\b/.test(await h.line(p)), "Given: the plate is emptied; Monday's lunch stays planned, and the new plate has no meal set");
  for (const n of ["Skyr", "Oats", "Banana"]) await h.addFood(p, n); await h.closeMore(p);
  // ---- D3: the row says what it holds
  await pen(p); await mon(p); const m0 = (await h.plan(p))["2026-11-16"].lunch, lunchIs = `Lunch, 13:45 Rice & Chicken breast Planned · ${m0.kcal} kcal · ${m0.protein} g protein`;
  ok((await h.rows(p, ".meal-line-open")).join(" | ") === "Breakfast, 07:30 Nothing planned | " + lunchIs + " | Dinner, 20:00 Nothing planned", "D3, changed by B186: the slot shows what it holds: " + lunchIs);
  // ---- D4 to D7, changed by B186 (0.4.18): no question, and no second dish from this sheet. A tap on the slot changes nothing
  await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(700);
  ok(JSON.stringify((await h.plan(p))["2026-11-16"].lunch) === JSON.stringify(m0) && await p.getByRole("button", { name: /Replace it|Add as another dish/ }).count() === 0, "D4, changed by B186: a tap on a slot that holds a meal changes nothing and asks nothing");
  await p.context().close();
  // a slot that holds two dishes, the plate one of them, as 0.4.17 stored it with Add as another dish: 0.4.18 opens it as it was
  let m, was;
  const kcal = (its) => Math.round(its.reduce((n, i) => n + (i.food.calories * i.grams) / 100, 0)), prot = (its) => Math.round(its.reduce((n, i) => n + (i.food.protein * i.grams) / 100, 0));
  const stored = { "2026-11-15": {}, "2026-11-16": {} };
  const two = (sd) => { const F = (n) => sd.foods.find((f) => f.name.startsWith(n)), its = (id, l) => l.map(([n, g], i) => ({ id: id + i, food: F(n), grams: g, locked: false }));
    const a = its("a", [["Rice", 200], ["Chicken", 190]]), b = its("b", [["Skyr", 250], ["Oats", 80], ["Banana", 120]]);
    const d = (title, x) => ({ title, kcal: kcal(x), protein: prot(x), source: "plate", n: x.length });
    was = { title: "Rice & Chicken breast", kcal: kcal(a), protein: prot(a), source: "plate", items: a, portion: 390 };
    m = { title: "Rice & Chicken breast + Skyr, Oats & Banana", kcal: kcal(a) + kcal(b), protein: prot(a) + prot(b), source: "plate", items: [...a, ...b], portion: 840, dishes: [d("Rice & Chicken breast", a), d("Skyr, Oats & Banana", b)] };
    stored["2026-11-16"].lunch = m; stored["2026-11-15"].dinner = m; sd.pick = "meal:dinner"; sd.items = structuredClone(b); sd.plateAt = "2026-11-15T17:30:00+01:00"; sd.plannedAt = { date: "2026-11-15", slotId: "dinner", was, add: true, had: 0 }; };
  p = await h.open({ foods: [], seed: two, planned: stored });
  ok(JSON.stringify((await h.plan(p))["2026-11-15"].dinner.dishes) === JSON.stringify(m.dishes) && /^Dinner Sunday, 15 November, 20:00/.test(await h.line(p)), "B186 AC7: a slot that holds two dishes is as 0.4.17 stored it: " + await h.line(p));
  await pen(p);
  let c = await h.rows(p, ".meal-line-open");
  ok(c.length === 5 && c[2] === lunchIs.replace("Lunch, 13:45", "Dinner, 20:00") && /^✓ Dinner, 20:00 Skyr, Oats & Banana Planned · /.test(c[3]), "B186 AC1: two cards, the meal from before and my plate: " + JSON.stringify(c));
  await p.locator(".slot-card:not(.slot-mine) .slot-x").click(); await p.waitForTimeout(700); let q = (await h.plan(p))["2026-11-15"].dinner;
  ok(q.title === "Skyr, Oats & Banana" && !q.dishes && (await h.st(p)).feedback[0]?.meal.title === "Rice & Chicken breast" && !(await h.st(p)).plannedAt.add, "B186 AC3: the cross on the meal from before: the slot holds my plate alone, and that meal is stored");
  await p.locator(".slot-mine .slot-x").click(); await p.waitForTimeout(700);
  ok(!(await h.plan(p))["2026-11-15"]?.dinner && (await h.st(p)).items.length === 3, "my own cross then leaves the slot open, and the plate keeps its foods");
  await p.context().close();
  p = await h.open({ foods: [], seed: two, planned: stored }); await pen(p); await p.locator(".slot-mine .slot-pick").click(); await p.waitForTimeout(700);
  q = (await h.plan(p))["2026-11-15"].dinner;
  ok(q.title === "Rice & Chicken breast" && !q.dishes && (await h.st(p)).items.length === 3, "D7: my plate taken out: tonight's dinner is as it was before it");
  await p.context().close();
  // ---- D5: what reads a slot that holds both
  p = await h.open({ foods: [], seed: two, planned: stored });
  ok(/^Dinner Sunday, 15 November, 20:00/.test(await h.line(p)) && (await p.locator(".plate-status").first().innerText()).trim() === "Dinner, today" && (await h.st(p)).items.length === 3, "D5, changed by B151: the plate stays on the Plate; changed by DT371: its tag says Dinner, today");
  await h.tab(p, "Plan"); await p.locator("[role=tab]").filter({ hasText: /Mon\s*16/ }).first().click(); await p.waitForTimeout(600);
  let body = await h.body(p);
  ok(await p.locator(".plan-dish-row").count() === 2 && /Lunch, 13:45 Rice & Chicken breast[\s\S]*Lunch, 13:45 Skyr, Oats & Banana/.test(body), "D5: Plan shows both, each as its own row under Lunch, 13:45");
  ok(new RegExp(`${m.kcal.toLocaleString("en-US")} of`).test(body), "D5: the day's numbers on top count both dishes");
  // everything that reads the plan: the shopping list
  await p.locator(".plan-shop").click(); await p.waitForTimeout(600);
  const shop = await h.body(p);
  ok(/Rice/.test(shop) && /Chicken/.test(shop) && /Skyr/.test(shop) && /Oats/.test(shop) && /Banana/.test(shop), "D5: the shopping list has both dishes' foods");
  await p.keyboard.press("Escape"); await p.waitForTimeout(300);
  await p.context().close();

  // everything that reads the plan: Today shows the meal and I ate it logs both dishes
  p = await h.open({ foods: [], time: "2026-11-16T12:00:00+01:00", planned: { "2026-11-16": { lunch: m } } });
  await h.tab(p, "Today");
  body = await h.body(p);
  ok(await p.locator(".today-row.is-planned").filter({ hasText: /^Lunch/ }).count() === 2 && /Rice & Chicken breast/.test(body) && /Skyr, Oats & Banana/.test(body), "D5, changed by B187: Today shows both dishes of the meal, a card each with its own cross");
  await p.clock.setSystemTime(new Date("2026-11-16T13:46:00+01:00")); await p.evaluate(() => window.dispatchEvent(new Event("focus"))); await p.waitForTimeout(800);
  let s = await h.st(p);
  ok(s.feedback.length === 2 && s.feedback.reduce((n, f) => n + f.meal.items.length, 0) === 5 && s.feedback.every((f) => f.status === "eaten" && f.slot?.slotId === "lunch"), "D5, changed by B187: 13:46: both dishes count as that lunch, with all their foods");
  // a dish taken out again on Plan
  await p.context().close();
  p = await h.open({ foods: [], planned: { "2026-11-16": { lunch: m } } });
  await h.tab(p, "Plan"); await p.locator("[role=tab]").filter({ hasText: /Mon\s*16/ }).first().click(); await p.waitForTimeout(600);
  ok(await p.locator(".plan-dish-row").count() === 2, "Plan, Monday: the two dishes");
  await p.getByRole("button", { name: /^Empty lunch: Rice & Chicken breast$/ }).dispatchEvent("click"); await p.waitForTimeout(600);
  const left = (await h.plan(p))["2026-11-16"].lunch;
  ok(left.title === "Skyr, Oats & Banana" && !left.dishes && left.items.length === 3, "Plan: one dish taken out: the meal keeps the other, as a meal planned on its own");
  await p.context().close();

  // ---- a meal already eaten. Lunch at 13:45, and it is 18:00. Changed by B177: the pencil only sets it
  p = await h.open({ seed: (sd) => { const F = (n) => sd.foods.find((f) => f.name.startsWith(n)); sd.feedback = [{ id: "e1", meal: { id: "me1", title: "Rice & Chicken breast", items: [{ id: "e1a", food: F("Rice"), grams: 200, locked: false }], portion: 200, savedAt: "2026-11-15T13:30:00+01:00" }, status: "eaten", taste: "", notes: "", createdAt: "2026-11-15T13:45:00+01:00", slot: { date: "2026-11-15", slotId: "lunch", name: "Lunch", time: "13:45" } }]; } });
  await pen(p);
  ok(/Lunch, 13:45 Rice & Chicken breast ✓ Eaten 13:45/.test((await h.rows(p, ".meal-line-open")).join(" | ")), "today's lunch says what I ate: " + (await h.rows(p, ".meal-line-open")).join(" | "));
  // changed by B186: a tap on it changes nothing; the way to a second meal in it is its cross first
  await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(700); s = await h.st(p);
  ok(s.feedback.length === 1 && s.feedback[0].status === "eaten", "B186 AC5: a tap on a slot I ate in changes nothing: what was eaten stays, once");
  await doneMeal(p);
} catch (e) { ok(false, "walkthrough error: " + (e && e.message)); } finally { await h.end(); } })();
