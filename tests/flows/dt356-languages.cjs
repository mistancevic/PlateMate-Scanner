// DT356 (0.4.38, board Stories358; Coach Milan, Go 30 December 2026, 23:16; product model 3.16): a plate for more than one portion.
// Deutsch and Srpski at 360 px: the selector, 1 and All 6, the red line, Recipe builder (AC5, AC11).
const D0 = require("./dt356.cjs"), PO = require("./portions.cjs"), PORT = "3811";
(async () => { const x = await D0(PORT), { h, ok, wait, open, meal, again, text, g, lunch, reds, monOf, one, sum, aggr, cut, G, NAME, D, M } = x; let p, s, c, m, f, mon = "";
  try {
    // AC11: 360 px
    for (const [lang, words, all] of [["de", "6 Portionen", "Alle 6"], ["sr-Latn", "6 porcija", "Svih 6"]]) { p = await open({ lang, W: 360 }); await PO.set(p, 6); await p.locator(".letters-row").click(); await wait(p, 400);
      ok(await PO.says(p) === words && (await PO.card(p)).head === all && (await cut(p)).length === 0, `AC11: ${lang}, 360 px: ${words}, ${all}, nothing is cut ${await cut(p)}`); if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}-${lang}.png` });
      await p.locator(".grams input").nth(1).fill("360"); await p.locator(".grams input").nth(1).press("Enter"); await wait(p, 600); console.log("     ", (await reds(p)).join()); ok((await reds(p)).length === 1 && /60 g/.test((await reds(p))[0]) && !/portion of/.test((await reds(p))[0]), `AC5: ${lang}: the red line in its language`);
      await p.locator(".recipe-row-go").click(); await wait(p, 1500); ok((await cut(p)).length === 0, `AC11: ${lang}: Recipe builder, nothing is cut ${await cut(p)}`); await PO.set(p, 60); ok((await cut(p)).length === 0, `AC11: ${lang}: 60, nothing is cut ${await cut(p)}`); await p.context().close(); }
  } catch (e) { ok(false, "walkthrough error: " + e.stack); }
  console.log(h.fails.length ? `${h.fails.length} FAILED` : "all ok"); await h.end(); })();
