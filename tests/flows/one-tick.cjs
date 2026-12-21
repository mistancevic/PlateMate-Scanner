// Story B149 (0.3.161, board B149; Coach Milan, Go 18 November 19:13): a chosen choice shows one tick, the one its look
// draws. The tick that was written into the words is gone: on the pot question of the photo screen, on Good for of a
// recipe's page, and, found while building, on Did you eat it? of the read (the same chip, the same two ticks).
// The checks name the acceptance criteria of the board (B149 AC1, AC2) and the third place (AC3).
// Changed by DT371 (0.4.5, board Stories323): Meal and day on a plate you build is a sheet that closes by itself after a tap; close-meal.cjs closes the sheet or edit mode, whichever is open.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Good for left the recipe's page (AC12), so its chips are not looked at any more; the ticks of the read stay.
const closeMeal = require("./close-meal.cjs");
const start = require("./plate157.cjs");
const PORT = "3573";
const F = (sd, n) => sd.foods.find((f) => f.name.startsWith(n));
(async () => { const h = await start(PORT); const { ok } = h; try {
  const ticks = (p, sel) => p.evaluate((sel) => [...document.querySelectorAll(sel)].map((e) => ({ text: e.textContent.trim(), written: (e.textContent.match(/✓/g) || []).length, look: (getComputedStyle(e, "::before").content.match(/✓/g) || []).length })), sel);
  // AC1: the pot question on the photo screen
  let p = await h.open({ foods: [] });
  await p.unroute("**/api/plate-look"); await p.route("**/api/plate-look", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ vessel: "pot", course: "main" }) }));
  await h.toCam(p); await p.locator("#camera-shutter-button").click(); await p.waitForTimeout(700); await p.locator(".cam-analyze").click(); await p.waitForTimeout(1800);
  let t = await ticks(p, ".pa-share .pa-opt.on");
  ok(t.length === 1 && t[0].written === 0 && t[0].look === 1, "B149 AC1: a photo of a pot: the chosen answer shows one tick: " + JSON.stringify(t));
  const other = p.locator(".pa-share .pa-opt:not(.on)").first(); const name = (await other.innerText()).trim(); await other.click(); await p.waitForTimeout(300);
  t = await ticks(p, ".pa-share .pa-opt.on");
  ok(t.length === 1 && t[0].text === name && t[0].written === 0 && t[0].look === 1, "B149: a tap chooses the other answer, as before, with one tick: " + JSON.stringify(t));
  await p.context().close();
  // AC3: Did you eat it? on the read, with dinner set
  p = await h.open({ foods: [] }); await h.toPhoto(p, false);
  await p.locator(".meal-line .plan-line-pen").click(); await p.waitForTimeout(300);
  await p.locator(".meal-line-open .pcal-row").filter({ hasText: "Dinner" }).first().click(); await p.waitForTimeout(400);
  await closeMeal(p); await p.waitForTimeout(300);
  await h.readIt(p);
  await p.locator(".rv-eat .pa-opt").filter({ hasText: "All of it" }).click(); await p.waitForTimeout(300);
  t = await ticks(p, ".rv-eat .pa-opt.on");
  ok(t.length === 1 && t[0].text === "All of it" && t[0].written === 0 && t[0].look === 1, "B149 AC3: Did you eat it? on the read: All of it shows one tick: " + JSON.stringify(t));
  await p.context().close();
  // AC2 was Good for on a recipe's page: DT385 AC12 took it off the page
  p = await h.open({ foods: [], seed: (sd) => { sd.meals = [{ id: "r1", title: "Chicken and rice bowl", items: [{ id: "r1a", food: F(sd, "Rice"), grams: 200, locked: false }, { id: "r1b", food: F(sd, "Chicken"), grams: 190, locked: false }], portion: 390, savedAt: "2026-11-10T10:00:00Z", steps: ["Cook the rice.", "Grill the chicken.", "Put both in a bowl."] }]; } });
  await h.tab(p, "Recipes"); await p.locator(".recipe-tile").first().click(); await p.waitForTimeout(800);
  ok(await p.locator(".rq").count() === 1 && await p.locator(".rq-goodfor").count() === 0, "B149 AC2, changed by DT385 AC12: no Good for, so no chips with ticks on the page");
  // the slot I pick in the sheet Plan it: one tick
  await p.locator(".rq .plan-block").click(); await p.waitForTimeout(500); await p.locator(".meal-sheet button.slot-open").last().click(); await p.waitForTimeout(500);
  const sheet = await p.locator(".meal-sheet").innerText(); ok((sheet.match(/✓/g) ?? []).length <= 1, "B149: the sheet Plan it on the page shows no slot with two ticks");
} catch (e) { ok(false, "walkthrough error: " + (e && e.message)); } finally { await h.end(); } })();
