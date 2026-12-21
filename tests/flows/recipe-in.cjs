// DT372 (0.4.6, board Stories324): the tiles Recipe photo and Recipe link left the Plate. A recipe from a screenshot or a
// link starts from the Chef, A recipe (DT370): its menu Add a recipe, Screenshot or Link, the read on Recipes (the same block
// as the Plate's read was), Save in My recipes, then the recipe goes on the Plate (on-plate.cjs). A walkthrough about something
// else comes in this way, as a person does. o.link: the address; o.files: the screenshots; o.read: stop on the read, and
// toPlate(page) goes on from there (it took the place of Put it on my plate); o.tick(ms): a page with a paused clock.
const pause = (page, o, ms) => (o && o.tick ? o.tick(ms) : page.waitForTimeout(ms));
async function toPlate(page, o) {
  await page.locator(".in-card").getByRole("button", { name: "Save in My recipes" }).click(); await pause(page, o, 1200);
  // changed by DT385 (0.4.20, AC10): the recipe's page has the Plan block; the way to a plate of its own is through a slot of Today
  await require("./on-plate.cjs")(page, o); await pause(page, o, 200);
}
async function recipeIn(page, o) {
  // changed by DT377 (0.4.11): the Chef's sheet is gone; a hold on Recipes opens Add a recipe (DT363)
  await require("./chef.cjs").recipe(page, 700);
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
