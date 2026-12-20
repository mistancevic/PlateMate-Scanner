// B186 (0.4.18, board Stories341; Coach Milan, Go 20 December 2026, 11:04; product model 3.8, R9): the sheet Plan it shows each
// slot as the card of Today and the Plan. A cross takes a meal out of its slot, a tap on an open slot puts my plate in, nothing
// else. A meal taken out, eaten or planned, stays stored with its foods, note, taste and photo, in no slot, and not in the bin.
// The app is closed and opened after every new write (learned from B178): after the cross on an eaten meal, after the cross on a
// planned meal, and after my plate is in. No account here; the account is in src/b186.test.ts.
// Changed by B187 (0.4.19, board Stories342): a planned meal whose time has passed says As planned.
const start = require("./plate157.cjs");
const fs = require("node:fs"), path = require("node:path");
const PORT = "3663", DAY = "2026-11-15", PNG = "data:image/jpeg;base64," + fs.readFileSync(path.join(__dirname, "plate.jpg")).toString("base64");
(async () => { const h = await start(PORT); const { ok } = h; try {
  const one = (t) => t.replace(/\s+/g, " ").trim();
  const pen = async (p) => { await p.locator(".meal-line .plan-line-pen, .plan-block-go").first().click(); await p.waitForTimeout(500); };
  const done = async (p) => { await p.locator(".meal-sheet-done button").click(); await p.waitForTimeout(500); };
  const cards = async (p) => (await p.locator(".meal-sheet .slot-card").allInnerTexts()).map(one);
  const card = (p, text) => p.locator(".meal-sheet .slot-card").filter({ hasText: text }).first();
  const x = async (p, text) => { await card(p, text).locator(".slot-x").click(); await p.waitForTimeout(800); };
  const tap = async (p, meal) => { await h.row(p, meal, ".meal-sheet").click(); await p.waitForTimeout(900); };
  const bin = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("chefmealan-bin") || "[]").length);
  const reopen = async (p) => { const c = p.context(); await p.waitForTimeout(900); await p.close(); const q = await c.newPage(); await q.clock.install({ time: new Date("2026-11-15T18:20:00+01:00") }); await require("./adult.cjs")(q); await q.goto(h.U + "/plate"); await q.waitForTimeout(1800); return q; };
  const food = (sd, n) => sd.foods.find((f) => f.name.startsWith(n));
  const items = (sd, id, list) => list.map(([n, g], i) => ({ id: id + i, food: food(sd, n), grams: g, locked: false }));
  const ate = (sd, id, title, list, slotId, name, time, more = {}) => ({ id, meal: { id: "m" + id, title, items: items(sd, id, list), portion: list.reduce((a, [, g]) => a + g, 0), savedAt: `${DAY}T12:00:00.000Z` }, status: "eaten", taste: "", notes: "", createdAt: new Date(`${DAY}T${time}:00+01:00`).toISOString(), slot: { date: DAY, slotId, name, time }, ...more });
  const RICE = [["Chicken breast", 200], ["Rice", 180]];
  const ids = (st) => st.feedback.map((f) => `${f.id}:${f.status}:${f.slot?.slotId ?? "-"}`).sort();
  const day = (pl) => pl[DAY] ?? {};

  // ---- row 2: Lunch holds what I ate, with a note, a taste and a photo
  const lunch = (sd) => { sd.feedback = [ate(sd, "e1", "Rice & Chicken breast", RICE, "lunch", "Lunch", "13:45", { notes: "With lemon", taste: "DaaM good", photo: PNG })]; };
  let p = await h.open({ seed: lunch }); await pen(p);
  let c = await cards(p);
  ok(c.length === 4 && c[0] === "Breakfast, 07:30 Not eaten" && /^Lunch, 13:45 Rice & Chicken breast ✓ Eaten 13:45 · \d+ kcal · \d+ g protein$/.test(c[1]) && c[2] === "Dinner, 20:00 Nothing planned" && c[3] === "Snack Now", "B186 AC1, AC2: a slot that holds a meal says it, an open one says Not eaten, Nothing planned or Now: " + JSON.stringify(c));
  const look = await p.evaluate(() => { const all = [...document.querySelectorAll(".meal-sheet .slot-card")]; return all.map((e) => ({ pic: !!e.querySelector("img.meal-thumb"), tile: !!e.querySelector(".recipe-tile-blank"), x: e.querySelectorAll(".slot-x").length, right: (() => { const q = e.querySelector(".slot-x"); return q ? Math.round(e.getBoundingClientRect().right - q.getBoundingClientRect().right) : null; })(), size: (() => { const q = e.querySelector(".slot-x"); return q ? [q.offsetWidth, q.offsetHeight] : null; })(), tag: e.tagName })); });
  ok(look[1].pic && look[1].x === 1 && look[1].right <= 4 && look[1].size[0] >= 44 && look[1].size[1] >= 44 && look[1].tag === "DIV", "B186 AC1: Lunch has its photo and one cross, 44 by 44, on the right: " + JSON.stringify(look[1]));
  ok([0, 2, 3].every((k) => !look[k].pic && !look[k].tile && look[k].x === 0 && look[k].tag === "BUTTON"), "B186 AC2: an open slot has no picture and no cross");
  if (process.env.SHOT) await p.screenshot({ path: path.join(process.env.SHOT, "a.png") });
  // AC5: a tap on the card beside the cross
  const was = JSON.stringify([await h.st(p), await h.plan(p)].map((s) => [s.feedback ? ids(s) : s, s.recorded ?? null]));
  await card(p, "Rice & Chicken").locator(".slot-text").click(); await p.waitForTimeout(800);
  ok(JSON.stringify([await h.st(p), await h.plan(p)].map((s) => [s.feedback ? ids(s) : s, s.recorded ?? null])) === was && JSON.stringify(await cards(p)) === JSON.stringify(c), "B186 AC5: a tap on a card that holds another meal does nothing");
  const sheet = one(await p.locator(".meal-sheet").innerText());
  ok(!/Replace it|Add as another dish|already holds|Undo/.test(sheet), "B186 AC5: the sheet asks nothing");
  // AC3, AC6: the cross on an eaten meal
  await x(p, "Rice & Chicken"); let s = await h.st(p), f = s.feedback.find((q) => q.id === "e1"); c = await cards(p);
  ok(c[1] === "Lunch, 13:45 Not eaten" && c.length === 4 && await p.locator(".meal-sheet").count() === 1, "B186 AC3: the slot is open at once, the sheet stays: " + JSON.stringify(c));
  ok(!!f && f.status === "not-used" && !f.slot && f.notes === "With lemon" && f.taste === "DaaM good" && f.meal.items.length === 2 && s.feedback.length === 1 && await bin(p) === 0, "B186 AC6: the meal is stored in no slot, with its foods, note and taste, and the bin is empty");
  await done(p); p = await reopen(p); s = await h.st(p); f = s.feedback.find((q) => q.id === "e1");
  ok(!!f && f.status === "not-used" && !f.slot && f.notes === "With lemon" && f.taste === "DaaM good" && f.meal.items.length === 2 && await bin(p) === 0 && s.items.length === 3, "B186 AC6: closed and opened again: still stored with all of it, the bin empty, my plate as it was");
  const photo = await p.evaluate(() => new Promise((res) => { const q = indexedDB.open("chefmealan-photos"); q.onerror = () => res([]); q.onsuccess = () => { const k = q.result.transaction("photos", "readonly").objectStore("photos").getAllKeys(); k.onsuccess = () => res(k.result.map(String)); }; }));
  ok(photo.includes("fb:e1"), "B186 AC6: its photo is still kept: " + JSON.stringify(photo));
  await h.tab(p, "Today"); let t = await h.main(p);
  ok(!/Rice & Chicken/.test(t), "B186 AC3: it counts nowhere on Today"); await h.tab(p, "Plan"); t = await h.main(p);
  ok(!/Rice & Chicken/.test(t), "B186 AC3: and it is not in the Plan"); await h.tab(p, "Plate");
  // AC4: my plate into the slot that is open now, moved, and back
  await pen(p); await tap(p, "Lunch"); c = await cards(p); s = await h.st(p);
  ok(/^✓ Lunch, 13:45 .*Skyr.* ✓ Eaten 13:45 · \d+ kcal · \d+ g protein$/.test(c[1]) && s.feedback.filter((q) => q.status === "eaten").length === 1, "B186 AC4: my plate stands there, eaten: " + c[1]);
  const mine = await p.evaluate(() => { const e = document.querySelector(".slot-mine"), o = document.querySelector(".slot-open"); return { tint: getComputedStyle(e).backgroundColor, plain: getComputedStyle(o).backgroundColor, x: e.querySelectorAll(".slot-x").length }; });
  ok(mine.tint !== mine.plain && mine.x === 1, "B186 AC4: blue, with a cross: " + JSON.stringify(mine));
  if (process.env.SHOT) await p.screenshot({ path: path.join(process.env.SHOT, "b.png") });
  await tap(p, "Dinner"); c = await cards(p); s = await h.st(p);
  ok(c[1] === "Lunch, 13:45 Not eaten" && /^✓ Dinner, 20:00 .*Skyr.* Planned · \d+ kcal · \d+ g protein$/.test(c[2]) && s.feedback.filter((q) => q.status === "eaten").length === 0 && !!day(await h.plan(p)).dinner, "B186 AC4: a tap on another open slot moves it, planned there: " + JSON.stringify(c));
  await tap(p, "Lunch"); await done(p); p = await reopen(p); s = await h.st(p);
  ok(ids(s).length === 2 && ids(s).includes("e1:not-used:-") && s.feedback.some((q) => q.status === "eaten" && q.slot?.slotId === "lunch" && /Skyr/.test(q.meal.title)) && !day(await h.plan(p)).dinner, "B186 AC6: the new meal is in, closed and opened: both are stored, only mine in Lunch: " + JSON.stringify(ids(s)));
  // my own cross, and a tap on my card, as in 0.4.17
  await pen(p); await p.locator(".slot-mine .slot-x").click(); await p.waitForTimeout(800); s = await h.st(p);
  ok(ids(s).join() === "e1:not-used:-" && s.items.length === 3 && (await cards(p))[1] === "Lunch, 13:45 Not eaten", "my own plate's cross takes it out again, as in 0.4.17");
  await tap(p, "Lunch"); await p.locator(".slot-mine .slot-pick").click(); await p.waitForTimeout(800);
  ok((await p.locator(".slot-mine").count()) === 0 && (await h.st(p)).feedback.length === 1, "a tap on my own card takes it out too");
  await tap(p, "Snack"); c = await cards(p);
  ok(/^✓ Snack .*Skyr.* ✓ Eaten 18:\d\d/.test(c[3]), "Snack can be tapped: " + c[3]);
  await p.close();

  // ---- row 3: Dinner holds a planned meal made from a recipe, Lunch holds two meals from before, and a photo of the recipe
  const both = (sd) => { lunch(sd); sd.feedback[0].id = "e1"; sd.feedback.push(ate(sd, "e2", "Apple & Almonds", [["Apple", 150], ["Almonds", 20]], "lunch", "Lunch", "14:10")); sd.meals = [{ id: "r1", title: "Salmon & Rice", items: items(sd, "y", [["Salmon", 150], ["Rice", 200]]), portion: 350, savedAt: "2026-11-10T12:00:00.000Z", photos: [PNG] }]; };
  const pl = { [DAY]: { dinner: null } };
  p = await h.open({ seed: (sd) => { both(sd); pl[DAY].dinner = { title: "Salmon & Rice", kcal: 500, protein: 35, source: "mine", mealId: "r1", items: items(sd, "y", [["Salmon", 150], ["Rice", 200]]), portion: 350 }; }, planned: pl }); await pen(p); c = await cards(p);
  ok(c.length === 5 && /^Lunch, 13:45 Rice & Chicken breast/.test(c[1]) && /^Lunch, 13:45 Apple & Almonds ✓ Eaten 14:10/.test(c[2]) && c[3] === "Dinner, 20:00 Salmon & Rice Planned · 500 kcal · 35 g protein", "B186 AC1: two meals in one slot are two cards, and a planned meal says Planned with its numbers: " + JSON.stringify(c));
  if (process.env.SHOT) await p.screenshot({ path: path.join(process.env.SHOT, "c.png") });
  await x(p, "Apple & Almonds"); c = await cards(p); s = await h.st(p);
  ok(c.length === 4 && /Rice & Chicken/.test(c[1]) && ids(s).join() === "e1:eaten:lunch,e2:not-used:-", "B186 AC1: each has its own cross: the other meal stays in Lunch");
  await x(p, "Salmon & Rice"); c = await cards(p); s = await h.st(p); f = s.feedback.find((q) => /Salmon/.test(q.meal.title));
  ok(c[2] === "Dinner, 20:00 Nothing planned" && !day(await h.plan(p)).dinner && !!f && f.status === "not-used" && !f.slot && f.recipeId === "r1" && f.meal.items.length === 2 && await bin(p) === 0, "B186 AC3, AC6: the cross on a planned meal: the slot is open, the plan is without it, and the meal is stored with its foods: " + JSON.stringify(c[2]));
  await done(p); p = await reopen(p); s = await h.st(p); f = s.feedback.find((q) => /Salmon/.test(q.meal.title));
  ok(!!f && f.status === "not-used" && f.meal.items.map((i) => Math.round(i.grams)).join() === "150,200" && !day(await h.plan(p)).dinner && s.meals.some((m) => m.id === "r1") && await bin(p) === 0, "B186 AC6: closed and opened again: the planned meal is still stored with its foods, its recipe too");
  await pen(p); await tap(p, "Dinner"); await done(p); p = await reopen(p); s = await h.st(p);
  ok(/Skyr/.test(day(await h.plan(p)).dinner?.title ?? "") && s.feedback.length === 3, "B186 AC4: my plate is planned in the open slot, closed and opened again: " + JSON.stringify(ids(s)));
  await p.close();

  // ---- a planned meal of two dishes, and my plate next to a meal from before (stored by 0.4.17)
  const two = { [DAY]: {} };
  p = await h.open({ seed: (sd) => { const a = items(sd, "a", [["Salmon", 150]]), b = items(sd, "b", [["Banana", 120]]); two[DAY].dinner = { title: "Salmon + Banana", kcal: 420, protein: 34, source: "plate", items: [...a, ...b], portion: 270, dishes: [{ title: "Salmon", kcal: 312, protein: 33, source: "plate", n: 1 }, { title: "Banana", kcal: 108, protein: 1, source: "plate", n: 1 }] }; two[DAY].lunch = { title: "Oats", kcal: 222, protein: 8, source: "plate", items: items(sd, "o", [["Oats", 60]]), portion: 60 }; }, planned: two }); await pen(p); c = await cards(p);
  ok(c.length === 5 && /^Lunch, 13:45 Oats ✓ As planned · 225/.test(c[1]) && /^Dinner, 20:00 Salmon Planned · 312/.test(c[2]) && /^Dinner, 20:00 Banana Planned · 108/.test(c[3]), "B186 AC1: two planned dishes are two cards; changed by B187: a planned meal whose time has passed says As planned: " + JSON.stringify(c));
  await x(p, "Salmon"); s = await h.st(p);
  ok(day(await h.plan(p)).dinner?.title === "Banana" && day(await h.plan(p)).dinner.items.length === 1 && s.feedback.length === 2 && s.feedback.find((f) => f.meal.title === "Salmon").status === "not-used" && s.feedback.find((f) => f.meal.title === "Salmon").meal.items[0].grams === 150, "B186 AC3: the cross on one dish leaves the other in the plan, and the one taken out is stored");
  await x(p, "Banana"); await done(p); p = await reopen(p);
  ok(!day(await h.plan(p)).dinner && (await h.st(p)).feedback.length === 3, "B186 AC6: both out, closed and opened: both stored"); await p.close();

  // ---- what counts by the plan (the clock leaves the meal in the plan): one cross, and the slot is open
  const by = { [DAY]: {} };
  p = await h.open({ seed: (sd) => { by[DAY].lunch = { title: "Oats", kcal: 222, protein: 8, source: "plate", items: items(sd, "o", [["Oats", 60]]), portion: 60 }; }, planned: by });
  await h.tab(p, "Today"); await p.waitForTimeout(900); await h.tab(p, "Plate"); await pen(p); c = await cards(p);
  ok(/^Lunch, 13:45 Oats ✓ As planned/.test(c[1]) && c.length === 4, "a planned meal that counts shows once: " + c[1]);
  await x(p, "Oats"); c = await cards(p); s = await h.st(p);
  ok(c[1] === "Lunch, 13:45 Not eaten" && !day(await h.plan(p)).lunch && s.feedback.length === 1 && s.feedback[0].status === "not-used", "B186 AC3: one cross and the slot is open, the meal stored once: " + JSON.stringify([c[1], ids(s)]));
  await done(p); p = await reopen(p); ok((await h.st(p)).feedback.length === 1 && !day(await h.plan(p)).lunch, "closed and opened: the same"); await p.close();

  // ---- an empty plate: a slot can be chosen before the first food
  p = await h.open({ foods: [] }); await pen(p); await tap(p, "Dinner"); c = await cards(p);
  ok(/^✓ Dinner, 20:00 Nothing planned$/.test(c[2]) && await p.locator(".slot-mine .slot-x").count() === 1 && Object.keys(day(await h.plan(p))).length === 0, "an empty plate: the slot is chosen, nothing is planned yet: " + c[2]);
  await p.close();

  // ---- three languages at 360 px, with a long name in every card: nothing is cut, and each says its own words
  const long = "Grilled chicken breast with wholegrain rice, roasted vegetables and a yogurt dressing";
  for (const [lang, words] of [["en", [/Not eaten/, /✓ Eaten/, /Planned · /, /Now/]], ["sr-Latn", null], ["de", null]]) {
    const pw = { [DAY]: {} };
    p = await h.open({ seed: (sd) => { sd.feedback = [ate(sd, "e1", long, RICE, "lunch", "Lunch", "13:45")]; pw[DAY].dinner = { title: long, kcal: 1500, protein: 135, source: "plate", items: items(sd, "y", [["Salmon", 150]]), portion: 150 }; }, planned: pw });
    await p.setViewportSize({ width: 360, height: 740 }); await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.reload(); await p.waitForTimeout(1500); await pen(p); await p.locator(".meal-sheet .slot-open").first().click(); await p.waitForTimeout(800);
    c = await cards(p); const bad = await p.evaluate(() => { const bad = []; for (const e of document.querySelectorAll(".slot-card, .slot-card *")) { if (e.closest("svg")) continue; const r = e.getBoundingClientRect(); if (!r.width) continue; if (r.right > innerWidth + 0.5 || (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline")) bad.push((e.className || e.tagName) + ":" + (e.textContent || "").slice(0, 30)); } return document.documentElement.scrollWidth <= innerWidth ? bad : [...bad, "page"]; });
    const texts = await p.evaluate(() => [...document.querySelectorAll(".slot-open .slot-word, .slot-state")].map((e) => e.textContent));
    ok(!bad.length && c.length === 4 && (words ? words.slice(1).every((re) => re.test(c.join(" "))) : !/Eaten|Planned|Now\b|undefined/.test(texts.join(" "))), `${lang} at 360 px: the cards fit, in its words: ${JSON.stringify(texts)} ${JSON.stringify(bad)}`);
    if (process.env.SHOT) await p.screenshot({ path: path.join(process.env.SHOT, lang + ".png") });
    await p.close();
  }
} catch (e) { ok(false, "the walk went through: " + e.message); } await h.end(); })();
