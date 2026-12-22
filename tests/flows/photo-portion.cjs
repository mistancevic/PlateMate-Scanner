// B152 (0.3.216, board Stories318; Coach Milan, A 2 December 2026 09:58, Go 20:05): a photo of one portion onto the whole dish.
// A whole Prawn fusilli on the Plate (shrimp 700 g, tomato passata 500 g, olive oil 50 g, pasta 500 g), then a photo of one
// portion. AC1: the screen finds the foods on the plate already and Use the photo for my plate comes first. AC2: Chef Mealan
// says how much of the plate the photo is (about 500 of 3,080 kcal, about 6 portions). AC3: the foods stay, the photo goes
// with the plate and shows with Remove the photo. AC4: Save it keeps the photo and 6 portions. AC5: Add to my plate brings
// only the new food, and is not offered when nothing is new. AC6: a photo with no same food asks as in main. AC7: Start a new
// plate, Remove the photo, Back to the photo as in main. AC8: after every write the app is closed and opened again. AC9:
// Srpski and German at 360 px. The read is answered by the page (no AI).
// Changed by story DT379 (0.4.14, board Stories332; Coach Milan, Go 15 December 2026, 16:46): a photo of other foods is checked on the
// photo screen and joins (AC6); a photo of foods on the plate already still asks.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): the Plate has no Save it; the recipe is made by the Plate's last row, Make a recipe › (rb.cjs), and it keeps the portions the photo told.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8"));
seed.items = []; seed.meals = []; seed.feedback = []; seed.goals = { ...seed.goals, calories: 2750, protein: 180, fats: 90, carbs: 300 };
const PORT = "3633", U = `http://127.0.0.1:${PORT}`;
const PLATE = fs.readFileSync(path.join(ROOT, "tests/flows/plate.jpg"));
const F = (n, g, kcal, p, f, c, fi) => ({ name: n, grams: g, low: Math.round(g * 0.75), high: Math.round(g * 1.3), calories: kcal, protein: p, fats: f, carbs: c, fiber: fi, confidence: "medium" });
const PORTION = [F("Prawns", 50, 99, 24, 0.3, 0.2, 0), F("Tomato passata", 80, 38, 1.6, 0.2, 7, 1.5), F("Olive oil", 8, 884, 0, 100, 0, 0), F("Pasta, cooked", 220, 158, 5.8, 0.9, 31, 1.8)];
const READ = { dish: "Prawn fusilli in tomato sauce", foods: PORTION, unsure: null };
const READ2 = { ...READ, foods: [...PORTION, F("Mixed salad, dressed", 90, 60, 1.2, 4.5, 3.5, 1.5)] };
const READ0 = { dish: "Grilled chicken with rice", foods: [F("Chicken breast, grilled", 180, 165, 31, 3.6, 0, 0), F("Rice, cooked", 150, 130, 2.7, 0.3, 28, 0.4)], unsure: null };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await sleep(500); } }
  const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  const fails = []; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails.push(m); };
  const errs = []; let ip = 0;
  const open = async (read, lang = "en", width = 390) => {
    const ctx = await b.newContext({ viewport: { width, height: 900 }, timezoneId: "Europe/Berlin", locale: "en-GB", permissions: ["camera"] });
    const p = await ctx.newPage(); p.setDefaultTimeout(8000); p.on("pageerror", (e) => errs.push(e.message));
    await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.216.0.${++ip}` });
    await p.clock.setFixedTime(new Date("2026-12-01T18:30:00+01:00"));
    await p.addInitScript(([s, lang]) => { if (localStorage.getItem("seeded")) return;
      const mk = (id, name, kcal, pr, fa, ca, fi, refId) => ({ id: "f-" + id, name, brand: "", basis: "100g", ...(refId ? { refId } : {}), calories: kcal, protein: pr, fats: fa, carbs: ca, fiber: fi, source: "Reference table", notes: "", reviewedAt: "2026-09-25T00:00:00.000Z", readyToEat: false });
      const fs = [mk("shrimp", "Shrimp, raw", 85, 20, 0.5, 0, 0, "shrimp"), mk("passata", "Tomato passata", 38, 1.6, 0.2, 6, 1.5), mk("oil", "Olive oil", 884, 0, 100, 0, 0, "olive-oil"), mk("pasta", "Pasta, dry", 371, 13, 1.5, 72, 3)];
      s.foods = [...s.foods, ...fs]; s.items = [700, 500, 50, 500].map((g, i) => ({ id: "d" + i, food: fs[i], grams: g, locked: false })); s.title = "Prawn fusilli";
      localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); localStorage.setItem("chefmealan-lang", lang);
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "exact" }));
      localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "female", birthYear: 1990, heightCm: 168, weightKg: 64, kitchens: ["Balkan", "Italian"], plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: "active" }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConsentAt: "2026-10-06T09:00:00Z" }));
      localStorage.setItem("seeded", "1"); }, [seed, lang]);
    await require("./adult.cjs")(p);
    await p.route("**/api/plate-photo", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(read) }));
    await p.route("**/api/dish", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ makesIt: true, why: "A pasta dish.", around: "", better_as: "" }) }));
    await p.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await p.route("**/api/members/foods**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, foods: [] }) }));
    await p.goto(`${U}/plate`); await sleep(1500); return p;
  };
  const photo = async (p, read = true) => { await (await require("./more.cjs")(p, "mp")).click(); await sleep(1200);
    await p.locator(".camera-ui input[type=file]").first().setInputFiles({ name: "plate.jpg", mimeType: "image/jpeg", buffer: PLATE }); await sleep(1300);
    if (await p.locator(".cam-analyze").count()) { await p.locator(".cam-analyze").click(); await sleep(1000); }
    if (read) { await p.locator(".pa-screen .pa-go .pill-primary, .pa-screen button:has-text('Read the plate')").first().click(); await sleep(1800); } };
  const st = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  const reopen = async (p) => { await p.reload(); await sleep(1600); };
  const buttons = (p) => p.locator(".plate-ask .pa-go .pill").allInnerTexts();
  // SHOTS=<dir> keeps a picture of each new screen, for the board
  const snap = async (p, name) => { if (!process.env.SHOTS) return; const h = await p.evaluate(() => document.documentElement.scrollHeight); const v = p.viewportSize();
    await p.setViewportSize({ width: v.width, height: h }); await sleep(300); await p.screenshot({ path: path.join(process.env.SHOTS, name + ".png") }); await p.setViewportSize(v); };
  const grams = (s) => s.items.map((i) => `${i.food.name} ${i.grams}`).join(", ");
  const DISH = "Shrimp, raw 700, Tomato passata 500, Olive oil 50, Pasta, dry 500";
  try {
    // ---- AC1, AC2, AC5 (nothing new): the screen
    let p = await open(READ); await photo(p);
    ok(await p.locator(".plate-ask-same").count() === 1, "AC1: the screen for a photo with foods on the plate already");
    ok(/same foods/.test(await p.locator(".warn-box").innerText()), "AC1: the warning says the photo shows the same foods");
    const chef = await p.locator(".plate-ask-same .chef-line").innerText();
    ok(/All of them are on your plate already/.test(chef), "AC1: Chef Mealan says all of them are on the plate already: " + chef.replace(/\s+/g, " ").slice(0, 160));
    ok(/about 500 kcal of its 3,080 kcal, so about 6 portions/.test(chef), "AC2: about 500 of its 3,080 kcal, so about 6 portions");
    ok(JSON.stringify(await buttons(p)) === JSON.stringify(["Use the photo for my plate", "Start a new plate"]), "AC1, AC5: Use the photo first; no Add to my plate when nothing is new: " + (await buttons(p)).join(" | "));
    await snap(p, "same-all");
    // ---- AC3: Use the photo for my plate
    await p.getByRole("button", { name: "Use the photo for my plate" }).click(); await sleep(900);
    let s = await st(p);
    ok(grams(s) === DISH && s.title === "Prawn fusilli", "AC3: the foods, amounts and name stay: " + grams(s));
    ok(s.photo?.joined === true && s.photo.part?.n === 6 && s.photo.part.kcal === 500 && s.photo.part.of === 3080, "AC3: the photo goes with the plate, 6 portions: " + JSON.stringify(s.photo?.part));
    await snap(p, "plate-part"); const line = p.locator(".photo-on-plate");
    ok(await line.count() === 1 && /one portion of this plate: about 500 kcal of its 3,080 kcal, so about 6 portions/.test(await line.innerText()), "AC3: the Plate shows the photo with the line");
    ok(await line.locator("img").count() === 1 && await line.getByRole("button", { name: "Remove the photo" }).count() === 1, "AC3: the photo and Remove the photo");
    await reopen(p); s = await st(p);
    ok(grams(s) === DISH && s.photo?.part?.n === 6 && await p.locator(".photo-on-plate").count() === 1, "AC8: closed and opened, the plate and its photo are there");
    // ---- AC4: Make a recipe › (it was Save it)
    await require("./rb.cjs").make(p); await require("./rb.cjs").done(p); await require("./chef.cjs").toPlate(p, 900);
    s = await st(p); let m = s.meals[0];
    ok(m && m.title === "Prawn fusilli" && m.makes?.n === 6 && m.portion === 292, "AC4: My recipes has Prawn fusilli, 6 portions: " + JSON.stringify(m && { t: m.title, makes: m.makes, portion: m.portion }));
    ok(m && m.items.map((i) => `${i.food.name} ${i.grams}`).join(", ") === DISH && m.items.every((i) => !i.est), "AC4: its foods are the whole dish");
    ok(m && (typeof m.photo === "string" && m.photo.length > 20 || (m.photoSigs ?? []).filter(Boolean).length > 0), "AC4: with the photo: " + JSON.stringify(m && { photo: typeof m.photo === "string" ? m.photo.slice(0, 30) : m.photo, sigs: m.photoSigs }));
    await reopen(p); s = await st(p); m = s.meals.find((x) => x.title === "Prawn fusilli");
    ok(m && m.makes?.n === 6 && (m.photo || (m.photoSigs ?? []).length || m.photoCount), "AC8: closed and opened, the recipe keeps its photo and portions");
    // Remove the photo on the Plate: the photo leaves, the foods stay
    await p.locator(".photo-on-plate").getByRole("button", { name: "Remove the photo" }).click(); await sleep(600); s = await st(p);
    ok(!s.photo && grams(s) === DISH && await p.locator(".photo-on-plate").count() === 0, "AC3: Remove the photo on the Plate takes only the photo");
    await reopen(p); ok(!(await st(p)).photo, "AC8: closed and opened, the photo stays removed");
    await p.context().close();
    // ---- AC5: one new food
    p = await open(READ2); await photo(p);
    ok(/Mixed salad is new; the rest is on your plate already/.test(await p.locator(".plate-ask-same .chef-line").innerText()), "AC5: Chef Mealan says mixed salad is new");
    ok(JSON.stringify(await buttons(p)) === JSON.stringify(["Use the photo for my plate", "Add to my plate", "Start a new plate"]), "AC5: three answers, Use the photo first: " + (await buttons(p)).join(" | "));
    ok(/only mixed salad joins, marked ~/.test(await p.locator(".plate-ask-same > small").innerText()), "AC5: the help says only mixed salad joins");
    await snap(p, "same-some"); await p.getByRole("button", { name: "Add to my plate" }).click(); await sleep(900); s = await st(p); await snap(p, "plate-added");
    ok(grams(s) === DISH + ", Mixed salad, dressed 90" && !!s.items[4].est, "AC5: only mixed salad joins, marked ~: " + grams(s));
    ok(/Mixed salad joined your plate, marked ~/.test(await p.locator(".photo-on-plate").innerText()), "AC5: the Plate's line says mixed salad joined");
    await reopen(p); ok(grams(await st(p)) === DISH + ", Mixed salad, dressed 90", "AC8: closed and opened, five foods");
    await p.context().close();
    // ---- AC6: no same food: as in main
    p = await open(READ0); await photo(p);
    ok(await p.locator(".plate-ask").count() === 0 && await p.locator(".photo-check-row").count() === 2, "AC6, changed by DT379: no question; the two foods of the photo to check");
    await p.getByRole("button", { name: "Add to my plate" }).click(); await sleep(800);
    ok((await st(p)).items.length === 6, "AC6: both foods join, as in main");
    await p.context().close();
    // ---- AC7: Remove the photo, Back to the photo, Start a new plate
    p = await open(READ); await photo(p);
    await p.locator(".plate-ask-same").getByRole("button", { name: "Remove the photo" }).click(); await sleep(700); s = await st(p);
    ok(grams(s) === DISH && !s.photo, "AC7: Remove the photo leaves the plate as it was");
    await photo(p); await p.getByRole("button", { name: "Back to the photo" }).click(); await sleep(700);
    ok(await p.locator(".pa-screen").count() === 1 && grams(await st(p)) === DISH, "AC7: Back to the photo, nothing changed");
    await p.locator(".pa-screen button:has-text('Read the plate')").first().click(); await sleep(1800);
    await p.getByRole("button", { name: "Start a new plate" }).click(); await sleep(900); s = await st(p);
    ok(s.items.length === 4 && s.items.every((i) => i.est) && s.meals.some((m) => m.title === "Prawn fusilli" && m.draft), "AC7: Start a new plate: the photo's foods; Prawn fusilli in My recipes, as a Draft");
    await p.context().close();
    // ---- AC9: Srpski and German at 360 px
    for (const lang of ["sr", "de"]) {
      p = await open(READ2, lang, 360); await photo(p);
      const fit = await p.evaluate(() => { const bs = [...document.querySelectorAll(".plate-ask .pa-go .pill")].map((x) => x.getBoundingClientRect());
        return { n: bs.length, h: [...new Set(bs.map((r) => Math.round(r.height)))], over: document.documentElement.scrollWidth > 360, raw: /\{\w+\}/.test(document.querySelector("main").innerText) }; });
      ok(fit.n === 3 && fit.h.length === 1 && fit.h[0] >= 44 && !fit.over && !fit.raw, `AC9 ${lang}: three answers one size, nothing wider than 360 px: ` + JSON.stringify(fit));
      await p.locator(".plate-ask .pa-go .pill").first().click(); await sleep(900);
      const l = await p.evaluate(() => { const e = document.querySelector(".photo-on-plate"); return e ? { w: e.getBoundingClientRect().right, raw: /\{\w+\}/.test(e.innerText) } : null; });
      ok(l && l.w <= 360 && !l.raw && !(await p.evaluate(() => document.documentElement.scrollWidth > 360)), `AC9 ${lang}: the Plate's line fits: ` + JSON.stringify(l));
      await p.context().close();
    }
  } catch (e) { ok(false, "no error: " + e.message.slice(0, 300)); }
  ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join(" | ") : ""));
  await b.close(); server.kill();
  console.log(fails.length ? `${fails.length} FAILED` : "all ok");
  process.exit(fails.length ? 1 : 0);
})();
