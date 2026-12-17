// Story DT370 (0.4.3, board Stories322; Coach Milan, Go 11 December 2026, 17:09; product model 3.0, R8 and R9): Chef in the
// bottom menu, nothing floats over a page, the dot of a plate that waits.
// Rewritten by DT377 (0.4.11, board Stories329; Coach Milan, Go 13 December 2026, 17:32; model 3.2, R8): the Chef's sheet, its
// tiles, its line The Plate is here now and the long press that opened the Plate are gone. What is left of DT370: Chef with the
// hat in the bottom menu, nothing floating, the dot of a plate with foods in no meal (it stands on Plate now), and What should
// I eat now? (a tile of the hold on Chef). bottom-menu.cjs checks DT377's own criteria.
const start = require("./plate157.cjs");
const chef = require("./chef.cjs");
(async () => {
  const h = await start(3641); const { ok } = h;
  const NAVSEL = "nav.bottom-nav";
  const navText = async (p) => (await p.locator(`${NAVSEL} button`).allInnerTexts()).map((s) => s.trim());
  try {
    let p = await h.open({ foods: [] });
    await h.tab(p, "Today");
    ok((await navText(p)).join(",") === "Today,Plan,Plate,Recipes,Explorer,Chef" && await p.locator(`${NAVSEL} [data-nav="chef"] svg`).count() === 1, "DT370 AC1, changed by DT377: Chef has the hat; the bar reads " + (await navText(p)).join(","));
    ok(await p.locator(".chat-fab").count() === 0, "DT370 AC1: no round button floats over the screen");
    ok(await p.locator(`${NAVSEL} .chef-dot`).count() === 0, "DT370 AC4: an empty plate puts no dot in the bar");
    await chef.NAV(p, "chef").click(); await p.waitForTimeout(600);
    ok(await p.locator(".chef-sheet").count() === 0 && await p.locator(".talk-overlay").count() === 1, "DT377: Chef opens no sheet; the conversation opens");
    await p.goBack(); await p.waitForTimeout(500);
    // the dot: Skyr and Oats in no meal
    await chef.toPlate(p);
    for (const n of ["Skyr", "Oats"]) await h.addFood(p, n);
    await h.closeMore(p);
    for (const t of ["Today", "Plan", "Recipes", "Explorer"]) { await h.tab(p, t); ok(await p.locator(`${NAVSEL} [data-nav="plate"] .chef-dot`).count() === 0 && await p.locator(`${NAVSEL} [data-nav="chef"] .chef-dot`).count() === 0, `changed by DT382 (nothing is unsaved): no dot on Plate or Chef. DT370 AC4, DT377 AC10: Plate has the dot on ${t}`); }
    await chef.toPlate(p);
    ok(/\/plate$/.test(p.url()) && (await h.st(p)).items.map((i) => i.food.name.split(",")[0]).join() === "Skyr,Oats", "DT370 AC6, DT377 AC2: Plate opens the plate with Skyr and Oats on it");
    await h.tab(p, "Today"); await chef.now(p, 900);
    ok(/\/plate$/.test(p.url()) && await p.locator(".helper, .pc-sheet").count() >= 1, "DT370 AC7, DT377 AC9: What should I eat now? opens Chef Mealan's chat on the Plate");
    // the metric: nothing floats over any screen, in the three languages at 360 by 740
    for (const lang of ["en", "sr-Latn", "de"]) {
      await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.setViewportSize({ width: 360, height: 740 }); await p.goto(h.U + "/today"); await p.waitForTimeout(1400);
      let floats = 0;
      for (const id of ["home", "plan", "recipes", "explorer"]) { await chef.NAV(p, id).click(); await p.waitForTimeout(500); floats += await p.locator(".chat-fab, .chef-sheet").count(); }
      ok(floats === 0, `metric ${lang}: buttons floating over a page, 0`);
      ok(await p.locator(NAVSEL).evaluate((n) => [...n.querySelectorAll("button span:last-child")].every((s) => s.scrollWidth <= s.clientWidth + 1)), `DT370 AC12 ${lang}: the bar's words fit: ${(await navText(p)).join(",")}`);
    }
    await p.close();
  } catch (e) { ok(false, "the walkthrough ran to its end: " + e.message.split("\n")[0]); }
  await h.end();
})();
