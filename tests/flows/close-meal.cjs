// DT371 (0.4.5, board Stories323): on a plate you build, Meal and day opens as a sheet, and a tap on a meal closes it unless
// a question waits (the meal holds a dish). On a photo's plate edit mode stays open under the line, with the X in the
// pencil's place. This closes whichever is open, and does nothing when nothing is. Returns true when it closed something.
module.exports = async (page) => {
  for (const sel of [".meal-line .plan-line-close", ".meal-sheet-top .plan-line-close"]) {
    const x = page.locator(sel).first();
    if ((await x.count()) && (await x.isVisible())) { await x.click(); await page.waitForTimeout(300); return true; }
  }
  return false;
};
