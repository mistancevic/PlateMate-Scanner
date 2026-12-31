// DT356 (0.4.38, board Stories358; Coach Milan, Go 30 December 2026, 23:16; product model 3.16): a plate for more than one portion.
// The plate I leave keeps its foods and its 6: in Recipes, in its slot, and as a meal I ate (AC3, AC9, AC10).
const D0 = require("./dt356.cjs"), PO = require("./portions.cjs"), PORT = "3808";
(async () => { const x = await D0(PORT), { h, ok, wait, open, meal, again, text, g, lunch, reds, monOf, one, sum, aggr, cut, G, NAME, D, M } = x; let p, s, c, m, f, mon = "";
  try {
    // AC9: a new plate; the one I leave is in Recipes with its foods and its 6, also from no slot
    p = await open(); await PO.set(p, 6); await p.locator(".plate-new").click(); await wait(p, 900); s = await h.st(p);
    m = s.meals.find((x) => x.title === NAME); ok(s.items.length === 0 && m && m.makes.n === 6 && g(m) === G && s.meals.length === 2, "AC9: the plate I left is in Recipes with its foods and 6");
    await h.addFood(p, "Carrots"); await h.closeMore(p); ok(await PO.says(p) === "1 portion", "AC9: the new plate starts at 1"); await again(p, "/my-recipes");
    const tile = p.locator(".recipe-tile").filter({ hasText: NAME }); ok(await tile.count() === 1 && /418 kcal/.test(await tile.innerText()), "AC9: one tile, one portion 418 kcal"); await tile.click(); await wait(p, 1400); s = await h.st(p);
    ok(/\/plate/.test(p.url()) && await PO.says(p) === "6 portions" && g(s) === G, "AC9: a tap opens it on the Plate with its foods and 6"); await again(p); ok(await PO.says(p) === "6 portions" && g(await h.st(p)) === G, "AC10: closed and opened, the same");
    await PO.set(p, 4); await p.locator(".plate-new").click(); await wait(p, 900); s = await h.st(p); ok(s.meals.filter((x) => x.title === NAME).length === 1 && s.meals.find((x) => x.title === NAME).makes.n === 4, "set to 4 and left: the same meal, now 4");
    await p.context().close();
    // from a slot: left, and opened again from the Plan
    p = await open(); await meal(p); await PO.set(p, 6); await p.locator(".plate-new").click(); await wait(p, 900); s = await h.st(p); ok(s.items.length === 0 && one(await lunch(p)) && s.meals.length === 1, "AC9: a planned plate I leave stays my lunch, one portion, no copy"); await again(p, "/plan");
    await p.locator(".plan-slot-wrap").filter({ hasText: NAME }).first().getByText(NAME).first().click(); await wait(p, 1500); if (!/\/plate/.test(p.url())) { const go = p.getByRole("button", { name: /Plate|Open/ }).first(); if (await go.count()) await go.click(); await wait(p, 1200); } s = await h.st(p);
    ok(/\/plate/.test(p.url()) && await PO.says(p) === "6 portions" && g(s) === G && one(await lunch(p)), "opened from the Plan it is all the food and 6 again: " + p.url() + " " + g(s)); await p.context().close();

    // AC3: I ate it: a lunch whose time has passed
    p = await open({ time: "T15:00:00+01:00" }); await meal(p); mon = await monOf(p); await PO.set(p, 6); s = await h.st(p); f = s.feedback.find((x) => x.meal.title === NAME); 
    ok(f && f.status === "eaten" && sum(f) === 418 && g(s) === G && (await monOf(p)) === mon, "AC3: eaten: one portion, 418 kcal; the Plate keeps the food for 6"); await again(p); s = await h.st(p); f = s.feedback.find((x) => x.meal.title === NAME); ok(sum(f) === 418 && await PO.says(p) === "6 portions" && g(s) === G, "AC10: closed and opened, the same");
    await p.locator(".plate-new").click(); await wait(p, 900); await again(p, "/my-recipes"); await p.locator(".recipe-tile").filter({ hasText: NAME }).click(); await wait(p, 1500); s = await h.st(p);
    ok(await PO.says(p) === "6 portions" && g(s) === G && s.feedback.filter((x) => x.meal.title === NAME).length === 1 && sum(s.feedback.find((x) => x.meal.title === NAME)) === 418, "the meal I ate, opened from Recipes: all the food and 6; what I ate stays 418 kcal"); await p.context().close();

  } catch (e) { ok(false, "walkthrough error: " + e.stack); }
  console.log(h.fails.length ? `${h.fails.length} FAILED` : "all ok"); await h.end(); })();
