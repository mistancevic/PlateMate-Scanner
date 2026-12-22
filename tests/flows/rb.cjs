// DT385 (0.4.20, board Stories340; product model 3.10): Recipe builder in a walkthrough about something else, as a person uses it.
// make: the Plate's last row, Make a recipe › (a copy of the plate; the plate stays). write: type the steps, one row each.
// prepare: Recipe builder's Prepare it. done: Done, which opens the recipe's page. edit: Edit recipe on a recipe's page.
module.exports = {
  make: async (p, wait = 1200) => { await p.locator(".recipe-row .recipe-row-go").click(); await p.waitForTimeout(wait); },
  write: async (p, lines) => {
    const add = p.locator(".rb-steps .rb-add-steps"); if (await add.count()) { await add.click(); await p.waitForTimeout(400); }
    await p.locator(".rb-steps .st-field").first().click();
    for (const [k, l] of lines.entries()) { await p.keyboard.type(l); if (k < lines.length - 1) { await p.keyboard.press("Enter"); await p.waitForTimeout(250); } }
    await p.locator(".step-head").first().click(); await p.waitForTimeout(700);
  },
  prepare: async (p, wait = 1300) => { await p.locator(".rb-prepare").click(); await p.waitForTimeout(wait); },
  done: async (p, wait = 1200) => { await p.locator(".rb-done").click(); await p.waitForTimeout(wait); },
  edit: async (p, wait = 1200) => { await p.getByRole("button", { name: "Edit recipe" }).first().click(); await p.waitForTimeout(wait); },
  isOpen: async (p) => (await p.locator("header.topbar h1").innerText()).trim() === "Recipe builder" && await p.locator(".rb-steps").count() === 1,
};
