// Story DT376 (0.4.12, board Stories330; Coach Milan, Go 14 December 2026, 09:58; product model 3.3): a recipe says what it
// gives me for my goal. A recipe's Makes is its cook's count, the same for everyone. Under it, on the recipe's page and on
// the Plate's Steps card, one calculated line: For your goal: 3 servings, about 585 g each. My day of 2,000 kcal over three
// meals is about 667 kcal a meal; the sarma's 1,725 kcal is 3 of them, and 1,750 g over 3 is about 585 g. Someone with
// 2,800 kcal a day reads 2 servings, about 875 g each, from the same recipe. No goal: no line. Nothing is stored: the
// recipe is the same after the app closes and opens. AC1 to AC8 at 390 and 360 px; Srpski and German at 360 px.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Edit recipe opens Recipe builder: Makes is the last line of the foods, a count with a pen (it was the field Makes [8] of the Steps card), and an amount changed there is saved in the recipe.
const start = require("./plate157.cjs");
const fs = require("node:fs"), path = require("node:path");
const SEED = JSON.parse(fs.readFileSync(path.join(__dirname, "seed.json"), "utf8"));
const ref = (id, name, kcal, protein, fats, carbs) => ({ id, name, brand: "", basis: "100g", calories: kcal, protein, fats, carbs, fiber: 0, readyToEat: false, source: "Reference table", notes: "", reviewedAt: "2026-10-01T08:00:00Z" });
const recipe = (id, title, n, rows) => ({ id, title, savedAt: "2026-10-01T08:00:00Z", makes: { n, unit: "portions" }, portion: 219,
  items: rows.map(([food, g], i) => ({ id: id + i, food, grams: g, locked: true })),
  steps: ["Soften the leaves in hot water.", "Mix the filling.", "Roll and simmer for an hour."] });
