// DT380 (0.4.16, board Stories334; Coach Milan 16 December 2026, Go 07:07; product model 3.5, R11): From My recipes in Add
// foods. One serving of a recipe of mine stands next to my foods, on the same plate. AC1 to AC11, at 390 and at 360 in Srpski
// and German, with the app closed and opened after a recipe is added. Run: node tests/flows/recipe-next.cjs (needs dist)
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Put it on the Plate left the page of a recipe opened from Recipes; the recipe goes on the Plate from a slot of Today (on-plate.cjs).
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): a plate with steps stored by 0.4.19 opens in Recipe builder, a screen of its own.
const PORT = "3672";
const doneMeal = require("./done-meal.cjs"); // DT383: the sheet stays open after a tap; Done closes it
const start = require("./plate157.cjs"), more = require("./more.cjs");
(async () => {
  const h = await start(PORT), { ok } = h, jpg = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="; // a small picture: the account copy holds 50 KB
  const seed = (x = {}) => (sd) => { const F = (n) => sd.foods.find((f) => f.name.startsWith(n)), mk = (id, name, calories, protein, fats, carbs) => ({ ...F("Greek"), id, name, brand: "", calories, protein, fats, carbs, fiber: 1, photo: undefined });
    const cuc = mk("f-cuc", "Cucumber", 15, 0.7, 0.1, 2.2), oil = mk("f-oil", "Olive oil", 884, 0, 100, 0), len = mk("f-len", "Lentils, cooked", 116, 9, 0.4, 20);
    sd.foods = [...sd.foods, cuc, oil, len]; const it = (id, l) => l.map(([f, g], i) => ({ id: id + i, food: f, grams: g, locked: false }));
    const tz = { id: "m-tz", title: "Tzatziki", items: it("t", [[F("Greek"), 400], [cuc, 200], [oil, 20]]), portion: 155, makes: { n: 4, unit: "portions" }, steps: ["Grate.", "Mix."], savedAt: "2026-11-12T10:00:00Z" };
    sd.meals = x.none ? [] : [{ id: "m-ov", title: "Overnight oats", items: it("o", [[F("Oats"), 120], [F("Milk"), 300]]), portion: 420, steps: ["Mix."], savedAt: "2026-11-04T10:00:00Z" },
      { ...tz }, { id: "m-dr", title: "Salmon with rice", items: it("s", [[F("Salmon"), 160], [F("Rice"), 200]]), portion: 360, draft: true, savedAt: "2026-11-02T10:00:00Z" },
      { id: "m-le", title: "Lentil soup", items: it("l", [[len, 500], [oil, 20]]), portion: 173, makes: { n: 3, unit: "portions" }, steps: ["Simmer."], savedAt: "2026-11-10T10:00:00Z", photos: [jpg], cover: 0 },
      { ...tz, id: "m-co", title: "The coach's dip", from: "coach", savedAt: "2026-11-13T10:00:00Z" }];
    sd.items = x.empty ? [] : it("p", [[F("Chicken breast"), 150], [F("Rice"), 180], ...(x.oil ? [[oil, 10]] : [])]); sd.title = x.title ?? ""; sd.plateAt = "2026-11-15T11:50:00.000Z";
    if (x.soup) { const m = sd.meals.find((y) => y.id === "m-le"); sd.items = m.items.map((i) => ({ ...i, id: "k" + i.id })); sd.title = m.title; sd.steps = m.steps; sd.makes = m.makes; sd.fromRecipe = m.id; } };
  const open = async (x, lang = "en", W = 390) => { const p = await h.open({ foods: [], time: "2026-11-15T13:05:00+01:00", seed: seed(x) }); await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.setViewportSize({ width: W, height: 844 }); await p.goto(h.U + "/plate"); await p.waitForTimeout(1300); return p; };
  const row = (p, id) => p.locator(`.recipes-box [data-recipe="${id}"]`), clean = (s) => s.replace(/\s+/g, " ").trim();
  const kcal = async (p) => Number((await p.locator(".pd-card .rd-rows b").first().textContent()).replace(/\D/g, ""));
  const foods = async (p) => (await h.st(p)).items.filter((i) => !i.dish).map((i) => [i.id, i.food.name, i.grams]);
  const dishes = async (p) => (await h.st(p)).items.filter((i) => i.dish).map((i) => [i.food.name, i.grams, i.dish.id, i.dish.n, i.dish.of]);
  const toList = async (p) => { await more(p, "mp"); await p.locator(".way-recipes").click(); await p.waitForTimeout(400); };
  const asksOil = (p) => p.locator("main").getByText(/is an ingredient, not a food/).count();
  try {
    let p = await open({});
    // ---- AC1 ----
    await more(p, "mp"); const ways = (await p.locator(".add-more .add-ways button").allTextContents()).map(clean);
    ok(ways.join("|") === "Photo of a meal or a pack|From my past meals|From My recipes", "AC1: + Add foods: the third row stands under From my past meals: " + ways.join(" | "));
    // ---- AC2 ----
    await p.locator(".way-recipes").click(); await p.waitForTimeout(400);
    const names = (await p.locator(".recipes-box .row-text > b").allTextContents()); ok(names.join("|") === "Tzatziki|Lentil soup|Overnight oats|Salmon with rice", "AC2: my recipes, newest first, the Draft too, the coach's not: " + names.join(" | "));
    const lines = (await p.locator(".recipes-box .row-text > small").allTextContents()).map(clean);
    ok(lines[0] === "125 kcal · PD 8.3 · 1 of 4" && /^\d+ kcal · PD \d+\.\d · 1 of 3$/.test(lines[1]) && /^\d+ kcal · PD \d+\.\d$/.test(lines[2]) && / · Meal$/.test(lines[3]), "AC2: one serving's kcal and PD, how many it makes; changed by DT401: Meal where a Draft was: " + lines.join(" | "));
    ok(await row(p, "m-le").locator("img.meal-thumb").count() === 1 && await row(p, "m-tz").locator(".recipe-tile-blank").count() === 1, "AC2: each with its picture, the knife and fork without one");
    const r = await row(p, "m-tz").boundingBox(), b = await row(p, "m-tz").locator(".row-add").boundingBox(); ok(clean(await row(p, "m-tz").locator(".row-add").textContent()) === "Add" && r.x + r.width - (b.x + b.width) < 12 && b.height >= 32, "AC2: + Add on the right");
    // ---- AC3, AC4 ----
    const before = await h.st(p), mine = await foods(p), k0 = await kcal(p);
    await row(p, "m-tz").locator(".row-add").click(); await p.waitForTimeout(500);
    ok(JSON.stringify(await dishes(p)) === JSON.stringify([["Greek yogurt 2%", 100, "m-tz", 1, 4], ["Cucumber", 50, "m-tz", 1, 4], ["Olive oil", 5, "m-tz", 1, 4]]), "AC3: one serving of the four: " + JSON.stringify(await dishes(p)));
    ok(await p.locator(".plate-card .dish-row").count() === 1 && /Tzatziki/.test(await p.locator(".dish-row").textContent()) && clean(await p.locator(".dish-portions").textContent()) === "−1 of 4+", "AC3: it stands as one line, Tzatziki, − 1 of 4 +");
    ok(Math.abs((await kcal(p)) - k0 - 125) <= 1, `AC3: the PD card counts it: ${k0} and 125 is ${await kcal(p)} kcal`);
    let s = await h.st(p); ok(JSON.stringify(await foods(p)) === JSON.stringify(mine) && s.plateAt === before.plateAt, "AC4: my foods stay as they were, on the same plate");
    ok(s.meals.length === before.meals.length && !s.oldPlate && await p.getByRole("button", { name: /Put them together/ }).count() === 0 && await p.locator("[role=dialog]").count() === 0, "AC4: no Draft saved, no message, nothing asked");
    ok(await p.locator(".recipes-box").count() === 1, "the box stays open for the next one");
    // ---- AC9 ----
    ok(await asksOil(p) === 0, "AC9: Chef Mealan does not question the olive oil inside the Tzatziki");
    // ---- closed and opened ----
    await p.close(); p = await (async () => { const c = h.b.contexts().at(-1), q = await c.newPage(); await q.goto(h.U + "/plate"); await q.waitForTimeout(1400); return q; })();
    ok((await dishes(p)).length === 3 && (await foods(p)).length === 2 && await p.locator(".dish-row").count() === 1, "the app closed and opened: chicken, rice and one serving of Tzatziki are there");
    // ---- AC5, AC8 ----
    await toList(p); const on = row(p, "m-tz").locator(".row-add"); ok(clean(await on.textContent()) === "✓ On plate" && await on.getAttribute("aria-label") === "Take Tzatziki off the plate", "AC5: its row says ✓ On plate");
    await p.locator(".dish-portions button").last().click(); await p.waitForTimeout(300); ok((await dishes(p))[0][1] === 200 && clean(await p.locator(".dish-portions b").textContent()) === "2 of 4", "AC8: + on the plate makes it two servings");
    await on.click(); await p.waitForTimeout(400); ok((await dishes(p)).length === 0 && JSON.stringify(await foods(p)) === JSON.stringify(mine) && clean(await on.textContent()) === "Add", "AC5: a tap takes it off again, my foods stay as they were");
    const tz = (x) => JSON.stringify(x.meals.find((m) => m.id === "m-tz")); ok(tz(await h.st(p)) === tz(before), "AC8: Tzatziki in My recipes has not changed");
    // ---- AC6 ----
    await row(p, "m-dr").locator(".row-add").click(); await p.waitForTimeout(400); ok(clean(await p.locator(".dish-portions b").textContent()) === "1 of 1" && await p.locator(".dish-row").count() === 1, "AC6: a recipe for one stands as one line, 1 of 1");
    await row(p, "m-le").locator(".row-add").click(); await p.waitForTimeout(400); ok(await p.locator(".dish-row").count() === 2, "two recipes next to my foods, two lines");
    // ---- AC7 ----
    await p.locator(".recipes-box input").fill("soup"); await p.waitForTimeout(300); ok((await p.locator(".recipes-box .row-text > b").allTextContents()).join() === "Lentil soup", "AC7: soup finds Lentil soup only");
    await p.locator(".recipes-box .past-back").click(); await p.waitForTimeout(300); ok(await p.locator(".recipes-box").count() === 0 && await p.locator(".add-more .plate-search").count() === 1, "AC7: All foods goes back to the foods");
    await p.context().close();
    // ---- AC4: a plate with a name, a meal and a day ----
    for (const [meal, state] of [["Breakfast", "eaten"], ["Lunch", "planned"]]) { // 13:05: breakfast has passed, lunch is ahead
      p = await open({ title: "My meal" }); await p.locator(".meal-line .plan-line-pen").click(); await p.waitForTimeout(500); await h.row(p, meal, ".meal-line-open").click(); await p.waitForTimeout(900); await doneMeal(p);
      const s0 = await h.st(p), line0 = await h.line(p), where = async () => { const x = await h.st(p), pl = JSON.stringify(await h.plan(p)); return { eaten: x.feedback.filter((f) => f.status === "eaten").map((f) => f.meal.items.length), planned: /"title":"My meal"/.test(pl) && /Cucumber/.test(pl) }; }, w0 = await where();
      await toList(p); await row(p, "m-tz").locator(".row-add").click(); await p.waitForTimeout(900); s = await h.st(p); const w1 = await where(), line1 = await h.line(p);
      ok(s.title === "My meal" && line1.split(" ").slice(0, 2).join(" ") === line0.split(" ").slice(0, 2).join(" ") && JSON.stringify([s.pick, s.recorded?.cardId, s.plannedAt?.slotId]) === JSON.stringify([s0.pick, s0.recorded?.cardId, s0.plannedAt?.slotId]) && (s.recorded || s.plannedAt || s.pick) && !s.oldPlate && s.meals.length === s0.meals.length, `AC4: in ${meal}: the name, the meal and the day stay: ${line1}`);
      ok(state === "eaten" ? w0.eaten.includes(2) && w1.eaten.includes(5) && w1.eaten.length === w0.eaten.length : w1.planned, `AC4: the ${state} meal in the day has the recipe's foods too: ${JSON.stringify(w0)} then ${JSON.stringify(w1)}`);
      if (state === "eaten") await p.context().close();
    }
    await p.context().close();
    // ---- AC9: oil of its own is still questioned ----
    p = await open({ oil: true }); ok(await asksOil(p) >= 1, "AC9: olive oil added alone is still questioned"); await toList(p); await row(p, "m-tz").locator(".row-add").click(); await p.waitForTimeout(500); ok(await asksOil(p) === 1, "AC9: and only that one, with Tzatziki next to it"); await p.context().close();
    // ---- AC10, an empty plate, Recipe builder ----
    p = await open({ none: true }); await more(p, "mp"); ok(await p.locator(".way-past").count() === 1 && await p.locator(".way-recipes").count() === 0, "AC10: nothing in My recipes: no third row"); await p.context().close();
    p = await open({ empty: true }); ok(await p.locator(".add-box .way-past").count() === 1 && await p.locator(".add-box .way-recipes").count() === 1, "changed by DT383: an empty plate offers every way, From My recipes too"); await p.context().close();
    p = await open({ soup: true }); await p.goto(h.U + "/recipe-builder"); await p.waitForTimeout(1300); await more(p, "mp"); ok(await p.locator(".rb-steps").count() === 1 && await p.locator(".way-past").count() === 1 && await p.locator(".way-recipes").count() === 0, "must not change: Recipe builder, a plate with steps, has no third row"); await p.context().close();
    // ---- From Recipes: a plate of its own, as before ----
    p = await open({}); await p.goto(h.U + "/my-recipes/m-tz"); await p.waitForTimeout(1200); await require("./on-plate.cjs")(p, { keep: true });
    ok(await p.getByRole("button", { name: /Put them together/ }).count() === 1, "must not change: from Recipes it starts a plate of its own, with Put them together"); await p.getByRole("button", { name: /Put them together/ }).click(); await p.waitForTimeout(900);
    ok(await p.locator(".dish-row").count() === 1 && await asksOil(p) === 0, "AC9: put together, the oil is not questioned either"); await p.context().close();
    // ---- AC11 ----
    for (const [lang, way, find, add] of [["sr-Latn", "Iz mojih recepata", "Pretraži moje recepte", "Dodaj"], ["de", "Aus meinen Rezepten", "Meine Rezepte suchen", "Hinzufügen"]]) {
      p = await open({}, lang, 360); await more(p, "mp"); const wb = clean(await p.locator(".way-recipes").textContent()); await p.locator(".way-recipes").click(); await p.waitForTimeout(400); await row(p, "m-tz").locator(".row-add").click(); await p.waitForTimeout(400);
      const cut = await p.evaluate(() => [...document.querySelectorAll(".recipes-box *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && getComputedStyle(e).overflow !== "visible" || e.getBoundingClientRect().right > innerWidth - 17).map((e) => e.className + ":" + e.textContent.slice(0, 20)));
      ok(wb === way && await p.locator(".recipes-box input").getAttribute("placeholder") === find && clean(await row(p, "m-le").locator(".row-add").textContent()) === add && cut.length === 0 && await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `AC11: ${lang}, 360 px: ${wb}, ${find}; every row fits, no line is cut` + cut.join("; ")); await p.context().close();
    }
  } catch (e) { ok(false, "stopped: " + e.message); }
  await h.end();
})();
