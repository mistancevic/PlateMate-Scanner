// B174 (0.3.209, board B174.2; Coach Milan 29 November 2026 on Preview: no photo on the card of the lunch I just cooked;
// Go 30 November 09:10): the cooked meal's card on Today has the picture a planned meal's card has (rule R16).
// AC1: the recipe's photo when I took none. AC2: my own photo of the meal first. AC3: the blank tile for a dish with no
// picture. AC4: a cook left in the middle shows the recipe's photo too. Each case closes and opens the app before Today.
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
    await p.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("seeded", "1"); localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, seed);
    await require("./adult.cjs")(p);
    await p.goto(`${U}/my-recipes/${id}`); await sleep(1500);
    await p.getByRole("button", { name: "Put it on the Plate" }).first().click(); await sleep(900);
    await p.locator(".plan-line-pen").click(); await sleep(400);
    await p.locator(".meal-line-open .pcal-row").filter({ hasText: /^\s*(✓\s*)?Lunch/ }).first().click(); await sleep(600);
    await p.getByRole("button", { name: "Start cooking ›" }).first().click(); await sleep(1000);
    const only = p.getByRole("button", { name: "Buttons only" }); if (await only.count()) { await only.click(); await sleep(300); }
    return { ctx, p };
  };
  const toEnd = async (p) => { for (let i = 0; i < 25 && !(await p.locator(".cook-to-eat").count()); i++) { const s1 = p.getByRole("button", { name: /Step 1 ›/ }).first(); if (await s1.count()) await s1.click(); else await p.locator(".cook-mode").getByRole("button", { name: /^Next ›|^Done/ }).first().click(); await sleep(300); } };
  const today = async (p) => { await p.goto(`${U}/today`); await sleep(1500); };
  const pic = (p) => p.locator(".next-cook").evaluate((c) => { const i = c.querySelector("img.log-photo"); return { img: i ? i.getAttribute("src") : null, blank: !!c.querySelector(".recipe-tile-blank"), text: c.innerText.replace(/\s+/g, " ") }; });
  try {
    // ---- AC1 ----
    let { ctx, p } = await start("m-pic"); await toEnd(p); await p.locator(".cook-to-eat").click(); await sleep(1200); await today(p);
    let x = await pic(p);
    ok(x.img === PHOTO && /Cooked, ready to eat/.test(x.text), "B174 AC1: after Cooked ›, lunch's card on Today shows the recipe's photo left of the name");
    const left = await p.locator(".next-cook").evaluate((c) => { const i = c.querySelector("img.log-photo").getBoundingClientRect(), t = c.querySelector(".next-planned-text").getBoundingClientRect(); return { w: Math.round(i.width), left: i.right <= t.left + 1 }; });
    ok(left.w === 56 && left.left, `the picture is 56 px, left of the name, as on a planned meal's card (${left.w} px)`);
    await ctx.close();
    // ---- AC2 ----
    ({ ctx, p } = await start("m-pic")); await toEnd(p);
    await p.locator(".cook-meal-take").click(); await p.locator(".pp-camera input").setInputFiles(path.resolve(__dirname, "plate.jpg")); await sleep(1200);
    const mine = await p.locator(".cook-meal-shot img").getAttribute("src");
    await p.locator(".cook-to-eat").click(); await sleep(1200); await today(p);
    x = await pic(p);
    ok(!!mine && x.img === mine && x.img !== PHOTO, "B174 AC2: with a photo of my meal taken on the cook's last screen, the card shows mine, not the recipe's");
    await ctx.close();
    // ---- AC3 ----
    ({ ctx, p } = await start("m-bare")); await toEnd(p); await p.locator(".cook-to-eat").click(); await sleep(1200); await today(p);
    x = await pic(p);
    ok(x.img === null && x.blank, "B174 AC3: a dish with no picture shows the blank tile, as a planned meal with none does");
    await ctx.close();
    // ---- AC4 ----
    ({ ctx, p } = await start("m-pic"));
    await p.getByRole("button", { name: /Step 1 ›/ }).first().click(); await sleep(300); await p.locator(".cook-mode").getByRole("button", { name: /^Next ›/ }).first().click(); await sleep(300);
    await today(p);
    x = await pic(p);
    ok(x.img === PHOTO && /Cooking|step/i.test(x.text), "B174 AC4: a cook left on step 2 shows the recipe's photo on its card too: " + x.text.slice(0, 80));
    await ctx.close();
    ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.slice(0, 2).join(" | ") : ""}`);
  } catch (e) { ok(false, "walkthrough error: " + e.message); }
  await b.close(); server.kill();
  console.log(fail ? `${fail} failed` : "all passed"); process.exit(fail ? 1 : 0);
})();
