// JOURNEY (0.2.105 and 0.2.106, boards Stories72 and Stories74, DT126 and DT126c; Milan 25 October 13:48 to 15:12): Recipes
// is one list under one bar, no tabs. One search over the title, the foods (in any of the pilot's languages) and the cook;
// Made by and Kitchen as drop-downs with counts (Made by gave way to two lists, My recipes and Others, in DT346, 0.3.210); chips that stack; a sort; the line that says what is shown of what. Idle,
// the list is grouped by who made it, two rows per group and a line for the rest. A recipe shared without a name is found
// by the search and counted under A member without a name; a recipe of yours shared without your name says so on its tile.
const { chromium } = require("playwright");
const path = require("node:path"); const S = { MAIN: path.resolve(__dirname, "../..") };
const { spawn } = require("node:child_process"); const fs = require("node:fs");
const seed = JSON.parse(fs.readFileSync(S.MAIN + "/tests/flows/seed.json", "utf8"));
const F = (re) => seed.foods.find((f) => re.test(f.name));
const meal = (id, title, parts, n, extra = {}) => { const items = parts.map(([f, g], k) => ({ id: `${id}${k}`, food: F(f), grams: g, locked: true })); const w = items.reduce((s, i) => s + i.grams, 0); return { id, title, items, portion: Math.round(w / n), savedAt: `2026-10-2${id.slice(1)}T10:00:00Z`, ...extra }; };
const crepes = meal("m1", "DaaM good protein crêpes", [[/^Eggs/, 240], [/^Milk/, 500], [/^Oats/, 120], [/^Whey/, 60]], 4, { steps: ["Blend.", "Fry thin."], kitchen: "Balkan" });
const pudding = meal("m2", "Chocolate quark pudding", [[/^Quark/, 250], [/^Whey/, 25], [/^Nutella/, 15], [/^Milk/, 50]], 1, { members: { id: "x1", kitchen: null, named: false, sent: "" } });
const coachQ = meal("m5", "Quark bowl, berries", [[/^Quark/, 300], [/^Whey/, 20], [/^Apple/, 100]], 1, { from: "coach" });
const sarma = meal("m3", "Sarma", [[/chicken/i, 800], [/^Rice/, 1200], [/^Oats/, 200]], 8, { steps: ["Roll.", "Simmer two hours."], kitchen: "Balkan" });
const quark = meal("m4", "Quark with apple", [[/^Quark/, 250], [/^Apple/, 150]], 1);
seed.items = []; seed.meals = [crepes, sarma, pudding, quark, coachQ]; seed.feedback = [];
seed.goals = { ...seed.goals, calories: 2750, protein: 180, fats: 90, carbs: 300 };
const it = (name, grams, calories, protein, fats, carbs) => ({ id: name.slice(0, 6) + grams, grams, food: { name, brand: "", calories, protein, fats, carbs, fiber: 0, readyToEat: true } });
const R = (id, title, name, kitchen, items, steps, sharedAt, made, mine = false) => ({ id, title, name, kitchen, items, steps, sharedAt, updatedAt: sharedAt, made, mine, cover: null, coverKind: "drawn" });
const SHARED = [
  R("s1", "Protein first", "Goran", "Mediterranean", [it("Chicken breast, raw", 600, 120, 22.5, 2.6, 0), it("Rice, cooked", 400, 130, 2.7, 0.3, 28), it("Greek yoghurt", 200, 59, 10, 0.4, 3.6)], ["Grill.", "Serve."], "2026-10-23T18:00:00Z", 2),
  R("s2", "Tuna salata", "", null, [it("Tunina v oljčnem olju", 160, 190, 25, 10, 0), it("Greek yoghurt", 200, 59, 10, 0.4, 3.6), it("Apple", 150, 52, 0.3, 0.2, 14), it("Red onion", 57, 40, 1.1, 0.1, 9)], ["Drain.", "Mix."], "2026-10-23T19:30:00Z", 1),
  R("s3", "Sarma", "Vesna", "Balkan", [it("Beef mince, raw", 500, 215, 18.6, 15, 0), it("Rice, raw", 200, 360, 6.6, 0.6, 79), it("Sauerkraut leaves", 600, 19, 0.9, 0.1, 4)], ["Roll.", "Simmer two hours."], "2026-10-22T12:00:00Z", 3),
  R("s4", "Nina's chicken stir fry", "Nina", "Asian", [it("Chicken breast, raw", 400, 120, 22.5, 2.6, 0), it("Rice, cooked", 400, 130, 2.7, 0.3, 28)], ["Fry hot and fast."], "2026-10-21T12:00:00Z", 0),
  R("s5", "Overnight oats with skyr", "", null, [it("Oats", 60, 372, 13.5, 7, 58.7), it("Skyr, natural", 200, 63, 11, 0.2, 4)], ["Mix and leave overnight."], "2026-10-20T12:00:00Z", 4),
];
const PORT = 3268, U = `http://127.0.0.1:${PORT}`;
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: S.MAIN, env: { ...process.env, NODE_ENV: "production", PORT: String(PORT), GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const fails = []; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails.push(m); };
  const errors = [];
  const open = async (list) => {
    const page = await b.newPage({ viewport: { width: 390, height: 1400 } });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.clock.setFixedTime(new Date("2026-10-25T12:00:00"));
    await page.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-12T08:00:00Z", source: "exact" }));
      localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, kitchens: ["Balkan", "Mediterranean"], plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: { weekdays: "work", hours: "fixed", move: "sitting", meals: 3 } }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-05T08:00:00Z", consentBodyAt: "2026-10-05T08:00:00Z", declaredAt: "2026-10-05T08:00:00Z" }));
      localStorage.setItem("seeded", "1"); }, seed);
    await require("./adult.cjs")(page);
    await page.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await page.route("**/api/members", (r) => r.request().method() === "GET" ? r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ owner: false, recipes: list }) }) : r.continue());
    await page.goto(U + "/my-recipes"); await page.waitForTimeout(1200);
    return page;
  };
  const titles = (page) => page.locator(".recipe-tile .tile-name").allTextContents();
  // changed by DT363 (0.4.0, board Stories319): one list, no groups, no count line, no list chips, no Sort chip, no Filters
  // chip. The filter icon next to the search opens one panel: Source (All, My recipes, Others, My meals), Sort, then the filters
  // of DT347. The icon's label says how many are on. B164's Show all button went with the groups.
  const SRC = require("./source.cjs");
  const panel = async (page) => { await SRC.open(page); return page.locator("#rb-filters"); };
  const closePanel = async (page) => { if (await page.locator("#rb-filters").count()) await SRC.show(page); };
  const filt = async (page, name) => { await (await panel(page)).getByRole("button", { name, exact: true }).click(); await page.waitForTimeout(300); await closePanel(page); };
  const sortBy = (page, name) => SRC.sort(page, name);
  const toList = (page, i) => SRC(page, i);
  const nOn = async (page) => Number(((await page.locator(".rb-filter-icon").getAttribute("aria-label")) || "").match(/(\d+) on$/)?.[1] ?? 0);
  const clearAll = async (page) => { await panel(page); await page.locator("#rb-filters").getByRole("button", { name: "Clear all" }).click(); await page.waitForTimeout(300); await closePanel(page); };
  const section = (page, title) => page.evaluate((title) => { const out = []; let on = false; for (const el of document.querySelectorAll("#rb-filters > *")) { if (el.classList.contains("rb-sheet-title")) { on = el.textContent.trim() === title; continue; } if (on && el.classList.contains("rb-line")) out.push(el.textContent.replace(/\s+/g, " ").trim()); } return out; }, title);
  const lists = async (page) => { const was = await page.locator("#rb-filters").count(); await panel(page); const t = await section(page, (await page.locator("#rb-filters .rb-sheet-title").first().textContent()).trim()); if (!was) { await page.locator(".rb-filter-icon").click(); await page.waitForTimeout(200); } return t; };
  // idle: no tabs, one bar, one list
  let page = await open(SHARED);
  ok(await page.getByRole("tab").count() === 0 && await page.locator(".rb").count() === 1, "DT126c: no tabs; one bar on top of Recipes");
  ok((await lists(page)).join(" | ") === "All10 | My recipes4 | Others6 | My meals0", "DT346 AC1, changed by DT363: Source with the lists and their numbers: " + (await lists(page)).join(" | "));
  ok(await page.locator(".rc-group-title").count() === 0 && (await titles(page)).length === 10 && await page.locator(".rc-more").count() === 0 && await page.locator(".rb-count").count() === 0, "DT363 AC1: one list, idle: all ten, no heading, no Show all, no count line");
  await toList(page, "Others");
  ok(await page.locator(".rc-group-title").count() === 0 && (await titles(page)).length === 6 && await nOn(page) === 1, "DT363: Others: the coach's one and the members' five, one list; the filter icon says one is on");
  ok(/is about|Set your goal|planned in full/.test(await page.locator(".rc-lead").first().textContent({ timeout: 3000 }).catch(() => "")), "DT126c: with members' recipes the list says your portion for the meal ahead: " + await page.locator(".rc-lead").first().textContent({ timeout: 1000 }).catch(() => "(none)"));
  // the search
  await clearAll(page);
  await page.getByLabel("Search recipes").fill("tuna"); await page.waitForTimeout(400);
  ok((await titles(page)).join() === "Tuna salata", "DT126: tuna finds Tuna salata by its food, in Slovenian: " + (await titles(page)).join());
  ok(/shared by a member/.test(await page.locator(".recipe-tile").first().textContent()), "DT126: shared without a name, it says shared by a member");
  await page.getByLabel("Search recipes").fill("vesna"); await page.waitForTimeout(400);
  ok((await titles(page)).join() === "Sarma", "DT126: the cook's name finds her recipe");
  await page.getByLabel("Search recipes").fill("quark"); await page.waitForTimeout(400);
  await toList(page, "Others");
  ok((await titles(page)).join() === "Quark bowl, berries", "DT126c and DT346: quark in Others: the coach's one");
  await toList(page, "My recipes");
  ok((await titles(page)).sort().join() === "Chocolate quark pudding,Quark with apple" && (await page.getByLabel("Search recipes").inputValue()) === "quark", "DT346: the search stays when the Source changes: quark in My recipes, two");
  ok(/Shared with members, without your name/.test(await page.locator(".recipe-tile").filter({ hasText: "Chocolate quark pudding" }).textContent()), "DT126c: your recipe shared without your name says so on its tile");
  await page.getByLabel("Clear the search").click(); await page.waitForTimeout(300);
  // the address: made=coach opens Others, and My recipes clears it
  await page.goto(U + "/my-recipes?made=coach"); await page.waitForTimeout(1200);
  ok((await titles(page)).join() === "Quark bowl, berries" && /^Others/.test(await SRC.on(page)) && await nOn(page) === 2, "DT346: an address with made=coach opens Others with the coach's recipes; the icon counts it");
  await toList(page, "My recipes");
  ok(!/made=/.test(page.url()) && (await titles(page)).length === 4, "DT346: My recipes clears it from the address");
  // filters stack; the icon counts them
  await toList(page, "Others");
  await filt(page, "Fits my day");
  ok(!(await titles(page)).includes("Sarma") && await nOn(page) === 2, "DT126: Fits my day drops Vesna's sarma, PD 5.9 under your 6.5");
  await toList(page, "My recipes");
  ok((await titles(page)).includes("Sarma") && await nOn(page) === 2, "DT126: your own sarma stays, and the filter stays when the Source changes");
  await toList(page, "Others");
  await filt(page, "No cooking");
  const nc = await titles(page);
  ok(!nc.includes("Protein first") && !nc.includes("Nina's chicken stir fry") && nc.includes("Tuna salata") && await nOn(page) === 3, "DT126: No cooking stacks on it, and the icon counts both and the Source");
  await clearAll(page);
  ok((await titles(page)).length === 10 && await nOn(page) === 0 && /^All/.test(await SRC.on(page)), "DT126 and DT363: Clear all brings the idle list back, All");
  // the sort, in Others
  await toList(page, "Others");
  await sortBy(page, "Highest PD");
  const byPd = (await titles(page)).filter((t) => t !== "Quark bowl, berries");
  ok(byPd[0] === "Protein first" && byPd[1] === "Tuna salata" && byPd[4] === "Sarma", "DT126: Highest PD among the members: Protein first, Tuna salata, ... Sarma last: " + byPd.join(" | "));
  await sortBy(page, "Most made");
  ok((await titles(page))[0] === "Overnight oats with skyr", "DT126: Most made puts the oats, made 4 times, first");
  await panel(page);
  ok((await section(page, "Kitchen")).join(",") === "All kitchens6,Asian1,Balkan1,Mediterranean1", "DT126: Kitchen: one line per kitchen with its count, over the rows the other filters leave: " + (await section(page, "Kitchen")).join(","));
  await page.locator("#rb-filters .rb-line").filter({ hasText: "Balkan" }).click(); await page.waitForTimeout(300); await closePanel(page);
  ok((await titles(page)).join() === "Sarma" && await nOn(page) === 2, "DT126 and DT347: the pick filters, and the icon counts it");
  await clearAll(page);
  // the filters on mine: With my foods
  await toList(page, "My recipes");
  await filt(page, "With my foods");
  ok((await titles(page)).includes("Chocolate quark pudding") && await nOn(page) === 2, "DT126: With my foods keeps the recipes whose every food is in your list");
  await page.close();

  // as the cook sees it: his own shared recipes are not repeated under members
  const MINE = SHARED.map((r) => (r.id === "s1" || r.id === "s2" ? { ...r, mine: true } : r));
  page = await open(MINE);
  ok((await lists(page)).join(" | ") === "All8 | My recipes4 | Others4 | My meals0", "DT126c: a recipe of yours shared with members is one row, in My recipes: " + (await lists(page)).join(" | "));
  await toList(page, "Others");
  ok((await titles(page)).length === 4, "DT126c: Others holds the coach's one and the members' other three");
  await page.close();

  // DT347 (0.3.199), changed by DT363 (0.4.0): the bar is the search and the filter icon; the panel holds Source, Sort and the filters
  { const q = await open(SHARED); const R = q.locator(".rb");
    const ic = await R.locator(".rb-filter-icon").evaluate((e) => { const r = e.getBoundingClientRect(), s = document.querySelector(".rb-search").getBoundingClientRect(); return { h: Math.round(r.height), w: Math.round(r.width), row: Math.abs(r.top + r.height / 2 - (s.top + s.height / 2)) < 2 }; });
    ok(ic.h >= 44 && ic.w >= 44 && ic.row && await R.locator(".rb-sort-chip, .rb-filters-chip").count() === 0 && !(await R.getByRole("button", { name: "Fits my day" }).count()), "DT363 AC2: the filter icon, 44 px, beside the search; no Sort or Filters chip: " + JSON.stringify(ic));
    await toList(q, "My recipes");
    ok((await titles(q))[0] === "Quark with apple", "DT347 AC2: Newest by default: my newest recipe, saved 24 October, leads My recipes: " + (await titles(q)).join(" | "));
    await panel(q);
    const sorts = await section(q, "Sort");
    ok(sorts.join(",") === "Newest,For your day,Most made,Highest PD,Quickest,A to Z" && /on/.test(await q.locator("#rb-filters .rb-sort").first().getAttribute("class")), "DT347 AC3, changed by DT363: six sorts in the panel, Newest first and chosen: " + sorts.join(","));
    await q.locator("#rb-filters .rb-sort").filter({ hasText: "Highest PD" }).click(); await q.waitForTimeout(300);
    ok(/on/.test(await q.locator("#rb-filters .rb-sort").filter({ hasText: "Highest PD" }).getAttribute("class")), "DT347 AC3: a tap picks Highest PD");
    const heads = (await q.locator("#rb-filters .rb-sheet-title").allTextContents()).map((x) => x.trim());
    const hstyle = await q.locator("#rb-filters .rb-sheet-title").first().evaluate((e) => getComputedStyle(e).fontSize);
    ok(heads.join(",") === "Source,Sort,Kitchen,Meal,PD,For me" && hstyle === "18px" && /Show 4 recipes/.test(await q.locator("#rb-filters .rb-panel-actions").textContent()), "DT347 AC4 and DT363 AC3: the panel: Source, Sort, Kitchen, Meal, PD, For me as 18 px headings, Show 4 recipes: " + heads.join(","));
    ok((await section(q, "PD")).join(",").startsWith("Any PD,PD under 4,PD 4 to 6") && (await section(q, "PD")).join(",").includes("PD 8 and more"), "DT347 AC6: PD by ranges: " + (await section(q, "PD")).join(","));
    ok((await section(q, "For me")).join(",") === "Fits my day,No cooking,With my foods", "DT347 AC4: For me holds the three, as rows");
    await q.locator("#rb-filters").getByRole("button", { name: "No cooking", exact: true }).click(); await q.waitForTimeout(300);
    await q.locator("#rb-filters").getByRole("button", { name: "With my foods", exact: true }).click(); await q.waitForTimeout(300);
    const show = (await q.locator("#rb-filters .rb-panel-actions .pill-primary").textContent()).trim();
    await q.locator("#rb-filters .rb-panel-actions .pill-primary").click(); await q.waitForTimeout(300);
    ok(/^Show \d+ recipes?$/.test(show) && !(await q.locator("#rb-filters").count()) && await nOn(q) === 3, `DT347 AC5: ${show} closes the panel; the icon says 3 on (My recipes and the two)`);
    await clearAll(q);
    await toList(q, "Others");
    await panel(q);
    await q.locator("#rb-filters .rb-line").filter({ hasText: /^PD 4 to 6/ }).click(); await q.waitForTimeout(300);
    await closePanel(q);
    ok(await nOn(q) === 2 && (await q.locator(".recipe-tile").count()) >= 1, "DT347 AC6: PD 4 to 6 filters the list and the icon counts it");
    await q.close(); }
  for (const [lang, want] of [["sr-Latn", "Moji recepti4 | Od drugih6 | Moji obroci0"], ["de", "Meine Rezepte4 | Andere6 | Meine Mahlzeiten0"]]) {
    const q = await open(SHARED); await q.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await q.reload(); await q.waitForTimeout(1500);
    await panel(q);
    const heads = (await q.locator("#rb-filters .rb-sheet-title").allTextContents()).map((x) => x.trim()); const show = (await q.locator("#rb-filters .rb-panel-actions .pill-primary").textContent()).trim();
    const ls = (await q.locator("#rb-filters .rb-source").allTextContents()).map((x) => x.replace(/\s+/g, " ").trim()).slice(1).join(" | ");
    const fits = await q.locator("#rb-filters .rb-line").evaluateAll((bs) => bs.every((x) => x.getBoundingClientRect().right <= innerWidth && x.scrollWidth <= x.clientWidth + 1));
    ok(heads.length === 6 && !heads.includes("Source") && !/Show/.test(show) && fits, `DT347 AC8 and DT363 AC8 ${lang}: ${heads.join(", ")} / ${show}; every line fits`);
    ok(ls === want, `DT346 ${lang}: the lists in Source, ${ls}`);
    await q.close();
  }
  ok(errors.length === 0, "no page errors" + (errors.length ? ": " + errors.join(" | ") : ""));
  await b.close(); server.kill();
  if (fails.length) { console.log(`${fails.length} FAILED`); process.exit(1); } else console.log("all ok");
})();
