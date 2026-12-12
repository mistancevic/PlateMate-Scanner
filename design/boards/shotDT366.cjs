// DT366 (build chat, 13 December 2026): DT83's swap on the Plate, then Edit recipe and Write my own open the Plate.
// a-*: the app as it is, main 0.4.9. DT366.1 and DT366.2: the recipe page's own edit (DT83: the swap by the same energy or
// the same weight, the change line, Undo, the steps follow; Add right after a Remove asks about the removed food's place).
// DT366.3: the Plate while it is Recipe builder (a draft's card opens it) and its swap. DT366.4: Write my own on the page.
// n-*: new, drawn into the real Plate opened by the edit door (src/plateRecipe.ts, door "edit": in the code since DT364 B,
// not yet behind a button). The DT83 parts (the search, the In place of box, the change line) are the recipe page's own,
// moved into the Plate as they are. Orange: the place tapped. Blue: what is new. Yellow: the note.
// Run: node --import tsx design/boards/shotDT366.cjs a   (then n, which reads what a wrote)
const { chromium } = require("playwright");
const { spawn } = require("node:child_process"); const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../.."); const R = process.env.BOARDS_SHOTS || "/home/claude/boards/dt366"; fs.mkdirSync(R, { recursive: true });
const { plateOfRecipe } = require(path.join(ROOT, "src/plateRecipe.ts"));
const OUT = "outline:3px solid #2a72d9;outline-offset:2px;border-radius:12px", TAP = "outline:3px solid #f0a81c;outline-offset:2px;border-radius:12px";
const NOTE = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px;background:#fff8d6;padding:8px 10px;margin:12px 0;font-size:14px;line-height:1.45;color:#172742;font-family:Nunito,system-ui,sans-serif;font-weight:400;text-align:left;display:block";
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.items = []; seed.feedback = [];
const ref = (id, name, kcal, protein, fats, carbs) => ({ id, name, brand: "", basis: "100g", calories: kcal, protein, fats, carbs, fiber: 0, readyToEat: false, source: "Reference table", notes: "", reviewedAt: "2026-10-01T08:00:00Z" });
// the walkthrough's sarma (tests/flows/recipe-swap.cjs), written with cooked rice, 8 sarmas
const sarma = { id: "sarma", title: "Sarma", savedAt: "2026-10-01T08:00:00Z", makes: { n: 8, unit: "sarmas" }, portion: 219,
  items: [[ref("cab", "Cabbage, raw", 25, 1.3, 0.1, 3.3), 800], [ref("min", "Beef mince, 15 % fat, raw", 215, 18.6, 15, 0), 500], [seed.foods.find((x) => x.name === "Rice, cooked"), 300], [ref("oni", "Onion, raw", 40, 1.1, 0.1, 7.6), 150]].map(([food, g], i) => ({ id: "s" + i, food, grams: g, locked: true })),
  steps: ["Soften the [[i:s0|cabbage]] leaves in hot water.", "Mix the [[i:s1|beef mince]] with the [[i:s2|rice]] and the [[i:s3|onion]].", "Roll the leaves around the filling and simmer for an hour."] };
// a recipe with no steps yet, for Write my own
const bowl = { id: "bowl", title: "Chicken rice bowl", savedAt: "2026-10-02T08:00:00Z", portion: 450, items: [[seed.foods.find((x) => x.name === "Chicken breast, cooked"), 200], [seed.foods.find((x) => x.name === "Rice, cooked"), 250]].map(([food, g], i) => ({ id: "b" + i, food, grams: g, locked: true })), steps: [] };
seed.meals = [sarma, bowl];
const T = "2026-12-13T12:00:00+01:00";
let n = 0; const uid = () => "u" + ++n;
const onPlate = (m) => plateOfRecipe(structuredClone(seed), structuredClone(m), { door: "edit", recipeId: m.id }, uid);
const SEED = (s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
  localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "profile" }));
  localStorage.setItem("chefmealan-region", "munich"); localStorage.setItem("seeded", "1"); };
