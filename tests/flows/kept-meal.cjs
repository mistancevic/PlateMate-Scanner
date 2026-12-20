// DT383 (0.4.17, board DT383, row 17, AC8 and AC6; Coach Milan, Go 19 December 2026, 19:09): a note, a taste and a photo on a
// meal already eaten are never lost by a tap in the sheet Plan it. Until 0.4.16 a second tap on the slot, or a tap on another
// slot, deleted them for good. Cleared, the meal waits in the bin; a tap on that slot, or on another that has passed, brings it
// back with all of it; a slot ahead plans the plate and the meal waits in the bin; with nothing added, nothing goes to the bin.
// The app is closed and opened after every new write (learned from B178). No account here; the account is in src/dt383.test.ts.
// Changed by B186 (0.4.18, board Stories341): each slot in the sheet is a card that says what it holds, a cross takes the meal out, and the sheet asks nothing.
const start = require("./plate157.cjs");
const path = require("node:path");
const PORT = "3651";
(async () => { const h = await start(PORT); const { ok } = h; try {
  const pen = async (p) => { await p.locator(".plan-block .plan-line-pen").click(); await p.waitForTimeout(400); };
  const tap = async (p, meal) => { await h.row(p, meal, ".meal-sheet").click(); await p.waitForTimeout(900); };
  const cross = async (p) => { await p.locator(".meal-sheet .pcal-clear").click(); await p.waitForTimeout(900); };
  const done = async (p) => { await p.locator(".meal-sheet-done button").click(); await p.waitForTimeout(500); };
  const bin = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("chefmealan-bin") || "[]").map((e) => ({ k: e.k, notes: e.data.notes, taste: e.data.taste, slot: e.data.slot?.slotId })));
  const stored = (p) => p.evaluate(() => new Promise((res) => { const q = indexedDB.open("chefmealan-photos"); q.onerror = () => res([]); q.onsuccess = () => { const k = q.result.transaction("photos", "readonly").objectStore("photos").getAllKeys(); k.onsuccess = () => res(k.result.map(String).filter((x) => x.startsWith("fb:"))); }; }));
  const at = (iso) => { const d = new Date(iso); return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`; };
  const meals = async (p) => (await h.st(p)).feedback.filter((f) => f.status === "eaten").map((f) => ({ id: f.id, slot: f.slot?.slotId ?? null, at: at(f.createdAt), notes: f.notes, taste: f.taste, foods: f.meal.items.length }));
  const reopen = async (p) => { const c = p.context(); await p.waitForTimeout(900); await p.close(); const q = await c.newPage(); await q.clock.install({ time: new Date("2026-11-15T18:20:00+01:00") }); await require("./adult.cjs")(q); await q.goto(h.U + "/plate"); await q.waitForTimeout(1800); return q; };
  // the meal's own page, from Today
  const page = async (p) => { await h.tab(p, "Today"); await p.locator("main").getByText(/Skyr, Oats/).first().click(); await p.waitForTimeout(800); };
  const NOTE = "With cinnamon";
  const addAll = async (p) => { await page(p); await p.locator(".pm-change").click(); await p.waitForTimeout(400); await p.locator(".pm-chips").last().locator("button").first().click(); await p.locator(".pm-notes textarea").fill(NOTE);
    await p.locator(".pm-photo-row input[type=file]").setInputFiles(path.join(__dirname, "plate.jpg")); await p.waitForTimeout(1500); await p.locator(".pm-save-changes").click(); await p.waitForTimeout(1200); await h.tab(p, "Plate"); await p.waitForTimeout(400); };
  const whole = (m, slot, time) => !!m && m.slot === slot && m.at === time && m.notes === NOTE && !!m.taste;
  // the photo as the meal's page shows it
  const shows = async (p) => { await page(p); await p.waitForTimeout(700); const photo = await p.evaluate(() => [...document.querySelectorAll("main img, .past-meal img")].some((i) => /^(data:image\/jpeg|blob:)/.test(i.src) && i.naturalWidth > 100)); await p.locator(".pm-change").click(); await p.waitForTimeout(400); const note = await p.locator(".pm-notes textarea").inputValue(); await h.tab(p, "Plate"); await p.waitForTimeout(400); return { photo, note: note === NOTE }; };
  const eatLunch = async () => { const p = await h.open(); await pen(p); await tap(p, "Lunch"); await done(p); return p; };

  // ---- with nothing added, nothing goes to the bin
  let p = await eatLunch();
  ok((await meals(p)).length === 1, "Lunch is eaten");
  await pen(p); await cross(p);
  ok((await meals(p)).length === 0 && (await bin(p)).length === 0, "DT383 AC8: with nothing added, the cross takes the meal out and nothing goes to the bin");
  await tap(p, "Lunch"); await tap(p, "Breakfast");
  let m = await meals(p);
  ok(m.length === 1 && m[0].slot === "breakfast" && (await bin(p)).length === 0, "DT383 AC8: with nothing added, a move leaves nothing in the bin: " + JSON.stringify(m));
  await p.close();

  // ---- 17a to 17c: cleared and back, in the same place
  p = await eatLunch(); await addAll(p);
  m = await meals(p); const id = m[0]?.id;
  ok(whole(m[0], "lunch", "13:45") && (await stored(p)).length > 0, "a note, a taste and a photo are on Lunch: " + JSON.stringify(m));
  await pen(p); const words = async () => (await p.locator(".meal-sheet").innerText()).replace(/\s+/g, " ");
  await cross(p);
  ok((await meals(p)).length === 0, "DT383 AC8: the cross: the meal no longer counts in my day");
  let b = await bin(p);
  ok(b.length === 1 && b[0].k === `cards/${id}` && b[0].notes === NOTE && !!b[0].taste && b[0].slot === "lunch", "DT383 AC8: it waits in the bin with all of it: " + JSON.stringify(b));
  ok(await p.locator(".meal-sheet .pcal-row.on").count() === 0 && /Lunch, 13:45 Not eaten/.test(await words()) && !/bin/i.test(await words()), "DT383 17b: only the stripe changes: no message, no button");
  await tap(p, "Lunch"); m = await meals(p);
  ok(m.length === 1 && m[0].id === id && whole(m[0], "lunch", "13:45") && (await bin(p)).length === 0, "DT383 17c: a tap on Lunch: the same meal, eaten at 13:45, with all of it, and no longer in the bin: " + JSON.stringify(m));
  await done(p); let s = await shows(p);
  ok(s.photo && s.note, "DT383 AC8: its page shows the note and the photo: " + JSON.stringify(s));
  p = await reopen(p); m = await meals(p); s = await shows(p);
  ok(m.length === 1 && whole(m[0], "lunch", "13:45") && s.photo && s.note && (await bin(p)).length === 0, "DT383 AC8: closed and opened again: still there, photo too: " + JSON.stringify(s));

  // ---- cleared, the app closed and opened, then back
  await pen(p); await cross(p); await done(p); p = await reopen(p);
  ok((await meals(p)).length === 0 && (await bin(p)).length === 1 && (await stored(p)).length > 0 && (await h.st(p)).items.length === 3, "DT383 AC8: cleared, closed and opened: the meal waits in the bin, its photo is kept, the plate is as it was");
  // a food more on the plate: it is still this plate, and the meal has the plate's foods
  await h.addFood(p, "Egg"); await h.closeMore(p); await pen(p); await tap(p, "Breakfast"); await done(p); m = await meals(p); s = await shows(p);
  ok(m.length === 1 && m[0].id === id && whole(m[0], "breakfast", "07:30") && m[0].foods === 4 && s.photo && (await bin(p)).length === 0, "DT383 AC8: another slot that has passed: eaten there with all of it, with the plate's foods: " + JSON.stringify(m) + JSON.stringify(s));

  // ---- moved straight from one slot to another, and to a slot ahead
  await pen(p); await tap(p, "Lunch"); m = await meals(p);
  ok(m.length === 1 && m[0].id === id && whole(m[0], "lunch", "13:45") && (await bin(p)).length === 0, "DT383 AC8: moved from Breakfast to Lunch: one meal, with all of it, nothing in the bin: " + JSON.stringify(m));
  await tap(p, "Dinner");
  ok((await meals(p)).length === 0 && !!(await h.plan(p))["2026-11-15"]?.dinner && (await bin(p)).length === 1, "DT383 AC8: a slot ahead: the plate is planned there, and the eaten meal waits in the bin");
  await done(p); p = await reopen(p);
  ok(/Dinner/.test(await h.line(p)) && (await bin(p)).length === 1, "DT383 AC8: closed and opened again: planned, and the meal is in the bin");
  await pen(p); await tap(p, "Lunch"); m = await meals(p); await done(p); s = await shows(p);
  ok(m.length === 1 && whole(m[0], "lunch", "13:45") && s.photo && !(await h.plan(p))["2026-11-15"]?.dinner && (await bin(p)).length === 0, "DT383 AC8: back from the slot ahead: eaten at Lunch with all of it, and Dinner is open");

  // ---- left cleared: Restore in the bin puts it back in its slot
  await pen(p); await cross(p); await done(p);
  await p.locator("header .menu-button").click(); await p.waitForTimeout(500); await p.locator(".bin-row").click(); await p.waitForTimeout(500);
  ok(await p.locator(".bin-restore").count() === 1, "DT383 AC8: the meal is listed under Bin in the Menu");
  await p.locator(".bin-restore").click(); await p.waitForTimeout(1500); p = await reopen(p); m = await meals(p);
  ok(m.length === 1 && whole(m[0], "lunch", "13:45") && (await bin(p)).length === 0, "DT383 AC8: Restore: it is back in Lunch with its note and taste: " + JSON.stringify(m));
  await p.close();

  // ---- Delete on the meal's page stays a delete: the plate does not bring it back
  p = await eatLunch(); await addAll(p); await page(p); await p.locator(".pm-delete").click(); await p.waitForTimeout(300); await p.locator(".pm-sure").click(); await p.waitForTimeout(900);
  ok((await meals(p)).length === 0 && (await bin(p)).length === 1, "Delete on its page: in the bin, as in 0.4.16");
  await h.tab(p, "Plate"); await p.waitForTimeout(500); await pen(p); await tap(p, "Lunch"); m = await meals(p);
  ok(m.length === 1 && m[0].notes === "" && (await bin(p)).length === 1, "DT383: after Delete a new tap logs a new meal, and the deleted one stays in the bin: " + JSON.stringify(m));
  await p.close();
} catch (e) { ok(false, "the walk went through: " + e.message); } await h.end(); })();
