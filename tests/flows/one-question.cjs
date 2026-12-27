// Story DT313 (0.3.159, board Stories250): whatever arrived on a plate that has foods got one question on a screen of its own.
// Rewritten by story DT379 (0.4.14, board Stories332; Coach Milan, Go 15 December 2026, 16:46; AC10, AC10b, AC12, AC16): no
// question. A recipe from Recipes, a meal from the Plan and the idea from the chat start a plate of their own at once; my plate
// is in My recipes as a Draft, and Put them together brings it back with the new thing next to it. Also a meal to fill in from
// the Plan (Add what you ate), which emptied my plate with no word until 0.4.13. One food joins, also a plate from earlier.
// Changed by B187 (0.4.19, board Stories342): on a day gone by the way to the Plate is Pick a meal, as on every day.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Put it on the Plate left the page of a recipe opened from Recipes; the recipe goes on the Plate from a slot of Today (on-plate.cjs).
const start = require("./plate157.cjs");
const PORT = "3568";
const F = (sd, n) => sd.foods.find((f) => f.name.startsWith(n));
const bowlItems = (sd) => [{ id: "r1a", food: F(sd, "Rice"), grams: 200, locked: false }, { id: "r1b", food: F(sd, "Chicken"), grams: 190, locked: false }];
const seedRec = (sd) => { sd.meals = [{ id: "r1", title: "Chicken and rice bowl", items: bowlItems(sd), portion: 390, savedAt: "2026-11-10T10:00:00Z", steps: ["Cook both."] }]; }; // DT401: a recipe has steps
const names = (s) => s.items.map((i) => i.food.name.split(",")[0]).join(", ");
(async () => { const h = await start(PORT); const { ok } = h; try {
  const toRecipe = async (p) => { await h.tab(p, "Recipes"); await p.locator(".recipe-tile").filter({ hasText: "Chicken and rice bowl" }).first().click(); await p.waitForTimeout(800); };
  // Changed by DT386 (0.4.21, board Stories346; model 3.11): the recipe stays in its slot, so it is on the Plate as that dinner; my foods
  // put together with it join that dinner, and tapped again the same plate opens
  const change = async (p) => { await require("./on-plate.cjs")(p, { keep: true }); };
  const say = async (p) => ((await p.locator(".plate-note").first().innerText().catch(() => "")) || "").replace(/\s+/g, " ").replace(/^CHEF MEALAN\s*/i, "").trim();
  const NAME = "Skyr, Oats & Banana" /* changed by DT401: the name Recipes shows */, kept = (s) => s.meals.filter((m) => m.draft && m.title === NAME && m.items.length === 3);
  const calm = async (p) => await p.locator(".plate-ask, .chef-ask, .ask-back, .old-plate").count() === 0 && !/Your plate is not empty|Start a new plate/.test(await h.main(p));
  const together = async (p) => { await p.getByRole("button", { name: "Put them together" }).click(); await p.waitForTimeout(1000); };
  // ---- a recipe from Recipes
  let p = await h.open({ seed: seedRec });
  await toRecipe(p); await change(p);
  let s = await h.st(p);
  ok(await calm(p) && names(s) === "Rice, Chicken breast" && kept(s).length === 1, "AC10, AC12: a recipe: its own plate at once, no screen; my plate is a Draft in My recipes");
  ok(/^You put another meal on the Plate\. The one that was there before is in Recipes\. Put them together$/.test(await say(p)) /* changed by DT401 AC4: one short line */, "AC10: the message: " + await say(p));
  await together(p); s = await h.st(p);
  ok(s.items.length === 5 && !s.oldPlate && !kept(s).length && (await h.plan(p))["2026-11-15"].dinner.items.length === 5 && s.meals.length === 1 && s.meals[0].items.length === 2, "AC10b: Put them together: my foods join that dinner, the Draft copy is gone, the recipe stays");
  await h.tab(p, "Today"); await p.locator(".today-row").filter({ hasText: "Chicken and rice bowl" }).locator(".today-row-text").click(); await p.waitForTimeout(1200); s = await h.st(p);
  ok(await calm(p) && s.items.length === 5 && s.meals.length === 1 && !(await say(p)), "DT386: the dinner tapped again: the same plate of five foods, nothing saved, nothing said");
  await p.context().close();
  // the same recipe onto a plate that is it, as it stands: nothing new starts, nothing is saved
  p = await h.open({ foods: [], seed: seedRec }); await toRecipe(p); await change(p); await toRecipe(p); await change(p); s = await h.st(p);
  ok(names(s) === "Rice, Chicken breast" && s.meals.length === 1 && await p.locator(".plate-note").count() === 0, "the same recipe onto its own plate: no second plate, no copy, no message");
  // and another recipe onto it: that plate is my recipe as it stands, so no copy is made of it
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); const f = (n) => s.foods.find((x) => x.name.startsWith(n)); s.meals.push({ id: "r2", title: "Oat banana", items: [{ id: "q1", food: f("Oats"), grams: 60, locked: false }, { id: "q2", food: f("Banana"), grams: 120, locked: false }], portion: 180, savedAt: "2026-11-09T10:00:00Z", steps: ["Mix."] }); localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
    const pl = JSON.parse(localStorage.getItem("chefmealan-planned")); pl["2026-11-15"].lunch = undefined; pl["2026-11-16"] = { lunch: { title: "Oat banana", kcal: 1, protein: 1, source: "mine", mealId: "r2", items: s.meals[s.meals.length - 1].items, portion: 180 } }; localStorage.setItem("chefmealan-planned", JSON.stringify(pl)); });
  await p.goto(h.U + "/plan"); await p.waitForTimeout(1500); await p.locator(".day-strip button").filter({ hasText: "16" }).first().click(); await p.waitForTimeout(500); await p.locator(".plan-slot-set").filter({ hasText: "Oat banana" }).click(); await p.waitForTimeout(900); await p.locator(".rq-slot-change").click(); await p.waitForTimeout(1200); s = await h.st(p);
  ok(names(s) === "Oats, Banana" && s.meals.length === 2 && !/as a Draft/.test(await say(p)), "no second copy: from one meal of my day to another nothing is saved: " + await say(p));
  await p.context().close();
  // ---- a meal from the Plan
  const sd0 = JSON.parse(require("node:fs").readFileSync(require("node:path").join(__dirname, "seed.json"), "utf8"));
  const planned = { "2026-11-15": { dinner: { title: "Chicken and rice bowl", kcal: 574, protein: 64, source: "plate", items: bowlItems(sd0), portion: 390 } } };
  p = await h.open({ planned });
  await h.tab(p, "Plan"); await p.getByText("Chicken and rice bowl").first().click(); await p.waitForTimeout(700);
  await p.waitForTimeout(700); s = await h.st(p); // DT386: no sheet in between
  ok(await calm(p) && names(s) === "Rice, Chicken breast" && kept(s).length === 1 && /^You put another meal on the Plate\. The one that was there before is in Recipes\./.test(await say(p)) && /Dinner/.test(await h.line(p)), "AC10: a meal from the Plan: on the plate as today's dinner at once, my plate kept: " + await h.line(p));
  await together(p); s = await h.st(p);
  ok(s.items.length === 5 && !kept(s).length && (await h.plan(p))["2026-11-15"]?.dinner, "AC10b: put together: five foods on one plate; the dinner is still in the Plan");
  await p.context().close();
  // ---- a meal to fill in: Add what you ate on a day gone by
  p = await h.open({ planned: {} });
  await h.tab(p, "Plan"); await p.locator("main button").filter({ hasText: /Sat\s*14|^14/ }).first().click().catch(() => {}); await p.waitForTimeout(700);
  const add = p.locator(".plan-past .plan-slot").filter({ hasText: "Pick a meal" }); if (await add.count()) { await add.first().click(); await p.waitForTimeout(600); await p.locator(".pick-sheet .pick-plate").click(); await p.waitForTimeout(1200); s = await h.st(p);
    ok(s.items.length === 0 && kept(s).length === 1 && /^You started a new plate\. The meal that was on the Plate is in Recipes\./.test(await say(p)) && await p.locator(".plate-note-go").count() === 0, "nothing lost: Pick a meal on a day gone by, then a new meal on the Plate, with foods on the Plate: the meal opens empty, my plate is a Draft, and the message says so: " + await say(p)); }
  else ok(false, "Pick a meal is on a day gone by: " + (await h.main(p)).slice(0, 300));
  await p.context().close();
  // ---- Chef Mealan's idea from the chat
  p = await h.open({});
  await p.route("**/api/out", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ reply: "A rice bowl with chicken fits your day.", recognised: [{ name: "Rice, cooked", calories: 130, protein: 2.7, fats: 0.3, carbs: 28, fiber: 0.4 }, { name: "Chicken breast, grilled", calories: 165, protein: 31, fats: 3.6, carbs: 0, fiber: 0 }], picks: [{ name: "Rice, cooked", grams: 150 }, { name: "Chicken breast, grilled", grams: 180 }], skip: [], named: [] }) }));
  await h.tab(p, "Today"); await require("./chef.cjs").ask(p, "a dinner with rice and chicken", 3500); /* changed by DT370: the Chef's Ask, from Today */
  await p.getByRole("button", { name: "Work on it with Chef Mealan" }).last().click(); await p.waitForTimeout(1200); s = await h.st(p);
  ok(await calm(p) && await p.locator(".talk-overlay").count() === 0 && s.items.length === 2 && kept(s).length === 1 && /^You put another meal on the Plate\. The one that was there before is in Recipes\./.test(await say(p)), "AC10: the idea from the chat: its own plate at once, my plate kept: " + (await say(p)).slice(0, 120));
  await together(p); s = await h.st(p);
  ok(s.items.length === 5 && !kept(s).length, "AC10b: the idea next to my foods");
  await p.context().close();
  // ---- one food onto a plate from an earlier meal, and onto a plate of now: it joins
  const oldSeed = (sd) => { sd.items = [{ id: "o1", food: F(sd, "Skyr"), grams: 250, locked: false }, { id: "o2", food: F(sd, "Oats"), grams: 80, locked: false }]; sd.plateAt = "2026-11-14T19:10:00+01:00"; };
  const addBanana = async (p) => { await require("./foods.cjs")(p); await p.evaluate(() => { const bs = [...document.querySelectorAll("button")].filter((b) => /^Add to meal$/.test(b.textContent.trim())); let best = null, len = 1e9; for (const b of bs) { let e = b.parentElement; for (let i = 0; i < 5 && e; i++, e = e.parentElement) if (/Banana/.test(e.textContent)) { if (e.textContent.length < len) { len = e.textContent.length; best = b; } break; } } best && best.click(); }); await p.waitForTimeout(1200); };
  p = await h.open({ foods: [], seed: oldSeed });
  await addBanana(p); s = await h.st(p);
  ok(await calm(p) && names(s) === "Skyr, Oats, Banana" && !s.meals.length && await p.locator(".plate-since").count() === 0, "AC16: a banana from Foods onto Saturday's plate joins it, nothing asked, nothing saved; the line is gone");
  await p.context().close();
  p = await h.open({ foods: [], seed: seedRec });
  await toRecipe(p); await change(p);
  ok(await calm(p) && names(await h.st(p)) === "Rice, Chicken breast" && !(await h.st(p)).oldPlate && await p.locator(".plate-note").count() === 0, "AC9: an empty plate: the recipe lands, nothing is said");
  await p.context().close();
  p = await h.open({});
  await addBanana(p);
  ok(await calm(p) && (await h.st(p)).items.length === 4, "must not change: one food onto a plate of now joins with no question");
} catch (e) { ok(false, "walkthrough error: " + (e && e.message)); } finally { await h.end(); } })();
