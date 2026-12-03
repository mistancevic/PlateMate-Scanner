// Board DT363 (Coach Milan 2 December 2026, 23:35 to 23:38: R8 changed; redrawn 3 December 07:59 to 08:00: only New recipe,
// an empty template, in Add a recipe and on a long press of Recipes, which opens it straight away). Pictures: main, 0.3.216, this repo built; the new screens drawn into the real pages in the browser.
// The account is the one of tests/flows/my-meals.cjs (three dishes eaten, two recipes). CHROME=/usr/bin/google-chrome. ONLY=63-1
var path = require("node:path"), fs = require("node:fs");
var ROOT = path.resolve(__dirname, "../.."); const R = process.env.BOARDS_SHOTS || "/home/claude/boards/rs363"; fs.mkdirSync(R, { recursive: true });
const SRC = fs.readFileSync(path.join(ROOT, "tests/flows/my-meals.cjs"), "utf8");
module.paths.unshift(path.join(ROOT, "node_modules"));
const PRE = SRC.slice(0, SRC.indexOf("(async () => {")).replace(/__dirname/g, JSON.stringify(path.join(ROOT, "tests/flows"))).replace(/require\("\.\//g, 'require("' + path.join(ROOT, "tests/flows") + '/').replace(/const PORT = "\d+"/, 'const PORT = "3794"');
eval(PRE.replace(/^const /gm, "var ").replace(/^let /gm, "var "));
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const OUT = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await sleep(500); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let ip = 0;
  const open = async (url, plate = true) => { const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 2 }); const p = await ctx.newPage(); p.setDefaultTimeout(8000);
    await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.63.0.${++ip}` });
    await p.addInitScript(([s, plate]) => { if (sessionStorage.getItem("seeded")) return; sessionStorage.setItem("seeded", "1"); const st = JSON.parse(s);
      if (plate) { const f = (re) => st.foods.find((x) => re.test(x.name)); st.items = [{ id: "p1", food: f(/^Nutella/), grams: 60, locked: false }, { id: "p2", food: f(/^Skyr/), grams: 200, locked: false }]; st.title = "Skyr with Nutella"; }
      localStorage.setItem("platemate-pilot-v1", JSON.stringify(st));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, [JSON.stringify(seed), plate]);
    await require(path.join(ROOT, "tests/flows/adult.cjs"))(p);
    await p.goto(U + url); await sleep(1600); return p; };
  const shot = async (p, name, full = true) => { await p.mouse.move(2, 2); await sleep(300); const h = full ? await p.evaluate(() => document.documentElement.scrollHeight) : 900;
    await p.setViewportSize({ width: 390, height: h }); await sleep(300); await p.screenshot({ path: `${R}/${name}.png` }); await p.setViewportSize({ width: 390, height: 900 }); console.log(name, h); };
  const run = async (name, f) => { if (ONLY.length && !ONLY.some((o) => name.startsWith(o))) return; try { await f(); } catch (e) { console.log("ERR", name, e.message.slice(0, 300)); } };
  const txt = (p) => p.evaluate(() => document.querySelector("main").innerText.replace(/\n+/g, " / ").slice(0, 1500));
  await run("63-1", async () => { const p = await open("/my-recipes"); await shot(p, "63-1a", false); console.log(await txt(p)); await p.context().close(); });
  await run("63-2", async () => { const p = await open("/plate"); await shot(p, "63-2a"); console.log(await txt(p)); await p.context().close(); });
  await run("63-3", async () => { const p = await open("/my-recipes?list=meals"); await shot(p, "63-3a", false); console.log(await txt(p));
    await p.locator(".dish-tile").filter({ hasText: "Skyr oats" }).first().click(); await sleep(900); await shot(p, "63-3b"); console.log(await txt(p));
    await p.locator(".dish-prep-steps").click(); await sleep(1000); await shot(p, "63-3c"); console.log(await txt(p));
    fs.writeFileSync(`${R}/builder.html`, await p.evaluate(() => document.querySelector("main").outerHTML.replace(/<svg[\s\S]*?<\/svg>/g, "<svg/>").replace(/src="data:[^"]+"/g, 'src="D"'))); await p.context().close(); });
  await run("63-9", async () => { const p = await open("/today"); await shot(p, "63-9a", false); console.log(await p.evaluate(() => document.querySelector("nav")?.outerHTML.slice(0, 1500))); await p.context().close(); });

  // ================= New =================
  const START = [["New recipe", "An empty recipe: its name, foods, steps and portions."], ["From my plate", "Skyr with Nutella: its 2 foods from the Plate."], ["From a meal I ate", "Pick it in My meals."], ["From a link or screenshots", ""]];
  const rowsHtml = (startWays) => START.map(([t, sub], k) => `<button type="button" class="add-start" style="display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:10px 4px;background:none;border:0;border-top:1px solid var(--line, #e3e7ee);text-align:left;font:inherit;color:inherit">
      <span style="flex:1;display:flex;flex-direction:column;gap:2px"><b style="font-size:var(--fs-body,16px)">${t}</b>${sub ? `<small class="muted">${sub}</small>` : ""}</span>${k < 3 || !startWays ? '<span aria-hidden="true" style="font-size:22px;color:var(--muted,#667)">›</span>' : ""}</button>${k === 3 ? startWays : ""}`).join("");
  const MENU = (p) => p.evaluate(([html, OUT]) => { const card = document.querySelector(".recipe-add"); const sw = card.querySelector(".start-ways, .sw, div:last-child"); const keep = sw ? sw.outerHTML : "";
    card.querySelector("small.muted")?.remove(); [...card.children].forEach((c) => { if (!c.classList.contains("card-top")) c.remove(); });
    card.insertAdjacentHTML("beforeend", html.replace("%SW%", keep)); card.style.cssText += ";" + OUT; }, [rowsHtml("%SW%"), OUT]);
  // Add a recipe: New recipe first, then the link and the screenshots as now
  const NEWLINE = `<button type="button" class="add-start" style="display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:10px 12px;margin:6px 0 10px;background:none;border:1px solid var(--line, #d9dfea);border-radius:12px;text-align:left;font:inherit;color:inherit;outline:3px solid #2a72d9;outline-offset:3px">
    <span style="flex:1;display:flex;flex-direction:column;gap:2px"><b>New recipe</b><small class="muted">An empty recipe: its name, foods, steps and portions.</small></span><span aria-hidden="true" style="font-size:22px;color:var(--muted,#667)">›</span></button>`;
  await run("63-4", async () => { const p = await open("/my-recipes"); await p.evaluate((h) => { document.querySelector(".recipe-add .card-top").insertAdjacentHTML("afterend", h); }, NEWLINE); await shot(p, "63-4a", false); await p.context().close(); });
  // Recipe builder from the menu: the real builder of a dish, its first line and its content as New recipe and From my plate say
  const builder = async (fromPlate) => { const p = await open("/my-recipes?list=meals"); await p.locator(".dish-tile").filter({ hasText: "Skyr oats" }).first().click(); await sleep(900);
    await p.locator(".dish-prep-steps").click(); await sleep(1000);
    await p.evaluate(([fromPlate, OUT]) => { const lead = [...document.querySelectorAll("main small, main p")].find((e) => /^From my meal/.test(e.innerText.trim()));
      if (lead) { lead.textContent = fromPlate ? "From my plate. The foods are filled in. Write the steps and how many portions it makes." : "New recipe. Give it a name, add its foods, then write the steps and how many portions it makes."; lead.style.cssText += ";" + OUT; }
      const t = [...document.querySelectorAll("main *")].filter((e) => e.children.length === 0 && (e.innerText || e.value || "").trim() === "Skyr oats")[0] || [...document.querySelectorAll("main input")].find((e) => e.value === "Skyr oats");
      if (t) { if ("value" in t && t.tagName === "INPUT") t.value = fromPlate ? "Skyr with Nutella" : ""; else { t.textContent = fromPlate ? "Skyr with Nutella" : "Name your recipe"; if (!fromPlate) t.style.color = "var(--muted, #8a93a6)"; } t.style.cssText += ";" + OUT; }
      if (!fromPlate) { const m = [...document.querySelectorAll("main .chip, main span, main small")].find((e) => e.innerText.trim() === "Meal"); m?.parentElement?.remove?.();
        [...document.querySelectorAll("main small, main p")].filter((e) => /^Calculated from labels/.test(e.innerText.trim())).forEach((e) => e.remove()); }
      if (!fromPlate) { const foods = [...document.querySelectorAll("main .ing-row, main .rq-food, main li")].filter((e) => /Nutella|Skyr/.test(e.innerText)); foods.forEach((e) => e.remove());
        [...document.querySelectorAll("main button, main span")].filter((e) => /^\+ \d+ g /.test(e.innerText.trim())).forEach((e) => e.remove());
        const card = [...document.querySelectorAll("main section, main .card")].find((e) => /The whole recipe/.test(e.innerText) && /Energy/.test(e.innerText)); if (card) card.remove(); } }, [fromPlate, OUT]);
    return p; };
  await run("63-5", async () => { const p = await builder(false); await shot(p, "63-5a"); console.log(await txt(p)); await p.context().close(); });
  await run("63-6", async () => { const p = await builder(true); await shot(p, "63-6a"); await p.context().close(); });
  await run("63-8", async () => { const p = await open("/today"); await p.evaluate(() => { const rb = [...document.querySelectorAll("nav.bottom-nav button")].find((x) => /Recipes/.test(x.innerText)); rb.style.cssText += ";outline:3px solid #2a72d9;outline-offset:2px;border-radius:12px";
      const r = rb.getBoundingClientRect(), d = document.createElement("div"); d.style.cssText = `position:fixed;left:${r.left + r.width / 2 - 28}px;top:${r.top - 4}px;width:56px;height:56px;border-radius:50%;background:rgba(42,114,217,.18);border:2px solid #2a72d9;pointer-events:none`; document.body.appendChild(d); });
    await shot(p, "63-8a", false); await p.context().close(); });
  await server.kill(); await b.close();
})();
