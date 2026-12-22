// A dinner with Chef Mealan, from an empty Plate to the saved recipe (0.2.87, canvas Page 2, board Stories58, DT87 to DT90;
// Milan 24 October 11:37 to 12:12: making a recipe together with Chef Mealan is broken). 18:30, Maintain at 2,800 kcal, kitchens
// Balkan, Italian and Mediterranean, one food added: chicken breast, cooked, 150 g. No AI in the walkthroughs: Chef Mealan's two
// answers are fixed stand-ins written to the prompts. Checked: Fit to my target with the hat, the line on an empty plate, a
// cook's words, How to make it with steps at the plate's amounts, As the steps say, and a recipe that keeps its steps, says who
// made it and has its kitchen. Then the name: a dish from another recipe, named by you, is saved as a recipe of its own.
// DT91 (0.2.88, board Stories59): the dinner lands in its range (840 to 1,026 kcal), the penne stays a normal portion (110 g
// dry at most) and the other foods grow with it, the potato dinner fits, the bulgur bowl that cannot is shown with why, the
// herbs come as For cooking, not counted, and the cooked chicken says about how much that is raw.
// 0.3.157 (DT308, the meal model; Coach Milan, Go 18 November 11:14), changed by the story: no meal is guessed, so this walkthrough sets the meal with the pencil first (set-meal.cjs), where a meal's size matters. no meal is guessed, so Save on Eat asks for the meal; this walkthrough taps the marked one (eat-save.cjs).
// Changed by B167 (0.3.191): the third step names the chicken as on its pack since B163 (0.3.189), Chicken breast; the check reads it in any case.
// Changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026, 22:19): How to make it (the Prep page) is gone: Chef Mealan's steps are asked for in the Plate's Steps card; the dinner is cooked in the one cook, logged with I ate it › on Today, and saved in My recipes from How was it? › on its card; Save stays on Today.
// Changed by DT364 A (0.3.218; Coach Milan 4 December 14:07, Go): an empty plate shows the grey PD card (.pd-empty) under On your plate, with Add a food to see its PD and numbers, in place of the drawn plate and Nothing on your plate yet.; Today's draft line says Finish it ›.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): the Plate has no steps: Make a recipe › takes Chef Mealan's dinner to Recipe builder with its herbs, his kitchen and who made it; he drafts the steps there, and the recipe is kept by itself.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8"));
seed.items = []; seed.meals = []; seed.feedback = [];
seed.goals = { ...seed.goals, calories: 2800, protein: 180, fats: 93, carbs: 300 };
const U = "http://127.0.0.1:3261";
const MEAL = { options: [
  { kitchen: "Italian", title: "Pollo alla pizzaiola with penne", why: "Chicken in a quick tomato and oregano sauce, tossed through penne.", for_cooking: ["dried oregano", "salt and pepper"],
    adds: [{ name: "Penne, dry", grams: 80, calories: 359, protein: 12.5, fats: 1.5, carbs: 71, base: true }, { name: "Passata", grams: 150, calories: 30, protein: 1.3, fats: 0.2, carbs: 5.5, base: false }, { name: "Parmesan", grams: 15, calories: 392, protein: 35, fats: 26, carbs: 3, base: false }, { name: "Olive oil", grams: 10, calories: 884, protein: 0, fats: 100, carbs: 0, base: false }] },
  { kitchen: "Balkan", title: "Chicken with ajvar, potatoes and šopska salad", why: "Smoky ajvar and a fresh salad next to the chicken.", for_cooking: ["parsley", "vinegar"],
    adds: [{ name: "Potatoes, boiled", grams: 250, calories: 87, protein: 1.9, fats: 0.1, carbs: 20, base: true }, { name: "Ajvar", grams: 40, calories: 85, protein: 1.5, fats: 5, carbs: 8, base: false }, { name: "Tomato", grams: 120, calories: 18, protein: 0.9, fats: 0.2, carbs: 3.9, base: false }, { name: "Feta cheese", grams: 30, calories: 264, protein: 14, fats: 21, carbs: 4, base: false }] },
  { kitchen: "Mediterranean", title: "Chicken bulgur bowl with yogurt sauce", why: "Nutty bulgur and a cool yogurt.", for_cooking: ["lemon juice"],
    adds: [{ name: "Bulgur, cooked", grams: 180, calories: 83, protein: 3.1, fats: 0.2, carbs: 18.6, base: true }, { name: "Greek yogurt 2%", grams: 100, calories: 73, protein: 10, fats: 2, carbs: 3.6, base: false }, { name: "Cucumber", grams: 100, calories: 15, protein: 0.7, fats: 0.1, carbs: 3.6, base: false }] },
] };
const STEPS = { steps: [
  "Bring a large pot of salted water to the boil and cook {5} for 11 minutes, until al dente.",
  "Meanwhile, warm {4} in a pan over medium heat, add {2} and simmer for 5 minutes.",
  "Slice {1}, stir it into the sauce and heat it through, 3 to 4 minutes.",
  "Drain the penne, toss it in the pan and serve with {3} over the top.",
] };
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT: "3261", GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const fails = []; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails.push(m); };
  const errs = [];
  const open = async (state) => {
    const page = await b.newPage({ viewport: { width: 390, height: 1400 }, deviceScaleFactor: 1 });
    page.on("pageerror", (e) => errs.push(e.message));
    await page.clock.setFixedTime(new Date("2026-10-24T18:30:00"));
    await page.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "exact" }));
      localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, kitchens: ["Balkan", "Italian", "Mediterranean"], plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: { weekdays: "work", hours: "fixed", move: "sitting", meals: 3 } }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z" }));
      localStorage.setItem("seeded", "1"); }, state);
    await require("./adult.cjs")(page);
    await page.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    return page;
  };
  const text = async (page, sel = "main") => (await page.locator(sel).first().textContent()).replace(/\s+/g, " ");
  const st = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));

  const page = await open(seed);
  let asked = null;
  await page.route("**/api/meal", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(MEAL) }));
  await page.route("**/api/steps", (r) => { asked = JSON.parse(r.request().postData() || "{}"); r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(STEPS) }); });
  await page.goto(U + "/plate"); await page.waitForTimeout(1400);
  await require("./set-meal.cjs")(page);
  // DT87: the button says what it does; on an empty plate a line says why it waits
  const fit = page.getByRole("button", { name: "Fit to my target" });
  // Changed by story DT308 (0.3.154, board Stories236): the empty Plate has no Fit to my target; it comes with the first food
  ok(await fit.count() === 0 && /Add a food to see its PD and numbers/.test(await text(page, ".plate-card")), "DT308: the empty plate has no Fit to my target yet");
  ok(await page.getByRole("button", { name: /^Make it an? \w+$/ }).count() === 0, "DT87: no Make it a dinner");
  await (await require("./more.cjs")(page)).fill("Chicken breast"); await page.waitForTimeout(400);
  await page.locator(".row-food").filter({ hasText: "Chicken breast, cooked" }).getByRole("button", { name: /Add/ }).click(); await page.waitForTimeout(700);
  await (await require("./more.cjs")(page)).fill(""); await page.waitForTimeout(300);
  // DT96 (0.2.89): Add lands at a normal portion, 190 g of chicken; this story is at 150 g, as Milan's plate of 24 October
  await page.locator(".grams input").first().fill("150"); await page.waitForTimeout(400);
  ok(await fit.isEnabled() && /Chef Mealan adds what it needs to land your dinner in its range\./.test(await text(page, ".plate-card")), "DT87: one food: Fit to my target, and the line names the range");
  const hat = await page.locator(".plate-card .fit-top svg").boundingBox();
  ok(hat && hat.width >= 16, "DT87: the chef hat keeps its size next to Keep it as it is: " + (hat && Math.round(hat.width)));
  ok(/Chicken breast/.test(await text(page, ".plate-card .row-text")) && /weigh it cooked, about 200 g raw/.test(await text(page, ".plate-card .row-text")), "DT88, DT91: the row: the short name, weigh it cooked, about 200 g raw");
  // DT88: Chef Mealan's ideas, in a cook's words
  await fit.click(); await page.waitForTimeout(1200);
  ok(/A dinner around your chicken breast/.test(await text(page, ".step-head")), "DT88: the head says what the screen is for: " + await text(page, ".step-head h2, .step-head h1"));
  ok(/On the plate: 150 g cooked chicken breast\. It stays\./.test(await text(page, ".mm-stays")), "DT88: on the plate: 150 g cooked chicken breast");
  const chips = await page.locator(".mm-card").first().locator(".mm-add").allTextContents();
  ok(JSON.stringify(chips) === JSON.stringify(["+ 110 g dry penne", "+ 225 g passata", "+ 25 g parmesan", "+ 15 g olive oil"]), "DT88, DT91: chips in a cook's words; the penne at 110 g, the most for dry pasta, and the rest grown with it: " + chips.join(" | "));
  ok(/Dinner is 840 to 1,026 kcal, about 686 more than the plate\. Two ways from your kitchens, each in that range\./.test(await text(page, ".step-head")), "DT91: the head names the range: " + await text(page, ".step-head p, .step-head small"));
  ok(/^ITALIAN94\d kcal/.test(await text(page, ".mm-card")) && /For cooking, not counted: dried oregano, salt and pepper\./.test(await text(page, ".mm-card")), "DT91: Italian, about 940 kcal, in the range; the herbs not counted");
  const balkan = await page.locator(".mm-card").nth(1).textContent();
  ok(/BALKAN/.test(balkan) && /\+ 400 g boiled potatoes/.test(balkan), "DT91: the potato dinner fits now, potatoes at 400 g (it needed 632 g): " + balkan.replace(/\s+/g, " ").slice(0, 120));
  ok(/Chicken bulgur bowl with yogurt sauce/.test(await text(page, ".mm-fail")) && /Did not fit: \d+ kcal, under the 840 to 1026 kcal of this meal, even with 250 g bulgur, cooked\./.test(await text(page, ".mm-fail")), "DT91: the bulgur bowl that cannot fit says why, instead of disappearing");
  await page.locator(".mm-card").first().getByRole("button", { name: "Put it on the plate" }).click(); await page.waitForTimeout(900);
  ok(/Chef Mealan's Italian dinner, around your chicken breast\. Change any amount you like\./.test(await text(page, ".step-head")) && !/sets the energy/.test(await text(page)), "DT88: the line on the plate: around your chicken breast");
  ok(/Penne/.test(await text(page, ".plate-card")) && /weigh it dry/.test(await text(page, ".plate-card")), "DT88: Penne, weigh it dry");
  ok(/For cooking, not counted: ?dried oregano ✕salt and pepper ✕/.test(await text(page, ".plate-card")), "DT91, DT98: under the foods, for cooking, not counted, as chips");
  // DT89: Chef Mealan's steps at the plate's amounts
  // changed by DT312 (0.3.201): no Prep page: the steps are asked for in the Plate's Steps card (Draft with Chef Mealan), the
  // dinner is cooked in the one cook, logged with I ate it › on Today, and saved from How was it? › on its card
  const CE = require("./cook-eat.cjs");
  const RB = require("./rb.cjs"); await RB.make(page);
  ok(/For cooking, not counted: ?dried oregano ✕salt and pepper ✕/.test(await text(page, ".plate-card")), "DT91, DT385: the herbs are with the dish in Recipe builder too");
  await page.locator(".rb-steps .ps-draft").click(); await page.waitForTimeout(1300);
  let t = await text(page);
  ok(await page.getByRole("button", { name: "Prepare it ›" }).count() === 1 && !/How do you want to eat it/.test(t), "DT89, DT312: a dinner you cook ends with Prepare it ›, not the bowl ways");
  ok(asked && asked.items.length === 5 && asked.items[4].name === "Penne, dry" && JSON.stringify(asked.cooking) === JSON.stringify(["dried oregano", "salt and pepper"]), "DT89, DT91: Chef Mealan was asked for the steps of the five foods, with the herbs");
  // changed by DT364 B (0.3.219): Chef Mealan's steps make the plate a recipe; the Steps card shows them all in the steps editor
  const steps = await page.locator(".rb-steps .st-field").allTextContents();
  ok(steps.length === 4 && /cook \d+ g penne for 11 minutes/.test(steps[0]) && /150 g chicken breast/i.test(steps[2]), "DT89: four steps, at the plate's amounts: " + steps[0] + " / " + steps[2]);
  await RB.prepare(page); await CE.toEnd(page);
  // DT90: As the steps say; Save keeps the steps, the kitchen and who made it
  ok(await page.locator(".cook-went").getByRole("button", { name: /^\W*As the steps say$/ }).count() === 1 && !/as the recipe says/i.test(await text(page, ".cook-mode")), "DT90, DT312: How did the cooking go?, on the cook's last screen, says As the steps say");
  await CE.cooked(page); await CE.ate(page); await CE.how(page, { taste: "DaaM good" });
  let s = await st(page);
  const m = s.meals[0];
  ok(m && m.title === "Pollo alla pizzaiola with penne" && m.steps?.length === 4 && m.kitchen === "Italian" && m.byChef?.around === "chicken breast" && m.cooking?.length === 2, "DT90, DT91: the recipe keeps the steps, its kitchen, who made it, the herbs");
  // changed by DT312: Save stays on Today; the recipe's page is opened from Recipes
  await page.locator("nav button").filter({ hasText: "Recipes" }).click(); await page.waitForTimeout(600);
  await page.getByText("Pollo alla pizzaiola with penne", { exact: true }).last().click(); await page.waitForTimeout(800);
  t = await text(page);
  ok(/Chef Mealan's Italian dinner, around your chicken breast\. Made on 24 October\./.test(t) && !/No steps yet/.test(t) && /cook \d+ g penne/.test(t), "DT90: the recipe page says who made it and shows the steps");
  ok(/Penne · weigh it dry/.test(await text(page, ".rq-foods")) && /For cooking, not counted: dried oregano, salt and pepper\./.test(await text(page, ".rq-foods")), "DT88, DT91: the recipe page's foods in a cook's words, and the herbs");
  await page.close();

  // DT90: a dish from another recipe, named by you, is a recipe of its own (Milan 11:37: the Yeast name, then fritters)
  const F = (n) => seed.foods.find((x) => x.name === n);
  const fritters = { id: "fritters", title: "Fritters", savedAt: "2026-10-20T08:00:00Z", portion: 230, items: [{ id: "f1", food: F("Eggs"), grams: 120, locked: false }, { id: "f2", food: F("Oats"), grams: 60, locked: false }, { id: "f3", food: F("Milk 1.5%"), grams: 50, locked: false }] };
  const dish = { id: "fritters", title: "Fritters", of: 1, n: 1, base: 230 };
  const p2 = await open({ ...seed, meals: [fritters], items: fritters.items.map((i) => ({ ...i, id: "d" + i.id, dish })), title: "" });
  await p2.goto(U + "/plate"); await p2.waitForTimeout(1300);
  // DT94 (0.2.88): the name is set in Craft, on the Plate
  await p2.locator(".title-input").fill("Yeast fritters"); await p2.locator(".title-input").blur(); await p2.waitForTimeout(300);
  // changed by DT312 (0.3.201): the one cook, I ate it › on Today, then How was it? › on the meal's card
  await CE.all(p2); await CE.how(p2, { open: true });
  ok(/Yeast fritters/.test(await text(p2, ".past-meal h3")), "DT94, DT312: the meal's page shows the name set on the Plate");
  ok(await p2.locator(".pm-keep").getByRole("button", { name: "Yes, save it" }).count() === 1, "DT90: a name you typed: Save in My recipes is offered, not This card points at it");
  await p2.locator(".pm-form").getByRole("button", { name: "Good", exact: true }).click(); await p2.locator(".pm-keep").getByRole("button", { name: "Yes, save it" }).click();
  await p2.locator(".pm-save-changes").click(); await p2.waitForTimeout(1300);
  s = await st(p2);
  ok(s.meals.length === 2 && s.meals[0].title === "Yeast fritters" && s.meals[0].basedOn?.id === "fritters" && s.meals[1].title === "Fritters", "DT90: Yeast fritters saved as its own recipe, adapted from Fritters; Fritters as it was");
  ok(s.feedback.find((f) => f.status === "eaten")?.recipeId === s.meals[0].id, "DT90, DT312: the meal on Today points at Yeast fritters, not at Fritters");
  await p2.close();
  ok(errs.length === 0, "no page errors " + errs.join(" | "));
  await b.close(); server.kill();
  console.log(fails.length ? `${fails.length} FAILED` : "all ok");
  process.exit(fails.length ? 1 : 0);
})();
