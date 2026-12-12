// B182 (0.4.8, board Stories326; Coach Milan, Go 12 December 2026, 19:28): a barcode Open Food Facts does not know. The
// server's Open Food Facts is faked (offmock.cjs). AC1 not found: Not in the Open Food Facts database yet., with Photograph
// the label. AC2 the button opens the camera on Label with the code kept; the label read carries that barcode. AC3 busy (429).
// AC4 down (500): The Open Food Facts database is not available., with no button. AC5 one question to Open Food Facts per
// barcode in 24 hours. AC6 Srpski and German at 360 px. The message: the words and the ✕ on the first row, the ✕ top right;
// the button alone on its own row, its right edge on the ✕'s. Checks at 390 and 360 px.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const ROOT = path.resolve(__dirname, "../.."), PORT = "3646", U = `http://127.0.0.1:${PORT}`;
const MODE = path.join(os.tmpdir(), `off-mode-${PORT}`), COUNT = path.join(os.tmpdir(), `off-count-${PORT}`);
const mode = (m) => fs.writeFileSync(MODE, m), count = () => { try { return +fs.readFileSync(COUNT, "utf8") || 0; } catch { return 0; } };
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.items = []; seed.feedback = []; seed.title = "";
(async () => {
  mode("404"); fs.writeFileSync(COUNT, "0");
  const server = spawn(process.execPath, ["--require", path.join(__dirname, "offmock.cjs"), "dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "", OFF_MODE_FILE: MODE, OFF_COUNT_FILE: COUNT }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  const open = async (W = 390, lang) => {
    const ctx = await b.newContext({ viewport: { width: W, height: 844 }, permissions: ["camera"], timezoneId: "Europe/Berlin" }); const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
    await p.addInitScript(([s, lang]) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConfirmedAt: "2026-10-06T09:00:00Z" }));
      if (lang) localStorage.setItem("chefmealan-lang", lang); localStorage.setItem("seeded", "1"); }, [seed, lang]);
    await require("./adult.cjs")(p);
    await p.goto(U + "/plate"); await p.waitForTimeout(1500); return p; };
  const toCode = async (p, code) => { await p.locator(".way-photo").first().click(); await p.waitForTimeout(1800); await p.locator(".cam-modes button, button").filter({ hasText: /^(Barcode|Bar kod|Barcode)$/ }).first().click(); await p.waitForTimeout(500);
    const f = p.locator('input[aria-label="Type the barcode"], .typed-barcode input').first(); await f.fill(code); await f.press("Enter"); await p.waitForTimeout(700);
    await p.locator(".code-read button").first().click(); await p.waitForTimeout(2000); };
  const toast = (p) => p.locator(".notice.toast");
  const shape = (p) => p.evaluate(() => { const t = document.querySelector(".notice.toast"); if (!t) return null; const r = (e) => e && e.getBoundingClientRect(); const w = r(t.querySelector(".toast-words")), x = r(t.querySelector(".toast-x")), a = r(t.querySelector(".toast-act")), tb = r(t);
    return { xTop: x && w ? Math.abs(x.top - w.top) : 99, xRight: x ? Math.round(tb.right - x.right) : 99, act: a ? { top: Math.round(a.top), below: w ? a.top >= w.bottom - 1 : false, right: x ? Math.abs(a.right - x.right) : 99, h: Math.round(a.height) } : null, fits: t.scrollWidth <= t.clientWidth + 1 && tb.right <= innerWidth + 1 }; });
  try {
    for (const W of [390, 360]) {
      const at = ` (${W} px)`;
      // ---- AC1: not found
      mode("404"); let p = await open(W);
      const code = W === 390 ? "4260345270999" : "4260345270998";
      const before = count(); await toCode(p, code);
      ok((await toast(p).locator(".toast-words").innerText()).trim() === "Not in the Open Food Facts database yet." && await toast(p).getByRole("button", { name: "Photograph the label" }).count() === 1, "B182 AC1: Not in the Open Food Facts database yet., with Photograph the label" + at);
      const sh = await shape(p);
      ok(sh && sh.xTop <= 6 && sh.act && sh.act.below && sh.act.right <= 2 && sh.act.h >= 44 && sh.fits, "B182: the ✕ top right beside the first line; the button alone below, its right edge on the ✕'s, 44 px: " + JSON.stringify(sh) + at);
      ok(count() === before + 1, "B182 AC1: Open Food Facts was asked once" + at);
      // ---- AC2: Photograph the label: the camera on Label, the code kept; the label read carries the barcode
      const sent = []; await p.route("**/api/scan", (r) => { sent.push(r.request().postDataJSON()); r.fulfill({ status: 503, contentType: "application/json", body: JSON.stringify({ error: "no model in the test" }) }); });
      await toast(p).getByRole("button", { name: "Photograph the label" }).click(); await p.waitForTimeout(1500);
      ok(await p.locator('button[aria-pressed="true"]').filter({ hasText: /^Label$/ }).count() === 1 && (await p.locator(".cam-kept").innerText()).trim() === `Barcode ${code} · kept with this food` && await toast(p).count() === 0, "B182 AC2: the camera on Label, Barcode " + code + " · kept with this food" + at);
      await p.locator("#camera-shutter-button").click(); await p.waitForTimeout(700);
      const an = p.getByRole("button", { name: /^Analyze/ }); if (await an.count()) { await an.first().click(); await p.waitForTimeout(1200); }
      ok(sent.length >= 1 && sent[0].mode === "label" && sent[0].barcode === code, "B182 AC2: the label is read with the barcode kept: " + JSON.stringify(sent.map((x) => [x.mode, x.barcode])) + at);
      await p.context().close();
      // ---- AC5: the same barcode again: from what the server kept, Open Food Facts not asked
      p = await open(W); const c0 = count(); await toCode(p, code);
      ok(count() === c0 && /Not in the Open Food Facts database yet\./.test(await toast(p).innerText()), `B182 AC5: the same barcode again: the same answer, Open Food Facts not asked (${c0} → ${count()})` + at);
      await p.context().close();
      // ---- AC3: busy
      mode("429"); p = await open(W); await toCode(p, W === 390 ? "4006040000011" : "4006040000012");
      ok((await toast(p).locator(".toast-words").innerText()).trim() === "The Open Food Facts database is busy. Try again in a minute, or photograph the label." && await toast(p).getByRole("button", { name: "Photograph the label" }).count() === 1 && (await shape(p)).fits, "B182 AC3: busy, with Photograph the label" + at);
      await p.context().close();
      // ---- AC4: down
      mode("500"); p = await open(W); await toCode(p, W === 390 ? "4006040000021" : "4006040000022");
      ok((await toast(p).locator(".toast-words").innerText()).trim() === "The Open Food Facts database is not available. Try a label photo or manual entry." && await toast(p).locator(".toast-act").count() === 0, "B182 AC4: down, no button" + at);
      await toast(p).locator(".toast-x").click(); await p.waitForTimeout(300);
      ok(await toast(p).count() === 0, "B182: ✕ closes the message" + at);
      await p.context().close();
    }
    // ---- a barcode Open Food Facts knows: the food to check, as before
    mode("found"); let p = await open(390); await toCode(p, "4006040000031");
    const vals = await p.locator("input").evaluateAll((is) => is.map((i) => i.value).join(" | "));
    ok(await toast(p).count() === 0 && /Test bar/.test((await p.locator("body").innerText()) + vals), "B182 unchanged: a barcode Open Food Facts knows opens the food to check");
    await p.context().close();
    // ---- AC6: Srpski and German at 360 px
    for (const [lang, re, btn] of [["sr-Latn", /^Još nije u bazi Open Food Facts\.$/, "Fotografiši deklaraciju"], ["de", /^Noch nicht in der Open-Food-Facts-Datenbank\.$/, "Etikett fotografieren"]]) {
      mode("404"); p = await open(360, lang); await toCode(p, lang === "de" ? "4260345270991" : "4260345270992");
      const sh = await shape(p);
      ok(re.test((await toast(p).locator(".toast-words").innerText()).trim()) && (await toast(p).locator(".toast-act").innerText()).trim() === btn && sh && sh.fits && sh.act && sh.act.right <= 2, `B182 AC6: ${lang} at 360 px: the words and ${btn} fit`);
      await p.context().close();
    }
    ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.join(" | ") : ""}`);
  } catch (e) { ok(false, "walkthrough ran: " + e.message.split("\n")[0]); }
  await b.close(); server.kill();
  console.log(fail ? `${fail} FAILED` : "all passed"); process.exit(fail ? 1 : 0);
})();
