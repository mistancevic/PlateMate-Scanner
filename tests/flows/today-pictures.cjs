// B183 (0.4.9, board Stories327; Coach Milan, Go 12 December 2026, 22:39): each row of Today's meals with a meal shows its
// picture, 44 px, left of its words: the meal's own photo (AC1), else the recipe's photo or drawn cover (AC2, AC3), else the
// knife-and-fork tile (AC5); Pick a meal has no tile (AC6). AC7: a meal eaten outside the day's meals stands at the time it
// was eaten, not at the end. AC8: Srpski and German at 360 px. The rows keep their size. Checks at 390 and 360 px.
// Changed by B187 (0.4.19, board Stories342): a planned meal has a cross on the right, not I ate it.
const fs = require("node:fs"), path = require("node:path");
const start = require("./plate157.cjs");
const PORT = "3647";
const DAY = "2026-11-15";
const jpg = (f) => "data:image/jpeg;base64," + fs.readFileSync(path.join(__dirname, f)).toString("base64");
const MINE = jpg("plate.jpg");
// A recipe's photo is stored as a link (rule S1: no photo as text in what is saved); the walkthrough answers the link.
const POT = "https://photos.chefmealan.test/lentil-pot.jpg", POT_BYTES = fs.readFileSync(path.join(__dirname, "pot.jpg"));
const served = (p) => p.context().route("https://photos.chefmealan.test/**", (r) => r.fulfill({ status: 200, contentType: "image/jpeg", body: POT_BYTES }));
(async () => { const h = await start(PORT); const { ok } = h; try {
  const F = (sd, n) => sd.foods.find((f) => f.name.startsWith(n));
  const item = (sd, n, g, k) => ({ id: "i" + k + n, food: F(sd, n), grams: g, locked: false });
  let dinnerItems = [];
  const seed = (sd) => {
    sd.meals = [...(sd.meals || []), { id: "m-pot", title: "Lentil pot", items: [item(sd, "Skyr", 250, 9)], portion: 250, savedAt: "2026-11-01T08:00:00Z", source: { kind: "own", photo: POT } },
      { id: "m-bowl", title: "Eggs on toast", items: [item(sd, "Eggs", 180, 8)], portion: 180, savedAt: "2026-11-01T08:00:00Z", source: { kind: "own", photo: POT } }];
    sd.feedback = [
      { id: "f-lunch", meal: { id: "x-lunch", title: "Eggs on toast", items: [item(sd, "Eggs", 180, 1)], portion: 1, savedAt: `${DAY}T13:45:00+01:00` }, photo: MINE, status: "eaten", taste: "", notes: "", createdAt: `${DAY}T13:45:00+01:00`, ate: "all", slot: { date: DAY, slotId: "lunch", name: "Lunch", time: "13:45" } },
      { id: "f-snack", meal: { id: "x-snack", title: "Plain skyr", items: [item(sd, "Skyr", 150, 2)], portion: 1, savedAt: `${DAY}T10:30:00+01:00` }, status: "eaten", taste: "", notes: "", createdAt: `${DAY}T10:30:00+01:00`, ate: "all" }];
    dinnerItems = [item(sd, "Skyr", 250, 3)];
  };
  const planned = () => ({ [DAY]: { dinner: { title: "Lentil pot", mealId: "m-pot", kcal: 300, protein: 30, source: "mine", portion: 250, items: dinnerItems } } });
  const rows = (p) => p.locator(".today-meals .today-row").evaluateAll((rs) => rs.map((r) => { const i = r.querySelector(":scope > .meal-thumb"); return { label: (r.querySelector(".today-row-label")?.textContent || "").trim(), src: i && i.tagName === "IMG" ? i.getAttribute("src") : null, blank: !!(i && i.classList.contains("recipe-tile-blank")), w: i ? Math.round(i.getBoundingClientRect().width) : 0, left: i ? i.getBoundingClientRect().right <= r.querySelector(".today-row-text").getBoundingClientRect().left + 1 : null, h: Math.round(r.getBoundingClientRect().height), fits: r.scrollWidth <= r.clientWidth + 1 && r.getBoundingClientRect().right <= innerWidth + 1 }; }));
  { const p0 = await h.open({ foods: [], seed }); await p0.context().close(); }
  for (const W of [390, 360]) {
    const at = ` (${W} px)`;
    const p = await h.open({ foods: [], seed, planned: planned() });
    if (W === 360) await p.setViewportSize({ width: 360, height: 740 });
    await served(p); await p.goto(h.U + "/today"); await p.waitForTimeout(1300);
    const r = await rows(p);
    ok(r.map((x) => x.label.split(",")[0]).join("|") === "Breakfast|Snack|Lunch|Dinner", "B183 AC7: the order of the day: Breakfast, the Snack at 10:30, Lunch, Dinner: " + r.map((x) => x.label).join(" | ") + at);
    const by = (n) => r.find((x) => x.label.startsWith(n)) || {};
    ok(by("Breakfast").w === 0, "B183 AC6: Pick a meal has no tile" + at);
    ok(by("Snack").blank && by("Snack").w === 44, "B183 AC5: a meal with no picture: the knife-and-fork tile, 44 px" + at);
    ok(by("Lunch").src === MINE && by("Lunch").w === 44 && by("Lunch").left, "B183 AC1: the meal's own photo, 44 px, left of its words" + at);
    ok(by("Dinner").src === POT && await p.locator(".today-row.is-next .slot-x").count() === 1, "B183 AC3: a planned meal: its recipe's photo; its cross on the right" + at);
    ok(r.every((x) => x.fits) && r.every((x) => x.h <= 110), "B183 AC8 and the size: every row fits; no row taller than 110 px (as drawn on B183.2a, where the Eaten line takes two lines): " + r.map((x) => x.h).join(",") + at);
    // a tap still opens the meal
    await p.locator(".today-row").filter({ hasText: "Eggs on toast" }).locator(".today-row-text").click(); await p.waitForTimeout(700);
    ok(await p.locator(".past-meal").count() === 1, "B183 unchanged: a tap on the row opens the meal" + at);
    await p.context().close();
    // AC2: no photo of my own: the recipe's picture (the lunch eaten from Eggs on toast, its recipe with a photo)
    const seed2 = (sd) => { seed(sd); const l = sd.feedback.find((f) => f.id === "f-lunch"); delete l.photo; l.recipeId = "m-bowl"; };
    const p2 = await h.open({ foods: [], seed: seed2, planned: planned() });
    if (W === 360) await p2.setViewportSize({ width: 360, height: 740 });
    await served(p2); await p2.goto(h.U + "/today"); await p2.waitForTimeout(1300);
    ok((await rows(p2)).find((x) => x.label.startsWith("Lunch"))?.src === POT, "B183 AC2: no photo of my own: the recipe's picture" + at);
    await p2.context().close();
  }
  for (const lang of ["sr-Latn", "de"]) {
    const p = await h.open({ foods: [], seed, planned: planned() });
    await p.setViewportSize({ width: 360, height: 740 });
    await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await served(p); await p.goto(h.U + "/today"); await p.waitForTimeout(1300);
    const r = await rows(p);
    ok(r.length === 4 && r.every((x) => x.fits) && r.filter((x) => x.w === 44).length === 3, `B183 AC8: ${lang} at 360 px: four rows, three pictures, everything fits`);
    await p.context().close();
  }
} catch (e) { ok(false, "crashed: " + e.message); } finally { await h.end(); } })();
