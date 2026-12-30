// DT375 (0.4.36): on an account in memory with a second phone: a planned meal is cooked, taken out while I cook, and cooked to the end. The
// cook keeps its steps, its record is there once, and every recipe, food and earlier meal on the account stays as it was.
const fs = require("node:fs"), path = require("node:path"), start = require("./plate157.cjs"), acc = require("../account/start.cjs"), J = (x) => JSON.parse(JSON.stringify(x));
const sd = JSON.parse(fs.readFileSync(path.join(__dirname, "seed.json"), "utf8")), mk = (id, name, k, p) => J({ ...sd.foods[0], id, name, brand: "", notes: "", source: "reference", barcode: undefined, calories: k, protein: p, fats: 5, carbs: 20, fiber: 3, photo: undefined, photos: undefined });
const F = [mk("len", "Lentils, dry", 350, 25), mk("car", "Carrots", 41, 1)], it = (l, a) => l.map(([k, g], i) => ({ id: a + i, food: F.find((f) => f.id === k), grams: g, locked: false }));
const pad = (n) => String(n).padStart(2, "0"), T = new Date(Date.now() + 86400000), TOM = `${T.getFullYear()}-${pad(T.getMonth() + 1)}-${pad(T.getDate())}`;
(async () => { const h = await start("3804"), ok = h.ok, errs = [], wait = (p, n) => p.waitForTimeout(n);
  try { const dist = await acc.build(), R = { id: "r1", title: "Lentil soup", makes: { n: 1, unit: "portions" }, items: it([["len", 100], ["car", 100]], "k"), portion: 200, savedAt: "2026-11-10T10:00:00Z", steps: ["Rinse the lentils.", "Cut the carrots.", "Simmer."] }, R2 = { ...J(R), id: "r2", title: "Bean pot" };
    const old = { id: "f-old", meal: J({ ...R2 }), recipeId: "r2", status: "eaten", taste: "good", notes: "", createdAt: "2026-12-01T12:00:00Z" };
    const plan = { [TOM]: { lunch: { title: R.title, kcal: 391, protein: 26, source: "mine", mealId: "r1", items: R.items, portion: 200, servings: 1, amount: 1, usual: 1 } } };
    const main = { state: { ...sd, foods: [], meals: [], feedback: [], items: [], title: "" }, recordsOnly: true, recordsMovedAt: "2026-11-01T00:00:00Z", photosMovedAt: "2026-12-01T00:00:00Z", foodsCount: F.length, role: "coach", updatedAt: "2026-12-20T10:00:00.000Z", goal: { band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }, personal: { dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, plan: Array(7).fill({ work: true, kind: "rest" }) },
      safety: { situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConfirmedAt: "2026-10-06T09:00:00Z" } };
    const acct = acc.account({ main, records: { foods: F, recipes: [J(R), R2], cards: [old] } }), rec = (k, id) => acct.rec[k].find((x) => x.id === id)?.data;
    const go = async (c, url, ms = 4500) => { const q = await c.newPage(); q.on("pageerror", (e) => errs.push(e.message)); await q.goto(h.U + url); await wait(q, ms); return q; };
    const local = (q) => q.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1"))), tap = async (q, l, n = 1200) => { await l.first().click(); await wait(q, n); };
    const step = async (q, to) => { for (let i = 0; i < 14; i++) { if (to === "end" ? await q.locator(".cook-to-eat").count() : new RegExp(`STEP ${to}\\b`, "i").test(await q.locator("main").innerText())) return; await tap(q, q.locator("main button").filter({ hasText: /^(Next|Step \d|Done)/ }).last(), 500); } };
    const a = await acc.phone(h.b, { U: h.U, dist, acct }); let q = await go(a, "/plan"); await q.evaluate((p) => localStorage.setItem("chefmealan-planned", JSON.stringify(p)), plan); await q.close();
    q = await go(a, `/plan?day=${TOM}`); const was = { r1: JSON.stringify(rec("recipes", "r1")), r2: JSON.stringify(rec("recipes", "r2")), old: JSON.stringify(rec("cards", "f-old")) }, n0 = acct.alive();
    const same = (m) => { const n = acct.alive(); ok(JSON.stringify(rec("recipes", "r1")) === was.r1 && JSON.stringify(rec("recipes", "r2")) === was.r2 && JSON.stringify(rec("cards", "f-old")) === was.old && n.foods === n0.foods && n.recipes === n0.recipes, `${m}: every recipe, food and earlier meal on the account is as it was (${JSON.stringify(n)})`); };
    const row = (z) => z.locator(".plan-slot-set, .plan-slot-ahead").filter({ hasText: "Lentil soup" });
    // taken out while I cook
    await tap(q, row(q)); await tap(q, q.locator(".plan-block-prep")); await step(q, 2); await tap(q, q.locator("button").filter({ hasText: /Close/ })); await tap(q, q.locator(".rq-back"));
    ok(/Cooking now · step 2 of 3/.test(await row(q).innerText()), "tomorrow's lunch is being cooked"); await q.getByRole("button", { name: /^Empty lunch/i }).first().evaluate((e) => e.click()); await wait(q, 6000);
    let s = await local(q); ok(await row(q).count() === 0 && s.cook?.stage === "make" && !s.cook.filling && s.cook.ui.ticks.includes("s0"), "out of the plan: the cook stays, with its ticks, in no slot"); same("taken out while I cook"); await q.close();
    q = await go(a, "/today"); s = await local(q); ok(s.cook?.ui.ticks.includes("s0") && /Cooking now/.test(await q.locator(".open-cook").innerText()), "closed and opened: the cook is there"); await q.close();
    // cooked to the end, for its slot
    q = await go(a, "/plan"); await q.evaluate((p) => localStorage.setItem("chefmealan-planned", JSON.stringify(p)), plan); await q.close(); q = await go(a, `/plan?day=${TOM}`);
    await tap(q, row(q)); await tap(q, q.locator(".plan-block-prep")); await step(q, "end"); await tap(q, q.locator(".cook-to-eat"), 6500);
    ok(/Cooked · /.test(await row(q).innerText()), "Cooked: the Plan on tomorrow says it"); same("cooked for tomorrow");
    const c = acct.rec.cards.filter((x) => x.data?.waits); ok(c.length === 1 && c[0].data.slot?.date === TOM && (await local(q)).later?.length === 1, "its record is on the account once, and the cook I took out waits in Saved for later"); await q.close();
    const b = await acc.phone(h.b, { U: h.U, dist, acct }); let z = await go(b, "/plan"); await z.close(); z = await go(b, `/plan?day=${TOM}`);
    ok(/Cooked · /.test(await row(z).innerText()), "a second phone, whose plan does not know the meal, says Cooked too"); same("a second phone"); await a.close(); await b.close();
  } catch (e) { ok(false, "walkthrough error: " + e.stack); }
  ok(!errs.length, "no page errors " + errs.join("; ")); console.log(h.fails.length ? `${h.fails.length} FAILED` : "all ok"); await h.end(); process.exit(h.fails.length ? 1 : 0); })();
