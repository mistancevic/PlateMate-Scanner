// DT393 (0.4.27, board Stories350; Coach Milan, Go 26 December 2026, 16:14; product model 3.13, R9): the tag beside Plate says where
// the plate counts, its slot and its day; in no slot there is no tag; a tap opens Plan it. Each criterion on the app as built, closed
// and opened, over midnight, and in Srpski and German at 360 px. SHOTS=<folder> keeps pictures.
const start = require("./plate157.cjs"), closeMeal = require("./close-meal.cjs");
const T = "2026-11-15T17:10:00+01:00", S = process.env.SHOTS;
(async () => { const h = await start("3427"), ok = h.ok;
  const tag = async (p) => (await p.locator("header .plate-status").count()) ? (await p.locator("header .plate-status").innerText()).trim() : "";
  const sheet = (p) => p.locator(".meal-sheet").count(), shot = (p, n) => (S ? p.screenshot({ path: `${S}/${n}.png` }) : null), wait = (p, n = 700) => p.waitForTimeout(n);
  const plan = async (p) => { await p.locator(".plan-block button").first().click(); await wait(p, 600); }, pick = async (p, n) => { await h.row(p, n, ".meal-sheet").click(); await wait(p); };
  const day = async (p, re) => { await p.locator(".meal-sheet button").filter({ hasText: re }).first().click(); await wait(p, 500); };
  const reopen = async (p) => { await p.goto(h.U + "/plate"); await wait(p, 1400); };
  try {
  { const p = await h.open({ foods: [], time: T }); await h.tab(p, "Plate"); await wait(p); ok(await tag(p) === "" && !/\bDraft\b/.test(await p.locator("header").innerText()) && /Pick a day and a time slot/.test(await h.line(p)), "AC1: an empty plate in no slot: nothing beside Plate, the Plan block says it");
    await plan(p); await pick(p, "Dinner"); ok(await tag(p) === "", "AC2: an empty plate with a slot picked is not in the plan yet: no tag"); await closeMeal(p); await wait(p);
    await h.addFood(p, "Skyr"); await wait(p); ok(await tag(p) === "Dinner, today", "AC2: its first food puts it there: " + await tag(p)); await p.context().close(); }
  { const p = await h.open({ foods: ["Egg", "Oats"], time: T }); ok(await tag(p) === "", "AC1: with foods in no slot: still no tag"); await shot(p, "2b");
    ok(await p.locator('nav [data-nav="plate"] .chef-dot').count() === 1, "Unchanged: the orange dot says a plate waits");
    await plan(p); await pick(p, "Dinner"); ok(await tag(p) === "Dinner, today", "AC2: Dinner picked: the tag says it at once, with the sheet open"); await closeMeal(p); await wait(p); await shot(p, "2d");
    ok(await p.locator('nav [data-nav="plate"] .chef-dot').count() === 0, "Unchanged: in a slot the dot goes");
    const box = await p.locator(".plate-tag").boundingBox(); ok(box.height >= 44, "AC4: the place to tap is 44 px high: " + box.height);
    await p.evaluate(() => scrollTo(0, 420)); await wait(p, 300); const y = await p.evaluate(() => scrollY); await shot(p, "2e"); await p.locator(".plate-tag").click(); await wait(p); await shot(p, "2f");
    ok(await sheet(p) === 1 && /Dinner, 20:00\s*Eggs & Oats|Dinner, 20:00/.test(await p.locator(".meal-sheet").innerText()) && await p.locator(".meal-sheet button[aria-pressed=true], .meal-sheet button.on").filter({ hasText: /today/ }).count() >= 1, "AC4: from further down a tap opens Plan it on today");
    await closeMeal(p); await wait(p); ok(await sheet(p) === 0 && Math.abs(await p.evaluate(() => scrollY) - y) < 4, "AC4: closed, I am where I was");
    await p.locator(".plate-tag").click(); await wait(p); ok(await sheet(p) === 1, "AC4: a second tap opens it again");
    await day(p, /^Mon 16/); await pick(p, "Dinner"); ok(await tag(p) === "Dinner, tomorrow", "AC5, AC3: moved to tomorrow: " + await tag(p)); await closeMeal(p); await wait(p);
    await p.locator(".plate-tag").click(); await wait(p); ok(await p.locator(".meal-sheet button[aria-pressed=true], .meal-sheet button.on").filter({ hasText: /^Mon 16/ }).count() >= 1, "AC4: it opens on the plate's own day, Monday");
    await closeMeal(p); await reopen(p); ok(await tag(p) === "Dinner, tomorrow", "AC7: closed and opened: " + await tag(p));
    await h.tab(p, "Today"); ok(await p.locator(".plate-tag").count() === 0, "On another page there is no tag"); await h.tab(p, "Plate"); await wait(p); ok(await tag(p) === "Dinner, tomorrow", "and back on the Plate it is there");
    await p.clock.setSystemTime(new Date("2026-11-16T09:00:00+01:00")); await reopen(p); ok(await tag(p) === "Dinner, today", "AC7: after midnight the day word is right: " + await tag(p));
    await p.locator(".plate-tag").click(); await wait(p); await h.row(p, "Dinner", ".meal-sheet").locator("xpath=ancestor-or-self::*[.//button[*[local-name()='svg']]][1]").locator("button").filter({ hasText: /^$/ }).first().click(); await wait(p); await closeMeal(p).catch(() => {}); await wait(p);
    ok(await tag(p) === "" && (await h.st(p)).items.length === 2, "AC5: taken out with the cross: the tag goes, the foods stay: " + await tag(p));
    await reopen(p); ok(await tag(p) === "" && (await h.st(p)).items.length === 2, "AC5: closed and opened: the same"); await p.context().close(); }
  { const p = await h.open({ foods: ["Egg", "Oats"], time: T }); await plan(p); await pick(p, "Lunch"); await closeMeal(p).catch(() => {}); await wait(p); ok(await tag(p) === "Lunch, today", "AC6: Lunch, its time has passed: " + await tag(p));
    await p.locator(".plate-tag").click(); await wait(p); await day(p, /^Sat 14/); await pick(p, "Dinner"); await closeMeal(p).catch(() => {}); await wait(p); ok(await tag(p) === "Dinner, yesterday", "AC3: yesterday: " + await tag(p));
    await p.clock.setSystemTime(new Date("2026-11-18T09:00:00+01:00")); await reopen(p); const late = await tag(p); ok(late === "Dinner, Sat 14" || late === "", "AC3: four days on, the short day: " + late); await p.context().close(); }
  for (const [l, want] of [["sr-Latn", "Večera, sutra"], ["de", "Abendessen, morgen"]]) { const p = await h.open({ foods: ["Egg", "Oats"], time: T }); await plan(p); await day(p, /^Mon 16/); await pick(p, "Dinner"); await closeMeal(p); await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), l); await p.setViewportSize({ width: 360, height: 780 }); await reopen(p);
    const fits = () => p.evaluate(() => { const t = document.querySelector(".plate-tag").getBoundingClientRect(), m = document.querySelector(".menu-button").getBoundingClientRect(), h1 = document.querySelector(".topbar h1").getBoundingClientRect(), s = document.querySelector(".plate-tag .plate-status"); return { row: Math.abs((t.top + t.height / 2) - (h1.top + h1.height / 2)) < 6, free: t.right <= m.left + 1, whole: s.scrollWidth <= s.clientWidth + 1, bar: document.querySelector(".topbar").offsetHeight }; });
    let f = await fits(); ok(await tag(p) === want && f.row && f.free && f.whole, `AC8 ${l}: ${await tag(p)} ${JSON.stringify(f)}`); await shot(p, "3-" + l);
    await p.evaluate(() => (document.querySelector(".plate-tag .plate-status").textContent = "Eine sehr lange Mahlzeit am Abend, morgen")); f = await fits(); ok(f.row && f.free && !f.whole, `AC8 ${l}: a name too long ends with three dots, on the same row ${JSON.stringify(f)}`); await p.context().close(); }
  } catch (e) { ok(false, "walkthrough error: " + e.stack); }
  console.log(h.fails.length ? `${h.fails.length} FAILED` : "all ok"); await h.end(); })();