const sarma = () => recipe("sarma", "Sarma", 8, [[ref("cab", "Cabbage, raw", 25, 1.3, 0.1, 3.3), 800], [ref("min", "Beef mince, 15 % fat, raw", 215, 18.6, 15, 0), 500], [SEED.foods.find((x) => x.name === "Rice, cooked"), 300], [ref("oni", "Onion, raw", 40, 1.1, 0.1, 7.6), 150]]);
// a small dish: 600 kcal and 480 g, less than a meal
const small = () => recipe("small", "Mince and rice", 2, [[ref("min", "Beef mince, 15 % fat, raw", 215, 18.6, 15, 0), 220], [SEED.foods.find((x) => x.name === "Rice, cooked"), 260]]);
(async () => {
  const h = await start(3653); const { ok } = h;
  const goals = (kcal, protein) => (s) => { s.meals = [sarma(), small()]; s.goals = { ...s.goals, calories: kcal, protein, fats: Math.round((kcal * 0.3) / 9), carbs: Math.round((kcal * 0.45) / 4) }; };
  const page = async (p, title = "Sarma") => { await p.goto(h.U + "/my-recipes"); await p.waitForTimeout(1300); await p.getByText(title, { exact: true }).last().click(); await p.waitForTimeout(900); };
  const line = (p, sel) => p.locator(sel).innerText().then((s) => s.trim()).catch(() => "");
  const saved = async (p) => JSON.stringify((await h.st(p)).meals.map((m) => [m.id, m.makes, m.items.map((i) => [i.food.name, i.grams])]));
  try {
    for (const W of [390, 360]) {
      const at = ` (${W})`;
      let p = await h.open({ foods: [], seed: goals(2000, 140) });
      if (W === 360) await p.setViewportSize({ width: 360, height: 740 });
      const before = await saved(p);
      // AC1, AC4: the page
      await page(p);
      ok(await line(p, ".rq-goal") === "For your goal: 3 servings, about 585 g each", "AC1: the sarma's page says " + await line(p, ".rq-goal") + at);
      const last = (await p.locator(".rq-foods .rq-makes-line > *").allInnerTexts()).map((s) => s.trim());
      ok(last[0] === "Makes 8 servings" && last[1] === "Your count" && last[2] === "For your goal: 3 servings, about 585 g each" && await p.locator(".rq-label").count() === 0, "AC1, AC4, changed by DT385 AC17: it stands under Makes 8 servings, the last lines of Foods: " + last.join(" | ") + at);
      ok(await p.locator(".rq-goal").evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= innerWidth), "AC1: the line fits" + at);
      // AC5: a recipe smaller than my meal
      await page(p, "Mince and rice");
      ok(/^For your goal: 1 serving, about 480 g$/.test(await line(p, ".rq-goal")), "AC5: a small recipe says " + await line(p, ".rq-goal") + at);
      // AC2, AC4: the Plate's Steps card
      await page(p);
      await p.getByRole("button", { name: "Edit recipe" }).click(); await p.waitForTimeout(1300);
      // changed by DT356 (0.4.38): Makes is the selector on top of the PD block, and this line stands at the end of the numbers
      const PO = require("./portions.cjs"); await p.locator(".letters-row").click(); await p.waitForTimeout(400);
      ok(await line(p, ".ps-goal") === "For your goal: 3 servings, about 585 g each", "AC2: Recipe builder says " + await line(p, ".ps-goal") + at);
      ok((await PO.card(p)).one[0] === "216" && await p.locator(".ps-makes input").count() === 0 && await PO.says(p) === "8 servings, Your count", "AC4: 8 servings and one of them, 216 kcal, are as before; no new field" + at);
      // AC2: it follows the foods: the mince from 500 g to 1,000 g
      await require("./edit-on-plate.cjs").grams(p, "Beef mince", 1000); await p.waitForTimeout(700);
      ok(await line(p, ".ps-goal") === "For your goal: 4 servings, about 565 g each", "AC2: with 1,000 g of mince it says " + await line(p, ".ps-goal") + at);
      // AC7: nothing stored: the recipe is the same after the app closes and opens
      await p.reload(); await p.waitForTimeout(1500);
      { const want = JSON.parse(before); want[0][2] = want[0][2].map(([n, g]) => [n, /^Beef mince/.test(n) ? 1000 : g]); const raw = JSON.stringify((await h.st(p)).meals);
        ok(await saved(p) === JSON.stringify(want) && !/"(goal|forGoal|forYourGoal)[^"]*":/.test(raw), "AC7: after the app closes and opens the recipe has my 1,000 g of mince and still makes 8; nothing of the goal is stored" + at); }
      await p.context().close();
      // AC3: someone else's goal
      p = await h.open({ foods: [], seed: goals(2800, 180) });
      if (W === 360) await p.setViewportSize({ width: 360, height: 740 });
      await page(p);
      ok(await line(p, ".rq-goal") === "For your goal: 2 servings, about 875 g each" && /^Makes 8 servings/.test(await line(p, ".rq-makes-line b")), "AC3: with 2,800 kcal a day: " + await line(p, ".rq-goal") + "; the recipe still makes 8" + at);
      await p.context().close();
      // AC6: no goal, no line
      p = await h.open({ foods: [], seed: (s) => { s.meals = [sarma()]; } });
      // the person takes the goal away: no goal and no numbers for the day
      await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); s.goals = { calories: null, protein: null, fats: null, carbs: null, fiber: null }; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); localStorage.removeItem("chefmealan-goal"); });
      await p.goto(h.U + "/my-recipes"); await p.waitForTimeout(1300);
      { const no = p.getByRole("button", { name: "Not now" }); if (await no.count()) { await no.first().click(); await p.waitForTimeout(900); } }
      await p.getByText("Sarma", { exact: true }).last().click(); await p.waitForTimeout(900);
      const day = await p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).goals.calories);
      ok(day === null && await p.locator(".rq-goal").count() === 0 && /^Makes 8 servings/.test(await line(p, ".rq-makes-line b")), "AC6: no goal set: no line; the page is as before" + at);
      await p.getByRole("button", { name: "Edit recipe" }).click(); await p.waitForTimeout(1200);
      await p.locator(".letters-row").click().catch(() => {}); await p.waitForTimeout(400); ok(await p.locator(".ps-goal").count() === 0 && await p.locator(".rd-many").count() === 1, "AC6: no line in Recipe builder either" + at);
      await p.context().close();
    }
    // AC8: Srpski and German at 360 px
    for (const [lang, text, edit] of [["sr-Latn", "Za tvoj cilj: 3 porcije, oko 585 g svaka", "Uredi recept"], ["de", "Für dein Ziel: 3 Portionen, je etwa 585 g", "Rezept bearbeiten"]]) {
      const p = await h.open({ foods: [], seed: goals(2000, 140) });
      await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.setViewportSize({ width: 360, height: 740 });
      await page(p);
      ok(await line(p, ".rq-goal") === text && await p.locator(".rq-goal").evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= innerWidth), `AC8 ${lang}: the page says ${await line(p, ".rq-goal")}, and it fits`);
      await p.locator("button").filter({ hasText: edit }).first().click(); await p.waitForTimeout(1300); await p.locator(".letters-row").click(); await p.waitForTimeout(400);
      ok(await line(p, ".ps-goal") === text && await p.locator(".ps-goal").evaluate((e) => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= innerWidth), `AC8 ${lang}: Recipe builder says ${await line(p, ".ps-goal")}, and it fits`);
      await p.context().close();
    }
  } catch (e) { ok(false, "the walkthrough ran to its end: " + e.message.split("\n")[0]); }
  await h.end();
})();
