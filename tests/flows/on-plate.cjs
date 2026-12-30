// DT385 (0.4.20, board Stories340; AC6, AC10; product model 3.10): Put it on the Plate left the page of a recipe opened from
// Recipes. A recipe still becomes a plate of its own from the page it has when it is opened from a slot of Today (until DT386).
// A walkthrough about something else goes there as a person does: on the recipe's page the Plan block, the last open slot of
// today, Done; Today, a tap on that meal, Put it on the Plate; then the cross in the Plate's sheet Plan it takes the meal out of the slot again,
// so the plan is as the walkthrough had it (o.keep: it stays in its slot; so does a recipe that makes several, see below). o.tick(ms): a page with a paused clock.
const pause = (page, o, ms) => (o && o.tick ? o.tick(ms) : page.waitForTimeout(ms));
async function onPlate(page, o = {}) {
  // B190 (0.4.37): with a paused clock the read's answer comes in real time and the page a moment after it: wait for the recipe, up to 6 s
  let id = "", title;
  for (let k = 0; k < 40; k++) {
    id = decodeURIComponent(page.url().split("/my-recipes/")[1] ?? "").split(/[?#]/)[0];
    title = await page.evaluate((id) => JSON.parse(localStorage.getItem("platemate-pilot-v1")).meals.find((m) => m.id === id)?.title, id);
    if (title || (/\/plate/.test(page.url()) && await page.locator(".plate-card").count())) break;
    await page.waitForTimeout(150); if (o.tick) await o.tick(100);
  }
  // DT401 (0.4.28, AC6): a meal of mine with no steps has no page: the tap in Recipes has put it on the Plate already, in no slot.
  // A walkthrough that needs it in a slot (o.keep) plans it there, in the last open slot of today, as a person does
  if (!title && /\/plate/.test(page.url()) && await page.locator(".plate-card").count()) {
    if (!o.keep || await page.locator(".plan-block.is-set").count()) return;
    await page.locator(".plan-block").first().click(); await pause(page, o, 700);
    const row = await page.evaluate(() => { const now = new Date(), n = now.getHours() * 60 + now.getMinutes(), at = (r) => { const m = r.textContent.match(/(\d\d):(\d\d)/); return m ? +m[1] * 60 + +m[2] : -1; };
      const r = [...document.querySelectorAll(".meal-sheet .pcal-row")].filter((r) => !r.disabled && !r.querySelector(".slot-x") && at(r) > n).pop(); if (!r) return false; r.setAttribute("data-on-plate", "1"); return true; });
    if (!row) throw new Error("on-plate: no open slot ahead today for the meal on the Plate");
    await page.locator('.meal-sheet [data-on-plate="1"]').click(); await pause(page, o, 500); await page.locator(".meal-sheet .meal-sheet-done button").click(); await pause(page, o, 600); return;
  }
  if (!title) throw new Error("on-plate: no recipe's page is open: " + page.url());
  // DT386 (0.4.21): from its slot a recipe that makes several is my portion of it, 1 of 4. The whole recipe comes onto the Plate from
  // Chef Mealan's sheet alone (+ Add, on an empty Plate; walked in plate-chef.cjs). A walkthrough about the whole recipe starts from
  // what that tap stores, the recipe to open, as a phone that was closed right after it (o.whole: false keeps the way through the slot)
  const many = await page.evaluate((id) => { const m = JSON.parse(localStorage.getItem("platemate-pilot-v1")).meals.find((x) => x.id === id); return !!m.makes && !(m.makes.by === "chef" && m.makes.n < 2); }, id);
  if (many && o.whole !== false && !o.keep) {
    await page.evaluate((id) => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")), m = s.meals.find((x) => x.id === id);
      for (const k of ["photo", "optional", "leftOut", "emptyParts", "plannedAt", "recorded", "fromRecipe", "oldPlate"]) delete s[k];
      localStorage.setItem("platemate-pilot-v1", JSON.stringify({ ...s, title: m.title, items: [], portion: null, pick: null, openRecipe: id })); }, id);
    await page.goto(new URL("/plate", page.url()).href); await pause(page, o, 1800); return;
  }
  await page.locator(".rq .plan-block").click(); await pause(page, o, 600);
  await page.locator(".meal-sheet .pcal-day:not([disabled]):not(.pcal-more)").first().click(); await pause(page, o, 300); // today
  // it stands in a slot of today already: that one is the door, and it stays there
  const there = await page.locator(".meal-sheet .pcal-day.on").count() && !(await page.locator(".meal-sheet .slot-mine .slot-ate").count()) && await page.locator(".meal-sheet .slot-mine").count() ? await page.locator(".meal-sheet .slot-mine").first().innerText() : null;
  const slot = there ?? await page.evaluate(() => {
    const rows = [...document.querySelectorAll(".meal-sheet .pcal-row")].filter((r) => !r.disabled && !r.querySelector(".slot-x"));
    const now = new Date(), n = now.getHours() * 60 + now.getMinutes();
    const at = (r) => { const m = r.textContent.match(/(\d\d):(\d\d)/); return m ? +m[1] * 60 + +m[2] : -1; };
    const r = rows.filter((r) => at(r) > n).pop(); if (!r) return null; r.setAttribute("data-on-plate", "1"); return r.textContent;
  });
  if (!slot) throw new Error("on-plate: no open slot ahead today: " + (await page.locator(".meal-sheet").innerText()).replace(/\s+/g, " "));
  if (!there) { await page.locator('.meal-sheet [data-on-plate="1"]').click(); await pause(page, o, 500); }
  await page.locator(".meal-sheet .meal-sheet-done button").click(); await pause(page, o, 500);
  const time = slot.match(/\d\d:\d\d/)[0]; // the same dish can stand in another slot today: this one's time tells it
  const row = () => page.locator(".today-row").filter({ hasText: title }).filter({ hasText: time }).filter({ has: page.locator(".slot-x") }).last();
  await page.locator('nav.bottom-nav [data-nav="home"]').click(); await pause(page, o, 800);
  await row().locator(".today-row-text").click(); await pause(page, o, 900);
  // changed by DT386 (0.4.21): the button there is Change it on the Plate; the plate is that slot's meal, one portion of the recipe
  await page.locator(".rq-slot-change").click(); await pause(page, o, 1300);
  if (o.keep || there) return;
  // o.today: the cross on Today, for a walkthrough whose next step needs that slot open; then back to the Plate
  if (o.today) {
    await page.locator('nav.bottom-nav [data-nav="home"]').click(); await pause(page, o, 700);
    await row().locator(".slot-x").click(); await pause(page, o, 500);
    await page.locator('nav.bottom-nav [data-nav="plate"]').click(); await pause(page, o, 900);
    return;
  }
  // the cross in the Plate's own sheet Plan it, so the Plate is not left. A whole recipe with its portion still to pick has the
  // small calendar in the place of the sheet, with no cross: the meal stays in its slot then
  if (await page.locator(".in-portion").count()) return;
  await page.locator(".plan-line-pen").first().click(); await pause(page, o, 500);
  await page.locator(".meal-sheet .pcal-row").filter({ hasText: time }).locator(".slot-mine .slot-x, .pcal-clear").first().click(); await pause(page, o, 400);
  await page.locator(".meal-sheet .meal-sheet-done button").click(); await pause(page, o, 500);
}
module.exports = onPlate;
