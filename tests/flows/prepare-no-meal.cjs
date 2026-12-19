// Story DT308.11, Prepare it with no meal set (0.3.157, board Stories243; Coach Milan, Go 18 November 11:14). You tap
// Prepare it and go through Prep and Make to Eat; nothing asks for a meal on the way. At Save on Eat, the moment the app
// writes into your day, the same calendar opens under Save, on today, with the guess from the clock marked. A tap on a meal
// logs the meal on Today for that meal, with the amount, the taste and the note, and the cook on the recipe; you land on the
// recipe's page. With a meal set with the pencil beforehand nothing is asked: it logs to that meal as before.
// The checks name the rows of the build brief (D11 to D13).
// Changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026, 22:19): Prepare it, Prep, Make and Eat are gone. The Plate ends with Eat it ›, which leads to Today; the meal is asked by I ate it › (Which meal was it?), the moment the app writes into the day; I stay on Today; the taste, the note and Save in My recipes are on the meal's page (How was it? ›).
// Changed by DT364 A (0.3.218; Coach Milan 4 December 14:07, Go): the unset meal line says Choose a meal and a day, with Nothing counts until you choose. under it; the row No meal selected is gone, and a tap on the chosen meal again (.pcal-off) takes it off.
// Changed by DT371 (0.4.5, board Stories323; Coach Milan, Go 12 December 2026, 00:06; 08:14 Prepare it stays): Eat it ›
// is gone; a plate ready to eat is eaten with the pencil. This walks a plate to cook, eggs and oats: Prepare it ›, the cook,
// Cooked › to Today, and the meal is asked by I ate it › as before.
const doneMeal = require("./done-meal.cjs"); // DT383: the sheet stays open after a tap; Done closes it
const start = require("./plate157.cjs");
const PORT = "3565";
const CE = require("./cook-eat.cjs");
(async () => { const h = await start(PORT); const { ok } = h; try {
  // changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026): there is no Prep, Make or Eat page. The Plate
  // ends with Eat it › (skyr, oats and a banana), which leads to Today. The moment the app writes into my day is I ate it ›,
  // so the meal is asked there: Which meal was it?, the same calendar, on today, with the guess from the clock marked.
  // ---- D11: no meal set, Prepare it, then I ate it
  let p = await h.open({ foods: ["Egg", "Oats"] });
  const whole = Math.round((await h.st(p)).items.reduce((n, i) => n + i.grams, 0));
  ok(/^Pick a day and a time slot\b/.test(await h.line(p)), "D11, given: foods on the plate, no meal set");
  ok((await CE.start(p)) === "cook", "D11, changed by DT371: Prepare it › opens the cook");
  await CE.toEnd(p); await CE.cooked(p);
  ok(await p.locator(".pcal").count() === 0 && (await h.st(p)).feedback.length === 0 && /\/today$/.test(p.url()), "D11: Cooked › leads to Today: no meal was asked on the way, nothing is logged");
  await p.locator(".cook-strip .cs-main, .open-cook .open-go").click(); await p.waitForTimeout(1500);
  // B177 (0.3.214, board Stories314): Which meal was it? is asked in the line on Today, with today's meals
  const cal = p.locator(".open-which");
  ok(/Which meal was it\?/.test(await h.body(p)) && await cal.count() === 1 && await cal.locator(".pcal-row").count() >= 3, "D11, B177 AC8: I ate it: Which meal was it?, in its line on Today, with today's meals");
  ok((await cal.locator(".pcal-row.on").innerText()).replace(/\s+/g, " ").trim() === "✓ Dinner 20:00 · next", "D11: with the clock's guess, Dinner, marked");
  ok((await h.st(p)).feedback.length === 0, "D11: nothing is logged yet");
  // ---- D12: a tap on a meal
  await h.row(p, "Dinner", ".open-which").click(); await p.waitForTimeout(2200); await doneMeal(p);
  let s = await h.st(p);
  const card = s.feedback.find((f) => f.status === "eaten");
  ok(!!card && card.slot?.slotId === "dinner" && card.slot.date === "2026-11-15", "D12: logged: the meal on Today for the dinner I tapped");
  ok(card && Math.round(card.meal.items.reduce((n, i) => n + i.grams, 0)) === whole && !card.taste, `D12: with the plate as it was (${whole} g); the taste is asked after, by How was it? ›`);
  ok(s.meals.length === 0 && s.items.length === 0, "D12, DT312: nothing is saved in My recipes by itself, and the Plate is empty again");
  ok(!/(^|\D)0 of 2,200 kcal/.test(await h.body(p)) && await p.locator(".today-meals .today-row.is-eaten").count() === 1, "D12: I am on Today, which counts the meal eaten, in its row (DT373: How was it? is on the meal)");
  await CE.how(p, { taste: "Good", note: "With cinnamon", keep: true });
  s = await h.st(p); const c2 = s.feedback.find((f) => f.status === "eaten");
  ok(c2.taste === "Good" && c2.notes === "With cinnamon" && s.meals.length === 1 && c2.recipeId === s.meals[0].id && s.meals[0].items.length === 2, "D12: How was it? ›: the taste and the note are on the meal, and Save in My recipes makes the plate a recipe the meal points at");
  await p.context().close();

  // ---- D13: a meal set with the pencil first
  p = await h.open({ foods: ["Egg", "Oats"] });
  await p.locator(".plan-line-pen").click(); await h.row(p, "Dinner", ".meal-line-open").click(); await p.waitForTimeout(500); await doneMeal(p);
  await CE.start(p); await CE.toEnd(p); await CE.cooked(p);
  ok(await CE.ate(p) === null && await p.locator(".eat-cal-only").count() === 0, "D13: a meal set with the pencil first: I ate it › asks nothing");
  s = await h.st(p);
  ok(s.feedback.some((f) => f.status === "eaten" && f.slot?.slotId === "dinner"), "D13: it logs to that meal");
} catch (e) { ok(false, "walkthrough error: " + (e && e.message)); } finally { await h.end(); } })();
