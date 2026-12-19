// DT383 (0.4.17, board DT383, AC3): the sheet Plan it stays open after a tap on a slot; Done closes it. A walkthrough that goes
// on with the Plate after that tap closes the sheet here, as a person does. It does nothing when a question waits in the sheet
// (the meal holds a dish) or when no sheet is open (a photo's plate keeps its edit mode under the line, B150).
module.exports = async (page) => {
  const done = page.locator(".meal-sheet-done button");
  if (!(await done.count()) || await page.locator(".meal-sheet .live-held").count()) return false;
  await done.click(); await page.waitForTimeout(300); return true;
};
