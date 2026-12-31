// DT353 (0.3.195, board DT353, canvas Page 6; Coach Milan, Go 25 November 2026, 17:27). A member's recipe page is for
// deciding: it opens on the recipe as the member wrote it (the PD card for the whole recipe, Foods, the Nutrition table, the
// steps with the recipe's amounts), then What do you do with it?, a note first, then Plan it (my portion for the meal picked),
// Put it on the Plate (my portion for the meal ahead) and Save to My recipes. Plan it stays white, with ⌄ closed and ⌃ open,
// on my own recipe's page too. The members' list is served by a mock: one recipe shared by Sam, an invented name.
// B170 (0.3.196): a shared recipe keeps each food's source, barcode and basic food (AC1, AC3, AC4, AC6, AC7 at the end).
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): What do you do with it?, its note and Put it on the Plate left the page of a member's recipe too (AC10, mine or from Others): the Plate's own Plan block stands over the PD card, and Save to My recipes stays at the end. A slot that holds a meal takes this one as one more dish, so nothing is asked about first. AC8, my portion for the meal ahead on the Plate, went with the button.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(__dirname, "seed.json"), "utf8")); seed.items = [];
const fd = (name, calories, protein, carbs, fats, fiber) => ({ name, brand: "", calories, protein, carbs, fats, fiber, readyToEat: false });
const items = [{ id: "a", grams: 250, part: "Filling", food: fd("Körniger Frischkäse Tworog 2,5% Fett", 100, 12, 3, 4.5, 0) }, { id: "d", grams: 122, part: "Filling", food: fd("Eggs", 143, 12.6, 0.7, 9.5, 0) },
  { id: "h", grams: 150, part: "Filling", food: fd("Feta Leicht", 180, 17, 1, 12, 0) }, { id: "b", grams: 375, part: "Base", food: fd("Frischer Blätterteig", 400, 6, 36, 25, 1.5) }];
const tok = (id, n) => `[[i:${id}|${n}]]`;
const shared = { id: "s-burek", title: "Lazy Burek", items, steps: [`Mix ${tok("a", "körniger frischkäse tworog")}, ${tok("d", "eggs")} and ${tok("h", "feta leicht")}.`, `Lay out ${tok("b", "frischer blätterteig")} and bake at 200 °C for 25 minutes.`],
  kitchen: "Balkan", name: "Sam", cover: null, coverKind: "drawn", sharedAt: "2026-11-24T18:00:00Z", updatedAt: "2026-11-24T18:00:00Z", made: 2 };
