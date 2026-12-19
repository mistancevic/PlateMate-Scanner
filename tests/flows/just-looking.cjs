// 0.3.157 (DT308.1): Just looking was the last row of the calendar behind the meal line's pencil.
// Changed by B150 (0.3.160, board B150; Coach Milan 19 November 01:00, Go): Just looking and the X are gone. The last row of
// the calendar says No meal selected and takes the meal off. A walkthrough taps it here the way a person does: the pencil,
// the row No meal selected, then the X that closes edit mode. A photo read with no meal selected is not kept as Served by
// this; Don't count it does that after the read (not-counted.cjs).
// Changed by DT364 A (0.3.218; Coach Milan 4 December 14:07, Go): No meal selected is gone. A tap on the chosen meal
// again takes it off, so this taps the chosen meal's name (.pcal-off) when a meal is set, then closes edit mode.
// Changed by DT371 (0.4.5, board Stories323): Meal and day on a plate you build is a sheet that closes by itself after a tap,
// and the chosen row is the one that takes the meal off; close-meal.cjs closes the sheet or edit mode, whichever is open.
// Changed by DT383 (0.4.17): the chosen stripe in the sheet is .pcal-pick, and the sheet stays open after the tap.
const closeMeal = require("./close-meal.cjs");
module.exports = async (page) => {
  if (!(await page.locator(".meal-line-open").count())) { await page.locator(".meal-line .plan-line-pen").click(); await page.waitForTimeout(300); }
  // DT371: on a plate you build the chosen row itself takes the meal off (its name says Take Dinner off), and the sheet closes
  const off = page.locator(".meal-line-open .pcal-off, .meal-line-open .pcal-pick");
  if (await off.count()) { await off.first().click(); await page.waitForTimeout(400); }
  await closeMeal(page); await page.waitForTimeout(300);
};
