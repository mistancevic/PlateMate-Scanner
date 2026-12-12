// DT368 (0.4.2, finding F1, way 2, board F1 on the canvas page Testing Navigator; Coach Milan, Go 6 December 2026, 13:08): a
// hold on + Add selects several foods. The F1 metric for this way: a hold and 3 taps for Skyr, Oats and Nutella, no typing.
// AC1 a hold of half a second on + Add on Skyr: tick boxes, Skyr ticked, nothing on the plate, Add 1 food and Cancel.
// AC2 a tap ticks Oats and Nutella: Add 3 foods; a second tap on Nutella unticks it: Add 2 foods.
// AC3 Add 3 foods puts the three on together; the list of DT367 stays open with ✓ On plate on the three.
// AC4 Cancel: the list as before the hold, nothing on the plate.
// AC5 a tap without holding adds at once, as in DT367.
// AC6 a food already on the plate keeps ✓ On plate and has no tick box.
// AC7 nothing on the screen announces the hold.
// AC8 Srpski and German at 360 px: Add 3 foods and Cancel fit in their buttons.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const base = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8")); base.meals = []; base.feedback = []; base.title = ""; base.items = [];
const PORT = "3640", U = `http://127.0.0.1:${PORT}`;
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
    await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.51.0.${++ip}` });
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
  const boxes = (p) => p.locator(".row-food .pick-box");
  const ticked = async (p) => (await p.locator(".row-food").filter({ has: p.locator(".pick-box.on") }).locator("b").allInnerTexts());
  const addBtn = async (p) => (await p.locator(".pick-bar .pick-add").innerText()).trim();
  // a hold: the finger stays down 700 ms on + Add, then lifts
  const hold = async (p, name) => {
    const bt = row(p, name).locator("button"); await row(p, name).evaluate((e) => e.scrollIntoView({ block: "center" })); await sleep(250);
    const bb = await bt.boundingBox(); await p.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2); await p.mouse.down(); await sleep(700); await p.mouse.up(); await sleep(400);
  };
  const tick = async (p, name) => { await row(p, name).locator(".pick-box").click(); await sleep(300); };
  try {
    let { ctx, p } = await open("/plate");
    // ---- AC7 nothing announces the hold
    ok(!/hold|long press|press and hold/i.test(await p.locator("main").innerText()) && await boxes(p).count() === 0, "AC7: nothing on the screen announces the hold");
    // ---- AC1
    let taps = 0;
    await hold(p, "Skyr");
    ok(await boxes(p).count() === 9 && (await ticked(p)).join() === "Skyr, natural" && (await onPlate(p)).length === 0, "AC1: a hold turns every + Add into a tick box, Skyr ticked, nothing on the plate");
    ok(await addBtn(p) === "Add 1 food" && await p.locator(".pick-bar .pick-cancel").innerText() === "Cancel" && /1 ticked\. Nothing is on the plate yet\./.test(await p.locator(".pick-line").innerText()), "AC1: one button says Add 1 food, next to Cancel; the line says 1 ticked");
    ok(await boxes(p).first().getAttribute("role") === "checkbox" && await row(p, "Skyr").locator(".pick-box").getAttribute("aria-checked") === "true" && (await boxes(p).first().boundingBox()).height >= 44, "AC1: each tick box is a checkbox for a screen reader, 44 px to tap");
    // ---- AC2
    await tick(p, "Oats"); taps++; await tick(p, "Nutella"); taps++;
    ok((await ticked(p)).join() === "Skyr, natural,Oats,Nutella" && await addBtn(p) === "Add 3 foods", "AC2: a tap ticks Oats and Nutella: Add 3 foods");
    await tick(p, "Nutella");
    ok((await ticked(p)).join() === "Skyr, natural,Oats" && await addBtn(p) === "Add 2 foods", "AC2: a second tap on Nutella unticks it: Add 2 foods");
    await tick(p, "Nutella");
    // ---- AC3
    await p.locator(".pick-bar .pick-add").click(); taps++; await sleep(900);
    ok((await onPlate(p)).join() === "Skyr, natural,Oats,Nutella", "AC3: Add 3 foods puts the three on the plate together, in the order they were ticked");
    ok(await boxes(p).count() === 0 && await p.locator(".add-more .row-food").count() === 9 && ["Skyr", "Oats", "Nutella"].every(Boolean) && /✓ On plate/.test(await btnText(p, "Skyr")) && /✓ On plate/.test(await btnText(p, "Oats")) && /✓ On plate/.test(await btnText(p, "Nutella")),
      "AC3: the list of DT367 stays open, with ✓ On plate on the three");
    ok(taps === 3, `AC3, the F1 metric for way 2: a hold and ${taps} taps for three foods (the untick and tick again of AC2 not counted)`);
    // ---- AC6 a food on the plate has no tick box
    await hold(p, "Eggs");
    ok(await row(p, "Skyr").locator(".pick-box").count() === 0 && /✓ On plate/.test(await btnText(p, "Skyr")) && await boxes(p).count() === 6 && (await ticked(p)).join() === "Eggs", "AC6: in the selection, Skyr on the plate keeps ✓ On plate and has no tick box");
    // ---- AC4
    await tick(p, "Salmon");
    await p.locator(".pick-bar .pick-cancel").click(); await sleep(400);
    ok(await boxes(p).count() === 0 && await p.locator(".pick-bar").count() === 0 && (await onPlate(p)).join() === "Skyr, natural,Oats,Nutella" && /Add/.test(await btnText(p, "Eggs")), "AC4: Cancel: the list as before the hold, nothing added");
    // ---- AC5
    await row(p, "Eggs").locator("button").click(); await sleep(700);
    ok((await onPlate(p)).includes("Eggs") && await boxes(p).count() === 0 && /✓ On plate/.test(await btnText(p, "Eggs")), "AC5: a tap without holding adds Eggs at once, as in DT367");
    // ✕ also leaves a selection
    await hold(p, "Rice"); await p.locator(".add-more-top .icon").click(); await sleep(400); await p.locator(".add-more-open").click(); await sleep(400);
    ok(await boxes(p).count() === 0 && !(await onPlate(p)).includes("Rice, cooked"), "✕ leaves the selection with nothing added");
    await ctx.close();
    // the hold with a finger, as on a phone: touch events through the browser's own input, no mouse
    { const ctxT = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, timezoneId: "Europe/Berlin" }); const q = await ctxT.newPage(); q.on("pageerror", (e) => errs.push(e.message));
      await q.addInitScript((s) => { if (sessionStorage.getItem("seeded")) return; sessionStorage.setItem("seeded", "1"); localStorage.setItem("platemate-pilot-v1", s); localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, JSON.stringify(base));
      await q.setExtraHTTPHeaders({ "X-Forwarded-For": `10.51.0.${++ip}` }); await require("./adult.cjs")(q); await q.goto(U + "/plate"); await sleep(1600);
      const nn = q.getByRole("button", { name: "Not now" }); if (await nn.count()) { await nn.first().click(); await sleep(400); }
      await row(q, "Skyr").evaluate((e) => e.scrollIntoView({ block: "center" })); await sleep(250);
      const bb = await row(q, "Skyr").locator("button").boundingBox(), x = bb.x + bb.width / 2, y = bb.y + bb.height / 2;
      const cdp = await ctxT.newCDPSession(q);
      await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] }); await sleep(700); await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await sleep(500);
      ok(await boxes(q).count() === 9 && (await ticked(q)).join() === "Skyr, natural" && (await onPlate(q)).length === 0, "AC1 by touch: a finger held on + Add starts the selection, Skyr ticked, nothing on the plate");
      await row(q, "Oats").evaluate((e) => e.scrollIntoView({ block: "center" })); await sleep(250); // DT372: the empty state stands above the list now
      await q.touchscreen.tap(...await row(q, "Oats").locator(".pick-box").boundingBox().then((r) => [r.x + r.width / 2, r.y + r.height / 2])); await sleep(400);
      ok((await ticked(q)).join() === "Skyr, natural,Oats", "AC2 by touch: a tap ticks Oats");
      await ctxT.close(); }
    // ---- AC8
    for (const lang of ["sr-Latn", "de"]) {
      ({ ctx, p } = await open("/plate", { lang, width: 360 }));
      await hold(p, "Skyr"); await tick(p, "Oats"); await tick(p, "Nutella");
      const f = await p.locator(".pick-bar button").evaluateAll((bs) => bs.map((e) => { const r = e.getBoundingClientRect(); return { t: e.innerText.trim(), cut: e.scrollWidth > e.clientWidth + 1, inside: r.right <= innerWidth - 8 && r.left >= 0 }; }));
      const line = await p.locator(".pick-line").evaluate((e) => ({ t: e.innerText.trim(), inside: e.getBoundingClientRect().right <= innerWidth }));
      ok(f.length === 2 && f.every((x) => !x.cut && x.inside) && /3/.test(f[1].t) && line.inside, `AC8 ${lang}: ${f.map((x) => x.t).join(" | ")} fit at 360 px; ${line.t}`);
      await ctx.close();
    }
  } catch (e) { ok(false, "walkthrough crashed: " + (e && e.stack || e)); }
  ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join(" | ") : ""));
  await b.close(); server.kill();
  console.log(fail ? `${fail} failed` : "all passed"); process.exit(fail ? 1 : 0);
})();
