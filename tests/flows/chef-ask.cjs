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
    // AC1: from Today
    await h.tab(p, "Today"); await chef.sheet(p);
    const door = p.locator(".chef-sheet .chef-askbar");
    ok(await door.evaluate((x) => x.tagName) === "BUTTON" && (await door.innerText()).trim() === "Ask Chef Mealan…" && await p.locator(".chef-sheet input").count() === 0, "AC1: Ask Chef Mealan in the sheet is a door, not a field");
    await door.click(); await p.waitForTimeout(600);
    const c1 = await chips(p);
    ok(await p.locator(".chef-sheet").count() === 0 && await p.locator(".talk-overlay").count() === 1 && await p.locator(".talk-overlay .bubble").count() === 0, "AC1: the sheet closes and the conversation opens, empty");
    ok(await p.evaluate(() => document.activeElement === document.querySelector(".talk-overlay .chat-input input")), "AC1: the cursor is in its field");
    ok(/^Swap \w+ for something lighter$/.test(c1[0]) && c1.includes("What's left today?") && c1.includes("I'm out, what do I take?"), "AC1: Today's questions: " + c1.join(" | "));
    // AC4: typing there
    const f = p.locator(".talk-overlay .chat-input input").first(); await f.fill("What's left today?"); await f.press("Enter"); await p.waitForTimeout(900);
    ok(/FROM YOUR DAY/.test(await p.locator(".bubble.mealan").last().innerText().catch(() => "")), "AC4: a question typed there is answered as in the conversation");
    // AC5: Close and Back
    await p.locator(".talk-overlay").getByRole("button", { name: "Close" }).first().click(); await p.waitForTimeout(400);
    ok(await p.locator(".talk-overlay").count() === 0 && await p.locator(".chef-sheet").count() === 0 && /\/today$/.test(p.url()), "AC5: Close: back on Today, the sheet closed");
    // AC2: from Plan
    await h.tab(p, "Plan"); await chef.open(p);
    const c2 = await chips(p);
    ok(c2[0] === "Fill today" && /Back to the plan/.test(await p.locator(".talk-overlay .chat-head").innerText()), "AC2: from Plan, Fill today first and Back to the plan: " + c2.join(" | "));
    await p.goBack(); await p.waitForTimeout(500);
    ok(await p.locator(".talk-overlay").count() === 0 && /\/plan$/.test(p.url()), "AC5: Back: Plan again");
    // AC3: from Recipes, Explorer, the Plate and a page of the menu
    for (const t of ["Recipes", "Explorer"]) {
      await h.tab(p, t); await chef.open(p);
      ok(await p.locator(".talk-overlay").count() === 1 && (await chips(p)).length >= 1, `AC3: from ${t} the conversation opens with its questions: ${(await chips(p)).join(" | ")}`);
      await p.goBack(); await p.waitForTimeout(500);
    }
    await chef.toPlate(p); await chef.open(p);
    ok(await p.locator(".talk-overlay").count() === 1 && /\/plate$/.test(p.url()), "AC3: from the Plate the conversation opens over the Plate");
    await p.goBack(); await p.waitForTimeout(500);
    await p.goto(h.U + "/me/goal"); await p.waitForTimeout(1200); await chef.open(p);
    ok(await p.locator(".talk-overlay").count() === 1, "AC3: from a page of the menu too");
    await p.goBack(); await p.waitForTimeout(600);
    ok(await p.locator(".talk-overlay").count() === 0 && /Goal/.test(await p.locator(".menu-title").innerText().catch(() => "")), "AC5: Back: the Goal page is there again");
    // AC6: the same sheet, at 360 by 740, in the three languages
    for (const lang of ["en", "sr-Latn", "de"]) {
      await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.setViewportSize({ width: 360, height: 740 }); await p.goto(h.U + "/today"); await p.waitForTimeout(1400);
      await chef.sheet(p);
      const s = p.locator(".chef-sheet");
      const n = await s.evaluate((x) => x.querySelectorAll(".chef-tile").length + x.querySelectorAll(".chef-askbar").length + x.querySelectorAll(".chef-how").length);
      const fit = await s.evaluate((x) => x.scrollHeight <= x.clientHeight + 1 && [...x.querySelectorAll("*")].every((e) => e.getBoundingClientRect().right <= innerWidth + 0.5));
      ok(n === 7 && fit, `AC6 ${lang}: five starts, Ask and Show me how; it fits 360 by 740 and does not scroll`);
      await s.locator(".chef-askbar").click(); await p.waitForTimeout(600);
      ok(await p.locator(".talk-overlay").count() === 1 && (await chips(p)).length >= 2, `AC1 ${lang}: the door opens the conversation with its questions`);
      await p.goBack(); await p.waitForTimeout(400);
    }
  } catch (e) { ok(false, "the walkthrough ran to its end: " + e.message.split("\n")[0]); }
  await h.end();
})();
