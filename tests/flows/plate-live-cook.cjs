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
// Changed by DT371 (0.4.5, board Stories323): Meal and day on a plate you build is a sheet that closes by itself after a tap; close-meal.cjs closes the sheet or edit mode, whichever is open.
const closeMeal = require("./close-meal.cjs");
const start = require("./plate157.cjs");
const PORT = "3572";
(async () => { const h = await start(PORT); const { ok } = h; try {
  const eaten = async (p) => (await h.st(p)).feedback.filter((f) => f.status === "eaten");
  const grams = (f) => Math.round(f.meal.items.reduce((n, i) => n + i.grams, 0));
  const hhmm = (iso) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Berlin" });
  // changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026): the plate logged in Lunch with the pencil ends
  // with its main step (skyr, oats and a banana: nothing to cook, so Eat it ›), which leads to Today. There is no Prep, no
  // Make and no Eat page. I ate it › writes into the Lunch already logged; How was it? › on its card takes the rest.
  const CE = require("./cook-eat.cjs");
  const toToday = async (check) => {
    const p = await h.open({ time: "2026-11-15T13:50:00+01:00" });
    await p.locator(".plan-line-pen").click(); await p.waitForTimeout(400);
    await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(700); await closeMeal(p); await p.waitForTimeout(300);
    if (check) {
      const e = await eaten(p);
      ok(e.length === 0 && (await p.locator(".plate-status").innerText()).trim() === "Draft", "Given, B177 AC1: it is 13:50 and the pencil set the plate for today's Lunch; nothing is logged, it is a draft");
      ok(/^Eat it › Save it to My recipes$/.test((await p.locator(".plate-end").innerText()).replace(/\s+/g, " ").trim()), "AC1, DT312, B177 AC5: the end of the plate says Eat it ›, with Save it to My recipes under it");
      ok(!/Prepare it/.test(await h.body(p)), "AC1: nothing says Prepare it, or Prepare it again");
    }
    await p.locator(".plate-end .prepare-it").click(); await p.waitForTimeout(1500);
    if (check) ok(!/How do you want to eat it\?/.test(await h.body(p)) && await p.locator(".phase-bar").count() === 0 && (await eaten(p)).length === 0 && (await h.st(p)).cook?.plate?.pick === "meal:lunch", "AC2, DT312, B177: Eat it › leads to Today with no page between; nothing is logged yet, and the plate that waits is for today's Lunch");
    return p;
  };
  // ---- AC1 to AC4, AC8: all of it
  let p = await toToday(true);
  ok(await CE.ate(p) === null && !/Which meal/.test(await h.body(p)), "AC3: I ate it › asks nothing about the meal: no Which meal?");
  await CE.how(p, { taste: "DaaM good", keep: true });
  let e = await eaten(p), s = await h.st(p);
  ok(e.length === 1 && s.feedback.length === 1, "AC3: no second meal is logged");
  ok(e[0].slot?.slotId === "lunch" && hhmm(e[0].createdAt) === "13:50" && e[0].taste === "DaaM good" && grams(e[0]) === 448, "AC4, B177: Lunch holds the plate once, at 13:50 when I said I ate it, with the taste given on its page");
  ok(s.meals.length === 1 && e[0].recipeId === s.meals[0].id, "AC8: Yes, save it: the recipe is in My recipes, as for any meal (DT312: a mix of ready foods has no steps; the ways are gone)");
  await h.tab(p, "Today");
  let body = await h.body(p);
  ok(/1 of 1 by the plan so far · 563 of 2,200 kcal/.test(body), "AC4: Today counts 563 kcal, one meal by the plan");
  // ---- AC9: the same foods another time, from the eaten meal
  await p.getByRole("button", { name: /Change or delete/ }).first().click(); await p.waitForTimeout(700);
  const again = p.locator(".pm-again");
  ok(await again.count() === 1, "AC9: the eaten Lunch opened from Today has its button to cook it again");
  await again.click(); await p.waitForTimeout(900);
  s = await h.st(p);
  ok(s.items.length === 3 && !s.recorded && (await eaten(p)).length === 1 && /Choose a meal and a day/.test(await h.line(p)), "AC9: the foods are on the Plate as a new plate with no meal set, and Lunch stays as logged");
  await p.context().close();
  // ---- AC5: a portion. changed by DT312: A portion was a chip on the Eat page; on the meal's page it is Half of it, and It makes 2
  p = await toToday(false);
  await CE.ate(p); await CE.how(p, { open: true });
  await p.locator(".pm-form").getByRole("button", { name: /^Half of it, 224 g$/ }).click();
  await p.locator(".pm-form").getByRole("button", { name: "DaaM good", exact: true }).click();
  await p.locator(".pm-keep").getByRole("button", { name: "Yes, save it" }).click(); await p.getByRole("button", { name: /It makes more than one/ }).click(); await p.locator(".pm-makes input").first().fill("2");
  await p.locator(".pm-save-changes").click(); await p.waitForTimeout(1200);
  e = await eaten(p); s = await h.st(p);
  ok(e.length === 1 && s.feedback.length === 1 && e[0].slot?.slotId === "lunch" && hhmm(e[0].createdAt) === "13:50" && grams(e[0]) === 224, "AC5: half of it, of a dish that makes 2: Lunch holds the one portion I ate, 224 g");
  ok(s.meals[0]?.makes?.n === 2 && Math.round(s.meals[0].items.reduce((n, i) => n + i.grams, 0)) === 448, "AC5: the recipe says it makes 2, and keeps the whole of it, as for any cook");
  await p.context().close();
  // ---- AC6: not eaten yet. changed by DT312: Later today was a chip on the Eat page, which is gone. A meal that is not eaten
  // yet simply waits on Today with I ate it ›; nothing is asked and nothing changes until then
  p = await toToday(false);
  e = await eaten(p); s = await h.st(p);
  ok(e.length === 0 && /I ate it ›/.test(await h.body(p)) && s.cook?.stage === "eat", "AC6, DT312, B177: not eaten yet: the plate waits on Today with I ate it ›, and nothing is logged");
  await p.context().close();
  // ---- AC7: Not after all. changed by DT312: it is an answer to Chef Mealan's one question, 30 minutes after the meal's time
  p = await toToday(false);
  await p.clock.setSystemTime(new Date("2026-11-15T14:25:00+01:00")); await h.tab(p, "Plan"); await h.tab(p, "Today");
  ok(await p.locator(".eat-ask, .open-ask").count() === 1, "AC7, DT312: 30 minutes on, Today asks once whether I ate it");
  await p.locator(".eat-ask, .open-ask").getByRole("button", { name: "Not after all" }).click(); await p.waitForTimeout(1800);
  s = await h.st(p);
  ok((await eaten(p)).length === 0 && s.feedback.every((f) => f.status === "not-used") && !s.recorded, "AC7: Not after all: the plate is out of Lunch again, and nothing is logged");
  ok(/Nothing planned or eaten yet today/.test(await h.body(p)) && await p.getByRole("button", { name: /^I ate it/ }).count() === 0, "AC7: Today has nothing logged, and nothing waits");
  await p.context().close();
  // ---- unchanged in what it asks: a plate with no meal set is asked which meal, now by I ate it › (it was under Save on Eat)
  p = await h.open({ time: "2026-11-15T13:50:00+01:00" });
  await CE.start(p);
  await p.locator(".cook-strip .cs-main, .open-cook .open-go").click(); await p.waitForTimeout(800);
  ok(await p.locator(".open-which").count() === 1 && /Which meal was it\?/.test(await h.body(p)) && (await h.st(p)).feedback.length === 0, "B177 AC8: a plate with no meal set is asked Which meal was it? by I ate it, in its line, before anything is logged");
  await p.context().close();
  // ---- a plate logged on a past day: its cook today is a cook of its own
  p = await h.open({ time: "2026-11-15T13:50:00+01:00" });
  await p.locator(".plan-line-pen").click(); await p.waitForTimeout(400);
  await p.locator(".meal-line-open .pcal-day").filter({ hasText: "Sat 14" }).click(); await p.waitForTimeout(400);
  await h.row(p, "Dinner", ".meal-line-open").click(); await p.waitForTimeout(700); await closeMeal(p); await p.waitForTimeout(300);
  // B177: a day gone by is eaten by Put it in Saturday's dinner, eaten, at that meal's time
  ok(/^Put it in Saturday's dinner, eaten Save it to My recipes$/i.test((await p.locator(".plate-end").innerText()).replace(/\s+/g, " ").trim()), "B177 AC3: a plate set for Saturday's Dinner ends with Put it in Saturday's dinner, eaten");
  await p.locator(".plate-end .prepare-it").click(); await p.waitForTimeout(1500);
  e = await eaten(p);
  ok(e.length === 1 && e[0].slot?.date === "2026-11-14" && e[0].slot.slotId === "dinner" && (await h.st(p)).items.length === 0, "B177 AC3: it is logged in Saturday's Dinner, once, and the Plate is empty again");
} catch (e) { ok(false, "walkthrough error: " + (e && e.message)); } finally { await h.end(); } })();
