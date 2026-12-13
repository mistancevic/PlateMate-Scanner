// DT366 (0.4.10, board Stories328): Edit recipe and Write my own open the Plate as Recipe builder; the walkthroughs that
// changed a recipe on its page change it there. A helper, not a walkthrough.
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Edit recipe (or Write my own) on the recipe's page, then the Plate
// (a plate with foods asks first, as any recipe onto the Plate does: Start a new plate)
async function edit(page, button = "Edit recipe") { await page.getByRole("button", { name: button, exact: true }).first().click(); await sleep(1300);
  const fresh = page.locator(".pa-new-only"); if (await fresh.count()) { await fresh.first().click(); await sleep(1300); } }
// a food's grams on the Plate
const gramsField = (page, name) => page.locator(".swipe").filter({ hasText: name }).first().locator("input[type=number]");
async function grams(page, name, g) { await gramsField(page, name).fill(String(g)); await sleep(300); }
// a sideways drag from a point of the row that is not a button or a field: left swaps, right removes
async function swipe(page, name, dx) {
  const row = page.locator(".swipe-fg").filter({ hasText: name }).first(); await row.evaluate((e) => e.scrollIntoView({ block: "center" })); await sleep(200);
  const pt = await row.evaluate((r, dx) => { const b = r.getBoundingClientRect(), xs = []; for (let x = b.left + 40; x < b.right - 20; x += 8) xs.push(x); if (dx < 0) xs.reverse(); for (const fy of [0.75, 0.5, 0.9, 0.3]) for (const x of xs) { const e = document.elementFromPoint(x, b.top + b.height * fy); if (e && r.contains(e) && !e.closest("input,button,img")) return { x, y: b.top + b.height * fy }; } return { x: b.left + 40, y: b.top + b.height / 2 }; }, dx);

  await page.mouse.move(pt.x, pt.y); await page.mouse.down(); await page.mouse.move(pt.x + dx / 3, pt.y, { steps: 4 }); await page.mouse.move(pt.x + dx, pt.y, { steps: 6 }); await page.mouse.up(); await sleep(700);
}
// Update my recipe (a recipe of mine changed); Save to My recipes otherwise
async function save(page) { const u = page.locator(".rb-update"); if (await u.count()) await u.first().click(); else await page.locator(".rb-save").first().click(); await sleep(900); }
// back to the recipe's page in My recipes
async function page_(page, U, title) { await page.goto(U + "/my-recipes"); await sleep(1000); await page.getByText(title, { exact: true }).last().click(); await sleep(900); }
module.exports = { edit, grams, gramsField, swipe, save, open: page_ };
