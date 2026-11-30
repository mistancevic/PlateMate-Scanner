// DT357, release 2 (0.3.207, board DT357.2 and DT357.4; Coach Milan 29 November 2026, Go 23:55): Health.
// AC5: a phone that set a meal aside reports it once: the version, the kind, meals: 1; no content. AC6: an account that had
// 44 recipes and has 0 opens Records missing. AC7: an alarm stays, counted on the Menu's row and the Owner page. AC8: Close
// alarm closes it and the log keeps the line. AC9: a second phone with the same problem joins the alarm. AC10: the critical
// log. AC11: Open the log on the owner's card opens Health at this phone's line; Back leads to Today. AC12: a tester's card
// has no link. AC13: what Promote reads. AC14: the privacy page says it. The app is closed and opened after every step.
// Here, without accounts, the server keeps Health in memory and every phone is the account "local".
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8"));
const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../package.json"), "utf8"));
const PORT = "3412", U = `http://127.0.0.1:${PORT}`;
// one meal the app cannot read: a state it does not know (as board DT358)
seed.feedback = [{ id: "c-bad", meal: { ...seed.meals[0], title: "Secret Burek" }, status: "cooked", taste: "", notes: "", createdAt: new Date().toISOString(), slot: { date: new Date().toISOString().slice(0, 10), slotId: "breakfast", name: "Breakfast", time: "08:00" } }];
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [], sent = [];
  // the server lets one address ask 30 times a minute; this walkthrough asks more often than a person would, so each
  // open of the app and each direct question comes from an address of its own
  let ipN = 0; const ip = () => ({ "X-Forwarded-For": `10.9.${Math.floor(++ipN / 250)}.${ipN % 250 + 1}` });
  const api = async (p, o = {}) => (await fetch(U + p, { ...o, headers: { ...(o.headers || {}), ...ip() } })).json();
  const post = (body) => api("/api/health/signal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const phone = async ({ owner = true, width = 390, lang, bad = true } = {}) => {
    const ctx = await b.newContext({ viewport: { width, height: 844 } }); const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message));
    page.on("request", (r) => { if (r.url().endsWith("/api/health/signal")) sent.push(r.postData() || ""); });
    await page.setExtraHTTPHeaders(ip());
    if (!owner) await page.route("**/api/metrics/access", (r) => r.fulfill({ json: { owner: false } }));
    await page.addInitScript(([s, lang, bad]) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("seeded", "1"); localStorage.setItem("platemate-pilot-v1", JSON.stringify(bad ? s : { ...s, feedback: [] }));
      if (lang) localStorage.setItem("chefmealan-lang", lang);
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, [seed, lang || "", bad]);
    await require("./adult.cjs")(page);
    await page.goto(U + "/today"); await page.waitForTimeout(1800);
    return { ctx, page };
  };
  const reopen = async (page) => { await page.setExtraHTTPHeaders(ip()); await page.goto(U + "/today"); await page.waitForTimeout(1500); };
  const menu = async (page) => { if (!(await page.locator(".menu-list").count())) { await page.locator("header .menu-button").click(); await page.waitForTimeout(700); } };
  try {
    // ---- AC5: the owner's phone opens on a meal it cannot read ----
    let { ctx, page } = await phone();
    ok(await page.locator(".aside-card").count() === 1, "the card of DT358 shows: one meal was set aside");
    let h = await api("/api/health");
    const aside = sent.filter((x) => /"kind":"aside"/.test(x));
    ok(aside.length === 1 && JSON.parse(aside[0]).v === pkg.version && JSON.parse(aside[0]).aside.meals === 1, "DT357 AC5: the phone sent one signal: the version, aside, meals: 1: " + aside[0]);
    ok(sent.every((x) => !/Burek|title|notes|taste/.test(x)) && Object.keys(JSON.parse(aside[0])).sort().join() === "aside,dev,kind,v", "DT357 AC5: no content in what was sent, only the kind, the version, the counts and the phone's number");
    ok(h.open === 1 && h.alarms[0].kind === "aside" && h.alarms[0].what === "meals: 1" && h.alarms[0].state === "open" && h.log.length === 1, "DT357 AC5: the server opened one alarm, Records set aside, with one log line");
    await reopen(page); await reopen(page);
    h = await api("/api/health");
    ok(sent.filter((x) => /"kind":"aside"/.test(x)).length === 1 && h.log.length === 1 && h.open === 1, "DT357 AC5 and AC7: closed and opened twice: not sent again, and the alarm is still open");
    ok(sent.filter((x) => /"kind":"counts"/.test(x)).length === 1, "the day's counts went once, not at every open");
    // ---- AC11: Open the log, on my phone ----
    const link = page.locator(".aside-card .aside-log");
    ok(await link.count() === 1 && (await link.textContent()).trim() === "Open the log ›", "DT357 AC11: the owner's card has Open the log ›");
    await link.click(); await page.waitForTimeout(1200);
    ok((await page.locator(".menu-title").textContent()).trim() === "Health" && /Today/.test(await page.locator(".menu-head .link").first().textContent()), "DT357 AC11: Health opens, Back says Today");
    ok(await page.locator(".health-alarm").count() === 1 && await page.locator(".health-log li.mine").count() === 1, "DT357 AC11: the alarm is there and this phone's line in the log is marked");
    const card = (await page.locator(".health-alarm").first().innerText()).replace(/\s+/g, " ");
    ok(/Records set aside/.test(card) && /meals: 1/.test(card) && card.includes(pkg.version) && /First seen/.test(card) && /E-mail/.test(card) && /Close alarm/.test(card), "the alarm says the kind, what, the version, first and last seen, the e-mail row, Close alarm: " + card.slice(0, 150));
    const hb = await page.evaluate(() => { const r = (e) => e.getBoundingClientRect(); const head = document.querySelector(".health-alarm .health-head"); return { title: r(head.querySelector("b")).left - r(head).left, badge: r(head).right - r(head.querySelector(".alarm-badge")).right }; });
    ok(hb.title < 2 && hb.badge < 2, "the badge sits at the right end; the title starts the line");
    await page.locator(".menu-head .link").first().click(); await page.waitForTimeout(800);
    ok(/\/today$/.test(page.url()) && await page.locator(".aside-card").count() === 1 && await page.locator(".menu-title").count() === 0, "DT357 AC11: Back leads to Today");
    // ---- AC7: counted on the Menu's row and on the Owner page; stays after a close and open ----
    await reopen(page); await menu(page);
    ok((await page.locator(".menu-row.owner-row .alarm-badge").textContent()).trim() === "1 alarm", "DT357 AC7: the Menu's row Owner says 1 alarm");
    await page.locator(".menu-row.owner-row").click(); await page.waitForTimeout(900);
    const oh = page.locator(".owner-health");
    ok(await oh.count() === 1 && (await oh.locator(".alarm-badge").textContent()).trim() === "1 alarm" && await oh.locator(".menu-icon svg").count() === 1 && (await page.locator(".owner-health-list").getAttribute("class")).includes("alarmed") && /Records set aside/.test(await oh.innerText()), "DT357 AC7, as DT360 AC2 draws it: Health is the first row of the Owner page, red, with its icon, 1 alarm and what it is");
    ok(await page.evaluate(() => { const o = document.querySelector(".owner-health"), l = document.querySelector(".owner-list"); return o.getBoundingClientRect().bottom <= l.getBoundingClientRect().top; }), "Health sits above the rows");
    // ---- AC12 and AC9: a tester's phone with the same problem ----
    const t = await phone({ owner: false });
    ok(await t.page.locator(".aside-card").count() === 1 && await t.page.locator(".aside-card .aside-log").count() === 0, "DT357 AC12: a tester's card is as in 0.3.205: no link");
    await menu(t.page);
    ok(await t.page.locator(".menu-row.owner-row").count() === 0, "and a tester has no row Owner");
    h = await api("/api/health");
    ok(h.open === 1 && h.alarms[0].phones === 2 && h.log.length === 2, "DT357 AC9: the second phone joined the open alarm: one alarm, 2 phones, two log lines");
    ok((await fetch(U + "/api/health/alarms/x/close", { method: "POST", headers: ip() })).status === 404, "closing an alarm that does not exist changes nothing");
    await t.ctx.close();
    // ---- AC6: an account that had 44 recipes and has 0 (the server's comparison; the counts as a phone sends them) ----
    // every phone here is the one account "local", so the numbers start at what the seed holds or above, and end at 0:
    // the phones that open later hold more than that, which is never a loss
    const R0 = Math.max(44, seed.meals.length), F0 = Math.max(31, seed.foods.length), none = { recipes: 0, foods: 0, meals: 0 };
    const cnt = (recipes, foods, del = none) => post({ kind: "counts", v: "0.3.201", dev: "x1", counts: { recipes, foods, meals: 0 }, del });
    await cnt(R0, F0);
    ok((await api("/api/health")).open === 1, "more records than before opens nothing");
    await cnt(R0 - 4, F0);
    ok((await api("/api/health")).open === 1, "DT357 AC6: four recipes fewer opens nothing");
    await cnt(2, F0, { recipes: R0 - 6, foods: 0, meals: 0 });
    ok((await api("/api/health")).open === 1, `DT357 AC6: ${R0 - 6} fewer, all deleted by hand, opens nothing`);
    await cnt(R0, F0); await cnt(0, 0);
    h = await api("/api/health");
    const miss = h.alarms.find((a) => a.kind === "missing"), lost = `recipes: ${R0} to 0, foods: ${F0} to 0`;
    ok(h.open === 2 && miss && miss.what === lost && miss.v === "0.3.201", `DT357 AC6: ${R0} recipes then 0, none by hand: Records missing opens: ` + (miss && miss.what));
    // ---- AC13: what Promote reads ----
    let pr = await api("/api/health/open");
    ok(pr.open === 2 && pr.lines[0] === "Open alarms: 2" && pr.lines.length === 3 && /Records set aside · 2 phones · /.test(pr.lines.join("|")) && /Records missing · 1 account · 0\.3\.201 · /.test(pr.lines.join("|")), "DT357 AC13: Promote reads both open alarms with kind, how many, version and time: " + pr.lines.join(" | "));
    ok(!/local|@/.test(JSON.stringify(pr)), "DT357 AC13: no account in what Promote reads");
    // ---- AC10 and AC8: the log, and Close alarm ----
    await reopen(page); await menu(page);
    ok((await page.locator(".menu-row.owner-row .alarm-badge").textContent()).trim() === "2 alarms", "the Menu's row says 2 alarms");
    await page.locator(".menu-row.owner-row").click(); await page.waitForTimeout(800);
    await page.locator(".menu-row.owner-health").click(); await page.waitForTimeout(1200);
    ok(/Owner/.test(await page.locator(".menu-head .link").first().textContent()), "from the Owner page, Health's Back says Owner");
    const lines = (await page.locator(".health-log li").allInnerTexts()).map((x) => x.replace(/\s+/g, " "));
    ok(lines.length === 3 && lines[0].endsWith(`Records missing · ${lost} Open`) && lines[0].includes("0.3.201") && /Records set aside · meals: 1 Open$/.test(lines[2]) && lines[2].includes(pkg.version), "DT357 AC10: the log lists every report, the newest first, with time, version, kind, counts and Open: " + lines[0]);
    ok(/90 days/.test(await page.locator(".health-log-note").textContent()), "the log says it is kept 90 days and holds no content");
    await page.locator('.health-alarm[data-kind="aside"] .health-acts button').click(); await page.waitForTimeout(1200);
    ok(await page.locator(".health-alarm").count() === 1 && await page.locator('.health-alarm[data-kind="missing"]').count() === 1, "DT357 AC8: Close alarm: Records set aside left the open alarms, Records missing stays");
    const after = (await page.locator(".health-log li").allInnerTexts()).map((x) => x.replace(/\s+/g, " "));
    ok(after.length === 3 && after.filter((x) => /Closed by you, /.test(x)).length === 2 && /Open$/.test(after[0]), "DT357 AC8: its lines stay in the log, as Closed by you with the time");
    await reopen(page); await menu(page);
    ok((await page.locator(".menu-row.owner-row .alarm-badge").textContent()).trim() === "1 alarm", "DT357 AC8: after a close and open, the row counts 1 alarm");
    await page.locator(".menu-row.owner-row").click(); await page.waitForTimeout(700); await page.locator(".menu-row.owner-health").click(); await page.waitForTimeout(1000);
    await page.locator(".health-alarm .health-acts button").click(); await page.waitForTimeout(1200);
    ok(await page.locator(".health-alarm").count() === 0 && (await page.locator(".health-none").innerText()).trim() === "No open alarms", "DT357 AC8: both closed: No open alarms");
    pr = await api("/api/health/open");
    ok(pr.open === 0 && pr.lines.join() === "Health: no open alarms.", "DT357 AC13: with none open, Promote reads one line: " + pr.lines.join());
    await reopen(page); await menu(page);
    ok(await page.locator(".menu-row.owner-row .alarm-badge").count() === 0, "the Menu's row has no number when nothing is open");
    await page.locator(".menu-row.owner-row").click(); await page.waitForTimeout(800);
    ok(await page.locator(".owner-health .alarm-badge").count() === 0 && /No open alarms/.test(await page.locator(".owner-health").innerText()) && !(await page.locator(".owner-health-list").getAttribute("class")).includes("alarmed"), "the Owner page's Health is calm: no badge, no red");
    await ctx.close();
    // ---- a phone with nothing wrong reports its counts and opens nothing ----
    const calm = await phone({ bad: false });
    ok(await calm.page.locator(".aside-card").count() === 0 && (await api("/api/health")).open === 0, "a phone with nothing wrong: no card, no alarm");
    // ---- AC14: the privacy page ----
    await calm.page.goto(U + "/privacy"); await calm.page.waitForTimeout(900);
    const priv = (await calm.page.locator("main, article").first().innerText()).replace(/\s+/g, " ");
    ok(/When stored data goes wrong/.test(priv) && /the app's version, the kind of problem, the counts, and your account/.test(priv) && /no food, no recipe, no photo/.test(priv) && /90 days/.test(priv), "DT357 AC14: the privacy page says what is reported, with which account, never the content, kept 90 days");
    await calm.ctx.close();
    // ---- Srpski and German at 360 px: an open alarm, on the Menu's row and on Health ----
    for (const [lang, word, title] of [["sr-Latn", "1 alarm", "Zdravlje"], ["de", "1 Alarm", "Zustand"]]) {
      const l = await phone({ width: 360, lang });
      await menu(l.page);
      ok((await l.page.locator(".menu-row.owner-row .alarm-badge").textContent()).trim() === word, `${lang}: the row says ${word}`);
      await l.page.locator(".menu-row.owner-row").click(); await l.page.waitForTimeout(700); await l.page.locator(".menu-row.owner-health").click(); await l.page.waitForTimeout(1100);
      const wide = await l.page.evaluate(() => document.documentElement.scrollWidth);
      ok((await l.page.locator(".menu-title").textContent()).trim() === title && wide <= 360 && await l.page.locator(".health-alarm").count() === 1, `${lang}: ${title} fits a phone 360 wide (${wide})`);
      await l.page.locator(".health-alarm .health-acts button").click(); await l.page.waitForTimeout(900);
      await l.ctx.close();
    }
    ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.slice(0, 2).join(" | ") : ""}`);
  } catch (e) { ok(false, "walkthrough error: " + e.message); }
  await b.close(); server.kill();
  console.log(fail ? `${fail} failed` : "all passed"); process.exit(fail ? 1 : 0);
})();
