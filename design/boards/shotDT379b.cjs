// DT379, redrawn (build chat, 15 December 2026; Coach Milan 09:58: "It is about the screen taking over scenarios. Not just
// one case."). As it is (main 0.4.13): with foods on the Plate, a door that brings a new plate covers the screen with Your
// plate is not empty: New recipe, a recipe from Recipes, a photo, Prepare it. New: what was tapped happens; the plate before
// is saved in My recipes (as Start a new plate does since 0.3.157), and Chef Mealan's line on the new plate says so, with Add to my
// plate where adding was an answer. The new screens are the real result of Start a new plate (or Save mine), with the box's
// new parts drawn in. Run: CHROME=/usr/bin/google-chrome node design/boards/shotDT379b.cjs (needs dist/server.cjs).
const { chromium } = require("playwright");
const { spawn } = require("node:child_process"); const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../.."); const R = process.env.BOARDS_SHOTS || "/home/claude/boards/dt379"; fs.mkdirSync(R, { recursive: true });
const OUT = "outline:3px solid #2a72d9;outline-offset:2px;border-radius:12px", TAP = "outline:3px solid #f0a81c;outline-offset:2px;border-radius:12px", GREY = "outline:3px solid #8a97b0;outline-offset:2px;border-radius:12px";
const NOTE = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px;background:#fff8d6;padding:8px 10px;margin:12px 0;font-size:14px;line-height:1.45;color:#172742;font-family:Nunito,system-ui,sans-serif;font-weight:400;text-align:left;display:block";
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.feedback = [];
const Fd = (re) => seed.foods.find((f) => re.test(f.name));
seed.meals = [{ id: "m-lentil", title: "Lentil soup", items: [{ id: "l1", food: Fd(/^Eggs/), grams: 120, locked: true }, { id: "l2", food: Fd(/^Oats/), grams: 60, locked: true }], portion: 180, savedAt: "2026-10-20T10:00:00Z", steps: ["Rinse the lentils.", "Simmer 25 minutes with the vegetables.", "Season and serve."] }];
const T = "2026-12-15T13:05:00+01:00", AT = "2026-12-15T11:50:00.000Z"; // the plate since 12:50, now 13:05: a plate of now
const plate = (eggs) => { const s = structuredClone(seed); s.items = eggs ? [{ id: "c1", food: Fd(/^Eggs/), grams: 120, locked: false }, { id: "c2", food: Fd(/^Oats/), grams: 60, locked: false }] : [{ id: "c1", food: Fd(/^Chicken breast/), grams: 150, locked: false }, { id: "c2", food: Fd(/^Rice/), grams: 180, locked: false }]; s.title = eggs ? "Eggs and oats" : "Chicken and rice"; s.plateAt = AT; return s; };
const SEED = (s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
  localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "profile" }));
  localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConfirmedAt: "2026-10-06T09:00:00Z" }));
  localStorage.setItem("chefmealan-region", "munich"); localStorage.setItem("seeded", "1"); };
const PLATEJPG = fs.readFileSync(path.join(ROOT, "tests/flows/plate.jpg"));
const READ = { dish: "Grilled chicken with rice and salad", foods: [
  { name: "Chicken breast, grilled", grams: 180, low: 140, high: 240, calories: 165, protein: 31, fats: 3.6, carbs: 0, fiber: 0, confidence: "medium" },
  { name: "Rice, cooked", grams: 150, low: 120, high: 200, calories: 130, protein: 2.7, fats: 0.3, carbs: 28, fiber: 0.4, confidence: "medium" },
  { name: "Mixed salad, dressed", grams: 90, low: 60, high: 120, calories: 60, protein: 1.2, fats: 4.5, carbs: 3.5, fiber: 1.5, confidence: "medium" }], unsure: null };
