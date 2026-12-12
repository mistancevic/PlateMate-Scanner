// DT372 (0.4.6, board Stories324): the tiles Recipe photo and Recipe link left the Plate. A recipe from a screenshot or a
// link starts from the Chef, A recipe (DT370): its menu Add a recipe, Screenshot or Link, the read on Recipes (the same block
// as the Plate's read was), Save in My recipes, then Put it on the Plate on the recipe's page. A walkthrough about something
// else comes in this way, as a person does. o.link: the address; o.files: the screenshots; o.read: stop on the read, and
// toPlate(page) goes on from there (it took the place of Put it on my plate); o.tick(ms): a page with a paused clock.
const pause = (page, o, ms) => (o && o.tick ? o.tick(ms) : page.waitForTimeout(ms));
async function toPlate(page, o) {
  await page.locator(".in-card").getByRole("button", { name: "Save in My recipes" }).click(); await pause(page, o, 1200);
  await page.getByRole("button", { name: "Put it on the Plate" }).first().click(); await pause(page, o, 1500);
}
async function recipeIn(page, o) {
  await require("./chef.cjs").sheet(page); await pause(page, o, 400);
  await page.locator('.chef-sheet .chef-tile[data-start="recipe"]').click(); await pause(page, o, 700);
  const add = page.locator(".recipe-add-menu");
  if (o.link) {
    await add.locator(".ra-link").click(); await pause(page, o, 500);
    await page.getByLabel("Link to a recipe").fill(o.link); await page.getByRole("button", { name: /^Read/ }).first().click();
  } else {
    await add.locator(".ra-shot input").setInputFiles(o.files); await pause(page, o, 1200);
    await page.locator(".in-card").getByRole("button", { name: /^Read (it|them)$/ }).first().click();
  }
  await pause(page, o, o.wait ?? 1800);
  if (!o.read) await toPlate(page, o);
}
module.exports = recipeIn;
module.exports.toPlate = toPlate;
