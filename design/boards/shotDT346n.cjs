// Board DT346, redrawn 30 November 2026 on the product model (docs/product-model.md; Coach Milan 11:41: yes, draw it).
// 46-1* to 46-3*: main, 0.3.209, this repo built. 46-4* to 46-8*: the new flow, drawn into the real pages in the browser
// (no scratch build). A page longer than the board can hold is shot as two clips, -t and -b; stitch346.py joins them.
// The seed is seedDT346n.cjs. CHROME=/usr/bin/google-chrome when Playwright has no browser of its own.
const path = require("node:path"), fs = require("node:fs"), { spawn } = require("node:child_process");
const ROOT = path.resolve(__dirname, "../.."); const { chromium } = require(path.resolve(ROOT, "node_modules/playwright"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/rs346n"; fs.mkdirSync(R, { recursive: true });
const S = require("./seedDT346n.cjs"); const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const PORT = process.env.PORT || "3782";
const OUT = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px";
const FIX = "*:has(> .cook-mode) > *:not(.cook-mode), body:has(.cook-mode) header, body:has(.cook-mode) .topbar { display: none !important; } .cook-mode { position: static !important; overflow: visible !important; } .cook-mode .cook-buttons { position: static !important; } .cook-mode:has(.cook-buttons) { padding-bottom: 16px !important; } header, .topbar, .bottom-nav, nav { position: static !important; } .bottom-nav, .chat-fab { display: none !important; } .toast, .snack { display: none !important; } .plate-card > .plate-end > .prepare-it.pill-primary, .plate-card > .ways-out-col > .pill-primary { position: static !important; box-shadow: none !important; width: 100% !important; } main { padding-bottom: 24px !important; }";
(async () => {
  const s = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${PORT}/`); break; } catch { await sleep(500); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let ip = 0;
  const fix = (p) => p.evaluate((FIX) => { if (document.getElementById("bfix")) return; const st = document.createElement("style"); st.id = "bfix"; st.textContent = FIX; document.head.append(st); }, FIX);
  const open = async (url, state = S.state) => { const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 2, timezoneId: "Europe/Berlin", locale: "en-GB" }); const p = await ctx.newPage();
    await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.9.0.${++ip}` });
    await p.clock.setFixedTime(new Date(S.NOW)); await p.addInitScript(S.init, state); await require(path.resolve(ROOT, "tests/flows/adult.cjs"))(p);
    await p.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await p.goto(`http://127.0.0.1:${PORT}${url}`); await sleep(1900); await fix(p); return p; };
  const go = async (p, url) => { await p.goto(`http://127.0.0.1:${PORT}${url}`); await sleep(1700); await fix(p); };
  const Q_ = `const q = (s) => (s.startsWith("JS:") ? [eval(s.slice(3))].flat().filter(Boolean) : [...document.querySelectorAll(s)]);`;
  // a whole screen, or from one element to another
  const shot = async (p, name, from, to) => { await p.mouse.move(2, 2); await sleep(350);
    if (!from) { await p.screenshot({ path: `${R}/${name}.png`, fullPage: true }); console.log(name, "full", await p.evaluate(() => document.documentElement.scrollHeight)); return; }
    const r = await p.evaluate(([Q_, from, to]) => { eval(Q_ + "globalThis.__q = q"); const q = globalThis.__q; const fa = q(from)[0], te = to ? q(to).pop() : null; if (!fa) return null; const a = fa.getBoundingClientRect(), e = te ? te.getBoundingClientRect() : a;
      return { y: a.top + scrollY - 12, h: e.bottom - a.top + 26 }; }, [Q_, from, to]);
    if (!r) { console.log(name, "MISSING", from); return; }
    await p.screenshot({ path: `${R}/${name}.png`, fullPage: true, clip: { x: 0, y: Math.max(0, r.y), width: 390, height: r.h } }); console.log(name, Math.round(r.h)); };
  const two = async (p, name, t0, t1, b0, b1) => { await shot(p, `${name}-t`, t0, t1); await shot(p, `${name}-b`, b0, b1); };
  const btn = (t) => `JS:[...document.querySelectorAll('button')].filter((b) => b.innerText.trim() === ${JSON.stringify(t)})`;
  const card = (t) => `JS:[...document.querySelectorAll('section.card, section')].find((s) => s.innerText.trim().startsWith(${JSON.stringify(t)}))`;
  const mine = async (p, i) => { await p.getByRole("button", { name: /Made by/ }).click(); await sleep(500); await p.locator(".rb-line").nth(i).click(); await sleep(700); await p.mouse.click(5, 5).catch(() => {}); await sleep(300); };
  // ---- what is drawn: the three lists, the marks, From my meals ----
  const lists = (p, active, counts = [3, 1, 4]) => p.evaluate(([active, counts, OUT]) => { const rb = document.querySelector("section.rb"), cs = [...document.querySelectorAll(".rb-chips .choice")], on = cs[0].className, off = cs[cs.length - 1].className;
    const mb = cs.find((b) => /^Made by/.test(b.innerText)); if (mb) mb.remove(); document.querySelectorAll(".rb-menu, .rb-lines").forEach((e) => e.remove());
    const row = document.createElement("div"); row.className = "rb-chips"; row.style.cssText = "margin:0 0 16px;flex-wrap:nowrap;gap:8px;" + OUT;
    const cnt = document.querySelector(".rb-count"); if (cnt) cnt.textContent = active === 2 ? `${counts[2]} dishes` : `${counts[active]} ${counts[active] === 1 ? "recipe" : "recipes"}`; [...document.querySelectorAll("section.rb button")].filter((b) => b.innerText.trim() === "Clear all").forEach((b) => b.remove()); if (active) document.querySelector(".recipe-add")?.remove();
    row.innerHTML = ["My recipes", "Others", "My meals"].map((n, i) => `<button class="${i === active ? on : off}" style="white-space:nowrap">${n} · ${counts[i]}</button>`).join(""); rb.before(row); }, [active, counts, OUT]);
  // Coach Milan 30 November 17:06: the chips are not the same size. The mark takes the app's chip measures: 12.5 px, 700, 2 px 9 px, no border.
  const MARK = (kind) => `<small data-mk style="display:inline-block;width:auto;margin:6px 6px 0 0;padding:2px 9px;border-radius:999px;font-weight:700;font-size:12.500px;line-height:18.125px;border:0;${kind === "Recipe" ? "background:#123a7a;color:#fff" : "background:#fff;color:#123a7a;box-shadow:inset 0 0 0 1px #123a7a"};outline:2px solid #2a72d9;outline-offset:2px">${kind}</small>`;
  const marks = (p, meals) => p.evaluate(([meals, R, M]) => { document.querySelectorAll(".recipe-tile").forEach((t) => { const n = t.querySelector(".tile-name").innerText.trim(), mk = t.querySelector(".tile-mark"); const h = meals.includes(n) ? M : R;
    if (mk) { mk.style.cssText += ";display:inline-block;width:auto;vertical-align:top;margin:6px 0 0 0"; mk.insertAdjacentHTML("beforebegin", "<br>" + h); } else t.querySelector(".recipe-tile-body").insertAdjacentHTML("beforeend", h); }); }, [meals, MARK("Recipe"), MARK("Meal")]);
  // the open list needs no heading of its own: the chip says which it is. One line says what it holds.
  const title = (p, t, sub) => p.evaluate(([t, sub]) => { const g = document.querySelector(".rc-group-title"); g.outerHTML = `<small class="muted" style="display:block;margin:0 0 12px;line-height:1.4">${sub}</small>`; }, [t, sub]);
  const myMeals = (p, oatsHas) => p.evaluate(([oatsHas, OUT]) => { document.querySelector(".recipe-add")?.remove(); const tiles = [...document.querySelectorAll(".recipe-tile")]; const nums = (name) => { const t = tiles.find((x) => x.querySelector(".tile-name").innerText.trim() === name); return t ? t.querySelector("small").innerText.split(" · ").slice(1, 4).join(" · ") : ""; };
    const rows = [["Skyr oats with blueberries", "Eaten 9 times · last today", "406 kcal · 31 g protein · PD 7.6", oatsHas ? ["Has a recipe ›", 1] : null], ["Chicken rice bowl", "Eaten 3 times · last yesterday", nums("Chicken rice bowl"), ["Saved in My recipes ›", 0]],
      ["Carbonara", "Eaten 2 times · last on Saturday", "972 kcal · 37 g protein · PD 3.8", null], ["Lazy Burek", "Eaten 2 times · last on Tuesday 24 November", nums("Lazy Burek"), ["Has a recipe ›", 0]]];
    const tpl = tiles[0], grp = tpl.parentElement; tiles.forEach((t) => t.remove()); document.querySelectorAll(".rc-group").forEach((g, i) => { if (i) g.remove(); });
    for (const [name, eaten, n, mk] of rows) { const t = tpl.cloneNode(true); t.querySelector(".tile-name").textContent = name; const sm = t.querySelectorAll("small"); sm[0].innerHTML = `<b style="color:#172742">${eaten}</b><br>One portion · ${n}`; t.querySelectorAll(".tile-mark, [data-mk], br").forEach((e) => e.remove()); t.querySelector("small").innerHTML = `<b style="color:#172742">${eaten}</b><br>One portion · ${n}`;
      if (mk) t.querySelector(".recipe-tile-body").insertAdjacentHTML("beforeend", `<small class="tile-mark cooked" style="${mk[1] ? "outline:2px solid #2a72d9;outline-offset:2px" : ""}">${mk[0]}</small>`); t.style.cssText += ";" + OUT + ";margin-bottom:18px"; grp.append(t); } }, [oatsHas, OUT]);
  const rqMark = (p, kind, line) => p.evaluate(([h, line, OUT]) => { const m = document.querySelector(".rq-mark"); const chip = m.firstElementChild; const row = document.createElement("div"); row.style.cssText = "display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:3px"; chip.before(row); row.innerHTML = h.replace("margin:6px 6px 0 0", "margin:0"); row.append(chip); chip.style.cssText += ";width:auto;margin:0";
    if (line) { const l = [...m.children].pop(); l.innerHTML = line; l.style.cssText += ";" + OUT + ";padding:4px 6px;display:block;margin-top:8px"; } }, [MARK(kind), line, OUT]);
  // Coach Milan 30 November 14:51: Prep steps is writing the steps, Prepare it is doing them. Start cooking becomes Prepare it.
  const prep = (p) => p.evaluate((OUT) => { [...document.querySelectorAll("button")].filter((b) => /^Start cooking/.test(b.innerText.trim())).forEach((b) => { b.textContent = "Prepare it ›"; b.style.cssText += ";" + OUT; });
    const wk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), ns = []; while (wk.nextNode()) ns.push(wk.currentNode);
    ns.forEach((n) => { if (/Start cooking/.test(n.nodeValue)) { n.nodeValue = n.nodeValue.replace(/Start cooking ›/g, "Prepare it ›").replace(/Start cooking/g, "Prepare it"); const e = n.parentElement; if (e && e.tagName !== "BUTTON") { e.dataset.pw = "1"; } } }); }, OUT);
  // Recipe builder is the recipe's page in edit, whichever door: the tag says so. Swap becomes a round button like the X (17:06: off from the design of the block)
  const builder = (p, line) => p.evaluate(([line, OUT]) => { const tag = document.querySelector(".rq-editing"); tag.textContent = "Recipe builder"; tag.style.cssText += ";" + OUT;
    if (line) tag.insertAdjacentHTML("afterend", `<small class="muted" style="display:block;margin:10px 0;line-height:1.4;${OUT};padding:4px 6px">${line}</small>`);
    document.querySelectorAll(".rq-food").forEach((r, i) => { const sw = r.querySelector(".rq-swap-link"), x = r.querySelector(".rq-x"); if (!sw || !x) return; const b = x.cloneNode(false); b.setAttribute("aria-label", sw.getAttribute("aria-label"));
      b.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4 3 8l4 4"/><path d="M3 8h14"/><path d="m17 12 4 4-4 4"/><path d="M21 16H7"/></svg>';
      b.style.cssText += ";color:#2a72d9;margin-right:6px;outline:2px solid #2a72d9;outline-offset:2px"; x.before(b); sw.remove(); }); }, [line, OUT]);
  const run = async (name, f) => { if (ONLY.length && !ONLY.some((o) => name.startsWith(o))) return; try { await f(); } catch (e) { console.log("ERR", name, e.message.slice(0, 300)); } };
  // ================= In main, 0.3.209 =================
  await run("46-1", async () => { let p = await open("/my-recipes"); await shot(p, "46-1a"); await p.context().close();
    p = await open("/my-recipes/m-bowl"); await two(p, "46-1b", ".rq-back", ".rq-mark", ".rq-steps", ".rq-actions"); await p.context().close();
    p = await open("/my-recipes/m-burek"); await two(p, "46-1c", ".rq-back", ".rq-mark", ".rq-steps", ".rq-actions");
    await p.getByRole("button", { name: "Edit recipe" }).click(); await sleep(1000); await fix(p);
    console.log("EDIT classes", await p.evaluate(() => [...document.querySelectorAll(".rq > *")].map((e) => e.tagName + "." + e.className).join(" | ").slice(0, 700)));
    await two(p, "46-1d", ".rq-back", ".rq-editing", ".rq-steps", btn("Cancel")); await p.context().close(); });
  await run("46-2", async () => { const p = await open("/today"); await shot(p, "46-2a", card("Today's meals"), card("Today's meals"));
    await p.locator("text=Skyr oats with blueberries").first().click(); await sleep(1200); await shot(p, "46-2b");
    await p.locator(".pm-save").click(); await sleep(1500); await fix(p);
    console.log("after save", await p.evaluate(() => location.pathname + " :: " + (document.querySelector("main") || document.body).innerText.slice(0, 500).replace(/\n+/g, " / ")));
    await shot(p, "46-2c"); await go(p, "/my-recipes"); await shot(p, "46-2d", "section.rb", ".recipe-tile"); await p.context().close(); });
  await run("46-3", async () => { const p = await open("/plate"); await p.getByRole("button", { name: /^\+? ?Add$/ }).nth(7).click(); await sleep(700);
    await p.getByRole("button", { name: "+ Add more to your plate" }).click(); await sleep(700); await p.getByPlaceholder("Search all foods").fill("Skyr"); await sleep(900);
    await p.getByRole("button", { name: /^\+? ?Add$/ }).first().click(); await sleep(800); await p.getByRole("button", { name: "Close" }).first().click().catch(() => {}); await sleep(600); await fix(p);
    await shot(p, "46-3a"); await p.getByRole("button", { name: "Save it to My recipes" }).click(); await sleep(1300); await fix(p);
    console.log("plate saved", await p.evaluate(() => [...document.querySelectorAll("button, small, p")].map((e) => e.innerText).filter((t) => /Saved|My recipes/.test(t || "")).join(" | ").slice(0, 400)));
    await shot(p, "46-3b"); await p.context().close(); });
  // ================= New =================
  await run("46-4", async () => { let p = await open("/my-recipes"); await mine(p, 1); await lists(p, 0); await title(p, "My recipes · 3", "What I kept: my recipes, and the meals I saved."); await marks(p, ["Chicken rice bowl"]); await shot(p, "46-4a"); await p.context().close();
    p = await open("/my-recipes"); await mine(p, 2); await lists(p, 1); await marks(p, []); await shot(p, "46-4b"); await p.context().close();
    p = await open("/my-recipes"); await mine(p, 1); await lists(p, 2); await myMeals(p, false); await title(p, "", "What I ate, one line per dish, the most eaten first. It fills by itself."); await shot(p, "46-4c"); await p.context().close(); });
  await run("46-5", async () => { let p = await open("/today"); await p.locator("text=Skyr oats with blueberries").first().click(); await sleep(1200);
    await p.evaluate((OUT) => { document.querySelectorAll("header *").forEach((e) => { if (e.childElementCount === 0 && e.textContent.trim() === "Today") e.textContent = "Recipes"; });
      document.querySelector(".pm-back").textContent = "‹ My meals"; document.querySelector(".pm-when").textContent = "Eaten 9 times, the last today";
      document.querySelector(".pm-again").classList.remove("pill-primary");
      document.querySelector(".pm-edit").innerHTML = `<button type="button" class="pill pill-primary pill-wide" style="${OUT}">Prep steps ›</button><small class="muted" style="display:block;line-height:1.4">Opens Recipe builder, with these foods filled in. There I write the steps and how many portions it makes. The recipe goes to My recipes. Your meals stay as they are.</small>`;
      const rows = [["Today, 07:40 · logged"], ["Yesterday, 07:40 · logged"], ["Saturday 28 November, 07:40 · logged"]].map(([t]) => `<button type="button" class="re-row re-open"><span class="re-none" aria-hidden="true">🍽️</span><span class="re-words"><b>${t}</b><span>1 portion, 360 g · DaaM good</span></span><span class="re-go" aria-hidden="true">›</span></button>`).join("");
      document.querySelector(".past-meal").insertAdjacentHTML("afterend", `<section class="card rq-eats" style="margin-top:16px;${OUT}"><b>Every time you ate it</b><small class="muted">Only you see this.</small>${rows}<button type="button" class="link" style="margin-top:8px">6 more ›</button></section>`); }, OUT);
    await shot(p, "46-5a"); await p.context().close();
    const oatsRec = { ...S.oats, id: "m-oats", savedAt: "2026-11-30T11:00:00Z" };
    p = await open("/my-recipes/m-oats", { ...S.state, meals: [oatsRec, ...S.state.meals] }); await p.getByRole("button", { name: "Edit recipe" }).click(); await sleep(1000); await fix(p);
    const add = p.getByRole("button", { name: "+ Add a step" }); if (await add.count()) { await add.first().click(); await sleep(400); }
    const ta = p.locator(".rq-steps .st-field"); const mk = p.locator(".rq-foods input"); console.log("foods inputs", await mk.count(), await p.evaluate(() => [...document.querySelectorAll(".rq-foods input")].slice(0, 2).map((i) => i.placeholder).join(",")));
    if ((await mk.count()) > 1) { await mk.nth(0).fill("1"); await mk.nth(1).fill("bowl"); } console.log("textareas", await ta.count());
    if (await ta.count()) { await ta.first().fill("Stir 60 g oats into 200 g skyr."); if (await add.count()) { await add.last().click(); await sleep(400); } if ((await ta.count()) > 1) await ta.nth(1).fill("Top with 100 g blueberries. Leave it 5 minutes."); }
    console.log("EDIT text", await p.evaluate(() => document.querySelector(".rq").innerText.replace(/\n+/g, " / ").slice(0, 1500)));
    await builder(p, "From your meal, eaten 9 times. The foods are filled in. Write the steps and how many portions it makes.");
    await p.evaluate((OUT) => { const bs = [...document.querySelectorAll(".rq button")]; const sv = bs.find((b) => b.innerText.trim() === "Save changes"); if (sv) { sv.textContent = "Save to My recipes"; sv.style.cssText += ";" + OUT; }
      const nw = bs.find((b) => b.innerText.trim() === "Save as a new recipe"); if (nw) { const nx = nw.nextElementSibling; nw.remove(); if (nx && nx.tagName === "SMALL") nx.remove(); } }, OUT);
    await two(p, "46-5b", ".rq-back", "JS:document.querySelector('.rq-editing').nextElementSibling", ".rq-foods", btn("Cancel")); await p.context().close();
    const done = { ...oatsRec, makes: { n: 1, unit: "portion" }, steps: ["Stir 60 g oats into 200 g skyr.", "Top with 100 g blueberries. Leave it 5 minutes."] };
    const fb = S.state.feedback.map((f) => (f.meal.title === S.oats.title ? { ...f, recipeId: "m-oats" } : f));
    p = await open("/my-recipes/m-oats", { ...S.state, meals: [done, ...S.state.meals], feedback: fb });
    await rqMark(p, "Recipe", "Mine. From my meal Skyr oats with blueberries, eaten 9 times ›"); await prep(p); await two(p, "46-5c", ".rq-back", ".rq-mark", ".rq-steps", ".rq-steps"); await p.context().close();
    p = await open("/my-recipes"); await mine(p, 1); await lists(p, 2, [4, 1, 4]); await myMeals(p, true); await title(p, "", "What I ate, one line per dish, the most eaten first. It fills by itself."); await shot(p, "46-5d", "JS:document.querySelector('.rb-chips')", ".recipe-tile:nth-of-type(2), .recipe-tile"); await p.context().close(); });
  await run("46-6", async () => { let p = await open("/my-recipes/m-bowl"); await rqMark(p, "Meal");
    await p.evaluate((OUT) => { const c = document.querySelector(".rq-steps"); c.querySelector("small").textContent = "No steps yet. With steps this meal becomes a recipe: you can prepare it step by step and share it."; c.style.cssText += ";" + OUT;
      c.querySelector(".button-row").insertAdjacentHTML("afterend", `<small class="muted" style="display:block;margin-top:8px;line-height:1.4">Both open Recipe builder.</small>`); }, OUT); await prep(p);
    await two(p, "46-6a", ".rq-back", ".rq-mark", ".rq-steps", ".rq-actions"); await p.context().close();
    // 46-6b: the point where it changes. Write my own opens the page in edit, as in main; the steps are typed in the real fields.
    const STEPS = ["Cook 200 g rice.", "Fry 180 g chicken breast for 8 minutes.", "Steam 150 g broccoli for 4 minutes and put it all in a bowl."];
    p = await open("/my-recipes/m-bowl"); await p.getByRole("button", { name: "Write my own" }).click(); await sleep(1100); await fix(p);
    for (let i = 0; i < STEPS.length; i++) { const f = p.locator(".rq-steps .st-field"); if ((await f.count()) <= i) { await p.locator(".rq-steps .st-add").last().click(); await sleep(350); } await p.locator(".rq-steps .st-field").nth(i).click(); await p.keyboard.type(STEPS[i]); await sleep(150); }
    await p.mouse.click(5, 5).catch(() => {}); await rqMark(p, "Meal"); await builder(p, "");
    await p.evaluate((OUT) => { const sv = [...document.querySelectorAll(".rq button")].find((b) => b.innerText.trim() === "Save changes"); if (sv) sv.insertAdjacentHTML("beforebegin", `<small class="muted" style="display:block;margin:0 0 10px;line-height:1.4;${OUT};padding:4px 6px">It has steps now. When you save, this meal becomes a recipe.</small>`); }, OUT);
    await two(p, "46-6b", ".rq-back", ".rq-mark", ".rq-steps", btn("Cancel")); await p.context().close();
    p = await open("/my-recipes/m-bowl", { ...S.state, meals: S.state.meals.map((m) => (m.id === "m-bowl" ? { ...S.bowl, steps: STEPS } : m)) }); await rqMark(p, "Recipe"); await prep(p);
    await p.evaluate((OUT) => { const m = document.querySelector(".rq-mark"); m.insertAdjacentHTML("afterend", `<div role="status" style="${OUT};background:#e6f4ea;color:#155c34;padding:8px 10px;margin:10px 0;font-size:14px;line-height:1.4;font-weight:700">Saved. Chicken rice bowl is a recipe now: it has steps, so you can prepare it.</div>`); }, OUT);
    await two(p, "46-6c", ".rq-back", "JS:document.querySelector('.rq-mark').nextElementSibling", ".rq-steps", ".rq-actions"); await p.context().close(); });
  await run("46-7", async () => { let p = await open("/today"); await p.locator("text=Skyr oats with blueberries").first().click(); await sleep(1200); await shot(p, "46-7a"); await p.context().close();
    // 46-7b: a meal whose recipe has steps. Coach Milan 30 November 14:58: Cook again becomes Prepare it.
    const done = { ...S.oats, id: "m-oats", savedAt: "2026-11-30T11:00:00Z", makes: { n: 1, unit: "bowl" }, steps: ["Stir 60 g oats into 200 g skyr.", "Top with 100 g blueberries. Leave it 5 minutes."] };
    const fb = S.state.feedback.map((f) => (f.meal.title === S.oats.title ? { ...f, recipeId: "m-oats" } : f));
    p = await open("/today", { ...S.state, meals: [done, ...S.state.meals], feedback: fb }); await p.locator("text=Skyr oats with blueberries").first().click(); await sleep(1200);
    console.log("7b main", await p.evaluate(() => [...document.querySelectorAll(".past-meal button")].map((b) => b.innerText.trim()).join(" | ")));
    await p.evaluate((OUT) => { const w = document.querySelector(".pm-when"); w.insertAdjacentHTML("afterend", `<button type="button" class="link" style="display:block;margin:8px 0 4px;text-align:left;${OUT};padding:2px 6px">Has a recipe: Skyr oats with blueberries ›</button>`);
      const a = document.querySelector(".pm-again"); a.textContent = "Prepare it"; a.style.cssText += ";" + OUT; }, OUT);
    await shot(p, "46-7b"); await p.context().close();
    // 46-7c: a meal I saved, with no steps yet
    p = await open("/today"); await p.locator("text=Skyr oats with blueberries").first().click(); await sleep(1200); await p.locator(".pm-save").click(); await sleep(1500); await fix(p);
    await p.evaluate((OUT) => { const w = document.querySelector(".pm-when"); w.insertAdjacentHTML("afterend", `<button type="button" class="link" style="display:block;margin:8px 0 4px;text-align:left;${OUT};padding:2px 6px">Saved in My recipes, as a meal ›</button>`);
      const a = document.querySelector(".pm-again"); a.textContent = "Put it on the Plate again"; a.style.cssText += ";" + OUT; }, OUT);
    await shot(p, "46-7c"); await p.context().close(); });
  await run("46-8", async () => { const p = await open("/plate"); await p.getByRole("button", { name: /^\+? ?Add$/ }).nth(7).click(); await sleep(700);
    await p.getByRole("button", { name: "+ Add more to your plate" }).click(); await sleep(700); await p.getByPlaceholder("Search all foods").fill("Skyr"); await sleep(900);
    await p.getByRole("button", { name: /^\+? ?Add$/ }).first().click(); await sleep(800); await p.getByRole("button", { name: "Close" }).first().click().catch(() => {}); await sleep(600); await fix(p);
    await shot(p, "46-8a"); await p.getByRole("button", { name: "Save it to My recipes" }).click(); await sleep(1300); await fix(p);
    console.log(await p.evaluate((OUT) => { const e = [...document.querySelectorAll("button, small, p, span, div")].filter((x) => x.childElementCount === 0 && /Saved in My recipes/.test(x.innerText || "")).pop(); if (!e) return "no saved line"; e.textContent = "✓ Saved in My recipes, as a meal"; e.style.cssText += ";" + OUT;
      e.insertAdjacentHTML("afterend", `<button type="button" class="link" style="display:block;margin:10px auto 0;${OUT};padding:2px 6px">Open it in My recipes ›</button><small class="muted" style="display:block;margin-top:8px;line-height:1.4;text-align:center">You stay on the Plate. With steps it becomes a recipe.</small>`); return "ok " + e.tagName + "." + e.className; }, OUT));
    await shot(p, "46-8b"); await go(p, "/my-recipes"); await mine(p, 1); await lists(p, 0, [4, 1, 4]); await title(p, "", "What I kept: my recipes, and the meals I saved."); await marks(p, ["Chicken rice bowl", "Frischer Blätterteig & Skyr"]);
    await p.evaluate((OUT) => { const t = document.querySelector(".recipe-tile"); if (t) t.style.cssText += ";" + OUT; }, OUT); await shot(p, "46-8c", "JS:document.querySelector('.rb-chips')", "JS:document.querySelectorAll('.recipe-tile')[1]"); await p.context().close(); });
  // ---- the word: Start cooking in main (46-m4*), Prepare it new (46-9*) ----
  await run("46-9", async () => { const more = btn("+ Add more to your plate"), side = btn("Add on the side");
    let p = await open("/my-recipes/m-burek"); await p.getByRole("button", { name: "Put it on the Plate" }).click(); await sleep(1500); await fix(p);
    await shot(p, "46-m4a", more, side); await prep(p); await shot(p, "46-9a", more, side); await p.context().close();
    p = await open("/my-recipes/m-burek"); await p.getByRole("button", { name: "Put it on the Plate" }).click(); await sleep(1500); await p.getByRole("button", { name: /Start cooking/ }).first().click(); await sleep(1500); await fix(p);
    await shot(p, "46-m4c"); fs.copyFileSync(`${R}/46-m4c.png`, `${R}/46-9c.png`); await p.context().close();
    p = await open("/today"); await p.locator("header .menu-button, header .icon").last().click(); await sleep(800); await p.locator(".menu-row", { hasText: "How to" }).first().click(); await sleep(900);
    await p.locator(".card", { hasText: "Cook hands free" }).first().click(); await sleep(900); await fix(p); await shot(p, "46-m4b");
    await prep(p); await p.evaluate((OUT) => { document.querySelectorAll("[data-pw]").forEach((e) => { e.style.cssText += ";" + OUT + ";padding:2px 4px"; }); const t = document.querySelector(".ht-try"); t.textContent = "Open Recipes ›"; t.style.cssText += ";" + OUT; }, OUT); await shot(p, "46-9b"); await p.context().close(); });
  await b.close(); s.kill();
})();
