// B154 (0.3.172, board B154; Coach Milan, Go 21 November 23:43): a plate logged with the pencil and then cooked is one meal,
// not two. On the phone it is Sunday 15 November 2026, 13:50, and Lunch is at 13:45, so a tap on Lunch logs the plate. The
// button then says Prepare it (Prepare it again is gone). The cook stays on Lunch through Prep, Make and Eat. Save on Eat
// asks nothing about the meal and writes into the Lunch already logged: one record at 13:45, counted once. A portion makes
// Lunch the portion eaten. Later today and Not after all take the plate out of Lunch again, and the cook is kept as any
// cook is. The same foods another time start from the eaten meal, as a new plate. The checks name AC1 to AC9.
// Changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026, 22:19): the eaten plate ends with its main step (Eat it › for a plate that is ready), which leads to Today; there is no Prep, Make or Eat page. I ate it › writes into the Lunch already logged. A portion is Half of it on the meal's page; Later today is gone (a meal not eaten yet waits on Today); Not after all is an answer to Chef Mealan's one question, 30 minutes on.
// Changed by B177 (0.3.214, board Stories314; product model 1.5, R9; Coach Milan, Go 1 December 2026, 13:22): the pencil
// only sets Lunch; nothing is logged until I ate it. Eat it › leads to Today with the plate waiting for Lunch; I ate it logs
// it in Lunch, once. A day gone by is eaten by Put it in ..., eaten. With no meal set, I ate it asks in its line on Today.
// Changed by DT364 A (0.3.218; Coach Milan 4 December 14:07, Go): the unset meal line says Choose a meal and a day, with Nothing counts until you choose. under it; the row No meal selected is gone, and a tap on the chosen meal again (.pcal-off) takes it off.
// Changed by DT371 (0.4.5, board Stories323; Coach Milan, Go 12 December 2026, 00:06; 08:14 Prepare it stays): the pencil
// eats the plate at the tap, at the meal's time (13:45), as B154 had it; there is no Eat it. A plate ready to eat has no
// cook, so this walks a plate to cook, eggs and oats: Prepare it › is a normal button under the plate. The cook stays on the
// Lunch already logged; I ate it › on Today writes into that Lunch; the day counts it once. A day gone by is eaten at the tap.
// Changed by B187 (0.4.19, board Stories342): a meal in a slot counts by the clock, so its cook ends at Cooked and nothing waits for I ate it; Not after all is the cross, which keeps the meal stored.
// Changed by DT385 (0.4.20, board Stories340; model 3.10): the Plate has no save button; its last row, Recipe, makes a recipe from the plate.
// Changed by DT393 (0.4.27, board Stories350; product model 3.13): the tag beside Plate names the slot and its day; in no slot there is no tag.
const closeMeal = require("./close-meal.cjs");
const start = require("./plate157.cjs");
const PORT = "3572";
(async () => { const h = await start(PORT); const { ok } = h; try {
  const eaten = async (p) => (await h.st(p)).feedback.filter((f) => f.status === "eaten");
  const grams = (items) => Math.round(items.reduce((n, i) => n + i.grams, 0));
  const hhmm = (iso) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
  const kcal = async (p) => ((await h.body(p)).match(/([\d,]+) of 2,200 kcal/) || [])[1];
  const CE = require("./cook-eat.cjs");
  let whole = 0;
  const toToday = async (check) => {
    const p = await h.open({ foods: ["Egg", "Oats"], time: "2026-11-15T13:50:00+01:00" });
    whole = grams((await h.st(p)).items);
    await p.locator(".plan-line-pen").click(); await p.waitForTimeout(400);
    await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(800); await closeMeal(p);
    if (check) {
      const e = await eaten(p);
      ok(e.length === 1 && e[0].slot?.slotId === "lunch" && hhmm(e[0].createdAt) === "13:45" && (await p.locator(".plate-status").innerText()).trim() === "Lunch, today", "Given, changed by DT371: it is 13:50 and a tap on Lunch eats the plate at 13:45; the tag says Lunch, today");
      ok(/^Prepare it ›$/.test((await p.locator(".plate-end").innerText()).replace(/\s+/g, " ").trim()) && await p.locator(".prepare-it.pill-primary:not(.in-flow)").count() === 0, "AC1, changed by DT371: the end says Prepare it ›, a normal button that is not pinned, with Save it to My recipes under it");
      ok(!/Prepare it again|Eat it/.test(await h.body(p)), "AC1: nothing says Prepare it again, and nothing says Eat it");
    }
    ok((await CE.start(p)) === "cook", "Prepare it › opens the cook");
    await CE.toEnd(p); await CE.cooked(p);
    if (check) ok(/\/today$/.test(p.url()) && (await eaten(p)).length === 1 && !(await h.st(p)).cook && (await eaten(p))[0].prep?.went === "as" && !/ready to eat|I ate it/.test(await h.body(p)), "AC2, changed by B187: Cooked › leads to Today; the cook is on today's Lunch, which holds the meal once, and nothing waits");
    return p;
  };
  // ---- AC1 to AC4, AC8: all of it
  let p = await toToday(true);
  const before = await kcal(p);
  ok(await CE.ate(p) === null && !/Which meal/.test(await h.body(p)), "AC3: nothing asks about the meal: no Which meal?");
  await CE.how(p, { taste: "DaaM good", keep: true });
  let e = await eaten(p), s = await h.st(p);
  ok(e.length === 1 && s.feedback.length === 1, "AC3: no second meal is logged");
  ok(e[0].slot?.slotId === "lunch" && hhmm(e[0].createdAt) === "13:45" && e[0].taste === "DaaM good" && grams(e[0].meal.items) === whole, "AC4, changed by DT371: Lunch holds the plate once, at 13:45, the meal's time, with the taste given on its page");
  ok(s.meals.length === 1 && e[0].recipeId === s.meals[0].id, "AC8: Yes, save it: the recipe is in My recipes, as for any meal");
  await h.tab(p, "Today");
  // changed by DT373 (0.4.7): the plan's line is gone with What's in the plan; Lunch's row says Eaten, once
  ok(await p.locator(".today-meals .today-row.is-eaten").count() === 1 && /^Lunch/.test(await p.locator(".today-meals .today-row.is-eaten").innerText()) && await kcal(p) === before, `AC4: Today has Lunch eaten once, and the day's kcal did not move when I said I ate it: ${before} kcal`);
  // ---- AC9: the same foods another time, from the eaten meal
  await p.locator(".today-meals .today-row.is-eaten .today-row-text").first().click(); await p.waitForTimeout(700);
  const again = p.locator(".pm-again");
  ok(await again.count() === 1, "AC9: the eaten Lunch opened from Today has its button to cook it again");
  await again.click(); await p.waitForTimeout(900);
  s = await h.st(p);
  ok(s.items.length === 2 && !s.recorded && (await eaten(p)).length === 1 && /Pick a day and a time slot/.test(await h.line(p)), "AC9: the foods are on the Plate as a new plate with no meal set, and Lunch stays as logged");
  await p.context().close();
  // ---- AC5: a portion: Half of it on the meal's page, of a dish that makes 2
  p = await toToday(false);
  await CE.ate(p); await CE.how(p, { open: true });
  await p.locator(".pm-form").getByRole("button", { name: /^Half of it, \d+ g$/ }).click();
  await p.locator(".pm-form").getByRole("button", { name: "DaaM good", exact: true }).click();
  await p.locator(".pm-keep").getByRole("button", { name: "Yes, save it" }).click(); await p.getByRole("button", { name: /It makes more than one/ }).click(); await p.locator(".pm-makes input").first().fill("2");
  await p.locator(".pm-save-changes").click(); await p.waitForTimeout(1200);
  e = await eaten(p); s = await h.st(p);
  ok(e.length === 1 && s.feedback.length === 1 && e[0].slot?.slotId === "lunch" && hhmm(e[0].createdAt) === "13:45" && Math.abs(grams(e[0].meal.items) - whole / 2) <= 1, `AC5: half of it, of a dish that makes 2: Lunch holds the one portion I ate, ${grams(e[0].meal.items)} g of ${whole} g`);
  ok(s.meals[0]?.makes?.n === 2 && grams(s.meals[0].items) === whole, "AC5: the recipe says it makes 2, and keeps the whole of it, as for any cook");
  await p.context().close();
  // ---- AC6: cooked: Lunch holds it once, and no I ate it
  p = await toToday(false);
  e = await eaten(p); s = await h.st(p);
  ok(e.length === 1 && !/I ate it/.test(await h.body(p)) && !s.cook, "AC6, changed by B187: cooked: Lunch holds it once, from the pencil, and no I ate it is asked");
  await p.context().close();
  // ---- AC7, changed by B187: 30 minutes on nothing is asked; the cross takes it out, and it stays stored with its cook
  p = await toToday(false);
  await p.clock.setSystemTime(new Date("2026-11-15T14:25:00+01:00")); await h.tab(p, "Plan"); await h.tab(p, "Today");
  ok(await p.locator(".eat-ask, .open-ask, .open-block").count() === 0, "AC7: 30 minutes on, Today asks nothing");
  await p.locator(".today-row").filter({ hasText: /^Lunch/ }).locator(".slot-x").click(); await p.waitForTimeout(1200);
  s = await h.st(p);
  ok((await eaten(p)).length === 0 && s.feedback.length === 1 && s.feedback[0].status === "not-used" && s.feedback[0].prep?.went === "as" && !s.recorded, "AC7: the cross: Lunch is open again, and the meal stays stored with its cook");
  ok(await p.getByRole("button", { name: /^I ate it/ }).count() === 0, "AC7: nothing waits on Today");
  await p.context().close();
  // ---- a dish cooked with no meal set is asked which meal by I ate it ›, in its line
  p = await h.open({ foods: ["Egg", "Oats"], time: "2026-11-15T13:50:00+01:00" });
  await CE.start(p); await CE.toEnd(p); await CE.cooked(p);
  await p.locator(".cook-strip .cs-main, .open-cook .open-go").click(); await p.waitForTimeout(800);
  ok(await p.locator(".open-which").count() === 1 && /Which meal was it\?/.test(await h.body(p)) && (await h.st(p)).feedback.length === 0, "B177 AC8: a dish with no meal set is asked Which meal was it? by I ate it, in its line, before anything is logged");
  await p.context().close();
  // ---- a plate eaten on a past day: changed by DT371, eaten at the tap, at that meal's time
  p = await h.open({ time: "2026-11-15T13:50:00+01:00" });
  await p.locator(".plan-line-pen").click(); await p.waitForTimeout(400);
  await p.locator(".meal-line-open .pcal-day").filter({ hasText: "Sat 14" }).click(); await p.waitForTimeout(400);
  await h.row(p, "Dinner", ".meal-line-open").click(); await p.waitForTimeout(800); await closeMeal(p);
  e = await eaten(p);
  ok(e.length === 1 && e[0].slot?.date === "2026-11-14" && e[0].slot.slotId === "dinner" && hhmm(e[0].createdAt) === "20:00" && !/Put it in/.test(await h.body(p)), "DT371: Saturday's Dinner is eaten at the tap, once, at 20:00; there is no Put it in ..., eaten");
} catch (e) { ok(false, "walkthrough error: " + (e && e.message)); } finally { await h.end(); } })();
