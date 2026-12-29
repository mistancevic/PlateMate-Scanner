// DT391 (0.4.26, boards Stories344 and Stories344-2; Coach Milan, Go 25 December 2026, 19:28): Chef Mealan reads the steps against the
// foods. The app as built: the water, the salt and the pepper of a lentil soup, a step that needs the oil I took out, steps written
// and read in; closed and opened after each write; then an account in memory with a second phone; then Srpski and German at 360 px.
// SHOTS=<folder> keeps pictures.
const fs = require("node:fs"), path = require("node:path");
const start = require("./plate157.cjs"), E = require("./edit-on-plate.cjs"), acc = require("../account/start.cjs");
const PORT = "3426", S = process.env.SHOTS;
const sd = JSON.parse(fs.readFileSync(path.join(__dirname, "seed.json"), "utf8")), mk = (id, name, k, p, f, c, fi) => ({ ...sd.foods[0], id, name, brand: "", notes: "", source: "reference", calories: k, protein: p, fats: f, carbs: c, fiber: fi, photo: undefined, photos: undefined });
const J = (x) => JSON.parse(JSON.stringify(x));
const F = J([mk("lentils", "Lentils, dry", 352, 24.6, 1.1, 52.7, 10.7), mk("carrots", "Carrots", 41, 0.9, 0.2, 6.8, 2.8), mk("tomato", "Tomatoes", 18, 0.9, 0.2, 2.7, 1.2), mk("oil", "Olive oil", 884, 0, 100, 0, 0), mk("onion", "Onion", 40, 1.1, 0.1, 9.3, 1.7)]);
const STEPS = ["Rinse the lentils. Cut the carrots.", "Warm the oil, add the carrots, 5 minutes.", "Add the lentils, the tomatoes and 1 litre of water. Simmer 25 minutes.", "Salt, pepper, serve."];
const NEW2 = "Cook the carrots in a little of the water, 5 minutes.";
const soup = (steps = STEPS, x = {}) => J({ id: "r1", title: "Lentil soup", makes: { n: 3, unit: "portions" }, items: [["lentils", 300], ["carrots", 200], ["tomato", 400], ["oil", 15]].map(([id, g], i) => ({ id: "i" + i, food: F.find((f) => f.id === id), grams: g, locked: false })), portion: 305, savedAt: "2026-11-10T10:00:00Z", steps, ...x });
(async () => { const h = await start(PORT), ok = h.ok, errs = [];
  const wait = (p, n = 700) => p.waitForTimeout(n), clean = (t) => t.replace(/\s+/g, " ").trim();
  const shot = async (p, name) => { if (S) { await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: `${S}/${name}.png`, fullPage: true }); } };
  const page = async (p, id = "r1") => { await p.goto(h.U + "/my-recipes/" + id); await wait(p, 1500); };
  const edit = async (p) => { await p.locator(".rq button").filter({ hasText: /^(Rezept bearbeiten|Edit recipe|Uredi recept)$/ }).first().click(); await wait(p, 1500); };
  const done = async (p) => { await p.locator(".rb-done").click(); await wait(p, 1300); };
  const line = async (p) => ((await p.locator(".rq-change").count()) ? clean(await p.locator(".rq-change").innerText()) : "");
  const btns = async (p) => (await p.locator(".rq-change-go button").allInnerTexts()).join(", ");
  const undo = async (p) => { await p.locator(".rq-change .rq-undo").click(); await wait(p, 900); }, shut = async (p) => { await p.locator(".rq-change .chef-x").click(); await wait(p, 500); };
  const add = async (p) => { await p.locator(".dish-add").click(); await wait(p, 900); }, out = async (p, n) => { await E.swipe(p, n, 120); await wait(p, 900); }, go2 = async (p) => { await p.locator(".rq-step-go").click(); await wait(p, 1200); };
  const mine = async (p, id = "r1") => (await h.st(p)).meals.find((m) => m.id === id), foods = (m) => m.items.map((i) => `${i.food.name} ${i.grams}`).join(", ");
  const OLD = "Lentils, dry 300, Carrots 200, Tomatoes 400, Olive oil 15", ALL = OLD + ", Water 1000, Salt 5, Black pepper 1";
  const asked = [], step = async (p, answer) => { await p.unroute("**/api/step").catch(() => {}); await p.route("**/api/step", async (r) => { const b = JSON.parse(r.request().postData() || "{}"); asked.push(b); const a = typeof answer === "function" ? answer(b) : answer; if (a === null) return r.abort("internetdisconnected"); await r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ step: a }) }); }); };
  const seeded = (steps, x) => (s) => { s.meals = [soup(steps, x)]; s.foods = J(F); };
  // what I decide about stands right over the buttons, the ✕ on the row of his name (DT392), the buttons on the right
  const shape = async (p) => p.evaluate(() => { const b = (s) => document.querySelector(".rq-change " + s)?.getBoundingClientRect(), a = b(".rq-change-ask"), g = b(".rq-change-go"), x = b(".chef-x"), t = b("p"), c = document.querySelector(".rq-change").getBoundingClientRect(), l = [...document.querySelectorAll(".rq-change-go button")].pop().getBoundingClientRect();
    return (!a || (g.top - a.bottom < 16 && Number(getComputedStyle(document.querySelector(".rq-change .rq-change-ask")).fontWeight) >= 600)) && x.bottom - t.top < 16 && x.top < t.top - 12 && c.right - l.right < 26; });
  let t, m;
  try {
  // ---- 2: the water, the salt and the pepper ----
  { const p = await h.open({ foods: [], seed: seeded() }); await step(p, NEW2); await page(p); const was = JSON.stringify(await mine(p));
    await edit(p); t = await line(p); await shot(p, "2b"); ok(t === "CHEF MEALAN The steps use these, and Foods does not have them: Water, 1 litre. Salt. Pepper. Add to Foods" && await shape(p), "DT391 AC1: " + t);
    ok(await p.locator(".one-dish").count() === 0, "DT391 AC9: his question about parts waits");
    await done(p); await page(p); ok(JSON.stringify(await mine(p)) === was, "DT391 AC11: only opened and closed, the recipe is as it was, to the letter");
    await edit(p); await shut(p); ok(await line(p) === "" && foods(await mine(p)) === OLD && await p.locator(".one-dish").count() === 1, "DT391 AC10, AC9: the ✕ closes it, nothing changes, and the question about parts comes");
    await p.locator(".one-dish button").last().click(); await wait(p, 400); await p.locator('main input[aria-label^="Grams of Carrots"]').first().fill("210"); await wait(p, 800); await p.locator('main input[aria-label^="Grams of Carrots"]').first().fill("200"); await wait(p, 800); ok(await line(p) === "", "DT391 AC10: closed, it stays closed after a change"); await done(p);
    await page(p); await edit(p); ok(/Water, 1 litre/.test(await line(p)), "DT391 AC10: the recipe opened again, the line is there");
    await add(p); t = await line(p); m = await mine(p); await shot(p, "2c");
    ok(t === "CHEF MEALAN Added: water, 1,000 g, salt, 5 g, and black pepper, 1 g. One serving is now 640 g, not 305 g. The amounts of salt and pepper are my guess. Undo", "DT391 AC2: " + t);
    ok(foods(m) === ALL && m.portion === 640 && JSON.stringify(m.steps) === JSON.stringify(STEPS) && m.makes.n === 3 && (await h.st(p)).meals.length === 1 && await shape(p), "DT391 AC2: they are in the recipe, its steps, its count and the recipe itself stay: " + foods(m));
    await undo(p); ok(foods(await mine(p)) === OLD && /Water, 1 litre/.test(await line(p)), "DT391 AC7: Undo takes them out, and what is missing is said again");
    await add(p); await done(p); await page(p); m = await mine(p); t = clean(await p.locator("main").innerText()); await shot(p, "2d");
    ok(foods(m) === ALL && /In: Water, 1,000 g; Salt, 5 g; Black pepper, 1 g\./.test(t) && /960/.test(t), "DT391 AC2: closed and opened, the page has the water, and For your goal counts it");
    ok(m.portion === 640 && (await h.st(p)).foods.length === F.length + 3, "the three are in Foods of mine");
    // ---- 3: the oil goes out ----
    await edit(p); ok(await line(p) === "", "with the water in, there is nothing to say"); await out(p, "Olive oil"); t = await line(p); await shot(p, "3b");
    ok(/^CHEF MEALAN Olive oil is out of Lentil soup now\. One serving: 4\d\d to 4\d\d kcal, 26 to 26 g protein, PD 5\.9 to 6\.5\. Step 2 still needs it: Warm the oil, add the carrots, 5 minutes\. Undo Change step 2$/.test(t) && await shape(p), "DT391 AC4: " + t);
    await go2(p); t = await line(p); m = await mine(p); await shot(p, "3c");
    ok(t === `CHEF MEALAN Step 2 is changed: ${NEW2} Keep the one with olive oil too? Keep both Undo` && await shape(p), "DT391 AC5: " + t);
    ok(JSON.stringify(m.steps) === JSON.stringify([STEPS[0], NEW2, STEPS[2], STEPS[3]]) && asked.length === 1 && asked[0].n === 2 && asked[0].without === "Olive oil", "DT391 AC5: only step 2 is written again");
    ok(clean(await p.locator(".rb-steps .st-field").nth(1).innerText()) === NEW2, "and the step shows its new words");
    await undo(p); m = await mine(p); ok(JSON.stringify(m.steps) === JSON.stringify(STEPS) && !/Olive/.test(foods(m)) && /Step 2 still needs it/.test(await line(p)), "DT391 AC7: Undo takes back the step alone");
    await undo(p); m = await mine(p); ok(foods(m) === ALL && await line(p) === "", "DT391 AC7: a second Undo brings the oil back");
    // what I write since stays
    await out(p, "Olive oil"); await go2(p); { const f = p.locator(".rb-steps .st-field").last(); await f.click(); await p.keyboard.press("End"); await p.keyboard.type(" Enjoy."); await wait(p, 900); }
    await undo(p); m = await mine(p); ok(m.steps[1] === STEPS[1] && /Enjoy\./.test(m.steps[3]), "DT391 AC7: what I wrote in another step stays"); await go2(p);
    await done(p); await page(p); m = await mine(p); ok(m.steps[1] === NEW2 && !/Olive/.test(foods(m)) && /Out: Olive oil/.test(await p.locator(".rq-today").innerText()), "DT391 AC5: closed and opened, the step and the foods are there"); await shot(p, "3d");
    await p.locator(".rq-today-undo").click(); await wait(p, 900); m = await mine(p); ok(foods(m) === OLD && JSON.stringify(m.steps) === JSON.stringify(STEPS), "Undo on the page: the soup is as it was this morning");
    await p.context().close(); }
  // ---- no connection; an answer that still names the oil; the line closed; Keep both ----
  { const p = await h.open({ foods: [], seed: (s) => { seeded()(s); s.meals[0].items.push(...[["w", "Water", 1000], ["s", "Salt", 5]].map(([id, n, g]) => ({ id: "x" + id, food: { ...J(F[4]), id, name: n, calories: 0, protein: 0, fats: 0, carbs: 0, fiber: 0 }, grams: g, locked: false }))); } });
    await step(p, null); await page(p); await edit(p); ok(await line(p) === "", "DT391 AC3: water is in Foods and only the pepper is missing: no line");
    await out(p, "Olive oil"); await go2(p); ok(await p.evaluate(() => document.activeElement === document.querySelectorAll(".rb-steps .st-field")[1]) && (await mine(p)).steps[1] === STEPS[1], "DT391 AC6: he cannot be reached: step 2 is open for me to write, with its words");
    await p.keyboard.press("Control+A"); await p.keyboard.type("Cook the carrots in a dry pan."); await wait(p, 900); t = await line(p); ok((await mine(p)).steps[1] === "Cook the carrots in a dry pan." && /Keep the one with olive oil too\? Keep both Undo$/.test(t), "DT391 AC6: I write it, and the question of DT397 is there: " + t);
    await undo(p); m = await mine(p); ok(/Olive/.test(foods(m)) && m.steps[1] === "Cook the carrots in a dry pan.", "DT391 AC7: Undo brings the oil, my words stay");
    await done(p); await page(p); await edit(p); const f = p.locator(".rb-steps .st-field").nth(1); await f.click(); await p.keyboard.press("Control+A"); await p.keyboard.type("Warm the oil, add the carrots."); await wait(p, 900);
    asked.length = 0; await step(p, "Leave the olive oil out and cook the carrots."); await out(p, "Olive oil"); await go2(p); await wait(p, 600); ok(asked.length === 2 && /still names/.test(asked[1].failed) && (await mine(p)).steps[1] === "Warm the oil, add the carrots.", "an answer that still names the oil goes back once, and is not put in");
    await p.locator(".rb-steps .st-field").first().evaluate((e) => e.blur()); await p.evaluate(() => document.activeElement?.blur()); await wait(p, 900); await shut(p); ok(await line(p) === "", "DT391 AC10: the ✕ closes it"); await out(p, "Onion").catch(() => {}); await p.locator('main input[aria-label^="Grams of Carrots"]').first().fill("150"); await wait(p, 800); ok(!/Step 2/.test(await line(p)), "and it does not come back");
    await done(p); await page(p); await edit(p); await step(p, NEW2); await p.context().close();
    const q = await h.open({ foods: [], seed: seeded() }); await step(q, NEW2); await page(q); await edit(q); await add(q); await out(q, "Olive oil"); t = await line(q); ok(/^CHEF MEALAN Olive oil is out of Lentil soup now\. .*Step 2 still needs it/.test(t), "DT391 AC9: the news of my last change first, after Add to Foods too: " + t);
    await go2(q); await q.locator(".rq-keep-both").click(); await wait(q, 900); let l = (await h.st(q)).meals; ok(l.length === 2 && foods(l.find((x) => x.id === "r1")) === OLD && l.some((x) => x.steps[1] === NEW2), "DT391 AC5: Keep both: the one with the oil is as I opened it, the other has the new step");
    await done(q); await page(q); ok((await h.st(q)).meals.length === 2, "closed and opened, both are there"); await q.context().close(); }
  // ---- AC3: salt and pepper alone; For cooking ----
  for (const [name, steps, x, want] of [["only salt and pepper are missing", [STEPS[0], STEPS[1], STEPS[3]], {}, ""], ["they stand under For cooking", STEPS, { cooking: ["Water", "Salt", "Black pepper"] }, ""], ["the water is poured off", ["Boil the lentils in 2 litres of water.", "Drain. Warm the oil, add the carrots.", "Salt, serve."], {}, ""]]) {
    const q = await h.open({ foods: [], seed: seeded(steps, x) }); await page(q); await edit(q); t = await line(q); ok(t === want, `DT391 AC3: ${name}: no line ${t}`); await q.context().close(); }
  // a step being typed moves nothing; the line comes when I leave it
  { const q = await h.open({ foods: [], seed: seeded(["Cut the carrots."]) }); await page(q); await edit(q); const f = q.locator(".rb-steps .st-field").first(); await f.click(); await q.keyboard.press("End"); await q.keyboard.type(" Add 500 ml of water."); await wait(q, 1200); ok(await line(q) === "", "while I write a step nothing moves above it");
    await q.evaluate(() => document.activeElement.blur()); await wait(q, 1200); ok(/Water, 500 ml\. Add to Foods/.test(await line(q)), "DT391 AC1: after the change the line is there: " + await line(q)); await q.context().close(); }
  // ---- 4: steps he writes, and steps read in ----
  { const q = await h.open({ foods: [], seed: seeded([]) }); await q.route("**/api/steps", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ steps: ["Rinse {1}. Cut {2}.", "Warm {4}, add {2}, 5 minutes.", "Add {1}, {3} and 1 litre of water. Simmer 25 minutes.", "Salt, pepper, serve."] }) }));
    await page(q); await edit(q); await q.locator(".rb-add-steps").click(); await wait(q, 500); await q.locator(".ps-draft").click(); await wait(q, 1500); t = await line(q); await shot(q, "4b");
    ok(t === "CHEF MEALAN I wrote the steps. They use these, and Foods does not have them: Water, 1 litre. Salt. Pepper. Add to Foods" && await q.locator(".rb-steps .rq-change").count() === 1, "DT391 AC8: over the steps he wrote: " + t);
    await add(q); t = await line(q); await shot(q, "4c"); ok(t === "CHEF MEALAN Added: water, 1,000 g, salt, 5 g, and black pepper, 1 g. The amounts of salt and pepper are my guess. Undo" && await q.locator(".rb-steps .rq-change").count() === 1, "DT391 AC8: " + t);
    ok(!/(Water|Salt|pepper)[^.]*(is|are) in no step|not in any step/i.test(await q.locator(".rb-steps").innerText()), "the steps name the water, so no line says they do not");
    await done(q); await page(q); ok(foods(await mine(q)) === ALL && (await mine(q)).steps.length === 4, "closed and opened, the soup is right from its first day"); await q.context().close(); }
  { const read = { recipe: { title: "Red soup", source: "a site", servings: 2, servingsUnit: "servings", servingsHow: "recipe", stated: null, steps: ["Fry the onion.", "Add the lentils and 600 ml of water, 20 minutes.", "Salt to taste."],
      items: [["Red lentils", 200, 350, 24], ["Onion", 100, 40, 1]].map(([name, grams, calories, protein]) => ({ name, written: grams + " g", grams, how: "recipe", role: "", calories, protein, fats: 1, carbs: 10, optional: false, part: "", note: "" })) } };
    const q = await h.open({ foods: [], seed: (s) => { s.meals = []; s.foods = []; } }); await q.unroute("**/api/recipe/read"); await q.route("**/api/recipe/read", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(read) }));
    await q.locator('nav.bottom-nav [data-nav="recipes"]').click(); await wait(q, 700); await q.getByRole("button", { name: /Add a recipe/ }).first().click(); await wait(q, 400); await q.locator(".recipe-add-menu button").filter({ hasText: "Link" }).click(); await wait(q, 600);
    await q.locator("main input[type=url], main input[inputmode=url], main .card input").first().fill("https://example.com/soup"); await q.keyboard.press("Enter"); await wait(q, 1500); if (await q.getByRole("button", { name: /Read it/ }).count()) { await q.getByRole("button", { name: /Read it/ }).first().click(); await wait(q, 1500); }
    await q.getByRole("button", { name: /Save in My recipes|Save to My recipes/ }).first().click(); await wait(q, 1800); t = await line(q); await shot(q, "4b-page");
    ok(/The steps use these, and Foods does not have them: Water, 600 ml\. Salt\. Add to Foods/.test(t), "DT391 AC8: read from a link, over the steps on its page: " + t);
    await add(q); t = await line(q); m = (await h.st(q)).meals[0]; ok(/Added: water, 600 g and salt, 3 g\. The amount of salt is my guess\. Undo$/.test(t) && foods(m) === "Red lentils 200, Onion 100, Water 600, Salt 3" && m.portion === 452, "DT391 AC8: " + t);
    ok(!/for other foods|differ|Write the steps for my/i.test(await q.locator(".rq-steps").innerText()), "the steps still count as written for these foods");
    await undo(q); ok(foods((await h.st(q)).meals[0]) === "Red lentils 200, Onion 100", "Undo there"); await add(q); await page(q, m.id); ok((await h.st(q)).meals[0].items.length === 4 && await line(q) === "", "closed and opened, they are there and nothing is said"); await q.context().close(); }
  // ---- AC12: Srpski and German at 360 px, the steps in that language ----
  const SR = ["Operi sočivo. Iseckaj šargarepu.", "Zagrej ulje, dodaj šargarepu, 5 minuta.", "Dodaj sočivo, paradajz i 1 litar vode. Kuvaj 25 minuta.", "So, biber, serviraj."], DE = ["Die Linsen waschen. Die Karotten schneiden.", "Das Öl erhitzen, die Karotten 5 Minuten braten.", "Linsen, Tomaten und 1 Liter Wasser dazugeben. 25 Minuten kochen.", "Mit Salz und Pfeffer würzen."];
  for (const [lang, steps, neu] of [["sr-Latn", SR, "Kuvaj šargarepu u malo vode, 5 minuta."], ["de", DE, "Die Karotten in etwas Wasser 5 Minuten garen."]]) { const q = await h.open({ foods: [], seed: seeded(steps) }); await step(q, neu); await q.setViewportSize({ width: 360, height: 780 }); await q.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang);
    const fits = async () => { const bad = await q.evaluate(() => [...document.querySelectorAll(".rq-change, .rq-change p, .rq-change small, .rq-change button")].filter((e) => e.getClientRects().length && (e.getBoundingClientRect().right > innerWidth - 8 || e.getBoundingClientRect().left < 8 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline")).map((e) => `${e.className || e.tagName} ${Math.round(e.getBoundingClientRect().right)}`)); if (bad.length) console.log("does not fit:", bad.join("; ")); return !bad.length && await q.locator(".rq-change").count() > 0; };
    const en = /The steps|Foods does|Added|serving|guess|still needs|is changed|Add to|Change step|litre|Water|pepper/;
    await page(q); await edit(q); t = await line(q); ok(await fits() && !en.test(t) && /1 (litar|Liter)/.test(t), `DT391 AC12 ${lang}: ${t}`); await shot(q, "2b-" + lang);
    await add(q); t = await line(q); ok(await fits() && !en.test(t) && /640/.test(t), `DT391 AC12 ${lang}: ${t}`); await shot(q, "2c-" + lang);
    await E.swipe(q, lang === "de" ? "Oliven" : "Maslinovo", 120).catch(() => E.swipe(q, "Olive oil", 120)); await wait(q, 900); t = await line(q); ok(await fits() && !en.test(t) && t.includes(steps[1]), `DT391 AC12 ${lang}: ${t}`); await shot(q, "3b-" + lang);
    await go2(q); t = await line(q); ok(await fits() && !en.test(t) && t.includes(neu), `DT391 AC12 ${lang}: ${t}`); await shot(q, "3c-" + lang); await done(q); t = clean(await q.locator(".rq-today").innerText()); ok(!/Water|Olive oil|Salt/.test(t) && /(Voda|Wasser), 1\.000 g/.test(t), `DT391 AC12 ${lang}: ${t}`); await q.context().close(); }
  // ---- an account in memory, two phones ----
  { const dist = await acc.build(), main = { state: { ...sd, foods: [], meals: [], feedback: [], items: [] }, recordsOnly: true, recordsMovedAt: "2026-11-01T00:00:00Z", photosMovedAt: "2026-12-01T00:00:00Z", foodsCount: F.length, role: "coach", updatedAt: "2026-12-20T10:00:00.000Z",
      goal: { band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }, personal: { dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, plan: Array(7).fill({ work: true, kind: "rest" }) },
      safety: { situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConfirmedAt: "2026-10-06T09:00:00Z" } };
    const acct = acc.account({ main, records: { foods: J(F), recipes: [soup(), { ...soup(), id: "r2", title: "Other soup" }], cards: [] } }), rec = (id) => acct.rec.recipes.find((r) => r.id === id)?.data;
    const phone = () => acc.phone(h.b, { U: h.U, dist, acct }), go = async (c, url, ms = 4500) => { const q = await c.newPage(); q.on("pageerror", (e) => errs.push(e.message)); await step(q, NEW2); await q.goto(h.U + url); await wait(q, ms); return q; };
    const a = await phone(); let q = await go(a, "/my-recipes/r1"); await q.close(); q = await go(a, "/my-recipes/r1"); const one = JSON.stringify(rec("r1")), two = JSON.stringify(rec("r2"));
    await edit(q); ok(/Water, 1 litre/.test(await line(q)), "on the account the line is the same"); await done(q); await wait(q, 4000); ok(JSON.stringify(rec("r1")) === one, "DT391 AC11: only opened and closed, the account's recipe is as it was, to the letter");
    await edit(q); await add(q); await done(q); await wait(q, 4000); ok(foods(rec("r1")) === ALL && rec("r1").before?.was.items.length === 4 && acct.alive().foods === F.length + 3 && acct.alive().recipes === 2, "the account has the water, the salt and the pepper, in the recipe and in Foods"); await q.close();
    const b2 = await phone(); let z = await go(b2, "/my-recipes/r1"); z = (await z.close(), await go(b2, "/my-recipes/r1")); ok(foods(await mine(z)) === ALL, "a second phone has them"); await edit(z); ok(await line(z) === "", "and says nothing"); await out(z, "Olive oil"); await go2(z); await done(z); await wait(z, 4500); ok(rec("r1").steps[1] === NEW2 && !/Olive/.test(foods(rec("r1"))), "the changed step is on the account"); await z.close();
    q = await go(a, "/my-recipes/r1", 6000); m = await mine(q); ok(m.steps[1] === NEW2 && !/Olive/.test(foods(m)), "and the first phone gets it");
    ok(JSON.stringify(rec("r2")) === two && acct.alive().foods === F.length + 3, "the other recipe and every food are as they were"); await a.close(); await b2.close(); }
  } catch (e) { ok(false, "walkthrough error: " + e.stack); }
  ok(errs.length === 0, "no page errors on the two phones " + errs.join("; ")); console.log(h.fails.length ? `${h.fails.length} FAILED` : "all ok"); await h.end(); })();
