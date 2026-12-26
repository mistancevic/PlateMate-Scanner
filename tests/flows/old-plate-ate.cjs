// Story DT314 (0.3.159, board Stories251): a plate from an earlier meal asked Did you eat it?, and Ate it opened a calendar.
// Rewritten by story DT379 (0.4.14, board Stories332; Coach Milan, Go 15 December 2026, 16:46; AC1 to AC4): no question. The
// plate opens as I left it with one line, and choosing its meal in Meal and day is the answer. The sheet opens on the day the
// plate was started; another meal or another day is one tap more; a meal that already holds something asks first, Replace it
// or Add as another dish; a plate with a photo opens on the photo's day.
// Changed by B186 (0.4.18, board Stories341): each slot in the sheet is a card that says what it holds, a cross takes the meal out, and the sheet asks nothing.
// Changed by DT393 (0.4.27, board Stories350; product model 3.13): the tag beside Plate names the slot and its day; in no slot there is no tag.
const start = require("./plate157.cjs");
const PORT = "3569";
const F = (sd, n) => sd.foods.find((f) => f.name.startsWith(n));
const oldItems = (sd) => [{ id: "o1", food: F(sd, "Skyr"), grams: 250, locked: false }, { id: "o2", food: F(sd, "Oats"), grams: 80, locked: false }];
const oldSeed = (sd) => { sd.items = oldItems(sd); sd.plateAt = "2026-11-14T19:10:00+01:00"; };
const hm = (iso) => new Date(iso).toLocaleTimeString("en-GB", { timeZone: "Europe/Berlin", hour: "2-digit", minute: "2-digit" });
const day = (iso) => new Date(iso).toLocaleDateString("en-CA", { timeZone: "Europe/Berlin" });
(async () => { const h = await start(PORT); const { ok } = h; try {
  const cal = ".meal-sheet", sheet = async (p) => { await p.locator(".meal-line .plan-line-pen").first().click(); await p.waitForTimeout(700); };
  const eaten = async (p) => (await h.st(p)).feedback.filter((f) => f.status === "eaten");
  const dayOn = async (p) => (await p.locator(cal + " .pcal-day.on").innerText()).trim();
  let p = await h.open({ foods: [], seed: oldSeed });
  ok(/^This plate is from yesterday, 19:10\./.test((await p.locator(".plate-since p").innerText()).trim()) && await p.locator(".chef-ask").count() === 0 && (await h.st(p)).items.length === 2 && await p.locator(".plate-card").count() === 1, "the plate from Saturday is on the Plate, with one line and no question");
  await sheet(p); ok(await dayOn(p) === "Sat 14" && (await eaten(p)).length === 0, "Meal and day opens on Sat 14; nothing is logged yet");
  await h.row(p, "Dinner", cal).click(); await p.waitForTimeout(1200);
  let e = await eaten(p);
  ok(e.length === 1 && e[0].slot?.date === "2026-11-14" && e[0].slot.slotId === "dinner" && day(e[0].createdAt) === "2026-11-14" && hm(e[0].createdAt) === "20:00", "a tap on Dinner: in Saturday's dinner, eaten at its time (R9): " + JSON.stringify(e[0] && { slot: e[0].slot, createdAt: e[0].createdAt }));
  ok((await h.st(p)).items.length === 2 && await p.locator(".plate-since").count() === 0 && /^\w+, (today|yesterday)$/.test((await p.locator(".plate-status").first().innerText()).trim()), "the plate stays on the Plate, with its slot in the tag, and the line is gone");
  // changed by B186: a slot that holds a meal shows it, and a tap on it does nothing; the plate goes into an open one
  await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); const f = (n) => s.foods.find((x) => x.name.startsWith(n)); s.items = [{ id: "n1", food: f("Banana"), grams: 118, locked: false }, { id: "n2", food: f("Oats"), grams: 60, locked: false }]; s.plateAt = "2026-11-14T20:30:00+01:00"; s.plateAsked = undefined; s.title = ""; s.recorded = undefined; s.pick = null; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); });
  await p.goto(h.U + "/plate"); await p.waitForTimeout(1500);
  ok(await p.locator(".plate-since").count() === 1, "another plate from Saturday has its line");
  await sheet(p); await h.row(p, "Dinner", cal).click(); await p.waitForTimeout(700); e = await eaten(p);
  ok(/^Dinner, 20:00 .* ✓ Eaten 20:00/.test((await h.rows(p, cal))[2]) && e.length === 1 && await p.getByRole("button", { name: /Replace it|Add as another dish/ }).count() === 0, "Saturday's dinner shows the meal it holds, and a tap on it does nothing: " + (await h.rows(p, cal))[2]);
  await h.row(p, "Lunch", cal).click(); await p.waitForTimeout(900); e = await eaten(p);
  ok(e.length === 2 && e.every((f) => f.slot?.date === "2026-11-14") && e.map((f) => f.slot.slotId).sort().join() === "dinner,lunch", "an open slot takes the plate: Saturday's lunch, and the dinner stays");
  await p.context().close();
  // another day
  p = await h.open({ foods: [], seed: oldSeed }); await sheet(p);
  await p.locator(cal + " .pcal-day").filter({ hasText: "Sun 15" }).click(); await p.waitForTimeout(400); await h.row(p, "Breakfast", cal).click(); await p.waitForTimeout(1200); e = await eaten(p);
  ok(e.length === 1 && e[0].slot?.date === "2026-11-15" && e[0].slot.slotId === "breakfast", "another day is one tap more: today's breakfast");
  await p.context().close();
  // a plate with a photo opens on the photo's day
  const img = "data:image/jpeg;base64," + require("node:fs").readFileSync(require("node:path").join(__dirname, "plate.jpg")).toString("base64");
  p = await h.open({ foods: [], seed: (sd) => { sd.items = oldItems(sd); sd.photo = { image: img, at: "2026-11-14T15:57:00+01:00", who: "now" }; } });
  ok(/^This plate is from yesterday, 15:57\./.test((await p.locator(".plate-since p").innerText()).trim()) && await p.locator(".chef-ask").count() === 0, "AC6: a plate from a photo of Saturday 15:57: its line, no question");
  await p.locator(".meal-line .plan-line-pen").first().click(); await p.waitForTimeout(700);
  ok(/Sat 14/.test(await p.locator(".pcal-day.on").first().innerText()), "AC6: Meal and day opens on Sat 14");
  await p.context().close();
} catch (e) { ok(false, "walkthrough error: " + (e && e.message)); } finally { await h.end(); } })();
