// Story DT308.12 (0.3.157, boards Stories244 and Stories245; Coach Milan, Go 18 November 11:14; his words of 10:53, 11:01
// and 11:07 on Start a new plate): something is on the plate, and a photo, a barcode or a recipe comes. A photo: the photo
// screen warns as before and the meal line does not change; after the read one question on a screen of its own: what is on
// my plate, what the photo holds, Add to my plate, Start a new plate, with Back on the top left to the photo screen and a
// last line that says the old plate is saved in My recipes. Add to my plate: I land on the Plate with foods, the photo's
// foods joined and marked ~, the meal line as it was, no Did you eat it?; an older photo does not move a meal I set. Start a
// new plate: the old plate is saved in My recipes (the foods' name if none was typed); the new plate holds only what came
// and has no meal set; one line at its top, in the warning's colour, says what was saved, with Open it in My recipes, Undo
// and X, until it is closed. Undo puts the old plate back as if I had not tapped. A barcode joins with a message and no
// question. A recipe from Recipe link asks the same question in the same look, with Back to what was read; Add to my plate
// keeps my foods and the recipe joins as one dish row; Start a new plate as for a photo.
// The checks name the rows of the build brief (E1 to E12).
// Changed by DT364 A (0.3.218; Coach Milan 4 December 14:07, Go): the unset meal line says Choose a meal and a day, with Nothing counts until you choose. under it; the row No meal selected is gone, and a tap on the chosen meal again (.pcal-off) takes it off.
// Changed by story DT379 (0.4.14, board Stories332; Coach Milan, Go 15 December 2026, 16:46): the warning and the question are
// gone. A photo taken with a plate there is checked on the photo screen and joins (E1 to E4, AC13). Start a new plate, its
// line with Open it in My recipes and Undo, went with it (E5 to E8): a recipe by a link starts its own plate at once, with
// Chef Mealan's message and Put them together (E10 to E12, AC10).
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Put it on the Plate left the page of a recipe opened from Recipes; the recipe goes on the Plate from a slot of Today (on-plate.cjs).
// Changed by DT393 (0.4.27, board Stories350; product model 3.13): the tag beside Plate names the slot and its day; in no slot there is no tag.
const doneMeal = require("./done-meal.cjs"); // DT383: the sheet stays open after a tap; Done closes it
const start = require("./plate157.cjs");
const PORT = "3567";
const names = (s) => s.items.map((i) => i.food.name.split(",")[0] + (i.est ? "~" : "") + (i.dish ? "#" : "")).join(", ");
(async () => { const h = await start(PORT); const { ok } = h; try {
  // ---- E1, E2, E3: a photo taken now
  let p = await h.open();
  await h.toPhoto(p, false);
  ok(!/Your plate is not empty/.test(await h.main(p)), "E1, changed by DT379: no warning on the photo screen");
  ok(/^Pick a day and a time slot\b/.test(await h.line(p)), "E1: the meal line does not change");
  await h.readIt(p);
  let m = await h.main(p);
  ok(/This is what I see in your photo\./.test(m) && await p.locator(".photo-check-row").count() === 2 && await p.getByRole("button", { name: "Add to my plate" }).count() === 1 && await p.locator(".plate-ask").count() === 0 && /Back to the camera/.test(m), "E2, changed by DT379: Read the plate: what Chef Mealan sees, on the photo screen, with Add to my plate; Back to the camera stays");
  let s = await h.st(p); ok(names(s) === "Skyr, Oats, Banana" && !s.photo && s.meals.length === 0, "E2: nothing has landed yet");
  await p.getByRole("button", { name: "Add to my plate" }).click(); await p.waitForTimeout(1000);
  s = await h.st(p); m = await h.main(p);
  ok(names(s) === "Skyr, Oats, Banana, Chicken breast~, Rice~", "E3: the photo's foods joined, marked ~: " + names(s));
  ok(await p.locator(".read-view").count() === 0 && /On your plate/.test(m) && await p.locator(".fit-top").count() === 1 && await p.locator(".add-more-open").count() === 1 && await p.locator(".prepare-it").count() === 1, "E3: I land on the Plate with foods, the one landing, not on a read");
  ok(/^Pick a day and a time slot\b/.test(await h.line(p)) && !s.pick, "E3: the meal line is as it was");
  ok(!/Did you eat it\?/.test(m) && await p.locator(".chef-ask").count() === 0 && s.feedback.length === 0, "E3: no Did you eat it?");
  ok(await p.locator(".step-head input").first().evaluate((e) => /Chicken|Rice/.test(e.placeholder) && /Skyr/.test(e.placeholder)), "E3: the top shows the foods' name, now with the new foods");
  await p.context().close();

  // ---- E4: an older photo, on a plate whose meal is set
  p = await h.open();
  await p.locator(".plan-line-pen").click(); await h.row(p, "Dinner", ".meal-line-open").click(); await p.waitForTimeout(500); await doneMeal(p);
  await h.toPhoto(p, true);
  ok(/^Dinner Sunday, 15 November, 20:00$/.test(await h.line(p)), "E4: an older photo (Saturday 15:57) on the photo screen: the meal line still says Sunday's dinner (changed by DT371: no word Planned; the tag says it)");
  await h.readIt(p); await p.getByRole("button", { name: "Add to my plate" }).click(); await p.waitForTimeout(1000);
  s = await h.st(p);
  ok(/^Dinner Sunday, 15 November, 20:00$/.test(await h.line(p)) && (await p.locator(".plate-status").first().innerText()).trim() === "Dinner, today" && s.pick === "meal:dinner" && (await h.plan(p))["2026-11-15"]?.dinner?.items.length === 5, "E4: after Add to my plate the meal line still says the meal I set, the tag says Dinner, today; changed by B151: the planned Dinner holds the joined foods too");
  ok(await p.locator(".chef-ask").count() === 0 && !/Did you eat it\?|Saturday/.test(await h.main(p)) && names(s) === "Skyr, Oats, Banana, Chicken breast~, Rice~", "E4: nothing asks about the photo's day; the foods joined");
  await p.context().close();
  // no meal set, an older photo joined: its day and time are the guess only when I say Ate it
  p = await h.open(); await h.toPhoto(p, true); await h.readIt(p); await p.getByRole("button", { name: "Add to my plate" }).click(); await p.waitForTimeout(1000);
  ok(await p.locator(".chef-ask").count() === 0 && /^Pick a day and a time slot\b/.test(await h.line(p)), "E3: an older photo joined a plate with no meal set: no question, the line as it was");
  await p.locator(".pe-ate").click(); await p.waitForTimeout(400);
  ok(/Which meal\? From the photo, Saturday 15:57:/.test(await p.locator(".plate-end").innerText()) && /Lunch/.test(await p.locator(".plate-end .pcal-row.on").innerText()), "E3: Ate it later: the photo's day and time are the marked guess in the calendar");
  await p.context().close();

  // ---- E9: a barcode
  p = await h.open({ seed: (sd) => { sd.foods.push({ id: "f-pudding", name: "Protein pudding", brand: "Ehrmann", barcode: "4006040000001", basis: "100g", source: "label", notes: "", reviewedAt: "2026-10-01T00:00:00.000Z", readyToEat: true, calories: 75, protein: 10, fats: 1.5, carbs: 5, fiber: 0, serving: { grams: 200, name: "pot" }, icon: "🍮" }); } });
  await h.toCam(p); await p.getByRole("button", { name: /^Barcode$/ }).click(); await p.waitForTimeout(500); await p.locator('input[aria-label^="Type t"]').fill("4006040000001"); await p.keyboard.press("Enter"); await p.waitForTimeout(1500);
  s = await h.st(p);
  ok(names(s) === "Skyr, Oats, Banana, Protein pudding", "E9: a barcode: the food joins the plate: " + names(s));
  ok(/Added/.test(await p.locator(".toast").innerText().catch(() => "")) && /pot|Protein pudding|200/.test(await p.locator(".toast").innerText().catch(() => "")), "E9: the message says what was added: " + (await p.locator(".toast").innerText().catch(() => "")).replace(/\s+/g, " "));
  ok(await p.locator(".plate-ask, .chef-ask").count() === 0 && /^Pick a day and a time slot\b/.test(await h.line(p)), "E9: no question; the meal line does not change");
  await p.context().close();

  // ---- E10, E11: a recipe by Recipe link
  // changed by DT372 (0.4.6, board Stories324): the tile Recipe link left the Plate; the recipe comes in from the Chef, A recipe, and
  // is read on Recipes (recipe-in.cjs); Save in My recipes, then Put it on the Plate, asks the question on a plate with foods
  const toRead = async (q) => { await require("./recipe-in.cjs")(q, { link: "https://www.kitchenstories.com/en/recipes/margherita-pizza", read: true }); };
  const put = async (q) => { await q.locator(".in-card").getByRole("button", { name: "Save in My recipes" }).click(); await q.waitForTimeout(1200); await require("./on-plate.cjs")(q, { keep: true }); }; // changed by DT386 (0.4.21): it goes on as the meal of its slot
  p = await h.open(); await toRead(p);
  await put(p);
  m = await h.main(p); s = await h.st(p);
  ok(await p.locator(".plate-ask, .ask-back").count() === 0 && s.items.length === 5 && s.meals.some((x) => x.draft && x.title === "Skyr, Oats and 1 more") && /Skyr, Oats and 1 more was on your Plate\. You put Margherita pizza on the Plate, so this is a new plate\./.test(m), "E10, changed by DT379: the pizza on its own plate at once; my plate is a Draft; the message says so");
  ok(s.items.every((i) => !/Skyr|Oats|Banana/.test(i.food.name)) && s.plannedAt?.slotId === "dinner" && /^Dinner Sunday/.test(await h.line(p)), "E12, changed by DT386: only the recipe is on the plate, as that dinner: " + await h.line(p));
  await p.getByRole("button", { name: "Put them together" }).click(); await p.waitForTimeout(1200);
  s = await h.st(p);
  ok(names(s).endsWith(", Skyr, Oats, Banana") && s.items.length === 8 && (await h.plan(p))["2026-11-15"].dinner.items.length === 8, "E11, changed by DT386: my foods join the recipe's five in that dinner: " + names(s));
  // changed by DT386 (0.4.21): planned from its page it is my portion of the pizza, foods I can change one by one; the plan keeps it as that recipe
  ok((await h.plan(p))["2026-11-15"].dinner.title === "Margherita pizza" && (await h.plan(p))["2026-11-15"].dinner.mealId === s.meals.find((x) => x.title === "Margherita pizza").id, "E11: the dinner still is Margherita pizza");
  ok(/^Dinner Sunday/.test(await h.line(p)) && s.meals.some((x) => x.title === "Margherita pizza"), "E11: it is still that dinner; the recipe is in My recipes");
  await p.context().close();
} catch (e) { ok(false, "walkthrough error: " + (e && e.message)); } finally { await h.end(); } })();
