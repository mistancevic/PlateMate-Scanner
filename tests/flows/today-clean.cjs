// DT373 (0.4.7, board Stories325; slice D; finding F15 and F16; Coach Milan, Go 12 December 2026, 14:46, the three open points
// as drawn, 14:48). Today is the Plan's page for today: My goal with the day's numbers, and one block, Today's meals. AC1 two
// blocks and nothing else. AC2 Breakfast, Lunch and Dinner are rows of one block: Lunch says Eaten 13:45 with its numbers,
// Dinner says next. AC3 a planned Dinner holds I ate it, the one button of the page. AC4 To set is not on Today; Me still
// shows it. AC5 no card tells of the new ways; Show me how in the Chef's sheet opens How to. AC6 no strip asks about the
// lunch; the lunch, opened from Today and from the Plan, asks How do you feel after it? with Answer (F16). AC7 a plate left
// open: no strip Open; Chef has its dot. AC8 Tomorrow and Earlier are not on Today; the Plan shows those days. AC9 the page
// fits 390 by 844. AC10 Srpski and German at 360 px. The metric: kinds of block on Today, blocks asking for a tap that are not
// about today's meals, the page's height. Checks at 390 and at 360 px.
// Changed by B187 (0.4.19, board Stories342): the one button on a meal is its cross, and Dinner counts when 20:00 has passed.
const start = require("./plate157.cjs");
const PORT = "3645";
const DAY = "2026-11-15";
(async () => { const h = await start(PORT); const { ok, U } = h; try {
  const F = (sd, n) => sd.foods.find((f) => f.name.startsWith(n));
  const item = (sd, n, g, k) => ({ id: "i" + k + n, food: F(sd, n), grams: g, locked: false });
  let dinnerItems = null;
  const seed = (sd) => {
    sd.feedback = [{ id: "f-lunch", meal: { id: "m-lunch", title: "Eggs on toast", items: [item(sd, "Eggs", 180, 1)], portion: 1, savedAt: `${DAY}T13:45:00+01:00` }, status: "eaten",
      taste: "", notes: "", createdAt: `${DAY}T13:45:00+01:00`, ate: "all", slot: { date: DAY, slotId: "lunch", name: "Lunch", time: "13:45" } }];
    dinnerItems = [item(sd, "Skyr", 250, 2), item(sd, "Oats", 80, 3)];
  };
  // the plan is stored before the seed runs, so Dinner's foods are named here and filled in by the page
  const planned = () => ({ [DAY]: { dinner: { title: "Skyr & Oats", kcal: 458, protein: 38, source: "mine", portion: 330, items: dinnerItems ?? [] } } });
  const toToday = async (p) => { await p.goto(U + "/today"); await p.waitForTimeout(1300); };
  const rowsText = async (p) => (await p.locator(".today-meals .today-row").allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
  const fits = (p, sel) => p.locator(sel).evaluateAll((es) => es.every((e) => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= innerWidth + 1));
  const visibleCards = (p) => p.evaluate(() => [...document.querySelectorAll("main section.plan, main section.card, main .card")].filter((e) => !e.parentElement.closest(".card, section.plan") && e.getBoundingClientRect().height > 0).map((e) => e.className));
  // the seed needs the foods first: one run to read them, then the plan with them
  { const p0 = await h.open({ foods: [], seed }); await p0.context().close(); }
  for (const W of [390, 360]) {
    const at = ` (${W} px)`;
    let p = await h.open({ foods: [], seed, planned: planned() });
    if (W === 360) { await p.setViewportSize({ width: 360, height: 740 }); }
    await toToday(p);
    // ---- AC1: two blocks
    const cards = await visibleCards(p);
    ok(cards.length === 2 && /\bplan\b/.test(cards[0]) && /today-meals/.test(cards[1]), `DT373 AC1: My goal and Today's meals, nothing else: ${cards.join(" / ")}` + at);
    ok(await p.locator(".open-block, .open-line, .cook-strip, .howto-today, .setup-line, .next-planned, .tomorrow-plan, .day-card, .carry-in, .meal-how").count() === 0, "DT373 AC1: no strip Open, no Next, no What's in the plan, no Tomorrow, no Earlier" + at);
    ok(/^Today's meals$/.test((await p.locator(".today-meals .card-head").first().innerText()).trim()), "DT373 AC1: the block is titled Today's meals" + at);
    // ---- AC2: one block for the meals
    const rs = await rowsText(p);
    ok(rs.length === 3 && /^Breakfast, 07:30 Pick a meal/.test(rs[0]) && /^Lunch, 13:45 Eggs on toast .*Eaten 13:45 · \d+ kcal · \d+ g protein/.test(rs[1]) && /^Dinner, 20:00 · next Skyr & Oats Planned · 458 kcal · 38 g protein/.test(rs[2]), "DT373 AC2: Breakfast, Lunch Eaten 13:45 with its numbers, Dinner next: " + rs.join(" | ") + at);
    ok(await p.locator(".today-row.is-next").count() === 1 && /Dinner/.test(await p.locator(".today-row.is-next").innerText()), "DT373 AC2: Dinner is the row outlined as next" + at);
    // ---- AC3: the one button of the page
    const btns = await p.evaluate(() => [...document.querySelectorAll("main button")].filter((b) => b.getBoundingClientRect().height > 0 && !b.closest("section.plan")).map((b) => b.innerText.trim()));
    ok(btns.length === 2 && btns.every((t) => t === "") && await p.locator(".today-row .slot-x").count() === 2, `DT373 AC3, changed by B187: the only buttons under My goal are the crosses of the two meals: ${JSON.stringify(btns)}` + at);
    // the metric: kinds of block, blocks asking for a tap not about today's meals, the page's height
    const other = await p.evaluate(() => [...document.querySelectorAll("main section.card, main .card")].filter((e) => !e.parentElement.closest(".card, section.plan") && !e.matches("section.plan, .today-meals") && e.querySelector("button")).length);
    ok(other === 0, `DT373 metric: kinds of block on Today ${cards.length} (0.4.6: up to 9); blocks asking for a tap not about today's meals: ${other}` + at);
    if (W === 390) {
      // ---- AC9: one screen. Changed by B183 (0.4.9): the 44 px pictures wrap the Eaten line to two lines, so the page
      // grows by 27 px, to 871. Coach Milan, 12 December 2026, about 23:10: accept the 27 px. Without the pictures it still fits.
      const hgt = await p.evaluate(() => document.documentElement.scrollHeight);
      await p.addStyleTag({ content: ".today-row > .meal-thumb{display:none !important}" });
      const bare = await p.evaluate(() => document.documentElement.scrollHeight);
      await p.addStyleTag({ content: ".today-row > .meal-thumb{display:block !important}" });
      ok(bare <= 844 && hgt <= 871, `DT373 AC9, changed by B183: with lunch eaten Today is ${bare} px without the pictures (fits 844) and ${hgt} px with them (at most 871, accepted)` + at);
    }
    ok(await fits(p, ".today-row, .today-row-text > *"), "DT373: every row fits" + at);
    // AC3, changed by B187: 20:01: Dinner counts by itself; the row says As planned
    await p.clock.setSystemTime(new Date("2026-11-15T20:01:00+01:00")); await p.evaluate(() => window.dispatchEvent(new Event("focus"))); await p.waitForTimeout(900);
    const st1 = await h.st(p);
    ok(st1.feedback.some((f) => f.status === "eaten" && f.slot?.slotId === "dinner" && f.meal.title === "Skyr & Oats"), "DT373 AC3: Dinner counts as planned" + at);
    ok(/As planned · 458 kcal/.test((await rowsText(p))[2] ?? ""), "DT373 AC3: Dinner's row says As planned" + at);
    // ---- AC6: the Chef's question on the meal, opened from Today
    await p.locator(".today-row", { hasText: "Eggs on toast" }).click(); await p.waitForTimeout(700);
    const ask = p.locator(".pm-chef-ask");
    ok(await ask.count() === 1 && /Chef Mealan asks\s*How do you feel after it\?/.test(await ask.innerText()) && await ask.getByRole("button", { name: "Answer ›" }).count() === 1, "DT373 AC6: the lunch opened from Today asks How do you feel after it? with Answer" + at);
    ok(!/carry you/i.test(await h.body(p)), "DT373 AC6, F16: the words How did it carry you are gone" + at);
    ok(await fits(p, ".pm-chef-ask, .pm-chef-text > *"), "DT373 AC6: the question fits" + at);
    if (W === 390) {
      await ask.getByRole("button", { name: "Answer ›" }).click(); await p.waitForTimeout(300);
      const ch = await ask.locator(".carry-acts .choice").allInnerTexts();
      ok(ch.length === 3, "DT373 AC6: Answer shows the three answers: " + ch.join(" / ") + at);
      await ask.locator(".carry-acts .choice").first().click(); await p.waitForTimeout(500);
      const lunch = (await h.st(p)).feedback.find((f) => f.id === "f-lunch");
      ok(lunch?.carry?.how && lunch.carry.at, "DT373 AC6: the answer is kept with when it was given, as before: " + JSON.stringify(lunch?.carry ?? null) + at);
      ok(await p.locator(".pm-chef-ask").count() === 0 && /^You felt:/.test((await p.locator(".carry-done").innerText()).trim()), "DT373 AC6: answered, the meal says You felt:, with Change" + at);
    }
    await p.locator(".pm-back, button", { hasText: /^‹ Today$/ }).first().click(); await p.waitForTimeout(500);
    // ---- AC6 and AC8: the Plan shows today's lunch with the question, and the other days
    await p.locator("nav button").filter({ hasText: "Plan" }).click(); await p.waitForTimeout(900);
    ok(/Mon 16/.test(await h.main(p)) && /Sat 14/.test(await h.main(p)), "DT373 AC8: the Plan's days row holds tomorrow and the earlier days" + at);
    if (W === 360) {
      await p.locator(".plan-slot-eaten", { hasText: "Eggs on toast" }).first().click(); await p.waitForTimeout(700);
      ok(await p.locator(".pm-chef-ask").count() === 1 && /How do you feel after it\?/.test(await p.locator(".pm-chef-ask").innerText()), "DT373 AC6: the lunch opened in the Plan asks How do you feel after it?" + at);
    }
    // ---- AC8: Tomorrow and Earlier are not on Today
    await toToday(p);
    ok(!/Tomorrow|Earlier/.test(await h.main(p)), "DT373 AC8: Tomorrow and Earlier are not on Today" + at);
    // ---- AC4: To set is not on Today; Me still shows it
    await p.goto(U + "/me"); await p.waitForTimeout(1000);
    ok(await p.locator(".setup-line, .setup-done").count() === 1, "DT373 AC4: Me still shows what is to set, or that all is set" + at);
    // ---- AC5, changed by DT377 (0.4.11): Show me how, a tile of the hold on Chef, opens How to
    await toToday(p);
    await require("./chef.cjs").howto(p, 700);
    ok(/How to/.test(await p.locator(".menu-title").innerText().catch(() => "")), "DT373 AC5, DT377 AC9: Show me how opens How to" + at);
    await p.context().close();
    // ---- AC7: a plate left open
    p = await h.open({ foods: ["Skyr"], seed, planned: planned() });
    if (W === 360) { await p.setViewportSize({ width: 360, height: 740 }); }
    await toToday(p);
    // changed by DT377 (0.4.11, AC10): the dot stands on Plate; the sheet and its tile A meal are gone
    ok(await p.locator(".open-block, .open-line").count() === 0 && await p.locator('nav [data-nav="plate"] .chef-dot').count() === 1 && await p.locator('nav [data-nav="chef"] .chef-dot').count() === 0, "DT373 AC7, DT377 AC10: no strip Open; Plate carries the dot" + at);
    await p.context().close();
  }
  // ---- AC10: Srpski and German at 360 px
  for (const [lang, head] of [["sr-Latn", /^Današnji obroci$|^Obroci danas$|obroci/i], ["de", /^Heutige Mahlzeiten$/]]) {
    const p = await h.open({ foods: [], seed, planned: planned() });
    await p.setViewportSize({ width: 360, height: 740 });
    await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await toToday(p);
    const t = (await p.locator(".today-meals .card-head").first().innerText()).trim();
    ok(head.test(t) && await p.locator(".today-meals .today-row").count() === 3, `DT373 AC10: ${lang} Today's meals, three rows: ${t}`);
    ok(await fits(p, ".today-row, .today-row-text > *, .today-row-x, section.plan"), `DT373 AC10: every word fits in ${lang} at 360 px`);
    ok(!(await h.main(p)).match(/\b(Breakfast|Lunch|Dinner|Pick a meal|Planned|Eaten)\b/), `DT373 AC10: no English left on Today in ${lang}`);
    await p.locator(".today-row", { hasText: lang === "sr" ? /Eggs on toast/ : /Eggs on toast/ }).click(); await p.waitForTimeout(700);
    ok(await fits(p, ".pm-chef-ask, .pm-chef-text > *, .pm-answer"), `DT373 AC10: the Chef's question fits in ${lang} at 360 px`);
    await p.context().close();
  }
} catch (e) { ok(false, "crashed: " + e.message); } finally { await h.end(); } })();
