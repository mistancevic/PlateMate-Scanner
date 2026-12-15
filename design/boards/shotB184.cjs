// B184 (build chat, 15 December 2026): the PD card's number runs into Energy, Weight and Protein. As it is: the real app, main
// 0.4.14. New: the same pages, the number drawn at the size that fits beside the rows (84 px where there is room). Looked at:
// the rows under the number. Run: CHROME=/usr/bin/google-chrome node --import tsx design/boards/shotB184.cjs (needs dist/server.cjs).
const path = require("node:path"), fs = require("node:fs"); const ROOT = path.resolve(__dirname, "../.."); process.chdir(ROOT);
const start = require(path.join(ROOT, "tests/flows/plate157.cjs"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/b184"; fs.mkdirSync(R, { recursive: true });
const ring = (c) => `outline:3px solid ${c};outline-offset:2px;border-radius:12px`, OUT = ring("#2a72d9"), TAP = ring("#f0a81c"), GREY = ring("#8a97b0");
(async () => { const h = await start("3692"), sizes = {};
  const F = (sd, n) => sd.foods.find((f) => f.name.startsWith(n)), it = (sd, l) => l.map(([n, g], i) => ({ id: "o" + i, food: F(sd, n), grams: g, locked: false }));
  const SEEDS = {
    plate: (sd) => { sd.items = it(sd, [["Quark", 250], ["Whey", 30], ["Milk", 150], ["Chicken breast", 150], ["Rice", 180]]); sd.title = "Quark, chicken and rice"; sd.plateAt = "2026-11-15T16:40:00.000Z"; },
    big: (sd) => { sd.items = it(sd, [["Chicken breast", 900], ["Rice", 400]]); sd.title = "Chicken and rice"; sd.plateAt = "2026-11-15T16:40:00.000Z"; },
    low: (sd) => { sd.items = it(sd, [["Oats", 80], ["Milk", 200], ["Banana", 120], ["Quark", 100]]); sd.title = "Oats with milk and banana"; sd.plateAt = "2026-11-15T16:40:00.000Z"; },
    recipe: (sd) => { sd.meals = [{ id: "m-cr", title: "Chicken and rice", items: it(sd, [["Chicken breast", 900], ["Rice", 400]]), portion: 325, makes: { n: 4, unit: "portions" }, savedAt: "2026-11-10T10:00:00Z", steps: ["Cook the rice.", "Roast the chicken 25 minutes.", "Serve."] }]; sd.items = []; } };
  const open = async (seed, lang, W, at = "/plate") => { const p = await h.open({ foods: [], seed: SEEDS[seed] }); await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.setViewportSize({ width: W, height: W === 390 ? 844 : 740 }); await p.goto(h.U + at); await p.waitForTimeout(1500); await p.addStyleTag({ content: ".toast{display:none!important}*{user-select:none!important}" }); return p; };
  // way B: the number at the size that fits beside the rows, centred in the height it has today, so the card keeps its height
  const fit = (p) => p.evaluate(() => { for (const c of document.querySelectorAll(".pd-card .pd-cols")) { const n = c.querySelector(".pd-num > b"), rows = c.querySelector(".rd-rows"); const box = c.querySelector(".pd-num"); const ht = box.getBoundingClientRect().height; box.style.cssText += `;height:${ht}px;justify-content:center`; n.style.display = "inline-block"; const g = document.createRange(); g.selectNodeContents(n); const w = g.getBoundingClientRect().width, room = c.clientWidth - rows.getBoundingClientRect().width - 12; const fs = 84; n.style.fontSize = Math.min(fs, Math.floor((fs * room) / w)) + "px"; window.__fit = n.style.fontSize; } });
  const under = (p) => p.evaluate(() => { for (const c of document.querySelectorAll(".pd-card .pd-cols")) { c.style.flexWrap = "wrap"; c.querySelector(".rd-rows").style.cssText += ";flex:none;margin-top:4px;width:auto"; c.querySelector(".pd-num").style.width = "100%"; } });
  const mark = (loc, css) => loc.first().evaluate((e, css) => (e.style.cssText += ";" + css), css);
  const over = (p) => p.evaluate(() => { const c = document.querySelector(".pd-card .pd-cols"), g = document.createRange(); g.selectNodeContents(c.querySelector(".pd-num > b")); return { over: Math.round(g.getBoundingClientRect().right - c.querySelector(".rd-rows").getBoundingClientRect().left), px: getComputedStyle(c.querySelector(".pd-num > b")).fontSize, pd: c.querySelector(".pd-num > b").textContent, card: Math.round(document.querySelector(".pd-card").getBoundingClientRect().height), rows: c.querySelector(".rd-rows").textContent }; });
  const shot = async (p, name) => { const v0 = p.viewportSize(); const bot = await p.evaluate(() => { const c = document.querySelector(".pd-card"); return c ? Math.round(c.getBoundingClientRect().bottom + scrollY) : 0; }); const H = Math.max(v0.height, bot + 120); await p.setViewportSize({ width: v0.width, height: H }); await p.waitForTimeout(300); await p.screenshot({ path: `${R}/${name}.png` }); sizes[name] = [v0.width, H]; console.log(name, v0.width, H, bot ? JSON.stringify(await over(p)) : ""); };
  const card = ".pd-card";
  let p = await open("plate", "sr-Latn", 360, "/today"); await mark(p.locator('nav.bottom-nav [data-nav="plate"]'), TAP); await shot(p, "a-1a"); await p.context().close();
  const CASES = [["1b", "3b", "5a", "plate", "sr-Latn", 360, "/plate"], ["2a", "4a", "5b", "recipe", "en", 360, "/my-recipes/m-cr"], ["2b", "4b", null, "big", "de", 390, "/plate"], ["2c", "4c", null, "plate", "en", 320, "/plate"]];
  for (const [a, n, o, seed, lang, W, at] of CASES) {
    p = await open(seed, lang, W, at); await mark(p.locator(card), GREY); await shot(p, "a-" + a); await p.context().close();
    p = await open(seed, lang, W, at); await fit(p); await mark(p.locator(card), OUT); await shot(p, "n-" + n); await p.context().close();
    if (o) { p = await open(seed, lang, W, at); await under(p); await mark(p.locator(card), GREY); await shot(p, "o-" + o); await p.context().close(); }
  }
  p = await open("low", "en", 360); await fit(p); await shot(p, "n-4d"); await p.context().close();
  fs.writeFileSync(`${R}/sizes.json`, JSON.stringify(sizes)); await h.end(); })().catch((e) => { console.log("ERR", e.message); process.exit(1); });
