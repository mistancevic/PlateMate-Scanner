// DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026): one cook for every way in. The Plate ends with Prepare it ›
// or Eat it ›; the cook ends with Cooked ›, which leads to Today; I ate it › logs at once; How was it? › is on the logged
// meal's card. A walkthrough that is about something else goes this way with these helpers, as a person does. They replace
// the taps on Prepare it, Lock it and cook, Cooked. Next: Eat and Save on the Eat page (eat-save.cjs), which are gone.
//   start(page)         the Plate's main step. Gives "cook" when the cook opened, "today" for a plate that is ready to eat
//   toEnd(page)         in the cook: Buttons only, Get it ready, each step, to the cook's last screen (with Cooked ›)
//   cooked(page)        Cooked ›, to Today
//   ate(page, meal)     on any page: I ate it › (the meal's place on Today, or the strip). With no meal set it taps the marked
//                       meal in Which meal was it?, or the one named. Gives the meal tapped, or null when nothing was asked
//   how(page, o)        How was it? › on the newest logged meal's card, then o.taste ("Good", "DaaM good", "Not really"),
//                       o.note, o.more (portions more), o.keep (Save in My recipes; a number sets It makes), o.recipe
//                       ("Update my recipe", "Save as a new recipe", "Only this time"), o.unit (of what it makes), o.tried
//                       ("It worked", "It was OK", "It didn't work"), and Save. o.open: stop on the open page
//   all(page, o)        start, toEnd, cooked, ate (o.meal), and how when o.taste or another answer is given
const wait = (page, ms) => page.waitForTimeout(ms);
const mainStep = (page) => page.locator("main").getByRole("button", { name: /^(Prepare it|Eat it) ›$/ }).last();
async function start(page) {
  await mainStep(page).click(); await wait(page, 1300);
  return (await page.locator(".cook-mode").count()) ? "cook" : "today";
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
async function ate(page, meal) {
  const place = page.locator(".next-cook, .eat-ask").getByRole("button", { name: "I ate it ›" });
  if (await place.count()) await place.first().click(); else await page.locator(".cook-strip .cs-main, .open-cook .open-go").click();
  await wait(page, 1500);
  // B177 (0.3.214): a dish with no meal is asked Which meal was it? in its line on Today
  const cal = page.locator(".eat-cal-only, .open-which");
  if (!(await cal.count())) return null;
  const row = meal ? cal.locator(".pcal-row").filter({ hasText: new RegExp("^\\s*(✓\\s*)?" + meal, "i") }).first() : (await cal.locator(".pcal-row.on").count()) ? cal.locator(".pcal-row.on").first() : cal.locator(".pcal-row").first();
  const said = ((await row.innerText()) || "").replace(/\s+/g, " ").trim();
  await row.click(); await wait(page, 2200);
  return said;
}
async function how(page, o = {}) {
  await page.locator(".meal-how").first().click(); await wait(page, 900);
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
module.exports = { start, toEnd, cooked, ate, how, all, mainStep };
