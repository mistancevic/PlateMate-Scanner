// Story DT358, protection, release 1 (0.3.204, board DT358 on canvas Page 6; Coach Milan, Go 29 November 2026, 15:25). One
// record the app cannot read must never take the rest with it. On 29 November 2026 one stored meal without a taste made
// the app refuse its whole stored copy, start from empty, hide 44 recipes and the foods and delete their photos in the
// account. Now the app opens record by record: a meal, recipe or food that fails the check is set aside on the phone for 30
// days and everything else loads; one plain card on Today says so, with Save it as a file and OK; no red message. A stored
// copy that is no Chef Mealan data at all is set aside whole. The checks name DT358 AC1 to AC4.
// Never rewrite these lines to fit a change: whatever a phone stored, opening the app must lose nothing.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const PORT = "3589", U = `http://127.0.0.1:${PORT}`;
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.items = []; seed.title = "";
const food = (id, name, calories, protein, carbs, fats, fiber, extra = {}) => ({ ...seed.foods[0], id, name, brand: "", source: "label", calories, protein, carbs, fats, fiber, photo: undefined, photos: undefined, table: undefined, icon: undefined, places: [], ...extra });
const Q = food("q", "Körniger Frischkäse Tworog 2,5% Fett", 100, 12, 3, 4.5, 0, { barcode: "4056489000001" }), P = food("p", "Frischer Blätterteig", 400, 6, 36, 25, 1.5, { barcode: "4056489000002" }),
  E = food("e", "Eggs", 143, 12.6, 0.7, 9.5, 0, { source: "Reference table", refId: "egg" }), F = food("f", "Feta Leicht", 180, 17, 1, 12, 0, { barcode: "4056489000003" });
const it = (id, f, g, part) => ({ id, food: f, grams: g, locked: false, ...(part ? { part } : {}) });
const burek = { id: "m-burek", title: "Lazy Burek", kitchen: "Balkan", items: [it("a", Q, 250, "Filling"), it("b", P, 375, "Base"), it("d", E, 122, "Filling"), it("h", F, 150, "Filling")], makes: { n: 4, unit: "portions" }, portion: 224, savedAt: "2026-11-23T16:00:00Z",
  steps: ["Mix 250 g Körniger Frischkäse, 122 g eggs and 150 g Feta Leicht.", "Lay out 375 g Frischer Blätterteig, spread the filling, roll it up.", "Bake at 200 °C for 25 minutes."] };
