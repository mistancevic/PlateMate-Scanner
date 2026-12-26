// Story DT371 (0.4.5, board Stories323; Coach Milan, Go 12 December 2026, 00:06; product model 3.0, R9): the Plate saves by
// itself. No Save, no Eat it, nothing pinned. The tag says Draft or In Plan. The pencil opens Meal and day as a sheet; a tap
// on a meal is the last tap. Lunch, passed, is eaten at once at 13:45; Dinner, ahead, is planned; Lunch tapped again is a
// Draft again; a banana goes into Lunch at once; the time is text. The app is opened again after each write. AC1 to AC8 at
// 390 and 360, and the metric: taps to an eaten lunch, words about eating on the Plate.
// Changed by B186 (0.4.18, board Stories341): each slot in the sheet is a card that says what it holds, a cross takes the meal out, and the sheet asks nothing.
// Changed by DT393 (0.4.27, board Stories350; product model 3.13): the tag beside Plate names the slot and its day; in no slot there is no tag.
const doneMeal = require("./done-meal.cjs"); // DT383: the sheet stays open after a tap; Done closes it
const start = require("./plate157.cjs");
(async () => {
  const h = await start(3643); const { ok } = h;
  const tag = async (p) => (await p.locator("header .plate-status").count()) ? (await p.locator("header .plate-status").innerText()).trim() : "";
  const pen = (p) => p.locator(".meal-line .plan-line-pen");
  const meal = (p, name) => p.locator(".meal-sheet .pcal-row").filter({ hasText: new RegExp(`^\\s*(✓ )?${name}`) }).first();
  const lineText = async (p) => (await p.locator(".meal-line-text").innerText()).replace(/\s*\n\s*/g, " / ");
  const again = async (p) => { await p.reload(); await p.waitForTimeout(1600); };
  const eatWords = /Eat it|I ate it|Save changes|Prepare it ›|Eaten\. Changes/;
  try {
    let p = await h.open({ foods: ["Skyr", "Oats"] }); await h.closeMore(p);
    // AC1
    const page = await h.main(p);
    ok(!eatWords.test(page) && !/(^|\n)Save(\n|$)/.test(page) && await p.locator(".plate-end .prepare-it, .prepare-it.pill-primary").count() === 0, "AC1: no Save, no Save changes, no Eat it, no I ate it");
    ok(await p.evaluate(() => [...document.querySelectorAll("main *")].every((e) => getComputedStyle(e).position !== "fixed" || !e.textContent.trim() || e.closest(".toast"))), "AC1: nothing pinned at the bottom (the toast after Add aside)");
    // AC2
    ok(await tag(p) === "" && /Pick a day and a time slot, and it counts there/.test(await lineText(p)), "AC2, changed by DT383: no tag, and the Plan block, empty: " + await lineText(p));
    // AC3: Lunch, passed
    let taps = 0;
    await pen(p).click(); taps++; await p.waitForTimeout(500);
    ok(await p.locator(".meal-sheet").count() === 1 && /Plan it/.test(await p.locator(".meal-sheet-top").innerText()), "the Plan block opens the sheet Plan it");
    const rows = (await p.locator(".meal-sheet .pcal-row").allInnerTexts()).map((s) => s.replace(/\s+/g, " ").trim());
    ok(rows.length >= 4 && rows.every((r) => /\d\d:\d\d|Now/.test(r)), "the sheet: each meal with its time and state: " + rows.join(" | "));
    await meal(p, "Lunch").click(); taps++; await p.waitForTimeout(800);
    ok(await p.locator(".meal-sheet").count() === 1, "AC3, changed by DT383: the sheet stays open after the tap on Lunch");
    await doneMeal(p); taps++; ok(await p.locator(".meal-sheet").count() === 0, "AC3, changed by DT383: Done closes it");
    ok(await tag(p) === "Lunch, today" && (await lineText(p)) === "PLAN / Lunch / Sunday, 15 November, 13:45", "AC3: Lunch, today, Lunch, Sunday, 15 November, 13:45, no line under it: " + await lineText(p));
    let s = await h.st(p); const c = s.feedback.find((f) => f.status === "eaten" && f.slot?.slotId === "lunch");
    ok(!!c && new Date(c.createdAt).getHours() === 13 && new Date(c.createdAt).getMinutes() === 45 && c.meal.items.length === 2, "AC3: Lunch is eaten at 13:45, with Skyr and Oats");
    ok(taps === 3, `metric: taps from the last food to an eaten lunch, ${taps} (0.4.2: 6; 0.4.16: 2; Done is the one more, DT383)`);
    ok(!eatWords.test(await h.main(p)), "metric: words about eating on the Plate, 0");
    await again(p);
    ok(await tag(p) === "Lunch, today" && (await h.st(p)).feedback.filter((f) => f.slot?.slotId === "lunch").length === 1, "AC3: opened again, Lunch is eaten once, the tag Lunch, today");
    await h.tab(p, "Plan");
    const lunchRow = (await p.locator(".plan-day .plan-slot-eaten").first().innerText().catch(() => "")).replace(/\s+/g, " ");
    ok(/Lunch/.test(lunchRow) && /Eaten 13:45/.test(lunchRow), "AC3: the Plan shows Lunch eaten at 13:45: " + lunchRow);
    await h.tab(p, "Plate");
    // AC7: the time is text
    await pen(p).click(); await p.waitForTimeout(500);
    const on = (await p.locator(".meal-sheet .pcal-row.on").innerText()).replace(/\s+/g, " ").trim();
    ok(/^✓ Lunch, 13:45 .* ✓ Eaten 13:45 · /.test(on) && await p.locator(".meal-sheet input[type=time]").count() === 0, "AC7: Lunch's row shows 13:45 as text, no time field: " + on);
    // AC5: undo in place
    await meal(p, "Lunch").click(); await p.waitForTimeout(800); await doneMeal(p);
    s = await h.st(p);
    ok(await p.locator(".meal-sheet").count() === 0 && await tag(p) === "" && s.feedback.filter((f) => f.slot?.slotId === "lunch").length === 0 && s.items.length === 2, "AC5: Lunch tapped again: no tag, Lunch empty, the foods stay");
    await again(p);
    ok(await tag(p) === "" && (await h.st(p)).feedback.length === 0, "AC5: opened again, still no tag and Lunch still empty");
    // AC6: a change saves at once
    await pen(p).click(); await p.waitForTimeout(400); await meal(p, "Lunch").click(); await p.waitForTimeout(700); await doneMeal(p);
    await h.addFood(p, "Banana"); await h.closeMore(p); await p.waitForTimeout(600);
    s = await h.st(p);
    ok(await tag(p) === "Lunch, today" && s.feedback.find((f) => f.slot?.slotId === "lunch")?.meal.items.some((i) => /Banana/.test(i.food.name)), "AC6: the banana is in Lunch at once, the tag stays");
    await again(p);
    ok((await h.st(p)).feedback.find((f) => f.slot?.slotId === "lunch")?.meal.items.length === 3, "AC6: opened again, Lunch holds three foods");
    // AC4: Dinner, ahead
    await pen(p).click(); await p.waitForTimeout(400); await meal(p, "Lunch").click(); await p.waitForTimeout(700); await doneMeal(p);
    await pen(p).click(); await p.waitForTimeout(400); await meal(p, "Dinner").click(); await p.waitForTimeout(800); await doneMeal(p);
    s = await h.st(p);
    ok(await tag(p) === "Dinner, today" && s.plannedAt?.slotId === "dinner" && s.feedback.filter((f) => f.status === "eaten").length === 0, "AC4: Dinner, today, planned, nothing eaten");
    await again(p);
    await h.tab(p, "Plan");
    const plan = (await p.locator(".plan-day").first().innerText()).replace(/\s+/g, " ");
    ok(/Dinner/.test(plan) && /Skyr, Oats & Banana|Skyr & Oats|Skyr/.test(plan) && !/Dinner[^|]*Eaten/.test(plan), "AC4: the Plan shows Dinner planned, not eaten");
    await p.close();
    // AC8: three languages at 360 px
    for (const lang of ["en", "sr-Latn", "de"]) {
      p = await h.open({ foods: ["Skyr", "Oats"] }); await h.closeMore(p);
      await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.setViewportSize({ width: 360, height: 740 }); await p.reload(); await p.waitForTimeout(1600);
      const d = await tag(p);
      await pen(p).click(); await p.waitForTimeout(500);
      const fit = await p.locator(".meal-sheet").evaluate((x) => [...x.querySelectorAll(".pcal-row, .pcal-row *")].every((e) => { const b = e.getBoundingClientRect(); return b.right <= innerWidth + 0.5 && e.scrollWidth <= e.clientWidth + 1; }));
      await p.locator(".meal-sheet .pcal-row").nth(1).click(); await p.waitForTimeout(800); await doneMeal(p);
      const ip = await tag(p);
      const tagFits = await p.locator("header .plate-status").evaluate((e) => e.getBoundingClientRect().right <= innerWidth && e.scrollWidth <= e.clientWidth + 1);
      ok(!d && ip && fit && tagFits, `AC8 ${lang}: no tag, then ${ip}, and every meal row fit at 360 px`);
      await p.close();
    }
  } catch (e) { ok(false, "the walkthrough ran to its end: " + e.message.split("\n")[0]); }
  await h.end();
})();
