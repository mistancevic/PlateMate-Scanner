// DT383 (0.4.17, board DT383; product model 3.7, R9; design rule D16; Coach Milan, Go 19 December 2026, 19:09): the Plan block on
// the Plate, with its two states; one Add foods block that holds the same ways with no food and with foods; and the sheet Plan
// it, which stays open after a tap on a slot, shows the choice with a cross that clears it, and closes with Done. The clock:
// Sunday 15 November 2026, 18:00. The app is closed and opened after planning and after clearing (learned from B178).
// Changed by B186 (0.4.18, board Stories341): each slot in the sheet is a card that says what it holds, a cross takes the meal out, and the sheet asks nothing.
const start = require("./plate157.cjs");
const PORT = "3650";
(async () => { const h = await start(PORT); const { ok } = h; try {
  const sheet = (p) => p.locator(".meal-sheet");
  const t = async (l) => (await l.innerText()).replace(/\s+/g, " ").trim();
  const block = (p) => t(p.locator(".plan-block"));
  const planIt = async (p) => { await p.locator(".plan-block-go").click(); await p.waitForTimeout(400); };
  const pen = async (p) => { await p.locator(".plan-block .plan-line-pen").click(); await p.waitForTimeout(400); };
  const tap = async (p, meal) => { const on = p.locator(".meal-sheet .pcal-row-picked .pcal-pick").filter({ hasText: meal }); if (await on.count()) await on.click(); else await h.row(p, meal, ".meal-sheet").click(); await p.waitForTimeout(700); };
  const done = async (p) => { await p.locator(".meal-sheet-done button").click(); await p.waitForTimeout(500); };
  const on = async (p) => (await p.locator(".meal-sheet .pcal-row.on").allInnerTexts()).map((x) => x.replace(/\s+/g, " ").trim());
  const ways = async (p) => (await p.locator(".add-more .add-ways button").allInnerTexts()).map((x) => x.trim());
  const reopen = async (p) => { const c = p.context(); await p.waitForTimeout(600); await p.close(); const q = await c.newPage(); await q.clock.install({ time: new Date("2026-11-15T18:05:00+01:00") }); await require("./adult.cjs")(q); await q.goto(h.U + "/plate"); await q.waitForTimeout(1500); return q; };
  const recipe = { id: "r-dal", title: "Dal", savedAt: "2026-11-01T10:00:00.000Z", steps: ["Cook it."], makes: { n: 2, unit: "portions" }, portion: 400 };
  const withMine = (s) => { s.meals = [{ ...recipe, items: [{ id: "d1", food: s.foods.find((f) => /Oats/.test(f.name)), grams: 400, locked: false }] }]; };
  const same = (x) => JSON.stringify(x.items.map((i) => [i.id, i.food.name, i.grams]));

  // ---- AC1 and D16: the Plan block, empty
  let p = await h.open({ foods: [], seed: withMine });
  ok(await block(p) === "Plan Pick a day and a time slot, and it counts there. Plan it", "DT383 AC1: the Plan block, empty: the name, what it gives me, Plan it: " + await block(p));
  let look = await p.evaluate(() => { const b = document.querySelector(".plan-block"), g = document.querySelector(".plan-block-go"), ph = document.querySelector(".plate-photo-add"), c = getComputedStyle(b), q = getComputedStyle(ph), r = b.getBoundingClientRect(), k = g.getBoundingClientRect(); return { h: r.height, style: c.borderStyle, bg: c.backgroundColor === q.backgroundColor, rad: c.borderRadius === q.borderRadius, w: Math.round(r.width) === Math.round(ph.getBoundingClientRect().width), right: r.right - k.right < 24, gh: k.height, under: r.top > ph.getBoundingClientRect().bottom }; });
  ok(look.h >= 60 && look.style === "dashed" && look.bg && look.rad && look.w && look.right && look.gh >= 44 && look.under, "DT383 D16: it is the row of Add a photo, at least 60 high, with its action point on the right: " + JSON.stringify(look));
  ok(await p.getByText("Meal and day", { exact: true }).count() === 0 && await p.getByText("Choose a meal and a day").count() === 0, "DT383 AC1: Meal and day is gone from the Plate");
  // ---- AC2 and D16: one Add foods block, the same ways with no food and with foods
  const WAYS = ["Photo of a meal or a pack", "From my past meals", "From My recipes"];
  ok(JSON.stringify(await ways(p)) === JSON.stringify(WAYS) && await p.locator(".add-more .plate-search").count() === 1 && await p.locator(".add-more .row-food").count() > 3, "DT383 AC2: the empty Plate's Add foods holds every way, the search and the list: " + JSON.stringify(await ways(p)));
  ok(await p.locator(".plate-empty-state button").count() === 0 && /Your plate is empty/.test(await t(p.locator(".plate-empty-state"))), "DT383 AC2: Your plate is empty has no buttons of its own");
  ok(await p.locator(".add-more-top button").count() === 0, "DT383 AC2: on the empty Plate, Add foods is open and has no ✕");
  await p.locator(".add-more .way-recipes").click(); await p.waitForTimeout(400);
  ok(/Dal/.test(await t(p.locator(".add-more"))), "DT383 AC2: From My recipes opens my recipes on the empty Plate too");
  await p.close();
  p = await h.open({ foods: [], seed: withMine });
  await p.locator(".add-more .row-food").filter({ hasText: "Skyr" }).first().getByRole("button", { name: /Add/ }).click().catch(() => {}); await p.waitForTimeout(700);
  if (!(await h.st(p)).items.length) { await p.locator(".add-more .row-food button.row-add").first().click(); await p.waitForTimeout(700); }
  ok((await h.st(p)).items.length === 1 && JSON.stringify(await ways(p)) === JSON.stringify(WAYS) && await p.locator(".add-more-top button").count() === 1, "DT383 AC2: after the first food the same block holds the same ways in the same order, now with its ✕");
  await p.close();
  // with no recipe of mine, From My recipes is not offered, empty or not
  p = await h.open({ foods: [] });
  ok(JSON.stringify(await ways(p)) === JSON.stringify(WAYS.slice(0, 2)), "DT383 AC2: with no recipe of mine, the two other ways");
  await p.close();

  // ---- AC3: Plan it, and the sheet stays open
  p = await h.open(); const foods = same(await h.st(p));
  await p.locator(".plan-block .plan-block-gives").click(); await p.waitForTimeout(400);
  ok(await sheet(p).count() === 1, "DT383 AC1: the whole row is the tap");
  ok(/^Plan it Which day and time slot\?/.test(await t(sheet(p))) && await sheet(p).getAttribute("aria-label") === "Plan it", "DT383 AC3: the sheet says Plan it, then Which day and time slot?");
  ok(/What is it\?/.test(await t(sheet(p))) && /What kind of moment\?/.test(await t(sheet(p))) && JSON.stringify(await h.rows(p, ".meal-sheet")) === JSON.stringify(["Breakfast, 07:30 Not eaten", "Lunch, 13:45 Not eaten", "Dinner, 20:00 Nothing planned", "Snack Now"]), "DT383: the days, the slots, their words and the two questions are as they were");
  const last = await p.evaluate(() => { const s = document.querySelector(".meal-sheet"), d = s.querySelector(".meal-sheet-done"), b = d.querySelector("button"); s.scrollTop = 99999; const r = b.getBoundingClientRect(), q = s.getBoundingClientRect(), n = document.querySelector("nav").getBoundingClientRect(); const out = { one: d.querySelectorAll("button").length === 1, right: q.right - r.right < 30, left: r.left - q.left > 150, clear: r.bottom <= n.top, h: r.height, end: !d.nextElementSibling }; s.scrollTop = 0; return out; });
  ok(last.one && last.right && last.left && last.clear && last.h >= 44 && last.end, "DT383 AC3: Done stands alone on its row, on the right, at the end, clear of the bottom menu: " + JSON.stringify(last));
  await tap(p, "Dinner");
  ok(await sheet(p).count() === 1 && /^\["✓ Dinner, 20:00 Skyr, Oats & Banana Planned · \d+ kcal · \d+ g protein"\]$/.test(JSON.stringify(await on(p))), "DT383 AC3: after the tap the sheet is open, and Dinner's stripe has the check and its time: " + JSON.stringify(await on(p)));
  const cross = p.locator(".meal-sheet .pcal-clear");
  look = await p.evaluate(() => { const r = document.querySelector(".pcal-row-picked"), x = r.querySelector(".pcal-clear").getBoundingClientRect(), b = r.getBoundingClientRect(), tint = getComputedStyle(r).backgroundColor, other = getComputedStyle(document.querySelector(".meal-sheet .pcal-row:not(.on)")).backgroundColor; return { end: b.right - x.right < 8, size: Math.min(x.width, x.height), tint: tint !== other }; });
  ok(await cross.count() === 1 && await cross.getAttribute("aria-label") === "Clear Dinner" && look.end && look.size >= 44 && look.tint, "DT383 AC3: the stripe has the tint and one cross at its end, 44 px, Clear Dinner: " + JSON.stringify(look));
  ok((await h.plan(p))["2026-11-15"]?.dinner?.title?.includes("Skyr"), "DT383 AC3: the choice counts from the tap, before Done");
  await tap(p, "Lunch");
  ok(/^\["✓ Lunch, 13:45 Skyr, Oats & Banana ✓ Eaten 13:45 · \d+ kcal · \d+ g protein"\]$/.test(JSON.stringify(await on(p))) && !(await h.plan(p))["2026-11-15"]?.dinner && (await h.st(p)).feedback.filter((f) => f.slot?.slotId === "lunch").length === 1, "DT383 AC3: a tap on another slot moves the choice: Lunch is eaten, Dinner is open again");
  await tap(p, "Dinner"); await done(p);
  ok(await sheet(p).count() === 0 && /^plan Dinner Sunday, 15 November, 20:00$/i.test(await block(p)), "DT383 AC3: Done closes the sheet, and the block is filled: " + await block(p));
  ok((await h.st(p)).feedback.length === 0, "DT383 AC3: the moved plate is logged nowhere else");
  ok(await p.locator(".plan-block button").count() === 1 && await p.locator(".plan-block .plan-line-pen").count() === 1, "DT383 D16: filled, the only action is the pen");
  await pen(p); await p.locator(".meal-sheet-top .plan-line-close").click(); await p.waitForTimeout(400);
  ok(await sheet(p).count() === 0 && /Dinner/.test(await block(p)), "DT383 AC3: the ✕ at the top closes it too, and changes nothing");
  // close and open the app: planned
  p = await reopen(p);
  ok(/Dinner Sunday, 15 November, 20:00/.test(await block(p)) && !!(await h.plan(p))["2026-11-15"]?.dinner && same(await h.st(p)) === foods, "DT383 AC3: closed and opened again: the plate is in Sunday's dinner");

  // ---- AC4: cleared again, by the cross and by the stripe
  await pen(p); ok(/^\["✓ Dinner, 20:00 Skyr, Oats & Banana Planned · \d+ kcal · \d+ g protein"\]$/.test(JSON.stringify(await on(p))), "DT383 AC4: the pen opens the sheet with Dinner chosen");
  await p.locator(".meal-sheet .pcal-clear").click(); await p.waitForTimeout(700);
  ok(await sheet(p).count() === 1 && (await on(p)).length === 0 && await p.locator(".pcal-clear").count() === 0 && (await h.rows(p, ".meal-sheet")).includes("Dinner, 20:00 Nothing planned"), "DT383 AC4: the cross makes the stripe plain, and the sheet stays open");
  ok(!(await h.plan(p))["2026-11-15"]?.dinner, "DT383 AC4: the slot in the Plan is open again");
  await tap(p, "Dinner"); ok((await on(p)).length === 1, "DT383 AC4: a wrong tap on the cross is undone in the same place");
  await tap(p, "Dinner"); ok(await sheet(p).count() === 1 && (await on(p)).length === 0, "DT383 AC4: a tap on the chosen stripe clears it too");
  await done(p);
  ok(/^Plan Pick a day and a time slot/.test(await block(p)) && same(await h.st(p)) === foods, "DT383 AC4: the block is the empty row again, and the plate is as it was");
  p = await reopen(p);
  ok(/^Plan Pick a day and a time slot/.test(await block(p)) && !(await h.plan(p))["2026-11-15"]?.dinner && same(await h.st(p)) === foods, "DT383 AC4: closed and opened again: the slot is clear, and the plate is as it was");
  // a slot of another day: the sheet stays on that day when it is cleared
  await planIt(p); await p.locator(".meal-sheet .pcal-day").filter({ hasText: "Mon 16" }).click(); await tap(p, "Lunch"); await done(p);
  ok(/Lunch Monday, 16 November, 13:45/.test(await block(p)), "DT383 AC3: a slot of another day: " + await block(p));
  await pen(p); await p.locator(".meal-sheet .pcal-clear").click(); await p.waitForTimeout(600);
  ok(/Mon 16/.test(await t(p.locator(".meal-sheet .pcal-day.on"))), "DT383 AC4: cleared, the sheet stays on Monday");
  await p.goBack(); await p.waitForTimeout(500); ok(await sheet(p).count() === 0, "Back closes the sheet");
  await p.close();

  // ---- AC5: from a slot in the Plan, its flow as in 0.4.16 (B185 is a ticket of its own)
  p = await h.open({ foods: [], seed: withMine });
  await h.tab(p, "Plan"); await p.locator("main .menu-row").filter({ hasText: "Dinner" }).first().click(); await p.waitForTimeout(700);
  await p.getByRole("button", { name: "Create a new meal on the Plate", exact: true }).first().click(); await p.waitForTimeout(1200);
  ok(/^Plan Dinner .*20:00 Goes into your plan/i.test(await block(p)) && await p.locator(".plan-block.is-set").count() === 1, "DT383 AC5: the Plan block is filled with that slot and Goes into your plan: " + await block(p));
  ok(JSON.stringify(await ways(p)) === JSON.stringify(WAYS), "DT383 AC5: Add foods holds every way to add: " + JSON.stringify(await ways(p)));
  await h.addFood(p, "Skyr"); await h.closeMore(p);
  ok(await p.getByRole("button", { name: /^Put it in today's dinner/ }).count() > 0 && !(await h.plan(p))["2026-11-15"]?.dinner, "DT383 AC5: Put it in today's dinner is there, and the slot is open until I tap it, as in 0.4.16");
  await p.getByRole("button", { name: /^Put it in today's dinner/ }).first().click(); await p.waitForTimeout(900);
  ok(!!(await h.plan(p))["2026-11-15"]?.dinner, "DT383 AC5: the button puts it there");
  await p.close();

  // ---- AC7: three languages at 360 px
  for (const [lang, words] of [["en", ["Plan it", "Done"]], ["sr-Latn", ["Planiraj", "Gotovo"]], ["de", ["Planen", "Fertig"]]]) {
    p = await h.open({ seed: withMine }); await p.setViewportSize({ width: 360, height: 740 }); await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.reload(); await p.waitForTimeout(1500);
    const fits = () => p.evaluate(() => { const bad = []; for (const e of document.querySelectorAll(".plan-block, .plan-block *, .add-ways button, .meal-sheet-top b, .meal-sheet-q, .pcal-row, .pcal-row *, .meal-sheet-done button")) { if (e.closest("svg")) continue; const r = e.getBoundingClientRect(); if (!r.width) continue; if (r.right > innerWidth + 0.5 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline") bad.push((e.className || e.tagName) + ":" + (e.textContent || "").slice(0, 30)); } return { bad, page: document.documentElement.scrollWidth <= innerWidth }; });
    let f = await fits(); ok((await t(p.locator(".plan-block-go"))) === words[0] && !f.bad.length && f.page, `DT383 AC7: ${lang} at 360 px: the empty Plan block fits: ${await block(p)} ${JSON.stringify(f.bad)}`);
    await p.locator(".plan-block-go").click(); await p.waitForTimeout(400); await p.locator(".meal-sheet .pcal-row").nth(2).click(); await p.waitForTimeout(700);
    f = await fits(); const c = await p.evaluate(() => { const s = document.querySelector(".meal-sheet"); s.scrollTop = 99999; return document.querySelector(".meal-sheet-done button").getBoundingClientRect().bottom <= document.querySelector("nav").getBoundingClientRect().top; });
    ok(!f.bad.length && c && (await t(p.locator(".meal-sheet-done button"))) === words[1], `DT383 AC7: ${lang} at 360 px: the sheet fits, and ${words[1]} stands clear of the menu ${JSON.stringify(f.bad)}`);
    await done(p); f = await fits(); ok(!f.bad.length && await p.locator(".plan-block.is-set").count() === 1, `DT383 AC7: ${lang} at 360 px: the filled block fits: ${await block(p)} ${JSON.stringify(f.bad)}`);
    await p.close();
  }
} catch (e) { ok(false, "the walk went through: " + e.message); } await h.end(); })();