const own = { id: "m-own", title: "Skyr cup", items: [{ id: "x", food: { ...seed.foods.find((f) => f.id === "f-skyr") }, grams: 250, locked: false }], portion: 250, savedAt: "2026-11-23T16:00:00Z", steps: ["Spoon it into a bowl."] };
const PORT = "3619", U = `http://127.0.0.1:${PORT}`;
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, timezoneId: "Europe/Berlin" }); const p = await ctx.newPage(); p.on("pageerror", (e) => errs.push(e.message));
  await p.clock.setFixedTime(new Date("2026-11-25T16:30:00+01:00"));
  await p.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
    localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
    localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z" }));
    localStorage.setItem("seeded", "1"); }, { ...seed, meals: [own], feedback: [] });
  await require("./adult.cjs")(p);
  await p.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
  await p.route("**/api/members**", (r) => r.request().method() === "GET" ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ recipes: [shared] }) }) : r.fulfill({ status: 200, contentType: "application/json", body: "{}" }));
  const txt = async (loc) => ((await loc.count()) ? (await loc.first().innerText()).replace(/\s+/g, " ").trim() : "");
  const openShared = async () => { await p.goto(U + "/"); await p.waitForTimeout(1500); await p.locator("nav button").filter({ hasText: "Recipes" }).click(); await p.waitForTimeout(1500);
    await require("./source.cjs")(p, "Others"); // DT346 (0.3.210): a member's recipe is in Others (changed by DT363 (0.4.0): Source in the filter panel)
    await p.locator(".recipe-tile").filter({ hasText: "Lazy Burek" }).first().click(); await p.waitForTimeout(900); };
  // B170 (0.3.196, board B170, canvas Page 6; Coach Milan, Go 25 November 2026, 20:01): a shared recipe keeps each food's source,
  // barcode and basic food; what members get is what the app's own sharedOf and cleanShared make of Sam's recipe. I have my own
  // Frischer Blätterteig, another pack (another barcode, 330 kcal).
  const M = require("../../src/members.ts");
  const pk = (id, name, calories, protein, carbs, fats, fiber, barcode) => ({ id, name, brand: "", calories, protein, carbs, fats, fiber, basis: "100g", source: "label", notes: "", reviewedAt: "2026-11-20T10:00:00Z", readyToEat: false, ...(barcode ? { barcode } : {}) });
  const samMeal = { id: "m-sam", title: "Lazy Burek", portion: 897, savedAt: "2026-11-24T17:00:00Z", items: [
    { id: "a", grams: 250, part: "Filling", locked: false, food: pk("s1", "Körniger Frischkäse Tworog 2,5% Fett", 100, 12, 3, 4.5, 0, "4000000000011") },
    { id: "d", grams: 122, part: "Filling", locked: false, food: { ...pk("s2", "Eggs", 143, 12.6, 0.7, 9.5, 0), source: "Reference table", refId: "egg-whole" } },
    { id: "h", grams: 150, part: "Filling", locked: false, food: pk("s3", "Feta Leicht", 180, 17, 1, 12, 0, "4000000000028") },
    { id: "b", grams: 375, part: "Base", locked: false, food: pk("s4", "Frischer Blätterteig", 400, 6, 36, 25, 1.5, "4000000000035") }],
    steps: [`Mix ${tok("a", "Körniger Frischkäse Tworog 2,5% Fett")}, ${tok("d", "eggs")} and ${tok("h", "Feta Leicht")}.`, `Lay out ${tok("b", "Frischer Blätterteig")} and bake at 200 °C for 25 minutes.`] };
  const myTeig = { ...pk("f-teig", "Frischer Blätterteig", 330, 5, 32, 19, 1.5, "4000000000042"), icon: "🥐" };
  const b170 = async () => {
    const got = M.cleanShared(JSON.parse(JSON.stringify(M.sharedOf(samMeal, "Balkan"))));
    const sh = { ...got, id: "s-sam", name: "Sam", cover: null, coverKind: "drawn", sharedAt: "2026-11-24T18:00:00Z", updatedAt: "2026-11-24T18:00:00Z", made: 0 };
    const c2 = await b.newContext({ viewport: { width: 390, height: 900 }, timezoneId: "Europe/Berlin" }); const q = await c2.newPage(); q.on("pageerror", (e) => errs.push(e.message));
    await q.clock.setFixedTime(new Date("2026-11-25T19:30:00+01:00"));
    await q.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z" }));
      localStorage.setItem("seeded", "1"); }, { ...seed, foods: [...seed.foods, myTeig], meals: [], feedback: [] });
    await require("./adult.cjs")(q);
    await q.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await q.route("**/api/members**", (r) => r.request().method() === "GET" ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ recipes: [sh] }) }) : r.fulfill({ status: 200, contentType: "application/json", body: "{}" }));
    const st = () => q.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
    const openSam = async () => { await q.goto(U + "/"); await q.waitForTimeout(1500); await q.locator("nav button").filter({ hasText: "Recipes" }).click(); await q.waitForTimeout(1500);
      await require("./source.cjs")(q, "Others"); // DT346: in Others (changed by DT363 (0.4.0))
      await q.locator(".recipe-tile").filter({ hasText: "Lazy Burek" }).first().click(); await q.waitForTimeout(900); };
    ok(got.items[3].food.barcode === "4000000000035" && got.items[3].food.source === "label" && got.items[1].food.refId === "egg-whole" && got.items[3].food.notes === undefined, "B170 AC1: members get the pack's source and barcode and the eggs' basic food");
    await openSam();
    const s1 = await txt(q.locator("section.rq-steps .rp-steps li").first());
    ok(/Mix 250 g Körniger Frischkäse Tworog 2,5% Fett, 2 eggs \(L\) and 150 g Feta Leicht/.test(s1) && /2,194/.test(await txt(q.locator(".rq-readout .rd-rows"))), "B170 AC3: packs as printed in Members, 2,194 kcal: " + s1);
    await q.locator("section.rq-actions").getByRole("button", { name: "Save to My recipes" }).click(); await q.waitForTimeout(1200);
    let s = await st(); const copy = s.meals.find((m) => m.title === "Lazy Burek");
    const kcal = Math.round(copy.items.reduce((n, i) => n + (i.grams * i.food.calories) / 100, 0));
    const teigs = s.foods.filter((f) => f.name === "Frischer Blätterteig").map((f) => f.barcode).sort();
    ok(kcal === 2194 && JSON.stringify(teigs) === JSON.stringify(["4000000000035", "4000000000042"]), `B170 AC4: my copy keeps Sam's pack, ${kcal} kcal; my foods hold both packs: ${teigs.join(", ")}`);
    await q.goto(U + "/my-recipes/" + copy.id); await q.waitForTimeout(1500);
    ok(/Lay out 375 g Frischer Blätterteig/.test(await txt(q.locator("section.rq-steps .rp-steps"))) && /Körniger Frischkäse Tworog/.test(await txt(q.locator("section.rq-steps .rp-steps"))), "B170 AC4: my copy's steps name the packs as printed");
    // B170 AC6, changed by DT385: my copy goes on the Plate from a slot of Today
    await q.goto(U + "/my-recipes/" + copy.id); await q.waitForTimeout(1500); await require("./on-plate.cjs")(q);
    s = await st(); const onPlate = s.items.find((i) => i.food.name === "Frischer Blätterteig");
    ok(onPlate && onPlate.food.calories === 400 && onPlate.food.barcode === "4000000000035" && s.foods.filter((f) => f.name === "Frischer Blätterteig").length === 2, "B170 AC6: the Plate holds Sam's pack, 400 kcal per 100 g, and no third pack is added");
    await c2.close();
  };
  // AC7: a recipe I shared before this release goes once more, with the new fields, the first time I open Recipes
  const b170old = async () => {
    const now = JSON.parse(JSON.stringify(M.sharedOf(samMeal, "Balkan")));
    const before = { ...now, items: now.items.map((i) => ({ ...i, food: Object.fromEntries(Object.entries(i.food).filter(([k]) => !["source", "barcode", "refId"].includes(k))) })) };
    const mineShared = { ...samMeal, members: { id: "s-old", at: "2026-11-20T10:00:00Z", named: false, kitchen: "Balkan", sent: M.contentSig(before) } };
    const c3 = await b.newContext({ viewport: { width: 390, height: 900 }, timezoneId: "Europe/Berlin" }); const q = await c3.newPage(); q.on("pageerror", (e) => errs.push(e.message));
    await q.clock.setFixedTime(new Date("2026-11-25T19:30:00+01:00"));
    await q.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z" }));
      localStorage.setItem("seeded", "1"); }, { ...seed, meals: [mineShared], feedback: [] });
    await require("./adult.cjs")(q);
    const posts = [];
    await q.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await q.route("**/api/members**", (r) => { if (r.request().method() === "POST") { posts.push(JSON.parse(r.request().postData() || "{}")); return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ id: "s-old", sharedAt: "2026-11-20T10:00:00Z", made: 0 }) }); }
      return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ recipes: [] }) }); });
    const recipesTab = async () => { await q.goto(U + "/"); await q.waitForTimeout(1500); await q.locator("nav button").filter({ hasText: "Recipes" }).click(); await q.waitForTimeout(2000); };
    await recipesTab();
    const sent = posts.filter((x) => x.id === "s-old");
    ok(sent.length === 1 && sent[0].recipe.items[3].food.barcode === "4000000000035" && sent[0].recipe.items[3].food.source === "label", `B170 AC7: an old share goes once more, with the barcode and source (${sent.length} sent)`);
    await recipesTab();
    ok(posts.filter((x) => x.id === "s-old").length === 1, "B170 AC7: opening Recipes again sends nothing");
    await c3.close();
  };
  try {
    await openShared();
    const card = p.locator(".rq-readout").first();
    const rows = await txt(card.locator(".rd-rows"));
    ok(/The whole recipe/.test(await txt(card.locator(".readout-top"))) && /2,194/.test(rows) && /897/.test(rows) && /93/.test(rows) && /4\.3/.test(await txt(card.locator(".pd-num > b"))), "DT353 AC1: the PD card is the whole recipe: " + rows);
    { const { look, say, level } = require("./pd-level.cjs"), l = await look(p, card); ok(level(l) && parseFloat(l.radius) > 10, "B184 AC6: a member's recipe: " + say(l)); }
    const g = await p.locator("section.rq-foods .rq-food b").allTextContents();
    ok(JSON.stringify(g.map((x) => x.trim())) === JSON.stringify(["250 g", "122 g", "150 g", "375 g"]) && await p.locator(".mb-yours, .rp-stats").count() === 0, "DT353 AC1: Foods as written, no Your dinner line, no three tiles: " + g.join(", "));
    // DT406 (0.4.41, AC7): each part ends with its total, with its table under it, and By part is gone
    const sums = await p.locator("section.rq-foods .pt-sum").allTextContents(); ok(sums.length === 2 && /522 g$/.test(sums[0]) && /375 g$/.test(sums[1]) && !/By part/.test(await txt(p.locator("main"))), "DT406 AC7: a member's recipe: the total of each part, no By part: " + sums.join(" | "));
    await p.locator(".rq-foods .pt-go").first().click(); await p.waitForTimeout(300); ok(/Weight, g522/.test((await txt(p.locator(".rq-foods .pt-total .nut"))).replace(/\s+/g, " ").replace(/, g /, ", g")), "DT406 AC7: Nutrition opens its table"); await p.locator(".rq-foods .pt-go").first().click();
    await card.locator(".letters-row").click(); await p.waitForTimeout(400);
    const total = await txt(p.locator(".rq-readout + .nt .nt-total"));
    ok(await card.locator(".nt").count() === 0 && /897/.test(total) && /2,194/.test(total), "DT353 AC2: the numbers open under the card: " + total);
    await card.locator(".letters-row").click(); await p.waitForTimeout(300);
    const head = await txt(p.locator("section.nt-card .nt-row.nt-th"));
    ok(/ALL/.test(head) && /897 g/.test(head) && /100 G/i.test(head), "DT353 AC3: the Nutrition table shows ALL 897 g and 100 g: " + head);
    const s1 = await txt(p.locator(".rp-steps li").first());
    ok(/250 g/.test(s1) && /2 eggs/.test(s1) && /150 g/.test(s1), "DT353 AC4: step 1 with the recipe's amounts: " + s1);
    const act = p.locator("section.rq-actions"), plan = p.locator(".rq .plan-block");
    const btns = (await act.getByRole("button").allTextContents()).map((t) => t.trim());
    ok(JSON.stringify(btns) === JSON.stringify(["Save to My recipes"]) && !/What do you do with it\?/.test(await txt(p.locator("main"))) && !(await p.getByRole("button", { name: /^(Make it|Keep in mine|Put it on the Plate)$/ }).count()), "DT353 AC5, changed by DT385 AC10: Save to My recipes at the end, with no Put it on the Plate: " + btns.join(", "));
    ok(await plan.count() === 1 && !/is-set/.test(await plan.getAttribute("class")) && await plan.evaluate((e) => !!(e.compareDocumentPosition(document.querySelector(".rq-readout")) & Node.DOCUMENT_POSITION_FOLLOWING)), "DT385 AC10: the Plate's own Plan block over the PD card, on a member's recipe");
    const plateWas = await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem("platemate-pilot-v1")).items));
    await plan.click(); await p.waitForTimeout(500);
    ok(await p.locator(".meal-sheet .pcal").count() === 1, "DT385 AC10: Plan it opens the Plate's own sheet, the days and time slots");
    await p.locator(".meal-sheet .pcal-row").filter({ hasText: /Dinner/ }).first().click(); await p.waitForTimeout(500);
    await p.locator(".meal-sheet .meal-sheet-done button").click(); await p.waitForTimeout(500);
    const din = Object.values(await p.evaluate(() => JSON.parse(localStorage.getItem("chefmealan-planned") || "{}")["2026-11-25"] || {})).find((m) => m && m.title === "Lazy Burek");
    ok(din && din.kcal === 733 && Math.round(din.portion) === 300, "DT353 AC6, AC7: my dinner portion, 300 g and 733 kcal, is in Wednesday's dinner: " + JSON.stringify(din && { kcal: din.kcal, portion: din.portion }));
    ok(await p.locator(".rq").count() === 1 && await p.locator(".rq .plan-block.is-set").count() === 1 && /Dinner/.test(await txt(plan)), "DT385 AC10: Done keeps me on the page with the Plan block filled: " + await txt(plan));
    ok(await p.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem("platemate-pilot-v1")).items)) === plateWas, "DT385 AC10: the Plate is not touched");
    // AC9: Save to My recipes
    await openShared();
    await p.locator("section.rq-actions").getByRole("button", { name: "Save to My recipes" }).click(); await p.waitForTimeout(1200);
    const mine = await p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).meals.map((m) => m.title));
    ok(mine.includes("Lazy Burek"), "DT353 AC9: a copy is in Mine: " + mine.join(", "));
    // AC10 on my own recipe's page
    await p.goto(U + "/my-recipes/m-own"); await p.waitForTimeout(1500);
    ok(await p.locator(".rq .plan-block").count() === 1 && await p.locator("section.rq-actions").count() === 0, "DT353 AC10, changed by DT385: my own recipe's page has the same Plan block");
    await b170(); await b170old();
    ok(errs.length === 0, "no page errors" + (errs.length ? ": " + errs.join(" | ") : ""));
  } catch (e) { ok(false, "ran to the end: " + e.message.split("\n")[0]); }
  await b.close(); server.kill();
  console.log(fail ? `${fail} failed` : "all passed"); process.exit(fail ? 1 : 0);
})();
