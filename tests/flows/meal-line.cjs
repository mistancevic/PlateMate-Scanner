// Story DT308.1, DT308.9 and DT308.10 (0.3.157, boards Stories236 and Stories241; Coach Milan, Go 18 November 11:14):
// the meal line and Fit with no meal set. A new plate says No meal selected, in grey, with a pencil, and nothing is
// counted or planned. No meal is guessed when a food lands. The pencil opens your calendar: the days on top, that day's
// meals with their time and state, as the last row Just looking, and under them What is it? and Chef Mealan's What kind of moment?, as they were. A tap
// on a meal sets the meal and the day and closes it; a tap on a chip keeps it open; the pencil closes it with no meal set.
// Once set, the line says the meal, then the day, date and time, and the moment when it is not a regular meal, and an X
// stands in the pencil's place: it clears the meal and the day, and the moment is Regular meal again. With no meal set, Fit
// to my target aims only at your PD target: the result says This plate, and Chef Mealan says first what Fit aimed at.
// The checks name the rows of the build brief (A1 to A8, B1, B2).
// Changed by B150 (0.3.160, board B150; Go 19 November 01:00): the line says No meal selected under the small title Meal and
// day, in ink; the pencil is always there and is the X that closes while edit mode is open; a tap on a meal keeps edit mode
// open; the row No meal selected, marked while no meal is set, took the place of Just looking and of the X that cleared.
// Changed by DT364 A (0.3.218; Coach Milan 4 December 14:07, Go): the unset meal line says Choose a meal and a day, with Nothing counts until you choose. under it; the row No meal selected is gone, and a tap on the chosen meal again (.pcal-off) takes it off.
// Changed by DT371 (0.4.5, board Stories323): Meal and day on a plate you build is a sheet that closes by itself after a tap; close-meal.cjs closes the sheet or edit mode, whichever is open.
// Changed by B186 (0.4.18, board Stories341): each slot in the sheet Plan it is a card that says what it holds: Not eaten, Nothing planned, Now, or the meal.
// Changed by DT393 (0.4.27, board Stories350; product model 3.13): the tag beside Plate names the slot and its day; in no slot there is no tag.
const doneMeal = require("./done-meal.cjs"); // DT383: the sheet stays open after a tap; Done closes it
const closeMeal = require("./close-meal.cjs");
const start = require("./plate157.cjs");
const PORT = "3561";
(async () => { const h = await start(PORT); const { ok } = h; try {
  // ---- A1, A2: a new plate, empty and with foods
  let p = await h.open({ foods: [] });
  ok(/^Pick a day and a time slot\b/.test(await h.line(p)) && await p.locator(".meal-line .plan-line-pen").count() === 1 && await p.locator(".meal-line .plan-line-x").count() === 0, "A1, changed by B150: an empty plate: the line says No meal selected, with a pencil");
  ok(await p.locator(".plan-block-name").evaluate((e) => { const c = getComputedStyle(e).color.match(/\d+/g).map(Number); return c[0] < 60 && c[1] < 80; }), "A1, changed by B150: the name is in ink (Plan since DT383)");
  for (const n of ["Skyr", "Oats", "Banana"]) await h.addFood(p, n); await h.closeMore(p);
  let s = await h.st(p);
  ok(/^Pick a day and a time slot\b/.test(await h.line(p)) && !s.pick, "A2: three foods from the list landed: the line did not change, no meal is guessed");
  ok(/This plate/.test(await p.locator(".readout-top").innerText()) && !/Dinner|Lunch|Breakfast/.test(await p.locator(".readout").innerText()), "A1: the result says This plate, sized for no meal");
  ok(s.feedback.length === 0 && Object.keys(await h.plan(p)).length === 0, "A1: nothing is counted or planned");
  // ---- A3: the pencil opens the calendar
  await p.locator(".plan-line-pen").click(); await p.waitForTimeout(400);
  const days = (await p.locator(".meal-line-open .pcal-day").allInnerTexts()).map((t) => t.trim());
  ok(days.join(" | ") === "Sat 14 | Sun 15, today | Mon 16 | Tue 17 | More", "A3: the days on top: Sat 14, Sun 15 today, Mon 16, Tue 17, More: " + days.join(" | "));
  let rows = await h.rows(p, ".meal-line-open");
  ok(rows.join(" | ") === "Breakfast, 07:30 Not eaten | Lunch, 13:45 Not eaten | Dinner, 20:00 Nothing planned | Snack Now", "A3, changed by B150: today's meals with their time and state, and as the last row No meal selected, marked: " + rows.join(" | "));
  ok(await p.locator(".meal-line-open .pcal-row.on").count() === 0 && await p.locator(".meal-line-open .pcal-looking").count() === 0, "A3, changed by DT364 A: no meal is marked, and there is no row No meal selected");
  const open = await p.locator(".meal-line-open").innerText();
  ok(/What is it\?[\s\S]*Savoury[\s\S]*Sweet, a DaaM[\s\S]*Both[\s\S]*What kind of moment\?[\s\S]*Regular meal[\s\S]*Before training/.test(open), "A3: under the meals What is it? and What kind of moment?, as in 0.3.156");
  ok(!/Which day\?|What is it for\?/.test(open), "A3: Which day? and What is it for? are gone: the calendar took their place");
  // ---- A5: a chip is chosen and the calendar stays open
  await p.locator(".meal-line-open .moment-row .choice").filter({ hasText: "Before training" }).click(); await p.waitForTimeout(300);
  ok(await p.locator(".meal-line-open .moment-row .choice.on").innerText().then((t) => /Before training/.test(t)) && await p.locator(".meal-line-open .pcal").count() === 1, "A5: Before training is chosen with a tick, and the calendar stays open");
  await p.locator(".meal-line-open .taste-row .choice").filter({ hasText: "Savoury" }).click(); await p.waitForTimeout(300);
  ok(await p.locator(".meal-line-open .taste-row .choice.on").count() === 1 && await p.locator(".meal-line-open .pcal").count() === 1, "A5: a taste chip is chosen and the calendar stays open");
  // ---- A6: closed with no meal set (changed by DT371: the sheet's ✕)
  await closeMeal(p);
  ok(await p.locator(".meal-line-open").count() === 0 && /^Pick a day and a time slot/.test(await h.line(p)) && !(await h.st(p)).pick, "A6, changed by DT371: the sheet's ✕: closed, no meal set");
  ok(/Before training/.test(await h.line(p)), "A5: a moment chosen with no meal set holds for the plate: the line names it");
  // ---- A4: a tap on a meal sets meal and day
  await p.locator(".plan-line-pen").click(); await p.waitForTimeout(300);
  await h.row(p, "Dinner", ".meal-line-open").click(); await p.waitForTimeout(500); await doneMeal(p);
  ok(await p.locator(".meal-line-open .pcal").count() === 0, "A4, changed by DT383: after the tap on Dinner, Done closes the sheet");
  ok(/^Dinner Sunday, 15 November, 20:00 Before training/.test(await h.line(p)) && (await p.locator(".plate-status").first().innerText()).trim() === "Dinner, today", "A4: the line says the meal, then day, date and time, and the moment; changed by DT371: the tag says where (20:00 is still ahead): " + await h.line(p));
  ok(await p.locator(".meal-line .plan-line-x").count() === 0 && await p.locator(".meal-line .plan-line-close").count() === 0 && await p.locator(".meal-line .plan-line-pen").count() === 1, "A4, changed by DT371: no X on the line; the pencil opens the sheet again");
  // ---- A8: the plate works for that meal as in 0.3.156
  ok(/Dinner/.test(await p.locator(".readout-top").innerText()) && (await h.st(p)).pick === "meal:dinner", "A8: the result is for the dinner, as in 0.3.156");
  // ---- A7, changed by B150: the row No meal selected clears (changed by DT371: the pencil opens the sheet, the chosen row takes it off)
  await p.locator(".meal-line .plan-line-pen").click(); await p.waitForTimeout(300);
  await p.locator(".meal-line-open .pcal-off, .meal-line-open .pcal-pick").first().click(); await p.waitForTimeout(400); await doneMeal(p);
  s = await h.st(p);
  ok(/^Pick a day and a time slot, and it counts there\.( Savoury)? Plan it$/.test(await h.line(p).then((t) => t.replace(/ · /g, " "))) && !s.pick, "A7, changed by B150: the row No meal selected: no meal is set again: " + await h.line(p));
  await p.locator(".meal-line .plan-line-pen").click(); await p.waitForTimeout(300);
  ok(/Regular meal/.test(await p.locator(".meal-line-open .moment-row .choice.on").innerText()), "A7: the moment is Regular meal again");
  // ---- A4: a meal of another day
  await p.locator(".meal-line-open .pcal-day").filter({ hasText: "Mon 16" }).click(); await p.waitForTimeout(300);
  rows = await h.rows(p, ".meal-line-open");
  ok(rows.join(" | ") === "Breakfast, 07:30 Nothing planned | Lunch, 13:45 Nothing planned | Dinner, 20:00 Nothing planned", "A3: Monday's meals as they stand in the plan; no Snack row on a coming day with no snack among its meals: " + rows.join(" | "));
  await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(500); await doneMeal(p);
  ok(/^Lunch Monday, 16 November, 13:45/.test(await h.line(p)) && !/Goes into your plan\./.test(await h.line(p)) && (await p.locator(".plate-status").first().innerText()).trim() === "Lunch, tomorrow", "A4: Monday's lunch is set; changed by DT371: the tag says where: " + await h.line(p));
  ok(await p.getByRole("button", { name: /^Put it in/ }).count() === 0, "D2: the button Put it in Monday's lunch no longer exists");
  await p.locator(".meal-line .plan-line-pen").click(); await p.waitForTimeout(300); await p.locator(".meal-line-open .pcal-day").filter({ hasText: "Mon 16" }).click(); await p.waitForTimeout(300);
  await p.locator(".meal-line-open .pcal-off, .meal-line-open .pcal-pick").first().click(); await p.waitForTimeout(400); await doneMeal(p);
  ok(/^Pick a day and a time slot/.test(await h.line(p)) && !(await h.st(p)).pick, "A7, changed by B150: the row No meal selected clears a meal of another day too");
  // the last row, changed by B150: No meal selected took the place of Just looking; it is marked while no meal is set
  ok(await p.locator(".meal-line-open .pcal-looking").count() === 0 && await p.locator(".meal-line-open .pcal-row.on").count() === 0 && !/Just looking/.test(await h.body(p)), "A3, changed by B150: the last row says No meal selected and is marked; nothing says Just looking");
  // More: another day (DT371: the sheet closed when the meal came off, so the pencil opens it)
  await p.locator(".meal-line .plan-line-pen").click(); await p.waitForTimeout(300);
  await p.locator(".meal-line-open .pcal-more").click(); await p.waitForTimeout(200); await p.locator(".meal-line-open .pcal-date").fill("2026-11-20"); await p.waitForTimeout(400);
  ok((await p.locator(".meal-line-open .pcal-day.on:not(.pcal-more)").innerText()).trim() === "Fri 20", "A3: More: another day joins the days and its meals show");
  await closeMeal(p);
  await p.context().close();

  // ---- B1, B2: Fit to my target with no meal set
  // changed by DT337 (0.3.176, board Stories277, AC6): with the AI on, Fit with no meal set asks which meal first
  // (fit-range.cjs); B1 and B2 now hold with the AI off
  p = await h.open({ foods: ["Oats", "Banana", "Skyr"], aiOff: true });
  const inp = p.locator(".plate-card .rows .swipe, .plate-card .rows .row").filter({ hasText: "Skyr" }).first().locator("input").first(); await inp.fill("30"); await inp.blur(); await p.waitForTimeout(600);
  const before = await h.st(p), g0 = Object.fromEntries(before.items.map((i) => [i.food.name.split(",")[0], Math.round(i.grams)]));
  ok(/under your/i.test(await p.locator(".readout").innerText()) && /^Pick a day and a time slot\b/.test(await h.line(p)), "B1: the plate is under the PD target and no meal is set");
  await p.locator(".fit-top").click(); await p.waitForTimeout(1200);
  const after = await h.st(p), g1 = Object.fromEntries(after.items.map((i) => [i.food.name.split(",")[0], Math.round(i.grams)]));
  ok(g1.Skyr > g0.Skyr && g1.Oats === g0.Oats && g1.Banana === g0.Banana && after.items.length === 3, `B1: Fit moved my own foods only: skyr ${g0.Skyr} g to ${g1.Skyr} g, oats and banana as they were`);
  ok(/fits your plan/.test(await p.locator(".readout").innerText()), "B1: the plate reaches the PD target; the energy is what the foods give");
  ok(/This plate/.test(await p.locator(".readout-top").innerText()), "B2: the result says This plate");
  const notes = (await p.locator(".fit-note").allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
  ok(notes.length === 2 && notes[0] === "No meal is set, so Fit aimed at your PD target only: 4.8 or more. The energy is what your foods give.", "B2: Chef Mealan says first what Fit aimed at: " + notes[0]);
  ok(/Undo/.test(notes[1]), "B2: under it what Fit did, with Undo: " + notes[1]);
  ok(/^Pick a day and a time slot\b/.test(await h.line(p)), "A2, changed by B150: after Fit the line still says No meal selected");
  // with a meal set, Fit says nothing about no meal (A8)
  await p.locator(".plan-line-pen").click(); await h.row(p, "Dinner", ".meal-line-open").click(); await p.waitForTimeout(500); await doneMeal(p); await closeMeal(p); await p.waitForTimeout(300);
  await p.locator(".fit-top").click(); await p.waitForTimeout(1200);
  ok(await p.locator(".fit-aim").count() === 0, "A8: with a meal set, Fit works for that meal as in 0.3.156: no line about no meal");
} catch (e) { ok(false, "walkthrough error: " + (e && e.message)); } finally { await h.end(); } })();
