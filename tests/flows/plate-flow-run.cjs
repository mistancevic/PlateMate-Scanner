// Helper of plate-flow.cjs (390 wide) and plate-flow-360.cjs (360 wide, with Srpski and German): DT379, every criterion.
const start = require("./plate157.cjs");
const fs = require("node:fs");
const F = (sd, re) => sd.foods.find((f) => re.test(f.name));
const SOUP = (sd) => ({ id: "m-lentil", title: "Lentil soup", items: [{ id: "l1", food: F(sd, /^Eggs/), grams: 120, locked: true }, { id: "l2", food: F(sd, /^Oats/), grams: 60, locked: true }], portion: 180, savedAt: "2026-10-20T10:00:00Z", steps: ["Rinse the lentils.", "Simmer 25 minutes with the vegetables.", "Season and serve."] });
const NOWISO = "2026-11-15T16:40:00.000Z"; // 17:40, the clock says 18:00: a plate of now
const mine = (sd, x = {}) => { sd.meals = [SOUP(sd)]; sd.items = [{ id: "c1", food: F(sd, /^Chicken breast/), grams: 150, locked: false }, { id: "c2", food: F(sd, /^Rice/), grams: 180, locked: false }]; sd.title = "Chicken and rice"; sd.plateAt = NOWISO; Object.assign(sd, typeof x === "function" ? x(sd) : x); };
const FIVE = (sd) => ({ title: "", items: [/^Chicken breast/, /^Rice/, /^Banana/, /^Almonds/, /^Greek yogurt/].map((re, i) => ({ id: "m" + i, food: F(sd, re), grams: [150, 180, 120, 30, 150][i], locked: false })) });
const OLD = (sd) => ({ title: "", plateAt: "2026-11-15T07:10:00.000Z", items: [["Quark", 250], ["Whey", 30], ["Milk", 150], ["Chicken breast", 150], ["Rice", 180]].map(([n, g], i) => ({ id: "o" + i, food: sd.foods.find((f) => f.name.startsWith(n)), grams: g, locked: false })) }); // 08:10
const names = (s) => s.items.map((i) => i.food.name.split(",")[0]).join(", ");
const GONE = /Did you eat it|Your plate is not empty|Keep working on it|Save my plate for later|Clear my plate|Start a new plate/;
const NOMEAL = "No meal and day were chosen for it, so it does not count in any day's kcal and protein.";
module.exports = async (PORT, width) => { const h = await start(PORT); const { ok } = h; try {
  const SHOTS = process.env.SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  {
    const at = ` (${width})`, t = (p, ms = 900) => p.waitForTimeout(ms);
    const snap = async (p, name) => { if (SHOTS) await p.screenshot({ path: `${SHOTS}/${name}-${width}.png`, fullPage: true }); };
    const open = async (x, o = {}) => { const p = await h.open({ foods: [], seed: (sd) => mine(sd, x), ...o }); await p.setViewportSize({ width, height: width === 390 ? 844 : 740 }); await t(p, 400); return p; };
    const reopen = async (p) => { await p.goto(h.U + "/today"); await t(p, 1500); };
    const nav = async (p, id) => { await p.locator(`nav.bottom-nav [data-nav="${id}"]`).click(); await t(p, 1000); };
    const soup = async (p) => { await nav(p, "recipes"); await p.getByText("Lentil soup").first().click(); await t(p); };
    const put = async (p) => { await soup(p); await p.getByRole("button", { name: "Put it on the Plate" }).click(); await t(p, 1200); };
    const say = async (p, sel = ".plate-note") => ((await p.locator(sel).first().innerText().catch(() => "")) || "").replace(/\s+/g, " ").replace(/^CHEF MEALAN\s*/i, "").trim();
    const fits = (p, sel) => p.evaluate((sel) => { const c = document.querySelector(sel); if (!c) return false; const r = c.getBoundingClientRect(); return document.documentElement.scrollWidth <= innerWidth && r.left >= 0 && r.right <= innerWidth && [...c.querySelectorAll("p,button,input,b")].every((e) => { const q = e.getBoundingClientRect(); return q.left >= r.left - 1 && q.right <= r.right + (e.matches(".photo-check-x") ? 9 : 1) && e.scrollWidth <= e.clientWidth + 1 || getComputedStyle(e).display === "inline"; }); }, sel);
    // changed by DT382 (0.4.17, product model 3.6): no Draft; the plate kept in My recipes is a normal item
    const draft = (s, title = "Chicken and rice") => s.meals.filter((m) => !m.draft && m.title === title);

    // ---- AC1, AC2: a plate from earlier, as I left it, with one quiet line
    let p = await open(OLD), s = await h.st(p), m = await h.main(p);
    ok(!GONE.test(m) && /^Quark.*Rice$/.test(names(s)) && s.items.length === 5 && (await p.locator(".topbar .plate-status").innerText()).trim() === "New" && await p.locator(".pd-num").count() >= 1 && await p.locator(".meal-line").count() === 1, "AC1: the Plate shows my five foods, New (changed by DT382), the PD card and Meal and day; no Did you eat it? and no four buttons" + at);
    ok(await say(p, ".plate-since") === "This plate is from today, 08:10. No meal and day are chosen for it, so it does not count in any day's kcal and protein. If you ate it, choose them in Meal and day, just below." && await p.locator(".plate-since button").count() === 0, "AC2: Chef Mealan's line, with no button: " + await say(p, ".plate-since") + at);
    ok(await p.evaluate(() => { const a = document.querySelector(".plate-since").getBoundingClientRect(), b = document.querySelector(".meal-line").getBoundingClientRect(); return a.bottom <= b.top + 1 && b.top - a.bottom < 40; }) && await fits(p, ".plate-since"), "AC2: it stands just above Meal and day, and fits" + at);
    await snap(p, "ac2");
    // the plate closed and opened: the same
    await reopen(p); await nav(p, "plate"); ok(/^This plate is from today, 08:10\./.test(await say(p, ".plate-since")) && (await h.st(p)).items.length === 5, "AC1, AC2: the app closed and opened: the same plate, the same line" + at);
    // ---- AC3: Ate it is choosing its meal
    await p.locator(".meal-line .plan-line-pen").first().click(); await t(p); await h.row(p, "Breakfast", ".meal-sheet").click(); await t(p, 1300); s = await h.st(p);
    ok(s.feedback.length === 1 && s.feedback[0].slot?.name === "Breakfast" && s.feedback[0].status === "eaten" && (await p.locator(".topbar .plate-status").innerText()).trim() === "New" && await p.locator(".plate-since").count() === 0, "AC3: Breakfast chosen: eaten at its time, and the line is gone; changed by DT382: the tag says New" + at);
    await snap(p, "ac3"); await p.context().close();
    // the same for every plate from earlier: a recipe that came in by a link, whose one way to a meal was Did you eat it?
    p = await open((sd) => { const items = [{ id: "c1", food: F(sd, /^Chicken breast/), grams: 150, locked: false }, { id: "c2", food: F(sd, /^Rice/), grams: 180, locked: false }]; return { items, title: "Link bowl", fromRecipe: "m-i", plateAt: "2026-11-14T12:11:00.000Z", meals: [{ id: "m-i", title: "Link bowl", items, portion: 330, makes: { n: 1, unit: "portions" }, savedAt: "2026-11-01T10:00:00Z", steps: ["Cook."], source: { from: "link", name: "Blog", at: "2026-11-01T10:00:00Z" } }] }; });
    ok(/^This plate is from yesterday, 13:11\./.test(await say(p, ".plate-since")), "AC2: a recipe from a link, on the Plate since yesterday: the same line" + at);
    await p.locator(".meal-line .plan-line-pen").first().click(); await t(p); await h.row(p, "Lunch", ".meal-sheet").click(); await t(p, 1300); s = await h.st(p);
    ok(s.feedback.length === 1 && s.feedback[0].slot?.date === "2026-11-14" && s.feedback[0].slot.slotId === "lunch" && (await p.locator(".topbar .plate-status").innerText()).trim() === "New" && await p.getByRole("button", { name: /^Prepare it/ }).count() === 1, "AC3: yesterday's Lunch chosen: it counts there; one Prepare it; changed by DT382: the tag says New" + at);
    await reopen(p); ok((await h.st(p)).feedback.length === 1, "AC3: the same after the app closes and opens" + at); await p.context().close();
    // ---- AC4: a change ends the line, for good
    p = await open(OLD); await p.getByLabel(/^Remove|^Take/).first().count(); await h.addFood(p, "Banana"); await h.closeMore(p); s = await h.st(p);
    ok(s.items.length === 6 && await p.locator(".plate-since").count() === 0 && !GONE.test(await h.main(p)), "AC4, AC16: a food joins the plate from earlier, nothing is asked, and the line is gone" + at);
    await reopen(p); await nav(p, "plate"); ok(await p.locator(".plate-since").count() === 0 && (await h.st(p)).items.length === 6, "AC4: it does not come back for this plate, also after the app closes and opens" + at); await p.context().close();
    // ---- AC5: Recipe builder too
    p = await open((sd) => ({ ...OLD(sd), title: "Quark bowl", builder: { door: "new" } })); m = await h.main(p);
    ok(!GONE.test(m) && await p.locator(".plate-since").count() === 1 && /Steps/.test(m) && !/Save to My recipes/.test(m) && await p.locator("main input").first().inputValue() === "Quark bowl", "AC5: Recipe builder shows my recipe, its name and its Steps card, with the same line; no screen over it (changed by DT382: no Save to My recipes)" + at); await snap(p, "ac5"); await p.context().close();
    // ---- AC6: from a photo of yesterday
    const JPG = "data:image/jpeg;base64," + fs.readFileSync(require("node:path").join(__dirname, "plate.jpg")).toString("base64");
    p = await open({ photo: { image: JPG, at: "2026-11-14T12:11:00.000Z", unsure: null }, plateAt: "2026-11-14T12:11:00.000Z" });
    ok(/^This plate is from yesterday, 13:11\. /.test(await say(p, ".plate-since")) && !GONE.test(await h.main(p)), "AC6: a plate from a photo of yesterday: " + (await say(p, ".plate-since")).slice(0, 45) + at);
    await p.locator(".meal-line .plan-line-pen").first().click(); await t(p);
    ok(/14/.test((await p.locator(".pcal-day.on").first().innerText()).replace(/\s+/g, " ")) || /Yesterday|Saturday|Sat/i.test(await p.locator(".pcal-day.on").first().innerText()), "AC6: Meal and day opens on that day: " + (await p.locator(".pcal-day.on").first().innerText()).replace(/\s+/g, " ") + at);
    await h.row(p, "Lunch").click(); await t(p, 1200); await p.locator(".pe-ate").click(); await t(p, 1200); s = await h.st(p);
    ok(s.feedback.length === 1 && s.feedback[0].slot?.date === "2026-11-14" && s.feedback[0].slot.slotId === "lunch" && s.feedback[0].hasPhoto && new Date(s.feedback[0].createdAt).toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" }) === "2026-11-14", "AC6: yesterday's Lunch, then Ate it: it is there, with its photo" + at); await p.context().close();

    // ---- AC7: New recipe at once, from a long press on Plate
    const newRecipe = async (p) => { const r = await p.locator('nav.bottom-nav [data-nav="plate"]').boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await t(p, 700); await p.mouse.up(); await t(p, 400); await p.locator('.hold-menu[data-hold="plate"] [data-tile="new"]').click(); await t(p, 1200); };
    p = await open(); await newRecipe(p); s = await h.st(p);
    ok(!GONE.test(await h.main(p)) && s.items.length === 0 && s.builder?.door === "new" && /Name your recipe/.test(await p.locator("main input").first().getAttribute("placeholder")), "AC7: Recipe builder opens empty with no question" + at);
    ok(await say(p) === `Chicken and rice was on your Plate. You started a new recipe, so this is a new plate. Chicken and rice is saved in My recipes. ${NOMEAL}`, "AC7: the message: " + await say(p) + at);
    ok(await p.locator(".plate-note-x").count() === 1 && await p.locator(".plate-note-go").count() === 0 && await fits(p, ".plate-note") && await p.evaluate(() => { const x = document.querySelector(".plate-note-x").getBoundingClientRect(), t = document.querySelector(".plate-note p").getBoundingClientRect(); return x.top < t.bottom && x.left >= t.right - 1 && x.width >= 44 && x.height >= 44; }), "AC7: ✕ on the words' row, no button; it fits" + at);
    ok(draft(s).length === 1 && draft(s)[0].items.length === 2, "AC17: my plate is in My recipes, with its two foods (changed by DT382: no Draft)" + at); await snap(p, "ac7");
    await reopen(p); await nav(p, "plate"); s = await h.st(p); ok(draft(s).length === 1 && /You started a new recipe/.test(await say(p)) && s.builder?.door === "new", "AC17: the app closed and opened: my plate in My recipes, the empty Recipe builder and the message are there" + at);
    await p.locator(".plate-note-x").click(); await t(p, 400); ok(await p.locator(".plate-note").count() === 0 && draft(await h.st(p)).length === 1, "AC7: ✕ closes the message; my plate stays in My recipes" + at);
    await nav(p, "recipes"); await p.getByText("Chicken and rice").first().click(); await t(p, 1200); await p.getByRole("button", { name: "Edit recipe", exact: true }).first().click(); await t(p, 1300); s = await h.st(p); ok(names(s) === "Chicken breast, Rice" && s.builder?.door === "edit", "AC17, changed by DT382: its card opens its page; Edit recipe opens it on the Plate again" + at); await p.context().close();
    // from a plate from earlier (DT379.3a), then Edit recipe, then Prep steps
    p = await open(OLD); await newRecipe(p); ok(/^Quark, (Whey protein|Whey)[^.]* and 3 more was on your Plate\. You started a new recipe/.test(await say(p)) && !GONE.test(await h.main(p)), "AC7: the same over a plate from earlier, with its name: " + (await say(p)).slice(0, 60) + at); await p.context().close();
    p = await open(); await soup(p); await p.getByRole("button", { name: /^Edit/ }).first().click(); await t(p, 1200); s = await h.st(p);
    ok(await p.locator(".plate-note").count() === 0 && draft(s).length === 1 && s.builder?.recipeId === "m-lentil" && s.title === "Lentil soup" && !GONE.test(await h.main(p)), "AC7, changed by DT382 (DT382.4a): Edit recipe: at once, no message about the plate I had; it is in My recipes" + at); await snap(p, "ac7-edit"); await p.context().close();

    // ---- AC8: Prepare it is independent of my plate
    const prep = async (p) => { await soup(p); await p.getByRole("button", { name: /^Prepare it/ }).first().click(); await t(p, 1500); };
    // changed by DT382: my plate is in My recipes from its first food; nothing else is saved
    const asLeft = (s) => names(s) === "Chicken breast, Rice" && s.title === "Chicken and rice" && s.plateAt === NOWISO && s.items.map((i) => i.grams).join() === "150,180" && s.meals.length === 2 && s.meals.some((m) => m.id === s.draftId && m.items.length === 2) && !(s.later ?? []).length;
    p = await open(); await prep(p); s = await h.st(p); m = await h.body(p);
    ok(/Put out what you need/.test(m) && !GONE.test(m) && await p.locator(".plate-note").count() === 0 && !/was on your Plate/.test(m), "AC8: preparing starts at once: no screen before it, no message about my plate" + at); await snap(p, "ac8-prep");
    await p.getByRole("button", { name: /Close/ }).first().click(); await t(p, 1200); s = await h.st(p);
    ok(/\/my-recipes\/m-lentil/.test(p.url()) && /Lentil soup/.test(await h.main(p)) && await p.getByRole("button", { name: "Put it on the Plate" }).count() === 1, "AC8: Close: I am back on Lentil soup's page, not on the Plate" + at);
    ok(await p.locator('nav.bottom-nav [data-nav="plate"]').evaluate((e) => !e.querySelector("[class*=dot]")), "AC8, changed by DT382: no dot on Plate (nothing is unsaved)" + at);
    await nav(p, "plate"); s = await h.st(p); ok(asLeft(s) && await p.locator(".plate-note").count() === 0, "AC8: Plate: chicken and rice as I left them: foods, amounts, name and time; nothing more in My recipes or Saved for later" + at); await snap(p, "ac8-plate");
    // the app closed in the middle of preparing
    await p.context().close(); p = await open(); await prep(p); await reopen(p); await nav(p, "plate"); s = await h.st(p); ok(asLeft(s), "AC8: the app closed in the middle of preparing and opened: my plate as I left it" + at);
    ok(s.cook && s.cook.stage === "make" && s.cook.title === "Lentil soup", "AC8: the preparing waits too, with Go on" + at);
    // go on, finish, and record the meal
    // go on, finish, and record the meal: my plate is as I left it after that too
    const CE = require("./cook-eat.cjs");
    await nav(p, "home"); await p.locator("main button").filter({ hasText: /^Go on/ }).first().click(); await t(p, 1500); ok((await h.st(p)).title === "Lentil soup" && /Lentil soup/.test(await h.body(p)), "AC8: Go on: the soup again" + at);
    await CE.toEnd(p); await CE.cooked(p); await CE.ate(p, "Dinner"); await t(p, 1200); s = await h.st(p);
    ok(s.feedback.length === 1 && s.feedback[0].meal.title === "Lentil soup", "AC8: the soup is recorded" + at);
    await nav(p, "plate"); s = await h.st(p); ok(asLeft(s) && s.feedback[0].meal.title === "Lentil soup" && s.feedback[0].meal.items.length === 2 && /Choose a meal and a day/.test(await h.line(p)), "AC8: after the meal is recorded: my plate as I left it, in no meal; the record holds the soup only" + at); await p.context().close();
    // a plate planned for Dinner is still planned for Dinner after preparing something else
    p = await open(); await p.locator(".meal-line .plan-line-pen").first().click(); await t(p); await h.row(p, "Dinner", ".meal-sheet").click(); await t(p, 1300); await prep(p); await p.getByRole("button", { name: /Close/ }).first().click(); await t(p, 1200); await nav(p, "plate"); s = await h.st(p);
    ok(asLeft(s) && /^Dinner/.test(await h.line(p)) && s.plannedAt?.slotId && (await p.locator(".topbar .plate-status").innerText()).trim() === "New" /* changed by DT382 */ && (await h.plan(p))["2026-11-15"]?.dinner?.title === "Chicken and rice", "AC8: my plate was planned for Dinner: it still is, after preparing the soup" + at); await p.context().close();

    // ---- AC9: nothing on the Plate
    p = await open({ items: [], title: "", plateAt: undefined }); await put(p); s = await h.st(p);
    ok(s.items.length === 2 && s.title === "Lentil soup" && s.meals.length === 1 && await p.locator(".plate-note").count() === 0 && !GONE.test(await h.main(p)) && (await p.locator(".topbar .plate-status").innerText()).trim() === "New", "AC9: no plate yet: Lentil soup is the plate, New (changed by DT382); nothing is asked and nothing is said" + at); await p.context().close();

    // ---- AC10, AC10b, AC12: a recipe from elsewhere
    p = await open(); await put(p); s = await h.st(p); m = await h.main(p);
    ok(names(s) === "Eggs, Oats" && !GONE.test(m) && !/Open it in My recipes ›|Undo/.test(m), "AC10, AC12: Lentil soup on its own plate at once; no screen, no Open it in My recipes, no Undo" + at);
    ok(await say(p) === `Chicken and rice was on your Plate. You put Lentil soup on the Plate, so this is a new plate. Chicken and rice is saved in My recipes. ${NOMEAL} Put them together`, "AC10: the message: " + await say(p) + at);
    ok(await p.evaluate(() => { const c = document.querySelector(".plate-note").getBoundingClientRect(), b = document.querySelector(".plate-note-go button").getBoundingClientRect(), t = document.querySelector(".plate-note p").getBoundingClientRect(); return b.top >= t.bottom && c.right - b.right < 24 && b.height >= 44; }) && await fits(p, ".plate-note"), "AC10: Put them together stands alone on its own row, on the right; it fits" + at); await snap(p, "ac10");
    await reopen(p); await nav(p, "plate"); await t(p, 900); ok(await p.locator(".plate-note-go").count() === 1 && draft(await h.st(p)).length === 1, "AC17: the app closed and opened: my plate in My recipes and the message are there" + at);
    await p.getByRole("button", { name: "Put them together" }).click(); await t(p, 1200); s = await h.st(p);
    ok(names(s) === "Chicken breast, Rice, Eggs, Oats" && s.title === "Chicken and rice" && s.items[2].dish?.title === "Lentil soup" && s.plateAt === NOWISO && s.meals.length === 2 && s.meals.some((m) => m.id === s.draftId && m.items.length === 4) && await p.locator(".plate-note").count() === 0, "AC10b, changed by DT382: chicken and rice are back with Lentil soup next to them; the card is gone; my plate in My recipes follows it, four foods" + at); await snap(p, "ac10b");
    await reopen(p); await nav(p, "plate"); ok((await h.st(p)).items.length === 4, "AC10b: the same after the app closes and opens" + at); await p.context().close();
    p = await open(); await put(p); await t(p, 900); await h.addFood(p, "Banana"); await h.closeMore(p); s = await h.st(p); ok(await p.locator(".plate-note").count() === 0 && s.items.length === 3 && draft(s).length === 1, "AC10b: I change the plate first: the button is gone with the card, my plate stays in My recipes" + at); await p.context().close();
    // a meal from the Plan
    const planned = (sd) => ({ "2026-11-15": { dinner: { title: "Chicken bowl", kcal: 480, protein: 50, source: "mine", items: [{ id: "p1", food: F(sd, /^Rice/), grams: 200, locked: false }, { id: "p2", food: F(sd, /^Eggs/), grams: 120, locked: false }], portion: 320 } } });
    { const sd = JSON.parse(fs.readFileSync(require("node:path").join(__dirname, "seed.json"), "utf8")); p = await open({}, { planned: planned(sd) }); }
    await nav(p, "plan"); await p.getByText("Chicken bowl").first().click(); await t(p); const fit = p.getByRole("button", { name: /on the Plate/ }); if (await fit.count()) { await fit.first().click(); await t(p, 1300); s = await h.st(p);
      ok(names(s) === "Rice, Eggs" && /^Chicken and rice was on your Plate\. You put Chicken bowl on the Plate, so this is a new plate\./.test(await say(p)) && await p.locator(".plate-note-go").count() === 1 && draft(s).length === 1 && !GONE.test(await h.main(p)), "AC10: a meal from the Plan, the same" + at); } else ok(false, "AC10: a meal from the Plan: no button to the Plate: " + (await h.main(p)).slice(0, 200));
    await p.context().close();

    // ---- AC13: a photo on the Plate, with a plate there: check, then add
    p = await open((sd) => ({ title: "Eggs and oats", items: [{ id: "e1", food: F(sd, /^Eggs/), grams: 120, locked: false }, { id: "e2", food: F(sd, /^Oats/), grams: 60, locked: false }] }));
    await h.toPhoto(p, false); m = await h.main(p); ok(!GONE.test(m) && await p.locator(".warn-box").count() === 0 && /Read the plate/.test(m), "AC13: the photo screen has no warning" + at); await snap(p, "ac13-photo");
    await h.readIt(p); ok(await say(p) === "This is what I see in your photo. The amounts are estimates. Check them, then add them to your plate." && await p.locator(".photo-check-row").count() === 2 && await p.locator(".photo-check .pill").count() === 1 && await p.locator(".pa-photo").count() === 1 && !/Read the plate/.test(await h.main(p)) && (await h.st(p)).items.length === 2, "AC13: under the photo, what Chef Mealan sees: two foods as rows and one button; nothing is added yet" + at);
    ok(await fits(p, ".photo-check") && await p.evaluate(() => { const c = document.querySelector(".photo-check").getBoundingClientRect(), b = document.querySelector(".photo-check-go button").getBoundingClientRect(); return c.right - b.right < 4; }), "AC13: it fits, Add to my plate on the right" + at); await snap(p, "ac13-check");
    await p.locator(".photo-check-g").first().fill("200"); await p.locator(".photo-check-x").last().click(); await t(p, 300); await p.getByRole("button", { name: "Add to my plate" }).click(); await t(p, 1200); s = await h.st(p);
    ok(names(s) === "Eggs, Oats, Chicken breast" && s.items[2].grams === 200 && !s.items[2].est && s.title === "Eggs and oats" && !GONE.test(await h.main(p)), "AC13: the food I kept, with my amount, is next to eggs and oats; the one I left out is not" + at); await p.context().close();
    p = await open((sd) => ({ title: "Eggs and oats", items: [{ id: "e1", food: F(sd, /^Eggs/), grams: 120, locked: false }, { id: "e2", food: F(sd, /^Oats/), grams: 60, locked: false }] })); await h.toPhoto(p, false); await h.readIt(p); await p.getByRole("button", { name: "Add to my plate" }).click(); await t(p, 1200); s = await h.st(p);
    ok(s.items.length === 4 && s.items.slice(2).every((i) => i.est) && /~/.test(await h.main(p)) && s.meals.length === 2 && s.meals.some((m) => m.id === s.draftId && m.items.length === 4), "AC13: both foods as read, marked ~; changed by DT382: my plate in My recipes follows it, nothing else is saved" + at); await snap(p, "ac13-added"); await reopen(p); ok((await h.st(p)).items.length === 4, "AC13: the same after the app closes and opens" + at); await p.context().close();

    // ---- AC14: a plate in a meal
    p = await open(); await p.locator(".meal-line .plan-line-pen").first().click(); await t(p); await h.row(p, "Dinner", ".meal-sheet").click(); await t(p, 1300); await put(p); s = await h.st(p); let pl = (await h.plan(p))["2026-11-15"]?.dinner;
    ok(/Chicken and rice is saved in My recipes\. It stays in Dinner today, planned, with its \d+ kcal and \d+ g protein\.$/.test(await say(p)) && await p.locator(".plate-note-go").count() === 0, "AC14: planned for Dinner: " + (await say(p)).slice(-75) + at);
    ok(pl?.title === "Chicken and rice" && pl.items.length === 2 && names(s) === "Eggs, Oats" && /Choose a meal and a day/.test(await h.line(p)), "AC14: it stays in Dinner, and the new plate is in no meal" + at); await snap(p, "ac14");
    await reopen(p); pl = (await h.plan(p))["2026-11-15"]?.dinner; ok(pl?.title === "Chicken and rice" && pl.items.length === 2, "AC14: the same after the app closes and opens" + at); await p.context().close();
    p = await open(); await p.locator(".meal-line .plan-line-pen").first().click(); await t(p); await h.row(p, "Breakfast", ".meal-sheet").click(); await t(p, 1300); await newRecipe(p); s = await h.st(p);
    ok(/It stays in Breakfast today, eaten, with its \d+ kcal and \d+ g protein\.$/.test(await say(p)) && s.feedback.length === 1 && s.feedback[0].meal.items.length === 2, "AC14: eaten at Breakfast, then New recipe: " + (await say(p)).slice(-76) + at); await p.context().close();

    // ---- AC15: the name
    p = await open(FIVE); await put(p); s = await h.st(p); ok(/^Chicken breast, Rice and 3 more was on your Plate\./.test(await say(p)) && draft(s, "Chicken breast, Rice and 3 more").length === 1, "AC15: no name: the first two foods and a count, and my plate in My recipes has that name" + at); await p.context().close();
    p = await open({ title: "Sunday roast with potatoes, carrots and gravy" }); await put(p); s = await h.st(p); ok(/^Sunday roast with potatoes… was on your Plate\./.test(await say(p)) && draft(s, "Sunday roast with potatoes, carrots and gravy").length === 1, "AC15: a long name is cut at a word; the full name stays in My recipes" + at); await p.context().close();

    // ---- AC17: plates saved for later before this release
    p = await open((sd) => ({ items: [], title: "", plateAt: undefined, later: [{ id: "lt", at: "2026-11-14T12:00:00.000Z", kind: "plate", plate: { items: [{ id: "q", food: F(sd, /^Banana/), grams: 120, locked: false }], title: "Snack plate", portion: null } }] }));
    ok(/Snack plate/.test(await h.main(p)) && await p.getByRole("button", { name: /Continue/ }).count() === 1, "AC17: a plate saved for later before is still listed, with Continue" + at); await p.getByRole("button", { name: /Continue/ }).click(); await t(p); ok(names(await h.st(p)) === "Banana", "AC17: Continue brings it back" + at); await p.context().close();

    // ---- AC18: Srpski and German at 360
    // changed by DT382: no Draft; the message says the plate is saved in My recipes
    if (width === 360) for (const [lang, since, msg, btn, check] of [
      ["sr-Latn", /^Ovaj tanjir je od danas, 08:10\. Za njega nisu izabrani obrok i dan/, /^Na tvom Tanjiru je bilo: Chicken breast, Rice i još 3\. Stavljaš Lentil soup na Tanjir, pa je ovo novi tanjir\. Sačuvano u Mojim receptima: Chicken breast, Rice i još 3\. Za njega nisu izabrani obrok i dan/, "Stavi ih zajedno", /^Ovo vidim na tvojoj fotografiji\./],
      ["de", /^Dieser Teller ist von heute, 08:10\. Für ihn sind keine Mahlzeit/, /^Auf deinem Teller war: Chicken breast, Rice und 3 weitere\. Du hast Lentil soup auf den Teller gelegt, also ist das ein neuer Teller\. Unter Meine Rezepte gespeichert: Chicken breast, Rice und 3 weitere\. Für ihn wurden keine Mahlzeit/, "Zusammenlegen", /^Das sehe ich auf deinem Foto\./]]) {
      const inLang = async (x) => { const p = await open(x); await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.goto(h.U + "/plate"); await t(p, 1500); return p; };
      p = await inLang(OLD); ok(since.test(await say(p, ".plate-since")) && await fits(p, ".plate-since"), `AC18: ${lang}: the line fits: ` + await say(p, ".plate-since")); await snap(p, "ac18-since-" + lang); await p.context().close();
      p = await inLang(FIVE); await soup(p); await p.getByRole("button", { name: require(`../../src/i18n/${lang}.json`).screens["recipe.putOnPlate"].text, exact: true }).first().click(); await t(p, 1300); ok(msg.test(await say(p)) && (await p.locator(".plate-note-go button").innerText()).trim() === btn && await fits(p, ".plate-note"), `AC18: ${lang}: the message and ${btn} fit: ` + await say(p)); await snap(p, "ac18-msg-" + lang); await p.context().close();
      p = await inLang((sd) => ({ items: [{ id: "e1", food: F(sd, /^Eggs/), grams: 120, locked: false }] })); await h.toPhoto(p, false); await h.readIt(p); ok(check.test(await say(p)) && await fits(p, ".photo-check"), `AC18: ${lang}: the check of a photo fits: ` + await say(p)); await snap(p, "ac18-check-" + lang); await p.context().close();
    }
  }
} catch (e) { ok(false, "the walkthrough stopped: " + e.message.slice(0, 600)); } await h.end(); };
