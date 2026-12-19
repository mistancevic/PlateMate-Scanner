// The Plate's plan line (0.2.0, canvas S): the kind and the moment sit behind its pencil. Open them before tapping a moment.
module.exports = async (page) => {
  const pen = page.locator(".meal-line .plan-line-pen").first() /* DT383: Plan it on the empty Plan block, the pen on the filled one */;
  if ((await pen.count()) && (await pen.getAttribute("aria-expanded")) !== "true") { await pen.click(); await page.waitForTimeout(200); }
};
