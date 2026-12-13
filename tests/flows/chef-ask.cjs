// Changed by DT377 (0.4.11): the door is a tap on Chef in the bottom menu; the sheet is gone.
// Story DT374 (0.4.4, rows DT370.8 and DT370.9 of board Stories322; Coach Milan, Go 11 December 2026, 18:52): Ask Chef Mealan in
// the Chef's sheet is a door. A tap closes the sheet and opens the conversation over the page I am on, empty, the cursor in
// its field, with that page's questions, as the round button of 0.4.2 did. AC1 to AC6 at 390 and 360 px.
const start = require("./plate157.cjs");
const chef = require("./chef.cjs");
(async () => {
  const h = await start(3642); const { ok } = h;
  const planned = { "2026-11-15": { dinner: { title: "Chicken, rice and greens", kcal: 640, protein: 52, source: "mine" } } };
  const chips = async (p) => (await p.locator(".talk-overlay .chips-start button").allInnerTexts()).map((s) => s.trim());
  try {
    const p = await h.open({ foods: [], planned });
    // Changed by DT377 (0.4.11, board Stories329): the sheet is gone; a tap on Chef in the bottom menu is the door, as the
    // round button of 0.4.2 was. The conversation opens over the page, empty, with that page's questions and its field.
    // AC1: from Today
    await h.tab(p, "Today"); await chef.open(p);
    const c1 = await chips(p);
    ok(await p.locator(".chef-sheet").count() === 0 && await p.locator(".talk-overlay").count() === 1 && await p.locator(".talk-overlay .bubble").count() === 0, "AC1, DT377 AC3: a tap on Chef opens the conversation, empty, no sheet");
    ok(await p.locator(".talk-overlay .chat-input input").count() >= 1, "AC1: with its field to ask");
    ok(/^Swap \w+ for something lighter$/.test(c1[0]) && c1.includes("What's left today?") && c1.includes("I'm out, what do I take?"), "AC1: Today's questions: " + c1.join(" | "));
    // AC4: typing there
    const f = p.locator(".talk-overlay .chat-input input").first(); await f.fill("What's left today?"); await f.press("Enter"); await p.waitForTimeout(900);
    ok(/FROM YOUR DAY/.test(await p.locator(".bubble.mealan").last().innerText().catch(() => "")), "AC4: a question typed there is answered as in the conversation");
    // AC5: Close and Back
    await p.locator(".talk-overlay").getByRole("button", { name: "Close" }).first().click(); await p.waitForTimeout(400);
    ok(await p.locator(".talk-overlay").count() === 0 && /\/today$/.test(p.url()), "AC5: Close: back on Today");
    // AC2: from Plan
    await h.tab(p, "Plan"); await chef.open(p);
    const c2 = await chips(p);
    ok(c2[0] === "Fill today" && /Back to the plan/.test(await p.locator(".talk-overlay .chat-head").innerText()), "AC2: from Plan, Fill today first and Back to the plan: " + c2.join(" | "));
    await p.goBack(); await p.waitForTimeout(500);
    ok(await p.locator(".talk-overlay").count() === 0 && /\/plan$/.test(p.url()), "AC5: Back: Plan again");
    // AC3: from Recipes, Explorer and a page of the menu
    for (const t of ["Recipes", "Explorer"]) {
      await h.tab(p, t); await chef.open(p);
      ok(await p.locator(".talk-overlay").count() === 1 && (await chips(p)).length >= 1, `AC3: from ${t} the conversation opens with its questions: ${(await chips(p)).join(" | ")}`);
      await p.goBack(); await p.waitForTimeout(500);
    }
    // the empty Plate decides, as on 0.4.2 (DT308.3): the conversation over it, or the Chef's line on the Plate
    await chef.toPlate(p); await chef.NAV(p, "chef").click(); await p.waitForTimeout(700);
    ok(/\/plate$/.test(p.url()) && (await p.locator(".talk-overlay").count() === 1 || await p.locator(".pc-sheet, .pc-back").count() >= 1), "AC3: on the empty Plate a tap on Chef opens him over the Plate, as the round button of 0.4.2 did (DT308.3)");
    if (await p.locator(".talk-overlay").count()) { await p.goBack(); await p.waitForTimeout(500); } else { await p.locator(".pc-head button").last().click().catch(() => {}); await p.waitForTimeout(400); }
    await p.goto(h.U + "/me/goal"); await p.waitForTimeout(1200); await chef.open(p);
    ok(await p.locator(".talk-overlay").count() === 1, "AC3: from a page of the menu too");
    await p.goBack(); await p.waitForTimeout(600);
    ok(await p.locator(".talk-overlay").count() === 0 && /Goal/.test(await p.locator(".menu-title").innerText().catch(() => "")), "AC5: Back: the Goal page is there again");
    // AC6: at 360 by 740, in the three languages
    for (const lang of ["en", "sr-Latn", "de"]) {
      await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.setViewportSize({ width: 360, height: 740 }); await p.goto(h.U + "/today"); await p.waitForTimeout(1400);
      await chef.open(p);
      ok(await p.locator(".talk-overlay").count() === 1 && (await chips(p)).length >= 2, `AC1 ${lang}: a tap on Chef opens the conversation with its questions`);
      await p.goBack(); await p.waitForTimeout(400);
    }
  } catch (e) { ok(false, "the walkthrough ran to its end: " + e.message.split("\n")[0]); }
  await h.end();
})();
