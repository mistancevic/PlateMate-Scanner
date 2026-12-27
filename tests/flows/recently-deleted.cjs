// DT359 (0.3.205, board DT359; Coach Milan, Go 29 November 2026): the Bin. A recipe, a food or a meal deleted with its button
// stays 30 days, with its photos and screenshots, and Restore puts it back where it was. Delete for good and Empty the bin
// remove it at once; after 30 days it goes by itself. A phone with no account, as here, keeps the list on the phone (AC9).
// After every step the app is closed and opened again: what was written must read back (learned from B178).
// AC1 to AC3, AC5, AC6, AC9, AC11 here; the exchange with the account (AC4, AC7, AC8) is in src/records.test.ts.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Delete recipe is in Recipe builder, asked in Chef Mealan's line, and Recipes shows it gone with no other message (AC13); the bin is opened from the Menu.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.items = [];
const F = (id) => seed.foods.find((f) => f.id === id);
const it = (id, food, grams) => ({ id, food: F(food), grams, locked: false });
const PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
const burek = { id: "m-b", title: "Lazy Burek", items: [it("a", "f-bread", 100), it("b", "f-egg", 184), it("c", "f-chicken", 40), it("d", "f-nutella", 10)], portion: 334, steps: ["Whisk the eggs.", "Layer it.", "Bake for 30 minutes."], shots: [PNG], source: { name: "a screenshot", from: "shot", at: "2026-11-20T10:00:00Z" }, savedAt: "2026-11-20T10:00:00Z" };
const eggs = { id: "m-s", title: "Egg sandwiches", items: [it("a", "f-bread", 100), it("b", "f-egg", 184)], portion: 284, steps: ["Toast the bread."], savedAt: "2026-11-05T10:00:00Z" };
const card = { id: "c1", meal: { ...eggs, items: [it("a1", "f-bread", 100), it("b1", "f-egg", 184)] }, recipeId: "m-s", status: "eaten", taste: "Good", notes: "", createdAt: "2026-11-28T09:08:00.000Z", photo: PNG };
const PORT = "3559", U = `http://127.0.0.1:${PORT}`;
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  process.on("exit", () => { try { server.kill(); } catch {} });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 1100 }, timezoneId: "Europe/Berlin" });
  let page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message));
  let clock = "2026-11-29T21:30:00+01:00";
  const init = async (pg) => {
    await pg.clock.setFixedTime(new Date(clock));
    await pg.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z" }));
      localStorage.setItem("seeded", "1"); }, { ...seed, meals: [burek, eggs], feedback: [card] });
    await require("./adult.cjs")(pg);
    await pg.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
  };
  await init(page);
  const stateOf = () => page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  const binOf = () => page.evaluate(() => JSON.parse(localStorage.getItem("chefmealan-bin") || "[]"));
  const photoKeys = () => page.evaluate(() => new Promise((res) => { const rq = indexedDB.open("chefmealan-photos"); rq.onsuccess = () => { try { const tx = rq.result.transaction("photos", "readonly"), k = tx.objectStore("photos").getAllKeys(); k.onsuccess = () => res(k.result.map(String)); k.onerror = () => res([]); } catch { res([]); } }; rq.onerror = () => res([]); }));
  // close the app and open it again: a new page on the same phone; nothing may be unreadable
  const reopen = async (where, when) => {
    await page.waitForTimeout(700); await page.close(); if (when) clock = when;
    page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message)); await init(page);
    await page.goto(U + where); await page.waitForTimeout(1500);
    ok(!/could not be read/.test(await page.locator("main").innerText()), `closed and opened at ${where}: the stored data reads back`);
  };
  const openBin = async () => { await page.locator("header .menu-button").click(); await page.waitForTimeout(500); await page.locator(".bin-row").click(); await page.waitForTimeout(500); };
  const text = async (sel) => (await page.locator(sel).first().innerText()).replace(/\s+/g, " ");
  try {
    await page.goto(U + "/my-recipes"); await page.waitForTimeout(1500);
    // nothing deleted yet: no row in the Menu
    await page.locator("header .menu-button").click(); await page.waitForTimeout(500);
    ok(await page.locator(".bin-row").count() === 0, "AC1: with nothing deleted the Menu has no row Bin");
    await page.getByRole("button", { name: "Close" }).first().click(); await page.waitForTimeout(300);
    const before = await photoKeys();
    ok(before.some((k) => k.startsWith("src:m-b")) && before.some((k) => k.startsWith("fb:c1")), `the photo store holds the recipe's screenshot and the meal's photo (${before.join(", ")})`);

    // ---- AC1: delete the recipe ----
    await page.getByText("Lazy Burek", { exact: true }).last().click(); await page.waitForTimeout(900);
    const askDel = async () => { await require("./edit-on-plate.cjs").edit(page); await page.locator(".rb-delete").click(); await page.waitForTimeout(300); }, del = async () => { await askDel(); await page.locator(".rb-del-it").click(); await page.waitForTimeout(1500); };
    await askDel();
    ok(/It stays in the bin for 30 days, with its photos\. To bring it back: Menu, then Bin, then Restore\./.test(await text(".rb-del-ask")), "DT359.2b, DT385 AC13: the line says it can be brought back for 30 days, and how");
    await page.locator(".rb-del-it").click(); await page.waitForTimeout(1500);
    ok(await page.locator(".dl-done").count() === 0 && !(await page.locator("main").innerText()).includes("Lazy Burek"), "AC1, DT385 AC13: Recipes shows it gone, with no other message");
    ok(!(await stateOf()).meals.some((m) => m.id === "m-b"), "AC1: the recipe left Recipes");
    let bin = await binOf();
    ok(bin.length === 1 && bin[0].k === "recipes/m-b" && bin[0].data.steps.length === 3 && bin[0].data.items.length === 4, "AC1: the bin's list on the phone holds the recipe with its foods and steps");
    ok((await photoKeys()).some((k) => k.startsWith("src:m-b")), "AC1: its screenshot stays in the photo store");
    await openBin();
    ok(/^Bin/.test(await text(".menu-title")) && /What you delete stays in the bin for 30 days, with its photos and screenshots\. Then it is removed from this phone\./.test(await text(".bin-intro")), "DT359.2e: Menu, Bin opens the page Bin");
    const row = await text(".bin-item");
    ok(/Lazy Burek/.test(row) && /Deleted today · 30 days left · 4 foods, 3 steps, 1 screenshot/.test(row), `AC1: listed with Deleted today, 30 days left and what it holds (${row})`);
    ok(await page.locator(".bin-item .bin-restore").count() === 1 && await page.locator(".bin-item .bin-purge").count() === 1 && await page.locator(".bin-empty").count() === 1, "each item has Restore and Delete for good; Empty the bin is under the list");
    const hs = await page.locator(".bin-item .pill, .bin-empty").evaluateAll((xs) => xs.map((x) => Math.round(x.getBoundingClientRect().height)));
    ok(hs.length === 3 && hs.every((h) => h >= 44), `the buttons are 44 px or more (${hs.join(", ")})`);
    if (process.env.SHOTS) await page.screenshot({ path: path.join(process.env.SHOTS, "bin.png") });
    await reopen("/my-recipes");
    ok(!(await page.locator("main").innerText()).includes("Lazy Burek") && (await binOf()).length === 1 && (await photoKeys()).some((k) => k.startsWith("src:m-b")), "after closing and opening: still deleted, still in the bin, the screenshot still stored");
    await page.locator("header .menu-button").click(); await page.waitForTimeout(500);
    ok(/Bin/.test(await text(".bin-row")) && /1 recipe · kept 30 days/.test(await text(".bin-row")), `DT359.2d: the Menu row Bin with its count (${await text(".bin-row")})`);
    await page.locator(".bin-row").click(); await page.waitForTimeout(500);

    // ---- AC2: Restore ----
    await page.locator(".bin-item .bin-restore").click(); await page.waitForTimeout(1500);
    ok(/Lazy Burek is back, with its screenshot\./.test(await text(".bin-back")), `AC2: Recipes says it is back (${await text(".bin-back")})`);
    let s = await stateOf(); let m = s.meals.find((x) => x.id === "m-b");
    ok(m && m.items.length === 4 && m.steps.length === 3 && (await binOf()).length === 0, "AC2: in Recipes again with its foods and steps, and gone from the bin");
    await reopen("/my-recipes/m-b");
    ok(await page.locator("main").getByText("Lazy Burek").count() > 0 && (await photoKeys()).some((k) => k.startsWith("src:m-b")), "AC2: after closing and opening the recipe opens, and its screenshot is in the photo store");
    ok(await page.locator(".in-thumb").count() === 1, `AC2: the recipe shows its screenshot again (${await page.locator(".in-thumb").count()})`);
    await page.locator("header .menu-button").click(); await page.waitForTimeout(500);
    ok(await page.locator(".bin-row").count() === 0, "AC2: the Menu has no row Bin any more");
    await page.getByRole("button", { name: "Close" }).first().click(); await page.waitForTimeout(300);

    // ---- AC3: a food and a meal ----
    await page.goto(U + "/foods"); await page.waitForTimeout(1300);
    const foodRow = page.locator(".row").filter({ hasText: "Nutella" }).last();
    await foodRow.getByRole("button", { name: "Remove" }).click(); await page.waitForTimeout(200);
    await foodRow.getByRole("button", { name: "Tap again to remove" }).click(); await page.waitForTimeout(800);
    ok(!(await stateOf()).foods.some((f) => f.id === "f-nutella") && (await binOf()).some((e) => e.k === "foods/f-nutella"), "AC3: a food I removed is in the bin");
    await reopen("/my-recipes/m-s");
    await page.locator(".rq-eats .re-open").first().click(); await page.waitForTimeout(1000); // changed by DT401: it opens on the Plate
    await page.locator(".how-delete").getByRole("button", { name: "Delete this meal" }).click(); await page.waitForTimeout(200);
    await page.locator(".how-delete").getByRole("button", { name: "Sure? Delete this meal" }).click(); await page.waitForTimeout(900);
    ok((await stateOf()).feedback.length === 0 && (await binOf()).some((e) => e.k === "cards/c1"), "AC3: a meal I deleted is in the bin");
    ok((await photoKeys()).some((k) => k.startsWith("fb:c1")), "AC3: the meal's photo stays in the photo store");
    await reopen("/my-recipes");
    await openBin();
    const items = await page.locator(".bin-item").allInnerTexts();
    ok(items.length === 2 && items.some((t) => /Egg sandwiches/.test(t) && /Meal, 28 November/.test(t)) && items.some((t) => /Nutella/.test(t) && /Food/.test(t)), `AC3: both are listed under Meals and foods (${items.join(" | ").replace(/\s+/g, " ")})`);
    ok(/Nothing deleted in the last 30 days\./.test(await text(".bin-page")), "the Recipes part says nothing was deleted");
    await page.locator(".bin-item").filter({ hasText: "Nutella" }).locator(".bin-restore").click(); await page.waitForTimeout(900);
    ok(/Nutella is back in Foods\./.test(await text(".bin-back")) && (await stateOf()).foods.some((f) => f.id === "f-nutella"), "AC3: Restore puts the food back in Foods");
    await page.locator(".bin-item").filter({ hasText: "Egg sandwiches" }).locator(".bin-restore").click(); await page.waitForTimeout(1200);
    s = await stateOf();
    ok(s.feedback.length === 1 && s.feedback[0].id === "c1" && s.feedback[0].createdAt === "2026-11-28T09:08:00.000Z" && s.feedback[0].taste === "Good", "AC3: Restore puts the meal back on its day, as it was");
    await reopen("/my-recipes/m-s");
    ok(await page.locator(".rq-eats .re-open").count() === 1 && (await photoKeys()).some((k) => k.startsWith("fb:c1")) && (await binOf()).length === 0, "AC3: after closing and opening the meal is on its recipe again, with its photo stored");
    const withPhoto = await page.evaluate(() => { const st = JSON.parse(localStorage.getItem("platemate-pilot-v1")); return st.feedback[0]; });
    ok(withPhoto && withPhoto.id === "c1", "the stored copy holds the meal");

    // ---- AC6: Delete for good ----
    await page.goto(U + "/my-recipes"); await page.waitForTimeout(1200);
    await page.getByText("Lazy Burek", { exact: true }).last().click(); await page.waitForTimeout(900);
    await del();
    await reopen("/my-recipes");
    await openBin();
    await page.locator(".bin-item .bin-purge").click(); await page.waitForTimeout(200);
    ok(/Tap again: gone for good/.test(await text(".bin-item .bin-purge")) && (await binOf()).length === 1, "AC6: Delete for good asks first");
    await page.locator(".bin-item .bin-purge").click(); await page.waitForTimeout(1500);
    ok((await binOf()).length === 0 && !(await photoKeys()).some((k) => k.startsWith("src:m-b")), `AC6: its content and its screenshot are removed from the phone at once (${(await photoKeys()).join(", ")})`);
    ok(await page.locator(".bin-item").count() === 0 && await page.locator(".bin-empty").count() === 0, "the page shows nothing to restore, and no Empty the bin");
    await reopen("/my-recipes");
    ok(!(await page.locator("main").innerText()).includes("Lazy Burek") && (await binOf()).length === 0, "AC6: after closing and opening it is gone for good");

    // ---- AC11: Empty the bin ----
    await page.goto(U + "/foods"); await page.waitForTimeout(1300);
    const fr2 = page.locator(".row").filter({ hasText: "Nutella" }).last();
    await fr2.getByRole("button", { name: "Remove" }).click(); await page.waitForTimeout(200);
    await fr2.getByRole("button", { name: "Tap again to remove" }).click(); await page.waitForTimeout(800);
    await page.goto(U + "/my-recipes/m-s"); await page.waitForTimeout(1300);
    await page.locator(".rq-eats .re-open").first().click(); await page.waitForTimeout(1000); // changed by DT401: it opens on the Plate
    await page.locator(".how-delete").getByRole("button", { name: "Delete this meal" }).click(); await page.waitForTimeout(200);
    await page.locator(".how-delete").getByRole("button", { name: "Sure? Delete this meal" }).click(); await page.waitForTimeout(900);
    await reopen("/my-recipes");
    await page.locator("header .menu-button").click(); await page.waitForTimeout(500);
    ok(/1 meal, 1 food · kept 30 days/.test(await text(".bin-row")), `the Menu row counts by kind (${await text(".bin-row")})`);
    await page.locator(".bin-row").click(); await page.waitForTimeout(500);
    ok(/Empty the bin deletes everything in it for good, now\. It asks once\./.test(await text(".bin-page")), "DT359.2e: the line under Empty the bin");
    await page.locator(".bin-empty").click(); await page.waitForTimeout(200);
    ok(/Tap again to empty the bin/.test(await text(".bin-empty")) && (await binOf()).length === 2, "AC11: Empty the bin asks once");
    await page.locator(".bin-empty").click(); await page.waitForTimeout(1500);
    ok((await binOf()).length === 0 && !(await photoKeys()).some((k) => k.startsWith("fb:c1")), "AC11: everything in it is removed for good, with the meal's photo");
    await reopen("/my-recipes");
    await page.locator("header .menu-button").click(); await page.waitForTimeout(500);
    ok(await page.locator(".bin-row").count() === 0, "AC11: the Menu row Bin is gone");
    await page.getByRole("button", { name: "Close" }).first().click(); await page.waitForTimeout(300);

    // ---- AC5: after 30 days ----
    await page.getByText("Egg sandwiches", { exact: true }).last().click(); await page.waitForTimeout(900);
    await del();
    await reopen("/my-recipes", "2026-12-28T21:00:00+01:00");
    await openBin();
    ok(/Deleted 29 November · 2 days left/.test(await text(".bin-item")), `29 days later: the day it was deleted and the days left (${await text(".bin-item")})`);
    await reopen("/my-recipes", "2026-12-30T08:00:00+01:00");
    ok((await binOf()).length === 0, "AC5: 31 days later the app opens and the bin is empty");
    await page.locator("header .menu-button").click(); await page.waitForTimeout(500);
    ok(await page.locator(".bin-row").count() === 0, "AC5: no row Bin");
    await page.getByRole("button", { name: "Close" }).first().click(); await page.waitForTimeout(300);

    // ---- AC10: the privacy page ----
    await page.goto(U + "/privacy"); await page.waitForTimeout(900);
    ok(/A recipe, a food or a meal you delete goes to the Bin, in the Menu, and stays there for 30 days with its photos/.test(await page.locator("body").innerText()) && /Tap Delete for good or Empty the bin, and it is removed at once/.test(await page.locator("body").innerText()), "AC10: the privacy page says deleted items stay up to 30 days unless Delete for good is tapped");

    // ---- Srpski and German, 360 px ----
    for (const [lang, name, empty] of [["sr-Latn", "Kanta", "Isprazni kantu"], ["de", "Mülleimer", "Mülleimer leeren"]]) {
      const c2 = await b.newContext({ viewport: { width: 360, height: 1000 }, timezoneId: "Europe/Berlin" });
      const p2 = await c2.newPage(); p2.on("pageerror", (e) => errs.push(e.message));
      await p2.clock.setFixedTime(new Date("2026-11-29T21:30:00+01:00"));
      await p2.addInitScript(({ s, lang, e }) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); localStorage.setItem("chefmealan-bin", JSON.stringify(e));
        localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
        localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z" }));
        localStorage.setItem("chefmealan-lang", lang); localStorage.setItem("seeded", "1"); },
        { s: { ...seed, meals: [eggs], feedback: [] }, lang, e: [{ k: "recipes/m-b", at: "2026-11-29T20:00:00.000Z", data: { ...burek, shots: undefined, source: { ...burek.source, shotSigs: ["x"] } } }, { k: "foods/f-x", at: "2026-11-27T20:00:00.000Z", data: { id: "f-x", name: "Kajmak" } }] });
      await require("./adult.cjs")(p2);
      await p2.goto(U + "/my-recipes"); await p2.waitForTimeout(1300);
      await p2.locator("header .menu-button").click(); await p2.waitForTimeout(500);
      const rowT = (await p2.locator(".bin-row").innerText()).replace(/\s+/g, " ");
      await p2.locator(".bin-row").click(); await p2.waitForTimeout(500);
      const t = (await p2.locator(".bin-page").innerText()).replace(/\s+/g, " ");
      ok(rowT.includes(name) && t.includes(empty) && !/Restore|Delete for good|Deleted today|days left|Empty the bin/.test(t), `${lang}: the Bin in the language (${rowT})`);
      ok(await p2.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth) && await p2.locator(".bin-item .pill, .bin-empty").evaluateAll((xs) => xs.every((x) => { const r = x.getBoundingClientRect(); return r.right <= window.innerWidth && r.height >= 44; })), `${lang}: fits 360 px, buttons 44 px`);
      await c2.close();
    }
    ok(errs.length === 0, `No page errors${errs.length ? `: ${errs.join(" | ")}` : ""}`);
  } catch (e) { console.log("FAIL crashed: " + (e && e.stack || e)); fail++; }
  await b.close(); server.kill();
  if (fail) { console.log(`\n${fail} failed`); process.exit(1); }
  console.log("\nall passed");
})().catch((e) => { console.error(e); process.exit(1); });
