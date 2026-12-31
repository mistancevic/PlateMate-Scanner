// DT408, 1 January 2027, on main 0.4.42: shopping lists, a planned trip, places and answers are kept in my account. The real app on an account in memory (tests/account), two
// phones. As it is: what the app does. New: the same screens with the lists put on the phone as the account would bring them.
// BOARDS_SHOTS=<folder> node design/boards/shotDT408.cjs
const fs = require("node:fs"), path = require("node:path"), ROOT = path.resolve(__dirname, "../.."); process.chdir(ROOT);
const start = require(ROOT + "/tests/flows/plate157.cjs"), acc = require(ROOT + "/tests/account/start.cjs"), J = (x) => JSON.parse(JSON.stringify(x));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/dt408"; fs.mkdirSync(R, { recursive: true });
const sd = JSON.parse(fs.readFileSync("tests/flows/seed.json", "utf8")), mk = (id, name, k, p, icon) => J({ ...sd.foods[0], id, name, brand: "", notes: "", source: "reference", barcode: undefined, calories: k, protein: p, fats: 5, carbs: 5, fiber: 1, icon, photo: undefined, photos: undefined });
const F = [mk("len", "Lentils, dry", 350, 25, "🫘"), mk("bee", "Beef patty, grilled", 250, 18, "🥩"), mk("sky", "Skyr, natural", 63, 11, "🥛"), mk("oat", "Oats", 370, 13, "🥣"), mk("sal", "Salmon", 208, 20, "🐟"), mk("ric", "Rice, white, raw", 360, 7, "🍚"), mk("car", "Carrots", 41, 1, "🥕"), mk("let", "Lettuce", 15, 1, "🥬")];
const it = (l) => l.map(([k, g], i) => ({ id: k + i, food: F.find((f) => f.id === k), grams: g, locked: false }));
const rec = (id, title, l) => ({ id, title, makes: { n: 1, unit: "portions" }, items: it(l), portion: l.reduce((n, x) => n + x[1], 0), savedAt: "2026-11-10T10:00:00Z", steps: ["Cook it."] });
const RS = [rec("r1", "Lentil soup", [["len", 200], ["car", 100]]), rec("r2", "Burger with salad", [["bee", 300], ["let", 80]]), rec("r3", "Skyr with oats", [["sky", 450], ["oat", 75]]), rec("r4", "Salmon with rice", [["sal", 200], ["ric", 90]])];
const PIC = (f) => "data:image/jpeg;base64," + fs.readFileSync(path.join(__dirname, f)).toString("base64"); RS[0].photo = PIC("soup.jpg"); RS[1].photo = PIC("burgerDT401.jpg");
const M = (id) => { const r = RS.find((x) => x.id === id), k = r.items.reduce((n, i) => n + i.food.calories * i.grams / 100, 0), p = r.items.reduce((n, i) => n + i.food.protein * i.grams / 100, 0); return { title: r.title, kcal: Math.round(k), protein: Math.round(p), source: "mine", mealId: id, items: r.items, portion: r.portion, servings: 1, amount: 1, usual: 1 }; };
const day = (n) => { const T = new Date(Date.now() + n * 864e5); return `${T.getFullYear()}-${String(T.getMonth() + 1).padStart(2, "0")}-${String(T.getDate()).padStart(2, "0")}`; }, D1 = day(1);
const TAP = "#f0a81c", NEWO = "#2a72d9", RED = "#c0392b", PH = 844;
(async () => { const h = await start("3717"), dist = await acc.build(), sizes = {}, PLAN = Object.fromEntries([0, 1, 2, 3, 4, 5, 6].map((n) => [day(n), { breakfast: M("r3"), lunch: M(n % 2 ? "r2" : "r1"), dinner: M("r4") }]));
  const main = { state: { ...sd, foods: [], meals: [], feedback: [], items: [], title: "" }, recordsOnly: true, recordsMovedAt: "2026-11-01T00:00:00Z", photosMovedAt: "2026-12-01T00:00:00Z", foodsCount: F.length, role: "coach", updatedAt: "2026-12-20T10:00:00.000Z", region: "munich", goal: { band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "quick" }, personal: { dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, plan: Array(7).fill({ work: true, kind: "rest" }) }, safety: { situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConfirmedAt: "2026-10-06T09:00:00Z" } };
  const acct = () => acc.account({ main, records: { foods: F, recipes: RS, cards: [] } });
  const phone = async (keys, url, own = {}) => { const c = await acc.phone(h.b, { U: h.U, dist, acct: acct() }); const p = await c.newPage(); await p.setViewportSize({ width: 390, height: PH }); await p.goto(h.U + "/plan"); await p.waitForTimeout(4500); await p.evaluate((k) => { for (const [a, b] of Object.entries(k)) localStorage.setItem(a, JSON.stringify(b)); }, { "chefmealan-planned": PLAN, ...keys }); await p.evaluate(() => localStorage.setItem("chefmealan-region", "munich")); await p.goto(h.U + url); await p.waitForTimeout(3500); return p; };
  const shot = async (p, n) => { await p.evaluate(() => document.querySelectorAll(".toast").forEach((e) => (e.style.display = "none"))); await p.waitForTimeout(300); await p.screenshot({ path: `${R}/${n}.png` }); sizes[n] = [390, PH]; console.log(n); };
  // the frame lies over the element
  const mark = async (l, css) => { if (!(await l.count())) return console.log("nothing to mark"); await l.first().evaluate((e, c) => { if (getComputedStyle(e).position === "static") e.style.position = "relative"; const d = document.createElement("div"); d.className = "zz-mark"; d.style.cssText = "position:absolute;inset:1px;border:3px solid " + c + ";border-radius:14px;z-index:30;pointer-events:none"; e.appendChild(d); }, css); }, unmark = (p) => p.evaluate(() => document.querySelectorAll(".zz-mark").forEach((e) => e.remove()));
  const lists = async (p) => { await p.locator(".plan-shop").first().click(); await p.waitForTimeout(700); }, sheet = (p) => p.getByRole("dialog", { name: "Shopping lists" }), store = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("chefmealan-shopping-lists")));
  const tick = async (p, ...names) => { for (const n of names) { await sheet(p).locator(".shop-row").filter({ hasText: n }).first().click(); await p.waitForTimeout(250); } }, up = (p) => sheet(p).evaluate((e) => { e.scrollTop = 0; });
  // my list, made as I make it, with three foods in the basket
  let p = await phone({}, "/plan"); await lists(p); await p.locator(".shop-make").click(); await p.waitForTimeout(600); await tick(p, "Carrots", "Lentils", "Lettuce"); await up(p); const S = await store(p); await shot(p, "s-list");
  if (process.argv[2] !== "try") {
    await p.goto(h.U + "/menu"); await p.waitForTimeout(3000); await p.evaluate(() => scrollTo(0, 9999)); await p.getByRole("button", { name: "Sign out", exact: true }).first().evaluate((e, c) => (e.style.outline = "4px solid " + c), TAP); await shot(p, "s-out");
    p = await phone({}, "/plan"); await lists(p); await mark(sheet(p), RED); await shot(p, "s-gone");
    p = await phone({ "chefmealan-shopping-lists": S }, "/plan"); await lists(p); await mark(sheet(p).locator(".shop-list").first(), NEWO); await shot(p, "s-back");
    // the trip, the places, not the same
    const TRIP = { place: "belgrade", from: day(9), to: day(14) };
    p = await phone({ "chefmealan-trip": TRIP }, "/plan"); await shot(p, "t-now"); await mark(p.locator(".trip-card"), NEWO); await shot(p, "t-back");
    p = await phone({}, "/plan"); await mark(p.locator(".trip-link"), RED); await shot(p, "t-gone");
    p = await phone({ "chefmealan-places-on": ["limassol"], "chefmealan-places-started": ["limassol"] }, "/me/shop"); const pr = (q) => q.locator(".place-row").filter({ hasText: "Limassol" }); await pr(p).first().scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 200)); await shot(p, "p-now"); await mark(pr(p), NEWO); await shot(p, "p-back");
    p = await phone({}, "/me/shop"); await p.locator(".place-rows").first().scrollIntoViewIfNeeded(); await p.evaluate(() => scrollBy(0, 200)); await shot(p, "p-gone0");
    // two phones, each with a list
    const one = JSON.parse(JSON.stringify(S.lists[0])), at = (n, hh) => `${day(n)}T${hh}:00:00.000Z`; const two = { ...one, n: 1, madeAt: at(0, "09"), from: day(0), to: day(2), ticked: [], lines: one.lines.filter((x) => /Skyr|Oats|Salmon|Rice/.test(x.name)), meals: 6 }, older = { ...one, madeAt: at(-1, "09") };
    p = await phone({ "chefmealan-shopping-lists": { lists: [older], carry: null } }, "/plan"); await lists(p); await shot(p, "w-1");
    p = await phone({ "chefmealan-shopping-lists": { lists: [two], carry: null } }, "/plan"); await lists(p); await shot(p, "w-2");
    p = await phone({ "chefmealan-shopping-lists": { lists: [{ ...two, n: 2 }, { ...older, doneAt: at(0, "10") }], carry: null } }, "/plan"); await lists(p); await sheet(p).locator(".shop-earlier .menu-row small").first().evaluate((e) => { e.textContent = e.textContent.replace(/ · finished.*$/, ""); }); await sheet(p).evaluate((e) => { e.scrollTop = 99999; }); await p.waitForTimeout(300); await mark(sheet(p).locator(".shop-earlier .menu-row"), NEWO); await shot(p, "w-3");
    p = await phone({ "chefmealan-shopping-lists": { lists: [older], carry: null } }, "/plan"); await lists(p); await sheet(p).locator(".card-top span").first().evaluate((e) => { e.innerHTML = '<button type="button" class="link">‹ Shopping lists</button>'; }); await mark(sheet(p).locator(".shop-list").first(), NEWO); await shot(p, "w-4");
    // Sign out with something that is not sent
    fs.copyFileSync("/home/claude/boards/dt387/e-1.png", R + "/e-1.png"); sizes["e-1"] = [390, 844];
    fs.writeFileSync(path.join(__dirname, "sizesDT408.json"), JSON.stringify(sizes, null, 1)); }
  await h.end(); process.exit(0); })().catch((e) => { console.log(e.message); process.exit(1); });
