// DT376 (build chat, 13 December 2026): the Plate's Makes names what the recipe makes. Redrawn 14 December 2026 at Coach
// Milan's word (08:52: a word typed after a number can be plural or singular and mislead; 08:55: draw it, universal): the
// field takes the word for one, and the row is Makes [8] × [sarma]; the line under it is 1 sarma. The first drawing (job n,
// Makes [8] [sarmas], 1 of 8 sarmas) is kept on the board as looked at, not chosen; job x draws the new one.
// a-*: the app as it is, main 0.4.11. DT376.1: Edit recipe on a sarma that makes 8 servings; the Steps card's Makes takes
// the number only. DT376.2: New recipe; Makes [ ] servings, the word fixed.
// n-*: new, drawn into the real Plate: a word field after the number (empty: servings, the app's word, light grey), the line
// under it names the cook's own word (1 of 8 sarmas), and the recipe page after Update my recipe is the real app with the
// recipe saved as 8 sarmas. Orange: the place tapped. Blue: what is new. Yellow: the note.
// Run: node --import tsx design/boards/shotDT376.cjs a   (then n). It needs dist/server.cjs (npm run build).
const { chromium } = require("playwright");
const { spawn } = require("node:child_process"); const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../.."); const R = process.env.BOARDS_SHOTS || "/home/claude/boards/dt376"; fs.mkdirSync(R, { recursive: true });
const OUT = "outline:3px solid #2a72d9;outline-offset:2px;border-radius:12px", TAP = "outline:3px solid #f0a81c;outline-offset:2px;border-radius:12px", GREY = "outline:3px solid #8a97b0;outline-offset:2px;border-radius:12px";
const NOTE = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px;background:#fff8d6;padding:8px 10px;margin:12px 0;font-size:14px;line-height:1.45;color:#172742;font-family:Nunito,system-ui,sans-serif;font-weight:400;text-align:left;display:block";
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.items = []; seed.feedback = [];
const ref = (id, name, kcal, protein, fats, carbs) => ({ id, name, brand: "", basis: "100g", calories: kcal, protein, fats, carbs, fiber: 0, readyToEat: false, source: "Reference table", notes: "", reviewedAt: "2026-10-01T08:00:00Z" });
// the walkthrough's sarma (tests/flows/recipe-swap.cjs), 8 of them; written in Recipe builder, so it makes 8 servings (portions)
const sarma = (unit) => ({ id: "sarma", title: "Sarma", savedAt: "2026-10-01T08:00:00Z", makes: { n: 8, unit }, portion: 219,
  items: [[ref("cab", "Cabbage, raw", 25, 1.3, 0.1, 3.3), 800], [ref("min", "Beef mince, 15 % fat, raw", 215, 18.6, 15, 0), 500], [seed.foods.find((x) => x.name === "Rice, cooked"), 300], [ref("oni", "Onion, raw", 40, 1.1, 0.1, 7.6), 150]].map(([food, g], i) => ({ id: "s" + i, food, grams: g, locked: true })),
  steps: ["Soften the [[i:s0|cabbage]] leaves in hot water.", "Mix the [[i:s1|beef mince]] with the [[i:s2|rice]] and the [[i:s3|onion]].", "Roll the leaves around the filling and simmer for an hour."] });
const stateWith = (unit) => ({ ...structuredClone(seed), meals: [sarma(unit)] });
const T = "2026-12-13T19:00:00+01:00";
const SEED = (s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
  localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "profile" }));
  localStorage.setItem("chefmealan-region", "munich"); localStorage.setItem("seeded", "1"); };
// the new Makes row, drawn into the real one: a field for the word after the number, as the number's own field
const WORD = ([value, ph, out, tap, times]) => { const row = document.querySelector(".ps-makes"); const num = row.querySelector("input"); const sp = row.querySelectorAll("span")[1];
  if (times) { const x = document.createElement("span"); x.textContent = "×"; x.style.cssText = "font-weight:800;margin:0 2px"; sp.insertAdjacentElement("beforebegin", x); }
  const f = num.cloneNode(true); f.removeAttribute("inputmode"); f.value = value; f.placeholder = ph; f.style.width = (window.innerWidth < 380 ? "100px" : "120px"); f.style.textAlign = "left"; f.style.paddingLeft = "12px";
  if (out) f.style.cssText += ";" + out; if (tap) f.style.cssText += ";" + tap; sp.replaceWith(f); return true; };
