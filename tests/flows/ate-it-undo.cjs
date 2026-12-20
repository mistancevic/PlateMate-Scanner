// B139 (0.3.141, board Stories214; Coach Milan 12 November 14:02 to 14:41, Go 14:45): a ✓ only on what is done. Next on Today:
// Change it on the left, I ate it on the right, no ✓. After I ate it the meal is in Today's meals with ✓ Eaten, by the plan,
// and on its card Undo (while you stay on Today) and Change or delete ›, which opens the meal with Change it and a red-border
// Delete this meal. Serbian and German. Changed by DT373 (0.4.7): the rows of Today's meals hold it.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path"), fs = require("node:fs");
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8")); seed.feedback = []; seed.items = [];
const F = (n) => seed.foods.find((x) => x.name === n);
seed.meals = [{ id: "sarma", title: "Sarma with skyr", savedAt: "2026-10-01T08:00:00Z", portion: 400, items: [["Rice, cooked", 150], ["Chicken breast, cooked", 150], ["Skyr, natural", 100]].map(([n, g], i) => ({ id: "s" + i, food: F(n), grams: g, locked: true })) },
  { id: "oats", title: "Oats with skyr", savedAt: "2026-10-01T08:00:00Z", portion: 260, items: [["Oats", 60], ["Skyr, natural", 200]].map(([n, g], i) => ({ id: "o" + i, food: F(n), grams: g, locked: true })) }];
const planned = { "2026-11-12": { lunch: { title: "Sarma with skyr", kcal: 610, protein: 52, source: "mine", mealId: "sarma", items: seed.meals[0].items }, dinner: { title: "Oats with skyr", kcal: 420, protein: 34, source: "mine", mealId: "oats", items: seed.meals[1].items } } };
const PORT = "3505", U = `http://127.0.0.1:${PORT}`;
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  const open = async (lang = "en", width = 390) => {
    const ctx = await b.newContext({ viewport: { width, height: 1400 }, timezoneId: "Europe/Berlin" }); const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message));
    await page.clock.setFixedTime(new Date("2026-11-12T12:40:00+01:00"));
    await page.addInitScript(({ s, planned, lang }) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); localStorage.setItem("chefmealan-planned", JSON.stringify(planned));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z" }));
      if (lang !== "en") localStorage.setItem("chefmealan-lang", lang); localStorage.setItem("seeded", "1"); }, { s: seed, planned, lang });
    await require("./adult.cjs")(page);
    await page.goto(U + "/today"); await page.waitForTimeout(1500);
    return { ctx, page };
  };
  const cards = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).feedback);
  try {
    // changed by DT373 (0.4.7, board Stories325): Next and its card are rows of Today's meals now
    // changed by B187 (0.4.19, board Stories342): I ate it, its Undo and the ✓ they carried are gone. A meal counts when its
    // time has passed and says As planned with a ✓; before that it says Planned, with none; the cross is its one button
    let { ctx, page } = await open();
    const lunchRow = () => page.locator(".today-meals .today-row").filter({ hasText: /^Lunch/ }).first();
    const later = async (page) => { await page.clock.setFixedTime(new Date("2026-11-12T13:50:00+01:00")); await page.evaluate(() => window.dispatchEvent(new Event("focus"))); await page.waitForTimeout(900); };
    ok(/Lunch, \d\d:\d\d · next/.test(await lunchRow().innerText()) && /Planned · /.test(await lunchRow().innerText()) && await lunchRow().locator(".today-row-sub svg").count() === 0, "Next: the lunch's row says next and Planned, with no ✓");
    ok(await page.locator("main").getByRole("button", { name: /I ate it|Undo/ }).count() === 0 && await lunchRow().locator("button").count() === 1, "no I ate it and no Undo on Today; the row has one button");
    await later(page);
    ok(/Sarma with skyr/.test(await lunchRow().innerText()) && /^As planned · /.test((await lunchRow().locator(".today-row-sub").innerText()).trim()) && await lunchRow().locator(".today-row-sub svg").count() === 1, "13:50: the meal says ✓ As planned");
    const x = lunchRow().locator(".slot-x");
    ok(await x.evaluate((e) => { const r = e.getBoundingClientRect(); return r.height >= 44 && r.width >= 44; }) && /Sarma with skyr/.test(await x.getAttribute("aria-label")), "its cross is 44 px or more and says which meal it takes out");
    const row2 = lunchRow();
    await row2.locator(".today-row-text").click(); await page.waitForTimeout(700);
    const pm = page.locator(".past-meal");
    ok(/Sarma with skyr/.test(await pm.innerText()) && (await pm.locator(".pm-back").innerText()).trim() === "‹ Today" && await pm.getByRole("button", { name: "Change it" }).count() === 1, "the row opens the meal: ‹ Today, Change it");
    const del = pm.getByRole("button", { name: "Delete this meal" });
    ok(await del.evaluate((x) => x.classList.contains("pill") && getComputedStyle(x).borderTopWidth !== "0px" && x.getBoundingClientRect().height >= 44), "Delete this meal is a button with a border, 44 px or more");
    await del.click(); await page.waitForTimeout(200);
    await pm.getByRole("button", { name: "Sure? Delete this meal" }).click(); await page.waitForTimeout(900);
    ok((await cards(page)).length === 0 && await page.locator(".past-meal").count() === 0 && /Pick a meal/.test(await lunchRow().innerText()), "deleted: back on Today, lunch is open, and the clock does not count it again");
    await page.reload(); await page.waitForTimeout(1500);
    ok((await cards(page)).length === 0 && /Pick a meal/.test(await lunchRow().innerText()), "closed and opened: it stays deleted");
    await ctx.close();
    // the cross: out of Today, stored
    ({ ctx, page } = await open()); await later(page); await lunchRow().locator(".slot-x").click(); await page.waitForTimeout(900);
    ok((await cards(page)).length === 1 && (await cards(page))[0].status === "not-used" && (await cards(page))[0].meal.items.length === 3 && /Pick a meal/.test(await lunchRow().innerText()), "the cross: lunch is open, and the meal stays stored with its foods");
    await ctx.close();
    for (const [lang, width, re] of [["sr-Latn", 390, /Kako je planirano · /], ["de", 360, /Wie geplant · /]]) {
      ({ ctx, page } = await open(lang, width)); await later(page);
      const r = page.locator(".today-meals .today-row.is-eaten").first();
      ok(re.test(await r.innerText()) && await r.locator(".slot-x").count() === 1 && await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${lang}: ${re.source} with its cross, fits ${width} px`);
      await ctx.close();
    }
  } catch (e) { ok(false, "walkthrough crashed: " + (e && e.message)); }
  ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.join(" | ") : ""}`);
  await b.close(); server.kill();
  console.log(fail ? `\n${fail} FAILED` : "\nall passed"); process.exit(fail ? 1 : 0);
})();
