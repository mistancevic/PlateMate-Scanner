// Navigator scenario 1 (DT362), as the app is in 0.4.0: from a draft to an eaten lunch. The phone of tests/flows/plate157.cjs:
// Sunday 15 November 2026, 18:00, three meals (07:30, 13:45, 20:00), a goal set, nothing logged. Pictures go to
// /home/claude/boards/nav1 (not in the repo). CHROME=/usr/bin/google-chrome when Playwright has no browser of its own.
const path = require("node:path"), fs = require("node:fs");
const ROOT = path.resolve(__dirname, "../.."); const start = require(path.join(ROOT, "tests/flows/plate157.cjs"));
const CE = require(path.join(ROOT, "tests/flows/cook-eat.cjs"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/nav1"; fs.mkdirSync(R, { recursive: true });
const FIX = "header, .topbar, .bottom-nav, nav { position: static !important; } .chat-fab, .toast, .snack { display: none !important; } .plate-card > .plate-end > .pill-primary { position: static !important; box-shadow: none !important; width: 100% !important; } main { padding-bottom: 24px !important; }";
const log = {};
(async () => { const h = await start(process.env.PORT || "3791");
  const fix = (p) => p.evaluate((FIX) => { if (document.getElementById("bfix")) return; const st = document.createElement("style"); st.id = "bfix"; st.textContent = FIX; document.head.append(st); }, FIX);
  const shot = async (p, name) => { await fix(p); await p.mouse.move(2, 2); await p.waitForTimeout(400); await p.evaluate(() => scrollTo(0, 0));
    await p.screenshot({ path: `${R}/${name}.png`, fullPage: true });
    log[name] = { h: await p.evaluate(() => document.documentElement.scrollHeight), text: (await h.body(p)).slice(0, 1500),
      marks: await p.evaluate(() => { const o = {}; for (const [k, s] of Object.entries({ status: ".plate-status", pen: ".plan-line-pen", line: ".meal-line", rows: ".meal-line-open", live: ".live-line", end: ".plate-end", open: ".open-block", draft: ".open-draft", go: ".open-draft .open-go", next: ".next-cook, .eat-ask", meals: "JS", pd: ".pd-card", nav: "nav", close: ".plan-line-close" })) { const e = s === "JS" ? [...document.querySelectorAll("section")].find((x) => /^Today's meals/.test(x.innerText.trim())) : document.querySelector(s); if (e) { const r = e.getBoundingClientRect(); o[k] = [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height)]; } } return o; }) };
    console.log(name, log[name].h); };
  const reopen = async (p) => { await p.reload(); await p.waitForTimeout(1600); };
  try {
    const p = await h.open({ foods: [] }); await p.context().addInitScript(() => {});
    await h.tab(p, "Today"); await shot(p, "n0");                       // before: Today, nothing open
    await h.tab(p, "Plate"); await shot(p, "n1");                       // 1 the Plate, empty, Draft
    const MORE = require(path.join(ROOT, "tests/flows/more.cjs"));
    for (const n of ["Skyr", "Banana"]) { const more = await MORE(p); if (n === "Banana") await shot(p, "n2a"); await more.fill(n); await p.waitForTimeout(400); await shot(p, n === "Skyr" ? "n2b" : "n2b2"); await p.locator(".row-food").filter({ hasText: n }).first().getByRole("button", { name: /Add/ }).click(); await p.waitForTimeout(700); }
    await shot(p, "n2c"); const x = p.locator(".add-more-top button").first(); if (await x.count()) { await x.click(); await p.waitForTimeout(300); }
    await shot(p, "n2d");                                               // the plate with two foods
    await p.locator(".plan-line-pen").click(); await p.waitForTimeout(400); await shot(p, "n3a"); // 3 the pencil: the rows
    await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(700); await shot(p, "n3b");
    await p.locator(".plan-line-close").click(); await p.waitForTimeout(300); await shot(p, "n4a"); // 4 rows closed
    await h.tab(p, "Today"); await shot(p, "n4b");                      // Today: Open · 1
    await p.locator(".open-draft .open-go").click(); await p.waitForTimeout(800); await shot(p, "n5"); // 5 back on the Plate
    console.log("start ->", await CE.start(p)); await shot(p, "n6");    // 6 Eat it ›
    console.log("ate ->", await CE.ate(p)); await shot(p, "n7");        // 7 I ate it ›
    await reopen(p); await shot(p, "n8");                               // 8 closed and opened
    await h.tab(p, "Plate"); await shot(p, "n9");                       // 9 an empty plate
    await h.tab(p, "Recipes"); await shot(p, "n10a");                   // 10 Recipes, one list
    await p.locator(".rb-filter-icon").click(); await p.waitForTimeout(500); await shot(p, "n10b");
    console.log("source", await p.locator(".rb-source").innerText().catch(() => "none"));
    await p.locator(".rb-line.rb-source").filter({ hasText: /My meals/ }).first().click(); await p.waitForTimeout(500); await shot(p, "n10c");
    await p.getByRole("button", { name: /^Show / }).first().click().catch(() => {}); await p.waitForTimeout(500); await shot(p, "n10d");
    await h.tab(p, "Plate"); { const more = await MORE(p); await more.fill("Eggs"); await p.waitForTimeout(400); await p.locator(".row-food").filter({ hasText: "Eggs" }).first().getByRole("button", { name: /Add/ }).click(); await p.waitForTimeout(700); const x2 = p.locator(".add-more-top button").first(); if (await x2.count()) { await x2.click(); await p.waitForTimeout(300); } }
    await p.locator(".plan-line-pen").click(); await p.waitForTimeout(400); await h.row(p, "Dinner", ".meal-line-open").click(); await p.waitForTimeout(700); await shot(p, "n11a");
    await p.locator(".plan-line-close").click(); await p.waitForTimeout(300); await shot(p, "n11b");
    await h.tab(p, "Plan"); await shot(p, "n11c");
    console.log("slots", await p.locator(".plan-slot").allInnerTexts());
    // 12 clean up: Plan, Dinner is emptied by a swipe to the right (no button on the screen says so)
    await p.locator(".plan-meal-row").filter({ hasText: /Dinner/ }).first().click(); await p.waitForTimeout(800); await shot(p, "n12a"); await p.getByRole("button", { name: "Close" }).first().click(); await p.waitForTimeout(400);
    await p.getByRole("button", { name: /^Empty dinner/ }).first().evaluate((e) => e.click()); await p.waitForTimeout(700); await shot(p, "n12b");
    // 13 Today: the lunch, Change or delete
    await h.tab(p, "Today"); await p.getByRole("button", { name: /Change or delete/ }).first().click(); await p.waitForTimeout(900); await shot(p, "n13a");
    await p.getByRole("button", { name: "Delete this meal" }).click(); await p.waitForTimeout(700); await shot(p, "n13b");
    console.log("13b buttons", await p.locator("main button:visible").allInnerTexts());
    const again = p.getByRole("button", { name: /^Sure\? Delete/ }).first(); if (await again.count()) { await again.click(); await p.waitForTimeout(900); }
    await p.waitForTimeout(600); await shot(p, "n14"); await h.tab(p, "Recipes"); await shot(p, "n14r"); await h.tab(p, "Today"); await shot(p, "n14t");
    fs.writeFileSync(`${R}/log.json`, JSON.stringify(log, null, 1));
    await p.context().close();
  } catch (e) { console.log("ERR", e.message.slice(0, 600)); fs.writeFileSync(`${R}/log.json`, JSON.stringify(log, null, 1)); }
  await h.done?.().catch?.(() => {}); process.exit(0);
})();
