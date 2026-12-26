// B151 (0.3.171, board B151; Coach Milan 21 November, Go 11:26): the pencil sets the meal, the day and the time, and asks
// nothing. The clock on the phone decides: a meal whose time is now or earlier counts (the plate is logged in that meal, at
// the meal's time, and the Plate stays on it); a meal still ahead is a plan. One line under the meals says which. The top
// line says Planned, or Eaten with Changes to this plate change this meal, and there is no second line. No meal selected
// takes it back. A meal that already holds a dish asks right there: Replace it, or Add as another dish. The end of the plate
// has no question, no Plan it and no Ate it: Prepare it and Save it to My recipes.
// Changed by B154 (0.3.172, board B154): Prepare it again is gone; the cook of a logged plate is plate-live-cook.cjs.
// The phone's clock: Sunday 15 November 2026, 18:00. Lunch was at 13:45, Dinner is at 20:00. The checks name AC1 to AC10.
// Changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026, 22:19): the end of the plate says Eat it › or Prepare it › where it said Prepare it ›.
// Changed by B177 (0.3.214, board Stories314; product model 1.5, R9; Coach Milan, Go 1 December 2026, 13:22): only eaten waits.
// A meal whose time passed, a past day, or Snack is only set: nothing is logged, the line says it counts once you eat it, and
// the bar says Draft. A meal ahead still goes into the plan at the tap, and the bar says Saved. A day gone by is eaten by Put
// it in ..., eaten. The question Replace it or Add as another dish stays for a planned meal; an eaten one is asked when eaten.
// Changed by DT364 A (0.3.218; Coach Milan 4 December 14:07, Go): the unset meal line says Choose a meal and a day, with Nothing counts until you choose. under it; the row No meal selected is gone, and a tap on the chosen meal again (.pcal-off) takes it off.
// Changed by DT371 (0.4.5, board Stories323; product model 3.0, R9; Coach Milan, Go 12 December 2026, 00:06): the Plate
// saves by itself, as B151 had it, with no word about eating. Meal and day is a sheet; a tap on a meal is the last tap and
// closes it. A meal whose time passed, on any day, is eaten at the tap, at the meal's time; a meal ahead is planned. The tag
// beside Plate says Draft or In Plan; there is no line under the meals and no word Planned or Eaten on the line. The set
// meal's time shows as text. There is no Eat it and no Put it in ..., eaten. A meal that holds a dish still asks, Replace it
// or Add as another dish; the chosen row tapped again takes the plate out. plate-saves.cjs checks the board's AC1 to AC8.
// Changed by B186 (0.4.18, board Stories341): each slot in the sheet is a card that says what it holds, a cross takes the meal out, and the sheet asks nothing.
// Changed by B187 (0.4.19, board Stories342): a planned meal counts once its time has passed (product model 3.9, R9); it was the rule of 11 December that the clock alone changes nothing.
// Changed by DT385 (0.4.20, board Stories340; model 3.10): the Plate has no save button; its last row, Recipe, makes a recipe from the plate.
// Changed by DT393 (0.4.27, board Stories350; product model 3.13): the tag beside Plate names the slot and its day; in no slot there is no tag.
const doneMeal = require("./done-meal.cjs"); // DT383: the sheet stays open after a tap; Done closes it
const closeMeal = require("./close-meal.cjs");
const start = require("./plate157.cjs");
const PORT = "3571";
(async () => { const h = await start(PORT); const { ok } = h; try {
  const pen = async (p) => { await p.locator(".plan-line-pen").click(); await p.waitForTimeout(400); };
  const eaten = async (p) => (await h.st(p)).feedback.filter((f) => f.status === "eaten");
  const day = async (p, name) => { await p.locator(".meal-line-open .pcal-day").filter({ hasText: name }).click(); await p.waitForTimeout(400); };
  const at = (iso) => { const d = new Date(iso); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
  const status = async (p) => (await p.locator(".plate-status").count()) ? (await p.locator(".plate-status").first().innerText()).trim() : "";
  const endText = async (p) => (await p.locator(".plate-end").innerText()).replace(/\s+/g, " ").trim();
  const sheetOpen = async (p) => (await p.locator(".meal-line-open").count()) === 1;
  // ---- AC10 first: a plate with no meal (skyr, oats and a banana: nothing to cook)
  let p = await h.open();
  ok(await endText(p) === "" && /Make a recipe ›/.test(await p.locator(".recipe-row").innerText()), "AC10, changed by DT385: no meal set: no Eat it and no save button; the Recipe row ends the Plate: " + await endText(p));
  ok(!/What do you do with it|Ate it|Eat it/.test(await h.main(p)) && await p.locator(".plate-end").getByText("Plan it").count() === 0, "AC10, changed by DT383: no question, no Ate it, no Eat it; Plan it is the Plan block's only");
  ok(await p.locator(".prepare-it").count() === 0, "DT371: a plate with nothing to cook has no main step");
  ok(await status(p) === "", "there is no tag from the first opening");
  await pen(p);
  ok(await p.locator(".meal-sheet .meal-line-open").count() === 1 && await p.locator(".live-line").count() === 0 && await p.locator(".for-say").count() === 0, "DT371: the pencil opens Meal and day as a sheet, with no line about what a tap does");
  // ---- AC1, changed by DT371: a meal that passed is eaten at the tap, at its time; the sheet closes
  await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(700); await doneMeal(p);
  ok(!(await sheetOpen(p)), "AC1: a tap on today's Lunch (13:45, it is 18:00) asks nothing, and the sheet closes");
  let e = await eaten(p);
  ok(e.length === 1 && e[0].slot?.slotId === "lunch" && at(e[0].createdAt) === "13:45" && e[0].meal.items.length === 3 && await status(p) === "Lunch, today", "AC1: Lunch is eaten at 13:45, once, with every food; the tag says Lunch, today");
  // ---- AC7: the top line has the meal and its day; changes to the plate change this meal
  ok(/Lunch Sunday, 15 November, 13:45/.test(await h.line(p)) && !/Eaten|Planned/.test(await h.line(p)), "AC7, changed by DT371: the line says Lunch and its day, with no Eaten: " + await h.line(p));
  ok(await p.locator(".recorded-line").count() === 0, "AC7: there is no second line under it");
  ok(await endText(p) === "" && await p.locator(".recipe-row").count() === 1, "DT371, changed by DT385: an eaten plate ends with the Recipe row only");
  await h.addFood(p, "Egg"); await h.closeMore(p); await p.waitForTimeout(700);
  e = await eaten(p);
  ok(e.length === 1 && e[0].meal.items.length === 4 && (await h.st(p)).items.length === 4, "AC7: a food added on the Plate is in the eaten Lunch too, still once");
  await h.tab(p, "Today");
  ok(await p.locator(".open-draft").count() === 0, "DT371: Today has no draft line: the plate is in Lunch");
  await h.tab(p, "Plate");
  // ---- AC8: taking it back, in the same place, the opposite way
  await pen(p);
  await p.locator(".meal-line-open .pcal-off, .meal-line-open .pcal-pick").first().click(); await p.waitForTimeout(700); await doneMeal(p);
  ok(!(await sheetOpen(p)) && (await eaten(p)).length === 0 && (await h.st(p)).items.length === 4 && await status(p) === "" && /Pick a day and a time slot/.test(await h.line(p)), "AC8: Lunch tapped again: nothing is logged, the plate stays on the Plate, no tag, the sheet closed");
  // ---- AC2: a meal still ahead is a plan
  await pen(p); await h.row(p, "Dinner", ".meal-line-open").click(); await p.waitForTimeout(700); await doneMeal(p);
  let plan = await h.plan(p);
  ok(!(await sheetOpen(p)) && (await eaten(p)).length === 0 && plan["2026-11-15"]?.dinner?.source === "plate" && plan["2026-11-15"].dinner.items.length === 4, "AC2: a tap on today's Dinner (20:00): nothing counts, the plate is today's Dinner in the plan, the sheet closed");
  ok((await h.st(p)).meals.length === 0, "AC2: nothing was saved to My recipes on the way");
  ok(/Dinner Sunday, 15 November, 20:00/.test(await h.line(p)) && !/Planned/.test(await h.line(p)) && await status(p) === "Dinner, today", "AC2, changed by DT371: the line says Dinner and its day; the tag says Dinner, today");
  await h.addFood(p, "Apple"); await h.closeMore(p); await p.waitForTimeout(600);
  plan = await h.plan(p);
  ok(plan["2026-11-15"].dinner.items.length === 5, "a food added on the Plate is in the planned Dinner too");
  // ---- AC3: Today asks when the time comes (the app's own question, unchanged)
  await h.tab(p, "Today");
  ok(/Dinner/.test(await h.body(p)) && /Skyr/.test(await h.body(p)), "AC3: Today shows the plate as the planned Dinner");
  await h.tab(p, "Plate");
  {
    // past 20:00 Today's own card for the planned Dinner has I ate it; the answer logs it, and the Plate is free again
    const q = await h.open();
    await pen(q); await h.row(q, "Dinner", ".meal-line-open").click(); await q.waitForTimeout(600); await doneMeal(q); await closeMeal(q);
    await q.clock.fastForward("02:31:00"); await q.waitForTimeout(400);
    await h.tab(q, "Today");
    ok(/dinner, 20:00( · next)? Skyr, Oats & Banana/i.test(await h.body(q)) /* changed by DT373: the row may say next */ && /As planned/.test(await h.body(q)) && await q.getByRole("button", { name: "I ate it" }).count() === 0, "AC3, changed by B187: past 20:00 the planned Dinner says As planned, and no I ate it is asked");
    ok(/^\w+, today$/.test(await (async () => { await h.tab(q, "Plate"); const t = await status(q); await h.tab(q, "Today"); return t; })()), "AC3, R9 (product model 3.9): the plate stays on the Plate, with its slot");
    const ev = await eaten(q);
    ok(ev.length === 1 && ev[0].slot?.slotId === "dinner", "AC3, changed by B187: the Dinner counts once, by itself");
    await h.tab(q, "Plate"); await q.waitForTimeout(500);
    ok(/^Dinner/.test(await h.line(q)) && !(await h.st(q)).plannedAt && (await h.st(q)).recorded?.live && (await eaten(q)).length === 1, "AC3, changed by B187: the plate on the Plate is that Dinner now, and nothing is logged twice");
    await h.addFood(q, "Egg"); await h.closeMore(q); await q.waitForTimeout(700);
    ok((await eaten(q)).length === 1 && (await eaten(q))[0].meal.items.length === 4 && !(await eaten(q))[0].asPlanned, "B187: a food added on the Plate goes on into that Dinner, and it says Eaten");
  }
  // ---- AC4, changed by DT371: the set meal's time shows as text; there is no time field on a plate you build
  await pen(p);
  ok(await p.locator(".meal-sheet input[type=time]").count() === 0 && /20:00/.test(await p.locator(".meal-line-open .pcal-row.on").innerText()), "AC4, changed by DT371: Dinner's row shows 20:00 as text, with no time field");
  // ---- AC5: a coming day is a plan
  await day(p, "Mon 16");
  await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(700); await doneMeal(p);
  plan = await h.plan(p);
  ok(!(await sheetOpen(p)) && (await eaten(p)).length === 0 && plan["2026-11-16"]?.lunch?.items.length === 5 && !plan["2026-11-15"]?.dinner, "AC5: Monday and Lunch: it is in the Plan on Monday, and out of today's Dinner");
  // ---- AC6, changed by DT371: a past day is eaten at the tap, at that meal's time; there is no Put it in ..., eaten
  await pen(p); await day(p, "Sat 14");
  await h.row(p, "Dinner", ".meal-line-open").click(); await p.waitForTimeout(800); await doneMeal(p);
  plan = await h.plan(p); e = await eaten(p);
  ok(e.length === 1 && e[0].slot?.date === "2026-11-14" && e[0].slot.slotId === "dinner" && e[0].createdAt.slice(0, 10) === "2026-11-14" && at(e[0].createdAt) === "20:00" && !plan["2026-11-16"]?.lunch, "AC6: Saturday's Dinner: eaten on Saturday at 20:00, once, and Monday's Lunch is free again");
  ok(!/Put it in/.test(await h.main(p)) && (await h.st(p)).items.length === 5 && /^\w+, (today|yesterday|tomorrow)$/.test(await status(p)), "AC6, changed by DT371: no Put it in ..., eaten; the plate stays on the Plate, with its slot");
  await p.context().close();
  // ---- AC9, changed by B186: a slot that holds a planned meal says so; a tap on it changes nothing and asks nothing
  p = await h.open({ planned: { "2026-11-15": { dinner: { title: "Lentil soup", kcal: 420, protein: 24, source: "mine" } } } });
  await pen(p);
  ok((await h.rows(p, ".meal-line-open"))[2] === "Dinner, 20:00 Lentil soup Planned · 420 kcal · 24 g protein", "AC9, changed by B186: a planned Dinner shows Lentil soup: " + (await h.rows(p, ".meal-line-open"))[2]);
  await h.row(p, "Dinner", ".meal-line-open").click(); await p.waitForTimeout(700);
  plan = await h.plan(p);
  ok(await sheetOpen(p) && plan["2026-11-15"].dinner.title === "Lentil soup" && !plan["2026-11-15"].dinner.dishes && await p.getByRole("button", { name: /Replace it|Add as another dish/ }).count() === 0, "AC9, changed by B186: a tap on it changes nothing and asks nothing");
  await p.context().close();
  // ---- the meal first, the foods after, changed by DT371: the first food goes into Lunch at once
  p = await h.open({ foods: [] });
  await pen(p);
  await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(500); await doneMeal(p);
  await closeMeal(p);
  ok((await eaten(p)).length === 0 && /Lunch/.test(await h.line(p)), "an empty plate set for Lunch: nothing is logged yet");
  await h.addFood(p, "Skyr"); await h.closeMore(p); await p.waitForTimeout(700);
  e = await eaten(p);
  ok(e.length === 1 && e[0].slot?.slotId === "lunch" && e[0].meal.items.length === 1, "DT371: the first food on a plate set for Lunch goes into Lunch at once");
  // ---- an emptied plate is a new plate: no meal is set, and what was eaten stays
  await p.locator(".plate-empty-link").click(); await p.waitForTimeout(300); await p.locator(".plate-empty-link").click(); await p.waitForTimeout(800);
  ok((await eaten(p)).length === 1 && (await h.st(p)).items.length === 0 && /Pick a day and a time slot/.test(await h.line(p)) && await status(p) === "", "Empty plate: the eaten Lunch stays, and the new plate has no meal set");
  await p.context().close();
  // ---- Save it to My recipes
  p = await h.open();
  ok(await p.locator(".pe-save").count() === 0 && (await h.st(p)).items.length === 3, "AC10, changed by DT385: no save button; the plate stays");
  ok(await status(p) === "", "DT371: the tag speaks of the meal: kept in My recipes, the plate has no tag");
  // ---- a snack, changed by DT371: Snack is now, so it is eaten at the tap
  await pen(p);
  await h.row(p, "Snack", ".meal-line-open").click(); await p.waitForTimeout(700); await doneMeal(p);
  ok((await eaten(p)).length === 1 && !(await sheetOpen(p)) && await status(p) === "Snack, today", "DT371: Snack is eaten at the tap, and the sheet closes");
} catch (e) { ok(false, "walkthrough error: " + (e && e.message)); } finally { await h.end(); } })();
