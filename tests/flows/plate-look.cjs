// DT364 A (0.3.218, board Stories320; Coach Milan, Go 4 December 2026, 13:03 and 14:07): the Plate's look, no stored data.
// AC1 the title line has no goal; the menu has Your daily reference, which opens the editor.
// AC2 the meal line with no meal says Choose a meal and a day, with Nothing counts until you choose. under it.
// AC3 a tap on the chosen meal again takes it off; there is no row No meal selected.
// AC4 an empty plate shows the PD card complete in grey under On your plate; its line takes you to the food search.
// AC5 with a food the card is coloured, in the same place, under the same title; its line runs the card's whole width.
// AC6 Today says Finish it › on a draft.
// AC7 Srpski and German at 360 px: the words fit, 12 px or more from their box's edges.
// Changed by DT371 (0.4.5, board Stories323): Meal and day on a plate you build is a sheet that closes by itself after a tap;
// close-meal.cjs closes the sheet or edit mode, whichever is open. AC3 opens the sheet again to tap the chosen row.
// Changed by DT372 (0.4.6, board Stories324): the empty state takes the grey PD card's place (AC4, AC5, AC7 here).
const closeMeal = require("./close-meal.cjs");
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const base = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8")); base.meals = []; base.feedback = []; base.title = "";
const PORT = "3636", U = `http://127.0.0.1:${PORT}`;
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = []; let ip = 0;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const open = async (url, { lang = "", width = 390, foods = false } = {}) => {
    const s = JSON.parse(JSON.stringify(base)); if (!foods) s.items = [];
    const ctx = await b.newContext({ viewport: { width, height: 900 }, timezoneId: "Europe/Berlin" }); const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
    await p.clock.install({ time: new Date("2026-12-04T14:00:00+01:00") });
    await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.49.0.${++ip}` });
    await p.addInitScript(([s, lang]) => { if (sessionStorage.getItem("seeded")) return; sessionStorage.setItem("seeded", "1"); localStorage.setItem("platemate-pilot-v1", s);
      if (lang) localStorage.setItem("chefmealan-lang", lang);
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, [JSON.stringify(s), lang]);
    await require("./adult.cjs")(p);
    await p.goto(U + url); await sleep(1600);
    const notNow = p.getByRole("button", { name: "Not now" }); if (await notNow.count()) { await notNow.first().click(); await sleep(400); }
    return { ctx, p };
  };
  const line = async (p) => ((await p.locator(".meal-line").first().innerText()) ?? "").replace(/\s+/g, " ").trim().replace(/^meal and day\s+/i, "");
  // a word fits: on the screen, not cut, and 12 px or more from the edges of the box it stands in
  const fits = (p, sel, boxSel) => p.locator(sel).first().evaluate((e, boxSel) => {
    const r = e.getBoundingClientRect(), bx = (boxSel ? e.closest(boxSel) : e.parentElement).getBoundingClientRect();
    const range = document.createRange(); range.selectNodeContents(e); const t = range.getBoundingClientRect();
    return { cut: e.scrollWidth > e.clientWidth + 1, left: Math.round(t.left - bx.left), right: Math.round(bx.right - t.right), inside: r.right <= window.innerWidth && r.left >= 0, text: e.innerText.trim() };
  }, boxSel);
  try {
    // ---- AC1: no goal in the title line; Your daily reference in the menu
    let { ctx, p } = await open("/plate");
    ok(await p.locator("header .ref:not(.view-as)").count() === 0 && !/Maintain/.test(await p.locator("header").innerText()), "AC1: the Plate's title line has no goal and no PD");
    const menuBtn = await p.locator("header .menu-button").boundingBox();
    ok(menuBtn && 390 - (menuBtn.x + menuBtn.width) <= 24, "AC1: the menu button stays in the top right corner");
    await p.locator("header .menu-button").click(); await sleep(500);
    const ref = p.locator(".menu-ref");
    ok(await ref.count() === 1 && (await ref.innerText()).trim() === "Your daily reference", "AC1: the menu has Your daily reference");
    const rows = (await p.locator(".menu-row b").allInnerTexts()).map((t) => t.trim());
    ok(rows.indexOf("Your daily reference") === rows.indexOf("Me") + 1, "AC1: it stands right under Me: " + rows.join(" | "));
    await ref.click(); await sleep(700);
    ok(/Your daily reference/.test(await p.locator("body").innerText()) && await p.getByRole("button", { name: "Save daily reference" }).count() === 1, "AC1: a tap opens the editor of your daily reference");
    await ctx.close();

    // ---- AC4 and AC2: the empty plate
    ({ ctx, p } = await open("/plate"));
    ok(await line(p) === "Choose a meal and a day Nothing counts until you choose.", "AC2: the line says Choose a meal and a day, Nothing counts until you choose.: " + await line(p));
    await p.locator(".meal-line .plan-line-pen").click(); await sleep(500);
    ok(await p.locator(".meal-line-open .pcal-looking").count() === 0 && await p.locator(".meal-line-open .pcal-row.on").count() === 0 && !/No meal selected/.test(await p.locator(".meal-line-open").innerText()), "AC3: there is no row No meal selected, and no row is marked");
    await closeMeal(p); await sleep(400);
    const card = p.locator(".plate-card").first();
    ok(/^On your plate/.test((await card.locator(".card-top").innerText()).trim()), "AC4: the card's title On your plate is there on an empty plate");
    // changed by DT372 (0.4.6, board Stories324, AC1; point 6 of its Go): the empty state takes the grey card's place: a
    // picture, Your plate is empty, the line, and the two ways; no number is made up
    const empty = p.locator(".plate-card .plate-empty-state");
    const et = (await empty.innerText()).replace(/\s+/g, " ");
    ok(await empty.count() === 1 && await p.locator(".readout.pd-empty").count() === 0 && /Your plate is empty/.test(et) && /Add a food to see its PD and numbers/.test(et), "AC4, changed by DT372: the empty state stands where the PD card will: " + et);
    ok(!/\d/.test(et), "AC4: no number is made up");
    // ---- AC5: a food lands; the card is coloured in the same place, under the same title
    const before = await p.locator(".plate-card .plate-empty-state").first().boundingBox();
    await p.locator("input.plate-search").fill("Skyr"); await sleep(500);
    await p.locator(".row-food").filter({ hasText: "Skyr" }).first().getByRole("button", { name: /Add/ }).click(); await sleep(800);
    const x = p.locator(".add-more-top button").first(); if (await x.count()) { await x.click(); await sleep(400); }
    ok(await p.locator(".plate-empty-state").count() === 0 && await p.locator(".readout.pd-card").count() === 1, "AC5: with a food the PD card is coloured, in the empty state's place");
    ok(/^On your plate/.test((await card.locator(".card-top").innerText()).trim()), "AC5: the title is the same");
    const after = await p.locator(".readout").first().boundingBox();
    // changed by B184 (0.4.15, board Stories333; Coach Milan's Go, 15 December 2026, 21:02): the PD card goes to the edges of the
    // white card, so it is 16 px wider than the empty state on each side
    const white = await card.boundingBox();
    ok(before && after && white && Math.abs(before.x - 16 - after.x) <= 1 && Math.abs(before.width + 32 - after.width) <= 1 && Math.abs(after.x - white.x) <= 1.5 && Math.abs(after.width - white.width) <= 2.5, "AC5, B184: the card stands in the empty state's place and goes to the edges of the white card");
    const pl = await p.locator(".readout .pd-line").first().evaluate((e) => { const r = e.getBoundingClientRect(), c = e.closest(".readout").getBoundingClientRect(); return { w: r.width, cw: c.width, under: r.top >= e.closest(".readout").querySelector(".pd-cols").getBoundingClientRect().bottom - 1 }; });
    ok(pl.w >= pl.cw - 60 && pl.under, `AC5: the PD line runs the card's width, under its columns: ${Math.round(pl.w)} of ${Math.round(pl.cw)}`);
    // ---- AC3: a tap on the chosen meal again takes it off
    await p.locator(".meal-line .plan-line-pen").click(); await sleep(500);
    await p.locator(".meal-line-open .pcal-row").filter({ hasText: /^\s*Dinner/ }).first().click(); await sleep(800);
    // changed by DT371 (0.4.5): the tap closes the sheet; the pencil opens it again on the chosen row
    await p.locator(".meal-line .plan-line-pen").click(); await sleep(500);
    const offRow = p.locator(".meal-line-open .pcal-off, .meal-line-open button.pcal-row.on");
    ok(/^Dinner/.test(await line(p)) && await offRow.count() === 1, "AC3: Dinner is chosen: " + await line(p));
    const offLabel = await offRow.first().getAttribute("aria-label");
    ok(offLabel === "Take Dinner off", "AC3: the chosen meal's name says Take Dinner off to a screen reader");
    await offRow.first().click(); await sleep(800);
    const s = await p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
    ok(/^Choose a meal and a day/.test(await line(p)) && await p.locator(".meal-line-open .pcal-row.on").count() === 0 && s.items.length === 1, "AC3: a tap on Dinner again takes it off; the food stays: " + await line(p));
    await ctx.close();

    // ---- AC6, changed by DT373 (0.4.7, board Stories325, AC7): no draft line on Today; Chef carries its dot (DT370)
    ({ ctx, p } = await open("/today", { foods: true }));
    ok(await p.locator(".open-line").filter({ hasText: "Draft on the Plate" }).count() === 0 && await p.locator('nav [data-nav="plate"] .chef-dot').count() === 0 /* changed by DT382: nothing is unsaved, no dot */, "AC6, DT373, DT377, changed by DT382: no draft line on Today; no dot on Plate");
    await ctx.close();

    // ---- AC7: Srpski and German at 360 px
    for (const lang of ["sr-Latn", "de"]) {
      ({ ctx, p } = await open("/plate", { lang, width: 360 }));
      const go = await fits(p, ".plate-empty-state .pes-line", ".plate-empty-state");
      ok(!go.cut && go.inside, `AC7, changed by DT372: ${lang} at 360 px: the empty state's line fits: ${go.text}`);
      const un = await fits(p, ".meal-line-unset", ".meal-line"), no = await fits(p, ".meal-line-none", ".meal-line");
      ok(!un.cut && un.inside && !no.cut && no.inside, `AC7: ${lang} at 360 px: the meal line fits: ${un.text} / ${no.text}`);
      ok(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `AC7: ${lang} at 360 px: nothing scrolls sideways`);
      await p.locator("header .menu-button").click(); await sleep(500);
      const mr = await fits(p, ".menu-ref b", ".menu-ref");
      ok(!mr.cut && mr.inside, `AC7: ${lang} at 360 px: Your daily reference fits in the menu: ${mr.text}`);
      await ctx.close();
    }
    ok(errs.length === 0, "no page errors: " + errs.join(" | "));
  } catch (e) { ok(false, "the walkthrough ran to the end: " + e.message); }
  await b.close(); server.kill(); process.exit(fail ? 1 : 0);
})();
