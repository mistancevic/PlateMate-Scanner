// DT356 step 2 (0.4.39, board Stories358; Coach Milan, Go 30 December 2026, 23:16): one Nutrition table, the same on the Plate, in Recipe
// builder and on my recipe's page: 1, 6, 100 g, % day; the order of a label in the EU; one decimal; the letters before their names (AC12
// to AC14), in English at 390 px, Deutsch and Srpski at 360 px (AC11).
const D0 = require("./dt356.cjs"), PO = require("./portions.cjs"), N = require("./nutrition.cjs"), PORT = "3816";
(async () => { const x = await D0(PORT), { h, ok, wait, open, meal, again } = x; let p, a, b, c;
  try {
    // the foods with what a pack says: saturates, sugars, salt
    const packs = async (p, less) => { await p.evaluate((less) => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")), T = { sky: [0.1, 9.5, 0.1], cas: [1, 4, 0.5], cre: [7.5, 4.6, 0.8], ber: [5.9, 16, 0.9] }; if (less) delete T.ber;
      const f = (o) => { const t = T[o.id]; if (t) o.table = [["saturates", t[0]], ["sugars", t[1]], ["salt", t[2]]].map(([key, amount]) => ({ key, name: key, amount, unit: "g" })); }; s.items.forEach((i) => f(i.food)); s.foods.forEach(f); localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); }, less); await p.reload(); await wait(p, 1600); };
    const same = (q, r) => JSON.stringify(q.rows) === JSON.stringify(r.rows) && JSON.stringify(q.head.slice(1)) === JSON.stringify(r.head.slice(1));
    p = await open(); await packs(p); await meal(p); ok(await p.locator(".nut").count() === 0, "AC12: the table waits for a tap");
    await N.open(p); a = await N.read(p); ok(a.head.join("|") === "Portions|1|100 g|% day" && a.title === "Nutrition", "AC12: at 1 there is no column 6: " + a.head.join(" | "));
    await PO.set(p, 6); a = await N.read(p);
    ok(a.head.join("|") === "Portions|1|6|100 g|% day", "AC12: Portions, 1, 6, 100 g, % day: " + a.head.join(" | "));
    ok(a.order.join() === "weight,energy,fat,saturates,carbs,sugars,fibre,protein,salt", "AC13: the order of a label in the EU, the weight above it: " + a.order.join());
    ok(a.rows.weight.join("|") === "Weight, g|198|1,186|100|" && a.rows.energy.slice(0, 4).join("|") === "Energy, kcal|418|2,510|212" && a.rows.fat.slice(1, 4).join("|") === "13.8|83.1|7.0" && a.rows.carbs.slice(1, 4).join("|") === "44.7|268.2|22.6" && a.rows.fibre.slice(1, 4).join("|") === "2.0|11.9|1.0" && a.rows.protein.slice(1, 4).join("|") === "25.8|154.9|13.1", "AC12: energy and weight whole, fat to protein with one decimal: " + JSON.stringify(a.rows));
    ok(a.rows.salt[0] === "Salt, g" && /^\d\.\d$/.test(a.rows.salt[1]) && a.rows.saturates[4] === "" && /^\d+$/.test(a.rows.protein[4]), "AC13: saturates, sugars and salt, each with its unit; % day where my day has a number");
    ok(/^F ?Fat, g$/i.test(a.rows.fat[0]) && /^fi- ?Fibre, g$/.test(a.rows.fibre[0]) && /^P ?Protein, g$/.test(a.rows.protein[0]) && a.notes.at(-1) === "The letters look at every 100 kcal. Capital: as my day needs. With +: more. Small: less. With -: close to none.", "AC14: each letter before its name, one line says what they mean");
    ok(await p.locator(".nut button, .nut a, .nt").count() === 0 && !/Per 100 kcal|% plate|Against your planned day/.test(await h.main(p)), "AC14: nothing more opens inside it, the old table is gone"); ok((await N.lines(p)).length === 0, "AC12: the numbers line up at the decimal point, nothing is cut " + await N.lines(p));
    const t0 = JSON.stringify((await h.st(p)).items); await p.locator(".pd-card .letters-row").click(); await wait(p, 300); ok(await p.locator(".nut").count() === 0 && JSON.stringify((await h.st(p)).items) === t0, "AC12: a second tap closes it, and looking changed nothing");
    // Recipe builder, then my recipe's page
    await p.locator(".recipe-row-go").click(); await wait(p, 1500); await N.open(p); b = await N.read(p); ok(b.head[0] === "Servings" && same(a, b), "AC12: Recipe builder has the same table: " + b.head.join(" | "));
    ok(/^For your goal:/.test(await p.locator(".nut .rb-goal").innerText()) && (await N.lines(p)).length === 0, "For your goal stands at the end of it");
    await p.locator(".rb-done").click(); await wait(p, 1400); await N.open(p); c = await N.read(p); ok(c.head[0] === "Servings" && same(a, c) && await p.locator(".nut").count() === 1 && await p.locator(".nt-card, .nt").count() === 0, "AC12: my recipe's page has the same table, once");
    ok((await N.lines(p)).length === 0, "nothing is cut there " + await N.lines(p)); await again(p, p.url().replace(h.U, "")); await N.open(p); ok(same(a, await N.read(p)), "AC10: closed and opened, the same"); await p.context().close();
    // 5b: a food with no value for saturates, sugars, salt
    p = await open(); await packs(p, true); await PO.set(p, 6); await N.open(p); a = await N.read(p); ok(a.order.join() === "weight,energy,fat,carbs,fibre,protein" && a.notes.length === 1, "AC13: a food with no such value: those three rows are not there, and no line about it: " + a.order.join());
    // no target: no letters, no % day; the row says Nutrition
    await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); s.goals = { calories: null, protein: null, fats: null, carbs: null, fiber: null }; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); localStorage.removeItem("chefmealan-goal"); }); await p.goto(h.U + "/plate"); await wait(p, 1500);
    { const no = p.getByRole("button", { name: "Not now" }); if (await no.count()) { await no.first().click(); await wait(p, 900); } } if (await p.locator(".portions").count()) { await PO.set(p, 6); await N.open(p); a = await N.read(p); ok(a && a.head.join("|") === "Portions|1|6|100 g" && a.rows.fat[0] === "Fat, g" && a.notes.length === 0, "AC12: with no target there is no % day and no letter: " + a?.head.join(" | ")); } else ok(false, "the Plate shows with no target"); await p.context().close();
    // 100 portions: the widest numbers
    p = await open(); await packs(p); await PO.set(p, 60); await N.open(p); ok((await N.lines(p)).length === 0, "60 portions: lined up, nothing cut " + await N.lines(p)); await p.context().close();
    // AC11
    for (const [lang, head, note] of [["de", "Portionen|1|6|100 g|% Tag", /^Die Buchstaben gelten je 100 kcal\./], ["sr-Latn", "Porcije|1|6|100 g|% dana", /^Slova važe na svakih 100 kcal\./]]) { p = await open({ lang, W: 360 }); await packs(p); await PO.set(p, 6); await N.open(p); a = await N.read(p); let l = await N.lines(p);
      ok(a.head.join("|") === head && note.test(a.notes.at(-1)) && a.rows.fat[1] === "13,8" && a.rows.energy[2] === "2.510" && l.length === 0, `AC11: ${lang}, 360 px, the Plate: ${a.head.join(" | ")} ${l}`); if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}-${lang}.png`, fullPage: true });
      await p.locator(".recipe-row-go").click(); await wait(p, 1500); await N.open(p); l = await N.lines(p); ok(l.length === 0, `AC11: ${lang}: Recipe builder ${l}`); await p.locator(".rb-done").click(); await wait(p, 1400); await N.open(p); l = await N.lines(p); ok(l.length === 0, `AC11: ${lang}: my recipe's page ${l}`); await p.context().close(); }
  } catch (e) { ok(false, "walkthrough error: " + e.stack); }
  console.log(h.fails.length ? `${h.fails.length} FAILED` : "all ok"); await h.end(); })();
