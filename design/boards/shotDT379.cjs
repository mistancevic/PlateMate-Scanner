// DT379 (build chat, 15 December 2026): a plate from an earlier meal opens as it is. As it is (main 0.4.13): a plate with
// foods in no meal, started over 3 hours ago, covers the Plate with Did you eat it? and four buttons (DT206, DT212, DT314).
// New: the Plate opens as left, with one quiet line from Chef Mealan above Meal and day; choosing a meal or changing the
// plate ends it. The new screens are the real Plate (the plate marked as asked, as Keep working on it does), with the line
// drawn in. Run: node --import tsx design/boards/shotDT379.cjs (needs dist/server.cjs).
const { chromium } = require("playwright");
const { spawn } = require("node:child_process"); const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../.."); const R = process.env.BOARDS_SHOTS || "/home/claude/boards/dt379"; fs.mkdirSync(R, { recursive: true });
const OUT = "outline:3px solid #2a72d9;outline-offset:2px;border-radius:12px", TAP = "outline:3px solid #f0a81c;outline-offset:2px;border-radius:12px";
const NOTE = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px;background:#fff8d6;padding:8px 10px;margin:12px 0;font-size:14px;line-height:1.45;color:#172742;font-family:Nunito,system-ui,sans-serif;font-weight:400;text-align:left;display:block";
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.feedback = [];
const F = (n) => seed.foods.find((f) => f.name.startsWith(n));
const T = "2026-12-14T23:31:00+01:00", AT = "2026-12-14T11:58:00.000Z"; // 12:58 in Berlin
const plate = (asked) => { const s = structuredClone(seed); s.items = [["Quark", 250], ["Whey", 30], ["Milk", 150], ["Chicken breast", 150], ["Rice", 180]].map(([n, g], i) => ({ id: "o" + i, food: F(n), grams: g, locked: false }));
  s.plateAt = AT; if (asked) s.plateAsked = AT; return s; };
const SEED = (s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
  localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "profile" }));
  localStorage.setItem("chefmealan-region", "munich"); localStorage.setItem("seeded", "1"); };
