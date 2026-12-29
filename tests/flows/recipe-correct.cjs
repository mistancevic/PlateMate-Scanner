// DT397 (0.4.25, board Stories349; Coach Milan, Go 25 December 2026, 09:27; product model 3.12, R4): a correction stays in the
// recipe, another dish is a new one. The app as built, a recipe published on the local server, closed and opened after each
// write; then the same on an account in memory with a second phone; then Srpski and German at 360 px. SHOTS=<folder> keeps pictures.
const fs = require("node:fs"), path = require("node:path"); const ROOT = path.resolve(__dirname, "../..");
const start = require("./plate157.cjs"), E = require("./edit-on-plate.cjs"), acc = require("../account/start.cjs");
const PORT = "3425", S = process.env.SHOTS;
const sd = JSON.parse(fs.readFileSync(path.join(__dirname, "seed.json"), "utf8")), mk = (id, name, k, p, f, c, fi) => ({ ...sd.foods[0], id, name, brand: "", notes: "", source: "reference", calories: k, protein: p, fats: f, carbs: c, fiber: fi, photo: undefined, photos: undefined });
const F = JSON.parse(JSON.stringify([mk("beef", "Beef mince, cooked", 217, 26.1, 11.8, 0, 0), mk("beans", "Kidney beans, cooked", 127, 8.7, 0.5, 22.8, 6.4), mk("tomato", "Tomatoes, chopped", 21, 1.1, 0.2, 3.9, 1.2), mk("onion", "Onion", 40, 1.1, 0.1, 9.3, 1.7), mk("oil", "Olive oil", 884, 0, 100, 0, 0), mk("salt", "Salt", 0, 0, 0, 0, 0), mk("soya", "Soya mince, cooked", 110, 17, 0.8, 7, 5), mk("shallot", "Shallot", 72, 2.5, 0.1, 17, 3)]));
const REC = { id: "r1", title: "Beef chili", makes: { n: 4, unit: "portions" }, items: [["beef", 500], ["beans", 400], ["tomato", 400], ["onion", 150], ["oil", 15]].map(([id, g], i) => ({ id: "i" + i, food: F.find((f) => f.id === id), grams: g, locked: false })), portion: 366, savedAt: "2026-11-10T10:00:00Z", steps: ["Warm the oil and soften the onion.", "Add the beef and stir until it is hot.", "Season with salt and serve."] };
const J = (x) => JSON.parse(JSON.stringify(x));
(async () => { const h = await start(PORT), ok = h.ok, errs = []; 
  const wait = (p, n = 700) => p.waitForTimeout(n);
  const shot = async (p, name) => { if (S) { await p.evaluate(() => window.scrollTo(0, 0)); await p.screenshot({ path: `${S}/${name}.png`, fullPage: true }); } };
  const page = async (p, id = "r1") => { await p.goto(h.U + "/my-recipes/" + id); await wait(p, 1500); };
  const edit = async (p) => { await p.locator(".rq button").filter({ hasText: /^(Rezept bearbeiten|Edit recipe|Uredi recept)$/ }).first().click(); await wait(p, 1300); };
  const done = async (p) => { await p.locator(".rb-done").click(); await wait(p, 1300); };
  const line = async (p) => ((await p.locator(".rq-change").count()) ? (await p.locator(".rq-change").innerText()).replace(/\s+/g, " ") : "");
  const newRecipe = async (p) => { await p.locator("nav.bottom-nav [data-nav=\"recipes\"]").click(); await wait(p, 700); await p.getByRole("button", { name: /Add a recipe/ }).first().click(); await wait(p, 500); await p.locator(".recipe-add-menu .ra-new").click(); await wait(p, 1200); };
  const btns = async (p) => (await p.locator(".rq-change-go button").allInnerTexts()).join(", ");
  const undo = async (p) => { await p.locator(".rq-undo").click(); await wait(p, 900); };
  const add = async (p, n, shown = n) => { const o = p.locator(".add-more-open"); if (await o.count()) { await o.first().click(); await wait(p, 300); } await p.locator(".add-more input").first().fill(n); await wait(p); await p.locator(".row-food").filter({ hasText: shown }).first().locator(".row-add").click(); await wait(p, 900); };
  const swapFor = async (p, old, neu) => { await E.swipe(p, old, -120); await wait(p, 600); await p.locator(".rq-find input").fill(neu); await wait(p, 500); await p.locator(".rq-find-row").first().click(); await wait(p); await p.locator(".rq-swap button").first().click(); await wait(p, 1000); };
  const out = async (p, n) => { await E.swipe(p, n, 120); await wait(p, 900); };
  const meals = async (p) => (await h.st(p)).meals, title = (p) => p.locator("main input.title-input").first().inputValue();
  const names = (l) => l.map((m) => m.title).join(" | "), foods = (m) => m.items.map((i) => `${i.food.id} ${i.grams}`).join(", ");
  const OLD = REC.items.map((i) => `${i.food.id} ${i.grams}`).join(", ");
  const live = async () => { for (const r of (await (await fetch(h.U + "/api/recipes")).json()).recipes ?? []) if (r.title === "Beef chili") return (await (await fetch(h.U + "/api/recipes/" + r.slug)).json()).recipe; return null; };
  try {
  const seeded = (x) => { x.meals = [J(REC)]; x.foods = F; };
  const p = await h.open({ foods: [], seed: seeded }); await p.evaluate(() => localStorage.setItem("chefmealan-coach", "1"));
  // ---- the recipe is published ----
  await page(p); await p.locator(".rq-pub").getByRole("button", { name: "Publish", exact: true }).click(); await wait(p, 600);
  { const s = p.locator(".publish-sheet"); await s.getByLabel("Two lines about it").fill("A pot of chili for four."); await s.getByLabel("Time, minutes").fill("35"); await wait(p); await s.getByRole("button", { name: "Publish", exact: true }).click(); await wait(p, 1500); }
  await page(p); let L = await live(); const lit = JSON.stringify(L); ok(!!L && !/Salt/.test(lit), "Beef chili is live, with no salt among its foods");
  // ---- row 2: salt was forgotten ----
  await edit(p); await add(p, "Salt"); let m = await meals(p), t = await line(p);
  ok(m.length === 1 && m[0].id === "r1" && foods(m[0]).startsWith(OLD + ", salt") && await title(p) === "Beef chili", "DT397 AC1: the salt is in Beef chili, one recipe, the same name: " + names(m));
  ok(/^CHEF MEALAN Salt, \d+ g, is in Beef chili now\. The page on chefmealan\.com shows it once you publish the changes\. Keep the one without salt too\?/.test(t) && await btns(p) === "Keep both, Undo", "DT397 AC4, AC5: his line: " + t);
  await shot(p, "2b");
  { const x = await p.locator(".rq-change .chef-x").boundingBox(), q = await p.locator(".rq-change p").boundingBox(), u = await p.locator(".rq-undo").boundingBox(), c = await p.locator(".rq-change").boundingBox(); ok(x.x + x.width > q.x + q.width - 4 && x.y < q.y - 12 && u.y >= q.y + q.height && c.x + c.width - (u.x + u.width) < 24, "the ✕ on the row of his name (DT392), the actions under them on the right"); }
  await p.locator(".rq-change .chef-x").click(); await wait(p, 400); ok(await line(p) === "" && (await meals(p))[0].items.length === 6, "DT397 AC4: the ✕ closes the line and the salt stays");
  await p.locator('main input[aria-label^="Grams of Salt"]').first().fill("3"); await wait(p, 600); await done(p);
  await page(p); m = await meals(p); ok(m.length === 1 && /salt 3$/.test(foods(m[0])) && m[0].before?.was.items.length === 5, "DT397 AC1, AC13: closed and opened, the salt is there, and the recipe as it was is stored with it");
  t = (await p.locator(".rq-today").innerText()).replace(/\s+/g, " "); ok(t === "Changed today In: Salt, 3 g. Undo", "DT397 AC12: the recipe's page says: " + t); await shot(p, "2c");
  ok(/Changes not published yet/.test(await p.locator(".rq-pub").innerText()) && JSON.stringify(await live()) === lit, "DT397 AC7: the live page has the version before; the recipe says Changes not published yet");
  await p.locator(".rq-pub button").filter({ hasText: "Publish the changes" }).click(); await wait(p, 1600); { const n = await live(); ok(n && n.slug === L.slug && /Salt/.test(JSON.stringify(n)), "DT397 AC8: Publish the changes: the same link shows the salt"); L = n; }
  // ---- Undo on the page, after a reload, and what it took back can come back ----
  await page(p); await p.locator(".rq-today-undo").click(); await wait(p, 800); await page(p); m = await meals(p);
  ok(foods(m[0]) === OLD && JSON.stringify(m[0].steps) === JSON.stringify(REC.steps), "DT397 AC12: Undo on the page, closed and opened: as it was before today");
  await p.locator(".rq-today-undo").click(); await wait(p, 800); await page(p); ok(/salt 3$/.test(foods((await meals(p))[0])), "a tap by mistake loses nothing: Undo there brings the salt back");
  // ---- row 3: soya for beef, on the published recipe ----
  const kept = JSON.stringify((await meals(p))[0]), litNow = JSON.stringify(await live());
  await edit(p); await swapFor(p, "Beef mince", "Soya"); t = await line(p); m = await meals(p); await shot(p, "3d");
  ok(names(m) === "Soya chili | Beef chili" && await title(p) === "Soya chili", "DT397 AC2, AC10: two recipes, the new one called Soya chili: " + names(m));
  ok(JSON.stringify(m[1]) === kept, "DT397 AC2: Beef chili is stored exactly as it was");
  ok(/^CHEF MEALAN Soya for beef is another dish\. This is a new recipe now: Soya chili\. Beef chili and its page stay as they were\. One serving: 467 to 334 kcal, 43 to 3[12] g protein, PD 9\.2 to 9\.4\. More than a fifth apart\. Undo$/i.test(t) && await btns(p) === "Undo", "DT397 AC4, AC6: his line, with Undo alone: " + t);
  await done(p); await page(p, m[0].id); m = await meals(p);
  ok(m.length === 2 && await p.locator(".rq-pub").getByRole("button", { name: "Publish", exact: true }).count() === 1 && await p.locator(".rq-today").count() === 0 && JSON.stringify(await live()) === litNow, "DT397 AC9: closed and opened, Soya chili has no page yet, and Beef chili's page is as it was");
  await p.context().close();
  // ---- not published: Undo of another dish, a name of mine, typing, Keep both ----
  { const q = await h.open({ foods: [], seed: seeded }); await page(q); const rec = JSON.stringify((await meals(q))[0]);
    await edit(q); await swapFor(q, "Beef mince", "Soya"); ok(/Beef chili stays as it was\./.test(await line(q)) && await btns(q) === "Undo", "DT397 AC6: not published, the same: only Undo"); await shot(q, "4c");
    await undo(q); m = await meals(q); ok(m.length === 1 && foods(m[0]) === OLD && await title(q) === "Beef chili" && await line(q) === "", "DT397 AC6: Undo: the new recipe is gone and Beef chili is as it was");
    // the words I write in the steps after a change stay when I undo it
    await add(q, "Salt"); { const f = q.locator(".rb-steps .st-field").last(); await f.click(); await q.keyboard.press("End"); await q.keyboard.type(" Enjoy."); await wait(q, 900); }
    await undo(q); m = await meals(q); ok(foods(m[0]) === OLD && /Enjoy\./.test(m[0].steps.join(" ")), "DT397 AC11: Undo in the line takes the salt out, and what I wrote in the steps since stays");
    const g = q.locator('main input[aria-label^="Grams of Beef"]').first(); await g.fill(""); await wait(q, 900); m = await meals(q); ok(m.length === 1 && foods(m[0]) === OLD && await line(q) === "", "a grams field emptied to type is no food taken out");
    await g.fill("450"); await wait(q, 700); ok(foods((await meals(q))[0]).startsWith("beef 450"), "an amount is a correction");
    await swapFor(q, "Onion", "Shallot"); t = await line(q); ok(/^CHEF MEALAN Shallot is in Beef chili now, in the place of onion\. One serving: .*Keep the one with onion too\? Keep both Undo$/.test(t), "DT397 AC1: a small food swapped stays in the recipe: " + t);
    await q.locator(".rq-keep-both").click(); await wait(q, 900); m = await meals(q); t = await line(q); await shot(q, "4b");
    ok(m.length === 2 && names(m) === "Beef chili with shallot | Beef chili" && foods(m[1]) === OLD && JSON.stringify(m[1].steps) === JSON.stringify(REC.steps) && JSON.stringify(m[1]) === rec, "DT397 AC5: Keep both: Beef chili is stored exactly as I opened it: " + names(m));
    ok(/Beef chili is as it was\. This one is a recipe of its own: Beef chili with shallot\./.test(t) && await btns(q) === "Undo", "DT397 AC5: " + t);
    await undo(q); m = await meals(q); t = await line(q); ok(m.length === 1 && /shallot/.test(foods(m[0])) && /Keep the one with onion too\?/.test(t), "its Undo: one recipe again, with the shallot, and the question is back");
    await q.locator(".rq-keep-both").click(); await wait(q, 900); await done(q); await page(q); ok((await meals(q)).length === 2, "DT397 AC5: closed and opened, both are there");
    // another day: the row is gone and the recipe has its salt
    await edit(q); await add(q, "Salt"); await done(q); ok(await q.locator(".rq-today").count() === 1, "today the row is there");
    await q.clock.setSystemTime(new Date("2026-11-16T08:00:00+01:00")); await page(q); ok(await q.locator(".rq-today").count() === 0 && /salt/.test(foods((await meals(q)).find((x) => x.id === "r1"))), "DT397 AC12: the next day the row is gone, the salt stays");
    // a main food out, and a new one in its place later
    await edit(q); await out(q, "Beef mince"); t = await line(q); ok(/^CHEF MEALAN Without beef mince it is another dish\. This is a new recipe now: Beef chili without beef mince\. Beef chili stays as it was\./.test(t), "DT397 AC2: a main food taken out: " + t); await undo(q); ok(foods((await meals(q)).find((x) => x.id === "r1")).startsWith("beef 500"), "and Undo");
    await q.context().close(); }
  // ---- a recipe I make now asks nothing about a food more ----
  { const q = await h.open({ foods: [], seed: (x) => { x.meals = []; x.foods = F; } }); await newRecipe(q);
    await add(q, "Beef mince"); await add(q, "Onion"); ok(await line(q) === "" && (await meals(q)).length === 1, "a recipe I am making now: a food more brings no line and no question"); await q.context().close(); }
  // ---- AC14: a meal eaten from it, and one planned ahead ----
  { const card = { id: "c1", recipeId: "r1", meal: { id: "m1", title: "Beef chili", items: J(REC.items).map((i) => ({ ...i, grams: i.grams / 4 })), portion: 366, savedAt: "" }, status: "eaten", taste: "good", notes: "", createdAt: "2026-11-15T12:45:00.000Z" };
    const q = await h.open({ foods: [], seed: (x) => { seeded(x); x.feedback = [card]; } }); await page(q); await edit(q); await add(q, "Salt"); await done(q); let s = await h.st(q);
    ok(await q.locator(".recipe-ask").count() === 1 && s.feedback[0].meal.items.length === 5, "DT397 AC14: the question about today's meal comes, and the meal keeps its foods"); await q.locator(".recipe-ask-keep").click(); await wait(q); await page(q); ok(await q.locator(".recipe-ask").count() === 0 && (await h.st(q)).feedback[0].meal.items.length === 5, "DT397 AC14: once");
    await edit(q); await swapFor(q, "Beef mince", "Soya"); await done(q); ok(await q.locator(".recipe-ask").count() === 0, "DT397 AC14: another dish asks about no meal"); await q.context().close(); }
  // ---- AC15: Srpski and German at 360 px ----
  for (const lang of ["sr-Latn", "de"]) { const q = await h.open({ foods: [], seed: seeded }); await q.setViewportSize({ width: 360, height: 780 }); await q.evaluate((l) => { localStorage.setItem("chefmealan-lang", l); localStorage.setItem("chefmealan-kept-published-local", ""); }, lang);
    const fits = async () => { const bad = await q.evaluate(() => [...document.querySelectorAll(".rq-change, .rq-change p, .rq-change small, .rq-change button, .rq-today, .rq-today *")].filter((e) => e.getClientRects().length && (e.getBoundingClientRect().right > innerWidth - 8 || e.getBoundingClientRect().left < 8 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline")).map((e) => `${e.className || e.tagName} ${Math.round(e.getBoundingClientRect().right)} ${e.scrollWidth} in ${e.clientWidth}`)); if (bad.length) console.log("does not fit:", bad.join("; ")); return !bad.length && await q.locator(".rq-change, .rq-today").count() > 0; };
    await page(q); await edit(q); await add(q, "Salt", lang === "de" ? "Salz" : /(^|[^A-Za-z])So(?![a-z])/); /* changed by DT391: salt is in the food table now, so it has its own name in each language */ t = await line(q); ok(await fits() && !/ is in |Keep/.test(t), `DT397 AC15 ${lang}: ${t}`); await shot(q, "2b-" + lang);
    await q.locator(".rq-keep-both").click(); await wait(q, 900); t = await line(q); ok(await fits() && !/recipe of its own/.test(t), `DT397 AC15 ${lang}: ${t}`); await undo(q); await done(q);
    ok(await fits(), `DT397 AC15 ${lang}: ${(await q.locator(".rq-today").innerText()).replace(/\s+/g, " ")}`); await shot(q, "2c-" + lang);
    await edit(q); await swapFor(q, "Beef mince", "Soya"); t = await line(q); ok(await fits() && !/another dish|fifth/.test(t), `DT397 AC15 ${lang}: ${t}`); await shot(q, "3d-" + lang); await q.context().close(); }
  // ---- AC13: an account in memory, two phones ----
  { const dist = await acc.build(), main = { state: { ...sd, foods: [], meals: [], feedback: [], items: [] }, recordsOnly: true, recordsMovedAt: "2026-11-01T00:00:00Z", photosMovedAt: "2026-12-01T00:00:00Z", foodsCount: F.length, role: "coach", updatedAt: "2026-12-20T10:00:00.000Z",
      goal: { band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }, personal: { dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, plan: Array(7).fill({ work: true, kind: "rest" }) },
      safety: { situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConfirmedAt: "2026-10-06T09:00:00Z" } };
    const other = { ...J(REC), id: "r2", title: "Bean pot" }, acct = acc.account({ main, records: { foods: F, recipes: [J(REC), other], cards: [] } }), rec = (id) => acct.rec.recipes.find((r) => r.id === id)?.data;
    const phone = () => acc.phone(h.b, { U: h.U, dist, acct }), go = async (c, url, ms = 4500) => { const q = await c.newPage(); q.on("pageerror", (e) => errs.push(e.message)); await q.goto(h.U + url); await wait(q, ms); return q; };
    const a = await phone(); let q = await go(a, "/my-recipes/r1"); await q.close(); q = await go(a, "/my-recipes/r1"); const same2 = JSON.stringify(rec("r2")); acct.sent.ups = 0; acct.sent.dels = 0;
    await edit(q); await add(q, "Salt"); await done(q); await wait(q, 4000); ok(rec("r1").items.length === 6 && rec("r1").before?.was.items.length === 5 && acct.alive().recipes === 2, "DT397 AC13: the account has the salt, the recipe as it was with it, and no recipe more"); await q.close();
    const b2 = await phone(); let z = await go(b2, "/my-recipes/r1"); z = (await z.close(), await go(b2, "/my-recipes/r1")); ok(await z.locator(".rq-today").count() === 1, "a second phone shows Changed today"); await z.locator(".rq-today-undo").click(); await wait(z, 5000); ok(rec("r1").items.length === 5, "Undo there puts the account's recipe back"); await z.close();
    q = await go(a, "/my-recipes/r1", 6000); ok((await meals(q)).find((x) => x.id === "r1").items.length === 5, "and the first phone gets it");
    await edit(q); await swapFor(q, "Beef mince", "Soya"); await wait(q, 4500); const on = acct.alive().recipes, r1 = JSON.stringify(rec("r1").items.map((i) => [i.food.id, i.grams])); await undo(q); await wait(q, 4500); await done(q); await wait(q, 3000); await q.close();
    q = await go(a, "/my-recipes", 6000); ok(on === 3 && r1 === JSON.stringify(REC.items.map((i) => [i.food.id, i.grams])) && acct.alive().recipes === 2 && (await meals(q)).length === 2, `another dish is on the account (${on} recipes), Undo takes it off (${acct.alive().recipes}), and it does not come back; Beef chili's foods never changed`);
    ok(JSON.stringify(rec("r2")) === same2 && acct.alive().foods === F.length, "the other recipe and every food are as they were"); await a.close(); await b2.close(); }
  } catch (e) { ok(false, "walkthrough error: " + e.stack); }
  ok(errs.length === 0, "no page errors on the two phones " + errs.join("; ")); console.log(h.fails.length ? `${h.fails.length} FAILED` : "all ok"); await h.end(); })();
