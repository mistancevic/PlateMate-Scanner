// DT276 (board Stories205; Coach Milan 10 November 21:24 to 22:37, Go). Step 1 (0.3.127): a step's picture is the recipe's and
// every place shows it: the recipe page, cook mode and Make's tick list. Step 2 (0.3.129): a step can have two or more
// pictures. A new photo is added next to the others, nothing is replaced, nothing is asked; the first is the one the recipe
// page shows; a picture can be made the first or taken off the step; the step pictures show among the recipe's photos.
// Changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026, 22:19): Make's tick list is gone with the Make page: a step's photo is taken in the cook, on the step, and a picture is made the first or taken off a step on the recipe's page.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): photos are added in Recipe builder (AC11): the small box Add a photo for the recipe, + Photo under each step; the page shows the gallery and picks in it.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.feedback = []; seed.items = [];
const PORT = "3497", U = `http://127.0.0.1:${PORT}`;
const PHOTO = "data:image/jpeg;base64," + fs.readFileSync(path.join(ROOT, "tests/flows/plate.jpg")).toString("base64");
const FRONT = "data:image/jpeg;base64," + fs.readFileSync(path.join(ROOT, "tests/flows/front.jpg")).toString("base64");
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const F = (re) => seed.foods.find((f) => re.test(f.name));
const STEPS = ["Stir the skyr smooth.", "Add the oats.", "Serve."];
seed.meals = [{ id: "m-b", title: "Skyr bowl", items: [{ id: "b1", food: F(/^Skyr/), grams: 250, locked: false }, { id: "b2", food: F(/^Oats/), grams: 40, locked: false }], portion: 290, steps: STEPS, savedAt: "2026-11-07T22:58:00Z", stepPics: [PHOTO, null, null, FRONT], stepPicMeta: [{ by: "me", step: STEPS[0] }, null, null, { by: "me", step: STEPS[0] }] }];
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 390, height: 1400 }, timezoneId: "Europe/Berlin" });
    const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message));
    await page.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z" })); localStorage.setItem("seeded", "1"); }, seed);
    await require("./adult.cjs")(page);
    await page.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    const st = () => page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
    const picsOf = async (k) => { const m = (await st()).meals.find((x) => x.id === "m-b"); const list = m.stepPics || m.stepPicSigs || []; return (m.stepPicMeta || []).map((x, n) => (x && x.step === m.steps[k] && list[n] ? list[n] : null)).filter(Boolean); };
    // the saved copy names the pictures by their fingerprints once they are stored as files
    const slots = async () => { const m = (await st()).meals.find((x) => x.id === "m-b"); return m.stepPics || m.stepPicSigs || []; };
    await page.goto(U + "/my-recipes/m-b"); await page.waitForTimeout(1500);
    // ---- the recipe page ----
    ok(await page.locator(".rq-steps .rq-step-wide img").count() === 1 && /1 of 2/.test(await page.locator(".rq-step-wide-next").textContent()), "the recipe page shows step 1's first picture, and 1 of 2");
    // DT281 (0.3.131): photo first. The number at the top left, the photo wide to its right, the words under the photo
    const lay = await page.evaluate(() => { const li = document.querySelector(".rq-steps .rp-steps li"), num = li.querySelector(":scope > span"), pic = li.querySelector(".rq-step-wide-pic"), txt = li.querySelector(".rp-step-text"); const n = num.getBoundingClientRect(), a = pic.getBoundingClientRect(), t = txt.getBoundingClientRect(); return { numLeft: n.right <= a.left, top: Math.abs(n.top - a.top) < 6, under: t.top >= a.bottom - 1, wide: a.width > 250, noPic: document.querySelectorAll(".rq-steps .rp-steps li")[2].querySelector(".rq-step-wide") === null }; });
    ok(lay.numLeft && lay.top && lay.under && lay.wide && lay.noPic, "DT281: the number at the top left, the photo wide beside it, the words under it; a step with no photo has none: " + JSON.stringify(lay));
    await page.locator(".rq-step-wide-next").click(); await page.waitForTimeout(200);
    ok(/2 of 2/.test(await page.locator(".rq-step-wide-next").textContent()), "DT281: 1 of 2 shows the second");
    ok(await page.locator(".rq-thumbs .rq-thumb").count() === 2 && (await page.locator(".rq-step-tag").allTextContents()).join() === "1,1", "DT280: the two step pictures are in the recipe's one gallery, each with its step number");
    // ---- cook mode: one after another ----
    await page.locator(".rq-steps").getByRole("button", { name: "Prepare it ›", exact: true }).click(); await page.waitForTimeout(1300);
    const cm = page.locator(".cook-mode"); await cm.waitFor({ timeout: 8000 });
    for (const n of ["Buttons only", "Step 1 ›"]) { const x = cm.getByRole("button", { name: n, exact: true }); if (await x.count()) { await x.click(); await page.waitForTimeout(300); } }
    const inCook = await cm.locator("img.cook-pic").getAttribute("src").catch(() => null);
    ok(!!inCook && /1 of 2/.test(await cm.locator(".cook-pic-next").textContent()), "cook mode shows step 1's first picture, 1 of 2");
    await cm.locator(".cook-pic-next").click(); await page.waitForTimeout(300);
    const second = await cm.locator("img.cook-pic").getAttribute("src");
    ok(second !== inCook && /2 of 2/.test(await cm.locator(".cook-pic-next").textContent()), "a tap shows the second, 2 of 2");
    ok(await cm.getByRole("button", { name: "Add another photo" }).count() === 1 && await cm.getByRole("button", { name: "Take it again" }).count() === 0, "the link says Add another photo, not Take it again");
    // ---- changed by DT312 (0.3.201): Make's tick list is gone with the Make page. A step's photos are taken in the cook, on
    // the step; making one the first, or taking one off a step, is done on the recipe's page (its gallery, below) ----
    ok(await page.locator(".mk-step").count() === 0, "DT312: no Make page with a tick list under the cook");
    await cm.getByRole("button", { name: /^Next ›$/ }).click(); await page.waitForTimeout(400);
    ok(await cm.locator("img.cook-pic").count() === 0 && await cm.locator(".cook-add-pic").count() === 1, "step 2 has no picture and offers a photo of this step");
    await cm.locator(".cook-add-pic").click(); await cm.locator(".pp-camera input").setInputFiles({ name: "s.png", mimeType: "image/png", buffer: PNG }); await page.waitForTimeout(900);
    { const m2 = await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).meals.find((m) => m.id === "m-b"));
      ok(await cm.locator("img.cook-pic").count() === 1 && m2.stepPicMeta?.[1]?.step === STEPS[1], "the first photo of step 2, taken in the cook, sits at step 2's place in the recipe"); }
    await cm.getByRole("button", { name: /Close/ }).click(); await page.waitForTimeout(900);
    await page.setViewportSize({ width: 390, height: 1400 });
    // ---- the recipe page again: one gallery (DT280, 0.3.132) ----
    await page.goto(U + "/my-recipes/m-b"); await page.waitForTimeout(1500);
    ok(await page.locator(".rq-thumbs .rq-thumb").count() === 3 && (await page.locator(".rq-step-tag").allTextContents()).join() === "1,1,2", "the gallery has the three photos, with their step numbers");
    const firstSrc = await page.locator(".rq-steps .rq-step-wide-pic img").first().getAttribute("src");
    await page.locator(".rq-steps .rq-step-wide-pic").first().click(); await page.waitForTimeout(500);
    ok(await page.locator(".rq-thumbs .publish-photo.on img").getAttribute("src") === firstSrc && await page.locator(".rq-gal-pick").count() === 1, "a tap on a step's photo picks it in the gallery, with its choices");
    await page.locator(".rq-gal-pick").getByRole("button", { name: "Step 3" }).click(); await page.waitForTimeout(500);
    ok((await picsOf(0)).length === 1 && (await picsOf(2)).length === 1 && (await page.locator(".rq-step-tag").allTextContents()).sort().join() === "1,2,3", "On step 3: it leaves step 1 and is on step 3");
    await page.locator(".rq-gal-pick .rq-gal-del").click(); await page.waitForTimeout(200);
    ok((await picsOf(2)).length === 1, "Delete this photo asks Sure? first");
    await page.locator(".rq-gal-pick .rq-gal-del").click(); await page.waitForTimeout(500);
    ok((await picsOf(2)).length === 0 && await page.locator(".rq-thumbs .rq-thumb").count() === 2, "the second tap deletes it: two photos left");
    // ---- Srpski and German ----
    for (const l of ["sr-Latn", "de"]) {
      await page.evaluate((l) => localStorage.setItem("chefmealan-lang", l), l);
      await page.setViewportSize({ width: l === "de" ? 360 : 390, height: 1400 });
      await page.goto(U + "/my-recipes/m-b"); await page.waitForTimeout(1500);
      ok(await page.locator(".rq-add-many").count() === 0 && !/Photos: \d+ of 12|Add photos to the steps|Make it the cover/.test(await page.locator(".rq").textContent()) && await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${l}: the recipe page in the language, fits the width: ` + (await page.locator(".rq-hint").textContent()));
    }
    await ctx.close();
  } catch (e) { ok(false, "walkthrough crashed: " + (e && e.message)); }
  ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.join(" | ") : ""}`);
  await b.close(); server.kill();
  console.log(fail ? `\n${fail} FAILED` : "\nall passed"); process.exit(fail ? 1 : 0);
})();
