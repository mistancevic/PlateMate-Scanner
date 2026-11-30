// DT357, release 1 (0.3.206, board DT357.2; Coach Milan 29 November 2026, Go 23:55): the owner's tools in one place.
// AC1: one row Owner in the Menu, and Admin, Share Chef Mealan, Metrics and Running costs are not rows of the Menu.
// AC2: the Owner page lists Admin, Dev data, Deploy, Metrics, Running costs, Share Chef Mealan and Support tools; each opens
// its page, and Back says Owner and leads there. AC3: Settings has no Dev data. AC4: nobody else has the row or the pages.
// AC15: Deploy is a page of its own; Dev data has no Deploy block. Health (AC5 to AC14) comes with release 2.
// Here, without accounts, the local phone is the owner; the coach demo flag gives the superadmin's Admin.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8")); seed.feedback = [];
const PORT = "3411", U = `http://127.0.0.1:${PORT}`;
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  const start = async ({ owner = true, admin = true, width = 390, lang } = {}) => {
    const ctx = await b.newContext({ viewport: { width, height: 844 } }); const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message));
    if (!owner) await page.route("**/api/metrics/access", (r) => r.fulfill({ json: { owner: false } }));
    await page.addInitScript(([s, admin, lang]) => { if (sessionStorage.getItem("seeded")) return; sessionStorage.setItem("seeded", "1"); localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      if (admin) localStorage.setItem("chefmealan-coach-demo", "1"); if (lang) localStorage.setItem("chefmealan-lang", lang);
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, [seed, admin, lang || ""]);
    await require("./adult.cjs")(page);
    await page.goto(U + "/today"); await page.waitForTimeout(1200);
    await page.locator("header .menu-button").click(); await page.waitForTimeout(500);
    return { ctx, page };
  };
  try {
    // ---- AC1: the Menu ----
    let { ctx, page } = await start();
    const names = async () => (await page.locator(".menu-list .menu-row b").allTextContents()).map((x) => x.trim());
    const menu = await names();
    ok(menu.filter((x) => x === "Owner").length === 1, "DT357 AC1: one row Owner in the Menu: " + menu.join(", "));
    ok(!["Admin", "Share Chef Mealan", "Metrics", "Running costs"].some((x) => menu.includes(x)), "DT357 AC1: Admin, Share Chef Mealan, Metrics and Running costs are not rows of the Menu");
    ok(menu.indexOf("Owner") === menu.indexOf("Settings") + 1 && menu.includes("Support"), "the row sits after Settings, and Support stays in the Menu");
    // ---- AC2: the Owner page ----
    await page.locator(".menu-row.owner-row").click(); await page.waitForTimeout(500);
    // DT360 (0.3.209): Health is the first row, Share Chef Mealan is the QR button beside the title, Links come under the rows
    const rows = (await page.locator(".owner-list .menu-row b").allTextContents()).map((x) => x.trim());
    ok(JSON.stringify(rows) === JSON.stringify(["Admin", "Dev data", "Deploy", "Metrics", "Running costs", "Support tools"]), "DT357 AC2, as DT360 has it: the Owner page's tools are " + rows.join(", "));
    const first = await page.evaluate(() => document.querySelector("main .menu-list .menu-row b")?.textContent?.trim());
    ok(first === "Health" && await page.locator(".owner-health .health-acts, .owner-health-open").count() === 0, "DT360 AC1: Health is the first row, with no button of its own");
    ok(/No open alarms/.test(await page.locator(".owner-health").innerText()) && await page.locator(".owner-health .alarm-badge").count() === 0 && !(await page.locator(".owner-health-list").getAttribute("class")).includes("alarmed"), "DT360 AC3: nothing open: no red, no number, No open alarms");
    const qr = await page.evaluate(() => { const t = document.querySelector(".owner-title .menu-title").getBoundingClientRect(), b = document.querySelector(".owner-title .owner-share").getBoundingClientRect(); return { h: Math.round(b.height), w: Math.round(b.width), same: Math.abs((t.top + t.bottom) / 2 - (b.top + b.bottom) / 2) < 8, right: b.left > t.right }; });
    ok(qr.h >= 44 && qr.w >= 44 && qr.same && qr.right && (await page.locator(".owner-title .owner-share").getAttribute("aria-label")) === "Share Chef Mealan", `DT360 AC4: a QR button ${qr.w} by ${qr.h} px at the right of the title, in line with it, named Share Chef Mealan`);
    const links = await page.locator(".owner-links .menu-row").evaluateAll((as) => as.map((a) => [a.querySelector("b").textContent.trim(), a.getAttribute("target"), a.getAttribute("href") || ""]));
    ok(JSON.stringify(links.map((x) => x[0])) === JSON.stringify(["Database backups", "Deleted photo files", "Translations", "Boards and Kanban", "Releases"]), "DT360 AC5: Links lists " + links.map((x) => x[0]).join(", "));
    ok(links.filter((x) => x[1] === "_blank" && /^https:\/\//.test(x[2])).length === 4 && links[2][1] === null && /console\.cloud\.google\.com\/firestore/.test(links[0][2]) && /storage\/browser/.test(links[1][2]) && /versions\.md$/.test(links[4][2]), "DT360 AC5: four open outside the app in a new tab; Translations stays in the app");
    ok((await page.locator(".menu-title").textContent()).trim() === "Owner" && /Menu/.test(await page.locator(".menu-head .link").first().textContent()), "its title is Owner, Back says Menu");
    const pages = [["admin", "Admin", /People and roles/], ["dev", "Dev data", /View the app as/], ["deploy", "Deploy", /Promote/], ["metrics", "Metrics", /Home page visits|Today, and since/], ["costs", "Running costs", /AI use/], ["share", "Share Chef Mealan", /Show the link/], ["translations", "Translations", /English.*Srpski.*Deutsch/], ["health", "Health", /Alarms/], ["support", "Support", /hello@chefmealan\.com/]];
    for (const [id, title, has] of pages) {
      await page.locator(id === "share" ? ".owner-title .owner-share" : `.menu-row.owner-${id}`).click(); await page.waitForTimeout(900);
      const t = (await page.locator("main").innerText()).replace(/\s+/g, " "); const back = (await page.locator(".menu-head .link").first().textContent()).trim();
      ok((await page.locator(".menu-title").textContent()).trim() === title && has.test(t) && /Owner/.test(back), `DT357 AC2: ${title} opens from Owner as it is, Back says ${back}`);
      await page.locator(".menu-head .link").first().click(); await page.waitForTimeout(500);
      ok((await page.locator(".menu-title").textContent()).trim() === "Owner", `and Back from ${title} leads to Owner`);
    }
    // ---- DT360 AC6: Translations ----
    await page.locator(".menu-row.owner-translations").click(); await page.waitForTimeout(700);
    const L = await page.locator(".owner-langs .menu-row").evaluateAll((rs) => rs.map((r) => [r.querySelector("b").textContent.trim(), r.querySelector("small").textContent.trim(), r.getAttribute("href"), r.getAttribute("target")]));
    const facts = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../src/builtFacts.json"), "utf8")), n = (x) => x.toLocaleString("en-GB");
    ok(L.length === 3 && L[0][0] === "English" && L[0][2] === null && L[0][1] === `The source. ${n(facts.langLines)} lines in the language files, and ${n(facts.wordsInCode)} words still written in the code. It has no table.`, "DT360 AC6: English is the source with no table, its lines and the words still in the code: " + L[0][1]);
    ok(L[1][0] === "Srpski" && L[1][1] === `${n(facts.srLines)} lines, all confirmed` && /2htHaGqeriJjoEJ4fjEr3B/.test(L[1][2]) && L[1][3] === "_blank" && L[2][0] === "Deutsch" && L[2][1] === `${n(facts.deLines)} lines, Beta` && /Pb2nuwf2zAQZ6ReatRzkSo/.test(L[2][2]), `DT360 AC6: Srpski (${L[1][1]}) and Deutsch (${L[2][1]}) open their tables in a new tab`);
    await page.locator(".menu-head .link").first().click(); await page.waitForTimeout(400);
    // ---- AC15: Deploy moved ----
    await page.locator(".menu-row.owner-dev").click(); await page.waitForTimeout(700);
    ok(await page.locator('section[aria-label="Deploy"]').count() === 0 && await page.locator('section[aria-label="View the app as"]').count() === 1, "DT357 AC15: Dev data has no Deploy block, and keeps View the app as");
    await page.locator(".menu-head .link").first().click(); await page.waitForTimeout(400);
    await page.locator(".menu-row.owner-deploy").click(); await page.waitForTimeout(700);
    ok(await page.locator('section[aria-label="Deploy"] a.deploy-row').count() === 3, "DT357 AC15: the Deploy page has Preview, Promote and Rollback");
    // ---- AC3: Settings ----
    await page.locator(".menu-head .link").first().click(); await page.waitForTimeout(300); await page.locator(".menu-head .link").first().click(); await page.waitForTimeout(400);
    await page.locator(".menu-list .menu-row").filter({ hasText: "Settings" }).first().click(); await page.waitForTimeout(500);
    const set = (await page.locator(".settings-rows .menu-row b").allTextContents()).map((x) => x.trim());
    ok(set.length === 2 && !set.includes("Dev data"), "DT357 AC3: Settings has no Dev data: " + set.join(", "));
    // ---- AC4: View the app as User hides it, on the owner's own phone ----
    await page.evaluate(() => localStorage.setItem("chefmealan-view-as", "user")); await page.reload(); await page.waitForTimeout(1200);
    await page.locator("header .menu-button").click(); await page.waitForTimeout(500);
    if (!(await page.locator(".menu-list").count())) { await page.locator("header .menu-button").click(); await page.waitForTimeout(500); }
    ok(await page.locator(".menu-row.owner-row").count() === 0, "DT357 AC4: viewed as User, no row Owner");
    await ctx.close();
    // ---- AC4: someone who is not the owner ----
    ({ ctx, page } = await start({ owner: false, admin: false }));
    await page.waitForTimeout(600);
    const other = await names();
    ok(!other.includes("Owner") && !["Admin", "Metrics", "Running costs", "Share Chef Mealan"].some((x) => other.includes(x)), "DT357 AC4: a tester has no row Owner and none of its pages in the Menu: " + other.join(", "));
    await ctx.close();
    // a coach who is not the owner: the superadmin's Admin does not show without the Owner page
    ({ ctx, page } = await start({ owner: false, admin: true }));
    await page.waitForTimeout(600);
    ok(!(await names()).includes("Owner") && !(await names()).includes("Admin"), "DT357 AC4: a coach who is not the owner has no row Owner");
    await ctx.close();
    // ---- Srpski and German, on a phone 360 wide: the row and the page fit ----
    for (const [lang, word] of [["sr-Latn", "Vlasnik"], ["de", "Betreiber"]]) {
      ({ ctx, page } = await start({ width: 360, lang }));
      const row = page.locator(".menu-row.owner-row");
      ok(await row.count() === 1 && (await row.locator("b").textContent()).trim() === word, `${lang}: the row says ${word}`);
      await row.click(); await page.waitForTimeout(500);
      const wide = await page.evaluate(() => document.documentElement.scrollWidth);
      ok(wide <= 360 && await page.locator(".owner-list .menu-row").count() === 6 && await page.locator(".owner-links .menu-row").count() === 5, `${lang}: the Owner page fits a phone 360 wide (${wide}) with its six rows and five links`);
      await ctx.close();
    }
    ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.slice(0, 2).join(" | ") : ""}`);
  } catch (e) { ok(false, "walkthrough error: " + e.message); }
  await b.close(); server.kill();
  console.log(fail ? `${fail} failed` : "all passed"); process.exit(fail ? 1 : 0);
})();
