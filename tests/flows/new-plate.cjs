// DT382 (0.4.17, board Stories337; Coach Milan 17 December 2026, Go 18:06; product model 3.6): the Plate saves by itself.
// New plate in the top bar, one row for the plate I left, the tag My recipe or New, an edit or a new recipe in Edit recipe,
// Keep both, a food changed, a recipe as a start, old Drafts, Changed today. AC1 to AC12 at 390, AC13 at 360 in Srpski and
// German, with the app closed and opened after each write. Run: node tests/flows/new-plate.cjs (needs dist)
const PORT = "3681";
const start = require("./plate157.cjs");
(async () => {
  const h = await start(PORT), { ok } = h;
  const seed = (x = {}) => (sd) => { const F = (n) => sd.foods.find((f) => f.name.startsWith(n)), mk = (id, name, calories, protein, fats, carbs) => ({ ...F("Greek"), id, name, brand: "", calories, protein, fats, carbs, fiber: 1, photo: undefined });
    const oil = mk("f-oil", "Olive oil", 884, 0, 100, 0), len = mk("f-len", "Lentils, dry", 350, 25, 1.5, 52), car = mk("f-car", "Carrots", 41, 0.9, 0.2, 9.6);
    sd.foods = [...sd.foods, oil, len, car]; const it = (id, l) => l.map(([f, g], i) => ({ id: id + i, food: f, grams: g, locked: false }));
    sd.meals = [{ id: "m-le", title: "Lentil soup", items: it("l", [[len, 300], [car, 200], [oil, 15]]), portion: 172, makes: { n: 3, unit: "portions" }, steps: ["Rinse.", "Simmer."], savedAt: "2026-11-10T10:00:00Z" },
      // a plate kept as a Draft before 0.4.17
      { id: "m-dr", title: "Salmon with rice", items: it("s", [[F("Salmon"), 160], [F("Rice"), 200]]), portion: 360, draft: true, savedAt: "2026-11-02T10:00:00Z" }];
    if (x.mine) { sd.items = it("p", [[F("Chicken breast"), 150], [F("Rice"), 180]]); sd.plateAt = "2026-11-15T16:50:00.000Z"; } };
  const open = async (x = {}, lang = "en", W = 390, foods = []) => { const p = await h.open({ foods, seed: seed(x) }); if (lang !== "en" || W !== 390) { await p.evaluate((l) => l === "en" ? localStorage.removeItem("chefmealan-lang") : localStorage.setItem("chefmealan-lang", l), lang); await p.setViewportSize({ width: W, height: 844 }); await p.reload(); await p.waitForTimeout(1500); } return p; };
  // the app closed and opened, on the same phone
  const reopen = async (p, at = "/plate") => { const c = p.context(); await p.close(); const q = await c.newPage(); await q.goto(h.U + at); await q.waitForTimeout(1500); return q; };
  const clean = (s) => (s ?? "").replace(/\s+/g, " ").trim();
  const tag = async (p) => clean(await p.locator(".topbar .plate-status").textContent());
  const meals = async (p) => (await h.st(p)).meals;
  const byTitle = async (p, t) => (await meals(p)).find((m) => m.title === t);
  const grams = (m) => m.items.map((i) => [i.food.name.split(",")[0], Math.round(i.grams)]);
  const nav = async (p, n) => { await p.locator(`nav.bottom-nav [data-nav="${n}"]`).click(); await p.waitForTimeout(800); };
  const editSoup = async (p, word = "Edit recipe") => { await p.goto(h.U + "/my-recipes/m-le"); await p.waitForTimeout(1300); await p.getByRole("button", { name: word, exact: true }).first().click(); await p.waitForTimeout(1600); };
  const amount = async (p, from, to) => { const i = await p.locator(`.rows input[value="${from}"]`).first().elementHandle(); await i.fill(String(to)); await i.press("Tab"); await p.waitForTimeout(1000); };
  const line = async (p) => clean(await p.locator(".edit-line").innerText().catch(() => ""));
  const swipeOut = async (p, name) => { const r = p.locator(".rows .swipe").filter({ hasText: name }).first(); await r.evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(300);
    const b = await r.boundingBox(), y = b.y + b.height / 2; await p.mouse.move(b.x + 60, y); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(b.x + 60 + i * 22, y); await p.waitForTimeout(30); } await p.mouse.up(); await p.waitForTimeout(1200); };
  try {
    // ---- AC1: the first food ----
    let p = await open({}, "en", 390, []);
    ok(await tag(p) === "New" && (await meals(p)).length === 2, "AC1: an empty Plate says New; My recipes has its two");
    await h.addFood(p, "Chicken breast"); await h.closeMore(p);
    let s = await h.st(p), d = s.meals.find((m) => m.id === s.draftId);
    ok(!!d && s.meals.length === 3 && d.title === "Chicken breast" && d.draft === undefined, "AC1: the first food puts the plate in My recipes at once, no Draft: " + (d && d.title));
    await h.addFood(p, "Rice"); await h.closeMore(p); s = await h.st(p);
    ok(s.meals.length === 3 && s.meals.find((m) => m.id === d.id).items.length === 2, "AC1: it stays one item and follows the plate");
    ok(await p.getByRole("button", { name: /Save it to My recipes|Save to My recipes/ }).count() === 0 && await p.locator(".plate-empty-link").count() === 0, "nothing asks to save; Empty plate is gone");
    p = await reopen(p); ok((await meals(p)).find((m) => m.id === d.id)?.items.length === 2, "AC1: after the app was closed it is there");
    // ---- AC2, AC3: New plate and its one row ----
    const np = p.locator(".topbar .new-plate"), menu = p.locator(".topbar .menu-button");
    const nb = await np.boundingBox(), mb = await menu.boundingBox();
    ok(clean(await np.textContent()) === "+ New plate" && nb.x + nb.width <= mb.x + 1 && mb.x - (nb.x + nb.width) <= 20 && Math.abs((nb.y + nb.height / 2) - (mb.y + mb.height / 2)) < 8, `AC2: New plate in the top bar, left of the menu: ${Math.round(nb.x + nb.width)} ${Math.round(mb.x)}`);
    const was = grams((await meals(p)).find((m) => m.id === d.id));
    await np.click(); await p.waitForTimeout(900); s = await h.st(p);
    ok(s.items.length === 0 && !s.oldPlate && await p.locator(".plate-note").count() === 0, "AC2: the Plate opens empty, no message");
    const row = p.locator(".plate-left");
    ok(await row.count() === 1 && clean(await row.innerText()).includes("Chicken breast & Rice") && clean(await row.innerText()).includes("Just now · in My recipes") && await row.locator("img").count() === 0 && clean(await row.locator(".plate-left-pic").textContent()) === "🍽", "AC2: one row for the plate I left: its placeholder, its name, Just now · in My recipes");
    const rb = await row.boundingBox(), ph = await p.locator(".plate-own-photo").boundingBox(); ok(rb.y > ph.y, "AC2: the row stands under Add a photo");
    await row.locator(".plate-left-open").click(); await p.waitForTimeout(900); s = await h.st(p);
    ok(s.items.length === 2 && s.draftId === d.id && await p.locator(".plate-left").count() === 0, "AC2: a tap on the row opens it again");
    await np.click(); await p.waitForTimeout(700); await p.locator(".plate-left .plate-note-x").click(); await p.waitForTimeout(400);
    ok(await p.locator(".plate-left").count() === 0, "AC3: ✕ takes the row away");
    await np.click(); await p.waitForTimeout(700); // an empty Plate: nothing new
    await h.addFood(p, "Oats"); await h.closeMore(p); ok(await p.locator(".plate-left").count() === 0, "AC3: the first food takes the row away");
    await np.click(); await p.waitForTimeout(700); ok(await p.locator(".plate-left").count() === 1, "a second New plate: a row for the oats");
    await nav(p, "recipes"); await nav(p, "plate"); ok(await p.locator(".plate-left").count() === 0, "AC3: an empty Plate I open later shows no row");
    // ---- AC4: nothing lost ----
    await nav(p, "recipes"); const tiles = (await p.locator(".recipe-tile .tile-name").allTextContents()).map(clean);
    ok(tiles.includes("Chicken breast & Rice") && tiles.includes("Oats") && await p.locator(".tile-draft-tag").count() === 0, "AC4: both plates I left are in My recipes, no Draft on any: " + tiles.join(" | "));
    s = await h.st(p); ok(JSON.stringify(grams(s.meals.find((m) => m.id === d.id))) === JSON.stringify(was) && s.feedback.length === 0, "AC4: with its foods and amounts, and it counts in no day: " + JSON.stringify(was));
    p = await reopen(p, "/my-recipes"); ok((await p.locator(".recipe-tile .tile-name").allTextContents()).map(clean).includes("Chicken breast & Rice"), "AC4: after the app was closed");
    // ---- AC11: a Draft of before ----
    await p.locator(".recipe-tile").filter({ hasText: "Salmon with rice" }).click(); await p.waitForTimeout(900);
    ok(/Salmon/.test(await h.main(p)) && /Edit recipe/.test(await h.main(p)) && (await byTitle(p, "Salmon with rice")).items.length === 2, "AC11: a plate kept as a Draft opens its page like every recipe, its foods there");
    await p.context().close();
    // ---- AC5, AC6: the tag; an edit ----
    p = await open({ mine: true }); ok(await tag(p) === "New", "AC5: a plate of my own says New");
    await editSoup(p); ok(await tag(p) === "My recipe", "AC5: Edit recipe says My recipe");
    ok(/A change goes into Lentil soup; Undo brings it back/.test(await h.main(p)) && !/was on your Plate/.test(await h.main(p)), "DT382.4a: the line under the name, and no message about the plate I had");
    ok(await p.getByRole("button", { name: /Update my recipe|Save as a new one/ }).count() === 0, "AC6: no Update my recipe, no Save as a new one");
    const soup = async () => (await meals(p)).find((m) => m.id === "m-le");
    await p.locator(".step-head input").first().fill("Red lentil soup"); await p.waitForTimeout(1200);
    let le = await soup(); const n6 = (await meals(p)).length;
    ok(le.title === "Red lentil soup" && le.before?.title === "Lentil soup" && /The change is in Red lentil soup\./.test(await line(p)) && n6 === 3, "AC6: the name goes into the recipe at once, no copy, Chef Mealan's line with Undo: " + await line(p));
    p = await reopen(p); ok((await soup()).title === "Red lentil soup", "AC6: after the app was closed");
    await p.goto(h.U + "/my-recipes/m-le"); await p.waitForTimeout(1300);
    ok(await p.locator(".changed-today").count() === 1 && /Changed today/.test(clean(await p.locator(".changed-today").textContent())), "AC6: Changed today on its page");
    await p.locator(".changed-today .pill").click(); await p.waitForTimeout(800); le = await soup();
    ok(le.title === "Lentil soup" && !le.before && await p.locator(".changed-today").count() === 0, "AC6: its Undo brings back the one before");
    p = await reopen(p, "/my-recipes/m-le"); ok((await soup()).title === "Lentil soup", "AC6: after the app was closed, as before");
    await editSoup(p); await p.locator(".step-head input").first().fill("Soup"); await p.waitForTimeout(1000);
    await p.locator(".edit-line .pill").filter({ hasText: "Undo" }).click(); await p.waitForTimeout(900);
    ok((await soup()).title === "Lentil soup" && await p.locator(".edit-line").count() === 0 && await tag(p) === "My recipe", "AC6: Undo on the line brings it back too");
    await p.context().close();
    // ---- AC7, AC8: an amount, Keep both ----
    p = await open({}); await editSoup(p); await amount(p, 300, 280);
    ok(grams(await byTitle(p, "Lentil soup"))[0][1] === 280, "AC7: the amount goes into Lentil soup");
    const l7 = await line(p), btns = (await p.locator(".edit-line .plate-note-go .pill").allTextContents()).map(clean);
    ok(/Lentil soup: Lentils 300 g to 280 g\. If it was a mistake, leave it so\. If it makes another dish, keep both\./.test(l7) && btns.join("|") === "Undo|Keep both", "AC7: Chef Mealan's line says what changed, Undo and Keep both: " + l7);
    const lb = await p.locator(".edit-line").boundingBox(), rowsB = await p.locator(".rows").first().boundingBox(); ok(lb.y > rowsB.y + rowsB.height - 2, "AC7: the line stands under the foods");
    const kb = await p.locator(".edit-line .plate-note-go .pill").last().boundingBox(); ok(lb.x + lb.width - (kb.x + kb.width) < 24, "AC7: Keep both on the right");
    p = await reopen(p); ok(grams(await byTitle(p, "Lentil soup"))[0][1] === 280 && (await meals(p)).length === 2, "AC7: closed and opened: it stays a correction, no copy");
    await p.context().close();
    p = await open({}); await editSoup(p); await amount(p, 300, 280);
    await p.locator(".edit-line .pill").filter({ hasText: "Keep both" }).click(); await p.waitForTimeout(1000); s = await h.st(p);
    const two = s.meals.find((m) => m.title === "Lentil soup, 2");
    ok(two && grams(two)[0][1] === 280 && grams(await byTitle(p, "Lentil soup"))[0][1] === 300, "AC8: Lentil soup stays as it was, the changed one is Lentil soup, 2");
    ok(await tag(p) === "New" && s.title === "Lentil soup, 2" && /Lentil soup, 2 is a new recipe in My recipes\. Lentil soup stays as it was\./.test(await line(p)), "AC8: the tag says New, the name Lentil soup, 2: " + await line(p));
    // ---- AC12: closed and opened ----
    p = await reopen(p, "/my-recipes"); const t12 = (await p.locator(".recipe-tile .tile-name").allTextContents()).map(clean);
    ok(t12.includes("Lentil soup") && t12.includes("Lentil soup, 2") && grams(await byTitle(p, "Lentil soup"))[0][1] === 300, "AC12: after the app was closed both are in My recipes as I left them: " + t12.join(" | "));
    await p.context().close();
    // ---- AC9: a food changed ----
    p = await open({}); await editSoup(p); await swipeOut(p, "Olive oil"); s = await h.st(p);
    const l9 = await line(p);
    ok(s.title === "Lentil soup, 2" && await tag(p) === "New" && JSON.stringify(grams(await byTitle(p, "Lentil soup"))) === JSON.stringify([["Lentils", 300], ["Carrots", 200], ["Olive oil", 15]]), "AC9: the olive oil out: Lentil soup, 2 with the tag New; Lentil soup as it was");
    ok(/A food changed, so this is a new recipe: Lentil soup, 2, in My recipes\. Lentil soup stays as it was\./.test(l9) && /Out: Olive oil, 15 g/.test(l9) && await p.locator(".rq-change").count() === 1 && clean((await p.locator(".edit-line .plate-note-go .pill").allTextContents()).join("|")) === "Undo", "AC9: one line, with what went out and one Undo: " + l9);
    p = await reopen(p); ok((await meals(p)).some((m) => m.title === "Lentil soup, 2" && m.items.length === 2), "AC9: closed and opened, Lentil soup, 2 is in My recipes");
    await p.context().close();
    p = await open({}); await editSoup(p); await swipeOut(p, "Olive oil");
    await p.locator(".edit-line .pill").filter({ hasText: "Undo" }).click(); await p.waitForTimeout(1000); s = await h.st(p);
    ok(!s.meals.some((m) => m.title === "Lentil soup, 2") && s.items.length === 3 && s.title === "Lentil soup" && await tag(p) === "My recipe", "AC9: Undo brings both back, the olive oil and the name");
    await p.context().close();
    // ---- AC10: a recipe as a start ----
    p = await open({}); await p.goto(h.U + "/my-recipes/m-le"); await p.waitForTimeout(1300); await p.getByRole("button", { name: "Put it on the Plate", exact: true }).first().click(); await p.waitForTimeout(1500);
    ok((await meals(p)).length === 2 && await tag(p) === "New", "AC10: put on the Plate and changed nothing: no copy");
    const first = p.locator(".rows input").first(), v = Number(await first.inputValue()); const fe = await first.elementHandle(); await fe.fill(String(v + 20)); await fe.press("Tab"); await p.waitForTimeout(1200);
    s = await h.st(p); ok(s.meals.length === 3 && s.meals.some((m) => m.title === "Lentil soup, 2") && grams(await byTitle(p, "Lentil soup"))[0][1] === 300, "AC10: an amount changed: a new one, saved by itself; Lentil soup stays");
    await p.context().close();
    // ---- AC13: Srpski and German at 360 ----
    for (const [lang, tags, newPlate, keep, edit] of [["sr-Latn", ["Novo", "Moj recept"], "+ Novi tanjir", "Zadrži oba", "Uredi recept"], ["de", ["Neu", "Mein Rezept"], "+ Neuer Teller", "Beide behalten", "Rezept bearbeiten"]]) {
      p = await open({ mine: true }, lang, 360);
      const cut = () => p.evaluate(() => [...document.querySelectorAll(".topbar *, .edit-line *, .plate-left *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible" || r.right > window.innerWidth + 1 || r.left < -1); }).map((e) => e.className + ":" + e.textContent.trim().slice(0, 20)));
      const oneRow = async () => { const a = await p.locator(".topbar .new-plate").boundingBox(), m = await p.locator(".topbar .menu-button").boundingBox(); return Math.abs((a.y + a.height / 2) - (m.y + m.height / 2)) < 8; };
      ok(await tag(p) === tags[0] && clean(await p.locator(".topbar .new-plate").textContent()) === newPlate && (await cut()).length === 0 && await oneRow(), `AC13 ${lang}: the tag and New plate fit at 360, New plate beside the menu`);
      await p.locator(".topbar .new-plate").click(); await p.waitForTimeout(800); ok((await cut()).length === 0 && await p.locator(".plate-left").count() === 1, `AC13 ${lang}: the row fits`);
      await editSoup(p, edit);
      const c13 = await cut(); ok(await tag(p) === tags[1] && c13.length === 0 && await oneRow(), `AC13 ${lang}: the tag ${tags[1]} fits, New plate still beside the menu ${JSON.stringify(c13)} ${await oneRow()}`);
      await amount(p, 300, 280); ok((await cut()).length === 0 && clean(await p.locator(".edit-line .pill").last().textContent()) === keep, `AC13 ${lang}: Chef Mealan's line and ${keep} fit: ` + await line(p));
      await p.context().close();
    }
  } catch (e) { ok(false, "stopped: " + e.message); }
  await h.end();
})();
