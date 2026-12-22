// B174 (0.3.209, board B174.2; Coach Milan 29 November 2026 on Preview: no photo on the card of the lunch I just cooked;
// Go 30 November 09:10): the cooked meal's card on Today has the picture a planned meal's card has (rule R16).
// AC1: the recipe's photo when I took none. AC2: my own photo of the meal first. AC3: the blank tile for a dish with no
// picture. AC4: a cook left in the middle shows the recipe's photo too. Each case closes and opens the app before Today.
// Changed by DT373 (0.4.7, board Stories325, DT373.2a; Coach Milan's Go, 12 December 2026, 14:48): Today's meals are rows
// with no picture, as drawn. The cooked lunch's row says the dish and where the cook is; my own photo of the meal stays
// with the meal, shown when the eaten lunch is opened.
// Changed by B183 (0.4.9, board Stories327, B183.2a; Coach Milan's Go, 12 December 2026, 22:39): the rows have their
// picture again, 44 px. A cook's row: the cook's own photo, else the recipe's picture (AC4); a dish with no picture: the
// knife-and-fork tile (AC5).
// Changed by B187 (0.4.19, board Stories342): a dish cooked for Lunch stands in Lunch as planned or eaten, by the clock; Ready to eat is gone.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Put it on the Plate left the page of a recipe opened from Recipes; the recipe goes on the Plate from a slot of Today (on-plate.cjs). The walkthrough has a clock of its own (15:00): lunch has passed and dinner is ahead at any hour it runs. Found with it, and in 0.4.19 too: cooked for a slot still ahead, the row on Today shows the tile, not the recipe's photo, until the time has passed (cookedInSlot in src/clock.ts leaves out the recipe's id); told to Coach Milan, not in this ticket.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8")); seed.items = []; seed.feedback = [];
const PORT = "3414", U = `http://127.0.0.1:${PORT}`;
const PHOTO = "data:image/jpeg;base64," + fs.readFileSync(path.resolve(__dirname, "plate.jpg")).toString("base64");
const f0 = seed.foods[0], it = (id, g) => ({ id, food: f0, grams: g, locked: false });
const steps = ["Mix everything.", "Bake for 25 minutes.", "Let it rest."];
seed.meals = [
  { id: "m-pic", title: "Pictured pie", items: [it("a", 250), it("b", 120)], makes: { n: 4, unit: "portions" }, portion: 92, savedAt: "2026-11-23T16:00:00Z", photo: PHOTO, steps },
  { id: "m-bare", title: "Bare pie", items: [it("c", 250), it("d", 120)], makes: { n: 4, unit: "portions" }, portion: 92, savedAt: "2026-11-23T16:00:00Z", steps },
];
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const start = async (id) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 900 } }); const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
    await p.clock.install({ time: new Date("2026-12-21T15:00:00") });
    await p.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("seeded", "1"); localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, seed);
    await require("./adult.cjs")(p);
    await p.goto(`${U}/my-recipes/${id}`); await sleep(1500);
    await require("./on-plate.cjs")(p);
    await p.locator(".plan-line-pen").click(); await sleep(400);
    await p.locator(".meal-line-open .pcal-row").filter({ hasText: /^\s*(✓\s*)?Lunch/ }).first().click(); await sleep(600);
    await p.getByRole("button", { name: "Prepare it ›" }).first().click(); await sleep(1000);
    const only = p.getByRole("button", { name: "Buttons only" }); if (await only.count()) { await only.click(); await sleep(300); }
    return { ctx, p };
  };
  const toEnd = async (p) => { for (let i = 0; i < 25 && !(await p.locator(".cook-to-eat").count()); i++) { const s1 = p.getByRole("button", { name: /Step 1 ›/ }).first(); if (await s1.count()) await s1.click(); else await p.locator(".cook-mode").getByRole("button", { name: /^Next ›|^Done/ }).first().click(); await sleep(300); } };
  const today = async (p) => { await p.goto(`${U}/today`); await sleep(1500); };
  const pic = (p) => p.locator(".today-row").filter({ hasText: /^Lunch/ }).first().evaluate((c) => { const i = c.querySelector("img.meal-thumb"); return { img: i ? i.getAttribute("src") : null, blank: !!c.querySelector(".recipe-tile-blank"), text: c.innerText.replace(/\s+/g, " ") }; });
  const CE = require("./cook-eat.cjs");
  try {
    // ---- AC1 ----
    let { ctx, p } = await start("m-pic"); await toEnd(p); await p.locator(".cook-to-eat").click(); await sleep(1200); await today(p);
    let x = await pic(p);
    ok(x.img === PHOTO && /^Lunch, .* (Planned|As planned|Eaten)/.test(x.text), "B174 AC1, changed by B183 AC4 and B187: after Cooked ›, lunch's row on Today is the dish, with the recipe's photo: " + x.text.slice(0, 80));
    await ctx.close();
    // ---- AC2 ----
    ({ ctx, p } = await start("m-pic")); await toEnd(p);
    await p.locator(".cook-meal-take").click(); await p.locator(".pp-camera input").setInputFiles(path.resolve(__dirname, "plate.jpg")); await sleep(1200);
    const mine = await p.locator(".cook-meal-shot img").getAttribute("src");
    await p.locator(".cook-to-eat").click(); await sleep(1200); await today(p);
    { const st = await p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).feedback); ok(st.length === 1 && st[0].slot.slotId === "lunch", "B187 AC6: one meal, lunch's"); }
    await CE.byClock(p); await p.locator(".today-meals .today-row.is-eaten .today-row-text").first().click(); await sleep(900);
    const shown = await p.locator(".past-meal img").evaluateAll((is) => is.map((i) => i.getAttribute("src")));
    ok(!!mine && shown.includes(mine) && !shown.includes(PHOTO), "B174 AC2, changed by DT373: a photo of my meal taken on the cook's last screen stays with the meal: the eaten lunch shows mine, not the recipe's");
    await ctx.close();
    // ---- AC3 ----
    ({ ctx, p } = await start("m-bare")); await toEnd(p); await p.locator(".cook-to-eat").click(); await sleep(1200); await today(p);
    x = await pic(p);
    ok(x.img === null && x.blank && /Planned|As planned|Eaten/.test(x.text), "B174 AC3, changed by B183 AC5: a dish with no picture: the knife-and-fork tile");
    await ctx.close();
    // ---- AC4 ----
    ({ ctx, p } = await start("m-pic"));
    await p.getByRole("button", { name: /Step 1 ›/ }).first().click(); await sleep(300); await p.locator(".cook-mode").getByRole("button", { name: /^Next ›/ }).first().click(); await sleep(300);
    await today(p);
    x = await pic(p);
    ok(x.img === PHOTO && /Cooking|step/i.test(x.text), "B174 AC4, changed by B183 AC4: a cook left on step 2: the row says where the cook is, with the recipe's photo: " + x.text.slice(0, 80));
    await ctx.close();
    ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.slice(0, 2).join(" | ") : ""}`);
  } catch (e) { ok(false, "walkthrough error: " + e.message); }
  await b.close(); server.kill();
  console.log(fail ? `${fail} failed` : "all passed"); process.exit(fail ? 1 : 0);
})();
