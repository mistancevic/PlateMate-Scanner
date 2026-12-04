// DT363 (0.4.0): helpers for the Recipes filter panel, which took the place of the list chips, the Sort chip, the
// Filters chip and the count line. A helper (module.exports), not a walkthrough.
const esc = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const open = async (page) => { if (!(await page.locator(".rb-panel").count())) { await page.locator(".rb-filter-icon").click(); await page.waitForTimeout(300); } };
const show = async (page) => { await page.locator(".rb-panel-actions .pill-primary").click(); await page.waitForTimeout(400); };
// pick a Source line (All, My recipes, Others, My meals) and close the panel with Show N
const source = async (page, name) => {
  await open(page);
  // a name, or the line's place (0 All, 1 My recipes, 2 Others, 3 My meals) for the other languages
  const line = typeof name === "number" ? page.locator(".rb-panel .rb-source").nth(name) : page.locator(".rb-panel .rb-source").filter({ hasText: new RegExp("^\\s*" + esc(name)) }).first();
  await line.click(); await page.waitForTimeout(300);
  await show(page);
};
// pick a Sort line and close the panel
source.sort = async (page, name) => {
  await open(page);
  await page.locator(".rb-panel .rb-sort").filter({ hasText: new RegExp("^\\s*" + esc(name) + "\\s*$") }).first().click(); await page.waitForTimeout(300);
  await show(page);
};
// the Source line that is on, read from the panel, which is closed again
source.on = async (page) => {
  const was = await page.locator(".rb-panel").count();
  await open(page);
  const t = (await page.locator(".rb-panel .rb-source.on").innerText()).replace(/\s+/g, " ").trim();
  if (!was) { await page.locator(".rb-filter-icon").click(); await page.waitForTimeout(200); }
  return t;
};
source.open = open;
source.show = show;
module.exports = source;
