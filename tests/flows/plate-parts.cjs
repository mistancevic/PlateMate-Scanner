// JOURNEY (DT308 Release 1, 0.3.154, boards Stories236; Coach Milan 16 November 21:40 to 17 November 14:50, Go 14:50): the empty
// Plate. On top, the grey words Meal title with a pencil; no meal's name is guessed. One card: a small empty plate with Nothing
// on your plate yet; the title Add to your plate; three tiles in one row, icon above the word: Recipe photo, Recipe link, and
// Photo or scan on the right, where the thumb is. Then From the list: Search all foods, three of your foods each for Protein,
// Carbs and Fat, then See all foods and Add manually. Gone from the empty Plate: What are you craving?, Chef Mealan's field,
// the tiles Manual, Scan, Photo of my meal and Say what you have, and Fit to my target. Recipe link opens the box for the
// link, and its line names the tile by its words. With a food on the plate, the plate keeps its 0.3.152 look.
// Replaces the walkthrough of DT301 (0.3.149, board Stories223), whose four tiles and second heading are gone.
// Changed by DT364 A (0.3.218; Coach Milan 4 December 14:07, Go): an empty plate shows the grey PD card (.pd-empty) under On your plate, with Add a food to see its PD and numbers, in place of the drawn plate and Nothing on your plate yet.; Today's draft line says Finish it ›.
// Changed by DT372 (0.4.6, board Stories324; Coach Milan, Go 12 December 2026, 11:08): the empty Plate is the empty state in the
// PD card's place, with Photo of a meal or a pack and From my past meals, then one box, Add foods. The tiles are gone.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): the search of Add foods has its icon and the hint Search a food, like salmon (AC16).
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.items = []; seed.feedback = [];
const PORT = "3523", U = `http://127.0.0.1:${PORT}`;
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 390, height: 1600 }, timezoneId: "Europe/Berlin" }); const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message));
    await page.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
      localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: { weekdays: "work", hours: "fixed", move: "sitting", meals: 3 } }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConfirmedAt: "2026-10-06T09:00:00Z" }));
      localStorage.setItem("seeded", "1"); }, seed);
    await require("./adult.cjs")(page);
    await page.goto(U + "/plate"); await page.waitForTimeout(1500);
    const card = page.locator(".plate-card").first();
    const main = async () => ((await page.locator("main").innerText()) ?? "").replace(/\s+/g, " ");
    // the top: Meal title, grey, with a pencil
    const title = page.locator(".title-row .title-input"), pen = page.locator(".title-row .title-pen");
    const pb = await pen.boundingBox();
    ok(await title.count() === 1 && await title.inputValue() === "" && await title.getAttribute("placeholder") === "Meal title" && await pen.getAttribute("aria-label") === "Edit the title" && pb.width >= 44 && pb.height >= 44, "the top says Meal title in grey, with a pencil of at least 44 px; no name is guessed");
    await pen.click(); await page.waitForTimeout(200);
    ok(await title.evaluate((x) => document.activeElement === x), "the pencil opens the title to type");
    // the card, changed by DT372 (0.4.6, board Stories324, AC1 to AC8; Coach Milan, Go 12 December 11:08): the empty state in the
    // PD card's place with the two ways, then one box, Add foods. The three tiles are gone; a recipe starts from the Chef
    const es = card.locator(".plate-empty-state");
    ok(await es.count() === 1 && /On your plate/.test(await card.innerText()) && /Your plate is empty/.test(await es.innerText()) && /Add a food to see its PD and numbers/.test(await es.innerText()), "changed by DT372: the empty plate shows the empty state under On your plate");
    ok(await card.locator(".ways-head, .ways-three").count() === 0 && await es.locator("button").count() === 0 && (await page.locator(".add-box .add-ways .pill").allInnerTexts()).map((x) => x.trim()).join(" | ") === "Photo of a meal or a pack | From my past meals", "changed by DT372 and DT383: no heading and no tiles; the two ways, in Add foods: Photo of a meal or a pack, From my past meals");
    const m = await main();
    ok(!/What are you craving|Find ideas|Fit to my target|Empty plate|Quick picks|Recipe photo|Recipe link/.test(m) && await page.getByRole("button", { name: /^(Manual|Scan|Photo of my meal|Say what you have)$/ }).count() === 0 && await page.locator(".crave").count() === 0, "gone from the empty Plate: What are you craving?, Chef Mealan's field, Fit to my target, Empty plate, the old tiles");
    // the box Add foods (it was From the list)
    const list = card.locator(".add-box .from-list");
    ok(await list.getByLabel("Search foods").count() === 1 && await list.locator("input.plate-search").getAttribute("placeholder") === "Search a food, like salmon" && await list.locator(".search-strong .search-strong-icon").count() === 1, "changed by DT385 AC16: the box Add foods: the search with its icon and Search a food, like salmon");
    const groups = await list.locator(".macro-group").allInnerTexts();
    const per = await list.evaluate((x) => { const out = []; for (const e of x.querySelectorAll(".rows > *")) { if (e.classList.contains("macro-group")) out.push(0); else if (e.classList.contains("row-food") && out.length) out[out.length - 1]++; } return out; });
    ok(groups.join(" | ") === "Protein | Carbs | Fat" && per.every((n) => n >= 1 && n <= 3), "three of your foods each for Protein, Carbs and Fat: " + groups.join(" | ") + " (" + per.join(", ") + ")");
    const ends = (await list.locator(".list-ends button").allInnerTexts()).map((x) => x.trim());
    ok(ends.join(" | ") === "See all foods | Add manually" && await list.locator(".list-ends button").evaluateAll((xs) => xs.every((x) => x.getBoundingClientRect().height >= 44)), "then See all foods and Add manually, each at least 44 px: " + ends.join(" | "));
    const order = await card.evaluate((x) => [".plate-empty-state", ".add-box"].map((s) => x.querySelector(s).getBoundingClientRect().top));
    ok(order[0] < order[1], "the order: the empty state, then the box Add foods");
    // Add manually opens the sheet for a food the list does not have
    await list.getByRole("button", { name: "Add manually" }).click(); await page.waitForTimeout(500);
    ok(await page.locator(".sheet-backdrop h2, [role=dialog] h2").filter({ hasText: "Manual" }).count() === 1, "Add manually opens the sheet for a food of your own");
    await page.keyboard.press("Escape"); await page.waitForTimeout(200);
    if (await page.locator(".sheet-backdrop").count()) { await page.locator(".sheet-backdrop").first().click({ position: { x: 10, y: 10 } }); await page.waitForTimeout(300); }
    // See all foods, changed by DT372 (AC7): the whole list in place; I stay on the Plate
    await page.goto(U + "/plate"); await page.waitForTimeout(1200);
    await page.locator(".add-box .from-list").getByRole("button", { name: "See all foods" }).click(); await page.waitForTimeout(600);
    ok(/\/plate$/.test(page.url()) && await page.locator(".add-box").getByRole("button", { name: "Show fewer" }).count() === 1, "changed by DT372: See all foods opens the whole list in place");
    await page.goto(U + "/plate"); await page.waitForTimeout(1200);
    // Photo of a meal or a pack opens the camera (it was Photo or scan)
    await page.locator(".plate-card").first().getByRole("button", { name: "Photo of a meal or a pack" }).click(); await page.waitForTimeout(1500);
    ok(await page.locator(".camera-modal").count() === 1 && (await page.locator(".cam-modes button[aria-pressed=true]").textContent()) === "Meal", "Photo of a meal or a pack opens the camera, in Meal mode");
    await page.locator(".cam-round").first().click(); await page.waitForTimeout(500);
    // a food from the list: on the plate, and the plate keeps its look with foods
    await page.locator(".add-box .from-list .row-food").first().getByRole("button", { name: /Add/ }).click(); await page.waitForTimeout(700);
    const st = await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
    // changed by DT367 (0.4.1, finding F1): the list stays open after + Add; changed by DT372: in the box Add foods, whose first rows are the two ways
    ok(st.items.length === 1 && await page.locator(".plate-empty-state").count() === 0 && await page.locator(".add-more .add-ways").count() === 1 && await page.locator(".add-more .from-list").count() === 1 && /Empty plate/.test(await main()), "a food from the list is on the plate; the box stays open, with the two ways first; Empty plate is there");
    // in Serbian and German
    for (const [lang, a1, a2] of [["sr-Latn", "Naziv obroka", "Slika obroka ili pakovanja | Iz mojih ranijih obroka"], ["de", "Titel der Mahlzeit", "Foto einer Mahlzeit oder Packung | Aus meinen früheren Mahlzeiten"]]) {
      await page.evaluate((l) => { localStorage.setItem("chefmealan-lang", l); const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); s.items = []; s.title = ""; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); }, lang);
      await page.goto(U + "/plate"); await page.waitForTimeout(1300);
      const c2 = page.locator(".plate-card").first();
      const got = [await page.locator(".title-row .title-input").getAttribute("placeholder"), (await page.locator(".add-box .add-ways .pill").allInnerTexts()).map((x) => x.trim()).join(" | ")];
      ok(got[0] === a1 && got[1] === a2, `the empty Plate in ${lang}: ${got.join("; ")}`);
    }
    await ctx.close();
  } catch (e) { ok(false, "walkthrough crashed: " + (e && e.message)); }
  ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.join(" | ") : ""}`);
  await b.close(); server.kill();
  console.log(fail ? `\n${fail} FAILED` : "\nall passed"); process.exit(fail ? 1 : 0);
})();
