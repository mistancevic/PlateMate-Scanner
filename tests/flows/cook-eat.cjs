// DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026): one cook for every way in. The Plate ends with Prepare it ›
// or Eat it ›; the cook ends with Cooked ›, which leads to Today; I ate it › logs at once; How was it? › is on the logged
// meal's card. A walkthrough that is about something else goes this way with these helpers, as a person does. They replace
// the taps on Prepare it, Lock it and cook, Cooked. Next: Eat and Save on the Eat page (eat-save.cjs), which are gone.
//   start(page)         the Plate's main step. Gives "cook" when the cook opened, "today" for a plate that is ready to eat
//   toEnd(page)         in the cook: Buttons only, Get it ready, each step, to the cook's last screen (with Cooked ›)
//   cooked(page)        Cooked ›, to Today
//   ate(page, meal)     on any page: I ate it › (the meal's place on Today, or the strip). With no meal set it taps the marked
//                       meal in Which meal was it?, or the one named. Gives the meal tapped, or null when nothing was asked
//   how(page, o)        How was it? on the newest logged meal (its row on Today, then Change it), then o.taste ("Good", "DaaM good", "Not really"),
//                       o.note, o.more (portions more), o.keep (Save in My recipes; a number sets It makes), o.recipe
//                       ("Update my recipe", "Save as a new recipe", "Only this time"), o.unit (of what it makes), o.tried
//                       ("It worked", "It was OK", "It didn't work"), and Save. o.open: stop on the open page
//   all(page, o)        start, toEnd, cooked, ate (o.meal), and how when o.taste or another answer is given
// Changed by DT371 (0.4.5, board Stories323): Eat it › is gone. A plate ready to eat is eaten with the pencil: start gives
// "plate" for it, and ate taps the meal in the pencil's sheet (the meal named, else the meal the clock is in), then goes to
// Today as Eat it › did. A plate to cook keeps Prepare it ›, and the cook ends on Today as before.
const wait = (page, ms) => page.waitForTimeout(ms);
let onPlate = false;
const mainStep = (page) => page.locator("main").getByRole("button", { name: /^(Prepare it|Eat it) ›$/ }).last();
async function start(page) {
  if (!(await mainStep(page).count()) && (await page.locator(".meal-line .plan-line-pen").count())) { onPlate = true; return "plate"; }
  onPlate = false;
  await mainStep(page).click(); await wait(page, 1300);
  return (await page.locator(".cook-mode").count()) ? "cook" : "today";
}
// the pencil's sheet: the meal named, the meal already set, else the last meal of the day whose time has passed (the clock).
// A meal that has passed is eaten at the tap; a meal ahead is planned, and is eaten on Today with I ate it ›, as before
async function viaPencil(page, meal) {
  await page.locator(".meal-line .plan-line-pen").click(); await wait(page, 500);
  const rows = page.locator(".meal-sheet .pcal-row");
  const texts = (await rows.allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
  let k = meal ? texts.findIndex((t) => new RegExp("^(✓ )?" + meal, "i").test(t)) : texts.findIndex((t) => /^✓/.test(t));
  if (k >= 0 && /^✓/.test(texts[k])) await page.locator(".meal-sheet .plan-line-close").click();
  else {
    if (k < 0) k = Math.max(0, texts.findIndex((t) => /^Snack/.test(t)));
    await rows.nth(k).click(); await wait(page, 1200);
  }
  const st = async () => page.evaluate(() => { const x = JSON.parse(localStorage.getItem("platemate-pilot-v1") || "{}"); return { eaten: !!(x.recorded && x.recorded.live), planned: !!x.plannedAt }; });
  let now = await st();
  // B186 (0.4.18): a tap on a slot that holds a meal does nothing, so a meal that holds a dish, or one the plate could not go into: Snack, which is now, eats it
  if (!now.eaten && !now.planned) {
    if (!(await page.locator(".meal-sheet").count())) { await page.locator(".meal-line .plan-line-pen").click(); await wait(page, 500); }
    await page.locator(".meal-sheet .pcal-row").filter({ hasText: /^\s*(✓ )?Snack/ }).first().click(); await wait(page, 1000);
    now = await st();
  }
  if (await page.locator(".meal-sheet").count()) await page.locator(".meal-sheet .plan-line-close").click().catch(() => {});
  // eaten: the plate is that meal now; the next plate starts empty, as after I ate it on Today before (the meal stays)
  if (now.eaten) { const e = page.locator(".plate-empty-link").first(); if (await e.count()) { await e.click(); await wait(page, 300); if (await e.count()) await e.click(); await wait(page, 600); } }
  await wait(page, 300); await page.locator('nav [data-nav="home"]').click(); await wait(page, 1500);
  // a meal ahead is planned: I ate it on Today eats it, as before
  if (!now.eaten && now.planned) { const b = page.locator("main").getByRole("button", { name: /^I ate it/ }).first(); if (await b.count()) { await b.click(); await wait(page, 1500); } }
  return texts[k];
}
async function toEnd(page) {
  const only = page.getByRole("button", { name: "Buttons only" }); if (await only.count()) { await only.first().click(); await wait(page, 400); }
  for (let i = 0; i < 60 && !(await page.locator(".cook-to-eat").count()); i++) {
    const first = page.locator(".cook-ready").getByRole("button", { name: /^(Step 1|Done) ›$/ }).first();
    if (await first.count()) await first.click(); else await page.locator(".cook-mode").getByRole("button", { name: /^Next ›|^Done/ }).first().click();
    await wait(page, 350);
  }
}
async function cooked(page) { await page.locator(".cook-to-eat").click(); await wait(page, 1500); }
// Changed by B187 (0.4.19, board Stories342): a meal in a slot is not asked about. Its cook ends at Cooked, and it counts once
// the slot's time has passed. So ate, for such a meal, is the clock: a meal still ahead is moved to by moving the phone's clock to
// a minute after its slot. A dish cooked in no slot still has I ate it ›, which asks Which meal was it?
async function byClock(page) {
  const at = await page.evaluate(() => { const x = JSON.parse(localStorage.getItem("platemate-pilot-v1") || "{}"), pl = JSON.parse(localStorage.getItem("chefmealan-planned") || "{}"), f = (x.feedback || []).find((q) => q.status === "prepared" && q.waits && q.slot);
    if (f) return { date: f.slot.date, time: f.slot.time };
    const a = x.plannedAt; if (!a || !(pl[a.date] || {})[a.slotId]) return null;
    const pe = JSON.parse(localStorage.getItem("chefmealan-personal") || "{}"), own = ((pe.lifestyle || {}).slotTimes || {})[a.slotId]; return { date: a.date, time: own || { breakfast: "07:30", lunch: "13:45", dinner: "20:00" }[a.slotId] || "21:00" }; });
  if (!at) return;
  const to = await page.evaluate((a) => { const t = new Date(`${a.date}T${a.time}:00`).getTime() + 60000; return t > Date.now() ? t : null; }, at);
  if (to) await page.clock.setSystemTime(new Date(to));
  await page.evaluate(() => window.dispatchEvent(new Event("focus"))); await wait(page, 900);
}
async function ate(page, meal) {
  let viaSaid = null;
  if (onPlate && /\/plate$/.test(page.url()) && (await page.locator(".meal-line .plan-line-pen").count())) {
    onPlate = false;
    viaSaid = await viaPencil(page, meal);
  }
  const strip = page.locator(".cook-strip .cs-main, .open-cook .open-go").filter({ hasText: /I ate it|Pojedeno|Gegessen/ });
  if (!(await strip.count())) { await byClock(page); return viaSaid; }
  await strip.first().click();
  await wait(page, 1500);
  // B177 (0.3.214): a dish with no meal is asked Which meal was it? in its line on Today
  const cal = page.locator(".eat-cal-only, .open-which");
  if (!(await cal.count())) return null;
  const row = meal ? cal.locator(".pcal-row").filter({ hasText: new RegExp("^\\s*(✓\\s*)?" + meal, "i") }).first() : (await cal.locator(".pcal-row.on").count()) ? cal.locator(".pcal-row.on").first() : cal.locator(".pcal-row").first();
  const said = ((await row.innerText()) || "").replace(/\s+/g, " ").trim();
  await row.click(); await wait(page, 2200);
  return said;
}
// changed by DT373 (0.4.7, board Stories325): How was it? left the meal's row on Today; it is on the meal, opened from its
// row: the newest eaten row (by its time), then Change it, which asks How was it? for a meal not answered yet
async function openNewest(page) {
  if (!(await page.locator(".today-meals").count())) { await page.locator('nav [data-nav="home"]').click(); await wait(page, 1200); }
  // the newest meal eaten today that has no taste yet, as How was it? › stood on those cards only, newest first
  const want = await page.evaluate(() => { const x = JSON.parse(localStorage.getItem("platemate-pilot-v1") || "{}"); const d = new Date(), k = (t) => { const z = new Date(t); return z.getFullYear() === d.getFullYear() && z.getMonth() === d.getMonth() && z.getDate() === d.getDate(); };
    const es = (x.feedback || []).filter((f) => f.status === "eaten" && k(f.createdAt)); const pick = (es.filter((f) => !f.taste).length ? es.filter((f) => !f.taste) : es).sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0];
    if (!pick) return null; const z = new Date(pick.createdAt); return { title: pick.meal.title, time: `${String(z.getHours()).padStart(2, "0")}:${String(z.getMinutes()).padStart(2, "0")}`, kcal: Math.round((pick.meal.items || []).reduce((s, i) => s + (i.food.calories * i.grams) / 100, 0)).toLocaleString("en") + " kcal" }; });
  const rows = page.locator(".today-meals .today-row.is-eaten");
  const seen = await rows.evaluateAll((rs) => rs.map((r) => ({ title: (r.querySelector(".today-row-text > b")?.textContent || "").trim(), sub: r.querySelector(".today-row-sub")?.textContent || "" })));
  // rows of one meal are in the order they were eaten, so the last that matches is the newest (a clock held still gives two the same time).
  // Changed by B183 (0.4.9): a meal of the day stands at its meal's time and a meal eaten outside them at the time it was eaten, so
  // two meals eaten the same minute can stand either way round; the one with the newest meal's kcal is taken first.
  let k = want ? seen.findLastIndex((x) => x.title === want.title && x.sub.includes(want.time) && x.sub.includes(want.kcal)) : -1;
  if (k < 0 && want) k = seen.findLastIndex((x) => x.title === want.title && x.sub.includes(want.time));
  if (k < 0 && want) k = seen.findLastIndex((x) => x.title === want.title);
  if (k < 0) k = 0;
  await rows.nth(k).locator(".today-row-text").click(); await wait(page, 900);
}
async function how(page, o = {}) {
  // a meal page already open (Go on opens the meal it asks about) is left for Today, then the newest meal is opened
  if (await page.locator(".past-meal .pm-back").count()) { await page.locator(".past-meal .pm-back").first().click(); await wait(page, 700); }
  await openNewest(page);
  await page.locator(".past-meal .pm-change").click(); await wait(page, 900);
  if (o.open) return;
  for (let i = 0; i < (o.more || 0); i++) { await page.getByRole("button", { name: "One more", exact: true }).click(); await wait(page, 200); }
  if (o.taste) await page.locator(".pm-form").getByRole("button", { name: o.taste, exact: true }).click();
  if (o.note) await page.locator(".pm-notes textarea").fill(o.note);
  if (o.recipe) await page.locator(".pm-recipe").getByRole("button", { name: o.recipe, exact: true }).click();
  if (o.keep) { await page.locator(".pm-recipe").getByRole("button", { name: "Yes, save it" }).click(); await wait(page, 200);
    if (typeof o.keep === "number") { await page.getByRole("button", { name: /It makes more than one/ }).click(); await wait(page, 200); await page.locator(".pm-makes input").first().fill(String(o.keep)); if (o.unit) await page.locator(".pm-makes input").nth(1).fill(o.unit); } }
  if (o.tried) await page.locator(".pm-tried").getByRole("button", { name: o.tried, exact: true }).click();
  await page.locator(".pm-save-changes").click(); await wait(page, 1200);
}
async function all(page, o = {}) {
  if ((await start(page)) === "cook") { await toEnd(page); await cooked(page); }
  const meal = await ate(page, o.meal);
  if (o.taste || o.note || o.keep || o.recipe || o.more || o.tried) await how(page, o);
  return meal;
}
module.exports = { byClock, start, toEnd, cooked, ate, how, all, mainStep, openNewest };
