// Story DT377 (0.4.11, board Stories329; Coach Milan, Go 13 December 2026, 17:32; product model 3.2, R8): the bottom menu is
// Today, Plan, Plate, Recipes, Explorer, Chef, the same for everyone, and nothing floats over a page. Plate opens the Plate in
// one tap, with the plate left on it; a plate with foods in no meal puts the dot on Plate. Chef opens the conversation with
// Chef Mealan over the page, or on the Plate with foods his suggestions for the plate, as the round button of 0.4.2 did; the
// Chef's sheet of starts is gone. A hold on Plate opens Plate: Barcode, Label, New recipe. A hold on Chef opens Chef Mealan:
// What should I eat now?, What's left today?, Show me how. A coach's Clients is the first row of the menu ☰, with what waits,
// and the ☰ button carries the count. AC1 to AC12 at 390 and 360 px; Srpski and German at 360 px. Nothing stored changes:
// the plate's foods are there after the app closes and opens.
// Changed by story DT379 (0.4.14, board Stories332; Coach Milan, Go 15 December 2026, 16:46): New recipe with foods on the plate opens
// Recipe builder at once; the plate is kept in My recipes as a Draft.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): New recipe opens Recipe builder, a screen of its own; my plate waits in its own place, so there is no Draft and no message (AC1, AC4).
const start = require("./plate157.cjs");
const chef = require("./chef.cjs");
(async () => {
  const h = await start(3649); const { ok } = h;
  const NAVSEL = "nav.bottom-nav";
  const navText = async (p) => (await p.locator(`${NAVSEL} button`).allInnerTexts()).map((s) => s.trim());
  const active = async (p) => (await p.locator(`${NAVSEL} button.active`).allInnerTexts()).map((s) => s.trim()).join();
  const chips = async (p) => (await p.locator(".talk-overlay .chips-start button").allInnerTexts()).map((s) => s.trim());
  const menuOf = (p, id) => p.locator(`.hold-menu[data-hold="${id}"]`);
  const tiles = async (p, id) => (await menuOf(p, id).locator(".plate-cam-mode").allInnerTexts()).map((s) => s.replace(/\s+/g, " ").trim());
  const above = async (p, id) => { const m = await menuOf(p, id).boundingBox(), b = await chef.NAV(p, id).boundingBox(); return m.y + m.height <= b.y + 12 && m.x <= b.x + b.width / 2 && m.x + m.width >= b.x + b.width / 2; };
  // every word inside the box: not cut, not past its edges, and the box inside the screen
  const fits = (loc) => loc.evaluate((x) => { const r = x.getBoundingClientRect(); if (r.left < -0.5 || r.right > innerWidth + 0.5) return false;
    return [...x.querySelectorAll("span, b")].every((e) => { const q = e.getBoundingClientRect(); return e.scrollWidth <= e.clientWidth + 1 && q.left >= r.left - 0.5 && q.right <= r.right + 0.5; }); });
  try {
    for (const W of [390, 360]) {
      const at = ` (${W})`;
      let p = await h.open({ foods: [] });
      if (W === 360) await p.setViewportSize({ width: 360, height: 740 });
      await h.tab(p, "Today");
      // AC1
      ok((await navText(p)).join(",") === "Today,Plan,Plate,Recipes,Explorer,Chef", "AC1: the bottom menu reads " + (await navText(p)).join(",") + at);
      ok(await p.locator(`${NAVSEL} [data-nav="plate"] svg.plate-icon`).count() === 1 && await p.locator(`${NAVSEL} [data-nav="chef"] svg`).count() === 1, "AC1: Plate has its plate, Chef the hat" + at);
      let floats = 0;
      for (const id of ["home", "plan", "recipes", "explorer"]) { await chef.NAV(p, id).click(); await p.waitForTimeout(450); floats += await p.locator(".chat-fab, .chef-sheet").count(); }
      ok(floats === 0 && await fits(p.locator(NAVSEL)), "AC1: nothing floats over Today, Plan, Recipes, Explorer; the menu fits" + at);
      // AC3 and AC5: Chef from Today
      await chef.NAV(p, "home").click(); await p.waitForTimeout(500);
      await chef.NAV(p, "chef").click(); await p.waitForTimeout(700);
      const c1 = await chips(p);
      ok(await p.locator(".chef-sheet").count() === 0 && !/A meal|The Plate is here now/.test(await h.body(p)), "AC5: a tap on Chef opens no sheet of starts" + at);
      ok(await p.locator(".talk-overlay").count() === 1 && c1.length >= 2 && await p.locator(".talk-overlay .chat-input input").count() >= 1 && /\/today$/.test(p.url()), "AC3: the conversation opens over Today, with its questions and the field: " + c1.join(" | ") + at);
      ok(await active(p) === "Chef", "AC3: Chef is the open item while the conversation shows" + at);
      await chef.NAV(p, "chef").click(); await p.waitForTimeout(400);
      ok(await p.locator(".talk-overlay").count() === 0 && /\/today$/.test(p.url()), "AC3: a second tap on Chef closes it where it opened" + at);
      // AC3 from Plan: Plan's own questions
      await chef.NAV(p, "plan").click(); await p.waitForTimeout(500); await chef.NAV(p, "chef").click(); await p.waitForTimeout(700);
      ok((await chips(p))[0] === "Fill today", "AC3: from Plan, Plan's questions: " + (await chips(p)).join(" | ") + at);
      await p.goBack(); await p.waitForTimeout(400);
      // AC2: Plate, one tap, from Explorer
      await chef.NAV(p, "explorer").click(); await p.waitForTimeout(500);
      await chef.NAV(p, "plate").click(); await p.waitForTimeout(700);
      ok(/\/plate$/.test(p.url()) && await active(p) === "Plate", "AC2: one tap on Plate opens the Plate" + at);
      for (const n of ["Skyr", "Oats"]) await h.addFood(p, n);
      await h.closeMore(p);
      // AC4: Chef on the Plate with foods: his suggestions for this plate
      await chef.NAV(p, "chef").click(); await p.waitForTimeout(900);
      ok(await p.locator(".talk-overlay").count() === 0 && await p.locator(".helper, .pc-sheet").count() >= 1 && /\/plate$/.test(p.url()), "AC4: on the Plate with Skyr and Oats, Chef opens his suggestions for this plate" + at);
      await p.goto(h.U + "/today"); await p.waitForTimeout(1200);
      // AC10: the dot on Plate, from every screen
      for (const id of ["home", "plan", "recipes", "explorer"]) { await chef.NAV(p, id).click(); await p.waitForTimeout(400); ok(await p.locator(`${NAVSEL} [data-nav="plate"] .chef-dot`).count() === 1 && await p.locator(`${NAVSEL} [data-nav="chef"] .chef-dot`).count() === 0, `AC10: Skyr and Oats in no meal: the dot stands on Plate, on ${id}` + at); }
      // AC2: the plate I left, after the app closes and opens
      await p.reload(); await p.waitForTimeout(1500);
      await chef.NAV(p, "plate").click(); await p.waitForTimeout(700);
      ok(/\/plate$/.test(p.url()) && (await h.st(p)).items.map((i) => i.food.name.split(",")[0]).join() === "Skyr,Oats", "AC2: after the app closes and opens, Plate opens with Skyr and Oats on it" + at);
      // AC6: a hold on Plate, from Recipes
      await chef.NAV(p, "recipes").click(); await p.waitForTimeout(600);
      await chef.hold(p, 400, "plate");
      ok(await menuOf(p, "plate").count() === 1 && (await menuOf(p, "plate").locator(".plate-cam-top b").innerText()) === "Plate" && /\/my-recipes/.test(p.url()) && await p.locator(".camera-modal").count() === 0, "AC6: a hold on Plate opens the small menu Plate; Recipes stays under it" + at);
      ok((await tiles(p, "plate")).join("|") === "Barcode|Label|New plate" && await menuOf(p, "plate").locator(".plate-cam-mode svg").count() === 3, "AC6, changed by DT401: three tiles, Barcode, Label, New plate: " + (await tiles(p, "plate")).join("|") + at);
      ok(await above(p, "plate") && await fits(menuOf(p, "plate")), "AC6: it stands above Plate, every word fits" + at);
      await p.mouse.click(30, 160); await p.waitForTimeout(300);
      ok(await p.locator(".hold-menu").count() === 0 && /\/my-recipes/.test(p.url()), "AC6: a tap outside closes it, nothing else happens" + at);
      // AC7: the three tiles
      await chef.tile(p, "plate", "barcode", 1400);
      ok(await p.locator(".camera-modal").count() === 1 && (await p.locator(".cam-modes button[aria-pressed=true]").innerText()).trim() === "Barcode", "AC7: Barcode opens the camera in Barcode mode" + at);
      await p.locator(".cam-round").first().click(); await p.waitForTimeout(500);
      ok(await p.locator(".camera-modal").count() === 0 && /\/my-recipes/.test(p.url()), "AC7: closing the camera brings me back to Recipes" + at);
      await chef.tile(p, "plate", "label", 1400);
      ok(await p.locator(".camera-modal").count() === 1 && (await p.locator(".cam-modes button[aria-pressed=true]").innerText()).trim() === "Label", "AC7: Label opens the camera in Label mode" + at);
      await p.locator(".cam-round").first().click(); await p.waitForTimeout(500);
      // New recipe with Skyr and Oats on the plate: Recipe builder at once, and nothing is lost (DT379 AC7)
      await chef.newRecipe(p, 1300); // changed by DT401 (0.4.28, AC3): New recipe is behind a long press on Recipes
      { const s = await h.st(p); ok(/\/recipe-builder/.test(p.url()) && await p.locator(".plate-ask, .plate-note").count() === 0 && s.items.length === 0 && s.builder?.door === "new" && s.rb.plate.items.map((i) => i.food.name.split(",")[0]).join() === "Skyr,Oats" && !s.meals.some((m) => m.draft), "AC7, changed by DT385: New recipe with foods on the plate: Recipe builder at once; Skyr and Oats wait on my plate, with no Draft and no message" + at); }
      // AC8: a hold on Chef, from Today
      await p.locator('nav.bottom-nav [data-nav="home"]').click(); await p.waitForTimeout(1200);
      ok((await h.st(p)).items.length === 2, "DT385 AC4: Recipe builder left: Skyr and Oats are on my plate again" + at);
      await chef.hold(p, 400, "chef");
      ok(await menuOf(p, "chef").count() === 1 && (await menuOf(p, "chef").locator(".plate-cam-top b").innerText()) === "Chef Mealan" && await p.locator(".talk-overlay").count() === 0, "AC8: a hold on Chef opens the small menu Chef Mealan, not the conversation" + at);
      ok((await tiles(p, "chef")).join("|") === "What should I eat now?|What's left today?|Show me how", "AC8: What should I eat now?, What's left today?, Show me how: " + (await tiles(p, "chef")).join("|") + at);
      ok(await above(p, "chef") && await fits(menuOf(p, "chef")), "AC8: it stands above Chef, every word fits" + at);
      await menuOf(p, "chef").locator(".plate-cam-x").click(); await p.waitForTimeout(300);
      ok(await p.locator(".hold-menu").count() === 0 && /\/today$/.test(p.url()), "AC8: the X closes it, nothing else happens" + at);
      // AC9: the Chef's three
      await chef.left(p, 1000);
      ok(await p.locator(".talk-overlay").count() === 1 && await p.locator(".talk-overlay .bubble").filter({ hasText: "What's left today?" }).count() >= 1, "AC9: What's left today? opens the conversation with that question asked" + at);
      await p.locator(".talk-overlay").getByRole("button", { name: "Close" }).first().click(); await p.waitForTimeout(400);
      await chef.howto(p, 700);
      ok(/How to/.test(await p.locator(".menu-title").innerText().catch(() => "")), "AC9: Show me how opens How to" + at);
      await chef.now(p, 1000);
      ok(/\/plate/.test(p.url()) && await p.locator(".talk-overlay").count() === 0, "AC9: What should I eat now? opens the Plate with Chef Mealan, as that start did" + at);
      // AC7: New recipe on an empty plate opens Recipe builder, empty
      { const q = await h.open({ foods: [] }); if (W === 360) await q.setViewportSize({ width: 360, height: 740 }); await q.goto(h.U + "/explorer"); await q.waitForTimeout(1200);
        await chef.newRecipe(q, 1300); const sNew = await h.st(q);
        ok(/\/recipe-builder/.test(q.url()) && sNew.builder?.door === "new" && sNew.items.length === 0, "AC7: New recipe opens Recipe builder, empty: door " + (sNew.builder?.door ?? "none") + at);
        await q.context().close(); }
      // AC11 for a tester: no Clients anywhere, no count on ☰
      await p.goto(h.U + "/today"); await p.waitForTimeout(1200);
      ok(await p.locator("header .menu-button .badge").count() === 0, "AC11: a tester's ☰ carries no count" + at);
      await p.locator("header .menu-button").click(); await p.waitForTimeout(400);
      ok(await p.locator(".menu-row.clients-row").count() === 0, "AC11: a tester's menu ☰ has no Clients" + at);
      await p.context().close();

      // AC11: a coach
      p = await h.open({ foods: [] });
      if (W === 360) await p.setViewportSize({ width: 360, height: 740 });
      await p.goto(h.U + "/today?coachdemo"); await p.waitForTimeout(2000);
      ok((await navText(p)).join(",") === "Today,Plan,Plate,Recipes,Explorer,Chef", "AC1, AC11: a coach has the same six, no Clients in the bottom menu: " + (await navText(p)).join(",") + at);
      const n = Number((await p.locator("header .menu-button .badge").innerText().catch(() => "0")).trim());
      ok(n > 0, `AC11: the ☰ button carries the count, ${n}` + at);
      await p.locator("header .menu-button").click(); await p.waitForTimeout(500);
      const first = p.locator(".menu-list .menu-row").first();
      ok(await first.evaluate((x) => x.classList.contains("clients-row")) && (await first.innerText()).replace(/\s+/g, " ").includes("Clients") && (await first.innerText()).includes(`Waiting for you (${n})`), "AC11: Clients is the first row of the menu ☰, with what waits: " + (await first.innerText()).replace(/\s+/g, " ") + at);
      await first.click(); await p.waitForTimeout(900);
      ok((await p.locator("header h1").innerText()).trim() === "Clients" && await p.locator(".menu-list").count() === 0, "AC11: a tap opens Clients" + at);
      await p.context().close();
    }
    // AC12: Srpski and German at 360 px
    for (const [lang, words, plate, chefT] of [
      ["sr-Latn", "Danas,Plan,Tanjir,Recepti,Istraživač,Chef", "Bar kod|Deklaracija|Novi tanjir", "Šta da jedem sada?|Šta je ostalo za danas?|Pokaži mi kako"],
      ["de", "", "Barcode|Etikett|Neuer Teller", "Was soll ich jetzt essen?|Was ist heute noch übrig?|Zeig mir, wie"]]) {
      const p = await h.open({ foods: [] });
      await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.setViewportSize({ width: 360, height: 740 }); await p.goto(h.U + "/today?coachdemo"); await p.waitForTimeout(1600);
      const got = (await navText(p)).join(",");
      ok((!words || got === words) && (await navText(p)).length === 6 && await fits(p.locator(NAVSEL)), `AC12 ${lang}: the bottom menu fits at 360: ${got}`);
      await chef.hold(p, 400, "plate");
      ok((await tiles(p, "plate")).join("|") === plate && await fits(menuOf(p, "plate")), `AC12 ${lang}: the hold on Plate fits: ${(await tiles(p, "plate")).join("|")}`);
      await p.mouse.click(30, 160); await p.waitForTimeout(300);
      await chef.hold(p, 400, "chef");
      ok((await tiles(p, "chef")).join("|") === chefT && await fits(menuOf(p, "chef")), `AC12 ${lang}: the hold on Chef fits: ${(await tiles(p, "chef")).join("|")}`);
      await p.mouse.click(30, 160); await p.waitForTimeout(300);
      await p.locator("header .menu-button").click(); await p.waitForTimeout(500);
      const badge = await p.locator("header .menu-button .badge").boundingBox();
      ok(await fits(p.locator(".menu-row.clients-row")) && badge && badge.x >= 0 && badge.x + badge.width <= 356 && badge.y >= 0, `AC12 ${lang}: Clients in the menu ☰ fits, and the ☰ count stands inside the screen`);
      await p.context().close();
    }
  } catch (e) { ok(false, "the walkthrough ran to its end: " + e.message.split("\n")[0]); }
  await h.end();
})();
