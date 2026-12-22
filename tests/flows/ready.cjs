// DT251 (0.3.104): cook mode opens on Get it ready when a cook starts at the beginning; walkthroughs about the steps skip it
// with Step 1 ›, as a cook can at any time (get-it-ready.cjs walks Get it ready itself)
module.exports = async (page) => { if (!(await page.locator(".cook-mode .cook-ready").count())) return; const b = page.locator(".cook-mode .cook-step-btn, .cook-mode .cook-ready-skip").first(); if (await b.count()) { await b.click(); await page.waitForTimeout(400); } };
