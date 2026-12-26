// B177 (0.3.214, board Stories314; product model 1.5, R9; Coach Milan, Go 1 December 2026, 13:22): only eaten waits. The phone's
// clock: Sunday 15 November 2026, 18:00; Lunch was at 13:45, Dinner is at 20:00. After every write the app is closed and
// opened. AC1: setting a meal that passed logs nothing. AC2: the bar says Draft from the first opening, Saved once the plate
// is somewhere. AC3: Eat it ›, then I ate it, logs the meal once. AC4: a meal ahead is planned at the tap. AC5: the buttons keep
// their words. AC6: a draft is a line in Open, Go on › and ✕. AC7, AC8: a dish cooked with no meal is a line in Open, and I ate
// it asks which meal in the line. AC9: Plan asks once. AC11: what was logged before stays. German: Entwurf.
// Changed by DT364 A (0.3.218; Coach Milan 4 December 14:07, Go): an empty plate shows the grey PD card (.pd-empty) under On your plate, with Add a food to see its PD and numbers, in place of the drawn plate and Nothing on your plate yet.; Today's draft line says Finish it ›.
// Changed by DT371 (0.4.5, board Stories323; product model 3.0, R9): Meal and day is a sheet that closes by itself after a tap;
// a meal that passed is eaten at the tap, at its time; a meal ahead is planned; the tag says Draft or In Plan; there is no
// Eat it. AC1, AC3, AC4 and AC5 check that; AC6 to AC11 are as they were.
// Changed by B187 (0.4.19, board Stories342): a cooked dish given its meal in the Plan ends its cook into that meal, and counts when its time has passed.
// Changed by DT385 (0.4.20, board Stories340; model 3.10): the Plate has no save button; its last row, Recipe, makes a recipe from the plate.
// Changed by DT393 (0.4.27, board Stories350; product model 3.13): the tag beside Plate names the slot and its day; in no slot there is no tag.
const closeMeal = require("./close-meal.cjs");
const start = require("./plate157.cjs");
const CE = require("./cook-eat.cjs");
const PORT = "3573";
(async () => { const h = await start(PORT); const { ok } = h; try {
  const eaten = async (p) => (await h.st(p)).feedback.filter((f) => f.status === "eaten");
  const status = async (p) => (await p.locator(".plate-status").count()) ? (await p.locator(".plate-status").first().innerText()).trim() : "";
  const reopen = async (p) => { await p.reload(); await p.waitForTimeout(1600); };
  const pen = async (p) => { await p.locator(".plan-line-pen").click(); await p.waitForTimeout(400); };
  // ---- AC2: Draft from the first opening. AC5, changed by DT371: there is no Eat it; the end keeps Save it to My recipes
  let p = await h.open();
  ok(await status(p) === "", "AC2: the bar has no tag beside Plate from the first opening");
  ok(/^$/.test((await p.locator(".plate-end").innerText()).replace(/\s+/g, " ").trim()), "AC5, changed by DT385: no Eat it and no save button: " + (await p.locator(".plate-end").innerText()).replace(/\s+/g, " ").trim());
  // ---- AC6, changed by DT373 (0.4.7, board Stories325, AC7; Coach Milan's Go, 12 December 2026, 14:48): no line on Today for
  // a draft; Chef carries its dot and the tag Draft on A meal (DT370), and A meal opens the Plate as I left it
  await h.tab(p, "Today");
  // changed by DT377 (0.4.11, AC10): the dot stands on Plate; a tap on Plate opens the plate as I left it; the sheet is gone
  ok(await p.locator(".open-draft, .open-block").count() === 0 && await p.locator('nav [data-nav="plate"] .chef-dot').count() === 1, "AC6, DT373, DT377: no draft line on Today; Plate carries its dot");
  ok((await eaten(p)).length === 0, "AC6: the day's numbers have not moved");
  await require("./chef.cjs").toPlate(p, 800);
  ok(/\/plate/.test(p.url()) && (await h.st(p)).items.length === 3 && await status(p) === "", "AC6, DT377: Plate opens the plate as I left it, no tag");
  // ---- AC1 and AC3, changed by DT371 (0.4.5, board Stories323; product model 3.0, R9): Lunch, its time passed, is eaten
  // at the tap, once, at the meal's time; there is no Eat it and no I ate it on the Plate. plate-saves.cjs checks the rest.
  await pen(p); await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(700); await closeMeal(p);
  let e = await eaten(p);
  ok(e.length === 1 && e[0].slot?.slotId === "lunch" && e[0].meal.items.length === 3 && new Date(e[0].createdAt).getHours() === 13 && new Date(e[0].createdAt).getMinutes() === 45 && await status(p) === "Lunch, today", "AC1, changed by DT371: Lunch set at 18:00 (it was at 13:45) is eaten at 13:45, once, with every food; the tag says Lunch, today");
  await reopen(p);
  ok((await eaten(p)).length === 1 && /^Lunch/.test(await h.line(p)) && await status(p) === "Lunch, today", "AC3, changed by DT371: the app closed and opened: Lunch holds it once, still Lunch, today");
  await p.context().close();
  // ---- AC4: a meal ahead is planned at the tap; changed by DT371: the tag says In Plan, the line has no word Planned
  p = await h.open();
  await pen(p); await h.row(p, "Dinner", ".meal-line-open").click(); await p.waitForTimeout(700); await closeMeal(p);
  let plan = await h.plan(p);
  ok((await eaten(p)).length === 0 && plan["2026-11-15"]?.dinner?.items?.length === 3 && !/Planned/.test(await h.line(p)) && await status(p) === "Dinner, today", "AC4: Dinner (20:00): in the plan at the tap; changed by DT371: the tag says Dinner, today; nothing counts");
  await reopen(p);
  ok((await h.plan(p))["2026-11-15"]?.dinner?.items?.length === 3 && await status(p) === "Dinner, today", "AC4: closed and opened: still planned, still Dinner, today");
  await p.context().close();
  // ---- AC6, changed by DT373: Today has no line to empty the draft; it stays on the Plate until I empty it there
  p = await h.open();
  await h.tab(p, "Today");
  ok(await p.locator(".open-draft").count() === 0 && (await h.st(p)).items.length === 3 && (await eaten(p)).length === 0, "AC6, DT373: nothing on Today empties the draft; the plate keeps its foods; nothing was logged");
  await reopen(p);
  ok((await h.st(p)).items.length === 3 && await p.locator(".open-block").count() === 0, "AC6: closed and opened: the same");
  await p.context().close();
  // ---- AC7, AC8: cooked with no meal: a line in Open; I ate it asks which meal in the line
  p = await h.open({ foods: ["Egg"] });
  if ((await CE.start(p)) === "cook") { await CE.toEnd(p); await CE.cooked(p); }
  line = p.locator(".open-cook");
  ok(await line.count() === 1 && /no meal yet/.test(await line.innerText()) && (await line.locator(".open-go").innerText()).trim() === "I ate it" && await p.locator(".cook-strip").count() === 0, "AC7: Today: the dish cooked with no meal is a line in Open, Cooked at · no meal yet, with I ate it; no strip");
  await line.locator(".open-go").click(); await p.waitForTimeout(500);
  ok(await p.locator(".open-which .pcal-row").count() >= 3 && /Which meal was it\?/.test(await h.body(p)) && (await eaten(p)).length === 0, "AC8: I ate it asks Which meal was it? in the line; nothing logged yet");
  await p.locator(".open-which .pcal-row").filter({ hasText: /^\s*(✓\s*)?Dinner/ }).click(); await p.waitForTimeout(2400);
  e = await eaten(p);
  ok(e.length === 1 && e[0].slot?.slotId === "dinner" && await p.locator(".open-cook").count() === 0, "AC8: a tap on Dinner logs it there, once; the line leaves");
  await reopen(p);
  ok((await eaten(p)).length === 1 && !(await h.st(p)).cook?.plate?.items, "AC8: closed and opened: Dinner holds it once");
  await p.context().close();
  // ---- AC9: Plan asks once. A recipe cooked today, with no meal
  const rec = (sd) => { const F = (n) => sd.foods.find((f) => f.name.startsWith(n)); const items = [{ id: "r1", food: F("Skyr"), grams: 200, locked: false }, { id: "r2", food: F("Oats"), grams: 60, locked: false }];
    sd.meals = [{ id: "m-bowl", title: "Skyr bowl", items, portion: 260, savedAt: "2026-11-10T10:00:00Z", steps: ["Mix."] }];
    sd.cook = { id: "c-9", startedAt: "2026-11-15T17:20:00+01:00", cookedAt: "2026-11-15T17:40:00+01:00", title: "Skyr bowl", recipeId: "m-bowl", stage: "eat", plate: { items, title: "Skyr bowl" }, ui: {}, inView: false, steps: 1 }; };
  p = await h.open({ foods: [], seed: rec });
  await h.tab(p, "Plan");
  await p.locator(".plan-slot").filter({ hasText: /Dinner/ }).first().click(); await p.waitForTimeout(700);
  await p.locator(".pick-row").filter({ hasText: "Skyr bowl" }).first().click(); await p.waitForTimeout(500);
  const ask = p.locator(".plan-cook-ask");
  ok(await ask.count() === 1 && /You cooked Skyr bowl today at 17:40\./.test(await ask.innerText()) && /Is this that dinner\?/.test(await ask.innerText()), "AC9: Plan asks: You cooked Skyr bowl today at 17:40. Is this that dinner?");
  await ask.getByRole("button", { name: "Yes, this is it" }).click(); await p.waitForTimeout(800);
  let s = await h.st(p); plan = await h.plan(p);
  ok(!s.cook && s.feedback.filter((f) => f.slot?.slotId === "dinner").length === 1 && s.feedback.find((f) => f.slot?.slotId === "dinner").status === "prepared" && !plan["2026-11-15"]?.dinner?.dishes && /\/plan/.test(p.url()) && await p.locator(".plan-day .plan-slot").filter({ hasText: /^Dinner/ }).filter({ hasText: "Skyr bowl" }).count() === 1, "AC9, changed by B187: Yes: the cooked dish is the dinner, once; its cook has ended, and I am still on the Plan");
  await reopen(p);
  ok(!(await h.st(p)).cook && (await h.st(p)).feedback.length === 1 && (await h.plan(p))["2026-11-15"]?.dinner?.cooked === (await h.st(p)).feedback[0].id, "AC9: closed and opened: still the dinner, once");
  await h.tab(p, "Today");
  ok(await p.locator(".today-row.is-planned").filter({ hasText: "Skyr bowl" }).count() === 1 && await p.locator(".open-cook").count() === 0, "AC9: Today has it in its meal's place, not in Open");
  await p.context().close();
  p = await h.open({ foods: [], seed: rec });
  await h.tab(p, "Plan");
  await p.locator(".plan-slot").filter({ hasText: /Dinner/ }).first().click(); await p.waitForTimeout(700);
  await p.locator(".pick-row").filter({ hasText: "Skyr bowl" }).first().click(); await p.waitForTimeout(500);
  await p.locator(".plan-cook-ask").getByRole("button", { name: "No, plan it again" }).click(); await p.waitForTimeout(800);
  plan = await h.plan(p); s = await h.st(p);
  ok(plan["2026-11-15"]?.dinner?.mealId === "m-bowl" && s.cook.planAsked === true && !s.cook.plate.pick, "AC9: No: it is planned a second time; the cooked dish keeps no meal");
  await p.locator(".plan-slot").filter({ hasText: /Lunch/ }).first().click().catch(() => {}); await p.waitForTimeout(600);
  if (await p.locator(".pick-row").count()) { await p.locator(".pick-row").filter({ hasText: "Skyr bowl" }).first().click(); await p.waitForTimeout(500); }
  ok(await p.locator(".plan-cook-ask").count() === 0, "AC9: it asks once: not again");
  await p.context().close();
  // ---- AC11: a meal the pencil logged before this release stays as it was
  p = await h.open({ foods: [], seed: (sd) => { const F = (n) => sd.foods.find((f) => f.name.startsWith(n)); sd.feedback = [{ id: "old-1", meal: { id: "mo", title: "Skyr", items: [{ id: "o1", food: F("Skyr"), grams: 200, locked: false }], portion: 200, savedAt: "2026-11-15T13:45:00+01:00" }, status: "eaten", taste: "", notes: "", createdAt: "2026-11-15T13:45:00+01:00", slot: { date: "2026-11-15", slotId: "lunch", name: "Lunch", time: "13:45" } }]; } });
  await reopen(p);
  ok((await eaten(p)).map((f) => f.id).join() === "old-1", "AC11: the meal logged before is there, as it was, after the app is closed and opened");
  await p.context().close();
  // ---- German
  p = await h.open({ seed: () => {} });
  await p.evaluate(() => localStorage.setItem("chefmealan-lang", "de")); await reopen(p);
  ok(await status(p) === "", "German, changed by DT393: in no slot there is no tag, no Entwurf");
  await p.context().close();
} catch (e) { ok(false, "walkthrough error: " + (e && e.message)); } finally { await h.end(); } })();
