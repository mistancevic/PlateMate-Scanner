// B168 and DT349 (0.3.193, board B168 and DT349, canvas Page 6; Coach Milan, Go 25 November 2026, 14:38 and 14:42; nutrition
// rule N17, design rule D14). The recipe page is for reading and deciding. On top, fixed, the recipe as written: the PD card
// is the Plate's card (PdCard) for the whole recipe, its numbers open under it, and the Nutrition table keeps one serving, all
// and 100 g. Servings is the one choice: chips 1 to 5, one tap each, and − and + always under them, grey until used; the line
// and Foods follow it, saved with the recipe. At the end, What do you do with it?: Plan it opens the Plate's day and meal
// block, shows my portion for the meal picked, and puts it in the plan, asking first when that meal holds something already;
// Put it on the Plate was Change it first. A serving is the recipe's equal share; a portion is mine.
// Changed by DT394 (0.4.22, board Stories345): the Servings block left the page; dt394-how-many.cjs has the count in Prepare it.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): the page has the Add a photo row in the place of the placeholder picture; how many it makes is the last line of Foods; the Plan block opens the Plate's own sheet in the place of What do you do with it? (AC10, AC17). My portion for the meal I pick goes in at once, and a slot that holds a meal shows it with its cross, so nothing is asked about first.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(__dirname, "seed.json"), "utf8")); seed.items = [];
const food = (id, name, calories, protein, carbs, fats, fiber, extra = {}) => ({ ...seed.foods[0], id, name, brand: "", source: "label", calories, protein, carbs, fats, fiber, photo: undefined, photos: undefined, ...extra });
const Q = food("q", "Körniger Frischkäse Tworog 2,5% Fett", 100, 12, 3, 4.5, 0, { barcode: "4056489000001" }), P = food("p", "Frischer Blätterteig", 400, 6, 36, 25, 1.5, { barcode: "4056489000002" }),
  E = food("e", "Eggs", 143, 12.6, 0.7, 9.5, 0, { source: "Reference table", refId: "egg" }), F = food("f", "Feta Leicht", 180, 17, 1, 12, 0, { barcode: "4056489000003" }),
  S = food("s", "Skyr", 63, 11, 4, 0.2, 0, { source: "Reference table" });
