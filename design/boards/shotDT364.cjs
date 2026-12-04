// Board DT364 (Coach Milan 3 December 2026, 08:13: Recipe Builder should reuse everything what is possible from the Plate; 09:03: DT364 as a package with DT363; 09:42 to 09:49: Recipe builder as an option on the Plate itself, no copy). Was: Board DT363 (Coach Milan 2 December 2026, 23:35 to 23:38: R8 changed; redrawn 3 December 07:59 to 08:00: only New recipe,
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
      else if (typeof plate === "string" && plate.startsWith("meal:")) { const pool = [...(st.meals || []), ...(st.recipes || []), ...(st.feedback || []).flatMap((c) => [c, c.meal, c.plate].filter(Boolean))]; const m = pool.find((x) => x && x.title && x.title.startsWith(plate.slice(5)) && Array.isArray(x.items)); st.items = JSON.parse(JSON.stringify(m.items)); st.title = m.title; }
      else if (plate === "burek") { const m = st.meals.find((x) => x.title === "Lazy Burek"); st.items = JSON.parse(JSON.stringify(m.items)); st.title = m.title; }
      else if (plate) { const f = (re) => st.foods.find((x) => re.test(x.name)); st.items = [{ id: "p1", food: f(/^Nutella/), grams: 60, locked: false }, { id: "p2", food: f(/^Skyr/), grams: 200, locked: false }]; st.title = "Skyr with Nutella"; }
      localStorage.setItem("platemate-pilot-v1", JSON.stringify(st));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" })); }, [JSON.stringify(seed), plate]);
    await require(path.join(ROOT, "tests/flows/adult.cjs"))(p);
    await p.goto(U + url); await sleep(1600); const nn = p.getByRole("button", { name: "Not now" }); if (await nn.count()) { await nn.first().click().catch(() => {}); await sleep(800); } return p; };
  const shot = async (p, name, full = true) => { await p.mouse.move(2, 2); await sleep(300); const h = full ? await p.evaluate(() => document.documentElement.scrollHeight) : 900;
    await p.setViewportSize({ width: 390, height: h }); await sleep(300); await p.screenshot({ path: `${R}/${name}.png` }); await p.setViewportSize({ width: 390, height: 900 }); console.log(name, h); };
  const run = async (name, f) => { if (ONLY.length && !ONLY.some((o) => name.startsWith(o))) return; try { await f(); } catch (e) { console.log("ERR", name, e.message.slice(0, 300)); } };
  const txt = (p) => p.evaluate(() => document.querySelector("main").innerText.replace(/\n+/g, " / ").slice(0, 2500));
  await run("64-20", async () => { const p = await open("/my-recipes"); await sleep(1500); console.log("TILES", await p.evaluate(() => document.querySelector("main")?.innerText.slice(0, 600)), p.url()); await p.locator(".tile-name").filter({ hasText: "Lazy Burek" }).first().click(); await sleep(1000);
    console.log("REC", JSON.stringify(await p.evaluate(() => ({ imgs: [...document.querySelectorAll("main img")].map((i) => [i.className, i.src.slice(0, 60), i.getBoundingClientRect().top|0]), steps: [...document.querySelectorAll("main ol li")].map((l) => l.innerText.slice(0, 80)), edit: (() => { const b = [...document.querySelectorAll("main button")].find((x) => x.innerText.trim() === "Edit recipe"); return b && b.getBoundingClientRect().top|0; })(), h: document.documentElement.scrollHeight }))));
    await p.goto(U + "/my-recipes?list=meals"); await sleep(1000); await p.locator(".dish-tile").filter({ hasText: "Skyr oats" }).first().click(); await sleep(900);
    console.log("DISH", JSON.stringify(await p.evaluate(() => ({ imgs: [...document.querySelectorAll("main img")].map((i) => [i.className, i.src.slice(0, 60), i.getBoundingClientRect().top|0]), title: document.querySelector("main h1, main h2")?.innerText, prep: document.querySelector(".dish-prep-steps")?.getBoundingClientRect().top|0, h: document.documentElement.scrollHeight }))));
    await p.context().close(); });
  await run("64-22", async () => { const p = await open("/my-recipes"); fs.writeFileSync(`${R}/recipes.html`, await p.evaluate(() => document.querySelector("main").outerHTML.replace(/<svg[\s\S]*?<\/svg>/g, "<svg/>").replace(/src="data:[^"]+"/g, 'src="D"'))); await p.context().close(); });
  await run("64-23", async () => { const m = (sel) => (pp) => pp.evaluate((sel) => [...document.querySelectorAll(sel)].slice(0, 3).map((e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return [e.className.baseVal ?? e.className, Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height), cs.borderRadius, cs.borderStyle + " " + cs.borderWidth, cs.objectFit]; }), sel);
    let p = await open("/my-recipes"); await p.locator(".tile-name").filter({ hasText: "Lazy Burek" }).first().click(); await sleep(1000);
    const add = await p.evaluate(() => [...document.querySelectorAll("main *")].filter((e) => /^Add a photo$|^Add$/.test((e.innerText || "").trim()) && e.children.length < 4).map((e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return [e.tagName, e.className, Math.round(r.top + scrollY), Math.round(r.width), Math.round(r.height), cs.borderRadius, cs.borderStyle + " " + cs.borderWidth]; }));
    const title = await m("main h1, main .rp-title, main h2")(p); console.log("RECIPE add", JSON.stringify(add), "title", JSON.stringify(title)); await p.context().close();
    p = await open("/my-recipes?list=meals"); await p.locator(".dish-tile").filter({ hasText: "Skyr oats" }).first().click(); await sleep(900); console.log("DISH img", JSON.stringify(await m("main img")(p))); console.log("DISH tiles?", JSON.stringify(await m(".dish-tile img, .dish-tile [class*=photo]")(p))); await p.context().close();
    p = await open("/my-recipes?list=meals"); console.log("MEALS tiles", JSON.stringify(await m(".dish-tile img, .dish-tile > div:first-child")(p))); await p.context().close();
    p = await open("/my-recipes"); console.log("RECIPE tiles", JSON.stringify(await m(".recipe-tile-blank, .recipe-tile img")(p))); await p.context().close(); });
  await run("64-24", async () => { const p = await open("/my-recipes"); fs.writeFileSync(`${R}/blank-icon.svg`, await p.evaluate(() => document.querySelector(".recipe-tile-blank svg").outerHTML)); await p.context().close(); });
  await run("64-21", async () => { const p = await open("/plate", "none"); await shot(p, "64-21a"); console.log(await txt(p));
    fs.writeFileSync(`${R}/empty.html`, await p.evaluate(() => document.querySelector("main").outerHTML.replace(/<svg[\s\S]*?<\/svg>/g, "<svg/>").replace(/src="data:[^"]+"/g, 'src="D"'))); await p.context().close(); });
  // ================= In main, 0.3.216 =================
  await run("64-1", async () => { const p = await open("/my-recipes"); await p.locator(".tile-name").filter({ hasText: "Lazy Burek" }).first().click(); await sleep(1000); await shot(p, "64-1a"); console.log(await txt(p));
    await p.getByRole("button", { name: "Edit recipe" }).first().click(); await sleep(900); await shot(p, "64-1b"); console.log(await txt(p)); await p.context().close(); });
  await run("64-2", async () => { const p = await open("/plate", "burek"); await shot(p, "64-2a"); console.log(await txt(p)); await p.context().close(); });
  await run("64-0", async () => { const p = await open("/plate", "bowl"); await shot(p, "64-0a"); console.log(await txt(p));
    fs.writeFileSync(`${R}/plate.html`, await p.evaluate(() => document.querySelector("main").outerHTML.replace(/<svg[\s\S]*?<\/svg>/g, "<svg/>").replace(/src="data:[^"]+"/g, 'src="D"'))); await p.context().close(); });

  // ================= New: Recipe builder, an option on the Plate =================
  // the switch under the plate's name; on, the same plate is written as a recipe: Makes N portions on one line, The whole
  // recipe, the meal's day and helpers off, the Steps card always, and the end Save to My recipes (R4: Update my recipe or
  // Save as a new one for a recipe of mine). The bar keeps Draft or Saved (R9).
  const SWITCH = (on) => `<div class="rb-switch" style="display:flex;align-items:center;gap:12px;margin:10px 0 4px;padding:10px 12px;border:1px solid var(--line,#d9dfea);border-radius:14px;background:var(--surface,#fff);${OUT}">
    <span style="flex:1;display:flex;flex-direction:column;gap:2px"><b>Recipe builder</b><small class="muted">${on ? "On: portions and steps, kept in My recipes." : "Write this plate as a recipe: portions and steps."}</small></span>
    <span role="switch" aria-checked="${on}" style="width:52px;height:30px;border-radius:15px;background:${on ? "#2a72d9" : "#c9d2e3"};position:relative;flex:none"><span style="position:absolute;top:3px;${on ? "right" : "left"}:3px;width:24px;height:24px;border-radius:50%;background:#fff"></span></span></div>`;
  // the screen's title says what the plate is for, and a tap on it opens the choice (Coach Milan 11:31: Draw it)
  const TITLE = (p, text) => p.evaluate(([text, OUT]) => { const h1 = [...document.querySelectorAll("header *")].find((e) => e.children.length === 0 && /^(Plate|Recipe builder)$/.test(e.textContent.trim()));
    if (h1) { h1.innerHTML = `${text} <span style="font-size:.8em;color:#2a72d9">▾</span>`; h1.style.cssText += ";white-space:nowrap;border-radius:10px;padding:0 4px;" + OUT; } }, [text, OUT]);
  // Coach Milan 11:50: no drop-down at the title; Maintain · PD moves out of the title line. The title line holds three tabs: Meal, Just looking, Recipe
  const TABS = (p, on, words = ["Meal", "Just looking", "Recipe"]) => p.evaluate(([on, words, OUT]) => { const h = document.querySelector("header.topbar"); h.querySelector(".ref")?.remove();
    h.querySelector(".menu-button").style.marginLeft = "auto"; h.style.flexWrap = "wrap"; h.style.rowGap = "8px";
    const tabs = document.createElement("div"); tabs.className = "plate-for"; tabs.setAttribute("role", "tablist");
    tabs.style.cssText = "display:flex;flex:1 0 100%;background:#e3eaf6;border-radius:999px;padding:3px;gap:2px;margin-bottom:2px;" + OUT;
    tabs.innerHTML = words.map((w, k) => `<span role="tab" aria-selected="${k === on}" style="flex:1;text-align:center;padding:8px 6px;border-radius:999px;font-size:14.5px;font-weight:800;white-space:nowrap;${k === on ? "background:#2a72d9;color:#fff" : "color:#3d4a63"}">${w}</span>`).join("");
    h.appendChild(tabs); const r = tabs.getBoundingClientRect(); return { fits: r.right <= innerWidth && [...tabs.children].every((c) => c.scrollWidth <= c.clientWidth + 1), w: Math.round(r.width) }; }, [on, words, OUT]);
  const PLAN = (p) => p.evaluate((OUT) => { const a = [...document.querySelectorAll("main *")].find((e) => e.children.length === 0 && /above your|under your|on your plan|your plan/.test(e.textContent)); if (!a) return "none";
    a.insertAdjacentHTML("afterend", `<div style="margin-top:4px;font-size:13px;font-weight:700;opacity:.9;${OUT};outline-color:#fff">Plan: Maintain · PD 4.8 today</div>`); return "ok"; }, OUT);
  const UNSET = (p) => p.evaluate((OUT) => { const ml = document.querySelector(".plan-line.meal-line"); const u = ml && ml.querySelector(".meal-line-unset, .meal-line-text b"); if (u) { u.textContent = "Choose a meal and a day"; u.style.cssText += ";color:#2a72d9;" ; ml.style.cssText += ";" + OUT; } }, OUT);
  const RECIPE = (p, o) => p.evaluate(([o, OUT, SW]) => {
    const q = (sel) => document.querySelector(sel), all = (sel) => [...document.querySelectorAll(sel)];
    const byText = (re, sel = "main *") => all(sel).filter((e) => re.test((e.innerText || "").trim()) && e.children.length < 6);
    const head = q(".step-head"); const name = q(".step-head .title-input");
    if (o.empty) { const c = name.cloneNode(true); c.setAttribute("value", ""); c.value = ""; c.placeholder = "Name your recipe"; name.replaceWith(c); }
    const lead = q(".step-head p"); if (o.line) { lead.textContent = o.line; lead.style.cssText += ";" + OUT; }
    if (!o.on) return;
    const h1 = [...document.querySelectorAll("header *")].find((e) => e.children.length === 0 && e.textContent.trim() === "Plate"); if (h1) { h1.textContent = "Recipe builder"; h1.style.cssText += ";white-space:nowrap;border-radius:10px;padding:0 4px;" + OUT; }
    const ml = q(".plan-line.meal-line"); if (ml) { ml.querySelector(".meal-line-title")?.remove(); ml.querySelector(".plan-line-pen")?.remove(); const v = ml.querySelector(".meal-line-unset, .meal-line-text b");
      v.outerHTML = `<span style="display:flex;align-items:center;gap:8px;flex-wrap:nowrap;margin:2px 0"><b>Makes</b><input value="${o.empty ? "" : o.n}" placeholder="4" style="width:64px;min-height:44px;text-align:center;border:1px solid var(--line,#d9dfea);border-radius:12px;font:inherit;font-weight:700"><b>portions</b></span>`; ml.style.cssText += ";" + OUT; }
    const top = q(".plate-card .card-top span"); if (top) top.textContent = "The whole recipe";
    const rt = q(".readout-top span"); if (rt) rt.textContent = o.empty ? "" : "One portion of " + o.n;
    const short = q(".pd-short"); if (short) short.textContent = o.empty ? "" : o.portion;
    if (o.empty) { all(".rd-rows b").forEach((b) => (b.textContent = "0")); const pd = q(".pd-tap"); if (pd) pd.textContent = "–"; }
    byText(/^Fit to my target$/, "main button").forEach((e) => e.remove());
    byText(/is over a portion of/, "main small, main p").forEach((e) => e.remove());
    all("main section, main .card").filter((c) => !c.classList.contains("plate-card") && /is an ingredient, not a food|Your plate is .* under/.test(c.innerText) && c.innerText.length < 400).forEach((c) => c.remove());
    byText(/^Fit calculates the amounts/, "main small, main p").forEach((e) => e.remove());
    all(".plate-end").forEach((e) => e.remove()); byText(/^Save it to My recipes$/, "main button").forEach((e) => e.remove());
    if (o.empty) { all("main div, main section").filter((c) => !c.classList.contains("plate-card") && /A food here is cooked/.test(c.innerText) && c.innerText.length < 900).sort((a, b) => b.innerText.length - a.innerText.length).slice(0, 1).forEach((c) => c.remove());
      all("main .row-food, main [class*=row]").filter((e) => /weigh it|Chef Mealan can change this amount/.test(e.innerText) && e.getBoundingClientRect().height < 160).forEach((e) => e.remove());
      byText(/^Group into parts$/, "main button").forEach((e) => e.remove()); byText(/^Empty plate$/, "main button").forEach((e) => e.remove()); byText(/^Swipe a food left/, "main small").forEach((e) => e.remove());
      const more = byText(/^\+ Add more to your plate$/, "main button")[0]; if (more) more.textContent = "+ Add a food"; }
    const steps = all("main section.card").find((c) => /^Steps/.test(c.innerText.trim())) || q(".plate-steps");
    if (steps) steps.style.cssText += ";" + OUT;
    if (steps && o.steps) { const list = steps.querySelector("small, p"); list.insertAdjacentHTML("afterend", `<ol style="margin:8px 0 10px 22px;padding:0;list-style:decimal">${o.steps.map((x) => `<li style="margin:4px 0">${x}</li>`).join("")}</ol>`); list.remove(); }
    const end = document.createElement("div"); end.style.cssText = "display:flex;flex-direction:column;gap:8px;margin:16px 0 8px;" + OUT;
    end.innerHTML = o.ends.map((t, k) => `<button type="button" class="pill pill-wide${k === 0 ? " pill-primary" : ""}"${k === 0 && o.empty ? " disabled" : ""}>${t}</button>`).join("");
    (steps || q(".plate-card")).insertAdjacentElement("afterend", end);
  }, [o, OUT, ""]);
  // Coach Milan 15:01 to 15:05: no tabs. The plate grows by what is added: foods; a meal once a meal and a day are chosen; a recipe once it has steps, with Makes [ ] portions in the Steps card
  const STEPS = (p, o) => p.evaluate(([o, OUT]) => {
    const q = (sel) => document.querySelector(sel), all = (sel) => [...document.querySelectorAll(sel)];
    const byText = (re, sel = "main *") => all(sel).filter((e) => re.test((e.innerText || "").trim()) && e.children.length < 6);
    const name = q(".step-head .title-input");
    if (o.empty) { const c = name.cloneNode(true); c.setAttribute("value", ""); c.value = ""; c.placeholder = "Name your recipe"; name.replaceWith(c); }
    const lead = q(".step-head p"); if (o.line) { lead.textContent = o.line; lead.style.cssText += ";" + OUT; }
    // Coach Milan 4 Dec 09:13: no more lines in the PD card. With Makes 4, the card's label and its three numbers are one portion's; nothing is added
    if (o.n) { const rt = q(".readout-top span"); if (rt) { rt.textContent = "One portion of " + o.n; rt.style.cssText += ";border-radius:8px;padding:0 4px;" + OUT + ";outline-color:#fff"; }
      const bs = all(".rd-rows b"); o.per.forEach((v, k) => { if (bs[k]) bs[k].textContent = v; }); }
    if (o.empty) { all(".rd-rows b").forEach((b) => (b.textContent = "0")); const pd = q(".pd-tap"); if (pd) pd.textContent = "–"; const sh = q(".pd-short"); if (sh) sh.textContent = "";
      all("main div, main section").filter((c) => !c.classList.contains("plate-card") && /A food here is cooked/.test(c.innerText) && c.innerText.length < 900).sort((a, b) => b.innerText.length - a.innerText.length).slice(0, 1).forEach((c) => c.remove());
      all("main .row-food, main [class*=row]").filter((e) => /weigh it|Chef Mealan can change this amount/.test(e.innerText) && e.getBoundingClientRect().height < 160).forEach((e) => e.remove());
      byText(/^Group into parts$/, "main button").forEach((e) => e.remove()); byText(/^Empty plate$/, "main button").forEach((e) => e.remove()); byText(/^Swipe a food left/, "main small").forEach((e) => e.remove());
      byText(/^Fit to my target$/, "main button").forEach((e) => e.remove()); }
    byText(/is over a portion of/, "main small, main p").forEach((e) => e.remove());
    all(".gate-card").filter((c) => /is an ingredient, not a food/.test(c.innerText)).forEach((c) => c.remove());
    const steps = q(".plate-steps"); const box = `border:1px solid var(--line,#d9dfea);border-radius:12px;font:inherit`;
    steps.innerHTML = `<b>Steps</b><div style="display:flex;align-items:center;gap:8px;flex-wrap:nowrap;margin:8px 0 6px"><span style="font-weight:700">Makes</span><input value="${o.n || ""}" placeholder="4" style="width:64px;min-height:44px;text-align:center;${box};font-weight:700"><span style="font-weight:700">portions</span></div>${o.each ? `<small class="muted" style="display:block;margin:0 0 6px">Each portion: ${o.each}</small>` : ""}`
      + (o.steps ? `<ol style="margin:6px 0 6px 22px;padding:0;list-style:decimal">${o.steps.map((x) => `<li style="margin:6px 0">${x}</li>`).join("")}</ol>` : `<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><span style="font-weight:800">1.</span><input placeholder="Write the first step" style="flex:1;min-height:44px;padding:0 12px;${box}"></div>`)
      + `<div class="button-row"><button class="pill pill-small">+ Add a step</button>${o.steps ? "" : '<button class="pill pill-small pill-action">Draft the steps</button>'}</div>`;
    steps.style.cssText += ";" + OUT;
    all(".plate-end").forEach((e) => e.remove()); byText(/^Save it to My recipes$/, "main button").forEach((e) => e.remove());
    const end = document.createElement("div"); end.className = "plate-end"; end.style.cssText = "display:flex;flex-direction:column;gap:8px;margin:16px 0 8px;" + OUT;
    end.innerHTML = o.ends.map((t, k) => `<button type="button" class="pill pill-wide${k === 0 ? " pill-primary" : ""}"${k === 0 && o.empty ? " disabled" : ""}>${t}</button>`).join("");
    steps.insertAdjacentElement("afterend", end);
  }, [o, OUT]);
  const LOOK = (p) => p.evaluate(() => { const ml = document.querySelector(".plan-line.meal-line"); ml.insertAdjacentHTML("beforeend", `<small class="muted" style="display:block;flex-basis:100%;margin-top:2px">Nothing counts until you choose.</small>`); ml.style.flexWrap = "wrap"; });
  // the page is cut: the parts card, Chef Mealan's cards and the small lines go, to keep the board in its size
  const CUT = (p) => p.evaluate(() => { const all = (sel) => [...document.querySelectorAll(sel)];
    all("main div, main section").filter((c) => !c.classList.contains("plate-card") && /A food here is cooked/.test(c.innerText) && c.innerText.length < 900).sort((a, b) => b.innerText.length - a.innerText.length).slice(0, 1).forEach((c) => c.remove());
    all(".gate-card").forEach((c) => c.remove()); all("main small, main p").filter((e) => /^(Fit calculates the amounts|Swipe a food left)/.test(e.innerText.trim())).forEach((e) => e.remove()); });
  const NOREF = (p) => p.evaluate(() => { document.querySelector("header.topbar .ref")?.remove(); const m = document.querySelector("header.topbar .menu-button"); if (m) m.style.marginLeft = "auto"; });
  // the Plate as it is, with the switch off
  await run("64-12", async () => { for (const [w, words] of [[390, null], [360, null], [360, ["Mahlzeit", "Nur schauen", "Rezept"]], [360, ["Obrok", "Samo gledam", "Recept"]]]) { const p = await open("/plate", "bowl"); await p.setViewportSize({ width: w, height: 900 }); await sleep(300);
    console.log("fit", w, words ? words[0] : "en", JSON.stringify(await TABS(p, 0, words || undefined)), await p.evaluate(() => { const h = document.querySelector("header.topbar"); return [h.scrollWidth, h.clientWidth, innerWidth, JSON.stringify(h.getBoundingClientRect())]; }));
    await p.screenshot({ path: `${R}/fit-${w}-${words ? words[0] : "en"}.png`, clip: { x: 0, y: 0, width: w, height: 80 } }); await p.context().close(); } });
  await run("64-2", async () => { const p = await open("/plate", "bowl"); await NOREF(p); await UNSET(p); await LOOK(p); await CUT(p); await shot(p, "64-2b"); await p.context().close(); });
  await run("64-13", async () => { const p = await open("/plate", "bowl"); await p.locator(".plan-line-pen").click(); await sleep(600); await p.getByText("Dinner", { exact: true }).first().click(); await sleep(900);
    const done = p.getByRole("button", { name: /^(Done|Close|OK)$/ }); if (await done.count()) await done.first().click().catch(() => {}); await sleep(600);
    await NOREF(p); await p.evaluate((OUT) => { const ml = document.querySelector(".plan-line.meal-line"); if (ml) ml.style.cssText += ";" + OUT; }, OUT); console.log(await p.evaluate(() => document.querySelector(".plan-line.meal-line")?.innerText));
    await CUT(p); await shot(p, "64-13a"); await p.context().close(); });
  await run("64-3", async () => { const p = await open("/plate", "bowl"); await NOREF(p); await UNSET(p); await LOOK(p);
    await STEPS(p, { n: 4, per: ["513", "268", "40"], steps: ["Brown the onion in the oil.", "Add the chicken in pieces, 6 minutes.", "Add the rice and twice its water, 15 minutes covered."], ends: ["Save to My recipes", "Prepare it ›"] });
    await CUT(p); await shot(p, "64-3a"); await p.context().close(); });
  await run("64-14", async () => { const p = await open("/plate", "bowl"); await NOREF(p); await UNSET(p); await LOOK(p);
    await STEPS(p, { line: "From my meal Chicken rice bowl, eaten 3 times. Write its steps and how many portions it makes.", ends: ["Save to My recipes"] }); await CUT(p); await shot(p, "64-14a"); await p.context().close(); });
  await run("64-4", async () => { const p = await open("/plate", "bowl"); await NOREF(p); await UNSET(p); await LOOK(p);
    await STEPS(p, { n: 4, per: ["513", "268", "40"], line: "From My recipes: Chicken and rice. Change what you like; Save asks to update it or to keep a new one.", steps: ["Brown the onion in the oil.", "Add the chicken in pieces, 6 minutes.", "Add the rice and twice its water, 15 minutes covered."], ends: ["Update my recipe", "Save as a new one"] });
    await CUT(p); await shot(p, "64-4a"); await p.context().close(); });
  await run("64-5", async () => { const p = await open("/plate", "bowl"); await NOREF(p); await UNSET(p); await LOOK(p);
    await STEPS(p, { empty: true, line: "New recipe. Give it a name, add its foods, then write the steps and how many portions it makes.", ends: ["Save to My recipes"] }); await shot(p, "64-5a"); await p.context().close(); });
  await run("64-11", async () => { const p = await open("/plate", "bowl"); await NOREF(p); await UNSET(p); await p.locator(".plan-line-pen").click(); await sleep(800);
    await p.evaluate((OUT) => { const none = [...document.querySelectorAll("main button, main li, main div")].filter((e) => /^✓?\s*No meal selected$/.test(e.innerText.trim()) && e.getBoundingClientRect().height < 80).pop();
      const box = none.parentElement; const nx = none.nextElementSibling; if (nx && /Nothing counts/.test(nx.innerText)) nx.remove(); none.remove();
      [...document.querySelectorAll("main *")].filter((e) => e.children.length === 0 && /^Nothing counts\. You are just looking\.$/.test(e.textContent.trim())).forEach((e) => e.remove());
      const t = [...document.querySelectorAll("main *")].find((e) => e.children.length === 0 && e.textContent.trim() === "No meal selected"); if (t) t.textContent = "Choose a meal and a day";
      box.style.cssText += ";" + OUT; }, OUT);
    await shot(p, "64-11a", false); await p.context().close(); });
  await run("64-9", async () => { const p = await open("/my-recipes", "bowl"); await p.evaluate((OUT) => { const name = document.querySelector(".tile-name"); let t = name; while (t && !/tile/.test(t.className || "") || (t && t.getBoundingClientRect().height < 150)) t = t.parentElement;
      const c = t.cloneNode(true); c.querySelector(".tile-name").textContent = "Chicken and rice"; const info = c.querySelector(".card-top + small, .card-top ~ small"); if (info) info.textContent = "Draft · on the Plate · 4 foods, no steps yet";
      const marks = c.querySelector(".tile-marks"); if (marks) marks.innerHTML = '<span class="tile-mark" style="background:var(--close-soft,#fff3d6);color:var(--close-text,#7a5600);border-radius:999px;padding:2px 10px;font-weight:700">Draft</span><span style="margin-left:auto;font-weight:700;color:var(--action,#2a72d9)">Go on ›</span>';
      c.style.cssText += ";" + OUT; t.insertAdjacentElement("beforebegin", c); }, OUT); await shot(p, "64-9a", false); await p.context().close(); });
  const ICONS = { n: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14"/><path d="M5 12h14"/></svg>',
    s: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/></svg>',
    l: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>' };
  const THREE = [["n", "New recipe"], ["s", "Screenshot"], ["l", "Link"]];
  // ===== 4 Dec 09:31 redraw: the tapped place in orange on every first screen, only the effect of the tap in blue on the next; a photo square left of the name; no Maintain · PD in any title line =====
  const tapOn = (p, find) => p.evaluate(([find, TAPS]) => { const els = [...document.querySelectorAll("main button, main a, main [role=button], main li, main div, main span")];
    const e = els.filter((x) => (x.innerText || "").trim() === find || x.matches(find.startsWith(".") ? find : "nope")).sort((a, b) => a.innerText.length - b.innerText.length)[0];
    let t = e; if (!t) { const leaf = [...document.querySelectorAll("main *")].find((x) => x.children.length === 0 && x.textContent.trim() === find); t = leaf && (leaf.closest("button, li, [role=button], a") || leaf.parentElement); }
    if (!t) return "none:" + find; t.style.cssText += ";" + TAPS; return "ok"; }, [find, TAPS]);
  const TAPS = "outline:4px solid #f0a81c;outline-offset:2px;border-radius:12px";
  // D15 (DT365, Coach Milan 4 December 11:00): on the Plate, no photo: one row 48 high, dashed, corners 14; a photo: full width, 4:3, filled, corners 20. The app's line icons.
  const PHOTO = (p, src, mark) => p.evaluate(([src, mark, OUT, CAM]) => { const head = document.querySelector(".step-head"); const ph = document.createElement(src ? "img" : "button"); ph.className = "plate-photo";
    if (src) { ph.src = src; ph.alt = ""; ph.style.cssText = "display:block;width:100%;aspect-ratio:4/3;height:auto;object-fit:cover;margin:10px 0 4px;border-radius:20px;" + (mark ? OUT : ""); }
    else { ph.type = "button"; ph.style.cssText = "display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:48px;min-height:48px;margin:10px 0 4px;padding:0 14px;border-radius:14px;border:2px dashed #9fb6dd;background:#e8effc;color:#2a72d9;font:inherit;font-weight:800;box-sizing:border-box;" + (mark ? OUT : ""); ph.innerHTML = CAM + "Add a photo"; }
    head.appendChild(ph); }, [src, mark, OUT, `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`]);
  // D15: every card's picture 150 high, a photo or none
  const CARDS = (p) => p.evaluate(() => { document.querySelectorAll(".recipe-tile-blank, .dish-tile img").forEach((e) => { e.style.height = "150px"; }); });
  // D15: a recipe's page with no photo keeps its 4:3 box and loses the Add tile; a dish's page shows its photo 4:3, filled, corners 20
  // D15 by state (Coach Milan 11:45): no photo, one row 48 high, the same on every screen; a photo, 4:3
  const D15PAGE = (p) => p.evaluate(([ROW, CAM]) => { const h = document.querySelector(".rq-hero-empty"); if (h) { const b = document.createElement("button"); b.type = "button"; b.className = "rq-hero"; b.style.cssText = ROW; b.innerHTML = CAM + "Add a photo"; h.replaceWith(b); document.querySelector(".rq-thumbs")?.remove(); [...document.querySelectorAll("main small, main p")].filter((e) => /^A photo makes the recipe easy to find/.test(e.innerText.trim())).forEach((e) => e.remove()); }
    const im = document.querySelector("img.pm-photo"); if (im) im.style.cssText += ";width:100%;aspect-ratio:4/3;height:auto;max-height:none;object-fit:cover;border-radius:20px"; }, ["display:flex;align-items:center;justify-content:center;gap:10px;width:100%;height:48px;min-height:48px;margin:10px 0 4px;padding:0 14px;border-radius:14px;border:2px dashed #9fb6dd;background:#e8effc;color:#2a72d9;font:inherit;font-weight:800;box-sizing:border-box", `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`]);
  // the PD card's sentence takes the card's whole width, on one line (Coach Milan 4 December 09:56: yes, in this package)
  const PDL = (p, mark) => p.evaluate(([mark, OUT]) => { const s = document.querySelector(".pd-short"), c = document.querySelector(".pd-cols"); if (!s || !c) return; c.insertAdjacentElement("afterend", s); s.style.cssText += ";display:block;margin:6px 0 2px;white-space:nowrap" + (mark ? ";border-radius:8px;" + OUT + ";outline-color:#fff" : ""); }, [mark, OUT]);
  // My recipes, the top as DT363 draws it: one row with the search (sort and filters inside) and + Add; no count, no Add a recipe card, no line
  const TOPR = (p, mark) => p.evaluate(([mark, OUT]) => { const rb = document.querySelector("section.rb");
    rb.innerHTML = `<div style="display:flex;gap:8px;align-items:center"><div class="clear-field" style="flex:1;min-width:0;position:relative"><input class="search rb-search" placeholder="Search my recipes" style="padding-right:46px;width:100%"><button type="button" class="icon" aria-label="Sort and filters" style="position:absolute;right:2px;top:50%;transform:translateY(-50%);width:42px;height:42px;display:grid;place-items:center;color:#2a72d9"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg></button></div><button type="button" class="pill pill-small pill-primary rb-add" style="min-height:44px;white-space:nowrap;padding:0 16px">+ Add</button></div>`;
    if (mark) rb.style.cssText += ";" + OUT; document.querySelector(".recipe-add")?.remove(); document.querySelector(".rc-list-line")?.remove(); }, [mark, OUT]);
  // DT363 redrawn (Coach Milan 12:02 to 12:06): one list, everything by default; Source joins Filters; the search full width without its card; under it one row + Add a recipe, the same look as Add a photo; the title line as it is
  const mealTile = async () => { const q = await open("/my-recipes?list=meals"); const h = await q.evaluate(() => { const t = [...document.querySelectorAll(".dish-tile")].find((x) => /Skyr oats/.test(x.innerText)); return t ? t.outerHTML : ""; }); await q.context().close(); return h; };
  const TOP2 = (p, o = {}) => p.evaluate(([o, OUT, PLUS]) => { const q = (s) => document.querySelector(s);
    q(".rc-lists")?.remove(); q(".recipe-add")?.remove(); q(".rc-list-line")?.remove();
    const rb = q("section.rb"); const panel = o.filters ? rb.querySelector(".rb-panel") : null;
    rb.style.cssText += ";background:transparent;border:0;box-shadow:none;padding:0;margin:4px 0 12px";
    rb.innerHTML = `<div class="rb-row" style="position:relative;border-radius:14px${o.mark ? ";" + OUT : ""}"><input class="search rb-search" placeholder="Search recipes and meals" style="width:100%;padding-right:50px;box-sizing:border-box"><button type="button" class="icon rb-filter-icon" aria-label="Sort and filters" style="position:absolute;right:3px;top:50%;transform:translateY(-50%);width:44px;height:44px;min-height:44px;display:grid;place-items:center;color:#2a72d9;border-radius:12px"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg></button></div>`
      + `<button type="button" class="rb-add" style="display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:48px;min-height:48px;margin-top:10px;border-radius:14px;border:2px dashed #9fb6dd;background:#e8effc;color:#2a72d9;font:inherit;font-weight:800;box-sizing:border-box${o.mark ? ";" + OUT : ""}">${PLUS}Add a recipe</button>`;
    if (panel) { const sec = (title, lines) => `<small class="rb-sheet-title">${title}</small>` + lines.map(([t, n, on]) => `<button type="button" class="rb-line ${on ? "on" : ""}"><span>${t}</span><small>${n}</small></button>`).join("");
      panel.insertAdjacentHTML("afterbegin", `<div style="border-radius:12px;${OUT}">` + sec("Source", [["All", "5", true], ["My recipes", "2"], ["Others", "0"], ["My meals", "3"]]) + `</div>` + `<div style="border-radius:12px;margin-top:6px;${OUT}">` + sec("Sort", [["Newest", "", true], ["Most made", ""]]) + `</div>`);
      const show = [...panel.querySelectorAll("button")].find((b) => /^Show \d+ recipes$/.test(b.innerText.trim())); if (show) show.textContent = "Show 5";
      rb.querySelector(".rb-row").insertAdjacentElement("afterend", panel); rb.querySelector(".rb-add").remove(); }
    if (o.meal) { const g = q(".rc-group"); const tiles = g.querySelectorAll(".recipe-tile"); tiles[0].insertAdjacentHTML("afterend", o.meal); }
    document.querySelectorAll(".rc-group > small, .rc-group > h3, .rc-group-title").forEach((e) => e.remove()); }, [o, OUT, `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`]);
  const ADDMENU = (p) => p.evaluate(([three, icons]) => { const ab = document.querySelector(".rb-add").getBoundingClientRect();
    const back = document.createElement("div"); back.className = "plate-cam-back";
    back.innerHTML = `<div class="plate-cam-menu" role="dialog" style="outline:3px solid #2a72d9;outline-offset:3px"><div class="plate-cam-top"><b>Add a recipe</b><button type="button" class="icon plate-cam-x" aria-label="Close"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div><div class="plate-cam-modes" style="grid-template-columns:repeat(3,minmax(0,1fr))">${three.map(([k, t]) => `<button type="button" class="pill pill-small plate-cam-mode">${icons[k]}<span>${t}</span></button>`).join("")}</div></div>`;
    document.body.appendChild(back); const m = back.querySelector(".plate-cam-menu"); const w = m.getBoundingClientRect().width; const left = Math.max(8, Math.min(innerWidth - w - 8, ab.left + ab.width / 2 - w / 2));
    m.style.cssText += `;position:fixed;left:${left}px;right:auto;transform:none;top:${ab.bottom + 14}px;bottom:auto`;
    const st = document.createElement("style"); st.textContent = ".plate-cam-menu::after,.plate-cam-menu::before{display:none!important}"; document.head.appendChild(st);
    const ar = document.createElement("span"); ar.style.cssText = `position:absolute;top:-10px;left:${ab.left + ab.width / 2 - left - 9}px;width:16px;height:16px;background:#fff;transform:rotate(45deg);border-left:3px solid #2a72d9;border-top:3px solid #2a72d9`; m.appendChild(ar); }, [THREE, ICONS]);
  const DRAFTCARD = (p) => p.evaluate((TAPS) => { const g = document.querySelector(".rc-group"); const t = [...g.querySelectorAll(".recipe-tile")].find((x) => /Lazy Burek/.test(x.innerText)) || g.querySelector(".recipe-tile"); const c = t.cloneNode(true);
    c.querySelector(".tile-name").textContent = "Chicken and rice"; c.querySelector(".recipe-tile-body > small").textContent = "4 foods, 3 steps · Finish it on the Plate"; c.querySelector(".tile-marks")?.remove();
    const img = c.querySelector(".recipe-tile-blank"); img.style.position = "relative"; img.insertAdjacentHTML("beforeend", '<span style="position:absolute;top:10px;right:10px;background:#fff3d6;color:#7a5600;font-weight:800;font-size:14px;border-radius:999px;padding:4px 12px;box-shadow:0 1px 3px rgba(0,0,0,.12)">Draft</span>');
    c.style.cssText += ";" + TAPS; g.insertBefore(c, g.firstChild); }, TAPS);
  const SAY = (p, line, mark) => p.evaluate(([line, mark, OUT]) => { let l = document.querySelector(".step-head p"); if (!l) { l = document.createElement("p"); l.className = "muted small"; document.querySelector(".step-head").appendChild(l); } l.textContent = line; if (mark) l.style.cssText += ";border-radius:10px;" + OUT; }, [line, mark, OUT]);
  const UNSET2 = (p) => p.evaluate(() => { const ml = document.querySelector(".plan-line.meal-line"); const u = ml && ml.querySelector(".meal-line-unset"); if (u) { u.textContent = "Choose a meal and a day"; u.style.color = "#2a72d9"; } });
  const STEPS2 = (p, o) => p.evaluate(([o, OUT]) => { const q = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)];
    all("main small, main p").filter((e) => /is over a portion of/.test(e.innerText)).forEach((e) => e.remove()); all(".gate-card").filter((c) => /is an ingredient, not a food/.test(c.innerText)).forEach((c) => c.remove());
    let steps = q(".plate-steps"); if (!steps) { steps = document.createElement("section"); steps.className = "card mk-card plate-steps"; (o.after ? q(o.after) : q(".plate-card")).insertAdjacentElement("afterend", steps); }
    const box = "border:1px solid var(--line,#d9dfea);border-radius:12px;font:inherit";
    steps.innerHTML = `<b>Steps</b><div style="display:flex;align-items:center;gap:8px;flex-wrap:nowrap;margin:8px 0 6px"><span style="font-weight:700">Makes</span><input value="${o.n || ""}" placeholder="4" style="width:64px;min-height:44px;text-align:center;${box};font-weight:700"><span style="font-weight:700">portions</span></div>${o.each ? `<small class="muted" style="display:block;margin:0 0 6px">Each portion: ${o.each}</small>` : ""}`
      + (o.steps ? `<ol style="margin:6px 0 6px 22px;padding:0;list-style:decimal">${o.steps.map((x) => `<li style="margin:6px 0">${x}</li>`).join("")}</ol>` : `<div style="display:flex;gap:8px;align-items:center;margin:6px 0"><span style="font-weight:800">1.</span><input placeholder="Write the first step" style="flex:1;min-width:0;min-height:44px;padding:0 12px;${box}"></div>`)
      + `<div class="button-row"><button class="pill pill-small">+ Add a step</button>${o.steps ? "" : '<button class="pill pill-small pill-action">Draft the steps</button>'}</div>`;
    if (o.mark) steps.style.cssText += ";" + OUT;
    all(".plate-end").forEach((e) => e.remove()); all("main button").filter((b) => b.innerText.trim() === "Save it to My recipes").forEach((e) => e.remove());
    const end = document.createElement("div"); end.className = "plate-end"; end.style.cssText = "display:flex;flex-direction:column;gap:8px;margin:16px 0 8px;" + (o.mark ? OUT : "");
    end.innerHTML = o.ends.map((t, k) => `<button type="button" class="pill pill-wide${k === 0 ? " pill-primary" : ""}"${k === 0 && o.off ? " disabled" : ""}>${t}</button>`).join("") + (o.off ? `<small class="muted center">${o.off}</small>` : "");
    steps.insertAdjacentElement("afterend", end); }, [o, OUT]);
  const outline = (p, sel) => p.evaluate(([sel, OUT]) => { const e = document.querySelector(sel); if (e) e.style.cssText += ";" + OUT; return !!e; }, [sel, OUT]);
  const openDish0 = async () => { const p = await open("/my-recipes?list=meals"); await p.locator(".dish-tile").filter({ hasText: "Skyr oats" }).first().click(); await sleep(900); return p; };
  const recipeInfo = async () => { const p = await open("/my-recipes"); await p.locator(".tile-name").filter({ hasText: "Lazy Burek" }).first().click(); await sleep(1000);
    const r = await p.evaluate(() => ({ steps: [...document.querySelectorAll("main ol li")].map((l) => l.innerText.replace(/^\d+\s*/, "").trim()) })); await p.context().close(); return r; };
  const dishInfo = async () => { const p = await open("/my-recipes?list=meals"); await p.locator(".dish-tile").filter({ hasText: "Skyr oats" }).first().click(); await sleep(900);
    const r = await p.evaluate(() => ({ src: document.querySelector("main img.pm-photo")?.src || document.querySelector("main img")?.src, title: [...document.querySelectorAll("main *")].find((e) => e.children.length === 0 && /^Skyr oats/.test(e.textContent.trim()))?.textContent.trim() })); await p.context().close(); return r; };
  const STEPS_BOWL = ["Brown the onion in the oil.", "Add the chicken in pieces, 6 minutes.", "Add the rice and twice its water, 15 minutes covered."];
  await run("n2", async () => { let p = await open("/plate", "bowl"); await NOREF(p); await UNSET2(p); await LOOK(p); await PHOTO(p, null, true); await PDL(p, true); await outline(p, ".plan-line.meal-line"); await tapOn(p, ".plan-line-pen"); await CUT(p); await shot(p, "n2a"); await p.context().close();
    p = await open("/plate", "bowl"); await NOREF(p); await PHOTO(p, null, false); await PDL(p, false); await UNSET2(p); await p.locator(".plan-line-pen").click(); await sleep(800);
    await p.evaluate((OUT) => { const none = [...document.querySelectorAll("main button, main li, main div")].filter((e) => /^✓?\s*No meal selected$/.test(e.innerText.trim()) && e.getBoundingClientRect().height < 80).pop();
      const box = none.parentElement; const nx = none.nextElementSibling; if (nx && /Nothing counts/.test(nx.innerText)) nx.remove(); none.remove();
      [...document.querySelectorAll("main *")].filter((e) => e.children.length === 0 && /^Nothing counts\. You are just looking\.$/.test(e.textContent.trim())).forEach((e) => e.remove());
      const t = [...document.querySelectorAll("main *")].find((e) => e.children.length === 0 && e.textContent.trim() === "No meal selected"); if (t) t.textContent = "Choose a meal and a day"; box.style.cssText += ";" + OUT; }, OUT);
    console.log("tap", await tapOn(p, "Dinner")); await shot(p, "n2b", false); await p.context().close();
    p = await open("/plate", "bowl"); await p.locator(".plan-line-pen").click(); await sleep(600); await p.getByText("Dinner", { exact: true }).first().click(); await sleep(900);
    await NOREF(p); await PHOTO(p, null, false); await PDL(p, false); await outline(p, ".plan-line.meal-line"); await CUT(p); await shot(p, "n2c"); await p.context().close(); });
  await run("n3", async () => { let p = await open("/plate", "bowl"); await NOREF(p); await UNSET2(p); await LOOK(p); await PHOTO(p, null, false); await PDL(p, false); console.log("tap", await tapOn(p, "Write my own")); await CUT(p); await shot(p, "n3a"); await p.context().close();
    p = await open("/plate", "bowl"); await NOREF(p); await UNSET2(p); await LOOK(p); await PHOTO(p, null, false); await PDL(p, false);
    await STEPS2(p, { mark: true, n: 4, each: "513 kcal · 40 g protein", steps: STEPS_BOWL, ends: ["Save to My recipes", "Prepare it ›"] }); await CUT(p); await shot(p, "n3b"); await p.context().close(); });
  await run("n4", async () => { const r = await recipeInfo(); { const p = await open("/my-recipes"); await p.locator(".tile-name").filter({ hasText: "Lazy Burek" }).first().click(); await sleep(1000); await NOREF(p); await D15PAGE(p);
      console.log("tap", await tapOn(p, "Edit recipe")); const top = await p.evaluate(() => { const b = [...document.querySelectorAll("main button")].find((x) => x.innerText.trim() === "Edit recipe"); return b.getBoundingClientRect().top + scrollY; });
      await shot(p, "n4a-full"); fs.writeFileSync(`${R}/n4a.cut.json`, JSON.stringify({ top })); await p.context().close(); }
    const p = await open("/plate", "meal:Lazy Burek"); await NOREF(p); await UNSET2(p); await LOOK(p); await PHOTO(p, null, true); await PDL(p, false);
    await SAY(p, "From My recipes: Lazy Burek. Change what you like; Save asks to update it or to keep a new one.", true);
    await STEPS2(p, { mark: true, n: 4, each: "778 kcal · 11 g protein", steps: r.steps, ends: ["Update my recipe", "Save as a new one"] }); await CUT(p); await shot(p, "n4b"); await p.context().close(); });
  await run("n5", async () => { const d = await dishInfo(); { const p = await openDish0(); await NOREF(p); await D15PAGE(p); console.log("tap", await tapOn(p, ".dish-prep-steps")); await shot(p, "n5a"); await p.context().close(); }
    const p = await open("/plate", "meal:Skyr oats"); await NOREF(p); await UNSET2(p); await LOOK(p); await PHOTO(p, d.src, true); await PDL(p, false);
    await SAY(p, "From my meal " + d.title + ", eaten 3 times. Write its steps and how many portions it makes.", true);
    await STEPS2(p, { mark: true, ends: ["Save to My recipes"] }); await CUT(p); await shot(p, "n5b"); await p.context().close(); });
  await run("n6", async () => { const meal = await mealTile(); let p = await open("/my-recipes"); await NOREF(p); await TOP2(p, { meal }); await CARDS(p); console.log("tap", await tapOn(p, ".rb-add")); await shot(p, "n6a", false); await p.context().close();
    p = await open("/my-recipes"); await NOREF(p); await TOP2(p, { meal, mark: true }); await CARDS(p); console.log("tap", await tapOn(p, ".rb-add")); await shot(p, "q2a", false); await p.context().close();
    p = await open("/my-recipes"); await NOREF(p); await TOP2(p, { meal }); await CARDS(p); console.log("tap", await tapOn(p, ".rb-filter-icon")); await shot(p, "q4a", false); await p.context().close();
    p = await open("/my-recipes"); await NOREF(p); await p.locator(".rb-filters-chip").click(); await sleep(600); await TOP2(p, { meal, filters: true }); await CARDS(p); await shot(p, "q4b"); await p.context().close();
    p = await open("/my-recipes"); await NOREF(p); await TOP2(p, { meal }); await CARDS(p); await ADDMENU(p); await p.evaluate((TAPS) => { const b = [...document.querySelectorAll(".plate-cam-mode")].find((x) => /New recipe/.test(x.innerText)); b.style.cssText += ";" + TAPS; }, TAPS); await shot(p, "n6m", false); await p.context().close();
    p = await open("/plate", "none"); await NOREF(p); await PHOTO(p, null, true);
    await p.evaluate((OUT) => { const q = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)];
      const t = q(".title-input"); t.placeholder = "Name your recipe";
      const lead = document.createElement("p"); lead.className = "muted small"; lead.textContent = "New recipe. Name it, add its foods, then how many portions it makes and the steps."; q(".step-head").insertBefore(lead, q(".plate-photo"));
      q(".plan-line.meal-line")?.remove();
      q(".plate-empty-pic")?.remove(); q(".plate-card > .ways-head:not(.ways-head-second)")?.remove(); q(".plate-card > .ways.ways-tiles")?.remove();
      const fh = q(".ways-head-second"); if (fh) fh.textContent = "Foods"; const si = q("input.plate-search"); if (si) si.placeholder = "Search a food to add";
      all(".from-list .macro-group").forEach((e) => e.remove()); all(".from-list .rows > .row").forEach((r, k) => { if (k > 2) r.remove(); });
      const sec = q(".plate-card"); sec.style.cssText += ";" + OUT;
      const st = document.createElement("section"); st.className = "card mk-card plate-steps"; sec.insertAdjacentElement("afterend", st); }, OUT);
    await STEPS2(p, { mark: true, ends: ["Save to My recipes"], off: "Save waits for a name and a food." }); await shot(p, "n6b"); await p.context().close(); });
  await run("n7", async () => { const meal = await mealTile(); let p = await open("/my-recipes"); await NOREF(p); await TOP2(p, { meal }); await CARDS(p); await DRAFTCARD(p); await shot(p, "n7a", false); await p.context().close();
    p = await open("/plate", "bowl"); await NOREF(p); await UNSET2(p); await LOOK(p); await PHOTO(p, null, false); await PDL(p, false); await SAY(p, "Your draft from My recipes. Finish it, then Save to My recipes.", true);
    await STEPS2(p, { mark: false, n: 4, each: "513 kcal · 40 g protein", steps: STEPS_BOWL, ends: ["Save to My recipes", "Prepare it ›"] }); await CUT(p); await shot(p, "n7b"); await p.context().close(); });
  await run("q3", async () => { const p = await open("/today"); await NOREF(p); await p.evaluate(([three, icons, TAPS]) => { const rb = [...document.querySelectorAll("nav.bottom-nav button")].find((x) => /Recipes/.test(x.innerText)).getBoundingClientRect();
      const back = document.createElement("div"); back.className = "plate-cam-back";
      back.innerHTML = `<div class="plate-cam-menu" role="dialog" style="outline:3px solid #2a72d9;outline-offset:3px"><div class="plate-cam-top"><b>Add a recipe</b><button type="button" class="icon plate-cam-x" aria-label="Close"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div><div class="plate-cam-modes" style="grid-template-columns:repeat(3,minmax(0,1fr))">${three.map(([k, t]) => `<button type="button" class="pill pill-small plate-cam-mode"${k === "n" ? ` style="${TAPS}"` : ""}>${icons[k]}<span>${t}</span></button>`).join("")}</div></div>`;
      document.body.appendChild(back); const m = back.querySelector(".plate-cam-menu");
      const want = rb.left + rb.width / 2, w = m.getBoundingClientRect().width; const left = Math.max(8, Math.min(innerWidth - w - 8, want - w / 2)); m.style.cssText += `;position:fixed;left:${left}px;right:auto;transform:none;bottom:${innerHeight - rb.top + 12}px;top:auto`;
      const st = document.createElement("style"); st.textContent = ".plate-cam-menu::after,.plate-cam-menu::before{display:none!important}"; document.head.appendChild(st);
      const ar = document.createElement("span"); ar.style.cssText = `position:absolute;bottom:-10px;left:${want - left - 9}px;width:16px;height:16px;background:#fff;transform:rotate(45deg);border-right:3px solid #2a72d9;border-bottom:3px solid #2a72d9`; m.appendChild(ar); }, [THREE, ICONS, TAPS]);
    await shot(p, "q3a", false); await p.context().close(); });
  // ===== DT365 (Coach Milan 4 December 10:25 to 10:34): one photo rule, D15. Size tags on the pictures; no taps on this board =====
  const TAG = (p, sel, text, k = 0, below = false) => p.evaluate(([sel, text, k, below]) => { const e = document.querySelectorAll(sel)[k]; if (!e) return "none:" + sel; const r = e.getBoundingClientRect();
    const t = document.createElement("div"); t.textContent = text; t.style.cssText = `position:absolute;left:${r.left + scrollX + 8}px;top:${below ? r.bottom + scrollY + 6 : r.top + scrollY + 8}px;z-index:99;background:#123a7a;color:#fff;font:800 12.5px/1.25 Nunito,system-ui,sans-serif;padding:4px 8px;border-radius:8px;max-width:${Math.max(120, r.width - 16)}px;box-shadow:0 1px 4px rgba(0,0,0,.25)`;
    document.body.appendChild(t); return "ok"; }, [sel, text, k, below]);
  const SLIM = `display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:48px;height:48px;margin:10px 0 4px;padding:0 14px;border-radius:14px;border:2px dashed #9fb6dd;background:#e8effc;color:#2a72d9;font:inherit;font-weight:800;box-sizing:border-box`;
  // the app's own icons are Lucide, line icons: camera and utensils (Coach Milan 10:47)
  const CAM = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>`;
  const BIG = "display:block;width:100%;aspect-ratio:4/3;height:auto;object-fit:cover;border-radius:20px;margin:10px 0 4px";
  const openRecipe = async () => { const p = await open("/my-recipes"); await p.locator(".tile-name").filter({ hasText: "Lazy Burek" }).first().click(); await sleep(1000); return p; };
  const openDish = async () => { const p = await open("/my-recipes?list=meals"); await p.locator(".dish-tile").filter({ hasText: "Skyr oats" }).first().click(); await sleep(900); return p; };
  await run("d1", async () => { let p = await openRecipe(); await TAG(p, ".rq-hero", "Empty: 354 × 266, 4:3, dashed, corners 20"); await TAG(p, ".rph-add", "72 × 72, corners 14"); await shot(p, "d1a", false); await p.context().close();
    p = await openDish(); await TAG(p, "img.pm-photo", "Photo: 320 × 320, square, fitted inside, corners 14"); await shot(p, "d1b", false); await p.context().close();
    p = await open("/my-recipes?list=meals"); await TAG(p, ".dish-tile img", "Card photo: 352 × 150"); await TAG(p, ".recipe-tile-blank", "No photo: 352 × 90", 0); await shot(p, "d1c", false); await p.context().close();
    p = await open("/my-recipes"); await TAG(p, ".recipe-tile-blank", "No photo: 352 × 90", 0); await shot(p, "d1d", false); await p.context().close();
    p = await open("/plate", "bowl"); await TAG(p, ".plan-line", "No place for a photo between the name and Meal and day"); await shot(p, "d1e", false); await p.context().close(); });
  await run("d2", async () => { const d = await dishInfo(); fs.writeFileSync(`${R}/d-photo.jpg`, Buffer.from(d.src.split(",")[1], "base64"));
    // Coach Milan 11:45: by state, not by page: no photo, one row 48 high, everywhere
    let p = await openRecipe(); await NOREF(p); await p.evaluate(([SLIM, CAM, OUT]) => { const h = document.querySelector(".rq-hero"); const b = document.createElement("button"); b.type = "button"; b.className = "rq-hero"; b.style.cssText = SLIM + ";" + OUT; b.innerHTML = CAM + "Add a photo"; h.replaceWith(b); document.querySelector(".rq-thumbs")?.remove();
      [...document.querySelectorAll("main small, main p")].filter((e) => /^A photo makes the recipe easy to find/.test(e.innerText.trim())).forEach((e) => e.remove()); }, [SLIM, CAM, OUT]);
    await TAG(p, ".rq-hero", "No photo: one row, 48 high, dashed, corners 14", 0, true); await shot(p, "d2a", false); await p.context().close();
    p = await openRecipe(); await NOREF(p); await p.evaluate(([src, BIG, OUT]) => { const h = document.querySelector(".rq-hero"); const im = document.createElement("img"); im.className = "rq-hero"; im.src = src; im.style.cssText = BIG + ";" + OUT; h.replaceWith(im);
      const th = document.querySelector(".rq-thumbs"); if (th) { const t = document.createElement("img"); t.src = src; t.style.cssText = "width:72px;height:72px;object-fit:cover;border-radius:14px;margin-right:8px"; th.insertBefore(t, th.firstChild); } }, [d.src, BIG, OUT]);
    await TAG(p, ".rq-hero", "Photo: full width, 4:3, filled, corners 20"); await shot(p, "d2b", false); await p.context().close();
    p = await openDish(); await NOREF(p); await p.evaluate(([BIG, OUT]) => { const im = document.querySelector("img.pm-photo"); im.style.cssText += ";" + BIG + ";max-height:none;" + OUT; }, [BIG, OUT]);
    await TAG(p, "img.pm-photo", "Photo: full width, 4:3, filled, corners 20"); await shot(p, "d2c", false); await p.context().close();
    p = await open("/plate", "bowl"); await NOREF(p); await p.evaluate(([SLIM, CAM, OUT]) => { const b = document.createElement("button"); b.type = "button"; b.className = "plate-photo"; b.style.cssText = SLIM + ";" + OUT; b.innerHTML = CAM + "Add a photo"; document.querySelector(".step-head").appendChild(b); }, [SLIM, CAM, OUT]);
    await TAG(p, ".plate-photo", "No photo: one row, 48 high, dashed, corners 14", 0, true); await shot(p, "d2d", false); await p.context().close();
    p = await open("/plate", "meal:Skyr oats"); await NOREF(p); await p.evaluate(([src, BIG, OUT]) => { const im = document.createElement("img"); im.className = "plate-photo"; im.src = src; im.style.cssText = BIG + ";" + OUT; document.querySelector(".step-head").appendChild(im); }, [d.src, BIG, OUT]);
    await TAG(p, ".plate-photo", "Photo: full width, 4:3, filled, corners 20"); await shot(p, "d2e", false); await p.context().close();
    p = await open("/my-recipes?list=meals"); await NOREF(p); await p.evaluate((OUT) => { document.querySelectorAll(".recipe-tile-blank, .dish-tile img").forEach((e) => { e.style.height = "150px"; e.style.cssText += ";" + OUT + ";border-radius:0;outline-offset:-3px"; }); }, OUT);
    await TAG(p, ".dish-tile img", "Card photo: full width, 150 high"); await TAG(p, ".recipe-tile-blank", "No photo: the same 150", 0); await shot(p, "d2f", false); await p.context().close();
    p = await open("/my-recipes"); await NOREF(p); await TOPR(p, false); await p.evaluate((OUT) => { document.querySelectorAll(".recipe-tile-blank").forEach((e) => { e.style.height = "150px"; e.style.cssText += ";" + OUT + ";border-radius:0;outline-offset:-3px"; }); }, OUT);
    await TAG(p, ".recipe-tile-blank", "No photo: 150 high, as a card photo", 0); await shot(p, "d2g", false); await p.context().close(); });
  await run("64-25", async () => { const p = await open("/plate", "bowl"); await PHOTO(p, null, false); console.log("PH", await p.evaluate(() => { const e = document.querySelector(".plate-photo"); const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return [r.height, cs.minHeight, cs.padding, cs.height, e.className]; })); await p.context().close(); });
  // Coach Milan 12:18 to 12:19: an empty plate shows a plain PD card, the same size and place, that asks for a food; the first food fills it in colour; with the last food removed it is plain again
  const pdSize = async () => { const q = await open("/plate", "bowl"); const r = await q.evaluate(() => { const e = document.querySelector(".pd-card"); const cs = getComputedStyle(e); return { h: Math.round(e.getBoundingClientRect().height), r: cs.borderRadius }; }); await q.context().close(); return r; };
  // Coach Milan 12:46: the empty PD card complete, in grey, no numbers; the card's title On your plate always there; Meal and day always there
  const PDEMPTY = (p, size, mark) => p.evaluate(([size, mark, OUT]) => { const card = document.querySelector(".plate-card");
    if (!card.querySelector(".card-top")) card.insertAdjacentHTML("afterbegin", '<div class="card-top"><span>On your plate</span></div>');
    const d = document.createElement("section"); d.className = "readout pd-card pd-empty"; const st0 = document.createElement("style"); st0.textContent = ".pd-empty .rd-rows *, .pd-empty .readout-top *{color:#8a97ae!important}"; document.head.appendChild(st0);
    d.style.cssText = `box-sizing:border-box;min-height:${size.h}px;background:#eef2f8;color:#8a97ae;border:2px dashed #b8c6de;` + (mark ? OUT : "");
    d.innerHTML = `<div class="readout-top"><span>This plate</span><span>PD</span></div>
      <div class="pd-cols"><div class="pd-num"><b class="pd-tap" style="color:#b0bccf">–</b></div><small class="rd-rows" style="color:#8a97ae"><span>Energy</span><b>–</b> <span>kcal</span><span>Weight</span><b>–</b> <span>g</span><span>Protein</span><b>–</b> <span>g</span></small></div>
      <button type="button" class="pd-short pd-empty-go" style="display:block;width:100%;margin:6px 0 2px;padding:6px 10px;box-sizing:border-box;border:0;background:transparent;color:#2a72d9;font:inherit;font-weight:900;text-align:center;white-space:normal;line-height:1.35"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" style="display:inline-block;vertical-align:-2px;margin-right:6px"><path d="M12 5v14M5 12h14"/></svg>Add a food to see its PD and numbers</button>
      <div class="readout-letters"><div class="letters-row" style="background:#e1e7f1;color:#a9b5ca"><span class="letters-line"><span class="letters">–</span><span class="letters">–</span><span class="letters">–</span><span class="letters">–</span></span><span class="letters-go" aria-hidden="true">›</span></div></div>`;
    const top = card.querySelector(".card-top"); top.insertAdjacentElement("afterend", d); if (mark) top.style.cssText += ";border-radius:8px;" + OUT; }, [size, mark, OUT]);
  // a drawn part's words must sit inside its box with room on both sides (Coach Milan 12:55: the CTA touched the edge)
  const FIT = async (p, sel) => { const res = []; for (const w of [390, 360]) { await p.setViewportSize({ width: w, height: 900 }); await sleep(200);
      res.push(await p.evaluate(([sel, w]) => [...document.querySelectorAll(sel)].map((e) => { const box = e.closest(".readout, .card, section") || e.parentElement; const r = e.getBoundingClientRect(), b = box.getBoundingClientRect();
        const rng = document.createRange(); rng.selectNodeContents(e); const t = rng.getBoundingClientRect(); return `${w}: ${Math.round(t.left - b.left)} / ${Math.round(b.right - t.right)}${t.left - b.left < 12 || b.right - t.right < 12 ? " TOO CLOSE" : " ok"}`; }).join(", "), [sel, w])); }
    await p.setViewportSize({ width: 390, height: 900 }); return res.join(" | "); };
  const EMPTYRB = (p, o) => p.evaluate(([o, OUT]) => { const q = (s) => document.querySelector(s), all = (s) => [...document.querySelectorAll(s)];
    const t = q(".title-input"); t.placeholder = "Name your recipe"; if (o.name) { const c = t.cloneNode(true); c.setAttribute("value", o.name); c.value = o.name; t.replaceWith(c); }
    const lead = document.createElement("p"); lead.className = "muted small"; lead.textContent = "New recipe. Name it, add its foods, then how many portions it makes and the steps."; q(".step-head").insertBefore(lead, q(".plate-photo"));
    q(".plate-empty-pic")?.remove(); q(".plate-card > .ways-head:not(.ways-head-second)")?.remove(); q(".plate-card > .ways.ways-tiles")?.remove();
    const fh = q(".ways-head-second"); if (fh) fh.textContent = "Foods"; const si = q("input.plate-search"); if (si) si.placeholder = "Search a food to add";
    all(".from-list .macro-group").forEach((e) => e.remove()); all(".from-list .rows > .row").forEach((r, k) => { if (k > 2) r.remove(); });
    if (o.mark) q(".from-list").style.cssText += ";border-radius:14px;" + OUT;
    const st = document.createElement("section"); st.className = "card mk-card plate-steps"; q(".plate-card").insertAdjacentElement("afterend", st); }, [o, OUT]);
  await run("n6x", async () => { const size = await pdSize(); console.log("PD size", JSON.stringify(size));
    let p = await open("/plate", "none"); await NOREF(p); await UNSET2(p); await LOOK(p); await PHOTO(p, null, false); await EMPTYRB(p, { mark: false }); await PDEMPTY(p, size, true); console.log("FIT", await FIT(p, ".pd-empty-go"));
    await STEPS2(p, { mark: false, ends: ["Save to My recipes"], off: "Save waits for a name and a food." }); console.log("tap", await tapOn(p, ".from-list .rows > .row button")); await shot(p, "n6b"); await p.context().close();
    p = await open("/plate", "none"); await p.locator(".from-list .rows > .row").filter({ hasText: "Skyr, natural" }).locator("button").first().click(); await sleep(1200);
    await NOREF(p); await UNSET2(p); await LOOK(p); await PHOTO(p, null, false); await PDL(p, false);
    await p.evaluate(([OUT]) => { const t = document.querySelector(".title-input"); const c = t.cloneNode(true); c.setAttribute("value", "Skyr bowl"); c.value = "Skyr bowl"; t.replaceWith(c);
      const pd = document.querySelector(".pd-card"); if (pd) pd.style.cssText += ";" + OUT;
      const lead = document.querySelector(".step-head p"); if (lead) lead.textContent = "New recipe. Name it, add its foods, then how many portions it makes and the steps."; }, [OUT]);
    await STEPS2(p, { mark: false, steps: ["Stir the skyr smooth."], ends: ["Save to My recipes"] }); await p.evaluate((TAPS) => { [...document.querySelectorAll("main button")].find((b) => /^Added\./.test(b.parentElement?.innerText || "") && /close|×|✕/i.test((b.getAttribute("aria-label") || "") + b.innerText))?.click();
      [...document.querySelectorAll("main *")].filter((e) => /^Added\. Set the amount you actually have\./.test((e.innerText || "").trim()) && e.getBoundingClientRect().height < 90).forEach((e) => e.remove());
      const inp = [...document.querySelectorAll("main input")].find((i) => i.value === "250"); const row = inp && (inp.closest(".plate-item, .item-row, [class*=row]") || inp.parentElement.parentElement); if (row) row.style.cssText += ";" + TAPS + ";outline-offset:-4px"; }, TAPS);
    await CUT(p); await shot(p, "n6d"); await p.context().close();
    p = await open("/plate", "none"); await NOREF(p); await UNSET2(p); await LOOK(p); await PHOTO(p, null, false); await EMPTYRB(p, { name: "Skyr bowl", mark: true }); await PDEMPTY(p, size, true);
    await STEPS2(p, { mark: false, steps: ["Stir the skyr smooth."], ends: ["Save to My recipes"], off: "Save waits for a name and a food." }); await shot(p, "n6e"); await p.context().close(); });
  // Coach Milan 13:03, Yes. Go: the fixes found in the check go on the board first
  await run("n8", async () => {
    let p = await open("/plate", "bowl"); await NOREF(p); await p.locator("header .menu-button").click(); await sleep(700);
    const menuInfo = await p.evaluate((OUT) => { const btns = [...document.querySelectorAll("main button, main a")].filter((b) => b.getBoundingClientRect().width > 200 && b.offsetParent);
      const me = btns.find((b) => /^Me\b/.test(b.innerText.trim())) || btns[0]; if (!me) return "none"; const it = me.cloneNode(true);
      const leaf = [...it.querySelectorAll("*")].concat([it]).find((e) => e.children.length === 0 && e.textContent.trim().length > 1); if (leaf) leaf.textContent = "Your daily reference"; [...it.querySelectorAll("small")].forEach((sm) => sm.textContent = "PD, energy and protein for each day");
      it.style.cssText += ";" + OUT + ";outline-offset:-3px"; me.insertAdjacentElement("afterend", it); return btns.slice(0, 8).map((b) => b.innerText.trim().split("\n")[0]).join(" / "); }, OUT);
    console.log("MENU", menuInfo); await p.evaluate((TAPS) => { const it = [...document.querySelectorAll("button, a")].find((b) => b.innerText.trim().startsWith("Your daily reference")); if (it) it.style.cssText += ";" + TAPS; }, TAPS); await shot(p, "n8a", false); await p.context().close();
    p = await open("/plate", "bowl"); await p.locator("header .ref").click(); await sleep(800); await NOREF(p); await shot(p, "n8b", false); await p.context().close();
    p = await open("/plate", "bowl"); await NOREF(p); await p.locator(".plan-line-pen").click(); await sleep(600); await p.getByText("Dinner", { exact: true }).first().click(); await sleep(900);
    await p.evaluate(() => { const none = [...document.querySelectorAll("main button, main li, main div")].filter((e) => /^✓?\s*No meal selected$/.test(e.innerText.trim()) && e.getBoundingClientRect().height < 80).pop(); if (none) { const nx = none.nextElementSibling; if (nx && /Nothing counts/.test(nx.innerText)) nx.remove(); none.remove(); }
      [...document.querySelectorAll("main *")].filter((e) => e.children.length === 0 && /^This goes into today/.test(e.textContent.trim())).forEach((e) => e.remove()); });
    await p.evaluate((TAPS) => { const r = [...document.querySelectorAll("main *")].filter((e) => /^✓\s*Dinner/.test((e.innerText || "").trim()) && e.getBoundingClientRect().height < 80 && e.getBoundingClientRect().width > 250).pop(); if (r) r.style.cssText += ";" + TAPS + ";outline-offset:-3px"; }, TAPS); await shot(p, "n8c", false); await p.context().close();
    p = await open("/plate", "bowl"); await NOREF(p); await UNSET2(p); await p.locator(".plan-line-pen").click(); await sleep(800);
    await p.evaluate((OUT) => { const none = [...document.querySelectorAll("main button, main li, main div")].filter((e) => /^✓?\s*No meal selected$/.test(e.innerText.trim()) && e.getBoundingClientRect().height < 80).pop(); const box = none.parentElement; const nx = none.nextElementSibling; if (nx && /Nothing counts/.test(nx.innerText)) nx.remove(); none.remove();
      [...document.querySelectorAll("main *")].filter((e) => e.children.length === 0 && /^Nothing counts\. You are just looking\.$/.test(e.textContent.trim())).forEach((e) => e.remove());
      const t = [...document.querySelectorAll("main *")].find((e) => e.children.length === 0 && e.textContent.trim() === "No meal selected"); if (t) t.textContent = "Choose a meal and a day";
      const ml = document.querySelector(".plan-line.meal-line"); if (ml) ml.style.cssText += ";" + OUT; box.style.cssText += ";" + OUT; }, OUT); await shot(p, "n8d", false); await p.context().close();
    p = await open("/today", "bowl"); await NOREF(p); console.log("TODAY", (await txt(p)).slice(0, 400));
    console.log("go", await p.evaluate((OUT) => { const b = [...document.querySelectorAll("main button")].find((x) => /^Go on ›$/.test(x.innerText.trim())); if (!b) return "none"; b.textContent = "Finish it ›"; b.style.cssText += ";" + OUT; return "ok"; }, OUT)); await shot(p, "n8e", false); await p.context().close(); });
  await run("chk218", async () => { let p = await open("/plate", "none"); await shot(p, "c218a"); await p.locator(".pd-empty-go").click(); await sleep(700); console.log("focus", await p.evaluate(() => document.activeElement?.className)); await p.context().close();
    p = await open("/plate", "bowl"); await shot(p, "c218b"); await p.locator(".plan-line-pen").click(); await sleep(500); await p.getByText("Dinner", { exact: true }).first().click(); await sleep(700); await shot(p, "c218c", false);
    await p.locator(".pcal-off").first().click(); await sleep(700); console.log("after", (await txt(p)).slice(0, 160)); await shot(p, "c218d", false); await p.context().close();
    p = await open("/plate", "bowl"); await p.locator("header .menu-button").click(); await sleep(500); await shot(p, "c218e", false); await p.locator(".menu-ref").click(); await sleep(700); await shot(p, "c218f", false); await p.context().close();
    p = await open("/today", "bowl"); await shot(p, "c218g", false); await p.context().close(); });
  await server.kill(); await b.close();
})();
