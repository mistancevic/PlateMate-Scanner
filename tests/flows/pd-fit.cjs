// B184 (0.4.15, board Stories333; Coach Milan 15 December 2026, Go 21:02): the PD number never covers Energy, Weight and Protein,
// and the three are exactly as high as its digits. AC1 to AC9, English, Srpski and German, 390, 360 and 320 px, the widest
// values. Everything is read from the drawn pixels (pd-level.cjs). A recipe read from a link is checked in recipe-import.cjs and
// a member's recipe in member-page.cjs. Run: node tests/flows/pd-fit.cjs (needs dist/server.cjs)
const PORT = "3671";
const start = require("./plate157.cjs"); const { look, say, level } = require("./pd-level.cjs");
(async () => {
  const h = await start(PORT), { ok } = h;
  // a plate of one food with exactly this PD, energy and weight
  const one = (sd, pd, kcal, grams) => ({ id: "pd1", locked: false, grams, food: { ...sd.foods.find((f) => f.name.startsWith("Chicken breast")), id: "f-pd", name: "Test food", calories: (100 * kcal) / grams, protein: (pd * kcal) / grams, fats: 1, carbs: 5, fiber: 0 } });
  const plate = async (lang, W, pd, kcal, grams, more) => { const p = await h.open({ foods: [], seed: (sd) => { sd.items = [one(sd, pd, kcal, grams)]; sd.title = "Test plate"; sd.plateAt = "2026-11-15T16:40:00.000Z"; if (more) more(sd); } });
    await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.setViewportSize({ width: W, height: 1000 }); await p.goto(h.U + "/plate"); await p.waitForTimeout(1200); return p; };
  const card = (p) => p.locator("main .readout.pd-card").first();
  try {
    // ---- AC1: 13.3, 831 kcal, 760 g, Srpski, 360 px ----
    let p = await plate("sr-Latn", 360, 13.3, 831, 760), l = await look(p, card(p));
    ok(l.text === "13,3" && l.size === 83 && level(l), "AC1: 360 px, Srpski: " + say(l));
    ok(Math.abs(l.edge[0] - 1) < 0.6 && Math.abs(l.edge[1] - 1) < 0.6 && l.radius === "0px" && l.pad === "16px 16px", `AC1: the card goes to the edges of the white card, straight corners: ${l.edge}, ${l.radius}`);
    // ---- AC8: the scale inside the card, the numbers under it ----
    await card(p).locator(".pd-tap").click(); await p.waitForTimeout(400);
    ok(await card(p).locator(".pd-scale-box").count() === 1, "AC8: a tap on the number opens its scale inside the card");
    l = await look(p, card(p)); ok(level(l), "AC8: with the scale open: " + say(l));
    await card(p).locator(".pd-tap").click(); await card(p).locator(".letters-row").click(); await p.waitForTimeout(400);
    ok(await card(p).locator(".pd-scale-box, .nut").count() === 0 && await p.locator(".plate-card .pd-card + .nut").count() === 1, "AC8: a tap on the letters opens the numbers under the card");
    // ---- AC7: the phone turned and turned back ----
    await card(p).locator(".letters-row").click(); await p.waitForTimeout(300); // the numbers closed: open, their table is wider than a 320 px phone, as in 0.4.14
    await p.setViewportSize({ width: 740, height: 360 }); await p.waitForTimeout(500); l = await look(p, card(p)); ok(l.size === 84 && level(l), "AC7: the phone turned: " + say(l));
    await p.setViewportSize({ width: 320, height: 740 }); await p.waitForTimeout(500); l = await look(p, card(p)); ok(l.size < 84 && level(l), "AC7: turned back, on a small phone: " + say(l));
    await p.context().close();
    // ---- AC7: a food takes the PD from 9.8 over 10 ----
    p = await plate("en", 360, 9.8, 400, 300); l = await look(p, card(p)); ok(l.text === "9.8" && l.size === 84 && level(l), "AC7: before: " + say(l));
    await h.addFood(p, "Chicken breast"); await h.closeMore(p); l = await look(p, card(p)); ok(/^1\d\.\d$/.test(l.text) && level(l), "AC7: a food added: " + say(l));
    await p.context().close();
    // ---- AC2 to AC5, AC9: three languages, three widths, the widest values, a PD under 10 and a PD of 4 ----
    for (const lang of ["en", "sr-Latn", "de"]) {
      const bad = [], under = [], high = [], lefts = []; let least = 99, off = 0, n = 0, four = "";
      for (const [pd, kcal, g] of [[25, 1850, 1240], [23.9, 1850, 1240], [19.9, 1850, 1240], [16.9, 1850, 1240], [13.3, 831, 760], [5.4, 568, 500], [4, 568, 500]]) {
        p = await plate(lang, 390, pd, kcal, g);
        for (const W of [390, 360, 320]) { await p.setViewportSize({ width: W, height: 1000 }); await p.waitForTimeout(250); l = await look(p, card(p)); n++;
          if (!level(l) || l.size < 35) bad.push(`${W}: ${say(l)}`); least = Math.min(least, l.gap); off = Math.max(off, Math.abs(l.top), Math.abs(l.foot)); lefts.push(Math.abs(l.left));
          if (pd < 10 && l.size !== 84) under.push(`${W}: ${say(l)}`); if (l.height > 219 && !(W === 320)) high.push(`${W}: ${l.height}`); if (pd === 4) four = l.text; }
        await p.context().close();
      }
      ok(bad.length === 0, `AC2, AC4, AC9: ${lang}, ${n} cards: nothing covers anything, at least ${least.toFixed(1)} px free, level within ${off.toFixed(2)} px` + (bad.length ? ": " + bad.join("; ") : ""));
      ok(under.length === 0 && four === (lang === "en" ? "4.0" : "4,0"), `AC3: ${lang}: a PD under 10 is 84 px at every width, and 4 reads ${four}` + under.join("; "));
      ok(Math.max(...lefts) < 1, `AC3: ${lang}: the number starts under the word PD, at the left edge, with one digit and with two`);
      ok(high.length === 0, `AC5: ${lang}: the card is no higher than before, 218 px` + high.join("; "));
    }
    // ---- AC6: a recipe's page and a meal's page ----
    for (const [what, steps, lang, W, pd, kcal, g] of [["a recipe's page", ["Cook it."], "en", 360, 14.5, 2005, 1300], ["a meal's page", undefined, "sr-Latn", 360, 13.3, 831, 760], ["a recipe's page", ["Cook it."], "de", 320, 25, 1850, 1240], ["a meal's page", undefined, "en", 390, 5.4, 568, 500]]) {
      p = await plate(lang, W, pd, kcal, g, (sd) => { sd.meals = [{ id: "m-pd", title: "Test meal", items: sd.items, portion: g, savedAt: "2026-11-10T10:00:00Z", ...(steps ? { steps, makes: { n: 4, unit: "portions" } } : {}) }]; sd.items = []; sd.title = ""; });
      await p.goto(h.U + "/my-recipes/m-pd"); await p.waitForTimeout(1300); l = await look(p, card(p));
      ok(level(l) && parseFloat(l.radius) > 10 && l.pad === "16px 16px" && Math.abs(l.clip.x - 18) < 3 && Math.abs(l.clip.width - (W - 36)) < 5, `AC6: ${what}, ${lang}, ${W} px, its width and round corners: ${say(l)}, ${l.clip.width} wide, corners ${l.radius}`);
      await p.context().close();
    }
  } catch (e) { ok(false, "stopped: " + e.message); }
  await h.end();
})();