(async () => {
  const PORT = "3730", U = `http://127.0.0.1:${PORT}`;
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 2500));
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const sizes = {};
  const open = async (state, at = "/today") => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Berlin", locale: "en-GB" }); const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date(T)); await p.addInitScript(SEED, state);
    await p.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await require(path.join(ROOT, "tests/flows/adult.cjs"))(p);
    await p.goto(U + at); await p.waitForTimeout(1600); await p.addStyleTag({ content: "*{user-select:none!important} .toast{display:none!important}" }); return p; };
  const tall = async (p) => { const h = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: 390, height: Math.max(844, h) }); await p.waitForTimeout(300); };
  const shot = async (p, name, full = true) => { if (full) await tall(p); await p.screenshot({ path: `${R}/${name}.png` }); const v = p.viewportSize(); sizes[name] = [v.width, v.height]; console.log(name, v.height); await p.setViewportSize({ width: 390, height: 844 }); };
  const mark = (loc, css) => loc.first().evaluate((e, css) => { e.dataset.mk = "1"; e.style.cssText += ";" + css; }, css);
  const unmark = (p) => p.evaluate(() => document.querySelectorAll("[data-mk]").forEach((e) => { e.style.outline = ""; delete e.dataset.mk; }));
  const note = (loc, html, where = "afterend") => loc.first().evaluate((e, [html, css, where]) => { const d = document.createElement("div"); d.style.cssText = css; d.innerHTML = html; e.insertAdjacentElement(where, d); }, [html, NOTE, where]);
  const NAV = (p, id) => p.locator(`nav.bottom-nav [data-nav="${id}"]`);
  // the new line, drawn as the Chef's own line above Meal and day
  const LINE = (p, text, out) => p.locator(".meal-line").first().evaluate((e, [text, OUT, out]) => { const d = document.createElement("div"); d.className = "bubble mealan chef-line chef-line-drawn";
    d.style.cssText = "margin:0 0 12px;" + (out ? OUT : "");
    const hat = document.querySelector("header svg, .app-head svg, .top-bar svg"); const tag = document.createElement("span"); tag.className = "bubble-tag tag-chef";
    if (hat) { const h = hat.cloneNode(true); h.setAttribute("width", "14"); h.setAttribute("height", "14"); tag.appendChild(h); } tag.appendChild(document.createTextNode("CHEF MEALAN"));
    const t = document.createElement("p"); t.textContent = text; d.appendChild(tag); d.appendChild(t); e.insertAdjacentElement("beforebegin", d); }, [text, OUT, out]);
  try {
    // ---- DT379.1 as it is: Today with the dot on Plate; the Plate covered by Did you eat it?; Keep working on it
    let p = await open(plate(false));
    await mark(NAV(p, "plate"), TAP); await shot(p, "a-1a", false); await unmark(p);
    await NAV(p, "plate").click(); await p.waitForTimeout(1200);
    await mark(p.locator(".chef-ask").first(), "outline:3px solid #8a97b0;outline-offset:2px;border-radius:12px");
    await mark(p.getByRole("button", { name: "Keep working on it" }), TAP); await shot(p, "a-1b"); await unmark(p);
    await p.getByRole("button", { name: "Keep working on it" }).click(); await p.waitForTimeout(1200);
    await shot(p, "a-1c"); await p.context().close();
    // ---- DT379.2 new: Plate opens as left; one quiet line; Meal and day; Lunch; the line is gone
    p = await open(plate(true)); await NAV(p, "plate").click(); await p.waitForTimeout(1200);
    await LINE(p, "This plate is from today, 12:58. No meal and day are chosen for it, so it does not count in any day's kcal and protein. If you ate it, choose them in Meal and day, just below.", true);
    await note(p.locator(".chef-line-drawn"), "<b>New:</b> no screen over the Plate. The plate opens as I left it, Draft, with one line from Chef Mealan, in his white card, and no buttons. All four answers of the old screen are on this page: Meal and day (ate it), Empty plate (clear it), the plate itself (keep working).");
    await mark(p.locator(".meal-line"), TAP); await shot(p, "n-2b");
    await p.context().close();
    p = await open(plate(true)); await NAV(p, "plate").click(); await p.waitForTimeout(1200);
    await LINE(p, "This plate is from today, 12:58. No meal and day are chosen for it, so it does not count in any day's kcal and protein. If you ate it, choose them in Meal and day, just below.", false);
    await p.locator(".meal-line .plan-line-pen").first().click(); await p.waitForTimeout(900);
    const lunch = p.locator(".meal-sheet").getByText("Lunch", { exact: false }).first();
    await mark(lunch, TAP); await shot(p, "n-2c", false); await unmark(p);
    await lunch.click(); await p.waitForTimeout(1200);
    await p.evaluate(() => document.querySelectorAll(".chef-line-drawn").forEach((e) => e.remove()));
    await note(p.locator(".meal-line"), "<b>New:</b> Lunch chosen: the plate is In Plan, eaten at Lunch's time (R9, no change). The line is gone, as it is once I change anything on the plate.", "beforebegin");
    await shot(p, "n-2d"); await p.context().close();
    // ---- in Srpski and German at 360 px, the line
    for (const [lang, k, text] of [["sr-Latn", "4a", "Ovaj tanjir je od danas, 12:58. Za njega nisu izabrani obrok i dan, pa se ne računa u kcal i proteine nijednog dana. Ako je pojeden, izaberi ih u Obrok i dan, odmah ispod."], ["de", "4b", "Dieser Teller ist von heute, 12:58. Für ihn sind keine Mahlzeit und kein Tag gewählt, also zählt er an keinem Tag zu kcal und Protein. Wenn du ihn gegessen hast, wähle sie unter Mahlzeit und Tag, gleich darunter."]]) {
      p = await open(plate(true)); await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.setViewportSize({ width: 360, height: 740 });
      await p.goto(U + "/plate"); await p.waitForTimeout(1500); await LINE(p, text, true);
      await p.screenshot({ path: `${R}/n-${k}.png` }); sizes["n-" + k] = [360, 740]; console.log(k); await p.context().close();
    }
  } catch (e) { console.log("ERR", e.message.slice(0, 500)); }
  sizes["a-3a"] = [390, 845];
  fs.writeFileSync(`${R}/sizes.json`, JSON.stringify(sizes));
  await b.close(); server.kill(); process.exit(0);
})();
