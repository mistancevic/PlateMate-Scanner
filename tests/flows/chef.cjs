// DT377 (0.4.11, board Stories329; model 3.2, R8): the bottom menu is Today, Plan, Plate, Recipes, Explorer, Chef. The
// walkthroughs that went through the Chef's sheet of DT370 (0.4.3) take the doors a person takes now.
// toPlate: a tap on Plate. now: a hold on Chef, then What should I eat now?. open: a tap on Chef, the conversation over the
// page (on the Plate a tap on Chef answers about the plate, as the round button of 0.4.2 did). camera: a hold on Plate (Barcode, Label, New
// plate). recipe: a hold on Recipes (New recipe, Screenshot, Link). hold: a hold on an item of the bottom menu.
// clients: a coach's Clients, the first row of the menu ☰.
const NAV = (p, id) => p.locator(`nav.bottom-nav [data-nav="${id}"]`);
const hold = async (p, wait = 700, id = "chef") => { const b = NAV(p, id); const r = await b.boundingBox(); await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up(); await p.waitForTimeout(wait); };
const tile = async (p, menu, id, wait = 700) => { await hold(p, 350, menu); await p.locator(`.hold-menu[data-hold="${menu}"] [data-tile="${id}"]`).click(); await p.waitForTimeout(wait); };
const open = async (p, wait = 600) => {
  if (await p.locator(".talk-overlay").count()) return;
  await NAV(p, "chef").click(); await p.waitForTimeout(wait);
};
module.exports = {
  NAV,
  toPlate: async (p, wait = 700) => { await NAV(p, "plate").click(); await p.waitForTimeout(wait); },
  now: (p, wait) => tile(p, "chef", "now", wait),
  left: (p, wait) => tile(p, "chef", "left", wait),
  howto: (p, wait) => tile(p, "chef", "howto", wait),
  camera: (p, wait = 700) => hold(p, wait, "plate"),
  recipe: (p, wait = 700) => hold(p, wait, "recipes"),
  // DT401 (0.4.28): the long press on Plate has New plate; New recipe is behind a long press on Recipes
  newRecipe: async (p, wait = 1200) => { await hold(p, 400, "recipes"); await p.locator(".recipe-add-menu .ra-new").click(); await p.waitForTimeout(wait); },
  open,
  ask: async (p, q, wait = 900) => { await open(p, 500); const i = p.locator(".talk-overlay .chat-input input").first(); await i.fill(q); await i.press("Enter"); await p.waitForTimeout(wait); },
  hold,
  tile,
  clients: async (p, wait = 800) => { if (!(await p.locator(".menu-list").count())) { await p.locator("header .menu-button").click(); await p.waitForTimeout(400); } if (!(await p.locator(".menu-list").count())) { await p.locator("header .menu-button").click(); await p.waitForTimeout(400); } await p.locator(".menu-row.clients-row").click(); await p.waitForTimeout(wait); },
};
