// DT276 step 3 (0.3.130, board Stories205; Coach Milan 10 November 21:24 to 22:37, Go): several photos at once. Add photos to
// the steps on the recipe page takes several from the phone; Photos on the steps shows each on its step, one per step from
// step 1, the rest on no step; a tap on a photo moves it. Save puts them on the steps (added, nothing replaced) and keeps the
// ones on no step in the recipe's photos. Cancel saves nothing.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Add photos to the steps is gone; each step has its own + Photo in Recipe builder (AC11). This walkthrough keeps what it protected: a photo goes on the step I picked, added and nothing replaced, several on one step, ✕ saves nothing, 12 photos at the most, and all of it stays when the app closes and opens.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path"), zlib = require("node:zlib");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.feedback = []; seed.items = [];
const PORT = "3499", U = `http://127.0.0.1:${PORT}`;
const PHOTO = "data:image/jpeg;base64," + fs.readFileSync(path.join(ROOT, "tests/flows/plate.jpg")).toString("base64");
// a small picture of one colour, a different one for each n
const crc = (b) => { let c, x = ~0; for (const y of b) { c = (x ^ y) & 255; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; x = (x >>> 8) ^ c; } return ~x >>> 0; };
const chunk = (t, d) => { const len = Buffer.alloc(4); len.writeUInt32BE(d.length); const td = Buffer.concat([Buffer.from(t), d]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([len, td, c]); };
const png = (n) => { const S = 16, row = Buffer.concat([Buffer.from([0]), Buffer.concat(Array(S).fill(Buffer.from([(n * 53) % 256, (n * 97) % 256, (n * 151) % 256])))]);
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(S, 0); ihdr.writeUInt32BE(S, 4); ihdr[8] = 8; ihdr[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", ihdr), chunk("IDAT", zlib.deflateSync(Buffer.concat(Array(S).fill(row)))), chunk("IEND", Buffer.alloc(0))]); };
const files = (n, from = 1) => Array.from({ length: n }, (_, i) => ({ name: `p${from + i}.png`, mimeType: "image/png", buffer: png(from + i) }));
const F = (re) => seed.foods.find((f) => re.test(f.name));
const STEPS = ["Stir the skyr smooth.", "Add the oats.", "Serve."];
seed.meals = [{ id: "m-b", title: "Skyr bowl", items: [{ id: "b1", food: F(/^Skyr/), grams: 250, locked: false }, { id: "b2", food: F(/^Oats/), grams: 40, locked: false }], portion: 290, steps: STEPS, savedAt: "2026-11-07T22:58:00Z", stepPics: [PHOTO, null, null], stepPicMeta: [{ by: "me", step: STEPS[0] }, null, null] }];
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 390, height: 1500 }, timezoneId: "Europe/Berlin" });
    const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message));
    await page.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z" })); localStorage.setItem("seeded", "1"); }, seed);
    await require("./adult.cjs")(page);
    await page.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    const meal = async () => (await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")))).meals.find((x) => x.id === "m-b");
    const onStep = async (k) => { const m = await meal(), list = m.stepPics || m.stepPicSigs || []; return (m.stepPicMeta || []).filter((x, n) => x && x.step === m.steps[k] && list[n]).length; };
    const gallery = async () => { const m = await meal(); return m.photoSigs ? m.photoSigs.filter(Boolean).length : [m.photo, ...(m.photos || [])].filter(Boolean).length; };
    const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    await page.goto(U + "/my-recipes/m-b"); await page.waitForTimeout(1500);
    const E = require("./edit-on-plate.cjs"), box = page.locator(".photo-add-box");
    ok(await page.getByRole("button", { name: "Add photos to the steps" }).count() === 0 && await page.locator(".rq-steps input[type=file]").count() === 0, "the recipe's page has no Add photos to the steps");
    await E.edit(page);
    const put = async (k, n) => { await page.locator(".st-photo").nth(k).click(); await page.waitForTimeout(300); await box.locator(".pb-mine input").setInputFiles(files(1, n)); await page.waitForTimeout(900); };
    ok(await page.locator(".st-photo").count() === 3 && (await page.locator(".st-photo").first().boundingBox()).height >= 44, "Recipe builder: + Photo under each of the three steps, 44 px or more");
    // ✕ saves nothing
    await page.locator(".st-photo").first().click(); await page.waitForTimeout(300);
    ok(/Step 1|step 1/.test(await box.innerText()) && await box.locator(".pb-draw").count() === 0, "the small box says which step it is for: " + (await box.innerText()).replace(/\s+/g, " "));
    await box.locator(".plate-cam-x").click(); await page.waitForTimeout(300);
    ok(await onStep(0) === 1 && await onStep(1) === 0 && await gallery() === 0, "the ✕ saves nothing");
    // two more on step 1, one on step 2, none on step 3
    await put(0, 1); await put(0, 2); await put(1, 3);
    ok(await onStep(0) === 3 && await onStep(1) === 1 && await onStep(2) === 0, "step 1 has three pictures (its own and two new), step 2 one, step 3 none: " + [await onStep(0), await onStep(1), await onStep(2)].join());
    await page.reload(); await page.waitForTimeout(1800);
    ok(await onStep(0) === 3 && await onStep(1) === 1 && await page.locator(".rb-steps").count() === 1, "the app closed and opened: Recipe builder again, every photo on its step");
    await E.save(page);
    ok(await page.locator(".rq-thumbs .rq-thumb").count() === 4 && /Photos: 4 of 12\./.test(await page.locator(".rq-hint").textContent()) && /1 of 3/.test(await page.locator(".rq-step-wide-next").first().textContent()), "the recipe page shows them: one gallery of 4, 1 of 3 on step 1");
    // no more than 12
    await E.edit(page); for (let n = 0; n < 8; n++) await put(2, 40 + n);
    await page.locator(".st-photo").nth(2).click(); await page.waitForTimeout(300);
    ok(await onStep(2) === 8 && /Photos: 12 of 12, the gallery is full/.test(await box.innerText()) && await box.locator("input:not([disabled])").count() === 0, "DT280: with 12 photos the box takes no more and says the gallery is full");
    await box.locator(".plate-cam-x").click(); await E.save(page);
    // ---- Srpski and German ----
    for (const l of ["sr-Latn", "de"]) {
      await page.evaluate((l) => localStorage.setItem("chefmealan-lang", l), l);
      await page.setViewportSize({ width: l === "de" ? 360 : 390, height: 1500 });
      await page.goto(U + "/my-recipes/m-b"); await page.waitForTimeout(1500);
      ok(!/Add photos to the steps/.test(await page.locator(".rq-steps").textContent()) && await fits(), `${l}: the recipe page in the language, fits the width`);
      await E.edit(page, l === "de" ? "Rezept bearbeiten" : "Uredi recept"); await page.locator(".st-photo").first().click(); await page.waitForTimeout(300);
      const t = await box.innerText();
      ok(!/Camera|My photos|Add a photo|gallery|Photos:/.test(t) && await fits(), `${l}: the small box in the language, fits the width: ` + t.replace(/\s+/g, " "));
      await box.locator(".plate-cam-x").click(); await page.waitForTimeout(200); await E.save(page);
    }
    await ctx.close();
  } catch (e) { ok(false, "walkthrough crashed: " + (e && e.message)); }
  ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.join(" | ") : ""}`);
  await b.close(); server.kill();
  console.log(fail ? `\n${fail} FAILED` : "\nall passed"); process.exit(fail ? 1 : 0);
})();
