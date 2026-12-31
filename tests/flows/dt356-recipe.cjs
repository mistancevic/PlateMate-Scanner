// DT356 (0.4.38, board Stories358; Coach Milan, Go 30 December 2026, 23:16; product model 3.16): a plate for more than one portion.
// A recipe takes my number and gives my plate back, Chef Mealan's count with none, my recipe's page with 1 and All 7, a recipe on the
// Plate, a cook of the food for 6 (AC2, AC7, AC8, AC10).
const D0 = require("./dt356.cjs"), PO = require("./portions.cjs"), PORT = "3809";
(async () => { const x = await D0(PORT), { h, ok, wait, open, meal, again, text, g, lunch, reds, monOf, one, sum, aggr, cut, G, NAME, D, M } = x; let p, s, c, m, f, mon = "";
  try {
    // AC7: a recipe takes my number; deleted there, my plate is back
    p = await open(); await PO.set(p, 6); await p.locator(".recipe-row-go").click(); await wait(p, 1500); s = await h.st(p); m = s.meals.find((x) => x.title === NAME);
    ok(await PO.says(p) === "6 servings, Your count" && m.makes.n === 6 && g(m) === G && (await PO.card(p)).one.join() === "418,198,26", "AC7, AC2: Recipe builder: 6 servings, Your count, all the foods, 1 and All 6");
    ok(await p.locator(".rb-makes, .rb-makes-pen").count() === 0 && await p.locator(".portions").count() === 1 && (await reds(p)).length === 0, "AC1, AC5: no second place to set it, no food is red");
    await p.locator(".letters-row").click(); await wait(p, 400); ok(await p.locator(".rb-goal").count() === 1 && /^For your goal:/.test(await p.locator(".rb-goal").innerText()), "For your goal stands at the end of the numbers");
    await again(p, "/recipe-builder"); ok(await PO.says(p) === "6 servings, Your count", "AC10: Recipe builder closed and opened: 6");
    await PO.set(p, 7); await p.locator(".rb-done").click(); await wait(p, 1400); c = await PO.card(p); ok(c && c.head === "All 7" && c.all[0] === "2,510" && await p.locator(".portions").count() === 0, "AC2: my recipe's page shows 1 and All 7, with no selector: " + JSON.stringify(c)); await again(p, p.url().replace(h.U, "")); ok((await PO.card(p)).head === "All 7", "AC10: the page again, the same");
    await require("./chef.cjs").toPlate(p, 900); ok(await PO.says(p) === "6 portions" && g(await h.st(p)) === G, "my plate waited with its 6");
    await p.context().close(); p = await open(); await PO.set(p, 6); await p.locator(".recipe-row-go").click(); await wait(p, 1500); await p.locator(".rb-delete").click(); await wait(p, 500); await p.locator(".rb-del-it").click(); await wait(p, 1200);
    { const yes = p.locator(".del-go, .rd-delete, button.pill-danger").first(); if (await yes.count()) { await yes.click(); await wait(p, 1000); } } await require("./chef.cjs").toPlate(p, 900); s = await h.st(p);
    ok(await PO.says(p) === "6 portions" && g(s) === G && !s.meals.some((x) => x.title === NAME), "AC7: that recipe deleted: my plate has all its foods and 6"); await again(p); ok(await PO.says(p) === "6 portions" && g(await h.st(p)) === G, "AC10: closed and opened, the same"); await p.context().close();
    // AC8: at 1 the recipe starts at Chef Mealan's count
    p = await open(); await p.locator(".recipe-row-go").click(); await wait(p, 1500); ok(await PO.says(p) === "3 servings, Chef Mealan's count, from the foods" && (await h.st(p)).meals.find((x) => x.title === NAME).makes.by === "chef", "AC8: with no count of mine: 3 servings, Chef Mealan's count"); await p.locator(".portions-more").click(); await wait(p, 700); ok(await PO.says(p) === "4 servings, Your count", "AC8: + makes it mine"); await p.context().close();

    // must not change: a recipe of mine on the Plate has its own 1 of 6
    p = await open({ x: [["car", 100]] }); await again(p, "/my-recipes/m-le"); { const b = p.getByRole("button", { name: /Put (it )?on (the|my) (P|p)late|On my plate/ }).first(); if (await b.count()) { await b.click(); await wait(p, 1500); s = await h.st(p); ok(!s.items.some((i) => i.dish) || await p.locator(".portions").count() === 0, "a recipe on the Plate has no second selector"); } } await p.context().close();

    // a cook of my plate for 6: what I eat is one portion, and the food for 6 is there again
    const CE = require("./cook-eat.cjs"); p = await open({ time: "T12:30:00+01:00", x: [["len", 600], ["car", 600]] }); await meal(p); await PO.set(p, 6); ok((await lunch(p)).kcal === 391, "lentils for 6: my lunch is 391 kcal");
    await CE.start(p); await wait(p, 800); ok(/600 g/.test(await text(p)), "the cook shows the food for all 6"); await CE.toEnd(p); await CE.cooked(p); await wait(p, 1500); s = await h.st(p); const L1 = await lunch(p), K = s.feedback.find((y) => y.meal.title === NAME);
    ok(L1.kcal === 391 && L1.for === 6 && K && sum(K) === 391 && K.meal.for === 6, `cooked: my lunch and its record are one portion of 6 (${L1.kcal}, ${K && sum(K)})`); await again(p, "/home"); ok(/391/.test(await text(p)) && !/2,346/.test(await text(p)), "AC10: closed and opened: Today counts one portion"); await p.context().close();
  } catch (e) { ok(false, "walkthrough error: " + e.stack); }
  console.log(h.fails.length ? `${h.fails.length} FAILED` : "all ok"); await h.end(); })();
