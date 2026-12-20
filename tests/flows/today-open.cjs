// DT361 (0.3.213, board Stories316; Coach Milan, Go 1 December 2026, 13:22). Today's block Open, under My goal. AC1: what waits
// on me stands in it as lines, with their count: a cook ready to eat, a planned meal whose time passed, a meal kept for later.
// AC2: every line one shape, one button of one width and ✕. AC3: a resolved line leaves; what it did lands in Today's meals.
// AC4: nothing open, no block. AC5: the strip and the plan's question are not on Today any more. AC6: the cook first. AC7: How
// to stays outside. AC8: nothing stored changes; the app closed and opened shows the same block. German: Offen.
// Changed by B187 (0.4.19, board Stories342): a planned breakfast whose time has passed counts by itself; the cook with no meal and the portion kept for later still ask.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const path = require("node:path");
const S = require(path.resolve(__dirname, "../../design/boards/seedDT346n.cjs"));
const PORT = "3433", U = `http://127.0.0.1:${PORT}`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const T = "2026-12-01T14:00:00+01:00";
const cook = { id: "c-1", startedAt: "2026-12-01T12:30:00+01:00", cookedAt: "2026-12-01T13:55:00+01:00", title: "Lazy Burek", stage: "eat", recipeId: "m-burek", plate: { items: S.burek.items, title: "Lazy Burek" }, ui: {}, inView: false, steps: 3 };
const kept = { id: "k-1", meal: JSON.parse(JSON.stringify(S.oats)), status: "prepared", taste: "", notes: "", createdAt: "2026-12-01T09:00:00+01:00" };
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await sleep(500); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = []; let ip = 0;
  const open = async (lang) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 1200 }, timezoneId: "Europe/Berlin", locale: "en-GB" }); const p = await ctx.newPage(); p.setDefaultTimeout(10000);
    p.on("pageerror", (e) => errs.push(e.message)); await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.61.0.${++ip}` });
    await p.clock.setFixedTime(new Date(T)); await p.addInitScript(S.init, { ...S.state, feedback: [kept], cook });
    if (lang) await p.addInitScript((l) => localStorage.setItem("chefmealan-lang", l), lang);
    await require("./adult.cjs")(p);
    await p.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    return { ctx, p };
  };
  const store = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  try {
    const { ctx, p } = await open();
    // breakfast planned: Plan, Breakfast, the first meal offered
    await p.goto(U + "/plan"); await sleep(1500); await p.locator(".menu-row", { hasText: /Breakfast/ }).first().click(); await sleep(800);
    await p.locator(".menu-row, button").filter({ hasText: "Skyr bowl with berries" }).first().click(); await sleep(1000);
    await p.goto(U + "/today"); await sleep(1700);
    // changed by DT373 (0.4.7, board Stories325; Coach Milan's Go, 12 December 2026, 14:48): the block Open is gone. What
    // waited in it is in Today's meals: the passed breakfast is its row, with I ate it; the cook and what is kept for later
    // are lines of the block, each with one button and ✕.
    const block = p.locator(".today-meals");
    ok(await block.count() === 1 && await p.locator(".open-block").count() === 0, "DT373: no block Open; one block, Today's meals");
    const bRow = block.locator(".today-row").filter({ hasText: /^Breakfast/ }).first();
    ok(/Ready to eat/.test(await block.locator(".open-cook").innerText()) && /Skyr bowl with berries/.test(await bRow.innerText()) && /As planned/.test(await bRow.innerText()) && await bRow.locator("button").count() === 1 && /From your batch/.test(await block.locator(".open-batch").innerText()), "AC1, DT373: the cook, the breakfast whose time passed, As planned with its cross, the meal kept for later, all in Today's meals");
    const lines = block.locator(".open-line");
    const shape = await lines.evaluateAll((ls) => ls.map((l) => [l.querySelectorAll(":scope > .open-go").length, l.querySelectorAll(":scope > .open-x").length]));
    ok(shape.length === 2 && shape.every((s) => s[0] === 1 && s[1] === 1), "AC2: every line one button and ✕: " + JSON.stringify(shape));
    ok(await p.locator(".cook-strip").count() === 0 && await p.locator(".missed-ask").count() === 0, "AC5: no strip and no question in What's in the plan any more");
    ok(await p.locator(".today-meals .howto-today, .today-meals .coach-note").count() === 0, "AC7: How to and the coach's notes stay outside the block");
    const box = await block.boundingBox(), goal = await p.locator("section.plan").first().boundingBox();
    ok(box && goal && box.y > goal.y, "AC1: the block stands under My goal");
    // AC3, changed by B187: the breakfast counts by itself
    let st = await store(p);
    ok(st.feedback.some((f) => f.status === "eaten" && f.slot?.slotId === "breakfast") && /As planned/.test(await block.locator(".today-row").filter({ hasText: /^Breakfast/ }).first().innerText()), "AC3: the breakfast counts as planned");
    // AC8: the app closed and opened: the same, nothing stored changed by reading it
    const before = JSON.stringify((await store(p)).feedback);
    await p.reload(); await sleep(1800);
    ok(await p.locator(".today-meals .open-line").count() === 2 && JSON.stringify((await store(p)).feedback) === before, "AC8: closed and opened, the same lines, the stored meals unchanged");
    // AC3: Not today on what was kept; ✕ on the cook asks, then ends it
    await p.locator(".open-batch .open-x").click(); await sleep(800);
    ok((await store(p)).feedback.find((f) => f.id === "k-1")?.status === "not-used" && await p.locator(".today-meals .open-batch").count() === 0, "AC3: ✕ on what was kept: Not today; its line leaves");
    await p.locator(".open-cook .open-x").click(); await sleep(400);
    ok(/Save for later/.test(await p.locator(".open-cook").innerText()) && /End it/.test(await p.locator(".open-cook").innerText()), "AC2: ✕ on the cook asks, as the strip did: Save for later, End it");
    await p.locator(".open-cook").getByRole("button", { name: "End it" }).click(); await sleep(300);
    await p.locator(".open-cook").getByRole("button", { name: "Tap again to end" }).click(); await sleep(900);
    st = await store(p);
    ok(!st.cook && await p.locator(".today-meals .open-line").count() === 0, "AC4: nothing open: no line");
    await p.reload(); await sleep(1600);
    ok(await p.locator(".today-meals .open-line").count() === 0 && (await store(p)).feedback.filter((f) => f.status === "eaten").length === 1, "AC8: closed and opened, still nothing open; the breakfast still logged");
    await ctx.close();
    // German
    const g = await open("de"); await g.p.goto(U + "/today"); await sleep(1700);
    ok(/Heutige Mahlzeiten/.test(await g.p.locator(".today-meals").innerText()) && /Aus deinem Vorrat/.test(await g.p.locator(".today-meals").innerText()), "German: Heutige Mahlzeiten, Aus deinem Vorrat");
    await g.ctx.close();
    ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.join(" | ") : ""}`);
  } catch (e) { ok(false, "walkthrough ran: " + e.message.split("\n")[0]); }
  await b.close(); server.kill();
  console.log(fail ? `${fail} FAILED` : "all passed"); process.exit(fail ? 1 : 0);
})();