const omelette = { id: "m-om", title: "Feta omelette", kitchen: "Balkan", items: [it("o1", E, 122), it("o2", F, 50)], portion: 172, savedAt: "2026-11-20T08:00:00Z", steps: ["Whisk 2 eggs with 50 g Feta Leicht.", "Cook in a hot pan for 4 minutes."] };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await sleep(500); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const fails = [], errs = [];
  const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails.push(m); };
  const part = (m, g) => { const k = g / m.items.reduce((n, i) => n + i.grams, 0); return { ...m, id: "c-" + m.id + g, items: m.items.map((i) => ({ ...i, grams: Math.round(i.grams * k) })), portion: m.items.reduce((n, i) => n + Math.round(i.grams * k), 0) }; };
  const card = (id, m, slotId, name, time, at, extra = {}) => ({ id, meal: m, status: "eaten", taste: "", notes: "", createdAt: at, slot: { date: "2026-11-26", slotId, name, time }, ...extra });
  const base = () => ({ ...seed, foods: [...seed.foods, Q, P, E, F], meals: [burek, omelette], feedback: [card("k1", part(burek, 224), "breakfast", "Breakfast", "07:30", "2026-11-26T06:40:00.000Z"), card("k2", part(omelette, 172), "breakfast", "Breakfast", "07:30", "2026-11-26T06:50:00.000Z"), card("k3", part(burek, 448), "lunch", "Lunch", "13:45", "2026-11-26T10:30:00.000Z")] });
  // what the phone stored: an object (a state), or a text (not Chef Mealan data at all)
  const open = async (stored) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, timezoneId: "Europe/Berlin", acceptDownloads: true }); const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
    await p.clock.install({ time: new Date("2026-11-26T12:10:00+01:00") });
    await p.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", typeof s === "string" ? s : JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
      localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: { weekdays: "work", hours: "fixed", move: "sitting", meals: 3 } }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: false, adultAt: "2026-10-06T09:00:00Z" }));
      localStorage.setItem("seeded", "1"); }, stored);
    await p.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await p.route("**/api/members/foods**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, foods: [] }) }));
    await p.goto(U + "/today"); await p.waitForTimeout(1800);
    return p;
  };
  const st = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  const aside = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("chefmealan-aside") || "[]"));
  const body = async (p) => ((await p.locator("body").innerText()) ?? "").replace(/\s+/g, " ");
  const RED = /could not be read\. It has been preserved|recovery backup/;
  try {
    // ---- AC1, AC2, AC3: one meal the app cannot read ----
    let s0 = base(); s0.feedback[1].status = "cooked";
    let p = await open(s0);
    let t = await body(p), s = await st(p), a = await aside(p), c = p.locator(".aside-card");
    ok(s.feedback.length === 2 && s.feedback.every((f) => f.id !== "k2") && s.meals.length === 2 && s.foods.length === s0.foods.length, `DT358 AC1: one of three meals has a status the app does not know: the other 2 meals, the 2 recipes and the ${s0.foods.length} foods load`);
    ok(a.length === 1 && a[0].k === "cards/k2" && a[0].data.status === "cooked" && a[0].data.meal.title === "Feta omelette", "DT358 AC1: the one meal is kept aside on the phone, as it was stored");
    ok(!RED.test(t) && await p.locator(".error, .toast-error").count() === 0, "DT358 AC1: no red message");
    ok(/Lazy Burek/.test(t) && await p.locator(".today-meals .today-row.is-eaten").count() === 2, "DT358 AC1: Today shows the two meals that were read (DT373: as rows)");
    const ct = (await c.innerText().catch(() => "")).replace(/\s+/g, " ");
    ok(await c.count() === 1 && /^One meal on this phone could not be read/.test(ct) && /Nothing was deleted\. That meal is kept aside on this phone for 30 days, and everything else is here\. Your account is untouched\./.test(ct), `DT358 AC2: the card says it in plain words (${ct.slice(0, 90)})`);
    const btns = await c.getByRole("button").allInnerTexts();
    // DT357 (0.3.207): here, without accounts, the phone is the owner's, so the card also has Open the log › (health.cjs checks it, and that a tester has none)
    ok(btns.join("|") === "Open the log ›|Save it as a file|OK" && (await c.getByRole("button").evaluateAll((bs) => bs.every((x) => x.getBoundingClientRect().height >= 44))), `DT358 AC2: its buttons are Save it as a file and OK, with the owner's Open the log ›, each at least 44 px high (${btns.join(", ")})`);
    for (let i = 0; i < 3; i++) { await p.reload(); await p.waitForTimeout(1500); }
    a = await aside(p); s = await st(p);
    ok(a.length === 1 && a[0].k === "cards/k2" && s.feedback.length === 2 && await p.locator(".aside-card").count() === 1 && !RED.test(await body(p)), "DT358 AC3: closed and opened three times: the part is still kept, the card is still there, nothing else changed");
    const [dl] = await Promise.all([p.waitForEvent("download"), p.locator(".aside-card").getByRole("button", { name: "Save it as a file" }).click()]);
    const file = JSON.parse(fs.readFileSync(await dl.path(), "utf8"));
    ok(/^chefmealan-set-aside-\d{4}-\d\d-\d\d\.json$/.test(dl.suggestedFilename()) && file.parts.length === 1 && file.parts[0].k === "cards/k2" && file.parts[0].data.status === "cooked", `DT358 AC3: Save it as a file gives the part (${dl.suggestedFilename()})`);
    await p.locator(".aside-card").getByRole("button", { name: "OK" }).click(); await p.waitForTimeout(400);
    ok(await p.locator(".aside-card").count() === 0, "DT358 AC3: OK closes the card");
    await p.reload(); await p.waitForTimeout(1500); a = await aside(p);
    ok(await p.locator(".aside-card").count() === 0 && a.length === 1 && a[0].seen === true, "DT358 AC3: after OK the card does not come again for that part, and the part is still kept");
    await p.context().close();
    // ---- a recipe and a food the app cannot read ----
    s0 = base(); s0.meals[1] = { ...s0.meals[1], portion: 0 }; s0.foods[s0.foods.length - 1] = { ...s0.foods[s0.foods.length - 1], name: 7 };
    p = await open(s0); s = await st(p); a = await aside(p);
    const ct2 = (await p.locator(".aside-card").innerText().catch(() => "")).replace(/\s+/g, " ");
    ok(s.meals.length === 1 && s.meals[0].id === "m-burek" && s.foods.length === s0.foods.length - 1 && s.feedback.length === 3 && a.map((x) => x.k).sort().join(",") === "foods/f,recipes/m-om", `DT358 AC1: a recipe and a food that fail are set aside alone; the other recipe, the other foods and the 3 meals load (${a.map((x) => x.k).join(", ")})`);
    ok(/^A part of this phone's copy could not be read/.test(ct2) && /kept aside on this phone for 30 days \(recipes: 1, foods: 1\)/.test(ct2), `DT358 AC2: with more than one part the card counts them (${ct2.slice(0, 150)})`);
    await p.locator("nav button").filter({ hasText: "Recipes" }).click(); await p.waitForTimeout(1200);
    // changed by DT363 (0.4.0): the one list also shows meals, so the eaten omelette may show as a meal, never as a recipe
    ok(/Lazy Burek/.test(await body(p)) && !(await p.locator(".recipe-tile:not(.dish-tile)").filter({ hasText: "Feta omelette" }).count()), "DT358 AC1: Recipes shows the recipe that was read");
    await p.context().close();
    // ---- AC4: not Chef Mealan data at all ----
    p = await open("this is not a Chef Mealan copy {"); t = await body(p); a = await aside(p); s = await st(p);
    const ct3 = (await p.locator(".aside-card").innerText().catch(() => "")).replace(/\s+/g, " ");
    ok(a.length === 1 && a[0].k === "whole" && a[0].raw === "this is not a Chef Mealan copy {" && !RED.test(t), "DT358 AC4: a stored copy that is no Chef Mealan data is kept aside whole, with no red message");
    ok(/^This phone's copy could not be read/.test(ct3) && /Nothing was deleted\. The copy is kept aside on this phone for 30 days\./.test(ct3) && !/Your account's copy is loaded/.test(ct3), `DT358 AC4: the card says so; with no account it does not speak of one (${ct3.slice(0, 110)})`);
    ok(s && s.version === 1 && Array.isArray(s.feedback), "DT358 AC4: the app runs on a new copy and saves it");
    await p.reload(); await p.waitForTimeout(1500); a = await aside(p);
    ok(a.length === 1 && a[0].k === "whole" && await p.locator(".aside-card").count() === 1, "DT358 AC4: closed and opened: the copy is still kept aside");
    await p.context().close();
    ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.slice(0, 3).join(" | ") : ""));
  } catch (e) { ok(false, "walkthrough error: " + (e && e.message)); }
  finally { await b.close(); server.kill(); process.exit(fails.length ? 1 : 0); }
})();