(async () => {
  const PORT = "3727", U = `http://127.0.0.1:${PORT}`;
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 2500));
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const open = async (state, at = "/", W = 390, lang) => { const ctx = await b.newContext({ viewport: { width: W, height: 844 }, timezoneId: "Europe/Berlin", locale: "en-GB" }); const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date(T)); await p.addInitScript(SEED, state);
    if (lang) await p.addInitScript((l) => localStorage.setItem("chefmealan-lang", l), lang);
    await p.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await require(path.join(ROOT, "tests/flows/adult.cjs"))(p);
    await p.goto(U + at); await p.waitForTimeout(1600); await p.addStyleTag({ content: "*{user-select:none!important}" }); return p; };
  const tall = async (p) => { const h = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: p.viewportSize().width, height: h }); await p.waitForTimeout(300); };
  const sizes = fs.existsSync(`${R}/sizes.json`) ? JSON.parse(fs.readFileSync(`${R}/sizes.json`, "utf8")) : {};
  const shot = async (p, name, full) => { if (full) await tall(p); await p.screenshot({ path: `${R}/${name}.png` }); const v = p.viewportSize(); sizes[name] = [v.width, v.height]; console.log(name, v.height); if (full) await p.setViewportSize({ width: v.width, height: 844 }); };
  const mark = (loc, css) => loc.first().evaluate((e, css) => { e.dataset.mk = "1"; e.style.cssText += ";" + css; }, css);
  const unmark = (p) => p.evaluate(() => document.querySelectorAll("[data-mk]").forEach((e) => { e.style.outline = ""; delete e.dataset.mk; }));
  const note = (loc, html, where = "afterend") => loc.first().evaluate((e, [html, css, where]) => { const d = document.createElement("div"); d.dataset.note = "1"; d.style.cssText = css; d.innerHTML = html; e.insertAdjacentElement(where, d); }, [html, NOTE, where]);
  const toEdit = async (p) => { await p.getByText("Sarma", { exact: true }).last().click(); await p.waitForTimeout(900); };
  const holdRecipes = async (p) => { const bx = await p.locator('nav.bottom-nav [data-nav="recipes"]').boundingBox(); await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up(); await p.waitForTimeout(500); };
  // the line under Makes: 1 of 8 sarmas, with the numbers the app calculated for one
  const eachLine = (p, line) => p.evaluate(([line, OUT]) => { const e = document.querySelector(".ps-each"); const m = e.textContent.match(/:\s*(.*)$/); e.textContent = line + ": " + m[1]; e.style.cssText += ";" + OUT + ";display:inline-block;padding:2px 6px"; }, [line, OUT]);
  const job = process.argv[2] || "a";
  try { let p;
    if (job === "a") {
      // ---- DT376.1 as it is: Edit recipe on the sarma; Makes [8] servings, the word fixed
      p = await open(stateWith("portions"), "/my-recipes"); await toEdit(p);
      await mark(p.getByRole("button", { name: "Edit recipe" }), TAP); await shot(p, "a-1a", true); await unmark(p);
      await p.getByRole("button", { name: "Edit recipe" }).click(); await p.waitForTimeout(1200);
      fs.writeFileSync(`${R}/steps.html`, await p.locator(".plate-steps").evaluate((e) => e.outerHTML).catch(() => "none"));
      await mark(p.locator(".ps-makes"), GREY); await shot(p, "a-1b", true); await p.context().close();
      // ---- DT376.2 as it is: New recipe, from the hold on Recipes; Makes [ ] servings
      p = await open(stateWith("portions"), "/today"); await holdRecipes(p);
      await mark(p.locator(".recipe-add-menu .ra-new"), TAP); await shot(p, "a-2a"); await unmark(p);
      await p.locator(".recipe-add-menu .ra-new").click(); await p.waitForTimeout(1200);
      await mark(p.locator(".ps-makes"), GREY); await shot(p, "a-2b", true); await p.context().close();
    }
    if (job === "n" && !process.argv[3]) {
      // ---- DT376.3 new: Edit recipe on the sarma; a field for the word; typed sarmas; Update my recipe; the page
      p = await open(stateWith("portions"), "/my-recipes"); await toEdit(p);
      await p.getByRole("button", { name: "Edit recipe" }).click(); await p.waitForTimeout(1200);
      { const g = p.locator('input[aria-label*="Cabbage"], .row-food input').first(); await g.fill("801"); await g.press("Tab"); await p.waitForTimeout(600); }
      const END = await p.evaluate(() => { const u = [...document.querySelectorAll("button")].find((x) => /^Update my recipe/.test(x.textContent.trim())); return u ? u.parentElement.outerHTML : ""; });
      console.log("end block", END.length); await p.context().close();
      p = await open(stateWith("portions"), "/my-recipes"); await toEdit(p);
      await p.getByRole("button", { name: "Edit recipe" }).click(); await p.waitForTimeout(1200);
      await p.evaluate(WORD, ["", "servings", "", TAP]);
      await note(p.locator(".ps-makes"), "<b>New:</b> a field for the word after the number. Empty, it says servings in light grey, and the recipe keeps the app's word.");
      await mark(p.locator(".ps-makes input").nth(1), TAP); await shot(p, "n-3b", true); await p.context().close();
      p = await open(stateWith("portions"), "/my-recipes"); await toEdit(p);
      await p.getByRole("button", { name: "Edit recipe" }).click(); await p.waitForTimeout(1200);
      await p.evaluate(WORD, ["sarmas", "servings", OUT, ""]);
      await eachLine(p, "1 of 8 sarmas");
      await note(p.locator(".ps-each"), "<b>New:</b> sarmas, my own word, stays as I typed it, in every language. The line names it: 1 of 8 sarmas. Update my recipe keeps it (R4).");
      // the end as the app shows it once the plate differs from the recipe (taken from the real Plate with one gram changed)
      await p.evaluate((html) => { const s = [...document.querySelectorAll("button")].find((x) => /Saved in My recipes/.test(x.textContent)); const box = s.parentElement; box.outerHTML = html; }, END);
      const end = p.getByRole("button", { name: "Update my recipe" });
      if (await end.count()) await mark(end, TAP); else console.log("no Update my recipe on the plate");
      await shot(p, "n-3c", true); await p.context().close();
      // the page after Update my recipe: the real app, the sarma saved as 8 sarmas
      p = await open(stateWith("sarmas"), "/my-recipes"); await toEdit(p);
      await mark(p.locator(".rq-label").filter({ hasText: "makes" }), OUT); await shot(p, "n-3d", true); await p.context().close();
      // ---- DT376.4 new: New recipe; the word field empty, servings in light grey
      p = await open(stateWith("portions"), "/today"); await holdRecipes(p); await p.locator(".recipe-add-menu .ra-new").click(); await p.waitForTimeout(1200);
      await p.evaluate(WORD, ["", "servings", OUT, ""]);
      await note(p.locator(".ps-makes"), "<b>New:</b> the word field, empty. Nothing typed: the recipe makes servings, as today.");
      await shot(p, "n-4b", true); await p.context().close();
    }
    if (job === "g") {
      // ---- 14 December 2026, 09:25 (Coach Milan: a serving is specific to the person's goal; draw it): no word field. Makes
      // stays the cook's count. One calculated line, For your goal, on the recipe's page and on the Steps card: the whole
      // recipe over my meal's share of my day (mealShare with nothing eaten: 2,000 kcal over three meals is 667 kcal; the
      // sarma's 1,725 kcal is 3 of them, 1,750 g / 3 is about 585 g). Someone with 2,800 kcal a day: 933 kcal, 2, 875 g.
      const LINE = ([text, OUT, sel]) => { const a = [...document.querySelectorAll(sel)].find((e) => /makes|ergibt|daje|serving|Portion|porcij/i.test(e.textContent)) || document.querySelector(sel);
        const d = a.cloneNode(false); d.textContent = text; d.style.cssText += ";display:block;margin-top:6px;" + OUT + ";padding:2px 6px"; a.insertAdjacentElement("afterend", d); return true; };
      const goal = (kcal, protein) => { const st = stateWith("portions"); st.goals = { ...st.goals, calories: kcal, protein, fats: Math.round(kcal * 0.3 / 9), carbs: Math.round(kcal * 0.45 / 4) }; return st; };
      p = await open(goal(2000, 140), "/my-recipes"); await toEdit(p);
      await p.evaluate(LINE, ["For your goal: 3 servings, about 585 g each", OUT, ".rq-label"]);
      await note(p.locator(".rq-label").last(), "<b>New:</b> calculated from my goal, never typed. My day is about 2,000 kcal, a meal about 667 kcal: the whole recipe gives me 3. The recipe still makes 8, as its cook wrote.");
      await mark(p.getByRole("button", { name: "Edit recipe" }), TAP); await shot(p, "g-2a", true); await p.context().close();
      p = await open(goal(2000, 140), "/my-recipes"); await toEdit(p);
      await p.getByRole("button", { name: "Edit recipe" }).click(); await p.waitForTimeout(1200);
      await p.evaluate(LINE, ["For your goal: 3 servings, about 585 g each", OUT, ".ps-each"]);
      await note(p.locator(".ps-each").last(), "<b>New:</b> the same line under Makes. Makes [8] servings stays as it is: no new field.");
      await shot(p, "g-2b", true); await p.context().close();
      p = await open(goal(2800, 180), "/my-recipes"); await toEdit(p);
      await p.evaluate(LINE, ["For your goal: 2 servings, about 875 g each", OUT, ".rq-label"]);
      await note(p.locator(".rq-label").last(), "<b>New:</b> the same recipe for someone whose day is about 2,800 kcal: 2 servings. Nothing in the recipe changed.");
      await shot(p, "g-3a", true); await p.context().close();
      for (const [lang, k, line] of [["de", "4a", "Für dein Ziel: 3 Portionen, je etwa 585 g"], ["sr-Latn", "4b", "Za tvoj cilj: 3 porcije, oko 585 g svaka"]]) {
        p = await open(goal(2000, 140), "/my-recipes", 360, lang); await toEdit(p);
        await p.evaluate(LINE, [line, OUT, ".rq-label"]);
        console.log(lang, "fits at 360:", await p.locator(".rq-label").last().evaluate((e) => e.getBoundingClientRect().right <= innerWidth && e.scrollWidth <= e.clientWidth + 1));
        await shot(p, `g-${k}`, true); await p.context().close();
      }
    }
    if (job === "x") {
      // ---- DT376.3 new: Edit recipe on the sarma; Makes [8] × [ ]; typed sarma; Update my recipe; the page
      p = await open(stateWith("portions"), "/my-recipes"); await toEdit(p);
      await p.getByRole("button", { name: "Edit recipe" }).click(); await p.waitForTimeout(1200);
      { const g = p.locator('input[aria-label*="Cabbage"], .row-food input').first(); await g.fill("801"); await g.press("Tab"); await p.waitForTimeout(600); }
      const END = await p.evaluate(() => { const u = [...document.querySelectorAll("button")].find((x) => /^Update my recipe/.test(x.textContent.trim())); return u ? u.parentElement.outerHTML : ""; });
      await p.context().close();
      p = await open(stateWith("portions"), "/my-recipes"); await toEdit(p);
      await p.getByRole("button", { name: "Edit recipe" }).click(); await p.waitForTimeout(1200);
      await p.evaluate(WORD, ["", "serving", "", TAP, true]);
      await eachLine(p, "1 serving");
      await note(p.locator(".ps-makes"), "<b>New:</b> Makes [8] × [ ]: the word for one. Empty, it says serving in light grey, and the recipe makes servings, as today. The line under it: 1 serving.");
      await shot(p, "x-3b", true); await p.context().close();
      p = await open(stateWith("portions"), "/my-recipes"); await toEdit(p);
      await p.getByRole("button", { name: "Edit recipe" }).click(); await p.waitForTimeout(1200);
      await p.evaluate(WORD, ["sarma", "serving", OUT, "", true]);
      await eachLine(p, "1 sarma");
      await note(p.locator(".ps-each"), "<b>New:</b> sarma, the word for one, as I typed it, in every language. With ×, no number makes it wrong: 8 × sarma, 1 × sarma. Update my recipe keeps it (R4).");
      await p.evaluate((html) => { const s = [...document.querySelectorAll("button")].find((x) => /Saved in My recipes/.test(x.textContent)); s.parentElement.outerHTML = html; }, END);
      await mark(p.getByRole("button", { name: "Update my recipe" }), TAP);
      await shot(p, "x-3c", true); await p.context().close();
      // the page after Update my recipe: the real page, its two lines with the word drawn as ×
      p = await open(stateWith("sarma"), "/my-recipes"); await toEdit(p);
      await p.evaluate(([OUT]) => { for (const e of document.querySelectorAll(".rq-label, .rq-serv, .serv-total, main *")) { if (e.children.length) continue; const t0 = e.textContent;
          const t1 = t0.replace(/makes 8 sarmas?/, "makes 8 × sarma").replace(/one sarma/, "1 sarma").replace(/^8 sarmas?$/, "8 × sarma").replace(/^8 sarmas?:/, "8 × sarma:");
          if (t1 !== t0) { e.textContent = t1; e.style.cssText += ";" + OUT; } } }, [OUT]);
      await shot(p, "x-3d", true); await p.context().close();
      // ---- DT376.4 new: New recipe; the word field empty
      p = await open(stateWith("portions"), "/today"); await holdRecipes(p); await p.locator(".recipe-add-menu .ra-new").click(); await p.waitForTimeout(1200);
      await p.evaluate(WORD, ["", "serving", OUT, "", true]);
      await note(p.locator(".ps-makes"), "<b>New:</b> Makes [ ] × [ ], both empty. Nothing typed: the recipe makes servings, as today.");
      await shot(p, "x-4b", true); await p.context().close();
      for (const [lang, k, value, ph, line, edit] of [["de", "5a", "Sarma", "Portion", "1 Sarma", "Rezept bearbeiten"], ["sr-Latn", "5b", "sarma", "porcija", "1 sarma", "Uredi recept"]]) {
        p = await open(stateWith("portions"), "/my-recipes", 360, lang); await toEdit(p);
        await p.locator("button").filter({ hasText: edit }).first().click(); await p.waitForTimeout(1200);
        await p.evaluate(WORD, [value, ph, OUT, "", true]); await eachLine(p, line);
        const fit = await p.locator(".ps-makes").evaluate((r) => { const b = r.getBoundingClientRect(); return [...r.children].every((c) => c.getBoundingClientRect().right <= b.right + 0.5 && c.scrollWidth <= c.clientWidth + 1); });
        console.log(lang, "the row fits at 360:", fit);
        await shot(p, `x-${k}`, true); await p.context().close();
      }
    }
    if (job === "n") {
      // ---- DT376.5 new: German and Srpski at 360 px
      for (const [lang, k, value, ph, line] of [["de", "5a", "Sarmas", "Portionen", "1 von 8 Sarmas"], ["sr-Latn", "5b", "sarmi", "porcija", "1 od 8 sarmi"]].filter((x) => !process.argv[3] || x[0] === process.argv[3])) {
        p = await open(stateWith("portions"), "/my-recipes", 360, lang); await toEdit(p);
        await p.locator(".rq-edit, button").filter({ hasText: lang === "de" ? "Rezept bearbeiten" : "Uredi recept" }).first().click(); await p.waitForTimeout(1200);
        await p.evaluate(WORD, [value, ph, OUT, ""]); await eachLine(p, line);
        const fit = await p.locator(".ps-makes").evaluate((r) => { const b = r.getBoundingClientRect(); return [...r.children].every((c) => c.getBoundingClientRect().right <= b.right + 0.5 && c.scrollWidth <= c.clientWidth + 1); });
        console.log(lang, "the row fits at 360:", fit);
        await shot(p, `n-${k}`, true); await p.context().close();
      }
    }
  } catch (e) { console.log("ERR", e.message.slice(0, 600)); }
  fs.writeFileSync(`${R}/sizes.json`, JSON.stringify(sizes));
  await b.close(); server.kill(); process.exit(0);
})();
