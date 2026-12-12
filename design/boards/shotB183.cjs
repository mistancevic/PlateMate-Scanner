// B183 (build chat, 12 December 2026): the meals' pictures on Today's rows. a-*: the app as it is, main 0.4.8 (DT373's rows,
// no picture). n-*: new, drawn into the real Today: each row with a meal carries its picture, as the Plan's rows and the
// Recipes tiles do: my own photo of the meal, else the recipe's photo or its drawn cover, else the knife-and-fork tile; a meal
// not chosen yet (Pick a meal) has none. AC8: a meal eaten outside the day's meals stands at its time. The photos are the walkthroughs' test photos. Blue: what is new.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process"); const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../.."); const R = process.env.BOARDS_SHOTS || "/home/claude/boards/b183"; fs.mkdirSync(R, { recursive: true });
const S = require(path.join(__dirname, "seedDT346n.cjs"));
const OUT = "outline:3px solid #2a72d9;outline-offset:2px;border-radius:12px", TAP = "outline:3px solid #f0a81c;outline-offset:2px;border-radius:12px";
const img = (f) => "data:image/jpeg;base64," + fs.readFileSync(path.join(ROOT, "tests/flows", f)).toString("base64");
const DAY = "2026-12-01", T = "2026-12-01T14:00:00+01:00";
const lunch = { id: "f-l", meal: JSON.parse(JSON.stringify(S.bowl)), recipeId: "m-bowl", status: "eaten", taste: "", notes: "", createdAt: `${DAY}T13:20:00+01:00`, ate: "all", slot: { date: DAY, slotId: "lunch", name: "Lunch", time: "13:45" } };
const snack = { id: "f-s", meal: JSON.parse(JSON.stringify(S.oats)), status: "eaten", taste: "", notes: "", createdAt: `${DAY}T10:30:00+01:00`, ate: "all" };
const burek = S.state.meals.find((m) => m.id === "m-burek");
const planned = { [DAY]: { dinner: { title: "Lazy Burek", kcal: 566, protein: 33, source: "mine", mealId: "m-burek", items: burek.items, portion: burek.portion } } };
(async () => {
  const PORT = "3725";
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 2500));
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const open = async (W = 390, lang) => { const ctx = await b.newContext({ viewport: { width: W, height: 844 }, timezoneId: "Europe/Berlin", locale: "en-GB" }); const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date(T)); await p.addInitScript(S.init, { ...S.state, feedback: [snack, lunch] });
    await p.addInitScript((pl) => localStorage.setItem("chefmealan-planned", JSON.stringify(pl)), planned);
    if (lang) await p.addInitScript((l) => localStorage.setItem("chefmealan-lang", l), lang);
    await p.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await require(path.join(ROOT, "tests/flows/adult.cjs"))(p);
    await p.goto(`http://127.0.0.1:${PORT}/today`); await p.waitForTimeout(1800); return p; };
  const shot = (p, name, full) => p.screenshot({ path: `${R}/${name}.png`, fullPage: !!full });
  // the pictures, drawn into the real rows: a 44 px tile left of the words, the Plan's meal-thumb
  const PICS = (p, pics, mark = true) => p.evaluate(([pics, OUT, mark]) => {
    document.querySelectorAll(".today-meals .today-row").forEach((r) => { const t = (r.querySelector(".today-row-text > b")?.textContent || "").trim(); if (!(t in pics)) return;
      const src = pics[t]; let tile;
      if (src) { tile = document.createElement("img"); tile.src = src; tile.alt = ""; tile.style.cssText = "width:44px;height:44px;border-radius:12px;object-fit:cover;flex:none"; }
      else { tile = document.createElement("div"); tile.className = "recipe-tile-blank"; tile.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>'; tile.style.cssText = "width:44px;height:44px;border-radius:12px;flex:none;display:flex;align-items:center;justify-content:center;background:#dae6fb;color:#53627f"; }
      r.insertBefore(tile, r.firstChild); if (mark) tile.style.cssText += ";" + OUT; });
  }, [pics, OUT, mark]);
  // AC8 (Coach Milan 21:42): a meal eaten outside the day's meals takes its place by its time, not at the end
  const ORDER = (p, mark = true) => p.evaluate(([OUT, mark]) => {
    const rows = [...document.querySelectorAll(".today-meals .today-row")];
    const at = (r) => { const m = (r.querySelector(".today-row-label")?.textContent || "").match(/(\d\d):(\d\d)/); return m ? +m[1] * 60 + +m[2] : 9999; };
    const host = rows[0].parentElement, sorted = [...rows].sort((a, b) => at(a) - at(b));
    const moved = sorted.filter((r, i) => r !== rows[i]);
    const after = rows[rows.length - 1].nextSibling; sorted.forEach((r) => host.insertBefore(r, after));
    if (mark) rows.filter((r) => /Snack/.test(r.textContent)).forEach((r) => { r.style.cssText += ";" + OUT; });
    return moved.length; }, [OUT, mark]);
  // the three sizes to choose from (Coach Milan 21:50: the photos look too small; 21:51: draw all three options). size: the
  // tile in px for every row; big: which rows get the photo across the block's width, 160 px high, the words under it
  const SIZE = (p, pics, size, big) => p.evaluate(([pics, size, big]) => {
    const icon = '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>';
    const tileOf = (src, css) => { let t; if (src) { t = document.createElement("img"); t.src = src; t.alt = ""; } else { t = document.createElement("div"); t.innerHTML = icon; t.style.cssText = "display:flex;align-items:center;justify-content:center;background:#dae6fb;color:#53627f"; } t.style.cssText += ";object-fit:cover;flex:none;" + css; t.dataset.pic = "1"; return t; };
    document.querySelectorAll(".today-meals .today-row").forEach((r) => { const t = (r.querySelector(".today-row-text > b")?.textContent || "").trim(); if (!(t in pics)) return;
      const wide = big === "all" || (big === "next" && r.classList.contains("is-next"));
      if (wide) { r.style.cssText += ";flex-wrap:wrap;padding:0;overflow:hidden"; const tile = tileOf(pics[t], `width:100%;height:${big === "all" && size === 150 ? 150 : 160}px;border-radius:0`); tile.style.order = "-1"; r.insertBefore(tile, r.firstChild);
        r.querySelectorAll(":scope > :not(img):not(div:first-child)").forEach((e) => { e.style.margin = size === 150 ? "12px 14px" : "10px 12px 12px"; }); r.querySelector(".today-row-text").style.cssText += size === 150 ? ";margin:12px 0 12px 14px" : ";margin:10px 0 12px 12px"; }
      else r.insertBefore(tileOf(pics[t], `width:${size}px;height:${size}px;border-radius:12px`), r.firstChild); });
  }, [pics, size, big]);
  try { let p;
    // ---- B183.1 as it is, main 0.4.8
    p = await open(); await shot(p, "a-1a"); console.log("as it is", await p.evaluate(() => document.documentElement.scrollHeight)); await p.context().close();
    // ---- B183.2 new: the rows with their pictures
    const pics = { "Chicken rice bowl": img("plate.jpg"), "Lazy Burek": img("pot.jpg"), "Skyr oats with blueberries": null };
    // the new screens (Coach Milan 22:13, 22:14): each meal as the Recipes card: its picture across the card, 150 px high,
    // then the meal and its time, the dish, Planned or Eaten, and I ate it on the right; Pick a meal stays a slim row
    const tall = async (p, name, W) => { const h = await p.evaluate(() => document.documentElement.scrollHeight); console.log(name, h); await p.setViewportSize({ width: W, height: h }); await p.waitForTimeout(400); await shot(p, name); };
    // the card's last line is the meal's state (Coach Milan 22:20, 22:21): Eaten, Planned, or, when it is due, its numbers
    // with I ate it on the right in place of the word Planned; the title and the time keep the card's full width above it
    const STATE = (p) => p.evaluate(() => document.querySelectorAll(".today-meals .today-row").forEach((r) => {
      const act = r.querySelector(".today-row-act"); if (!act) return; const text = r.querySelector(".today-row-text"), sub = text.querySelector(".today-row-sub"), go = r.querySelector(".today-row-go");
      if (go) go.remove(); text.style.cssText += ";flex:1 1 100%;margin:12px 14px 0";
      const line = document.createElement("div"); line.style.cssText = "flex:1 1 100%;display:flex;align-items:center;justify-content:space-between;gap:12px;margin:6px 14px 12px";
      const nums = document.createElement("span"); nums.className = sub.className; nums.textContent = sub.textContent.replace(/^[^·]*·\s*/, ""); sub.remove();
      act.style.margin = "0"; line.append(nums, act); r.append(line); }));
    p = await open(); await ORDER(p); await SIZE(p, pics, 150, "all"); await STATE(p);
    await p.evaluate((OUT) => document.querySelectorAll(".today-meals .today-row").forEach((r) => { if (r.querySelector("[data-pic]")) r.style.cssText += ";" + OUT; }), OUT);
    await tall(p, "n-2a", 390); await p.context().close();
    p = await open(360, "de"); await ORDER(p, false); await SIZE(p, pics, 150, "all"); await STATE(p); await tall(p, "n-2b", 360); await p.context().close();
    // the three sizes, each the whole page
    for (const [name, size, big] of [["o-3a", 80, ""], ["o-3b", 0, "all"], ["o-3c", 80, "next"]]) {
      p = await open(); await ORDER(p, false); await SIZE(p, pics, size, big); await p.waitForTimeout(300);
      const h = await p.evaluate(() => document.documentElement.scrollHeight); console.log(name, h);
      await p.setViewportSize({ width: 390, height: h }); await p.waitForTimeout(400); await shot(p, name); await p.context().close(); }

  } catch (e) { console.log("ERR", e.message.slice(0, 400)); }
  await b.close(); server.kill(); process.exit(0);
})();