const it = (id, f, g, part) => ({ id, food: f, grams: g, locked: false, ...(part ? { part } : {}) });
const burek = { id: "m-burek", title: "Lazy Burek", items: [it("a", Q, 250, "Filling"), it("b", P, 375, "Base"), it("d", E, 122, "Filling"), it("h", F, 150, "Filling")], makes: { n: 4, unit: "portions" }, portion: 224, savedAt: "2026-11-23T16:00:00Z", steps: ["Mix, lay out, bake at 200 °C for 25 minutes."] };
const skyr = { id: "m-skyr", title: "Skyr cup", items: [it("x", S, 250)], portion: 250, savedAt: "2026-11-23T16:00:00Z", steps: ["Spoon it into a bowl."] };
const PORT = "3618", U = `http://127.0.0.1:${PORT}`;
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  const open = async (url) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, timezoneId: "Europe/Berlin" }); const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message));
    await page.clock.setFixedTime(new Date("2026-11-24T08:00:00+01:00"));
    await page.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z" }));
      localStorage.setItem("seeded", "1"); }, { ...seed, foods: [...seed.foods, Q, P, E, F, S], meals: [burek, skyr], feedback: [] });
    await require("./adult.cjs")(page);
    await page.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await page.goto(U + url); await page.waitForTimeout(1500);
    return page;
  };
  const txt = async (loc) => ((await loc.count()) ? (await loc.first().textContent()).replace(/\s+/g, " ").trim() : "");
  const grams = (p) => p.locator("section.rq-foods .rq-food").evaluateAll((rs) => rs.map((r) => r.lastElementChild.textContent.replace(/\s+/g, " ").trim()));
  try {
    let p = await open("/my-recipes/m-burek");
    const card = p.locator(".rq-readout").first(), HOW = p.locator("section.rq-howmuch"), ACT = p.locator("section.rq-actions");
    // ---- B168: the top is the recipe as written ----
    const top = await txt(card.locator(".readout-top")), rows = await txt(card.locator(".rd-rows"));
    ok(!/The whole recipe/.test(top) && /1\s*All 4\s*Energy, kcal\s*549\s*2,194\s*Weight, g\s*224\s*897\s*Protein, g\s*23\s*93/.test(rows), `B168 AC1, changed by DT356 (0.4.38): the PD card shows 1 and All 4: ${top} | ${rows}`);
    await card.locator(".letters-row").click(); await p.waitForTimeout(400);
    // changed by DT356 step 2 (0.4.39): one table, opened by the letters; the one at the end of the page is gone
    const N = require("./nutrition.cjs"), NU = await N.read(p);
    ok(NU.head.slice(0, 4).join("|") === "Servings|1|4|100 g" && NU.rows.weight.slice(1, 3).join("|") === "224|897" && NU.rows.energy.slice(1, 3).join("|") === "549|2,194", "B168 AC2, AC3: the numbers say 1, 4 and 100 g: " + NU.head.join(" | ") + " // " + NU.rows.energy.join(" "));
    ok(await card.locator(".nut").count() === 0 && await p.locator(".rq-readout + .nut").count() === 1 && await p.locator("section.nt-card").count() === 0, "DT349 AC2, DT356 AC12: the numbers open under the card, not inside it, and there is one table");
    await card.locator(".letters-row").click(); await p.waitForTimeout(300); ok(await p.locator(".nut").count() === 0, "DT356 AC12: a second tap closes it");
    ok(/^Makes 4 servings\s*Your count/.test(await txt(p.locator(".rq-foods .rq-makes-line"))), "B168 AC6: Makes 4 servings, Your count: " + await txt(p.locator(".rq-foods .rq-makes-line")));
    // ---- DT349: the Plate's card, the scale, the placeholder photo ----
    ok(await card.evaluate((x) => x.classList.contains("pd-card")) && /Energy.*Weight.*Protein/.test(rows), "DT349 AC1: the Plate's card, Energy, Weight and Protein as rows");
    await card.locator(".pd-tap").click(); await p.waitForTimeout(300);
    ok(await card.locator(".pd-scale-box").count() === 1, "DT349 AC3: a tap on PD opens the PD scale in the card");
    await card.locator(".pd-tap").click(); await p.waitForTimeout(300);
    ok(await p.locator(".rq .plate-photo-add").count() === 1 && await p.locator(".rq-nopic").count() === 0, "DT349 AC4, changed by DT385 AC17: with no photo, the Add a photo row");
    // ---- DT349: Servings, changed by DT394 (0.4.22, AC8): the block left the page; how many I cook is set in Prepare it ----
    ok(await HOW.count() === 0 && /^Foods$/.test(await txt(p.locator("section.rq-foods > b"))), "DT394 AC8: no Servings block, Foods as written");
    ok(JSON.stringify((await grams(p)).map((x) => x.replace(/(eggs?)\s*[SML] · \d+ g$/, "$1"))) === JSON.stringify(["250 g", "2 eggs", "150 g", "375 g"]), "DT394 AC8: the recipe's own amounts: " + (await grams(p)).join(", "));
    // ---- DT349: What do you do with it? ----
    const block = p.locator(".rq .plan-block"), sheet = p.locator(".meal-sheet");
    ok(await block.count() === 1 && !/What do you do with it\?/.test(await txt(p.locator("main"))) && !(await p.getByRole("button", { name: /^(Change it first|Put it on the Plate)$/ }).count()), "DT349 AC9, changed by DT385 AC10: the Plan block; no Put it on the Plate, no Change it first");
    await block.click(); await p.waitForTimeout(500);
    const days = await sheet.locator(".pcal-day:not(.pcal-more)").evaluateAll((ds) => ds.map((d) => [d.textContent.trim(), d.disabled]));
    ok(await sheet.locator(".pcal").count() === 1 && days.some(([t, off]) => /Mon 23/.test(t) && off) && days.some(([t, off]) => /today/.test(t) && !off), "DT349 AC10: the days and the time slots show in the sheet; no day before today: " + JSON.stringify(days));
    await sheet.locator("button.slot-open").filter({ hasText: /Dinner/ }).first().click(); await p.waitForTimeout(500);
    const planned = await p.evaluate(() => JSON.parse(localStorage.getItem("chefmealan-planned") || "{}")["2026-11-24"] || {});
    const din = Object.values(planned).find((m) => m && m.title === "Lazy Burek"), mine = await txt(sheet.locator(".slot-mine"));
    ok(din && din.kcal === 733 && Math.round(din.portion) === 300 && din.mealId === "m-burek" && /Lazy Burek/.test(mine) && /Planned · 733 kcal · 31 g protein/.test(mine), "DT349 AC11, AC12: my dinner portion, 300 g and 733 kcal, is in Tuesday's dinner at the tap: " + mine);
    // a slot that holds something: its card with the cross, no button, so nothing is replaced
    ok(await sheet.locator("button.slot-open").filter({ hasText: /Dinner/ }).count() === 0 && await sheet.locator(".slot-mine .slot-x").count() === 1, "DT349: a planned meal is not written over: its slot shows it, with a cross to take it out");
    await sheet.locator(".meal-sheet-done button").click(); await p.waitForTimeout(400);
    ok(/^Makes 4 servings/.test(await txt(p.locator(".rq-foods .rq-makes-line"))) && (await grams(p))[0] === "250 g", "DT349 AC12: the recipe's servings and foods are as they were");
    await p.context().close();
    // ---- B168 AC5: a recipe of one serving ----
    p = await open("/my-recipes/m-skyr");
    ok(/The whole recipe/.test(await txt(p.locator(".rq-readout .readout-top"))) && await p.locator("section.rq-howmuch").count() === 0, "B168 AC5: a recipe of one serving: the card says The whole recipe, no Servings");
    // ---- DT349 AC13: the card's columns on the Plate, a long line under both ----
    await require("./on-plate.cjs")(p);
    const pc = p.locator("main .readout.pd-card").first();
    if (await pc.count()) {
      const n = await pc.locator(".pd-num > b").boundingBox(), r = await pc.locator(".rd-rows").boundingBox(), line = pc.locator(".pd-line, .pd-short").first();
      const lb = await line.boundingBox(), cb = await pc.boundingBox(), long = await pc.locator(".pd-line").count();
      ok(n && r && n.x < r.x, "DT349 AC13: on the Plate, PD on the left, Energy, Weight and Protein on the right");
      ok(long ? lb.y > Math.max(n.y + n.height, r.y + r.height) - 2 && lb.width > cb.width * 0.6 : lb.y > n.y + n.height - 2 && lb.x < r.x, `DT349 AC13: the words against the target (${await txt(line)}) stand ${long ? "under both columns, the full width" : "under the PD"}`);
    } else ok(false, "DT349 AC13: the Plate shows its PD card");
    await p.context().close();
    ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join(" | ") : ""));
  } catch (e) { ok(false, "ran to the end: " + e.message.split("\n")[0]); }
  await b.close(); server.kill();
  console.log(fail ? `${fail} failed` : "all passed"); process.exit(fail ? 1 : 0);
})();
