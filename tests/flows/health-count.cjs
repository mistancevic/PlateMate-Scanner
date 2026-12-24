// B189 (0.4.24, board Stories348; Coach Milan, Go 24 December 2026, 17:06): Health counts only after the foods have arrived. The
// built app, signed in on an account in memory with 20 foods, 8 recipes and 9 meals. AC1 and AC2: a new phone, the same phone the
// next day, a phone whose stored data was cleared, a second browser and signed out and in again all report 20, 8 and 9 and open no
// alarm. AC3: without a connection nothing is reported; the next open that reads the account reports. AC4 and AC5: a real loss
// opens Records missing, and the alarm and the log say if the phone's copy was there, also after Close alarm. AC6: a second phone
// joins. AC7: a report from before 0.4.24 has no such row. AC8: the phone and the account hold the same as before.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../.."), acc = require("../account/start.cjs");
const PORT = "3418", U = `http://127.0.0.1:${PORT}`;
const seed = JSON.parse(fs.readFileSync(path.join(__dirname, "seed.json"), "utf8"));
const version = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).version;
const many = (l, n, id, name) => Array.from({ length: n }, (_, i) => ({ ...JSON.parse(JSON.stringify(l[i % l.length])), id: `${id}${i}`, ...(name ? { [name]: `${name} ${i}` } : {}) }));
const foods = many(seed.foods, 20, "f", "name").map((f) => { delete f.photo; delete f.photos; return f; });
const meal = { id: "r", title: "title", savedAt: "2026-12-01T08:00:00.000Z", items: seed.items, portion: 50 };
const recipes = many([meal], 8, "r", "title");
const cards = Array.from({ length: 9 }, (_, i) => ({ id: `c${i}`, meal: { ...meal, id: `m${i}` }, status: "eaten", taste: "good", notes: "", createdAt: `2026-12-1${i}T12:00:00.000Z` }));
const main = { state: { ...seed, foods: [], meals: [], feedback: [], items: [] }, recordsOnly: true, recordsMovedAt: "2026-11-01T00:00:00Z", photosMovedAt: "2026-12-01T00:00:00Z", foodsCount: 20, role: "coach", updatedAt: "2026-12-20T10:00:00.000Z",
  goal: { band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }, personal: { dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, plan: Array(7).fill({ work: true, kind: "rest" }) },
  safety: { situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConfirmedAt: "2026-10-06T09:00:00Z" } };
