// Board DT364 (Coach Milan 3 December 2026, 08:13: Recipe Builder should reuse everything what is possible from the Plate; 09:03: DT364 as a package with DT363). Was: Board DT363 (Coach Milan 2 December 2026, 23:35 to 23:38: R8 changed; redrawn 3 December 07:59 to 08:00: only New recipe,
// an empty template; 08:13 to 08:22: Add a recipe one row of three, the long press a small menu as the Plate's camera menu). Pictures: main, 0.3.216, this repo built; the new screens drawn into the real pages in the browser.
// The account is the one of tests/flows/my-meals.cjs (three dishes eaten, two recipes). CHROME=/usr/bin/google-chrome. ONLY=63-1
var path = require("node:path"), fs = require("node:fs");
var ROOT = path.resolve(__dirname, "../.."); const R = process.env.BOARDS_SHOTS || "/home/claude/boards/rs364"; fs.mkdirSync(R, { recursive: true });
const SRC = fs.readFileSync(path.join(ROOT, "tests/flows/my-meals.cjs"), "utf8");
module.paths.unshift(path.join(ROOT, "node_modules"));
const PRE = SRC.slice(0, SRC.indexOf("(async () => {")).replace(/__dirname/g, JSON.stringify(path.join(ROOT, "tests/flows"))).replace(/require\("\.\//g, 'require("' + path.join(ROOT, "tests/flows") + '/').replace(/const PORT = "\d+"/, 'const PORT = "3795"');
eval(PRE.replace(/^const /gm, "var ").replace(/^let /gm, "var "));
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const OUT = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await sleep(500); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let ip = 0;
  const open = async (url, plate = true) => { const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 2 }); const p = await ctx.newPage(); p.setDefaultTimeout(8000);
    await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.64.0.${++ip}` });
    await p.addInitScript(([s, plate]) => { if (sessionStorage.getItem("seeded")) return; sessionStorage.setItem("seeded", "1"); const st = JSON.parse(s);
      if (plate === "bowl" || plate === "dish" || plate === "none") { const m = plate === "bowl" ? st.meals.find((x) => x.title === "Chicken rice bowl") : null; const f = (re) => st.foods.find((x) => re.test(x.name));
        st.items = plate === "none" ? [] : m ? (() => { const mk = (id, name, kcal, pr, fa, ca, fi) => ({ id: "f-" + id, name, brand: "", basis: "100g", refId: id, calories: kcal, protein: pr, fats: fa, carbs: ca, fiber: fi, source: "Reference table", notes: "", reviewedAt: "2026-09-25T00:00:00.000Z", readyToEat: false });
          const fs2 = [mk("chicken-breast-raw", "Chicken breast, raw", 120, 22.5, 2.6, 0, 0), mk("rice-white-raw", "Rice, white, raw", 365, 7.1, 0.7, 80, 1.3), mk("onion", "Onion, raw", 40, 1.1, 0.1, 9, 1.7), mk("olive-oil", "Olive oil", 884, 0, 100, 0, 0)];
          st.foods = [...st.foods, ...fs2]; return [600, 300, 150, 20].map((g, i) => ({ id: "b" + i, food: fs2[i], grams: g, locked: false })); })() : [{ id: "p1", food: f(/^Nutella/), grams: 60, locked: false }, { id: "p2", food: f(/^Skyr/), grams: 200, locked: false }]; st.title = plate === "none" ? "" : m ? "Chicken and rice" : "Skyr oats"; delete st.fromRecipe; }
      else if (plate === "burek") { const m = st.meals.find((x) => x.title === "Lazy Burek"); st.items = JSON.parse(JSON.stringify(m.items)); st.title = m.title; }
      else if (plate) { const f = (re) => st.foods.find((x) => re.test(x.name)); st.items = [{ id: "p1", food: f(/^Nutella/), grams: 60, locked: false }, { id: "p2", food: f(/^Skyr/), grams: 200, locked: false }]; st.title = "Skyr with Nutella"; }
      localStorage.setItem("platemate-pilot-v1", JSON.stringify(st));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, [JSON.stringify(seed), plate]);
    await require(path.join(ROOT, "tests/flows/adult.cjs"))(p);
    await p.goto(U + url); await sleep(1600); return p; };
  const shot = async (p, name, full = true) => { await p.mouse.move(2, 2); await sleep(300); const h = full ? await p.evaluate(() => document.documentElement.scrollHeight) : 900;
    await p.setViewportSize({ width: 390, height: h }); await sleep(300); await p.screenshot({ path: `${R}/${name}.png` }); await p.setViewportSize({ width: 390, height: 900 }); console.log(name, h); };
  const run = async (name, f) => { if (ONLY.length && !ONLY.some((o) => name.startsWith(o))) return; try { await f(); } catch (e) { console.log("ERR", name, e.message.slice(0, 300)); } };
  const txt = (p) => p.evaluate(() => document.querySelector("main").innerText.replace(/\n+/g, " / ").slice(0, 2500));
  // ================= In main, 0.3.216 =================
  await run("64-1", async () => { const p = await open("/my-recipes"); await p.locator(".tile-name").filter({ hasText: "Lazy Burek" }).first().click(); await sleep(1000); await shot(p, "64-1a"); console.log(await txt(p));
    await p.getByRole("button", { name: "Edit recipe" }).first().click(); await sleep(900); await shot(p, "64-1b"); console.log(await txt(p)); await p.context().close(); });
  await run("64-2", async () => { const p = await open("/plate", "burek"); await shot(p, "64-2a"); console.log(await txt(p)); await p.context().close(); });
  await run("64-9", async () => { const p = await open("/plate", "bowl"); await shot(p, "64-9a"); console.log(await txt(p));
    fs.writeFileSync(`${R}/plate.html`, await p.evaluate(() => document.querySelector("main").outerHTML.replace(/<svg[\s\S]*?<\/svg>/g, "<svg/>").replace(/src="data:[^"]+"/g, 'src="D"'))); await p.context().close(); });

  // ================= New: Recipe builder is the Plate in recipe mode =================
  // drawn into the real Plate: the Recipe builder chip in place of Draft, the door's line, no Meal and day, the whole recipe and
  // its portions on one line, the meal's warnings off, the Steps card, and the end Save to My recipes and Cancel
  const RECIPE = (p, o) => p.evaluate(([o, OUT]) => {
    const q = (sel) => document.querySelector(sel), all = (sel) => [...document.querySelectorAll(sel)];
    const byText = (re, sel = "main *") => all(sel).filter((e) => re.test((e.innerText || "").trim()) && e.children.length < 6);
    const chip = q(".plate-status"); if (chip) { chip.textContent = "Recipe builder"; chip.style.cssText += ";white-space:nowrap;" + OUT; }
    const h1 = q("header h1, .app-title, header b"); if (h1 && /Plate/.test(h1.textContent)) h1.textContent = "Recipes";
    all("nav.bottom-nav button").forEach((b) => b.classList.toggle("active", /Recipes/.test(b.innerText)));
    const head = q(".step-head"); head.insertAdjacentHTML("beforebegin", '<button class="link rq-back" style="margin-bottom:6px"><span aria-hidden="true">‹</span> ' + o.back + '</button>');
    const name = q(".step-head .title-input"); if (o.empty) { name.value = ""; name.placeholder = "Name your recipe"; } else if (o.title) name.value = o.title;
    const lead = q(".step-head p"); lead.textContent = o.line; lead.style.cssText += ";" + OUT;
    q(".plan-line.meal-line")?.remove();
    const top = q(".plate-card .card-top span"); if (top) top.textContent = "The whole recipe";
    const rt = q(".readout-top span"); if (rt) rt.textContent = o.empty ? "" : "One portion of " + o.n;
    const short = q(".pd-short"); if (short) short.textContent = o.empty ? "" : o.portion;
    if (o.empty) { all(".rd-rows b").forEach((b) => (b.textContent = "0")); const pd = q(".pd-tap"); if (pd) pd.textContent = "–"; }
    q(".plate-card .card-top").insertAdjacentHTML("afterend", `<div class="makes-line" style="display:flex;align-items:center;gap:8px;flex-wrap:nowrap;margin:6px 0 10px;${OUT}"><span>Makes</span><input value="${o.empty ? "" : o.n}" placeholder="4" style="width:64px;min-height:44px;text-align:center;border:1px solid var(--line,#d9dfea);border-radius:12px;font:inherit"><span>portions</span></div>`);
    byText(/^Fit to my target$/, "main button").forEach((e) => e.remove());
    byText(/is over a portion of/, "main small, main p").forEach((e) => e.remove());
    byText(/^Empty plate$/, "main button").forEach((e) => e.remove());
    const more = byText(/^\+ Add more to your plate$/, "main button")[0]; if (more) { more.textContent = "+ Add a food"; }
    all("main section, main .card").filter((c) => !c.classList.contains("plate-card") && /is an ingredient, not a food|Your plate is .* under/.test(c.innerText) && c.innerText.length < 400).forEach((c) => c.remove());
    byText(/^Fit calculates the amounts/, "main small, main p").forEach((e) => e.remove());
    all(".plate-end").forEach((e) => e.remove()); byText(/^Save it to My recipes$/, "main button").forEach((e) => e.remove());
    if (o.empty) { all("main div, main section").filter((c) => !c.classList.contains("plate-card") && /A food here is cooked/.test(c.innerText) && c.innerText.length < 900).sort((a, b) => b.innerText.length - a.innerText.length).slice(0, 1).forEach((c) => c.remove());
      const rows = all("main .swipe-row, main .ing-row, main li.item, main .plate-row"); rows.forEach((r) => r.remove());
      all("main .row-food, main [class*=row]").filter((e) => /weigh it|Chef Mealan can change this amount/.test(e.innerText) && e.getBoundingClientRect().height < 160).forEach((e) => e.remove());
      byText(/^Group into parts$/, "main button").forEach((e) => e.remove()); byText(/^Swipe a food left/, "main small").forEach((e) => e.remove()); }
    const steps = all("main section.card").find((c) => /^Steps/.test(c.innerText.trim())) || q(".plate-steps");
    if (steps && o.steps) { const list = steps.querySelector("small, p"); list.insertAdjacentHTML("afterend", `<ol style="margin:8px 0 10px 22px;padding:0;list-style:decimal">${o.steps.map((x) => `<li style="margin:4px 0">${x}</li>`).join("")}</ol>`); list.remove(); }
    const end = document.createElement("div"); end.style.cssText = "display:flex;flex-direction:column;gap:8px;margin:16px 0 8px;" + OUT;
    end.innerHTML = o.ends.map((t, k) => `<button type="button" class="pill pill-wide${k === 0 ? " pill-primary" : ""}"${k === 0 && o.empty ? " disabled" : ""}>${t}</button>`).join("");
    (steps || q(".plate-card")).insertAdjacentElement("afterend", end);
  }, [o, OUT]);
  await run("64-3", async () => { const p = await open("/plate", "bowl"); await RECIPE(p, { back: "Chicken and rice", line: "Edit recipe: the recipe's foods and steps, as on the Plate. My recipe changes when I save.", n: 4, portion: "One portion: 513 kcal · 40 g protein", steps: ["Brown the onion in the oil.", "Add the chicken, then the rice and water.", "Cook 18 minutes, covered."], ends: ["Save changes", "Save as a new recipe", "Cancel"] });
    await shot(p, "64-3a"); console.log(await txt(p)); await p.context().close(); });
  await run("64-4", async () => { const p = await open("/plate", "bowl"); await RECIPE(p, { back: "My meals", line: "From my meal, eaten 3 times. The foods are filled in. Write the steps and how many portions it makes.", n: 4, portion: "One portion: 513 kcal · 40 g protein", ends: ["Save to My recipes", "Cancel"] });
    await shot(p, "64-4a"); await p.context().close(); });
  await run("64-5", async () => { const p = await open("/plate", "bowl"); await RECIPE(p, { back: "My recipes", empty: true, line: "New recipe. Give it a name, add its foods, then write the steps and how many portions it makes.", ends: ["Save to My recipes", "Cancel"] });
    await shot(p, "64-5a"); console.log(await txt(p)); await p.context().close(); });
  await server.kill(); await b.close();
})();
