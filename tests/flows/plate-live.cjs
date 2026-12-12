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
// Changed by DT371 (0.4.5, board Stories323): Meal and day on a plate you build is a sheet that closes by itself after a tap; close-meal.cjs closes the sheet or edit mode, whichever is open.
const closeMeal = require("./close-meal.cjs");
const start = require("./plate157.cjs");
const PORT = "3571";
(async () => { const h = await start(PORT); const { ok } = h; try {
  const pen = async (p) => { await p.locator(".plan-line-pen").click(); await p.waitForTimeout(400); };
  const says = async (p) => ((await p.locator(".live-line").innerText()) ?? "").replace(/\s+/g, " ").trim();
  const eaten = async (p) => (await h.st(p)).feedback.filter((f) => f.status === "eaten");
  const day = async (p, name) => { await p.locator(".meal-line-open .pcal-day").filter({ hasText: name }).click(); await p.waitForTimeout(400); };
  const hhmm = (iso) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
  // ---- AC10 first: a plate with no meal
  let p = await h.open();
  let end = p.locator(".plate-end");
  ok(await end.count() === 1 && /^(Eat it|Prepare it) › Save it to My recipes$/.test((await end.innerText()).replace(/\s+/g, " ").trim()), "AC10, changed by DT312: no meal set: the end is the main step (Eat it › or Prepare it ›) and Save it to My recipes");
  ok(!/What do you do with it|Plan it|Ate it/.test(await h.main(p)), "AC10: no question, no Plan it and no Ate it");
  ok(await p.locator(".prepare-it").count() === 1, "AC10, DT312: the main step is there once");
  await pen(p);
  ok(await says(p) === "Nothing counts. You are just looking.", "no meal selected: the line says Nothing counts. You are just looking.");
  ok(await p.locator(".for-say").count() === 0, "the old words about Exploring and A meal are gone from the block");
  const status = async (p) => ((await p.locator(".plate-status").innerText().catch(() => "")) ?? "").trim();
  ok(await status(p) === "Draft", "B177 AC2: the bar says Draft from the first opening");
  // ---- AC1, changed by B177: a meal in the past is set, and nothing counts until I eat it
  await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(700);
  ok(await says(p) === "Set for today's Lunch. It counts once you eat it.", "B177 AC1: a tap on today's Lunch (13:45, it is 18:00): the line says it counts once I eat it");
  ok(await p.locator(".meal-line-open").count() === 1 && await p.locator(".live-held").count() === 0, "AC1: nothing is asked, and edit mode stays open");
  ok((await eaten(p)).length === 0 && (await h.st(p)).items.length === 3 && await status(p) === "Draft", "B177 AC1: nothing is logged; the plate stays on the Plate, a draft");
  // ---- AC7, changed by B177: the top line has no Eaten; changes stay on the Plate
  await closeMeal(p); await p.waitForTimeout(400);
  ok(/Lunch Sunday, 15 November, 13:45/.test(await h.line(p)) && !/Eaten/.test(await h.line(p)), "B177: the top line says Lunch and its day, not Eaten");
  ok(await p.locator(".recorded-line").count() === 0, "AC7: there is no second line under it");
  end = p.locator(".plate-end");
  ok(/^(Eat it|Prepare it) › Save it to My recipes$/.test((await end.innerText()).replace(/\s+/g, " ").trim()), "B177 AC5: the buttons keep their words: the main step, and Save it to My recipes");
  await h.addFood(p, "Egg"); await h.closeMore(p); await p.waitForTimeout(600);
  ok((await eaten(p)).length === 0 && (await h.st(p)).items.length === 4, "B177: a food added: still nothing logged");
  await h.tab(p, "Today");
  ok(/Draft on the Plate/.test(await h.body(p)) && await p.locator(".open-draft").count() === 1, "B177 AC6: Today has the draft as a line in Open");
  await h.tab(p, "Plate");
  // ---- AC8: taking it back
  await pen(p);
  await p.locator(".meal-line-open .pcal-off, .meal-line-open .pcal-row.on").first().click(); await p.waitForTimeout(600);
  ok(await says(p) === "Nothing counts. You are just looking.", "AC8, B177: No meal selected: nothing counts");
  ok((await eaten(p)).length === 0 && (await h.st(p)).items.length === 4, "AC8: nothing logged, the plate still on the Plate");
  // ---- AC2: a meal still ahead is a plan
  await h.row(p, "Dinner", ".meal-line-open").click(); await p.waitForTimeout(700);
  ok(await says(p) === "This goes into today's Dinner in your plan. Nothing counts yet. Today will ask if you ate it.", "AC2: a tap on today's Dinner (20:00): the line says it goes into today's Dinner in the plan");
  let plan = await h.plan(p);
  ok((await eaten(p)).length === 0 && plan["2026-11-15"]?.dinner?.source === "plate" && plan["2026-11-15"].dinner.items.length === 4, "AC2: nothing counts, and the plate is today's Dinner in the plan");
  ok((await h.st(p)).meals.length === 0, "AC2: nothing was saved to My recipes on the way");
  await closeMeal(p); await p.waitForTimeout(400);
  ok(/Dinner Sunday, 15 November, 20:00 Planned/.test(await h.line(p)) && await status(p) === "Saved", "AC2: the top line says Planned; B177: the bar says Saved");
  ok(/^(Eat it|Prepare it) › Save it to My recipes$/.test((await p.locator(".plate-end").innerText()).replace(/\s+/g, " ").trim()), "AC10, DT312: a planned plate: the main step");
  // a change on the Plate is in the plan as it stands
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
    await pen(q); await h.row(q, "Dinner", ".meal-line-open").click(); await q.waitForTimeout(600); await closeMeal(q);
    await q.clock.fastForward("02:31:00"); await q.waitForTimeout(400);
    await h.tab(q, "Today");
    ok(/dinner, 20:00 Skyr, Oats & Banana/i.test(await h.body(q)) && await q.getByRole("button", { name: "I ate it" }).count() >= 1, "AC3: past 20:00, Today has the planned Dinner with I ate it, as for any planned meal");
    ok(/Planned/.test(await (async () => { await h.tab(q, "Plate"); const t = await h.line(q); await h.tab(q, "Today"); return t; })()), "AC3: the clock alone changes nothing: the plate is still Planned");
    await q.getByRole("button", { name: "I ate it" }).first().click(); await q.waitForTimeout(900);
    const ev = await eaten(q);
    ok(ev.length === 1 && ev[0].slot?.slotId === "dinner", "AC3: I ate it on Today logs the Dinner");
    await h.tab(q, "Plate"); await q.waitForTimeout(500);
    ok(/Choose a meal and a day/.test(await h.line(q)) && !(await h.st(q)).plannedAt && (await eaten(q)).length === 1, "AC3: after that the plate on the Plate is no longer the plan's, and nothing is logged twice");
  }
  // ---- AC4, changed by B177: changing the time to one that passed takes it out of the plan; it is set, not logged
  await pen(p);
  await p.locator(".meal-line-open .pcal-time").fill("18:00"); await p.waitForTimeout(800);
  ok(await says(p) === "Set for today's Dinner. It counts once you eat it.", "B177 AC4: Dinner's time set to 18:00: the line says it counts once I eat it");
  plan = await h.plan(p);
  ok((await eaten(p)).length === 0 && !plan["2026-11-15"]?.dinner && await status(p) === "Draft", "B177: nothing logged, out of the plan, a draft again");
  // ---- AC5: a coming day is a plan
  await day(p, "Mon 16");
  await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(700);
  ok(await says(p) === "This goes into Monday's Lunch in your plan. Nothing counts yet. Today will ask if you ate it.", "AC5: Monday and Lunch: the line says it goes into Monday's Lunch in the plan");
  plan = await h.plan(p);
  ok((await eaten(p)).length === 0 && plan["2026-11-16"]?.lunch?.items.length === 5, "AC5: it is in the Plan on Monday, and out of today's Dinner");
  // ---- AC6, changed by B177: a past day is set; Put it in ..., eaten logs it at that meal's time
  await day(p, "Sat 14");
  await h.row(p, "Dinner", ".meal-line-open").click(); await p.waitForTimeout(700);
  ok(await says(p) === "Set for Saturday's Dinner. It counts once you eat it.", "B177: Saturday and Dinner: the line says it counts once I eat it");
  plan = await h.plan(p);
  ok((await eaten(p)).length === 0 && !plan["2026-11-16"]?.lunch, "B177: nothing logged yet, and Monday's Lunch is free again");
  await closeMeal(p); await p.waitForTimeout(400);
  const putIn = p.locator(".plate-end .prepare-it");
  ok(/^Put it in Saturday's dinner, eaten$/i.test((await putIn.innerText()).trim()), "B177 AC3: a draft for a day gone by is eaten by Put it in Saturday's dinner, eaten: " + (await putIn.innerText()).trim());
  await putIn.click(); await p.waitForTimeout(1200);
  e = await eaten(p);
  ok(e.length === 1 && e[0].slot?.date === "2026-11-14" && e[0].slot.slotId === "dinner" && e[0].createdAt.slice(0, 10) === "2026-11-14" && (await h.st(p)).items.length === 0, "B177 AC3: it is logged on Saturday at Dinner, once, and the Plate is empty again");
  // ---- AC9, changed by B177: a meal that has passed is only set, so the pencil asks nothing; a planned meal still asks
  // a planned meal that holds a recipe asks the same way
  p = await h.open({ planned: { "2026-11-15": { dinner: { title: "Lentil soup", kcal: 420, protein: 24, source: "mine" } } } });
  await pen(p);
  await h.row(p, "Dinner", ".meal-line-open").click(); await p.waitForTimeout(700);
  held = p.locator(".live-held");
  ok(await held.count() === 1 && /^Dinner already holds Lentil soup\./.test((await held.innerText()).replace(/\s+/g, " ").trim()), "AC9: a planned Dinner that holds Lentil soup asks too");
  plan = await h.plan(p);
  ok(plan["2026-11-15"].dinner.dishes?.length === 2, "AC9: until I say otherwise the plate is one more dish in the planned Dinner");
  await p.locator(".meal-line-open .pcal-off, .meal-line-open .pcal-row.on").first().click(); await p.waitForTimeout(600);
  plan = await h.plan(p);
  ok(plan["2026-11-15"].dinner.title === "Lentil soup" && !plan["2026-11-15"].dinner.dishes, "AC8: No meal selected takes the plate out of the plan; Lentil soup is Dinner again");
  // ---- the meal first, the foods after, changed by B177: the first food logs nothing; the plate is a draft for Lunch
  p = await h.open({ foods: [] });
  await pen(p);
  await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(500);
  await closeMeal(p); await p.waitForTimeout(300);
  await h.addFood(p, "Skyr"); await h.closeMore(p); await p.waitForTimeout(700);
  ok((await eaten(p)).length === 0 && /Lunch/.test(await h.line(p)), "B177: the first food on a plate set for Lunch: nothing logged, still set for Lunch");
  // ---- an emptied plate is a new plate: no meal is set
  await p.locator(".plate-empty-link").click(); await p.waitForTimeout(300); await p.locator(".plate-empty-link").click(); await p.waitForTimeout(800);
  ok((await eaten(p)).length === 0 && (await h.st(p)).items.length === 0 && /Choose a meal and a day/.test(await h.line(p)), "Empty plate: nothing logged, and no meal is set for the new plate");
  // ---- Save it to My recipes
  p = await h.open();
  await p.locator(".plate-end .pe-save").click(); await p.waitForTimeout(600);
  ok((await h.st(p)).meals.length === 1 && /Saved in My recipes/.test(await p.locator(".plate-end").innerText()) && (await h.st(p)).items.length === 3, "AC10: Save it to My recipes keeps the plate as a recipe, and the plate stays");
  ok(await status(p) === "Saved", "B177 AC2: in My recipes: the bar says Saved");
  // ---- a snack, changed by B177: set, not logged
  await pen(p);
  await h.row(p, "Snack", ".meal-line-open").click(); await p.waitForTimeout(700);
  ok((await eaten(p)).length === 0 && /^Set for today's Snack\./.test(await says(p)), "B177 AC1: Snack is set and nothing is logged");
} catch (e) { ok(false, "walkthrough error: " + (e && e.message)); } finally { await h.end(); } })();
