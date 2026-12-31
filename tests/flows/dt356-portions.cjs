// DT356 (0.4.38, board Stories358; Coach Milan, Go 30 December 2026, 23:16; product model 3.16): a plate for more than one portion.
// Food for 6 portions on the Plate: I say 6 at the top of the PD block, the card shows 1 and All 6, one portion counts in Today and
// the Plan, the red lines judge one portion. AC1 to AC6, AC10; the app is closed and opened after the writes.
const D0 = require("./dt356.cjs"), PO = require("./portions.cjs"), PORT = "3807";
(async () => { const x = await D0(PORT), { h, ok, wait, open, meal, again, text, g, lunch, reds, monOf, one, sum, aggr, cut, G, NAME, D, M } = x; let p, s, c, m, f, mon = "";
  try {
    // AC1, AC6: at 1
    p = await open(); await meal(p); mon = await monOf(p); ok(/"title":"Lentil soup","kcal":391/.test(mon), "Monday has Lentil soup, 391 kcal");
    ok(await PO.says(p) === "1 portion" && await p.locator(".portions-less").isDisabled() && await p.locator(".portions").count() === 1, "AC1: the selector says 1 portion, − is off");
    const b1 = await p.locator(".portions").boundingBox(), c1 = await p.locator(".pd-card").boundingBox(), bt = await p.locator(".portions-more").boundingBox(); ok(b1.y + b1.height <= c1.y + 1 && b1.x > 180 && bt.width === 44 && bt.height === 44, "AC1: at the top right of the PD block, 44 px");
    ok(await PO.card(p) === null && /Energy 2,510 kcal/.test(await text(p)) && (await reds(p)).length >= 3, "at 1 the card and the red lines are as they were");
    ok(/Your plate is already about 3 lunch portions/.test(await p.locator(".gate-big").innerText()) && await p.locator(".gate-big button").count() === 0 && !/Make it 3|Shrink it/.test(await text(p)), "AC6: his sentence, without the three buttons");
    ok((await lunch(p)).kcal === 2510 && !(await h.st(p)).plateFor, "at 1 the lunch is the plate, and nothing new is stored");
    // AC1 to AC5: 6
    await PO.set(p, 6); s = await h.st(p); c = await PO.card(p);
    ok(await PO.says(p) === "6 portions" && g(s) === G, "AC1: 6 portions, and no food changed its grams: " + g(s));
    ok(c.head === "All 6" && c.one.join() === "418,198,26" && c.all.join() === "2,510,1,186,155" && /6\.2/.test(await p.locator(".pd-num").innerText()), "AC2: 1 and All 6, the same PD: " + JSON.stringify(c));
    ok((await reds(p)).length === 0, "AC5: no food is red for one of 6"); ok(await p.locator(".gate-big").count() === 0 && !/not a lunch yet/.test(await text(p)), "no other number of portions is named");
    ok(one(await lunch(p)) && (await monOf(p)) === mon, "AC3: today's lunch is one portion, 418 kcal; Monday's lunch is the same to the last number");
    await again(p); s = await h.st(p); ok(await PO.says(p) === "6 portions" && g(s) === G && one(await lunch(p)) && (await monOf(p)) === mon && (await lunch(p)).title === NAME, "AC10: closed and opened: 6, the foods and the plan are the same");
    await again(p, "/home"); ok(/418/.test(await text(p)) && !/2,510/.test(await text(p)), "AC3: Today counts one portion");
    await again(p, "/plan"); ok(/418/.test(await text(p)) && !/2,510/.test(await text(p)), "AC3: the Plan counts one portion");
    // AC4: an amount, then a food
    await again(p); await p.locator(".grams input").nth(1).fill("360"); await p.locator(".grams input").nth(1).press("Enter"); await wait(p, 800);
    ok(await PO.says(p) === "6 portions" && (await PO.card(p)).one[0] === "580" && (await lunch(p)).kcal === 580, "AC4: 360 g of casein: still 6, the card and the lunch follow");
    ok((await reds(p)).join() === "360 g for 6 is 60 g each. A portion of casein protein is 20 to 40 g.", "AC5: too much for each one says so with both amounts: " + (await reds(p)).join(" | "));
    await p.locator(".grams input").nth(1).fill("90"); await p.locator(".grams input").nth(1).press("Enter"); await wait(p, 500);
    await h.addFood(p, "Carrots"); await h.closeMore(p); s = await h.st(p); ok(s.items.length === 5 && await PO.says(p) === "6 portions" && Math.round(aggr(s) / 6) === (await lunch(p)).kcal, "AC4: a food added: still 6, one portion follows"); await again(p); ok(await PO.says(p) === "6 portions" && (await h.st(p)).items.length === 5, "AC10: closed and opened, the same");
    // back to 1 and up again
    await PO.set(p, 1); ok(await PO.card(p) === null && Math.abs((await lunch(p)).kcal - aggr(await h.st(p))) <= 1 && !(await lunch(p)).for, "− to 1: the whole plate is my lunch again"); await PO.set(p, 6); ok((await lunch(p)).for === 6, "and 6 again");
    // Fit to my target keeps 6
    { const q = await open(); await meal(q); await PO.set(q, 6); const before = await h.st(q); await q.getByRole("button", { name: /Fit to my target/ }).click(); await wait(q, 1800); const x = await h.st(q); ok(await PO.says(q) === "6 portions" && x.items.length >= 4 && x.items.reduce((n, i) => n + i.grams, 0) > 600, "Fit to my target: still food for 6: " + g(before) + " to " + g(x)); await q.context().close(); }

  } catch (e) { ok(false, "walkthrough error: " + e.stack); }
  console.log(h.fails.length ? `${h.fails.length} FAILED` : "all ok"); await h.end(); })();
