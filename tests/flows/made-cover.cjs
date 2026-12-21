// JOURNEY INVARIANT (DT84 and DT85, Milan 23 October 20:58, 24 October 00:46 and 09:44, from Tester 3's call): after a meal is
// made from a recipe, the recipe page shows the recipe first: the photo, then the Made today card under it. The photo taken
// while making it becomes the cover of a recipe with no photo of its own (no cover, or one Chef Mealan drew), with a line that
// says so, Change the cover, and Remove it behind a second tap. A cover of your own stays. Share with the coach sits in the
// Made today line only for a person with a coach. Never rewrite these lines to fit a change.
// 0.3.157 (DT308, the meal model; Coach Milan, Go 18 November 11:14), changed by the story: no meal is guessed, so Save on Eat asks for the meal; this walkthrough taps the marked one (eat-save.cjs).
// changed by DT349 (0.3.193, AC9): Change it first is Put it on the Plate, in What do you do with it?
// Changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026, 22:19): the meal's photo is taken on the cook's last screen and still becomes the cover of a recipe with none; the cook ends on Today, so the recipe's page is opened from Recipes and has no Made today card.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Put it on the Plate left the page of a recipe opened from Recipes; the recipe goes on the Plate from a slot of Today (on-plate.cjs). The walkthrough has a clock of its own (11:00), so a slot is ahead at any hour it runs. With no photo the page shows the Add a photo row.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const seed = JSON.parse(fs.readFileSync(path.resolve(__dirname, "seed.json"), "utf8"));
const PHOTO = fs.readFileSync(path.resolve(__dirname, "front.jpg"));
const f = (n) => seed.foods.find((x) => x.name === n);
seed.items = []; seed.feedback = [];
const bowl = (id, title, extra = {}) => ({ id, title, savedAt: "2026-10-20T08:00:00Z", portion: 400, items: [["Chicken breast, cooked", 150], ["Rice, cooked", 200], ["Greek yogurt 2%", 50]].map(([n, g], i) => ({ id: id + i, food: f(n), grams: g, locked: true })), steps: ["Warm the chicken and the rice.", "Top with the yogurt."], ...extra });
const own = "data:image/jpeg;base64," + fs.readFileSync(path.resolve(__dirname, "front.jpg")).toString("base64");
seed.meals = [bowl("bowl", "Chicken rice bowl"), bowl("mine", "Rice bowl with a cover", { photo: own })];
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: path.resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT: "3249", GEMINI_API_KEY: "" }, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 2500));
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; page.on("pageerror", (e) => errs.push(e.message));
  await page.clock.install({ time: new Date("2026-12-21T11:00:00") });
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  await page.addInitScript((s) => { if (!sessionStorage.getItem("seeded")) { localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); sessionStorage.setItem("seeded", "1"); } localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "recomp", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, seed);
  const st = () => page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  const make = async (title) => {
    await page.locator("nav button").filter({ hasText: "Recipes" }).click(); await page.waitForTimeout(600);
    await page.getByText(title, { exact: true }).last().click(); await page.waitForTimeout(800);
    await require("./on-plate.cjs")(page);
    // changed by DT312 (0.3.201): the meal's photo is taken on the cook's last screen; Cooked › leads to Today, I ate it › logs it
    const CE = require("./cook-eat.cjs");
    await CE.start(page); await CE.toEnd(page);
    await page.locator(".cook-meal-take").click(); await page.locator(".cook-mode .pp-camera input").setInputFiles([{ name: "plate.jpg", mimeType: "image/jpeg", buffer: PHOTO }]); await page.waitForTimeout(900);
    await CE.cooked(page); await CE.ate(page);
    // DT285 (0.3.139): the same photo made twice in one day asks first; here it was made twice
    if (await page.locator(".same-ask").count()) { await page.locator(".same-ask").getByRole("button", { name: "Keep both" }).click(); await page.waitForTimeout(1200); }
    await CE.how(page, { taste: "DaaM good" });
    // changed by DT312: Save stays on Today; the recipe's page is opened from Recipes
    await page.locator("nav button").filter({ hasText: "Recipes" }).click(); await page.waitForTimeout(600);
    await page.getByText(title, { exact: true }).last().click(); await page.waitForTimeout(800);
  };
  try {
    await require("./adult.cjs")(page);
    await page.goto("http://127.0.0.1:3249/"); await page.waitForTimeout(900);
    await make("Chicken rice bowl");
    let s = await st(); const m = s.meals.find((x) => x.id === "bowl"), card = s.feedback[0];
    const has = (r) => Boolean(r.photo || (r.photoSigs ?? []).some(Boolean));
    ok(has(m) && card.coverAsk === "used", "the photo from making it is the cover of a recipe with none: " + JSON.stringify({ photo: !!m.photo, sigs: m.photoSigs, ask: card.coverAsk }));
    ok(await page.locator(".rq-hero img").count() === 1 && await page.locator(".rq-own-photo").count() === 0, "the page shows it as the cover");
    ok(/Your photo from today is the cover\. When you share with members, you choose which photo they see\./.test(await page.locator("main").textContent()), "a line says so");
    // changed by DT312: the cook ends on Today, so the recipe's page has no Made today card; the line about today's photo shows all the same
    ok(await page.locator(".rq-landed").count() === 0 && await page.locator(".rq-share-link").count() === 0, "DT312: no Made today card on the recipe's page; no share without a coach");
    await page.getByRole("button", { name: "Remove the cover" }).click(); await page.waitForTimeout(200);
    ok(has((await st()).meals.find((x) => x.id === "bowl")) && await page.locator(".rq-hero img").count() === 1, "Remove it waits for a second tap");
    await page.getByRole("button", { name: "Remove the cover" }).click(); await page.waitForTimeout(500);
    ok(!has((await st()).meals.find((x) => x.id === "bowl")) && await page.locator(".rq-hero").count() === 0 && await page.locator(".rq-own-photo .plate-photo-add").count() === 1, "the second tap removes it; the Add a photo row is back");
    await make("Rice bowl with a cover");
    s = await st();
    ok(await page.evaluate(() => document.querySelector(".rq-hero img")?.getAttribute("src")?.length) > 0 && s.feedback[0].coverAsk !== "used", "a cover of your own stays: the card did not take it");
    ok(/Your photo from today is the cover/.test(await page.locator("main").textContent()) === false, "and no line says otherwise");
    ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join("; ") : ""));
  } catch (e) { ok(false, "walkthrough error: " + e.message); }
  await b.close(); server.kill();
  console.log(fail ? `${fail} FAILED` : "all ok"); process.exit(fail ? 1 : 0);
})();
