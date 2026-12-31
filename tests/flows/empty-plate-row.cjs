// Story DT311 (0.3.157, board Stories246; Coach Milan 18 November 10:05, Go 11:14; the ticket's five parts, 12:10).
// When I open my plate, I read what is on it and its result before anything else, and find the buttons for the foods next
// to the foods: I do not meet a delete button first and do not look in two places. The top of the card says On your plate
// and the result comes right under it. One row stands right above the foods: Empty plate on its left, Group into parts on
// its right, its words on one line and clear of the button's border. With nothing to group, Empty plate stands alone in
// the same place. Already works and does not change: Empty plate asks once (Tap again to empty), Group into parts groups.
// The checks name the ticket's criteria (DT311 AC1 to AC4).
// Changed by DT372 (0.4.6, board Stories324; Coach Milan, Go 12 December 2026, 11:08): the row above the foods is the list's own
// row, Foods · 3, with Group into parts; Empty plate stands alone at the end of the card and asks Sure? Empty it.
const start = require("./plate157.cjs");
const PORT = "3566";
(async () => { const h = await start(PORT); const { ok } = h; try {
  let p = await h.open();
  const card = p.locator(".plate-card").first();
  // ---- AC1
  ok((await card.locator(".card-top > span").innerText()).trim() === "On your plate" && await card.locator(".card-top button").count() === await card.locator(".card-top .portions button").count(), "DT311 AC1: skyr, oats and a banana: the top of the card says On your plate, and holds no delete button; changed by DT356 (0.4.38): how many portions stands there");
  ok(await p.evaluate(() => { const t = document.querySelector(".plate-card .card-top"); let e = t.nextElementSibling; while (e && !e.offsetParent) e = e.nextElementSibling; return !!e && e.matches(".readout"); }), "DT311 AC1: the result comes right under it, with no button in between");
  // ---- AC2, changed by DT372 (0.4.6, board Stories324, AC9 and AC14): the row right above the foods is the list's own row,
  // Foods · 3, with Group into parts on its right. Empty plate left it: it stands alone at the end of the card, under the foods
  const row = card.locator(".foods-row");
  ok(await row.count() === 1 && await card.locator(".plate-acts").count() === 0 && await p.evaluate(() => { const a = document.querySelector(".foods-row"); let e = a.nextElementSibling; while (e && !e.offsetParent) e = e.nextElementSibling; return !!e && e.matches(".rows") && !!e.querySelector(".swipe, .row"); }), "DT311 AC2, changed by DT372: one row stands right above the foods, Foods · 3");
  const box = (sel) => p.locator(sel).evaluate((e) => { const r = e.getBoundingClientRect(), a = e.closest(".foods-row").getBoundingClientRect(); return { l: r.left - a.left, r: a.right - r.right, h: r.height, w: r.width }; });
  ok((await row.locator(".foods-row-h").innerText()).trim() === "Foods · 3", "DT372 AC9: the row says Foods · 3 on its left");
  // ---- AC3
  const gb = await box(".foods-row .pt-open");
  ok(/^Group into parts$/.test((await row.locator(".pt-open").innerText()).trim()) && gb.r < 2, "DT311 AC3: Group into parts stands on its right");
  const pad = await p.locator(".foods-row .pt-open").evaluate((e) => { const rng = document.createRange(); rng.selectNodeContents(e); const t = rng.getBoundingClientRect(), r = e.getBoundingClientRect(); return { left: t.left - r.left, right: r.right - t.right, th: t.height, fs: parseFloat(getComputedStyle(e).fontSize) }; });
  ok(pad.th < pad.fs * 1.8, "DT311 AC3: its words are on one line");
  ok(pad.left >= 16 && pad.right >= 16, `DT311 AC3: clear of the button's border: ${Math.round(pad.left)} px and ${Math.round(pad.right)} px (Stories246: at least 16)`);
  const endE = card.locator(".plate-empty-end .plate-empty-link");
  const eh = await endE.evaluate((e) => e.getBoundingClientRect().height);
  ok(gb.h >= 44 && eh >= 44, `DT311 AC3: both buttons are at least 44 high: ${Math.round(gb.h)} and ${Math.round(eh)}`);
  // already works: Group into parts groups (changed by DT372: Parts and Done in the row; Empty plate hidden until Done)
  await row.locator(".pt-open").click(); await p.waitForTimeout(300);
  ok(/Choose a part for each food/.test(await card.innerText()) && await card.locator(".plate-empty-end").count() === 0, "Already works: Group into parts opens the grouping mode; changed by DT372: Empty plate waits until Done");
  await row.getByRole("button", { name: "Done" }).click(); await p.waitForTimeout(300);
  // already works: Empty plate asks once (changed by DT372: Sure? Empty it)
  await endE.click(); await p.waitForTimeout(200);
  ok(/Sure\? Empty it/.test(await endE.innerText()) && (await h.st(p)).items.length === 3, "Already works: the first tap asks Sure? Empty it and empties nothing");
  await endE.click(); await p.waitForTimeout(500);
  ok((await h.st(p)).items.length === 0 && await p.locator(".plate-empty-end").count() === 0, "Already works: the second tap empties the plate");
  await p.context().close();
  // ---- AC4
  p = await h.open({ foods: ["Skyr"] });
  ok(await p.locator(".plate-card .foods-row .pt-open").count() === 0 && await p.locator(".plate-card .plate-empty-end .plate-empty-link").count() === 1, "DT311 AC4, changed by DT372: only skyr: no Group into parts; Empty plate stands alone at the end of the card");
  ok((await p.locator(".plate-card .card-top > span").innerText()).trim() === "On your plate", "DT311 AC1: with one food the top of the card says On your plate too");
} catch (e) { ok(false, "walkthrough error: " + (e && e.message)); } finally { await h.end(); } })();
