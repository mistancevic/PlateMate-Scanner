// B190 (0.4.37, board Stories357): no button writes over a planned meal. Make it 3 portions leaves tomorrow's meal where it is and
// says so; a photo kept as an idea stands next to the meal of its slot. AC1 to AC6, and the app closed and opened after each write.
// Changed by DT356 (0.4.38, board Stories358): the button Make it 3 portions is gone, and with it AC1, AC2 and AC6; a number of portions writes in
// no other day (dt356-portions.cjs). What stays here is the photo kept as an idea.
const fs = require("node:fs"), path = require("node:path"), start = require("./plate157.cjs"), PORT = "3805";
const sd = JSON.parse(fs.readFileSync(path.join(__dirname, "seed.json"), "utf8")), mk = (id, name, k, p, f, c) => JSON.parse(JSON.stringify({ ...sd.foods[0], id, name, brand: "", notes: "", source: "reference", barcode: undefined, calories: k, protein: p, fats: f, carbs: c, fiber: 1, photo: undefined, photos: undefined }));
const F = [mk("ber", "Berliner", 330, 6, 13, 45), mk("sky", "Skyr, vanilla", 80, 9, 0.2, 10), mk("cas", "Casein protein", 360, 80, 2, 5), mk("cre", "Cream cheese, light", 160, 8, 11, 5), mk("len", "Lentils, dry", 350, 25, 1.5, 52), mk("car", "Carrots", 41, 1, 0.2, 9)];
const it = (l, a) => l.map(([k, g], i) => ({ id: a + i, food: F.find((f) => f.id === k), grams: g, locked: false })), BIG = [["sky", 450], ["cas", 90], ["cre", 180], ["ber", 466]], NAME = "Berliner with skyr cream", D = "2026-11-15", M = "2026-11-16";
const soup = { id: "m-le", title: "Lentil soup", items: it([["len", 100], ["car", 100]], "l"), portion: 200, makes: { n: 1, unit: "portions" }, steps: ["Simmer."], savedAt: "2026-11-10T10:00:00Z" }, SO = { title: "Lentil soup", kcal: 391, protein: 26, source: "mine", mealId: "m-le", items: soup.items, portion: 200, servings: 1, amount: 1, usual: 1 };
const PIC = "data:image/jpeg;base64," + fs.readFileSync(path.join(__dirname, "pot.jpg")).toString("base64");
(async () => { const h = await start(PORT), ok = h.ok, wait = (p, n) => p.waitForTimeout(n);
  try {
    const open = async (planned, o = {}) => { const p = await h.open({ foods: [], time: D + "T10:10:00+01:00", planned, seed: (s) => { s.foods = F; s.meals = [soup]; s.items = it(o.idea ? [["sky", 250], ["ber", 80]] : BIG, "i"); s.title = o.idea ? "Skyr with a berliner" : NAME; if (o.idea) { s.photo = { image: PIC, at: D + "T09:05:00Z", who: "idea" }; s.pick = "exploring"; } else s.pick = "meal:lunch"; } });
      if (o.lang) { await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), o.lang); await p.setViewportSize({ width: 360, height: 780 }); await p.goto(h.U + "/plate"); await wait(p, 1500); } return p; };
    const monday = async (p) => { await p.goto(h.U + `/plan?day=${M}`); await wait(p, 1500); return (await p.locator("main").innerText()).replace(/\s+/g, " "); };
    // AC3, AC4: a photo kept as an idea, put in tomorrow's lunch
    const idea = async (planned) => { const p = await open(planned, { idea: 1 }); await p.getByRole("button", { name: "Put it in my plan" }).click(); await wait(p, 500); await p.locator(".mp-plan .pa-chip").filter({ hasText: "Lunch" }).click(); await wait(p, 400); await p.locator(".mp-plan .pill-primary").click(); await wait(p, 1200); return p; };
    { const p = await idea({ [M]: { lunch: SO } }), l = (await h.plan(p))[M].lunch; ok(l.dishes?.map((d) => d.title).join("|") === "Lentil soup|Skyr with a berliner" && l.dishes[0].mealId === "m-le" && l.dishes[0].kcal === 391 && l.kcal === l.dishes[0].kcal + l.dishes[1].kcal && l.items.length === 4, `B190 AC3: both dishes are lunch, their numbers added up (${l.kcal} kcal)`);
      const m = await monday(p); ok(/Lentil soup/.test(m) && /Skyr with a berliner/.test(m), "B190 AC3, AC5: closed and opened, the Plan shows both"); ok((await h.st(p)).meals.filter((x) => x.idea).length === 1, "the idea is in Recipes once");
      await p.context().close(); }
    { const p = await idea({}), l = (await h.plan(p))[M].lunch; ok(l.title === "Skyr with a berliner" && !l.dishes, "B190 AC3: a free slot takes the idea on its own"); await p.context().close(); }
    { const p = await idea({ [M]: { lunch: { ...SO, skipped: true } } }), l = (await h.plan(p))[M].lunch; ok(l.title === "Skyr with a berliner" && !l.dishes && !l.skipped, "B190 AC4: a slot I skipped is taken by the idea"); await p.context().close(); }
  } catch (e) { ok(false, "walkthrough error: " + e.stack); }
  console.log(h.fails.length ? `${h.fails.length} FAILED` : "all ok"); await h.end(); })();