(async () => {
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const dist = await acc.build();
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const errs = [], sent = []; let ipN = 0;
  const api = async (p, o = {}) => (await fetch(U + p, { ...o, headers: { ...(o.headers || {}), "X-Forwarded-For": `10.7.0.${(++ipN % 250) + 1}` } })).json();
  const post = (body) => api("/api/health/signal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const acct = acc.account({ main, records: { foods, recipes, cards } });
  const phone = (o = {}) => acc.phone(b, { U, dist, acct, onSignal: (x) => { if (x.kind === "counts") sent.push(x); }, ...o });
  // one open of the app, closed again: what it reported, and what the phone holds then
  const open = async (ctx, keep) => {
    const n = sent.length, p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
    await p.goto(U + "/today"); await p.waitForTimeout(3500);
    const holds = await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1") || "{}"); return [s.foods?.length ?? 0, s.meals?.length ?? 0, s.feedback?.length ?? 0].join(); });
    if (!keep) await p.close();
    const said = sent.slice(n); return { p, holds, n: said.length, counts: said.map((x) => [x.counts.foods, x.counts.recipes, x.counts.meals].join()).join(" and "), copy: said.map((x) => x.copy).join() };
  };
  const inPage = async (ctx, f) => { const p = await ctx.newPage(); await p.route("**/*", (r) => r.fulfill({ status: 200, contentType: "text/html", body: "" })); await p.goto(U + "/blank"); await p.evaluate(f); await p.close(); };
  const nextDay = (ctx) => inPage(ctx, () => localStorage.setItem("chefmealan-health-day", "2026-01-01"));
  const alarms = async () => (await api("/api/health")).alarms.filter((a) => a.state === "open");
  const ALL = "20,8,9";
  try {
    // the first phone writes the records in the app's own shape, so nothing is left to save: the case that reported 0 until 0.4.23
    // (it takes a phone two opens: the app writes a food's places at the second)
    for (let i = 0; i < 2; i++) { const c = await phone(); await open(c); await open(c); await c.close(); }
    const before = acct.text(); acct.sent = { ups: 0, dels: 0 }; sent.length = 0;
    // ---- AC1, AC2, AC8 ----
    const a = await phone();
    const check = (r, name, copy) => ok(r.n === 1 && r.counts === ALL && r.copy === copy && r.holds === ALL, `B189 AC1, AC2: ${name}: one report, foods, recipes, meals ${r.counts || "none"}, the copy ${r.copy}; the phone holds ${r.holds}`);
    check(await open(a), "a new phone", "gone");
    ok((await open(a)).n === 0, "the same day, opened again: no second report");
    await nextDay(a); check(await open(a), "the same phone, the next day", "there");
    await inPage(a, () => localStorage.clear()); check(await open(a), "the browser cleared its stored data", "gone");
    const second = await phone(); check(await open(second), "a second browser", "gone"); await second.close();
    // signed out in the Menu, which clears the phone, and in again
    { const { p } = await open(a, true); await p.locator("header .menu-button").click(); await p.waitForTimeout(600);
      await p.getByRole("button", { name: "Sign out", exact: true }).first().click();
      await p.waitForFunction(() => sessionStorage.getItem("acct-signed-out") === "1", null, { timeout: 25000 }); await p.waitForTimeout(1500);
      ok(await p.evaluate(() => !localStorage.getItem("chefmealan-health-day")), "signed out: the phone is cleared"); await p.close(); }
    check(await open(a), "signed in again on the same phone", "gone"); // a new tab has no sign-out mark: signed in
    ok((await alarms()).length === 0, "B189 AC1: no alarm after all of these");
    ok(acct.text() === before && acct.sent.ups === 0 && acct.sent.dels === 0, `B189 AC8: the account holds what it held; ${acct.sent.ups} records sent, ${acct.sent.dels} deleted`);
    // ---- AC3 ----
    const off = await phone(); acct.cached = true; const lost = await open(off);
    ok(lost.n === 0 && (await alarms()).length === 0, `B189 AC3: the answer did not come from the account: ${lost.n} reports, no alarm`);
    acct.cached = false; check(await open(off), "AC3, the next open reads the account", "gone"); await off.close();
    ok(acct.text() === before && acct.sent.dels === 0, "B189 AC8: nothing in the account changed without a connection");
    // ---- AC4, AC5: a real loss on a phone without its copy ----
    const kept = acct.rec.foods; acct.rec.foods = [];
    const gone = await phone(); const g = await open(gone);
    ok(g.counts === "0,8,9" && g.copy === "gone", `the account lost its foods: the phone reports ${g.counts}, the copy ${g.copy}`);
    const health = async (ctx) => { const { p } = await open(ctx, true); await p.locator("header .menu-button").click(); await p.waitForTimeout(700); await p.locator(".menu-row.owner-row").click(); await p.waitForTimeout(700); await p.locator(".menu-row.owner-health").click(); await p.waitForTimeout(1200); return p; };
    const row = async (p) => (await p.locator(".health-alarm .health-copy").allInnerTexts()).map((x) => x.replace(/\s+/g, " ").trim()).join(" | ");
    let p = await health(gone);
    ok(/foods: 20 to 0/.test(await p.locator(".health-alarm").innerText()) && (await row(p)) === "Copy on the phone Was gone", `B189 AC4, AC5: Records missing, foods: 20 to 0; ${await row(p)}`);
    ok(/The phone's copy was gone/.test(await p.locator(".health-log li").first().innerText()), "B189 AC5: the log line says the phone's copy was gone");
    // ---- AC6: a second phone on the same version joins, with its own answer ----
    await post({ kind: "counts", v: version, dev: "p0", counts: { recipes: 8, foods: 20, meals: 9 }, del: {}, copy: "there" });
    await post({ kind: "counts", v: version, dev: "p2", counts: { recipes: 8, foods: 1, meals: 9 }, del: {}, copy: "there" });
    await p.close(); p = await health(gone);
    const lines = (await p.locator(".health-log li").allInnerTexts()).map((x) => (/was there/.test(x) ? "there" : /was gone/.test(x) ? "gone" : "none")).join();
    ok(await p.locator(".health-alarm").count() === 1 && (await row(p)) === "Copy on the phone Was there" && lines === "there,gone", `B189 AC6: one alarm with the last answer (${await row(p)}); the log lines: ${lines}`);
    await p.locator(".health-alarm .health-acts button").click(); await p.waitForTimeout(900); await p.close(); p = await health(gone);
    ok(await p.locator(".health-alarm").count() === 0 && /was there/.test(await p.locator(".health-log li").first().innerText()), "B189 AC5: closed, and opened again: the log keeps the line");
    await p.close(); await gone.close();
    // ---- a phone with its copy that lost the foods: the copy was there ----
    await post({ kind: "counts", v: version, dev: "p0", counts: { recipes: 8, foods: 20, meals: 9 }, del: {} });
    await nextDay(a); await inPage(a, () => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); s.foods = []; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); });
    const t = await open(a); ok(t.counts === "0,8,9" && t.copy === "there" && (await alarms())[0]?.copy === "there", `the copy was there and the foods are gone: ${t.counts}, ${t.copy}`);
    acct.rec.foods = kept;
    // ---- AC7: a report from before 0.4.24 ----
    await post({ kind: "counts", v: "0.4.20", dev: "p9", counts: { recipes: 8, foods: 20, meals: 9 }, del: {} }); await post({ kind: "counts", v: "0.4.20", dev: "p9", counts: { recipes: 8, foods: 0, meals: 9 }, del: {} });
    const old = (await alarms()).find((x) => x.v === "0.4.20"); ok(old && !("copy" in old), "B189 AC7: an alarm from 0.4.20 has no such answer");
    p = await health(a); ok(await p.locator(".health-alarm").count() === 2 && await p.locator(".health-alarm .health-copy").count() === 1, "B189 AC7: two alarms, the row on the new one only"); await p.close(); await a.close();
    // ---- the three languages at 360 px ----
    for (const [lang, words] of [["sr-Latn", "Kopija na telefonu Bila je tu"], ["de", "Kopie auf dem Telefon War da"]]) {
      const l = await phone({ width: 360, lang }); const q = await health(l), wide = await q.evaluate(() => document.documentElement.scrollWidth);
      ok((await row(q)) === words && wide <= 360, `${lang}, 360 px: ${await row(q)} (${wide})`); await q.close(); await l.close();
    }
    ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.slice(0, 2).join(" | ") : ""}`);
  } catch (e) { ok(false, "walkthrough error: " + e.message); }
  await b.close(); server.kill(); fs.rmSync(dist, { recursive: true, force: true });
  console.log(fail ? `${fail} failed` : "all passed"); process.exit(fail ? 1 : 0);
})();