(async () => {
  const PORT = "3731", U = `http://127.0.0.1:${PORT}`;
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 2500));
  const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  const sizes = JSON.parse(fs.existsSync(`${R}/sizes.json`) ? fs.readFileSync(`${R}/sizes.json`, "utf8") : "{}");
  const open = async (at = "/plate", eggs = false, mk = null, lang = null, width = 390) => { const ctx = await b.newContext({ viewport: { width, height: width === 390 ? 844 : 740 }, timezoneId: "Europe/Berlin", locale: "en-GB", permissions: ["camera"] }); const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date(T)); await p.addInitScript(SEED, mk ? mk() : plate(eggs)); if (lang) await p.addInitScript((l) => localStorage.setItem("chefmealan-lang", l), lang);
    await p.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await p.route("**/api/plate-photo", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(READ) }));
    await p.route("**/api/dish", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ makesIt: true, why: "A plain lunch plate.", around: "", better_as: "" }) }));
    await p.route("**/api/members/foods**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, foods: [] }) }));
    await require(path.join(ROOT, "tests/flows/adult.cjs"))(p);
    await p.goto(U + at); await p.waitForTimeout(1600); await p.addStyleTag({ content: "*{user-select:none!important} .toast{display:none!important}" }); return p; };
  const tall = async (p) => { const h = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: 390, height: Math.max(844, h) }); await p.waitForTimeout(300); };
  const shot = async (p, name, full = true) => { if (full) await tall(p); await p.screenshot({ path: `${R}/${name}.png` }); const v = p.viewportSize(); sizes[name] = [v.width, v.height]; console.log(name, v.height); await p.setViewportSize({ width: 390, height: 844 }); };
  const mark = (loc, css) => loc.first().evaluate((e, css) => { e.dataset.mk = "1"; e.style.cssText += ";" + css; }, css);
  const unmark = (p) => p.evaluate(() => document.querySelectorAll("[data-mk]").forEach((e) => { e.style.outline = ""; delete e.dataset.mk; }));
  const note = (loc, html, where = "afterend") => loc.first().evaluate((e, [html, css, where]) => { const d = document.createElement("div"); d.className = "note-drawn"; d.style.cssText = css; d.innerHTML = html; e.insertAdjacentElement(where, d); }, [html, NOTE, where]);
  const NAV = (p, id) => p.locator(`nav.bottom-nav [data-nav="${id}"]`);
  const hold = async (p, id) => { const r = await NAV(p, id).boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up(); await p.waitForTimeout(400); };
  const toRecipe = async (p) => { await NAV(p, "recipes").click(); await p.waitForTimeout(1200); await p.getByText("Lentil soup").first().click(); await p.waitForTimeout(900); };
  // Chef Mealan's white card (the app's ChefLine): the line and ✕ on one row, Add to my plate alone on its own row, on the right
  const chef = (loc, where, text, add) => loc.first().evaluate((e, [where, text, add, OUT]) => { const d = document.createElement("div"); d.className = "bubble mealan chef-line drawn-box";
    d.style.cssText = OUT + ";margin:0 0 12px";
    const hat = document.querySelector("header svg, .app-head svg, .top-bar svg"); const tag = document.createElement("span"); tag.className = "bubble-tag tag-chef";
    if (hat) { const h = hat.cloneNode(true); h.setAttribute("width", "14"); h.setAttribute("height", "14"); tag.appendChild(h); } tag.appendChild(document.createTextNode("CHEF MEALAN"));
    const row = document.createElement("div"); row.style.cssText = "display:flex;align-items:flex-start;gap:8px";
    const t = document.createElement("p"); t.style.cssText = "flex:1;margin:0"; t.innerHTML = text; row.appendChild(t);
    row.insertAdjacentHTML("beforeend", '<button type="button" class="icon" aria-label="Close" style="flex:none;background:none;border:0;padding:0;color:#53627f"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg></button>');
    d.appendChild(tag); d.appendChild(row);
    if (add) { const r2 = document.createElement("div"); r2.style.cssText = "display:flex;justify-content:flex-end;margin-top:10px"; r2.style.gap = "8px"; r2.style.flexWrap = "wrap"; r2.innerHTML = (add === true ? ["Add to my plate"] : [].concat(add)).map((l) => '<button type="button" class="pill pill-small add-mine">' + l + '</button>').join(""); d.appendChild(r2); }
    e.insertAdjacentElement(where, d); }, [where, text, add, OUT]);
  // B (Coach Milan 12:36): with foods on the Plate, the door shows both choices where I act
  const second = (loc, label) => loc.first().evaluate((e, [label, OUT]) => { const b = e.cloneNode(true); b.className = (e.className || "").replace("pill-primary", "") + " add-with"; b.textContent = label; b.style.cssText = OUT + ";margin-top:10px;width:" + e.getBoundingClientRect().width + "px"; e.insertAdjacentElement("afterend", b); }, [label, OUT]);
  // the box of today goes: the card takes its place
  const swap = async (p, text, add) => { const o = p.locator(".old-plate").first(); await chef(o, "beforebegin", text, add); await o.evaluate((e) => (e.style.display = "none")); };
  const hide = (p, sel) => p.evaluate((sel) => document.querySelectorAll(sel).forEach((e) => (e.style.display = "none")), sel);
  const ONLY = process.env.ONLY || ""; const want = (k) => !ONLY || ONLY.split(",").includes(k);
  try {
    if (want("5")) {
    // ---- DT379.5 as it is: New recipe with foods on the Plate
    let p = await open();
    await hold(p, "plate"); await mark(p.locator('.hold-menu[data-hold="plate"] [data-tile="new"]'), TAP); await shot(p, "a-5a", false); await unmark(p);
    await p.locator('.hold-menu[data-hold="plate"] [data-tile="new"]').click(); await p.waitForTimeout(1200);
    await mark(p.locator(".plate-ask-head"), GREY); await mark(p.getByRole("button", { name: "Start a new plate" }), TAP); await shot(p, "a-5b"); await unmark(p);
    await p.getByRole("button", { name: "Start a new plate" }).click(); await p.waitForTimeout(1200);
    await shot(p, "a-5c"); await p.context().close();
    // ---- DT379.6 new: New recipe opens Recipe builder at once; the plate before is in My recipes, 
    p = await open(); await hold(p, "plate"); await mark(p.locator('.hold-menu[data-hold="plate"] [data-tile="new"]'), TAP); await shot(p, "n-6a", false); await unmark(p);
    await p.locator('.hold-menu[data-hold="plate"] [data-tile="new"]').click(); await p.waitForTimeout(1200); await p.getByRole("button", { name: "Start a new plate" }).click(); await p.waitForTimeout(1200);
    await chef(p.locator("main .step-head, main h2").first(), "afterend", "<b>Chicken and rice</b> was on your Plate. You started a new recipe, so this is a new plate. Chicken and rice is saved in My recipes as a Draft. No meal and day were chosen for it, so it does not count in any day's kcal and protein.", false);
    await note(p.locator(".drawn-box"), "<b>New:</b> no screen before Recipe builder. Chef Mealan's line is a message: what was on my Plate, that a new plate started as I asked, where the old one is, and whether it counts. ✕, no button.");
    await shot(p, "n-6b"); await p.context().close();
    }
    if (want("7")) {
    // ---- DT379.7 as it is: a recipe from Recipes onto the Plate
    p = await open(); await toRecipe(p);
    const put = () => p.getByRole("button", { name: /^(Make it|Put it on the Plate)/ }).first();
    await mark(put(), TAP); await shot(p, "a-7a"); await unmark(p);
    await put().click(); await p.waitForTimeout(1000);
    await mark(p.locator(".plate-ask-head"), GREY); await mark(p.getByRole("button", { name: "Add to my plate" }), TAP); await shot(p, "a-7b"); await unmark(p);
    await p.getByRole("button", { name: "Add to my plate" }).click(); await p.waitForTimeout(1200); await shot(p, "a-7c"); await p.context().close();
    // ---- DT379.8 new: both choices on the recipe page; Put it on the Plate gives a plate of its own and the line
    p = await open(); await toRecipe(p);
    await second(put(), "Add to my plate with Chicken and rice");
    await note(p.locator(".add-with"), "<b>New:</b> with foods on the Plate, the choice is here, where I act, and no screen comes after. <b>Put it on the Plate</b>: Lentil soup on a plate of its own, my plate saved as a Draft (8b). <b>Add to my plate with Chicken and rice</b>: Lentil soup joins my foods, as today's Add to my plate (8c); nothing is saved. With an empty Plate, only Put it on the Plate, as today.");
    await mark(put(), TAP); await shot(p, "n-8x"); await unmark(p); await p.context().close();
    p = await open(); await toRecipe(p); await put().click(); await p.waitForTimeout(1000);
    await p.getByRole("button", { name: "Start a new plate" }).click(); await p.waitForTimeout(1200);
    await swap(p, "<b>Chicken and rice</b> was on your Plate. You put Lentil soup on the Plate, so this is a new plate. Chicken and rice is saved in My recipes as a Draft. No meal and day were chosen for it, so it does not count in any day's kcal and protein.", false);
    await note(p.locator(".drawn-box"), "<b>New:</b> no screen before the Plate. Chef Mealan's line is a message: what was on my Plate, that a new plate started as I asked, where the old one is, and whether it counts. ✕, no button. To put Lentil soup next to my foods instead, I start on the Plate: Add foods, From My recipes (row 9).");
    await shot(p, "n-8a"); await p.context().close();
    }
    const shoot = async (p) => { await (await require(path.join(ROOT, "tests/flows/more.cjs"))(p, "mp")).click(); await p.waitForTimeout(1500);  await p.locator("#camera-shutter-button").click(); await p.waitForTimeout(400); if (await p.locator(".cam-analyze").count()) await p.locator(".cam-analyze").click(); await p.waitForTimeout(1500); };
    if (want("9")) {
    // ---- DT379.9 as it is: a photo onto the Plate
    p = await open("/plate", true);
    await shoot(p); const read = p.getByRole("button", { name: "Read the plate" });
    await mark(read, TAP); await shot(p, "a-9a"); await unmark(p);
    await read.click(); await p.waitForTimeout(2200);
    await mark(p.locator(".plate-ask-head"), GREY); await mark(p.getByRole("button", { name: "Add to my plate" }), TAP); await shot(p, "a-9b"); await unmark(p); await p.context().close();
    // ---- DT379.10 new: both choices on the photo screen; Read the plate gives the photo's own plate and the line
    p = await open("/plate", true); await shoot(p);
    await p.locator(".plate-waits").first().evaluate((e) => { e.style.visibility = "hidden"; e.style.height = "0"; e.style.margin = "0"; e.style.padding = "0"; e.style.border = "0"; });
    await p.getByRole("button", { name: "Read the plate" }).first().evaluate((e, OUT) => { const row = e.parentElement; const box = document.createElement("div"); box.className = "add-with-row"; box.style.cssText = "display:flex;justify-content:flex-end;margin-top:10px";
      const b = e.cloneNode(true); b.className = (e.className || "").replace("pill-primary", "") + " add-with"; b.textContent = "Add to my plate with Eggs and oats"; b.style.cssText = OUT; box.appendChild(b); row.insertAdjacentElement("afterend", box); }, OUT);
    await note(p.locator(".add-with-row"), "<b>New:</b> the warning Your plate is not empty goes. The choice is here: <b>Read the plate</b> gives the photo's foods a plate of their own, my plate saved as a Draft (10b). <b>Add to my plate with Eggs and oats</b> reads the photo and adds its foods to mine, as today's Add to my plate; nothing is saved.");
    await mark(p.getByRole("button", { name: "Read the plate" }), TAP); await shot(p, "n-10a"); await unmark(p);
    await p.getByRole("button", { name: "Read the plate" }).click(); await p.waitForTimeout(2200);
    await p.getByRole("button", { name: "Start a new plate" }).click(); await p.waitForTimeout(1200);
    await swap(p, "<b>Eggs and oats</b> was on your Plate. You put the photo's foods on the Plate, so this is a new plate. Eggs and oats is saved in My recipes as a Draft. No meal and day were chosen for it, so it does not count in any day's kcal and protein.", false);
    await note(p.locator(".drawn-box"), "<b>New:</b> the photo's foods on a plate of their own. Chef Mealan's line: what I did, why my plate was saved, whether it counts. ✕, no button.");
    await shot(p, "n-10b"); await p.context().close();
    }
    if (want("11")) {
    // ---- DT379.11 as it is: Prepare it with foods on the Plate
    p = await open(); await toRecipe(p);
    const prep = () => p.getByRole("button", { name: /^Prepare it/ }).first();
    await mark(prep(), TAP); await shot(p, "a-11a"); await unmark(p);
    await prep().click(); await p.waitForTimeout(1000);
    await mark(p.locator(".chef-ask").first(), GREY); await mark(p.getByRole("button", { name: /^Save my plate/ }), TAP); await shot(p, "a-11b"); await unmark(p);
    await p.getByRole("button", { name: /^Save my plate/ }).click(); await p.waitForTimeout(1200); await shot(p, "a-11c"); await p.context().close();
    // ---- DT379.12 new: Prepare it starts at once; the plate before in My recipes, 
    p = await open(); await toRecipe(p); await prep().click(); await p.waitForTimeout(1000);
    await p.getByRole("button", { name: /^Save my plate/ }).click(); await p.waitForTimeout(1200);
    await p.locator(".bubble.mealan").first().evaluate((e) => { let c = e; while (c.parentElement && !/card|cook|voice/.test(c.className + "")) c = c.parentElement; (c === document.body ? e : c).setAttribute("data-cardtop", "1"); });
    await chef(p.locator("[data-cardtop]"), "beforebegin", "<b>Chicken and rice</b> was on your Plate. You started preparing Lentil soup, so this is a new plate. Chicken and rice is saved in My recipes as a Draft. No meal and day were chosen for it, so it does not count in any day's kcal and protein.", false);
    await note(p.locator(".drawn-box"), "<b>New:</b> Prepare it starts at once. My plate goes to My recipes, not to Saved for later. Chef Mealan's line is the same message. ✕, no button.");
    await shot(p, "n-12a"); await p.context().close();
    }
    if (want("13")) {
    // ---- DT379.13 the name in the line: no name, a long name, Srpski and German at 360 px
    const many = () => { const x = plate(); x.title = ""; x.items = ["Chicken breast", "Rice", "Banana", "Almonds", "Greek yogurt"].map((n, i) => ({ id: "m" + i, food: Fd(new RegExp("^" + n)), grams: [150, 180, 120, 30, 150][i], locked: false })); return x; };
    const long = () => { const x = plate(); x.title = "Sunday roast with potatoes, carrots and gravy"; return x; };
    const CASES = [
      ["n-13a", many, null, 390, "<b>Chicken breast, Rice and 3 more</b> was on your Plate. You put Lentil soup on the Plate, so this is a new plate. Chicken breast, Rice and 3 more is saved in My recipes as a Draft. No meal and day were chosen for it, so it does not count in any day's kcal and protein.", "Put them together",
       "<b>No name:</b> the first two foods and a count. The Draft in My recipes gets the same name, so I find it by what the line said. Today it would be named Chicken breast, Rice, Banana, Almonds & Greek yogurt 2%."],
      ["n-13b", long, null, 390, "<b>Sunday roast with potatoes…</b> was on your Plate. You put Lentil soup on the Plate, so this is a new plate. Sunday roast with potatoes… is saved in My recipes as a Draft. No meal and day were chosen for it, so it does not count in any day's kcal and protein.", "Put them together",
       "<b>A long name:</b> cut at a word, at 30 characters, with …; the full name stays in My recipes. The same for the new plate's name."],
      ["n-13c", many, "sr-Latn", 360, "Na tvom Tanjiru je bilo: <b>Chicken breast, Rice i još 3</b>. Stavljaš Lentil soup na Tanjir, pa je ovo novi tanjir. Prethodni je sačuvan u Mojim receptima kao Nacrt. Za njega nisu izabrani obrok i dan, pa se ne računa u kcal i proteine nijednog dana.", "Stavi ih zajedno", "<b>Srpski, 360 px.</b>"],
      ["n-13d", many, "de", 360, "Auf deinem Teller war: <b>Chicken breast, Rice und 3 weitere</b>. Du hast Lentil soup auf den Teller gelegt, also ist das ein neuer Teller. Der vorige ist in Meine Rezepte als Entwurf gespeichert. Für ihn wurden keine Mahlzeit und kein Tag gewählt, also zählt er an keinem Tag zu kcal und Protein.", "Zusammenlegen", "<b>German, Beta, 360 px.</b>"]];
    CASES.push(["n-13e", plate, null, 390, "<b>Chicken and rice</b> was on your Plate. You put Lentil soup on the Plate, so this is a new plate. Chicken and rice is saved in My recipes as a Draft. It stays in Lunch today, planned, with its 482 kcal and 51 g protein.", false,
       "<b>A plate in a meal:</b> it stays in that meal, and the message says which and what it brings. No button: a plate in a meal is changed from the Plan, not put together here.", "Lunch"]);
    for (const [name, mk, lang, width, text, add, why, meal] of CASES) {
      const p = await open("/plate", false, mk, lang, width);
      if (meal) { await p.locator(".meal-line .plan-line-pen").first().click(); await p.waitForTimeout(900); await p.locator(".meal-sheet").getByText(meal, { exact: false }).first().click(); await p.waitForTimeout(1200); }
      await toRecipe(p);
      await p.getByRole("button", { name: /^(Make it|Put it on the Plate|Napravi|Stavi|Leg|Auf den Teller|Mach)/ }).first().click().catch(async () => { await p.locator(".recipe-go .pill, .rp-go .pill").first().click(); }); await p.waitForTimeout(1000);
      await p.locator(".plate-ask .pill:not(.pill-primary), .pa-go .pill").last().click(); await p.waitForTimeout(1300);
      await swap(p, text, add); await note(p.locator(".drawn-box"), why);
      await p.locator(".drawn-box").first().evaluate((e) => window.scrollTo(0, e.getBoundingClientRect().top + window.scrollY - 140));
      await p.screenshot({ path: `${R}/${name}.png` }); sizes[name] = [width, width === 390 ? 844 : 740]; console.log(name); await p.context().close();
    }
    }
    if (want("0")) {
    // ---- 13:03 model: no plate yet, nothing is asked; a Draft plate, the Plate asks (today's screen); after Start a new plate one line, no buttons
    const none = () => { const x = plate(); x.items = []; x.title = ""; delete x.plateAt; return x; };
    let p = await open("/plate", false, none); await toRecipe(p);
    await p.getByRole("button", { name: /^(Make it|Put it on the Plate)/ }).first().click(); await p.waitForTimeout(1500);
    console.log("asked", await p.locator(".plate-ask-head").count()); await shot(p, "e-5b"); await p.context().close();
    p = await open(); await toRecipe(p); await p.getByRole("button", { name: /^(Make it|Put it on the Plate)/ }).first().click(); await p.waitForTimeout(1000);
    await p.getByRole("button", { name: "Start a new plate" }).click(); await p.waitForTimeout(1200);
    await swap(p, "<b>Chicken and rice</b> is saved in My recipes. This plate holds only the recipe.", false);
    await note(p.locator(".drawn-box"), "<b>New:</b> the words of today, in Chef Mealan's white card, with ✕. Open it in My recipes and Undo go from here: my plate is in My recipes, and Empty plate is under the foods.");
    await shot(p, "e-6d"); await p.context().close();
    }
    if (want("q")) {
    // ---- 13:11: the Plate asks only for a real choice, in Chef Mealan's words: one card, two action points, one line of help
    const ask = (p, html, help) => p.evaluate(([html, help, OUT]) => { const h = document.querySelector(".plate-ask-head"); if (h) h.style.display = "none";
      const sec = document.querySelector("section.plate-ask"); const t = sec.querySelector(".bubble.mealan p, .chef-line p, .bubble p") || sec.querySelector(".bubble"); t.innerHTML = html;
      const q = sec.querySelector(".pa-ask-q"); if (q) q.style.display = "none"; const sm = sec.querySelector("small"); if (sm) sm.innerHTML = help; sec.style.cssText += ";" + OUT; }, [html, help, OUT]);
    let p = await open(); await toRecipe(p); await p.getByRole("button", { name: /^(Make it|Put it on the Plate)/ }).first().click(); await p.waitForTimeout(1000);
    await ask(p, "Your plate <b>Chicken and rice</b>, from today, 12:50, is still on the Plate. Where should Lentil soup go?", "Add to my plate: Lentil soup joins your foods. Start a new plate: Lentil soup gets a plate of its own, and Chicken and rice is saved in My recipes as a Draft.");
    await note(p.locator("section.plate-ask"), "<b>New:</b> the Plate asks only because a plate is there and this is a real choice. One card from Chef Mealan says what is there and asks; two action points; one line says what each does. The warning title, the yellow box and the second question go.");
    await shot(p, "q-7b"); await p.context().close();
    p = await open("/plate", true); await shoot(p);
    await p.locator(".plate-waits").first().evaluate((e) => { e.style.display = "none"; });
    await mark(p.getByRole("button", { name: "Read the plate" }), TAP); await note(p.getByRole("button", { name: "Read the plate" }).locator(".."), "<b>New:</b> the warning goes. Read the plate shows what Chef Mealan sees, here on the photo screen (11b)."); await shot(p, "q-9a"); await unmark(p);
    await p.getByRole("button", { name: "Read the plate" }).click(); await p.waitForTimeout(2200);
    await ask(p, "Your plate <b>Eggs and oats</b>, from today, 12:50, is still on the Plate. The photo holds chicken breast ~180 g, rice ~150 g and mixed salad ~90 g. Where should they go?", "Add to my plate: the photo's foods join yours. Start a new plate: they get a plate of their own, and Eggs and oats is saved in My recipes as a Draft.");
    await note(p.locator("section.plate-ask"), "<b>New:</b> the same card for a photo. Remove the photo stays.");
    await shot(p, "q-9b"); await p.context().close();
    }
    if (want("r")) {
    // ---- 13:21: adding next to my foods belongs on the Plate: Add foods, From My recipes
    const p = await open(); await require(path.join(ROOT, "tests/flows/more.cjs"))(p, "mp"); await p.waitForTimeout(600);
    const past = p.getByRole("button", { name: /From my past meals/ }).first(); console.log("past", await past.count());
    await past.evaluate((e, OUT) => { const b = e.cloneNode(true); const walk = (n) => { for (const c of n.childNodes) { if (c.nodeType === 3 && /past meals/.test(c.textContent)) c.textContent = c.textContent.replace(/From my past meals/, "From My recipes"); else walk(c); } }; walk(b); b.classList.add("from-recipes"); b.style.cssText += ";" + OUT + ";margin-top:10px"; e.insertAdjacentElement("afterend", b); }, OUT);
    await note(p.locator(".from-recipes"), "<b>New:</b> the third way to a whole meal in Add foods, next to Photo of a meal or a pack and From my past meals. It lists My recipes in this box, as From my past meals lists my meals; a tap on Lentil soup puts it next to my foods (9b).");
    await mark(p.locator(".from-recipes"), TAP); await shot(p, "r-9a"); await p.context().close();
    }
    if (want("f")) {
    // ---- 13:45 fixes: a photo started on the Plate joins my plate (11b); the list of My recipes in Add foods (9b)
    let p = await open("/plate", true); await shoot(p); await p.getByRole("button", { name: "Read the plate" }).click(); await p.waitForTimeout(2200);
    await p.getByRole("button", { name: "Add to my plate" }).click(); await p.waitForTimeout(1500);
    await note(p.locator(".meal-line").first(), "<b>New:</b> the foods I checked are on my plate, next to eggs and oats, marked ~. No screen asked about my plate. A photo of foods already on the plate still asks (B152).", "beforebegin");
    await shot(p, "p-11b"); await p.context().close();
    const mk = () => { const x = plate(); x.feedback = [{ id: "fb1", meal: structuredClone(seed.meals[0]), status: "eaten", taste: "", notes: "", createdAt: "2026-12-10T12:30:00", recipeId: "m-lentil" }]; return x; };
    p = await open("/plate", false, mk); await require(path.join(ROOT, "tests/flows/more.cjs"))(p, "mp"); await p.waitForTimeout(600);
    await p.getByRole("button", { name: /From my past meals/ }).first().click(); await p.waitForTimeout(900);
    await p.evaluate(() => { const inp = [...document.querySelectorAll("input")].find((e) => /my meals/i.test(e.placeholder)); if (inp) { inp.placeholder = "Search my recipes"; inp.setAttribute("aria-label", "Search my recipes"); }
      for (const e of document.querySelectorAll("main *")) for (const c of e.childNodes) if (c.nodeType === 3 && /Thursday/.test(c.textContent)) c.textContent = c.textContent.replace(/Thursday/, "My recipe"); });
    await p.locator("main").getByText("Lentil soup", { exact: true }).last().evaluate((e, TAP) => { let r = e; for (let k = 0; k < 3 && r.parentElement && r.getBoundingClientRect().width < 250; k++) r = r.parentElement; r.style.cssText += ";" + TAP; }, TAP);
    await note(p.getByRole("button", { name: "All foods" }).first(), "<b>New:</b> the box lists My recipes, as it lists my past meals today. A tap on Lentil soup puts it next to my foods (9c).", "beforebegin");
    await shot(p, "r-9b"); await p.context().close();
    }
    if (want("ab")) {
    // ---- 15:16: two ways to clarify on the Plate, for Coach Milan to choose
    for (const [name, text, btns, why] of [
      ["A-8b", "<b>Chicken and rice</b> was on your Plate, and you put Lentil soup on the Plate. Should they go together, or is Lentil soup a new plate?", ["Add to my plate", "Start a new plate"],
       "<b>Way A:</b> the Plate asks here, on the page, with the plate visible. Nothing is saved yet; Chicken and rice is held. If I just work on Lentil soup, that counts as Start a new plate."],
      ["B-8f", "<b>Chicken and rice</b> was on your Plate. You put Lentil soup on the Plate, so this is a new plate. Chicken and rice is saved in My recipes as a Draft. No meal and day were chosen for it, so it does not count in any day's kcal and protein.", ["Put them together"],
       "<b>Way B:</b> a new plate at once, with the same message as every flow, and one button for the other way. Put them together brings Chicken and rice back next to Lentil soup, and its Draft copy goes."]]) {
      const p = await open(); await toRecipe(p); await p.getByRole("button", { name: /^(Make it|Put it on the Plate)/ }).first().click(); await p.waitForTimeout(1000);
      await p.getByRole("button", { name: "Start a new plate" }).click(); await p.waitForTimeout(1200);
      await swap(p, text, btns); await note(p.locator(".drawn-box"), why); await shot(p, name); await p.context().close(); }
    }
    if (want("c")) {
    // ---- 15:40: the check of what the camera saw, on the photo screen, before the foods go on my plate
    const p = await open("/plate", true); await shoot(p);
    await p.locator(".plate-waits").first().evaluate((e) => { e.style.display = "none"; });
    const read = p.getByRole("button", { name: "Read the plate" });
    await p.evaluate(() => { const ta = document.querySelector("main textarea"); if (ta) ta.style.display = "none";
      for (const e of document.querySelectorAll("main *")) if (e.children.length <= 3 && /^Anything Chef Mealan should know/.test(e.textContent.trim()) && e.getBoundingClientRect().height < 80) e.style.display = "none"; });
    await chef(read.locator(".."), "beforebegin", "This is what I see in your photo. The amounts are estimates. Check them, then add them to your plate.", false);
    await p.locator(".drawn-box").first().evaluate((d, OUT) => { const x = d.querySelector('button[aria-label="Close"]'); if (x) x.remove(); d.style.outline = "";
      const wrap = document.createElement("div"); wrap.className = "drawn-check"; wrap.style.cssText = OUT + ";padding:4px 0 10px;margin:0 0 12px";
      d.insertAdjacentElement("beforebegin", wrap); wrap.appendChild(d); d.style.margin = "0 0 6px";
      for (const [n, g] of [["Chicken breast, grilled", 180], ["Rice, cooked", 150], ["Mixed salad, dressed", 90]]) { const r = document.createElement("div");
        r.style.cssText = "display:flex;align-items:center;gap:8px;padding:10px 4px;border-bottom:1px solid #d5deee;font-family:Nunito,system-ui,sans-serif";
        r.innerHTML = '<b style="flex:1;font-size:16px;color:#172742">' + n + '</b><span style="color:#53627f">~</span><span style="display:inline-block;min-width:64px;text-align:center;border:1px solid #c5d2ea;border-radius:12px;padding:8px 6px;background:#fff;font-weight:800;font-size:17px;color:#172742">' + g + '</span><span style="color:#53627f;font-size:13px">g</span><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#53627f" stroke-width="2" aria-label="Remove"><path d="M18 6 6 18M6 6l12 12"/></svg>';
        wrap.appendChild(r); }
      const row = document.createElement("div"); row.style.cssText = "display:flex;justify-content:flex-end;margin-top:12px"; row.innerHTML = '<button type="button" class="pill pill-primary add-checked">Add to my plate</button>'; wrap.appendChild(row); }, OUT);
    await read.evaluate((e) => { e.style.display = "none"; });
    await note(p.locator(".drawn-check"), "<b>New:</b> the check, on the photo screen. What Chef Mealan sees, each food with its amount to correct and ✕ to leave it out, before anything is added. One button, Add to my plate. This step is about the photo, not about my plate.");
    await mark(p.locator(".add-checked"), TAP); await shot(p, "c-11b"); await p.context().close();
    }
    if (want("p6")) {
    // ---- 16:09: preparing is independent of my plate: no screen, no message; my plate is set aside and back after
    let p = await open(); await toRecipe(p); await p.getByRole("button", { name: /^Prepare it/ }).first().click(); await p.waitForTimeout(1000);
    await p.getByRole("button", { name: /^Save my plate/ }).click(); await p.waitForTimeout(1200);
    await p.locator(".bubble.mealan").first().evaluate((e) => { let c = e; while (c.parentElement && !/card|cook|voice/.test(c.className + "")) c = c.parentElement; (c === document.body ? e : c).setAttribute("data-cardtop", "1"); });
    await note(p.locator("[data-cardtop]"), "<b>New:</b> preparing starts at once: no screen before it, and no message about my plate. Preparing Lentil soup has nothing to do with what is on my Plate. Chicken and rice is set aside, untouched, and is back when I close or finish.", "beforebegin");
    await mark(p.getByRole("button", { name: /Close/ }).first(), TAP); await shot(p, "s-13b", false); await p.context().close();
    p = await open();
    await note(p.locator(".meal-line").first(), "<b>New:</b> when I tap Plate, my plate is there as I left it: its foods, its name, its time. Nothing went to My recipes or to Saved for later.", "beforebegin");
    await shot(p, "s-13d"); await p.context().close();
    p = await open(); await toRecipe(p);
    await note(p.locator("main").getByText("Lentil soup", { exact: true }).first(), "<b>New:</b> Close brings me back here, to Lentil soup, where I started. Not to the Plate. The dot on Plate shows my plate still waits.");
    await mark(NAV(p, "plate"), TAP); await shot(p, "s-13c", false); await p.context().close();
    }
  } catch (e) { console.log("ERR", e.message.slice(0, 600)); }
  fs.writeFileSync(`${R}/sizes.json`, JSON.stringify(sizes));
  await b.close(); server.kill(); process.exit(0);
})();
