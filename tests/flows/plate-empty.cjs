// DT372 (0.4.6, board Stories324; slice C; Coach Milan, Go 12 December 2026, 11:08, points 5 and 6 as drawn): the empty
// Plate and the box Add foods. AC1 the empty state in the PD card's place, with Photo of a meal or a pack and From my past
// meals. AC2 one box, Add foods, with no heading over its search. AC3 the first food brings the PD card; the box stays open.
// AC4 on a filled plate the box is one button, + Add foods, and opens with the two ways first. AC5 my past meals, newest
// first, searched. AC6 some foods of a past meal, copied with their amounts; the plate is a Draft. AC7 See all foods in place.
// AC8 Photo of a meal or a pack opens the camera. AC9 the row Foods · 2 with Group into parts. AC10 to AC12 the grouping
// mode: Parts and Done, one line, one part picker per food. AC13 Done: the parts, Edit parts, no button on a part's head, a
// part left out keeps Put it back. AC14 Empty plate at the end, Sure? Empty it in place. AC15 Save it to My recipes last.
// AC16 Srpski and German at 360 px. The metric: ways to add on the first screen of an empty plate; taps to some foods of a
// past meal. Checks at 390 and at 360 px.
// Changed by DT385 (0.4.20, board Stories340; model 3.10): no save button and no Steps card on the Plate; the Recipe row is its last row.
// Changed by DT393 (0.4.27, board Stories350; product model 3.13): the tag beside Plate names the slot and its day; in no slot there is no tag.
const start = require("./plate157.cjs");
const PORT = "3644";
(async () => { const h = await start(PORT); const { ok } = h; try {
  const past = (sd) => { const F = (n) => sd.foods.find((f) => f.name.startsWith(n));
    const meal = (id, title, its, at) => ({ id, meal: { id: "m" + id, title, items: its.map(([n, g], k) => ({ id: id + k, food: F(n), grams: g, locked: false })), portion: 1, savedAt: at }, status: "eaten", taste: "", notes: "", createdAt: at, slot: { date: at.slice(0, 10), slotId: "breakfast", name: "Breakfast", time: "07:30" } });
    sd.feedback = [meal("e1", "Eggs on toast", [["Eggs", 120]], "2026-11-12T08:00:00+01:00"), meal("e2", "Skyr, Oats & Banana", [["Skyr", 200], ["Oats", 50], ["Banana", 120]], "2026-11-14T08:00:00+01:00")]; };
  const box = (p) => p.locator(".plate-card .add-more").first();
  const fits = (p, sel) => p.locator(sel).evaluateAll((es) => es.every((e) => e.scrollWidth <= e.clientWidth + 1 && e.getBoundingClientRect().right <= innerWidth + 1));
  for (const W of [390, 360]) {
    const at = ` (${W} px)`;
    let p = await h.open({ foods: [], seed: past });
    if (W === 360) { await p.setViewportSize({ width: 360, height: 740 }); await p.waitForTimeout(300); }
    // ---- AC1: the empty state
    const es = p.locator(".plate-card .plate-empty-state");
    const esText = (await es.innerText().catch(() => "")).replace(/\s+/g, " ").trim();
    ok(await es.count() === 1 && await p.locator(".plate-card .readout").count() === 0 && /^Your plate is empty Add a food to see its PD and numbers$/.test(esText), "DT372 AC1: in the PD card's place a picture, Your plate is empty, its line; changed by DT383: no buttons of its own" + at + ": " + esText);
    const ways = await box(p).locator(".add-ways .pill").evaluateAll((bs) => bs.map((b) => { const r = b.getBoundingClientRect(); return { x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) }; }));
    ok(ways.length === 2 && ways[0].x === ways[1].x && ways[1].y > ways[0].y && ways.every((x) => x.h >= 44 && x.w >= W - 110), "DT372 AC1, changed by DT383: in Add foods, the two ways one below the other, full width, 44 px or more" + at);
    // ---- AC2: one box, Add foods
    const b0 = box(p), b0Text = await b0.innerText();
    ok(await p.locator(".plate-card .add-box").count() === 1 && /^Add foods/.test(b0Text.trim()) && await b0.getByLabel("Search foods").count() === 1, "DT372 AC2: under the empty state one box, Add foods, with the field Search foods" + at);
    ok(await p.locator(".plate-card .ways-head, .plate-card .ways-three").count() === 0 && !/From the list|Recipe photo|Recipe link|Photo or scan/.test(b0Text), "DT372 AC2: no heading over the search and no tiles" + at);
    ok(/Protein/.test(b0Text) && await b0.locator(".row-food .row-add").count() >= 3 && await b0.getByRole("button", { name: "See all foods" }).count() === 1 && await b0.getByRole("button", { name: /Add manually/ }).count() === 1, "DT372 AC2: my foods by group with + Add, See all foods and Add manually" + at);
    // the metric: ways to add on the first screen of an empty plate
    const firstScreen = await p.evaluate(() => [...document.querySelectorAll(".plate-card .add-ways .pill, .plate-card .add-box .row-add, .plate-card .add-box input.plate-search")].filter((e) => { const r = e.getBoundingClientRect(); return r.bottom <= innerHeight - 70 && r.top >= 0; }).length);
    // DT403 (0.4.32): the Plan block is 34 px higher with its action under the words (agreed on Stories353); on a phone of 360 x 740 the second way
    // is half behind the bottom menu, from 756 px of height on both are whole
    ok(firstScreen >= (W === 360 ? 1 : 2), `DT372 metric: ways to add on the first screen of an empty plate: ${firstScreen} (0.4.2: 3 tiles, 2 for recipes)` + at);
    // ---- AC7: See all foods, in place
    const n3 = await b0.locator(".row-food").count();
    await b0.getByRole("button", { name: "See all foods" }).click(); await p.waitForTimeout(400);
    const nAll = await b0.locator(".row-food").count();
    ok(nAll > n3 && /\/plate$/.test(p.url()) && await b0.getByRole("button", { name: "Show fewer" }).count() === 1, `DT372 AC7: See all foods opens the whole list in the box (${n3} to ${nAll} foods), and I am still on the Plate` + at);
    await b0.getByRole("button", { name: "Show fewer" }).click(); await p.waitForTimeout(300);
    ok(await b0.locator(".row-food").count() === n3, "DT372 AC7: Show fewer closes it" + at);
    // ---- AC5: From my past meals
    await box(p).getByRole("button", { name: "From my past meals" }).click(); await p.waitForTimeout(400);
    const titles = (await box(p).locator(".past-row b").allInnerTexts()).map((t) => t.trim());
    ok(titles.join(" | ") === "Skyr, Oats & Banana | Eggs on toast" && await box(p).getByLabel("Search my meals").count() === 1 && await box(p).getByRole("button", { name: "All foods" }).count() === 1, "DT372 AC5: the box lists my meals, newest first, with Search my meals and All foods" + at + ": " + titles.join(" | "));
    await box(p).getByLabel("Search my meals").fill("egg"); await p.waitForTimeout(300);
    ok((await box(p).locator(".past-row b").allInnerTexts()).join() === "Eggs on toast", "DT372 AC5: its field searches them" + at);
    await box(p).getByLabel("Search my meals").fill(""); await p.waitForTimeout(200);
    // ---- AC6: some foods of a past meal
    let taps = 1;
    await box(p).locator(".past-row").filter({ hasText: "Skyr, Oats & Banana" }).click(); taps++; await p.waitForTimeout(300);
    const foodsIn = box(p).locator(".past-food");
    ok(await foodsIn.count() === 3 && await box(p).getByRole("button", { name: "Select all" }).count() === 1, "DT372 AC6: the meal opens to its foods, each with a tick box, and Select all" + at);
    await foodsIn.filter({ hasText: "Skyr" }).locator(".pick-box").click(); taps++; await foodsIn.filter({ hasText: "Oats" }).locator(".pick-box").click(); taps++;
    ok((await box(p).locator(".past-add").innerText()).trim() === "Add 2 foods", "DT372 AC6: the button counts the ticks: Add 2 foods" + at);
    await box(p).locator(".past-add").click(); taps++; await p.waitForTimeout(700);
    let s = await h.st(p);
    ok(s.items.map((i) => `${i.food.name.split(",")[0]}:${Math.round(i.grams)}`).join() === "Skyr:200,Oats:50" && (await require("./slot-of.cjs")(p)) === "", "DT372 AC6: Skyr and Oats are on the plate with their amounts, and the plate is in no slot, so no tag" + at);
    ok(s.feedback.find((f) => f.id === "e2").meal.items.length === 3, "DT372 AC6: the past meal stays as it is" + at);
    ok(taps === 5, `DT372 metric: taps to some foods of a past meal: ${taps} (0.4.2: no way on the Plate)` + at);
    // ---- AC3: the PD card came; the box stayed open
    ok(await p.locator(".plate-card .readout").count() === 1 && await p.locator(".plate-card .plate-empty-state").count() === 0 && await box(p).isVisible(), "DT372 AC3: the PD card is in the empty state's place, and the box is still open" + at);
    // ---- AC4: the box closed is + Add foods; open, the two ways come first
    await h.closeMore(p);
    const addBtn = p.locator(".plate-card .add-more-open");
    ok((await addBtn.innerText()).trim() === "+ Add foods" && await p.locator(".plate-card .add-more").count() === 0, "DT372 AC4: closed, the box is one button, + Add foods" + at);
    await addBtn.click(); await p.waitForTimeout(400);
    const firstRows = (await box(p).locator(":scope > *").allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
    ok(/^Add foods$/.test(firstRows[0]) && /^Photo of a meal or a pack From my past meals$/.test(firstRows[1]), "DT372 AC4: a tap opens the same box, starting with the two ways" + at + ": " + firstRows.slice(0, 2).join(" / "));
    await h.closeMore(p);
    // ---- AC9: the row of the list
    const row = p.locator(".plate-card .foods-row");
    const rowBox = await row.boundingBox(), fitBox = await p.locator(".plate-card .fit-top").boundingBox(), firstFood = await p.locator(".plate-card .rows .row").first().boundingBox();
    const go = row.getByRole("button", { name: "Group into parts" });
    ok((await row.locator(".foods-row-h").innerText()).trim() === "Foods · 2" && await go.count() === 1 && (await go.boundingBox()).height >= 44 && rowBox.y > fitBox.y && rowBox.y < firstFood.y, "DT372 AC9: under Fit to my target and above the foods, the row Foods · 2 with Group into parts, 44 px or more" + at);
    // ---- AC14: Empty plate under the foods, alone, asks in place
    const endE = p.locator(".plate-card .plate-empty-end .plate-empty-link");
    ok(await endE.count() === 1 && (await endE.boundingBox()).y > (await addBtn.boundingBox()).y && await p.locator(".plate-acts").count() === 0, "DT372 AC14: Empty plate stands alone at the end of the card, under + Add foods" + at);
    await endE.click(); await p.waitForTimeout(200);
    ok((await endE.innerText()).trim() === "Sure? Empty it" && (await h.st(p)).items.length === 2, "DT372 AC14: a tap asks Sure? Empty it in its place; nothing is gone yet" + at);
    await p.locator(".plate-card .card-top").click(); await p.waitForTimeout(200);
    ok((await endE.innerText()).trim() === "Empty plate", "DT372 AC14: a tap anywhere else takes the question back" + at);
    // ---- AC15: Save it to My recipes, the last thing
    const last = await p.evaluate(() => { const bs = [...document.querySelectorAll("main button")].filter((b) => b.offsetParent !== null); const l = bs[bs.length - 1]; return { cls: l?.className ?? "", text: (l?.textContent ?? "").trim() }; });
    ok(last.text === "Make a recipe ›" && !/pill-primary/.test(last.cls), "DT372 AC15, changed by DT385: the Recipe row's Make a recipe › is the last thing on the Plate, not a filled button: " + last.text);
    ok(await p.locator("main .plate-end .pill-primary, main .plate-card .pill-primary").filter({ hasText: /Save|Eat it|I ate it/ }).count() === 0, "DT372 AC15: nothing on the Plate is a filled finish button" + at);
    // ---- AC10 to AC12: the grouping mode
    await go.click(); await p.waitForTimeout(400);
    ok((await row.locator(".foods-row-h").innerText()).trim() === "Parts" && await row.getByRole("button", { name: "Done" }).count() === 1 && (await p.locator(".plate-card .pt-line").innerText()).trim() === "Choose a part for each food", "DT372 AC10: the row reads Parts with one button, Done, and one line, Choose a part for each food" + at);
    ok(await p.locator(".plate-card .fit-top, .plate-card .add-more-open, .plate-card .plate-empty-end, .pe-save").count() === 0, "DT372 AC10: Fit to my target, + Add foods, Empty plate and Save it to My recipes are not shown until Done" + at);
    const prow = p.locator(".plate-card .pt-row");
    ok(await prow.count() === 2 && await prow.locator("input, .dot").count() === 0 && await prow.getByRole("button", { name: /^Optional/ }).count() === 0 && (await prow.locator(".pp-button").evaluateAll((bs) => bs.every((b) => b.getBoundingClientRect().height >= 44))) && await fits(p, ".plate-card .pt-row"), "DT372 AC11: each food has its picture, its name and one part picker, 44 px or more; no grams, no lock, no Optional button; nothing cut" + at);
    await prow.nth(0).locator(".pp-button").click(); await p.waitForTimeout(200);
    await prow.nth(0).getByRole("menuitemradio", { name: /New part/ }).click(); await prow.nth(0).locator(".pp-new").fill("base"); await p.keyboard.press("Enter"); await p.waitForTimeout(300);
    await prow.nth(1).locator(".pp-button").click(); await p.waitForTimeout(200);
    const choices = (await prow.nth(1).locator(".pp-opt").allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
    ok(choices.join(" | ") === "No part | Base | New part… | Optional Not on the plate until I add it", "DT372 AC12: the picker lists No part, Base, New part… and Optional with its line" + at + ": " + choices.join(" | "));
    await prow.nth(1).getByRole("menuitemradio", { name: /Optional/ }).click(); await p.waitForTimeout(400);
    s = await h.st(p);
    ok(s.items.length === 1 && s.items[0].part === "Base" && (s.optional ?? []).length === 1 && /Oats/.test(s.optional[0].food.name), "DT372 AC12: New part… named Base and set; Optional keeps Oats off the plate, as the Optional button did" + at);
    await p.locator(".plate-card .pt-row").nth(1).locator(".pp-button").click(); await p.waitForTimeout(200);
    await p.locator(".plate-card .pt-row").nth(1).getByRole("menuitemradio", { name: /New part/ }).click(); await p.locator(".pp-new").fill("Topping"); await p.keyboard.press("Enter"); await p.waitForTimeout(400);
    s = await h.st(p);
    ok(s.items.length === 2 && s.items.find((i) => /Oats/.test(i.food.name))?.part === "Topping" && !(s.optional ?? []).length, "DT372 AC12: a part chosen for the optional food puts it back on the plate, in Topping" + at);
    // ---- AC13: Done
    await row.getByRole("button", { name: "Done" }).click(); await p.waitForTimeout(400);
    const heads = await p.locator(".plate-card .pt-group .pt-h").evaluateAll((hs) => hs.map((x) => ({ t: x.textContent.replace(/\s+/g, " ").trim(), b: x.querySelectorAll("button").length })));
    ok(heads.length === 2 && /^Base/.test(heads[0].t) && /^Topping/.test(heads[1].t) && heads.every((x) => x.b === 0), "DT372 AC13: the list shows the two parts; a part's head has its name and line and no button" + at + ": " + heads.map((x) => x.t).join(" / "));
    ok((await row.locator(".foods-row-h").innerText()).trim() === "Foods · 2" && await row.getByRole("button", { name: "Edit parts" }).count() === 1 && await p.locator(".plate-card .fit-top").count() === 1 && await p.locator(".plate-card .add-more-open").count() === 1 && await p.locator(".plate-card .plate-empty-end").count() === 1, "DT372 AC13: the row reads Foods · 2 with Edit parts, and everything hidden is back" + at);
    await row.getByRole("button", { name: "Edit parts" }).click(); await p.waitForTimeout(300);
    ok(await p.locator(".plate-card .pt-line").count() === 1, "DT372 AC13: Edit parts opens the grouping mode again" + at);
    await row.getByRole("button", { name: "Done" }).click(); await p.waitForTimeout(300);
    // AC14: two taps empty the plate
    await p.locator(".plate-card .plate-empty-end .plate-empty-link").click(); await p.waitForTimeout(150); await p.locator(".plate-card .plate-empty-end .plate-empty-link").click(); await p.waitForTimeout(600);
    ok((await h.st(p)).items.length === 0 && await p.locator(".plate-card .plate-empty-state").count() === 1, "DT372 AC14: a second tap empties the plate; the empty state is back" + at);
    // ---- AC8: Photo of a meal or a pack opens the camera
    await box(p).getByRole("button", { name: "Photo of a meal or a pack" }).click(); await p.waitForTimeout(1500);
    ok(await p.locator(".camera-ui").count() === 1, "DT372 AC8: Photo of a meal or a pack opens the camera, as the tile Photo or scan did" + at);
    await p.context().close();
  }
  // ---- AC13: a part left out in 0.4.2 keeps Put it back, and after that its head has no button
  {
    const p = await h.open({ foods: [], seed: (sd) => { const F = (n) => sd.foods.find((f) => f.name.startsWith(n));
      sd.items = [{ id: "a", food: F("Skyr"), grams: 200, locked: false, part: "Base" }];
      sd.leftOut = [{ part: "Topping", items: [{ id: "b", food: F("Oats"), grams: 50, locked: false, part: "Topping" }], at: 1 }]; } });
    const left = p.locator(".plate-card .pt-h").filter({ hasText: /Topping/ });
    ok(await left.getByRole("button", { name: "Put it back" }).count() === 1, "DT372 AC13: a part left out in 0.4.2 still shows Put it back");
    await left.getByRole("button", { name: "Put it back" }).click(); await p.waitForTimeout(500);
    const heads = await p.locator(".plate-card .pt-group .pt-h").evaluateAll((hs) => hs.map((x) => x.querySelectorAll("button").length));
    ok((await h.st(p)).items.length === 2 && heads.every((n) => n === 0), "DT372 AC13: after Put it back, its head has no button either");
    await p.context().close();
  }
  // ---- AC15 with the Steps card: a plate to cook
  {
    const p = await h.open({ foods: ["Egg", "Oats"] });
    // changed by DT385 (model 3.10): the Plate has no Steps card; its last row is Recipe
    ok(await p.locator(".plate-steps").count() === 0 && await p.locator(".recipe-row").count() === 1, "DT372 AC15, changed by DT385: a plate to cook has no Steps card; the Recipe row ends it");
    await p.context().close();
  }
  // ---- AC16: Srpski and German at 360 px
  for (const lang of ["sr-Latn", "de"]) {
    let p = await h.open({ foods: [], seed: (sd) => { past(sd); } });
    await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.setViewportSize({ width: 360, height: 740 }); await p.reload(); await p.waitForTimeout(1500);
    const where = ".plate-card .plate-empty-state, .plate-card .add-ways .pill, .plate-card .add-box .add-more-top, .plate-card .list-ends .pill";
    const en = /Your plate is empty|Photo of a meal or a pack|From my past meals|Add foods|Search foods|See all foods|Show fewer/;
    let t = await p.locator(".plate-card").innerText();
    let good = await fits(p, where) && !en.test(t);
    await p.locator(".plate-card .way-past").click(); await p.waitForTimeout(300);
    t = await p.locator(".plate-card").innerText(); good = good && !/Search my meals|All foods/.test(t) && await fits(p, ".plate-card .past-box .pill, .plate-card .past-row");
    await p.locator(".plate-card .past-row").first().click(); await p.waitForTimeout(200); await p.locator(".plate-card .past-food .pick-box").nth(0).click(); await p.locator(".plate-card .past-food .pick-box").nth(1).click();
    good = good && !/Select all/.test(await p.locator(".plate-card").innerText()) && await fits(p, ".plate-card .past-add, .plate-card .past-all");
    await p.locator(".plate-card .past-add").click(); await p.waitForTimeout(600); await h.closeMore(p);
    good = good && await fits(p, ".plate-card .foods-row, .plate-card .add-more-open, .plate-card .plate-empty-end, .pe-save");
    await p.locator(".plate-card .foods-row .pt-open").click(); await p.waitForTimeout(300);
    await p.locator(".plate-card .pt-row").nth(1).locator(".pp-button").click(); await p.waitForTimeout(200);
    t = await p.locator(".plate-card").innerText();
    good = good && !/Choose a part for each food|New part…|Not on the plate until I add it|Parts\n|Edit parts/.test(t) && await fits(p, ".plate-card .foods-row, .plate-card .pt-row, .plate-card .pt-line, .plate-card .pp-menu");
    const menuIn = await p.locator(".plate-card .pp-menu").evaluate((m) => { const r = m.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; });
    await p.keyboard.press("Escape"); await p.locator(".plate-card .foods-row .pt-done").click(); await p.waitForTimeout(300);
    await p.locator(".plate-card .plate-empty-end .plate-empty-link").click(); await p.waitForTimeout(150);
    good = good && await fits(p, ".plate-card .plate-empty-end .plate-empty-link") && !/Sure\? Empty it/.test(await p.locator(".plate-card").innerText());
    ok(good && menuIn, `DT372 AC16, ${lang} at 360 px: the empty state, the two ways, the box, my past meals, Group into parts, the grouping mode with its picker open, Empty plate and Save it to My recipes fit, in the language`);
    await p.context().close();
  }
} catch (e) { ok(false, "walkthrough error: " + (e && e.message)); } finally { await h.end(); } })();
