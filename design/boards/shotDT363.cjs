// Board DT363 (Coach Milan 2 December 2026, 23:35 to 23:38: R8 changed; redrawn 3 December 07:59 to 08:00: only New recipe,
// an empty template; 08:13 to 08:22: Add a recipe one row of three, the long press a small menu as the Plate's camera menu). Pictures: main, 0.3.216, this repo built; the new screens drawn into the real pages in the browser.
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
  // Add a recipe: one row of three, no explainer, so the first recipe shows above the fold
  const ICONS = { n: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
    s: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg>',
    l: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>' };
  const THREE = [["n", "New recipe"], ["s", "Screenshot"], ["l", "Link"]];
  await run("63-4", async () => { const p = await open("/my-recipes"); await p.evaluate(([three, icons, OUT]) => { const card = document.querySelector(".recipe-add");
      card.innerHTML = `<div class="card-top"><span>Add a recipe</span></div><div class="plate-cam-modes" style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:8px">${three.map(([k, t]) => `<button type="button" class="pill pill-small plate-cam-mode" style="flex-direction:column;gap:4px;min-height:72px;padding:8px 4px;border-radius:14px;white-space:normal;text-align:center">${icons[k]}<span>${t}</span></button>`).join("")}</div>`;
      card.style.cssText += ";" + OUT; }, [THREE, ICONS, OUT]); await shot(p, "63-4a", false); await p.context().close(); });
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
  // the long press on Recipes: a small menu above the icon, as the Plate's camera menu (DT309), with the same three
  await run("63-8", async () => { const p = await open("/today"); await p.evaluate(([three, icons]) => { const rb = [...document.querySelectorAll("nav.bottom-nav button")].find((x) => /Recipes/.test(x.innerText)).getBoundingClientRect();
      const back = document.createElement("div"); back.className = "plate-cam-back";
      back.innerHTML = `<div class="plate-cam-menu" role="dialog" style="outline:3px solid #2a72d9;outline-offset:3px"><div class="plate-cam-top"><b>Add a recipe</b><button type="button" class="icon plate-cam-x" aria-label="Close"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div>
        <div class="plate-cam-modes" style="grid-template-columns:repeat(3,minmax(0,1fr))">${three.map(([k, t]) => `<button type="button" class="pill pill-small plate-cam-mode">${icons[k]}<span>${t}</span></button>`).join("")}</div></div>`;
      document.body.appendChild(back); const m = back.querySelector(".plate-cam-menu"); const cs = getComputedStyle(m);
      const want = rb.left + rb.width / 2, w = m.getBoundingClientRect().width; m.style.cssText += `;position:fixed;left:${Math.max(8, Math.min(innerWidth - w - 8, want - w / 2))}px;right:auto;transform:none;bottom:${innerHeight - rb.top + 12}px;top:auto`;
      const st = document.createElement("style"); st.textContent = ".plate-cam-menu::after,.plate-cam-menu::before{display:none!important}"; document.head.appendChild(st);
      const ar = document.createElement("span"); ar.style.cssText = `position:absolute;bottom:-10px;left:${want - Math.max(8, Math.min(innerWidth - w - 8, want - w / 2)) - 9}px;width:16px;height:16px;background:#fff;transform:rotate(45deg);border-right:3px solid #2a72d9;border-bottom:3px solid #2a72d9`; m.appendChild(ar); }, [THREE, ICONS]);
    await shot(p, "63-8a", false); await p.context().close(); });
  await server.kill(); await b.close();
})();
