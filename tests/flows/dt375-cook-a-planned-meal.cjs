// Story DT375, Cook a planned meal (0.4.36, board Stories356; Coach Milan, Go 30 December 2026, 07:28). A planned meal's page has
// its Plan block on top, above the photo, with Prepare it in words; its card on Today and in the Plan says Planned, Cooking now
// with the step, or Cooked, and has no button. Cooked for another day leads to that day in the Plan. The cross of a meal's card
// stands in its top right corner (design rule D18). The checks name the criteria AC1 to AC14 of the board.
const start = require("./plate157.cjs"), fs = require("node:fs"), path = require("node:path");
const sd = JSON.parse(fs.readFileSync(path.join(__dirname, "seed.json"), "utf8"));
const mk = (id, name, k, p) => ({ ...sd.foods[0], id, name, brand: "", notes: "", source: "reference", barcode: undefined, calories: k, protein: p, fats: 2, carbs: 20, fiber: 5, photo: undefined, photos: undefined });
const F = [mk("len", "Lentils, dry", 350, 25), mk("car", "Carrots", 41, 1), mk("tom", "Tomatoes", 18, 1), mk("sky", "Skyr, natural", 63, 11), mk("oat", "Oats", 370, 13.5)];
const it = (l, a = "i") => l.map(([k, g], i) => ({ id: a + i + k, food: F.find((f) => f.id === k), grams: g, locked: false }));
const D = "2026-11-15", M = "2026-11-16", pot = "data:image/jpeg;base64," + fs.readFileSync(path.join(__dirname, "pot.jpg")).toString("base64");
const soup = { id: "m-le", title: "Lentil soup", items: it([["len", 100], ["car", 70], ["tom", 80]]), portion: 250, makes: { n: 1, unit: "portions" }, steps: ["Rinse the lentils. Cut the carrots.", "Cook the tomatoes with the carrots, 5 minutes.", "Add the lentils and water. Simmer 25 minutes."], savedAt: "2026-11-10T10:00:00Z", photos: [pot], cover: 0 };
const bowl = { id: "m-sk", title: "Skyr and oats", items: it([["sky", 250], ["oat", 60]], "s"), portion: 310, savedAt: "2026-11-11T10:00:00Z" };
const long = { ...soup, id: "m-lo", title: "Red lentil soup with carrots, tomatoes and a very long name" };
const P = (r, kcal, protein) => ({ title: r.title, kcal, protein, source: "mine", mealId: r.id, items: r.items, portion: r.portion, servings: 1, amount: 1, usual: 1 });
const SO = P(soup, 393, 26), SK = P(bowl, 380, 36);
(async () => {
  const h = await start("3801"), ok = h.ok;
  const open = async (o = {}) => { const p = await h.open({ foods: [], time: `${o.day ?? D}T${o.time ?? "13:10"}:00+01:00`, planned: o.planned ?? { [D]: { breakfast: SK, lunch: SO }, [M]: { lunch: SO } }, seed: (s) => { s.foods = F; s.meals = [soup, bowl, long]; s.items = it([["sky", 100]], "p"); s.title = "My plate"; } });
    if (o.lang) await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), o.lang); await p.setViewportSize({ width: o.w ?? 390, height: 844 }); await p.goto(new URL(p.url()).origin + (o.at ?? "/today")); await p.waitForTimeout(1500); return p; };
  const go = async (p, l, ms = 1100) => { await l.first().click(); await p.waitForTimeout(ms); };
  const nav = async (p, k) => { await p.evaluate((k) => document.querySelector(`nav [data-nav="${k}"]`).click(), k); await p.waitForTimeout(900); };
  const row = (p, t = "Lentil soup") => p.locator(".today-row").filter({ hasText: t }), prow = (p) => p.locator(".plan-slot-set").filter({ hasText: "Lentil soup" }), block = (p) => p.locator(".rq .plan-block"), prep = (p) => p.locator(".plan-block-prep");
  const txt = async (l) => (await l.first().innerText()).replace(/\s+/g, " "), box = (l) => l.first().evaluate((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, r: r.right, b: r.bottom, w: r.width, h: r.height }; });
  const cookTo = async (p, to) => { for (let i = 0; i < 14; i++) { const t = await p.locator("main").innerText(); if (to === "end" ? await p.locator(".cook-to-eat").count() : new RegExp(`STEP ${to}\\b`, "i").test(t)) return; await go(p, p.locator("main button").filter({ hasText: /^(Next|Step \d|Done)/ }).last(), 600); } throw new Error("the cook never reached " + to); };
  const close = (p) => go(p, p.locator("button").filter({ hasText: /Close/ })), cooked = (p) => go(p, p.locator(".cook-to-eat"), 1500);
  const day = async (p, n) => go(p, p.locator(".choice").filter({ hasText: new RegExp(`${n}\\s*•?$`) }), 800);

  // ---- from Today: AC1, AC2, AC3, AC4, AC5, AC10, AC7, AC8, AC12 ----
  let p = await open();
  await go(p, row(p)); let b = await box(block(p)), g = await box(prep(p)), ph = await box(p.locator(".rq-hero")), nv = await box(p.locator("nav"));
  ok(b.b < ph.y && b.y > (await box(p.locator(".rq-name"))).b && (await txt(prep(p))) === "Prepare it", "DT375 AC1: the Plan block stands under the title, above the photo, with Prepare it");
  ok(g.b < nv.y && g.h >= 44 && b.r - g.r <= 20 && g.y >= (await box(p.locator(".meal-line-day"))).b - 1, `DT375 AC1, D16: Prepare it is seen without scrolling, 44 px high, alone on its row, on the right (${Math.round(g.y)} to ${Math.round(g.b)} of ${Math.round(nv.y)})`);
  ok(await prep(p).evaluate((e) => !e.classList.contains("pill") && getComputedStyle(e).backgroundColor === "rgba(0, 0, 0, 0)"), "DT375 AC1, D16: it is words, not a button with a fill");
  ok(Math.abs(b.y - (await box(p.locator(".rq-mark small"))).b - 24) <= 1 && Math.abs(ph.y - b.b - 16) <= 1, `board 2b: 24 px above the block, 16 px to the photo (${b.y - (await box(p.locator(".rq-mark small"))).b}, ${ph.y - b.b})`);
  await go(p, prep(p));
  ok(await p.locator(".cook-mode .cook-ready").count() === 1, "DT375 AC2: it opens Get it ready, the same step by step mode");
  await cookTo(p, 2); await close(p);
  ok(/^Plan Lunch Sunday, 15 November, 13:45 Cooking now · step 2 of 3 Prepare it$/i.test(await txt(block(p))), "DT375 AC3: after Close the block says Cooking now · step 2 of 3: " + await txt(block(p)));
  ok(/Today/.test(await txt(p.locator(".rq-back"))), "DT375 AC10: Back on the page says Today");
  let s = await h.st(p); ok(s.title === "My plate" && s.items.length === 1, "DT375 AC2: my plate is as it was");
  await go(p, p.locator(".rq-back")); ok(new URL(p.url()).pathname === "/today" || await row(p).count() === 1, "DT375 AC10: Back leads to Today");
  ok(/Lentil soup Cooking now · step 2 of 3$/.test(await txt(row(p))) && await row(p).locator(".slot-x").count() === 1 && await row(p).locator(".pill").count() === 0 && !/Go on/.test(await txt(p.locator("main"))), "DT375 AC3, AC5: Today's card says it, with its cross and no button: " + await txt(row(p)));
  await nav(p, "plan"); ok(/Cooking now · step 2 of 3/.test(await txt(prow(p))), "DT375 AC3: the Plan says it too: " + await txt(prow(p)));
  await p.reload(); await p.waitForTimeout(1600); await nav(p, "home"); ok(/Cooking now · step 2 of 3/.test(await txt(row(p))), "DT375 AC12: the app closed and opened: it still says Cooking now");
  await go(p, row(p)); await go(p, prep(p)); ok(/STEP 2\b/i.test(await p.locator("main").innerText()), "DT375 AC4: Prepare it opens step 2, where I left off");
  await close(p); await go(p, p.locator(".rq-start button")); s = await h.st(p); ok(/STEP 2\b/i.test(await p.locator("main").innerText()) && !(s.later ?? []).length, "DT375 AC4: Prepare it at the end of the Steps goes on with the same cook, no second one starts");
  await cookTo(p, "end"); await cooked(p);
  ok(/Lentil soup Cooked · \d+ kcal · \d+ g protein$/.test(await txt(row(p))) && await row(p).locator(".fit-ok").count() === 0, "DT375 AC7: Cooked leads to Today, and the card says Cooked, with no green tick: " + await txt(row(p)));
  await nav(p, "plan"); ok(/Cooked · 3\d\d kcal/.test(await txt(prow(p))), "DT375 AC7: the Plan says Cooked: " + await txt(prow(p)));
  await go(p, prow(p)); ok(/Cooked$/.test(await txt(block(p))) && await prep(p).count() === 0, "DT375 AC7: the block says Cooked and has no Prepare it");
  ok(/From the kitchen/.test(await txt(p.locator(".rq-mark"))) && /15 November/.test(await txt(p.locator(".rq-mark"))), "DT375 AC8: the recipe is From the kitchen, before the meal's time: " + await txt(p.locator(".rq-mark")));
  ok(/Plan/.test(await txt(p.locator(".rq-back"))), "DT375 AC10: opened from the Plan, Back says Plan");
  await p.reload(); await p.waitForTimeout(1600); await nav(p, "home"); ok(/Lentil soup Cooked/.test(await txt(row(p))), "DT375 AC12: the app closed and opened: it still says Cooked");
  await p.clock.setFixedTime(new Date(`${D}T13:50:00+01:00`)); await p.reload(); await p.waitForTimeout(1800);
  ok(/✓|As planned/.test(await txt(row(p))) && (await h.st(p)).feedback.filter((f) => f.meal.title === "Lentil soup").length === 1, "R9: its time has passed: As planned, once: " + await txt(row(p)));
  await p.context().close();

  // ---- AC6: out of the plan while I cook ----
  p = await open(); await go(p, row(p)); await go(p, prep(p)); await cookTo(p, 2); await close(p); await go(p, p.locator(".rq-back"));
  await go(p, row(p).locator(".slot-x")); s = await h.st(p);
  ok(await row(p).count() === 0 && s.cook?.stage === "make" && s.cook.ui.ticks.includes("s0") && !s.cook.filling, "DT375 AC6: the cross takes the meal out, and the cook stays with its ticks");
  await go(p, p.locator(".open-cook .open-go")); ok(/STEP 2\b/i.test(await p.locator("main").innerText()), "DT375 AC6: the cook goes on at step 2");
  await cookTo(p, "end"); await cooked(p); s = await h.st(p);
  ok(!s.feedback.some((f) => f.waits || f.status === "eaten" && f.meal.title === "Lentil soup") && /I ate it/.test(await txt(p.locator(".open-cook"))) && await row(p).count() === 0, "DT375 AC6: at Cooked it is a meal in no slot: Today asks I ate it, and lunch stays open");
  await p.context().close();

  // ---- AC1, AC9, AC10: Monday's lunch, cooked on Sunday from the Plan ----
  p = await open({ at: "/plan", time: "18:00" }); await day(p, 16); await go(p, prow(p));
  ok(/Monday, 16 November/.test(await txt(block(p))) && (await txt(prep(p))) === "Prepare it" && (await box(prep(p))).b < (await box(p.locator("nav"))).y, "DT375 AC1: from the Plan, Monday's lunch has the same block and Prepare it");
  await go(p, prep(p)); await cookTo(p, 1); await close(p); ok(/Plan/.test(await txt(p.locator(".rq-back"))) && /Cooking now/.test(await txt(block(p))), "DT375 AC10: after Close, Back says Plan");
  await go(p, p.locator(".rq-back")); ok(/Cooking now · step 1 of 3/.test(await txt(prow(p))), "DT375 AC3, AC10: Back leads to the Plan on Monday, and it says Cooking now");
  await go(p, prow(p)); await go(p, prep(p)); await cookTo(p, "end"); await cooked(p);
  ok(new URL(p.url()).pathname === "/plan" && /Cooked · /.test(await txt(prow(p))) && /Monday, 16 November/.test(await txt(p.locator("main"))), "DT375 AC9: Cooked leads to the Plan on Monday, and lunch says Cooked");
  await go(p, prow(p)); ok(/From the kitchen/.test(await txt(p.locator(".rq-mark"))) && !/16 November, and weighed/.test(await txt(p.locator(".rq-mark"))), "DT375 AC8: From the kitchen, and no date that is still ahead");
  await p.clock.setFixedTime(new Date(`${M}T11:00:00+01:00`)); await p.goto(new URL(p.url()).origin + "/today"); await p.waitForTimeout(1800);
  ok(/Lentil soup Cooked/.test(await txt(row(p))), "DT375 AC9: on Monday Today says Cooked");
  await p.context().close();

  // ---- the block follows the meal, and a recipe opened from Recipes is as it was ----
  p = await open(); await go(p, row(p)); await go(p, p.locator(".plan-line-pen[aria-label]")); await go(p, p.locator(".slot-card.slot-mine .slot-x"), 700);
  ok(await p.locator(".rq-plan-sheet").count() === 1, "the sheet stays open when I take the meal out in it");
  await go(p, p.locator(".pcal-row.slot-open").filter({ hasText: "Dinner" }), 700); await go(p, p.locator(".meal-sheet-done .pill"));
  ok(/Dinner/.test(await txt(block(p))) && await prep(p).count() === 1, "the meal moved to dinner: the block says it, with Prepare it: " + await txt(block(p)));
  await go(p, prep(p)); await cookTo(p, "end"); await cooked(p); ok(/^Dinner, 20:00.*Lentil soup Cooked/.test(await txt(row(p))), "the cook is dinner's, where I moved it: " + await txt(row(p)));
  await p.context().close();
  p = await open({ at: "/my-recipes/m-le" }); ok((await box(block(p))).y > (await box(p.locator(".rq-hero"))).b && await prep(p).count() === 0, "unchanged: opened from Recipes, the photo comes first and the block has no Prepare it"); await p.context().close();

  // ---- AC11 ----
  p = await open({ time: "07:00" }); await go(p, row(p, "Skyr")); ok(await block(p).count() === 1 && await prep(p).count() === 0 && (await box(block(p))).b < 400, "DT375 AC11: a meal with no steps: the block is on top, with no Prepare it"); await p.context().close();
  p = await open({ time: "14:00" }); await go(p, row(p)); ok(await prep(p).count() === 0 && await p.getByRole("button", { name: /^Prepare it/ }).count() === 1, "DT375 AC11: a meal whose time has passed: its page as it was"); await p.context().close();

  // ---- AC13, AC14, in three languages at 390 and 360 px ----
  const corner = async (p, card, x, line) => { const c = await box(card), a = await box(x), l = line ? await box(line) : null; return c.r - a.r <= 2 && a.y - c.y <= 2 && a.w === 44 && a.h === 44 && (!l || l.r <= c.r && l.y >= c.y + 38); };
  for (const [lang, w] of [["en", 390], ["en", 360], ["de", 360], ["sr-Latn", 360]]) {
    const at = ` (${lang}, ${w} px)`, planned = { [D]: { breakfast: SK, lunch: SO, dinner: P(long, 393, 26) } };
    p = await open({ lang, w, planned }); const wide = async () => p.evaluate(() => document.documentElement.scrollWidth <= innerWidth && ![...document.querySelectorAll(".today-row *, .plan-block *, .past-plate *, .slot-card *")].some((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== "inline" && e.clientWidth > 0));
    ok(await corner(p, row(p, "Skyr"), row(p, "Skyr").locator(".slot-x"), row(p, "Skyr").locator(".today-row-sub")) && await corner(p, row(p), row(p).locator(".slot-x")), "DT375 AC14: Today: the cross is in the corner, 44 px, and the numbers stand under it" + at);
    const nm = await p.locator(".today-row-text > b").filter({ hasText: "very long name" }).evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); return Math.max(...[...r.getClientRects()].map((x) => x.right)); }), x = await box(row(p, "very long name").locator(".slot-x svg"));
    ok(nm <= x.x, `DT375 AC14: a long name breaks before the cross (${Math.round(nm)} of ${Math.round(x.x)})` + at);
    if (lang === "en" && w === 390) ok((await box(row(p, "Skyr").locator(".today-row-sub"))).h < 26, "DT375 AC14: As planned, kcal and protein fit on one line");
    ok(await wide(), "DT375 AC13: Today: nothing is cut" + at);
    await go(p, row(p)); await go(p, prep(p));
    const q = p.locator(".rq-lang-cook"); if (await q.count()) { const y = await box(q); ok(y.y > (await box(block(p))).b && y.y < 500, "DT375 AC2: the question about the recipe's language stands under the block, where I tapped" + at); await go(p, q.locator("button").last()); }
    for (let i = 0; i < 5; i++) await go(p, p.locator(".cook-mode .pill-primary:not([disabled])").last(), 500); await go(p, p.locator(".cook-mode button").first());
    ok(await p.locator(".plan-block-says").count() === 1 && await prep(p).count() === 1 && await wide(), "DT375 AC13: the block while I cook: nothing is cut: " + await txt(block(p)) + at);
    if (lang !== "en") ok(!/Cooking now|Prepare it|Cooked/.test(await txt(block(p))), "DT375 AC13: no English in the block" + at);
    await go(p, p.locator(".plan-line-pen[aria-label]")); ok(await corner(p, p.locator(".slot-card").first(), p.locator(".slot-card .slot-x").first()) && await corner(p, p.locator(".slot-mine"), p.locator(".slot-mine .slot-x")) && await wide(), "DT375 AC14: the sheet Plan it: the same corner" + at);
    await p.context().close(); p = await open({ lang, w, at: "/plan", time: "14:00", planned }); ok(await corner(p, p.locator(".plan-slot-eaten").first(), p.locator(".plan-slot-eaten .slot-x").first()) && await wide(), "DT375 AC14: the Plan: the same corner" + at); await p.context().close();
  }
  await h.end();
})().catch((e) => { console.log("FAIL " + (e.stack || e.message)); process.exit(1); });