(async () => {
  const PORT = "3726", U = `http://127.0.0.1:${PORT}`;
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
  const shot = async (p, name, full) => { if (full) await tall(p); await p.screenshot({ path: `${R}/${name}.png` }); console.log(name, p.viewportSize().height); if (full) await p.setViewportSize({ width: p.viewportSize().width, height: 844 }); };
  const mark = (loc, css) => loc.first().evaluate((e, css) => { e.dataset.mk = "1"; e.style.cssText += ";" + css; }, css);
  const unmark = (p) => p.evaluate(() => document.querySelectorAll("[data-mk]").forEach((e) => { e.style.outline = ""; delete e.dataset.mk; }));
  const note = (loc, html, where = "afterend") => loc.first().evaluate((e, [html, css, where]) => { const d = document.createElement("div"); d.dataset.note = "1"; d.style.cssText = css; d.innerHTML = html; e.insertAdjacentElement(where, d); }, [html, NOTE, where]);
  const swipe = async (p, name, dx) => { const row = p.locator(".swipe-fg").filter({ hasText: name }).first(); await row.scrollIntoViewIfNeeded(); const bx = await row.boundingBox();
    const x0 = bx.x + bx.width * 0.5, y = bx.y + bx.height / 2; await p.mouse.move(x0, y); await p.mouse.down(); await p.mouse.move(x0 + dx / 3, y, { steps: 4 }); await p.mouse.move(x0 + dx, y, { steps: 6 }); await p.waitForTimeout(200); };
  const job = process.argv[2] || "a";
  try { let p;
    if (job === "a") {
      // ---- DT366.1 as it is: the recipe page's own edit, the swap (DT83)
      p = await open(seed, "/my-recipes");
      await p.getByText("Sarma", { exact: true }).last().click(); await p.waitForTimeout(900);
      await mark(p.getByRole("button", { name: "Edit recipe" }), TAP); await shot(p, "a-1a", true); await unmark(p);
      await p.getByRole("button", { name: "Edit recipe" }).click(); await p.waitForTimeout(500);
      await mark(p.getByRole("button", { name: "Swap Rice, cooked" }), TAP); await shot(p, "a-1b", true); await unmark(p);
      await p.getByRole("button", { name: "Swap Rice, cooked" }).click(); await p.waitForTimeout(300);
      await p.getByLabel("Search my foods").fill("raw rice"); await p.waitForTimeout(500);
      fs.writeFileSync(`${R}/find.html`, await p.locator(".rq-find").evaluate((e) => e.outerHTML));
      await mark(p.locator(".rq-find-row", { hasText: "Rice, white, raw" }), TAP); await shot(p, "a-1c", true); await unmark(p);
      await p.locator(".rq-find-row", { hasText: "Rice, white, raw" }).click(); await p.waitForTimeout(400);
      const box = p.getByRole("group", { name: "In place of Rice, cooked" });
      fs.writeFileSync(`${R}/box.html`, await box.evaluate((e) => e.outerHTML));
      await mark(box.getByRole("button", { name: /^The same energy/ }), TAP); await shot(p, "a-1d", true); await unmark(p);
      await box.getByRole("button", { name: /^The same energy/ }).click(); await p.waitForTimeout(500);
      fs.writeFileSync(`${R}/change.html`, await p.locator(".rq-change").evaluate((e) => e.outerHTML));
      await shot(p, "a-1e", true);
      // ---- DT366.2 as it is: Remove, then Add right after asks about the removed food's place
      await mark(p.getByRole("button", { name: "Remove Onion, raw" }), TAP); await shot(p, "a-2a", true); await unmark(p);
      await p.getByRole("button", { name: "Remove Onion, raw" }).click(); await p.waitForTimeout(300);
      await mark(p.getByRole("button", { name: "Add a food" }), TAP); await shot(p, "a-2b", true); await unmark(p);
      await p.getByRole("button", { name: "Add a food" }).click(); await p.getByLabel("Search my foods").fill("oats"); await p.waitForTimeout(500);
      await mark(p.locator(".rq-find-row", { hasText: "Oats" }), TAP); await shot(p, "a-2c", true); await unmark(p);
      await p.locator(".rq-find-row", { hasText: "Oats" }).first().click(); await p.waitForTimeout(400);
      const box3 = p.getByRole("group", { name: "In place of Onion, raw" });
      fs.writeFileSync(`${R}/box3.html`, await box3.evaluate((e) => e.outerHTML));
      await shot(p, "a-2d", true);
      await p.context().close();
      // the sarma once the swap is saved, for the new flow's Plate after the swap and its page
      p = await open(seed, "/my-recipes"); await p.getByText("Sarma", { exact: true }).last().click(); await p.waitForTimeout(900);
      await p.getByRole("button", { name: "Edit recipe" }).click(); await p.waitForTimeout(400);
      await p.getByRole("button", { name: "Swap Rice, cooked" }).click(); await p.getByLabel("Search my foods").fill("raw rice"); await p.waitForTimeout(500);
      await p.locator(".rq-find-row", { hasText: "Rice, white, raw" }).click(); await p.waitForTimeout(300);
      await p.getByRole("group", { name: "In place of Rice, cooked" }).getByRole("button", { name: /^The same energy/ }).click(); await p.waitForTimeout(300);
      await p.getByRole("button", { name: "Save changes" }).click(); await p.waitForTimeout(800);
      fs.writeFileSync(`${R}/sarma-after.json`, JSON.stringify(await p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).meals.find((m) => m.id === "sarma"))));
      await p.evaluate(() => window.scrollTo(0, 0)); await shot(p, "n-5f"); await p.context().close();
      // ---- DT366.3 as it is: the Plate while it is Recipe builder (a draft's card opens it); its swap
      const d = { ...structuredClone(sarma), id: "sarma-d", title: "Sarma for Sunday", draft: true, savedAt: "2026-12-12T18:00:00Z" };
      p = await open({ ...seed, meals: [d, ...seed.meals] }, "/my-recipes");
      await mark(p.locator(".recipe-tile-draft"), TAP); await shot(p, "a-3a"); await unmark(p);
      await p.locator(".recipe-tile-draft").first().click(); await p.waitForTimeout(1500);
      await shot(p, "a-3b", true);
      await swipe(p, "Rice", -110); await p.evaluate(() => window.scrollBy(0, -240)); await p.waitForTimeout(200);
      await p.screenshot({ path: `${R}/a-3c.png` }); console.log("a-3c"); await p.mouse.up(); await p.waitForTimeout(700);
      await shot(p, "a-3d"); fs.writeFileSync(`${R}/a-3d.txt`, await p.locator(".sheet").innerText());
      await p.context().close();
      // the same box in German at 360 px, for the fit check of the new screens
      p = await open(seed, "/my-recipes", 360, "de"); await p.locator(".recipe-tile").filter({ hasText: "Sarma" }).first().click(); await p.waitForTimeout(900);
      await p.getByRole("button", { name: "Rezept bearbeiten", exact: true }).click(); await p.waitForTimeout(400);
      await p.locator("button.rq-swap[aria-label*='Rice, cooked']").first().click(); await p.waitForTimeout(300);
      await p.locator(".rq-find input").fill("raw rice"); await p.waitForTimeout(500);
      await p.locator(".rq-find-row", { hasText: "Rice, white, raw" }).click(); await p.waitForTimeout(400);
      fs.writeFileSync(`${R}/box-de.html`, await p.locator("div.rq-swap").evaluate((e) => e.outerHTML));
      await p.locator("div.rq-swap button.pill").first().click(); await p.waitForTimeout(400);
      if (await p.locator(".rq-change").count()) fs.writeFileSync(`${R}/change-de.html`, await p.locator(".rq-change").evaluate((e) => e.outerHTML));
      await p.context().close();
      // ---- DT366.4 as it is: Write my own on a recipe with no steps
      p = await open(seed, "/my-recipes"); await p.getByText("Chicken rice bowl", { exact: true }).last().click(); await p.waitForTimeout(900);
      await mark(p.getByRole("button", { name: "Write my own" }), TAP); await shot(p, "a-4a", true); await unmark(p);
      await p.getByRole("button", { name: "Write my own" }).click(); await p.waitForTimeout(500);
      await shot(p, "a-4b", true); await p.context().close();
    }
    if (job === "n") {
      const find = fs.readFileSync(`${R}/find.html`, "utf8"), box = fs.readFileSync(`${R}/box.html`, "utf8"), change = fs.readFileSync(`${R}/change.html`, "utf8"), box3 = fs.readFileSync(`${R}/box3.html`, "utf8");
      const after = JSON.parse(fs.readFileSync(`${R}/sarma-after.json`, "utf8"));
      // ---- DT366.5 new: Edit recipe opens the Plate; the swap there is DT83's
      p = await open(seed, "/my-recipes"); await p.getByText("Sarma", { exact: true }).last().click(); await p.waitForTimeout(900);
      await mark(p.getByRole("button", { name: "Edit recipe" }), TAP);
      await note(p.getByRole("button", { name: "Edit recipe" }), "<b>New:</b> Edit recipe opens the Plate as Recipe builder, with this recipe. The page's own edit goes.");
      await shot(p, "n-5a", true); await p.context().close();
      p = await open(onPlate(sarma), "/plate");
      const door = p.locator("main p").filter({ hasText: "From My recipes: Sarma" });
      await mark(door, OUT); await note(door, "The edit door's line, written in DT364 and shown now: Save asks to update the recipe or to keep a new one (R4).");
      await p.setViewportSize({ width: 390, height: 1500 }); await swipe(p, "Rice", -110); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
      await p.locator(".swipe").filter({ hasText: "Rice" }).first().evaluate((e, css) => { e.style.cssText += ";" + css; }, TAP);
      await p.screenshot({ path: `${R}/n-5b.png` }); console.log("n-5b"); await p.mouse.up(); await p.waitForTimeout(700);
      await p.setViewportSize({ width: 390, height: 844 }); await unmark(p); await p.evaluate(() => document.querySelectorAll("[data-note]").forEach((e) => e.remove()));
      await p.locator(".swipe").filter({ hasText: "Rice" }).first().evaluate((e) => { e.style.outline = ""; });
      // the sheet: the Plate's own, with the recipe page's search in it (the Plate's list leaves ingredients out, C6)
      const sheetWith = (html, value, text) => p.evaluate(([html, value, text, OUT, NOTE]) => { const s = document.querySelector(".sheet"); [...s.children].slice(1).forEach((c) => c.remove());
        const d = document.createElement("div"); d.innerHTML = html; d.style.cssText = OUT + ";padding:6px;margin-top:8px"; s.appendChild(d); const i = d.querySelector("input"); if (i && value) i.value = value;
        d.querySelectorAll("button[style]").forEach((x) => x.removeAttribute("style"));
        const n = document.createElement("div"); n.style.cssText = NOTE; n.innerHTML = text; s.appendChild(n); }, [html, value, text, OUT, NOTE]);
      await sheetWith(find, "raw rice", "<b>New:</b> while the Plate is Recipe builder, Swap searches every food, raw ones too, as the recipe page did. The list for the plan, sold where you shop, stays for a plate with no steps.");
      await mark(p.locator(".sheet .rq-find-row", { hasText: "Rice, white, raw" }), TAP); await shot(p, "n-5c");
      await sheetWith(box, "", "<b>New on the Plate, DT83 as it is:</b> the same energy or the same weight, both with their grams. The same food raw or cooked leads with the same energy.");
      await mark(p.locator(".sheet .rq-swap button", { hasText: "The same energy" }), TAP);
      await shot(p, "n-5d"); await p.context().close();
      // after the swap: the real Plate with the swapped sarma, and DT83's change line over the foods
      // the Plate settles the recipe first (builder.base), then the swap's result goes in, as a tap would put it
      const ap = plateOfRecipe(structuredClone(seed), structuredClone(after), { door: "edit", recipeId: "sarma" }, uid);
      p = await open(onPlate(sarma), "/plate"); await p.waitForTimeout(600);
      await p.evaluate((ap) => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); s.items = ap.items; s.steps = ap.steps; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); }, ap);
      await p.reload(); await p.waitForTimeout(1600); await p.addStyleTag({ content: "*{user-select:none!important}" });
      await p.locator(".swipe").first().evaluate((e, [html, OUT, NOTE]) => { const d = document.createElement("div"); d.innerHTML = html; const c = d.firstChild; c.style.cssText += ";" + OUT + ";margin:8px 0"; e.insertAdjacentElement("beforebegin", c);
        const n = document.createElement("div"); n.style.cssText = NOTE; n.innerHTML = "<b>New on the Plate:</b> the line says what changed for one sarma, with the Plate's own PD (F9); Undo takes back the last change, in the steps too. More than a fifth apart turns it amber."; c.insertAdjacentElement("afterend", n); }, [change, OUT, NOTE]);
      await mark(p.locator(".swipe").filter({ hasText: "Rice" }), OUT);
      const end = p.getByRole("button", { name: /Update my recipe/ }); if (await end.count()) await mark(end, TAP);
      await shot(p, "n-5e", true); fs.writeFileSync(`${R}/n-5e.txt`, (await p.locator("main").innerText()).slice(-700)); await p.context().close();
      // DT366.5 in German at 360 px: the box in the Plate's sheet, and the change line over the foods
      { const bde = fs.readFileSync(`${R}/box-de.html`, "utf8"), cde = fs.existsSync(`${R}/change-de.html`) ? fs.readFileSync(`${R}/change-de.html`, "utf8") : "";
        p = await open(onPlate(sarma), "/plate", 360, "de");
        await swipe(p, "Rice", -110); await p.mouse.up(); await p.waitForTimeout(700);
        await p.evaluate(([html, OUT]) => { const s = document.querySelector(".sheet"); [...s.children].slice(1).forEach((c) => c.remove()); const d = document.createElement("div"); d.innerHTML = html; d.style.cssText = OUT + ";padding:6px;margin-top:8px"; s.appendChild(d); d.querySelectorAll("button[style]").forEach((x) => x.removeAttribute("style")); }, [bde, OUT]);
        await shot(p, "n-5g");
        fs.writeFileSync(`${R}/fit-de.txt`, JSON.stringify(await p.evaluate(() => [...document.querySelectorAll(".sheet *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").map((e) => e.className))));
        if (cde) { await p.locator(".sheet .link, .sheet button").filter({ hasText: /Abbrechen/ }).first().click().catch(() => {}); await p.keyboard.press("Escape"); await p.goto(U + "/plate"); await p.waitForTimeout(1200);
          await p.locator(".swipe").first().evaluate((e, [html, OUT]) => { const d = document.createElement("div"); d.innerHTML = html; const c = d.firstChild; c.style.cssText += ";" + OUT + ";margin:8px 0"; e.insertAdjacentElement("beforebegin", c); }, [cde, OUT]);
          await p.locator(".rq-change").scrollIntoViewIfNeeded(); await p.evaluate(() => window.scrollBy(0, -120)); await shot(p, "n-5h"); }
        await p.context().close(); }
      // ---- DT366.6 new: Remove, then Add on the Plate; the question does not stop the list
      p = await open(onPlate(sarma), "/plate");
      await p.setViewportSize({ width: 390, height: 1500 }); await swipe(p, "Onion", 110); await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
      await p.locator(".swipe").filter({ hasText: "Onion" }).first().evaluate((e, css) => { e.style.cssText += ";" + css; }, TAP);
      await p.screenshot({ path: `${R}/n-6a.png` }); console.log("n-6a"); await p.mouse.up(); await p.waitForTimeout(800);
      await p.setViewportSize({ width: 390, height: 844 });
      const add = p.getByRole("button", { name: /Add foods/ }); await mark(add, TAP); await shot(p, "n-6b", true); await unmark(p);
      await add.first().click(); await p.waitForTimeout(900);
      const oats = p.locator(".row-food").filter({ hasText: "Oats" }).filter({ has: p.getByRole("button", { name: /Add/ }) }).first();
      const oatsAdd = oats.getByRole("button", { name: /Add/ }).first();
      await mark(oatsAdd, TAP); await shot(p, "n-6c", true); await unmark(p);
      await oatsAdd.click(); await p.waitForTimeout(900);
      // DT83's question, under the oats in the plate's foods; the list stays open (F1)
      await p.locator(".swipe").filter({ hasText: "Oats" }).first().evaluate((e, [html, OUT, NOTE]) => { const d = document.createElement("div"); d.innerHTML = html; const c = d.firstChild; c.style.cssText += ";" + OUT + ";margin:8px 0"; e.insertAdjacentElement("afterend", c);
        const n = document.createElement("div"); n.style.cssText = NOTE; n.innerHTML = "<b>New on the Plate, DT83's question:</b> the oats come on at once, as the Plate puts them now, so + Add stays one tap, the list stays open and the hold selection stays (F1). The question under them sets their place and grams. No, a food of its own empties their grams, and Update my recipe waits for them (DT83). A take-off with ✓ On plate counts as a Remove too."; c.insertAdjacentElement("afterend", n); }, [box3, OUT, NOTE]);
      await p.locator(".swipe").filter({ hasText: "Oats" }).first().evaluate((e, css) => { e.style.cssText += ";" + css; }, OUT);
      await shot(p, "n-6d", true); await p.context().close();
      // ---- DT366.7 new: Write my own opens the Plate with the Steps card open
      p = await open(seed, "/my-recipes"); await p.getByText("Chicken rice bowl", { exact: true }).last().click(); await p.waitForTimeout(900);
      await mark(p.getByRole("button", { name: "Write my own" }), TAP);
      await note(p.getByRole("button", { name: "Write my own" }), "<b>New:</b> Write my own opens the Plate as Recipe builder, with the Steps card open on the first step. The page's own steps editor goes.");
      await shot(p, "n-7a", true); await p.context().close();
      p = await open(onPlate(bowl), "/plate");
      const steps = p.locator(".plate-steps, section").filter({ hasText: "Steps" }).filter({ hasText: "Makes" }).last();
      await mark(steps, OUT); await shot(p, "n-7b", true); await p.context().close();
    }
  } catch (e) { console.log("ERR", e.message.slice(0, 600)); }
  await b.close(); server.kill(); process.exit(0);
})();
