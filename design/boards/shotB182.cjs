// B182 (build chat, 12 December 2026): a barcode Open Food Facts does not know. a-*: the app as it is, main 0.4.7, its server
// with Open Food Facts' answers faked (offmockB182.cjs: 404 product not found, 429 Too Many Requests, 500). n-*: new, drawn
// into the real pages. Orange: the place tapped. Blue: what is new.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process"); const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../.."); const R = process.env.BOARDS_SHOTS || "/home/claude/boards/b182"; fs.mkdirSync(R, { recursive: true });
const OUT = "outline:3px solid #2a72d9;outline-offset:2px;border-radius:12px", TAP = "outline:3px solid #f0a81c;outline-offset:2px;border-radius:12px";
const CODE = "4260345270999";
const seed = JSON.parse(fs.readFileSync(ROOT + "/tests/flows/seed.json", "utf8")); seed.items = []; seed.feedback = []; seed.title = "";
const mode = (m) => fs.writeFileSync("/tmp/offmode", m);
(async () => {
  const PORT = "3724"; mode("404");
  const server = spawn(process.execPath, ["--require", path.join(__dirname, "offmockB182.cjs"), "dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 2500));
  const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
  const open = async () => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, permissions: ["camera"], timezoneId: "Europe/Berlin" }); const p = await ctx.newPage();
    await p.clock.install({ time: new Date("2026-12-12T16:52:00+01:00") });
    await p.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConfirmedAt: "2026-10-06T09:00:00Z" })); localStorage.setItem("seeded", "1"); }, seed);
    await require(ROOT + "/tests/flows/adult.cjs")(p);
    await p.goto(`http://127.0.0.1:${PORT}/plate`); await p.waitForTimeout(1500); return p; };
  const shot = (p, name) => p.screenshot({ path: `${R}/${name}.png` });
  const mark = (p, sel, how, txt) => p.evaluate(([sel, how, txt]) => { const e = [...document.querySelectorAll(sel)].find((x) => !txt || x.innerText.includes(txt)); if (e) e.style.cssText += ";" + how; return !!e; }, [sel, how, txt]);
  const unmark = (p) => p.evaluate(() => document.querySelectorAll("[style*='outline']").forEach((e) => { e.style.outline = "none"; }));
  const toCode = async (p) => { await p.locator(".way-photo").first().click(); await p.waitForTimeout(1800); await p.getByRole("button", { name: /^Barcode$/ }).click(); await p.waitForTimeout(500);
    const f = p.locator('input[aria-label="Type the barcode"]'); await f.fill(CODE); await f.press("Enter"); await p.waitForTimeout(700); };
  const useCode = async (p) => { await p.getByRole("button", { name: "Use the code only" }).click(); await p.waitForTimeout(2200); };
  // the new message, drawn into the real toast: its words and, when given, one button, on the right (the main step on the right, DT289)
  // the new message, drawn into the real toast (Coach Milan 19:03 to 19:16): the words, and the ✕ in the top right corner, on the
  // first row; the button alone on its own row, its right edge on the ✕'s right edge; the same padding all round
  const NEWMSG = (p, text, btn) => p.evaluate(([text, btn, OUT]) => { const t = document.querySelector(".notice.toast"); if (!t) return false; const x = t.querySelector(":scope > button.icon");
    t.textContent = ""; t.style.cssText += ";display:grid;grid-template-columns:1fr auto;column-gap:12px;row-gap:12px;align-items:start;padding:14px 14px 14px 16px;" + OUT;
    const words = document.createElement("div"); words.textContent = text; words.style.cssText = "line-height:1.4;padding-top:2px"; t.append(words);
    if (x) { x.style.cssText += ";margin:0;align-self:start"; t.append(x); }
    if (btn) { const bt = document.createElement("button"); bt.className = "pill pill-small pill-primary"; bt.textContent = btn; bt.style.cssText = "grid-column:1 / -1;justify-self:end;margin:0"; t.append(bt); }
    return true; }, [text, btn, OUT]);
  try { let p;
    // ---- B182.1 as it is: Photo of a meal or a pack, Barcode, the code, Use the code only: the database is unavailable
    p = await open(); await mark(p, ".way-photo", TAP); await shot(p, "a-1a"); await unmark(p);
    await toCode(p); await mark(p, "button", TAP, "Use the code only"); await shot(p, "a-1b");
    await useCode(p); await shot(p, "a-1c"); await p.context().close();
    // ---- B182.2 new: not in the database yet; Photograph the label opens the camera on Label with the code kept
    p = await open(); await toCode(p); await useCode(p); await NEWMSG(p, "Not in the Open Food Facts database yet.", "Photograph the label");
    await p.evaluate(() => { const b = [...document.querySelectorAll(".notice.toast button")].find((x) => x.textContent === "Photograph the label"); if (b) b.style.cssText += ";outline:3px solid #f0a81c;outline-offset:2px"; });
    await shot(p, "n-2a");
    await p.locator(".way-photo").first().click(); await p.waitForTimeout(1800); await p.getByRole("button", { name: /^Label$/ }).click(); await p.waitForTimeout(600);
    await p.evaluate(([CODE, OUT]) => { const host = document.querySelector(".cam-hint, .camera-hint, .scan-hint") || [...document.querySelectorAll("div")].find((d) => /label|table|nutrition/i.test(d.innerText) && d.innerText.length < 120 && d.getBoundingClientRect().top < 260);
      const n = document.createElement("div"); n.textContent = `Barcode ${CODE} · kept with this food`; n.style.cssText = "position:fixed;left:16px;right:16px;top:206px;z-index:99;background:#fff;color:#123a7a;font-weight:800;font-size:14px;border-radius:12px;padding:8px 12px;text-align:center;" + OUT; document.body.append(n); }, [CODE, OUT]);
    await shot(p, "n-2b"); await p.context().close();
    // ---- B182.3 new: the database busy (its read limit)
    mode("429"); p = await open(); await toCode(p); await useCode(p); await NEWMSG(p, "The Open Food Facts database is busy. Try again in a minute, or photograph the label.", "Photograph the label"); await shot(p, "n-3a"); await p.context().close();
    // ---- B182.4 new words: Open Food Facts really down (Coach Milan 19:11: name it)
    mode("500"); p = await open(); await toCode(p); await useCode(p); await NEWMSG(p, "The Open Food Facts database is not available. Try a label photo or manual entry."); await shot(p, "n-4a"); await p.context().close();
  } catch (e) { console.log("ERR", e.message.slice(0, 500)); }
  mode("404"); await b.close(); server.kill(); process.exit(0);
})();
