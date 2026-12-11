// Story DT370 (0.4.3, board Stories322; Coach Milan, Go 11 December 2026, 17:09; product model 3.0, R8 and R9): Chef in the
// bottom menu. The bar reads Today, Plan, Chef, Recipes, Explorer and nothing floats over a page. Chef opens one sheet over the
// screen I am on: A meal, Camera, A recipe, Plan, What should I eat now?, Ask Chef Mealan and Show me how. A plate with foods
// in no meal puts a dot on Chef and the tag Draft on the tile A meal, with the plate's name; the sheet does not grow. A long
// press on Chef opens the Plate at once. The line The Plate is here now, under A meal shows once, to an account used before.
// AC1 to AC12 at 390 and 360 px, in English, Srpski and German, and the metric of the board.
const start = require("./plate157.cjs");
const chef = require("./chef.cjs");
(async () => {
  const h = await start(3641); const { ok } = h;
  const NAVSEL = "nav.bottom-nav";
  const navText = async (p) => (await p.locator(`${NAVSEL} button`).allInnerTexts()).map((s) => s.trim());
  const sheetH = async (p) => (await p.locator(".chef-sheet").boundingBox()).height;
  const scrolls = (p) => p.locator(".chef-sheet").evaluate((x) => x.scrollHeight > x.clientHeight + 1);
  const fits = async (p) => { const r = await p.locator(".chef-sheet").boundingBox(); const t = await p.locator(".chef-sheet").evaluate((x) => [...x.querySelectorAll("*")].every((e) => { const b = e.getBoundingClientRect(); return b.right <= innerWidth + 0.5 && b.left >= -0.5; })); return r.y >= 0 && t; };
  try {
    // an account with nothing on the plate and no meals yet: a new one
    let p = await h.open({ foods: [] });
    await h.tab(p, "Today");
    // AC1
    ok((await navText(p)).join(",") === "Today,Plan,Chef,Recipes,Explorer" && await p.locator(`${NAVSEL} [data-nav="chef"] svg`).count() === 1, "AC1: the bar reads Today, Plan, Chef, Recipes, Explorer; Chef has the hat: " + (await navText(p)).join(","));
    ok(await p.locator(".chat-fab").count() === 0, "AC1: no round button floats over the screen");
    ok(await p.locator(`${NAVSEL} .chef-dot`).count() === 0, "AC4: an empty plate puts no dot on Chef");
    // AC2
    await chef.sheet(p);
    const sh = p.locator(".chef-sheet");
    const tiles = (await sh.locator(".chef-tile b").allInnerTexts()).map((s) => s.trim());
    ok(await sh.count() === 1 && /Chef Mealan/.test(await sh.innerText()) && /What do you want to do\?/.test(await sh.innerText()), "AC2: the sheet Chef Mealan, What do you want to do?, over Today");
    ok(tiles.join("|") === "A meal|Camera|A recipe|Plan|What should I eat now?", "AC2: A meal, Camera, A recipe, Plan, What should I eat now?: " + tiles.join("|"));
    ok(await sh.locator(".chef-askbar input").getAttribute("placeholder") === "Ask Chef Mealan…" && await sh.getByRole("button", { name: "Show me how ›" }).count() === 1, "AC2: the field Ask Chef Mealan and Show me how ›");
    ok(/\/today$/.test(p.url()) || /\/$/.test(p.url()), "AC2: the sheet is over Today, the page stays: " + p.url());
    ok(/Chef/.test(await p.locator(`${NAVSEL} button.active`).innerText()), "Chef is the open item while the sheet shows");
    // AC11 for a new account: no line
    ok(await sh.locator(".chef-once").count() === 0, "AC11: a new account never sees the line about the Plate");
    const hEmpty = await sheetH(p);
    // AC3
    await chef.toPlate(p);
    ok(/\/plate$/.test(p.url()) && await p.locator(".chef-sheet").count() === 0 && /Chef/.test(await p.locator(`${NAVSEL} button.active`).innerText()), "AC3: A meal opens the Plate, and Chef is the open item");
    ok((await h.st(p)).items.length === 0, "AC3: the Plate opens empty");
    // AC4: Skyr and Oats in no meal
    for (const n of ["Skyr", "Oats"]) await h.addFood(p, n);
    await h.closeMore(p);
    for (const t of ["Today", "Plan", "Recipes", "Explorer"]) { await h.tab(p, t); ok(await p.locator(`${NAVSEL} [data-nav="chef"] .chef-dot`).count() === 1, `AC4: Chef has a dot on ${t}`); }
    // AC5
    await chef.sheet(p);
    const meal = p.locator('.chef-sheet .chef-tile[data-start="meal"]');
    ok(/Draft/.test(await meal.locator(".plate-status").innerText()) && /Skyr & Oats/.test(await meal.innerText()), "AC5: the tile A meal carries Draft and Skyr & Oats: " + (await meal.innerText()).replace(/\s+/g, " "));
    ok(!/Go on/.test(await p.locator(".chef-sheet").innerText()), "AC5: no line Go on");
    ok(Math.abs((await sheetH(p)) - hEmpty) <= 2, `AC5: the sheet is as high as with no plate (${await sheetH(p)} and ${hEmpty})`);
    // AC9: close by X, outside, Back; Plan as I left it
    await p.locator(".chef-sheet .chef-x").click(); await p.waitForTimeout(300);
    ok(await p.locator(".chef-sheet").count() === 0 && /\/explorer$/.test(p.url()), "AC9: ✕ closes the sheet; Explorer is still there");
    await h.tab(p, "Plan"); await p.evaluate(() => scrollTo(0, 300)); const y0 = await p.evaluate(() => scrollY);
    await chef.sheet(p); await p.mouse.click(200, 60); await p.waitForTimeout(300);
    ok(await p.locator(".chef-sheet").count() === 0 && /\/plan$/.test(p.url()) && await p.evaluate(() => scrollY) === y0, "AC9: a tap outside closes it; Plan as I left it");
    await chef.sheet(p); await p.goBack(); await p.waitForTimeout(500);
    ok(await p.locator(".chef-sheet").count() === 0 && /\/plan$/.test(p.url()), "AC9: Back closes it; Plan stays: " + p.url());
    // AC6
    await chef.toPlate(p);
    ok(/\/plate$/.test(p.url()) && (await h.st(p)).items.map((i) => i.food.name.split(",")[0]).join() === "Skyr,Oats", "AC6: A meal opens the plate with Skyr and Oats on it");
    // AC10: a long press on Chef, from any screen
    for (const t of ["Today", "Recipes"]) {
      await h.tab(p, t); await chef.hold(p);
      ok(/\/plate$/.test(p.url()) && await p.locator(".chef-sheet").count() === 0 && (await h.st(p)).items.length === 2, `AC10: from ${t} a long press on Chef opens the Plate at once, with the plate left open`);
    }
    // AC7: the other starts
    await h.tab(p, "Today"); await chef.camera(p, 400);
    ok(await p.locator(".plate-cam-menu").count() === 1, "AC7: Camera opens the Plate's camera, its menu"); await p.locator(".plate-cam-x").click(); await p.waitForTimeout(300);
    await chef.recipe(p, 400);
    ok(await p.locator(".recipe-add-menu").count() === 1 && /\/today$|\/$/.test(p.url()), "AC7: A recipe opens the menu Add a recipe, over the screen I am on"); await p.locator(".recipe-add-menu .plate-cam-x").click(); await p.waitForTimeout(300);
    await chef.sheet(p); await p.locator('.chef-sheet .chef-tile[data-start="plan"]').click(); await p.waitForTimeout(600);
    ok(/\/plan$/.test(p.url()), "AC7: Plan opens Plan");
    await chef.now(p, 900);
    ok(/\/plate$/.test(p.url()) && await p.locator(".helper, .pc-sheet").count() >= 1, "AC7: What should I eat now? opens Chef Mealan's chat on the Plate");
    await p.goto(h.U + "/today"); await p.waitForTimeout(1200);
    await chef.ask(p, "What's left today?", 900);
    ok(await p.locator(".talk-overlay").count() === 1 && /What's left today\?/.test(await p.locator(".talk-overlay").innerText()), "AC7: a line in Ask Chef Mealan opens the conversation with that line");
    await p.goBack(); await p.waitForTimeout(500);
    await chef.sheet(p); await p.locator(".chef-sheet .chef-how").click(); await p.waitForTimeout(700);
    ok(/How to/.test(await p.locator(".menu-title").innerText().catch(() => "")), "AC7: Show me how opens How to");
    await p.close();

    // AC11 for an account used before 0.4.3: once, then never again
    p = await h.open({ foods: [], seed: (s) => { s.meals = [{ id: "m1", title: "Skyr bowl", items: [{ id: "i1", food: s.foods[0], grams: 200, locked: false }], portion: 1, savedAt: "2026-11-10T08:00:00Z" }]; } });
    await h.tab(p, "Today"); await chef.sheet(p);
    ok(await p.locator(".chef-sheet .chef-once").innerText().catch(() => "") === "The Plate is here now, under A meal.", "AC11: the first opening says The Plate is here now, under A meal.");
    await p.locator(".chef-sheet .chef-x").click(); await p.waitForTimeout(300); await chef.sheet(p);
    ok(await p.locator(".chef-sheet .chef-once").count() === 0, "AC11: the second opening, the line is gone");
    await p.reload(); await p.waitForTimeout(1500); await chef.sheet(p);
    ok(await p.locator(".chef-sheet .chef-once").count() === 0, "AC11: and after the app opens again");
    await p.close();

    // AC8 and AC12: a plate left open, the once line, at 360 by 740, in the three languages; the metric
    for (const lang of ["en", "sr-Latn", "de"]) {
      p = await h.open({ foods: ["Skyr", "Oats"], seed: (s) => { s.meals = [{ id: "m1", title: "Skyr bowl", items: [{ id: "i1", food: s.foods[0], grams: 200, locked: false }], portion: 1, savedAt: "2026-11-10T08:00:00Z" }]; } });
      await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.setViewportSize({ width: 360, height: 740 }); await p.goto(h.U + "/today"); await p.waitForTimeout(1500);
      await chef.sheet(p);
      const kids = await p.locator(".chef-sheet").evaluate((x) => [...x.querySelectorAll(".chef-tile")].length + x.querySelectorAll(".chef-askbar").length + x.querySelectorAll(".chef-how").length);
      ok(kids === 7 && await p.locator(".chef-sheet .chef-once").count() === 1 && await p.locator('.chef-sheet .chef-tile[data-start="meal"] .plate-status').count() === 1, `AC8 ${lang}: five starts, Ask and Show me how, with the line and the tag Draft`);
      ok(!(await scrolls(p)) && await fits(p), `AC8, AC12 ${lang}: at 360 by 740 every word fits and the sheet does not scroll (height ${await sheetH(p)})`);
      ok(await p.locator(`${NAVSEL}`).evaluate((n) => [...n.querySelectorAll("button span:last-child")].every((s) => s.scrollWidth <= s.clientWidth + 1)), `AC12 ${lang}: the bar's words fit: ${(await navText(p)).join(",")}`);
      if (lang === "en") {
        // the metric: nothing floats over any screen; the Plate is one long press from any screen
        let floats = 0;
        for (const t of ["Today", "Plan", "Recipes", "Explorer"]) { await p.locator(".chef-x").click().catch(() => {}); await h.tab(p, t); floats += await p.locator(".chat-fab").count(); }
        ok(floats === 0, "metric: buttons floating over a page, 0");
      }
      await p.close();
    }
  } catch (e) { ok(false, "the walkthrough ran to its end: " + e.message.split("\n")[0]); }
  await h.end();
})();
