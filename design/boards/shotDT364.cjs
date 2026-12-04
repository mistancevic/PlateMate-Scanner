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
    steps.innerHTML = `<b>Steps</b><div style="display:flex;align-items:center;gap:8px;flex-wrap:nowrap;margin:8px 0 6px"><span style="font-weight:700">Makes</span><input value="${o.n || ""}" placeholder="4" style="width:64px;min-height:44px;text-align:center;${box};font-weight:700"><span style="font-weight:700">portions</span></div>`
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
  await server.kill(); await b.close();
})();
