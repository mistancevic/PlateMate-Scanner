// 0.3.157 (DT308.1): Just looking was the last row of the calendar behind the meal line's pencil.
// Changed by B150 (0.3.160, board B150; Coach Milan 19 November 01:00, Go): Just looking and the X are gone. The last row of
// the calendar says No meal selected and takes the meal off. A walkthrough taps it here the way a person does: the pencil,
// the row No meal selected, then the X that closes edit mode. A photo read with no meal selected is not kept as Served by
// this; Don't count it does that after the read (not-counted.cjs).
// Changed by DT364 A (0.3.218; Coach Milan 4 December 14:07, Go): No meal selected is gone. A tap on the chosen meal
// again takes it off, so this taps the chosen meal's name (.pcal-off) when a meal is set, then closes edit mode.
module.exports = async (page) => {
  if (!(await page.locator(".meal-line-open").count())) { await page.locator(".meal-line .plan-line-pen").click(); await page.waitForTimeout(300); }
  if (await page.locator(".meal-line-open .pcal-off").count()) { await page.locator(".meal-line-open .pcal-off").first().click(); await page.waitForTimeout(400); }
  await page.locator(".meal-line .plan-line-close").click(); await page.waitForTimeout(300);
};
