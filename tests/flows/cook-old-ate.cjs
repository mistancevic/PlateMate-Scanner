// Story DT317 (0.3.161, board DT317): Prepare it with a plate from earlier on the Plate asked about the old plate first.
// Rewritten by story DT379 (0.4.14, board Stories332; Coach Milan, Go 15 December 2026, 16:46; AC8): preparing is independent
// of my plate. With Saturday's plate on the Plate, Prepare it starts at once: no screen, no message, nothing logged, nothing
// saved. Close leads back to the recipe's page, and Saturday's plate is on the Plate as I left it, with its one line; it can
// then be put in Saturday's dinner, also after the app was closed in the middle of preparing.
const start = require("./plate157.cjs");
const PORT = "3576";
const F = (sd, n) => sd.foods.find((f) => f.name.startsWith(n));
const oldSeed = (sd) => { sd.items = [{ id: "o1", food: F(sd, "Skyr"), grams: 250, locked: false }, { id: "o2", food: F(sd, "Oats"), grams: 80, locked: false }]; sd.plateAt = "2026-11-14T19:10:00+01:00";
  sd.meals = [{ id: "r1", title: "Chicken and rice bowl", items: [{ id: "r1a", food: F(sd, "Rice"), grams: 200, locked: false }, { id: "r1b", food: F(sd, "Chicken"), grams: 190, locked: false }], portion: 390, savedAt: "2026-11-10T10:00:00Z", steps: ["Cook the rice.", "Grill the chicken.", "Put both in a bowl."] }]; };
(async () => { const h = await start(PORT); const { ok } = h; try {
  const prepare = async () => { const p = await h.open({ foods: [], seed: oldSeed }); await h.tab(p, "Recipes"); await p.locator(".recipe-tile").filter({ hasText: "Chicken and rice bowl" }).first().click(); await p.waitForTimeout(800); // changed by DT382: my plate is in My recipes too
    await p.getByRole("button", { name: "Prepare it" }).click(); await p.waitForTimeout(1500); return p; };
  // changed by DT382: my plate is in My recipes from its first food, so My recipes holds the bowl and my plate
  const none = (s) => s.feedback.filter((f) => f.status === "eaten").length === 0 && s.meals.length === 2 && !(s.later || []).length;
  const back = (s) => s.items.length === 2 && /Skyr/.test(s.items[0].food.name) && new Date(s.plateAt).getTime() === new Date("2026-11-14T19:10:00+01:00").getTime();
  let p = await prepare(), s = await h.st(p);
  ok(await p.locator(".cook-mode").count() === 1 && await p.locator(".chef-ask").count() === 0 && !/Did you eat it|was on your Plate/.test(await h.body(p)) && s.cook?.title === "Chicken and rice bowl" && none(s), "DT379 AC8: Prepare it with Saturday's plate on the Plate: the cook at once, nothing asked, logged or saved");
  await p.locator(".cook-mode").getByRole("button", { name: /Close/ }).first().click(); await p.waitForTimeout(1200);
  ok(/Chicken and rice bowl/.test(await h.main(p)) && /Prepare it/.test(await h.main(p)), "DT379 AC8: Close: back on the recipe's page");
  await h.tab(p, "Plate"); s = await h.st(p);
  ok(back(s) && none(s) && /^This plate is from yesterday, 19:10\./.test((await p.locator(".plate-since p").innerText()).trim()), "DT379 AC8: Saturday's plate as I left it, with its line");
  await p.locator(".meal-line .plan-line-pen").first().click(); await p.waitForTimeout(700);
  ok(/Sat 14/.test(await p.locator(".meal-sheet .pcal-day.on").innerText()), "Meal and day opens on the day the plate was started: Sat 14");
  await h.row(p, "Dinner", ".meal-sheet").click(); await p.waitForTimeout(1300); s = await h.st(p); const e = s.feedback.filter((f) => f.status === "eaten");
  ok(e.length === 1 && e[0].slot?.date === "2026-11-14" && e[0].slot.slotId === "dinner" && e[0].meal.items.length === 2 && await p.locator(".plate-since").count() === 0, "a tap on Dinner: the plate is in Saturday's dinner, eaten, and the line is gone");
  ok(s.cook?.title === "Chicken and rice bowl" && s.cook.stage === "make", "the cook still waits, with Go on");
  await p.context().close();
  p = await prepare(); await p.goto(h.U + "/plate"); await p.waitForTimeout(1500); s = await h.st(p);
  ok(back(s) && none(s) && await p.locator(".plate-since").count() === 1, "the app closed in the middle of preparing and opened: Saturday's plate is on the Plate");
  await p.context().close();
} catch (e) { ok(false, "walkthrough error: " + (e && e.message)); } finally { await h.end(); } })();
