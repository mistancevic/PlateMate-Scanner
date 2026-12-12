// DT367 (0.4.1, finding F1, board F1 on the canvas page Testing Navigator; Coach Milan, Go 6 December 2026, 13:08): the list
// stays after + Add. The F1 metric: taps for Skyr, Oats and Nutella from an empty plate, 7 and typing twice in 0.4.0; here 3 and
// no typing. This walkthrough fails above 3.
// AC1 after + Add on Skyr the block with the tiles, the search and the same list stays open; Skyr's row says ✓ On plate.
// AC2 Oats and Nutella are one tap each, no typing: three foods, 3 taps.
// AC3 the row tapped stays where it was on the screen.
// AC4 a tap on ✓ On plate takes the food off; its row says + Add again.
// AC5 ✕ folds the block into + Add more to your plate.
// AC6 + Add more to your plate opens the same block with the list; the keyboard stays closed.
// AC7 typing filters the list in place; an Add keeps the words in the search.
// AC8 Srpski and German at 360 px: ✓ On plate fits in its button.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const base = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8")); base.meals = []; base.feedback = []; base.title = ""; base.items = [];
const PORT = "3639", U = `http://127.0.0.1:${PORT}`;
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = []; let ip = 0;
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const open = async (url, { lang = "", width = 390 } = {}) => {
    const ctx = await b.newContext({ viewport: { width, height: 844 }, timezoneId: "Europe/Berlin" }); const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
    await p.clock.install({ time: new Date("2026-12-06T14:00:00+01:00") });
    await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.50.0.${++ip}` });
    await p.addInitScript(([s, lang]) => { if (sessionStorage.getItem("seeded")) return; sessionStorage.setItem("seeded", "1"); localStorage.setItem("platemate-pilot-v1", s);
      if (lang) localStorage.setItem("chefmealan-lang", lang);
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, [JSON.stringify(base), lang]);
    await require("./adult.cjs")(p);
    await p.goto(U + url); await sleep(1600);
    const notNow = p.getByRole("button", { name: "Not now" }); if (await notNow.count()) { await notNow.first().click(); await sleep(400); }
    return { ctx, p };
  };
  const onPlate = (p) => p.evaluate(() => (JSON.parse(localStorage.getItem("platemate-pilot-v1") || "{}").items || []).map((i) => i.food.name));
  const row = (p, name) => p.locator(".row-food").filter({ hasText: name }).first();
  const btnText = async (p, name) => (await row(p, name).locator("button").innerText()).replace(/\s+/g, " ").trim();
  // every tap of the metric goes through here: the row is brought to the middle of the screen first (that is not a tap), then
  // its button is tapped; the row's place on the screen before and after the tap is kept for AC3
  let taps = 0; const moved = [];
  const tap = async (p, name) => {
    const r = row(p, name); await r.evaluate((e) => e.scrollIntoView({ block: "center" })); await sleep(250);
    const t0 = (await r.boundingBox()).y; await r.locator("button").click(); taps++; await sleep(700);
    const t1 = (await row(p, name).boundingBox())?.y; moved.push([name, Math.round(t0), t1 === undefined ? null : Math.round(t1)]);
  };
  try {
    let { ctx, p } = await open("/plate");
    const nine = (await p.locator(".row-food b").allInnerTexts()).length;
    ok(nine === 9 && await onPlate(p).then((x) => x.length === 0), `the empty Plate shows the list of nine foods (${nine})`);
    // ---- AC1
    await tap(p, "Skyr");
    ok((await onPlate(p)).join() === "Skyr, natural", "AC1: Skyr is on the plate");
    ok(await p.locator(".add-more .row-food").count() === 9 && await p.locator(".add-more .plate-search").count() === 1 && await p.locator(".add-more .mp-button").count() === 1 && await p.locator(".add-more-open").count() === 0,
      "AC1: the block with the tiles, the search and the same nine stays open");
    ok(/^✓ On plate$/.test(await btnText(p, "Skyr")), "AC1: Skyr's row says ✓ On plate: " + await btnText(p, "Skyr"));
    // ---- AC2 the F1 metric
    await tap(p, "Oats"); await tap(p, "Nutella");
    ok((await onPlate(p)).join() === "Skyr, natural,Oats,Nutella" && (await p.locator(".plate-search").inputValue()) === "", "AC2: Oats and Nutella are on the plate, nothing typed");
    ok(taps === 3, `AC2, the F1 metric: three foods from the list took ${taps} taps (target 1 a food; 0.4.0 took 7 and typing twice)`);
    // ---- AC3
    ok(moved.every(([, a, z]) => z !== null && Math.abs(a - z) <= 2), "AC3: the row tapped stays where it was on the screen: " + JSON.stringify(moved));
    // ---- AC4
    moved.length = 0; await tap(p, "Oats"); taps--;
    ok((await onPlate(p)).join() === "Skyr, natural,Nutella" && /^Add$/.test(await btnText(p, "Oats")), "AC4: a tap on ✓ On plate takes Oats off; its row says + Add again");
    ok(moved.every(([, a, z]) => z !== null && Math.abs(a - z) <= 2), "AC4: the list does not jump when a food comes off either: " + JSON.stringify(moved));
    ok(await row(p, "Skyr").locator("button").getAttribute("aria-label") === "Take Skyr, natural off the plate", "AC4: ✓ On plate says what it does to a screen reader");
    // ---- AC5
    await p.locator(".add-more-top .icon").click(); await sleep(400);
    ok(await p.locator(".add-more-open").count() === 1 && await p.locator(".row-food").count() === 0, "AC5: ✕ folds the block into + Add more to your plate");
    // ---- AC6
    await p.locator(".add-more-open").click(); await sleep(500);
    ok(await p.locator(".add-more .row-food").count() === 9, "AC6: + Add more to your plate opens the same block, with the list");
    ok(await p.evaluate(() => document.activeElement?.tagName !== "INPUT"), "AC6: the keyboard stays closed: nothing is in the search");
    // ---- AC7
    await p.locator(".add-more .plate-search").fill("oat"); await sleep(400);
    const hits = await p.locator(".add-more .row-food b").allInnerTexts();
    ok(hits.length >= 1 && hits.every((h) => /oat/i.test(h)) && hits.includes("Oats"), "AC7: oat filters the list in its place: " + hits.join(", "));
    await row(p, "Oats").locator("button").click(); await sleep(600);
    ok((await p.locator(".add-more .plate-search").inputValue()) === "oat" && /^✓ On plate$/.test(await btnText(p, "Oats")) && (await onPlate(p)).includes("Oats"), "AC7: an Add keeps the words in the search; Oats says ✓ On plate");
    await p.locator(".add-more .plate-search").fill(""); await sleep(300);
    ok(await p.locator(".add-more .row-food").count() === 9, "AC7: with the search empty, the nine are back");
    // the plate empties: the empty plate's list, as before
    for (const n of ["Skyr", "Oats", "Nutella"]) { await row(p, n).locator("button").click(); await sleep(500); }
    ok((await onPlate(p)).length === 0 && await p.locator(".from-list .row-food").count() === 9 && await p.locator(".plate-empty-state").count() === 1 && await p.locator(".add-more.add-box").count() === 1, "taking the last food off gives the empty Plate with its list (changed by DT372: the empty state, and the list in the box Add foods)");
    await ctx.close();
    // ---- AC8
    for (const lang of ["sr-Latn", "de"]) {
      ({ ctx, p } = await open("/plate", { lang, width: 360 }));
      await row(p, "Skyr").locator("button").click(); await sleep(700);
      const f = await row(p, "Skyr").locator("button").evaluate((e) => { const r = e.getBoundingClientRect(); return { t: e.innerText.trim(), cut: e.scrollWidth > e.clientWidth + 1, inside: r.right <= innerWidth - 8 && r.left >= 0, h: Math.round(r.height) }; });
      ok(!f.cut && f.inside && /^✓ /.test(f.t), `AC8 ${lang}: ✓ On plate fits in its button at 360 px (${f.t}, ${f.h} high)`);
      await ctx.close();
    }
  } catch (e) { ok(false, "walkthrough crashed: " + (e && e.stack || e)); }
  ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join(" | ") : ""));
  await b.close(); server.kill();
  console.log(fail ? `${fail} failed` : "all passed"); process.exit(fail ? 1 : 0);
})();
