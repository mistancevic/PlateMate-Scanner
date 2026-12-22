// DT268 steps 1 to 3 (0.3.118 to 0.3.120, board Stories201; Coach Milan 9 November 21:46 to 23:44, Go): Served. A plate read as Exploring is kept
// on its own: the name and the dish as Chef Mealan read them; Scan another plate, mine or someone else's, joins the visit;
// nothing is logged. Recipes shows the visit as one card with its note; a Served plate opens with its photo, the honest line
// its numbers each with a range, and its foods; Share the numbers draws the picture and opens the share sheet; I ate this asks the day and the meal and puts your dishes in as one meal. The read is a stand-in (no AI here).
// Changed by story DT305 (0.3.151, boards Stories230 and Stories231; Coach Milan 16 November 2026, Go 11:35): a photo waits on
// the photo screen, which has no chips, and Read the plate reads it. Just looking is chosen behind the pencil of the meal
// line. After a read of your own meal the read shows alone; Change the foods opens the plate.
// 0.3.157 (DT308, the meal model; Coach Milan, Go 18 November 11:14), changed by the story: Just looking is the last row of the calendar behind the pencil (just-looking.cjs), in place of the chip under What is it for; a meal is tapped in that calendar, and with a meal set the X clears it first.
// Changed by DT318 (0.3.160, board DT318; Coach Milan 19 November 01:00, Go): the link Wrong foods? Help Chef Mealan read it is gone; the form opens with one more photo of the same plate, behind ＋ Photo (one-more-photo.cjs).
// Changed by B150 (0.3.160, board B150; Coach Milan 19 November 01:00, Go): Just looking and No meal selected are one state, and a photo read with no meal selected is a photo of yours. A plate is kept as Served with Don't count it (not-counted.cjs): it starts as not counted, someone else's, with Main picked by hand, and a tap on Mine makes it mine. Scan another plate reads the dish as before.
// changed by DT349 (0.3.193, AC9): Change it first is Put it on the Plate, in What do you do with it?
// Changed by DT364 A (0.3.218; Coach Milan 4 December 14:07, Go): the unset meal line says Choose a meal and a day, with Nothing counts until you choose. under it; the row No meal selected is gone, and a tap on the chosen meal again (.pcal-off) takes it off.
// Changed by DT371 (0.4.5, board Stories323): Meal and day on a plate you build is a sheet that closes by itself after a tap; close-meal.cjs closes the sheet or edit mode, whichever is open.
// Changed by story DT379 (0.4.14, board Stories332; Coach Milan, Go 15 December 2026, 16:46): a recipe starts its own plate at once.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Put it on the Plate left the page of a recipe opened from Recipes; the recipe goes on the Plate from a slot of Today (on-plate.cjs).
const closeMeal = require("./close-meal.cjs");
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.items = []; seed.feedback = [];
const F = (re) => seed.foods.find((f) => re.test(f.name));
seed.meals = [{ id: "m-bowl", title: "Skyr bowl", items: [{ id: "b1", food: F(/^Skyr/), grams: 250, locked: true }, { id: "b2", food: F(/^Oats/), grams: 40, locked: true }], portion: 290, savedAt: "2026-10-20T08:00:00Z", steps: ["Stir the skyr smooth."] }];
const PORT = "3490", U = `http://127.0.0.1:${PORT}`;
const PLATE = fs.readFileSync(path.join(ROOT, "tests/flows/plate.jpg"));
const fd = (name, grams, calories, protein, fats, carbs) => ({ name, grams, low: Math.round(grams * 0.8), high: Math.round(grams * 1.3), calories, protein, fats, carbs, fiber: 1, confidence: "medium" });
const READS = [
  { dish: "Meatballs in tomato sauce", course: "main", foods: [fd("Meatballs, beef and pork", 150, 240, 17, 17, 5), fd("Mashed potato", 95, 110, 2, 4, 16)], unsure: null },
  { dish: "Bruschetta", course: "starter", foods: [fd("Toasted bread", 60, 280, 9, 3, 52), fd("Tomato, diced", 80, 20, 1, 0.2, 4)], unsure: null },
  { dish: "Chicken quesadilla", course: "main", foods: [fd("Flour tortilla", 90, 310, 8, 8, 50), fd("Chicken, grilled", 80, 165, 31, 3.6, 0)], unsure: null },
  { dish: "Apple strudel", course: "soup", foods: [fd("Apple strudel", 120, 270, 3, 12, 37)], unsure: null },
];
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] });
  let fail = 0; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fail++; };
  const errs = [];
  try {
    const ctx = await b.newContext({ viewport: { width: 390, height: 1500 }, deviceScaleFactor: 1, permissions: ["camera"], timezoneId: "Europe/Berlin" });
    const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message));
    await page.clock.setFixedTime(new Date("2026-11-07T13:05:00+01:00"));
    await page.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-20T16:00:00Z", source: "profile" }));
      localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 85, lifestyle: { weekdays: "work", hours: "fixed", slot: "9-5", move: "sitting", meals: 3 } }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-20T16:00:00Z", consentBodyAt: "2026-10-20T16:00:00Z", declaredAt: "2026-10-20T16:00:00Z", aiConfirmedAt: "2026-10-20T16:00:00Z" }));
      localStorage.setItem("seeded", "1"); }, seed);
    await require("./adult.cjs")(page);
    // the stand-in share sheet: what would be shared is kept
    await page.addInitScript(() => { window.__shared = []; navigator.canShare = (d) => !!(d && d.files && d.files.length); navigator.share = async (d) => { window.__shared.push({ title: d.title, files: (d.files || []).map((f) => ({ name: f.name, type: f.type, size: f.size })) }); }; });
    let n = 0;
    await page.route("**/api/plate-photo", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(READS[Math.min(n++, READS.length - 1)]) }));
    // the stand-in menu read: the plates come as names and foods; the meatballs match a line with a weight, the quesadilla could be two
    let menuAsked = null;
    await page.route("**/api/menu-read", (r) => { const body = JSON.parse(r.request().postData() || "{}"); menuAsked = body; const id = (re) => (body.plates.find((x) => re.test(x.name)) || {}).id;
      r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ lines: [
        { name: "Brusketi sa paradajzom", grams: 150, unit: "g", course: "starter" }, { name: "Ćufte u paradajz sosu, pire", grams: 300, unit: "g", course: "main", about: "in tomato sauce, fried" },
        { name: "Kesadilja sa piletinom", grams: 320, unit: "g", course: "main" }, { name: "Kesadilja sa sirom", grams: 280, unit: "g", course: "main" }, { name: "Limunada", grams: 330, unit: "ml", course: "drink" }],
        matches: [{ plate: id(/Meatballs/), line: 1, sure: true }, { plate: id(/Bruschetta/), line: 0, sure: true }, { plate: id(/quesadilla/), line: 2, sure: false, options: [2, 3] }] }) }); });
    await page.route("**/api/dish", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ makesIt: true, why: "A classic.", around: "", better_as: "" }) }));
    await page.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await page.route("**/api/members/foods**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, foods: [] }) }));
    const st = () => page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
    const text = async (sel = "main") => ((await page.locator(sel).first().textContent()) ?? "").replace(/\s+/g, " ");
    const file = { name: "plate.jpg", mimeType: "image/jpeg", buffer: PLATE };
    // ---- 1. a photo read as Exploring is kept as Served ----
    await page.goto(U + "/"); await page.waitForTimeout(900);
    await require("./chef.cjs").toPlate(page); await page.waitForTimeout(800);
    await (await require("./more.cjs")(page, "mp")).click(); await page.waitForTimeout(1500);
    await page.locator(".camera-ui input[type=file]").setInputFiles(file); await page.waitForTimeout(1200);
    await require("./just-looking.cjs")(page);
    await page.getByRole("button", { name: "Read the plate" }).click(); await page.waitForTimeout(1800);
    await require("./not-counted.cjs")(page); await page.locator(".sv-plate").getByRole("radio", { name: "Mine" }).click(); await page.waitForTimeout(300); // changed by B150: Don't count it keeps the plate; it starts as someone else's, and a tap makes it mine
    const sv = page.locator(".sv-plate");
    ok(await sv.count() === 1 && /Served\s*Kept in Recipes, under Served/.test(await text(".sv-head")), "the Plate says the plate is kept, marked Served");
    let s = await st();
    ok(s.served?.length === 1 && s.served[0].mine === true && s.served[0].dish === "main" && s.served[0].name === "Meatballs in tomato sauce" && s.served[0].items.length === 2 && /^data:image/.test(s.served[0].photo), "kept by itself: the name and the dish as read, the foods, the photo");
    ok(await sv.locator(".sv-name").inputValue() === "Meatballs in tomato sauce" && await sv.locator(".sv-by").count() === 1, "changed by B150: the name says filled by Chef Mealan; the dish is Main, not read for a plate kept with Don't count it");
    ok(await sv.getByRole("radio", { name: "Main" }).getAttribute("aria-checked") === "true" && await sv.locator(".sv-dishes").getByRole("radio").count() === 5, "five dishes, Main set by the read");
    ok(s.feedback.length === 0 && /Nothing is logged/.test(await text(".sv-foot")), "nothing is logged");
    ok(await page.locator(".mp-say").getByRole("button", { name: "Save as an idea" }).count() === 1, "the idea's buttons stay as they were");
    ok(await sv.getByRole("button", { name: "Share the numbers" }).count() === 1, "the Plate's block has Share the numbers");
    // DT271 (0.3.125, board Stories204): whose plate it is, on the Plate's card
    const whose = sv.getByRole("radiogroup", { name: "Whose plate" });
    ok(await whose.getByRole("radio", { name: "Mine" }).getAttribute("aria-checked") === "true" && await whose.getByRole("radio").count() === 2, "Whose plate: Mine or Someone else's; the first plate starts as Mine");
    await whose.getByRole("radio", { name: "Someone else's" }).click(); await page.waitForTimeout(300);
    s = await st();
    ok(s.served[0].mine === false && s.photo.served.mine === false && s.served.length === 1 && await whose.getByRole("radio", { name: "Someone else's" }).getAttribute("aria-checked") === "true", "a tap says it is someone else's, on the kept plate too");
    await whose.getByRole("radio", { name: "Mine" }).click(); await page.waitForTimeout(300);
    ok((await st()).served[0].mine === true, "and a tap makes it mine again");
    // a tap corrects the dish; the name takes whose
    await sv.getByRole("radio", { name: "Dessert" }).click(); await page.waitForTimeout(300);
    ok((await st()).served[0].dish === "dessert" && await sv.locator(".sv-by").count() === 1, "a tap corrects the dish, and the dish no longer says filled by Chef Mealan");
    await sv.getByRole("radio", { name: "Main" }).click(); await page.waitForTimeout(200);
    await sv.locator(".sv-name").fill("Meatballs, mine"); await page.waitForTimeout(400);
    s = await st();
    ok(s.served.length === 1 && s.served[0].name === "Meatballs, mine" && s.served[0].dish === "main" && await sv.locator(".sv-by").count() === 0, "the name you type is the plate's name, one plate still");
    const low = await sv.locator("button, input").evaluateAll((xs) => xs.filter((x) => x.getBoundingClientRect().height < 44).map((x) => x.className));
    ok(low.length === 0, "every button and field at least 44 px: " + low.join(", "));
    // ---- 2. Scan another plate: another dish of mine joins the visit ----
    await sv.locator(".sv-mine").click(); await page.waitForTimeout(300);
    ok(await sv.locator(".pp-row").count() === 1, "Another dish of mine asks Camera or Gallery");
    await sv.locator(".pp-gallery input[type=file]").setInputFiles(file); await page.waitForTimeout(2200);
    s = await st();
    ok(s.served.length === 2 && s.served[0].name === "Bruschetta" && s.served[0].dish === "starter" && s.served[0].mine === true && s.served[0].visit === s.served[1].visit, "the first plate stays; the second is kept as a starter of mine, in the same visit");
    ok(await page.locator(".sv-name").inputValue() === "Bruschetta" && s.photo?.who === "idea", "the Plate now holds the second plate, still Just looking");
    // ---- 3. someone else's plate ----
    await page.locator(".sv-other").click(); await page.waitForTimeout(300);
    await page.locator(".sv-plate .pp-gallery input[type=file]").setInputFiles(file); await page.waitForTimeout(2200);
    s = await st();
    ok(s.served.length === 3 && s.served[0].name === "Chicken quesadilla" && s.served[0].mine === false && new Set(s.served.map((x) => x.visit)).size === 1 && s.feedback.length === 0, "a third plate, someone else's, in the same visit; still nothing logged");
    await page.locator(".sv-name").fill("Goran's quesadilla"); await page.waitForTimeout(300);
    // ---- 4. Recipes: the visit as one card ----
    await page.locator("nav button").filter({ hasText: "Recipes" }).click(); await page.waitForTimeout(900);
    const g = page.locator(".sv-group");
    ok(/Served · 1 visit, 3 plates/.test(await text(".sv-group .rc-group-title")) && /Cooked in another kitchen\. Read from a photo, not weighed\./.test(await text(".sv-lead")), "Recipes has the Served group: " + await text(".sv-group .rc-group-title"));
    ok(await page.evaluate(() => { const a = document.querySelector(".sv-group"), b = [...document.querySelectorAll(".rc-group")].find((x) => !x.classList.contains("sv-group")); return !!a && !!b && a.getBoundingClientRect().top < b.getBoundingClientRect().top; }), "above Made by me");
    ok(/Saturday.* 7 November, lunch/.test(await text(".sv-visit-title b")), "with no note the visit is the day and the meal: " + await text(".sv-visit-title b"));
    const rows = await g.locator(".sv-row").allInnerTexts();
    ok(rows.length === 3 && /Bruschetta/.test(rows[0]) && /Starter/.test(rows[0]) && /Meatballs, mine/.test(rows[1]) && /Main/.test(rows[1]) && /Goran's quesadilla/.test(rows[2]) && !/Main|Starter/.test(rows[2]), "your dishes in the order of a meal with their dish, then the others: " + rows.map((x) => x.replace(/\n/g, " ")).join(" | "));
    ok(/Mine · about [\d,]+ kcal · \d+ g protein/.test(await text(".sv-part")) && /Others at the table/.test(await text(".sv-visit")), "Mine with its total, then Others at the table: " + await text(".sv-part"));
    // the chip shows Served alone
    // changed by DT347 (0.3.199): Served is a row of the Filters panel, under For me; Show N recipes closes the panel
    // changed by DT363 (0.4.0): the panel opens from the filter icon next to the search, which says how many are set
    const servedRow = async () => { await page.locator(".rb-filter-icon").click(); await page.waitForTimeout(300); await page.locator("#rb-filters .rb-line").filter({ hasText: /^Served · 3/ }).click(); await page.waitForTimeout(400); await page.locator("#rb-filters .rb-panel-actions .pill-primary").click(); await page.waitForTimeout(800); };
    await servedRow();
    ok(/, 1 on$/.test(await page.locator(".rb-filter-icon").getAttribute("aria-label")) && await page.locator(".rc-group").count() === 1, "the Served row shows the Served group alone (DT347: in the Filters panel)");
    await servedRow(); await page.waitForFunction(() => document.querySelectorAll(".rc-group").length === 2, null, { timeout: 5000 }).catch(() => {});
    ok(await page.locator(".rc-group").count() === 2, "and off again shows the recipes too: " + await page.locator(".rc-group").count() + " " + await page.locator(".rb-filter-icon").getAttribute("aria-label"));
    // the note
    await g.locator(".sv-note-edit").click(); await page.waitForTimeout(200);
    await g.locator(".sv-note").fill("Café Jadran"); await g.getByRole("button", { name: "Save" }).click(); await page.waitForTimeout(400);
    s = await st();
    ok(/Café Jadran/.test(await text(".sv-visit-title b")) && /Saturday/.test(await text(".sv-visit-title small")) && s.served.every((x) => x.note === "Café Jadran"), "the note is the visit's title, the day under it, on every plate of the visit");
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "Recipes fits the width");
    // ---- step 3: a photo of the menu ----
    const before = (await st()).served.find((x) => /Meatballs/.test(x.name));
    ok(await g.getByRole("button", { name: "📷 Add a photo of the menu" }).count() === 1, "the visit has Add a photo of the menu");
    await g.locator(".sv-menu-btn").click(); await page.waitForTimeout(300);
    await g.locator(".sv-menu-add .pp-gallery input[type=file]").setInputFiles(file); await page.waitForTimeout(2200);
    const mn = page.locator(".sv-menu");
    ok(await mn.count() === 1 && await mn.locator("h3").innerText() === "The menu" && /^data:image/.test(await mn.locator(".sv-menu-photo").getAttribute("src")), "the menu opens with its photo");
    ok(menuAsked && menuAsked.plates.length === 3 && menuAsked.plates.every((x) => x.id && x.name && x.foods.length && !("photo" in x)) && /^data:image/.test(menuAsked.image), "the read gets the menu's photo and the plates as names and foods, no photo of them");
    ok(/5 lines read/.test(await text(".sv-menu .sv-label")) && await mn.locator(".sv-menu-line").count() === 5 && await mn.locator(".sv-menu-line.on").count() === 2, "five lines as printed; the two matched ones marked");
    const mp = (await mn.locator(".sv-menu-plate").allInnerTexts()).map((x) => x.replace(/\s+/g, " "));
    ok(/Bruschetta Brusketi sa paradajzom, 150 g · starter ✓ matched/.test(mp[0]) && /Meatballs, mine Ćufte u paradajz sosu, pire, 300 g · main ✓ matched/.test(mp[1]) && /Goran's quesadilla Kesadilja sa piletinom \/ Kesadilja sa sirom not sure/.test(mp[2]), "each plate with its line, weight and course; one not sure: " + mp.join(" | "));
    s = await st();
    const after = s.served.find((x) => /Meatballs/.test(x.name));
    ok(after.menu?.grams === 300 && after.items.reduce((n, i) => n + i.grams, 0) === 300 && before.items.reduce((n, i) => n + i.grams, 0) === 245 && after.items.every((i) => i.est && i.est.high - i.est.low < i.grams * 0.32), "the menu's weight is the plate's total (245 g read, 300 g printed), with the menu's tighter range");
    ok(s.servedMenus?.length === 1 && s.servedMenus[0].lines.length === 5 && s.servedMenus[0].asks.length === 1, "the menu is kept with the visit, one question open");
    ok(/Goran's quesadilla: which one on the menu\?/.test(await text(".sv-menu-ask")) && await mn.locator(".sv-menu-ask .pill").count() === 2 && await mn.getByRole("button", { name: "Neither" }).count() === 1, "the one question: which of the two, or Neither");
    ok(/A menu weight is what the kitchen says, often before cooking/.test(await text(".sv-menu .sv-foot")), "the limit is said: a menu weight is the kitchen's word");
    const lowM = await mn.locator("button, label.pill").evaluateAll((xs) => xs.filter((x) => x.getBoundingClientRect().height < 44).map((x) => x.className));
    ok(lowM.length === 0, "every button at least 44 px: " + lowM.join(", "));
    await mn.getByRole("button", { name: "Kesadilja sa sirom, 280 g" }).click(); await page.waitForTimeout(400);
    s = await st();
    ok(s.served.find((x) => /quesadilla/.test(x.name)).menu?.name === "Kesadilja sa sirom" && s.servedMenus[0].asks.length === 0 && await mn.locator(".sv-menu-ask").count() === 0 && await mn.locator(".sv-menu-line.on").count() === 3, "the answer matches the plate and the question goes");
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "the menu fits the width");
    await mn.locator(".sv-back").click(); await page.waitForTimeout(400);
    ok(await g.getByRole("button", { name: "The menu ›" }).count() === 1 && await g.locator(".sv-menu-btn").count() === 0, "back on Recipes the visit says The menu");
    // ---- 5. a Served plate, open ----
    await g.locator(".sv-row").filter({ hasText: "Goran's quesadilla" }).click(); await page.waitForTimeout(500);
    const one = page.locator(".sv-one");
    ok(await one.locator("h3").innerText() === "Goran's quesadilla" && await one.locator(".sv-mark").count() === 1 && /Café Jadran/.test(await text(".sv-tags")), "the plate opens: its name, the Served mark, the visit");
    ok(/Read from a photo, not weighed\. A kitchen you did not cook in often uses more oil and butter/.test(await text(".sv-honest")), "the honest line");
    ok(await one.locator(".sv-food").count() === 2 && /^data:image/.test(await one.locator(".sv-photo").getAttribute("src")), "the photo and the foods as read");
    ok(/On the menu: Kesadilja sa sirom, 280 g/.test(await text(".sv-on-menu")) && /The menu gave the weight\. The amounts follow the menu now/.test(await text(".sv-tighter")), "the plate says its line on the menu, and that its amounts follow the menu");
    // step 2: the numbers, each with its range
    const nums = (await one.locator(".sv-num").allInnerTexts()).map((x) => x.replace(/\s+/g, " "));
    ok(nums.length === 5 && /^Energy about [\d,]+ kcal [\d,]+ to [\d,]+$/.test(nums[0]) && /^Protein about \d+ g \d+ to \d+ g$/.test(nums[1]) && /^Fat about/.test(nums[2]) && /^Carbs about/.test(nums[3]) && /^PD about [\d.]+ [\d.]+ to [\d.]+$/.test(nums[4]), "energy, protein, fat, carbs and PD, each about a number with its range: " + nums.join(" | "));
    const rg = (t) => { const m = t.replace(/,/g, "").match(/about ([\d.]+).*? ([\d.]+) to ([\d.]+)/); return m ? m.slice(1).map(Number) : [0, 0, 0]; };
    const [fm, fl, fh] = rg(nums[2]), [km, kl, kh] = rg(nums[0]);
    ok(kl < km && km < kh && fl <= fm && fm < fh && fh - fm > fm - fl, `the range holds the number; fat reaches further up than down (${fl}, ${fm}, ${fh})`);
    ok(/A guess with its range\. Fat can be higher than a photo shows/.test(await text(".sv-range-note")), "the line under the table says it is a guess");
    // Share the numbers: the picture, then the phone's share sheet
    await one.locator(".sv-share-it").click(); await page.waitForTimeout(1200);
    const sh = page.locator(".sv-share");
    ok(await sh.locator("h3").innerText() === "Share the numbers" && /^data:image\/jpeg/.test((await sh.locator("img.sv-picture").getAttribute("src")) ?? ""), "Share the numbers draws the picture");
    const dim = await sh.locator("img.sv-picture").evaluate((i) => new Promise((res) => { const j = new Image(); j.onload = () => res(j.naturalWidth + "x" + j.naturalHeight); j.src = i.src; }));
    ok(dim === "1080x1350", "the picture is 1080 by 1350: " + dim);
    await sh.getByRole("button", { name: "Send it ›" }).click(); await page.waitForTimeout(600);
    const shared = await page.evaluate(() => window.__shared);
    ok(shared.length === 1 && shared[0].files.length === 1 && shared[0].files[0].type === "image/jpeg" && /^goran-s-quesadilla\.jpg$/.test(shared[0].files[0].name) && shared[0].files[0].size > 20000, "Send it hands one picture to the share sheet: " + JSON.stringify(shared));
    ok(await sh.locator("button").evaluateAll((xs) => xs.every((x) => x.getBoundingClientRect().height >= 44)), "its buttons are at least 44 px");
    await sh.locator(".sv-back").click(); await page.waitForTimeout(300);
    ok(await page.locator(".sv-one").count() === 1, "Back returns to the plate");
    ok(await one.getByRole("button", { name: /Prepare it|Cook again/ }).count() === 0 && await one.getByRole("button", { name: "I ate this" }).count() === 1 && await one.getByRole("button", { name: "Put it on the Plate" }).count() === 1, "no cooking; I ate this and Put it on the Plate");
    const low2 = await one.locator("button").evaluateAll((xs) => xs.filter((x) => x.getBoundingClientRect().height < 44).map((x) => x.className));
    ok(low2.length === 0, "every button at least 44 px: " + low2.join(", "));
    const tight = rg(nums[0]);
    await one.locator(".sv-not-this").click(); await page.waitForTimeout(400);
    const wide = rg((await one.locator(".sv-num").first().innerText()).replace(/\s+/g, " "));
    ok(await one.locator(".sv-on-menu").count() === 0 && await one.locator(".sv-tighter").count() === 0 && (wide[2] - wide[1]) / wide[0] > (tight[2] - tight[1]) / tight[0] && wide[0] < tight[0] && !(await st()).served.find((x) => /quesadilla/.test(x.name)).menu, `Not this takes the match off; the amounts are the photo's again, with its wider range for their size (about ${tight[0]}, ${tight.slice(1).join(" to ")} was; about ${wide[0]}, ${wide.slice(1).join(" to ")} now)`);
    // DT271: an open plate says whose it is, and a tap moves it
    const whose1 = one.getByRole("radiogroup", { name: "Whose plate" });
    ok(await whose1.getByRole("radio", { name: "Someone else's" }).getAttribute("aria-checked") === "true", "the open plate says it is someone else's");
    await whose1.getByRole("radio", { name: "Mine" }).click(); await page.waitForTimeout(300);
    ok((await st()).served.find((x) => /quesadilla/.test(x.name)).mine === true, "a tap makes it mine");
    await whose1.getByRole("radio", { name: "Someone else's" }).click(); await page.waitForTimeout(300);
    ok((await st()).served.find((x) => /quesadilla/.test(x.name)).mine === false, "and someone else's again");
    // Remove asks first
    await one.locator(".sv-remove").click(); await page.waitForTimeout(200);
    ok((await st()).served.length === 3 && await one.getByRole("button", { name: "Remove this plate" }).count() === 1, "Remove asks first");
    await one.getByRole("button", { name: "Cancel" }).click(); await page.waitForTimeout(200);
    await one.locator(".sv-back").click(); await page.waitForTimeout(400);
    // ---- 6. I ate this, on a visit: your dishes as one meal ----
    await g.locator(".sv-row").filter({ hasText: "Meatballs, mine" }).click(); await page.waitForTimeout(400);
    await page.locator(".sv-one .sv-ate").click(); await page.waitForTimeout(400);
    const ate = page.locator(".sv-ate-card");
    ok(/When did you eat it\?/.test(await text(".sv-ate-card h3")) && await ate.locator(".sv-ate-dish").count() === 2 && /One meal\s*about [\d,]+ kcal · \d+ g protein/.test(await text(".sv-ate-total")), "it asks when; your two dishes and the one meal's total, not Goran's");
    ok(/^[\d,]+ to [\d,]+ kcal$/.test((await text(".sv-ate-range")).trim()), "the meal's range under the total: " + await text(".sv-ate-range"));
    ok(await ate.getByRole("radio", { name: /the day of the photo/ }).getAttribute("aria-checked") === "true" && await ate.getByRole("radio", { name: "Lunch" }).getAttribute("aria-checked") === "true", "the day of the photo and the meal by its time are set");
    ok(/Put it in Saturday's lunch, eaten/.test(await text(".sv-put")), "the button says where it goes: " + await text(".sv-put"));
    await ate.locator(".sv-put").click(); await page.waitForTimeout(600);
    s = await st();
    const fb = s.feedback[0];
    ok(s.feedback.length === 1 && fb.status === "eaten" && fb.meal.items.length === 4 && fb.meal.title === "Meatballs, mine" && fb.slot?.slotId === "lunch" && fb.slot?.date === "2026-11-07", "one meal logged: four foods, named after the main, in Saturday's lunch");
    ok(s.served.length === 3 && s.served.filter((x) => x.eatenAt).length === 2 && !s.served.find((x) => !x.mine).eatenAt, "the plates stay in Served; yours say they were eaten");
    ok(/In your day: Saturday/.test(await text(".sv-eaten")), "the open plate says it is in your day");
    // DT271: a plate you already ate, said to be someone else's: the meal stays in your day
    await page.locator(".sv-one").getByRole("radio", { name: "Someone else's" }).click(); await page.waitForTimeout(300);
    s = await st();
    ok(s.feedback.length === 1 && s.served.find((x) => /Meatballs/.test(x.name)).mine === false && !!s.served.find((x) => /Meatballs/.test(x.name)).eatenAt && /In your day/.test(await text(".sv-eaten")), "an eaten plate said to be someone else's: the meal stays in your day");
    await page.locator(".sv-one").getByRole("radio", { name: "Mine" }).click(); await page.waitForTimeout(300);
    await page.locator("nav button").filter({ hasText: "Today" }).click(); await page.waitForTimeout(900);
    // changed by DT373 (0.4.7): Today's rows have no picture; the meal, opened from its row, shows its photo
    ok(/Meatballs, mine/.test(await text(".today-meals")), "Today shows the meal, Meatballs, mine");
    await page.locator(".today-row").filter({ hasText: "Meatballs, mine" }).first().locator(".today-row-text").click(); await page.waitForTimeout(800);
    ok(/^(data:image|blob:)/.test((await page.locator(".past-meal img").first().getAttribute("src")) ?? ""), "the meal, opened from Today, shows its photo");
    await page.locator(".past-meal .pm-back").first().click(); await page.waitForTimeout(600);
    // ---- 7. Put it on the Plate; Remove ----
    await page.locator("nav button").filter({ hasText: "Recipes" }).click(); await page.waitForTimeout(800);
    await page.locator(".sv-row").filter({ hasText: "Goran's quesadilla" }).click(); await page.waitForTimeout(400);
    await page.locator(".sv-one .sv-remove").click(); await page.locator(".sv-one .sv-remove-yes").click(); await page.waitForTimeout(400);
    s = await st();
    ok(s.served.length === 2 && await page.locator(".sv-one").count() === 0 && /1 visit, 2 plates/.test(await text(".sv-group .rc-group-title")), "Remove this plate takes it off and goes back to Recipes");
    await page.locator(".sv-row").filter({ hasText: "Bruschetta" }).click(); await page.waitForTimeout(400);
    await page.locator(".sv-one .sv-plate-it").click(); await page.waitForTimeout(900);
    s = await st();
    ok(/\/plate$/.test(page.url()) && s.items.length === 2 && !s.photo && s.served.length === 2, "Put it on the Plate: its foods are on the Plate, the plate stays in Served");
    // ---- 8. Don't keep it; a dish the read cannot name is a main ----
    await page.locator(".plate-empty-link").click(); await page.locator(".plate-empty-link").click(); await page.waitForTimeout(500);
    await (await require("./more.cjs")(page, "mp")).click(); await page.waitForTimeout(1500);
    await page.locator(".camera-ui input[type=file]").setInputFiles(file); await page.waitForTimeout(1200);
    await require("./just-looking.cjs")(page);
    await page.getByRole("button", { name: "Read the plate" }).click(); await page.waitForTimeout(1800);
    await require("./not-counted.cjs")(page); await page.locator(".sv-plate").getByRole("radio", { name: "Mine" }).click(); await page.waitForTimeout(300); // changed by B150: Don't count it keeps the plate; it starts as someone else's, and a tap makes it mine
    s = await st();
    ok(s.served.length === 3 && s.served[0].name === "Apple strudel" && s.served[0].dish === "main" && s.served[0].visit === s.served[1].visit, "a dish the read cannot name is a main; a plate soon after joins the visit");
    await page.locator(".sv-drop").click(); await page.waitForTimeout(400);
    s = await st();
    ok(s.served.length === 2 && s.items.length === 1 && /Not kept/.test(await text(".sv-off")), "Don't keep it: off the list, the Plate keeps its foods and says so");
    // 0.3.121: reading the same photo again keeps what the plate was: not kept stays not kept
    await require("./one-more-photo.cjs")(page);
    await page.locator(".mp-help").getByLabel("Anything Chef Mealan should know?") /* B144 (0.3.150): the words box asks what is in it */.fill("apple strudel with cream");
    await page.locator(".mp-help .pill-primary").click(); await page.waitForTimeout(2000);
    s = await st();
    ok(s.served.length === 2 && s.photo?.keep === false && /Not kept/.test(await text(".sv-off")), "Read it again on a plate you did not keep: still not kept");
    // ---- DT274 (0.3.122, board Stories203): one Exploring, the pencil decides ----
    await page.locator(".plate-empty-link").click(); await page.locator(".plate-empty-link").click(); await page.waitForTimeout(500);
    await (await require("./more.cjs")(page, "mp")).click(); await page.waitForTimeout(1500);
    await page.locator(".camera-ui input[type=file]").setInputFiles(file); await page.waitForTimeout(1200);
    await require("./just-looking.cjs")(page);
    await page.getByRole("button", { name: "Read the plate" }).click(); await page.waitForTimeout(1800);
    await require("./not-counted.cjs")(page); await page.locator(".sv-plate").getByRole("radio", { name: "Mine" }).click(); await page.waitForTimeout(300); // changed by B150: Don't count it keeps the plate; it starts as someone else's, and a tap makes it mine
    s = await st();
    const n274 = s.served.length, fb274 = s.feedback.length;
    ok(s.photo?.who === "idea" && !!s.photo?.served && await page.locator(".sv-plate").count() === 1, "a plate kept as Served");
    await page.locator(".plan-line-pen").click(); await page.waitForTimeout(300);
    const say = await text(".for-say");
    ok(/A meal \(Breakfast, Lunch, Dinner\): your meal\. It counts in your day when you tap Eat it or I ate it\. If it was under Served, it leaves Served\. A tap on the chosen meal again takes it off\./.test(say) && await page.locator(".for-hint").count() === 0, "the pencil's sheet says what each choice does (changed by B150: No meal selected, and Don't count it keeps a photo's plate)");
    // back to a meal: your meal again, out of Served
    await page.locator(".meal-line-open .pcal-row").filter({ hasText: /^\s*Dinner/ }).click(); await page.waitForTimeout(600);
    await closeMeal(page); await page.waitForTimeout(300); // changed by B150: the X closes edit mode
    s = await st();
    ok(s.photo && s.photo.who !== "idea" && !s.photo.served && s.served.length === n274 - 1 && s.feedback.length === fb274 && s.items.length > 0, "the pencil on Dinner: your meal again, out of Served, the foods stay, nothing logged");
    ok(await page.locator(".sv-plate").count() === 0 && /Did you eat it\?/.test(await text("main")) && await page.locator(".rv-done").count() === 1 && await page.getByRole("button", { name: "Save as an idea" }).count() === 0, "the Served card is gone and the meal's read asks Did you eat it? (changed by B150 and DT318: the photo was read as yours, so its read shows)");
    // changed by B150: No meal selected takes the meal off and keeps nothing; Don't count it keeps the plate as Served again
    await require("./just-looking.cjs")(page); await page.waitForTimeout(300);
    s = await st();
    ok(s.photo && s.photo.who !== "idea" && !s.photo.served && !s.pick && s.served.length === n274 - 1, "changed by B150: the row No meal selected: no meal, and the plate is not kept as Served by it");
    await require("./not-counted.cjs")(page);
    s = await st();
    ok(s.photo?.who === "idea" && s.photo?.served?.byHand === true && s.served.length === n274 && s.served[0].mine === false && s.feedback.length === fb274, "changed by B150: Don't count it: kept as Served, not counted; nothing logged");
    ok(await page.locator(".sv-plate").count() === 1 && await page.locator(".mp-say").getByRole("button", { name: "Save as an idea" }).count() === 1 && await page.locator(".mp-say").getByRole("button", { name: "Ate it" }).count() === 0, "the Served card shows and the buttons are a kept plate's");
    ok(await page.locator(".sv-plate .sv-by").count() === 1, "the dish was not read for this plate, so only the name says filled by Chef Mealan");
    // 0.3.126 (blind run 10 November, finding 1): a recipe as a new plate lets go of the Served plate; the kept plate keeps its foods
    const kept126 = JSON.stringify((await st()).served[0].items.map((i) => [i.food.name, i.grams]));
    await page.goto(U + "/my-recipes/m-bowl"); await page.waitForTimeout(900);
    await require("./on-plate.cjs")(page);
    s = await st();
    ok(!s.photo && s.items.length === 2 && /Skyr/.test(s.items[0].food.name) && s.served.length === n274 && JSON.stringify(s.served[0].items.map((i) => [i.food.name, i.grams])) === kept126, "a recipe as a new plate: the Plate has the recipe, the Served plate keeps its own foods: " + s.served[0].items.map((i) => i.food.name).join(", "));
    ok(await page.locator(".sv-plate").count() === 0, "the Served card is off the Plate");
    // emptying the Plate takes nothing out of Served
    await page.locator(".plate-empty-link").click(); await page.locator(".plate-empty-link").click(); await page.waitForTimeout(600);
    s = await st();
    ok(!s.photo && s.items.length === 0 && s.served.length === n274, "emptying the Plate leaves the kept plate in Served");
    // ---- 9. Srpski and German ----
    for (const l of ["sr-Latn", "de"]) {
      await page.evaluate((l) => localStorage.setItem("chefmealan-lang", l), l);
      await page.setViewportSize({ width: l === "de" ? 360 : 390, height: 1500 });
      await page.goto(U + "/"); await page.waitForTimeout(900); await page.locator("nav button").nth(3).click(); await page.waitForTimeout(900);
      ok(!/Served|Mine ·|Others at the table/.test(await text(".sv-group")), `${l}: the group in the language: ` + (await text(".sv-group .rc-group-title")));
      ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${l}: Recipes fits the width`);
      await page.locator(".sv-row").first().click(); await page.waitForTimeout(400);
      ok(!/Read from a photo|I ate this|Put it on the Plate|Remove|Energy|about|Share the numbers/.test(await text(".sv-one")) && await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${l}: the plate in the language, fits the width: ` + (await page.evaluate(() => document.documentElement.scrollWidth + "/" + window.innerWidth)) + " " + ((await text(".sv-one")).match(/Read from a photo|I ate this|Put it on the Plate|Remove/) || [""])[0]); if (process.env.SHOT) await page.screenshot({ path: process.env.SHOT + `/sv-${l}.png`, fullPage: true });
      await page.locator(".sv-one .sv-ate").click(); await page.waitForTimeout(400);
      ok(!/When did you eat|Put it in|Another day/.test(await text(".sv-ate-card")) && await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${l}: I ate this in the language, fits the width: ` + await text(".sv-put"));
    }
    await ctx.close();
  } catch (e) { ok(false, "walkthrough crashed: " + (e && e.message)); }
  ok(errs.length === 0, `no page errors${errs.length ? ": " + errs.join(" | ") : ""}`);
  await b.close(); server.kill();
  console.log(fail ? `${fail} FAILED` : "all ok");
  process.exit(fail ? 1 : 0);
})();
