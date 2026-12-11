// DT370 (0.4.3, board Stories322): the Plate and Chef Mealan's starts are behind Chef in the bottom menu. The walkthroughs
// that tapped Plate in the menu, or the round button, go through the Chef's sheet as a person does.
// toPlate: Chef, then A meal. now: Chef, then What should I eat now? (what the round button did on the Plate). ask: Chef,
// then Ask Chef Mealan and a line in the conversation (DT374: open, the conversation empty). hold: a long press on Chef (the Plate at once).
const sheet = async (p) => { if (!(await p.locator(".chef-sheet").count())) { await p.locator('nav [data-nav="chef"]').click(); await p.waitForTimeout(350); } };
const pick = async (p, start, wait = 700) => { await sheet(p); await p.locator(`.chef-sheet .chef-tile[data-start="${start}"]`).click(); await p.waitForTimeout(wait); };
module.exports = {
  sheet,
  toPlate: (p, wait) => pick(p, "meal", wait),
  now: (p, wait) => pick(p, "now", wait),
  camera: (p, wait) => pick(p, "camera", wait),
  recipe: (p, wait) => pick(p, "recipe", wait),
  // DT374 (0.4.4): Ask is a door; the conversation opens empty, and the line is typed and sent there
  open: async (p, wait = 600) => { await sheet(p); await p.locator(".chef-sheet .chef-askbar").click(); await p.waitForTimeout(wait); },
  ask: async (p, q, wait = 900) => { await sheet(p); await p.locator(".chef-sheet .chef-askbar").click(); await p.waitForTimeout(500); const i = p.locator(".talk-overlay .chat-input input").first(); await i.fill(q); await i.press("Enter"); await p.waitForTimeout(wait); },
  hold: async (p, wait = 700) => { const b = p.locator('nav [data-nav="chef"]'); const r = await b.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up(); await p.waitForTimeout(wait); },
};
