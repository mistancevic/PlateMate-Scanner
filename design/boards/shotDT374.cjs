// DT374 pictures: the sheet's Ask as a door to the empty conversation. The sheet from the build of 0.4.3 (this repo's dist);
// the empty conversation with the ready-made questions from the build of 0.4.2 (a worktree at v0.4.2, WT042), where the round
// button opened it; that button is hidden and the bar relabelled Chef, as 0.4.3 shows it. Pictures in /home/claude/boards/dt374.
const path = require("node:path");
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/dt374";
const WT = process.env.WT042 || "/home/claude/wt042";
const OUT = "outline:3px solid #2a72d9;outline-offset:2px;border-radius:14px", TAP = "outline:3px solid #f0a81c;outline-offset:2px;border-radius:14px";
const planned = { "2026-11-15": { dinner: { title: "Chicken, rice and greens", kcal: 640, protein: 52, source: "mine" } } };
(async () => {
  const now = require(path.resolve(__dirname, "../../tests/flows/plate157.cjs")), old = require(path.join(WT, "tests/flows/plate157.cjs"));
  const chef = require(path.resolve(__dirname, "../../tests/flows/chef.cjs"));
  const shot = (p, n) => p.screenshot({ path: `${R}/${n}.png` });
  // the sheet of 0.4.3, the Ask field tapped
  const a = await now(3751);
  for (const [tab, n] of [["Today", "n-8a"], ["Plan", "n-8c"]]) {
    const p = await a.open({ foods: [], planned }); await a.tab(p, tab); await p.evaluate(() => scrollTo(0, 0)); await chef.sheet(p);
    await p.evaluate((TAP) => { document.querySelector(".chef-askbar").style.cssText += ";" + TAP; }, TAP);
    await shot(p, n); await p.close();
  }
  a.kill();
  // the empty conversation of 0.4.2, as the round button opened it, from Today and from Plan
  const b = await old(3752);
  for (const [tab, n] of [["Today", "n-8b"], ["Plan", "n-8d"]]) {
    const p = await b.open({ foods: [], planned }); await b.tab(p, tab); await p.locator(".chat-fab").click(); await p.waitForTimeout(800);
    await p.evaluate(([OUT]) => {
      document.querySelectorAll(".chat-fab").forEach((x) => (x.style.display = "none"));
      const nb = document.querySelector('.bottom-nav [data-nav="journey"]'); if (nb) { const s = nb.querySelector("span:last-child"); if (s) s.textContent = "Chef"; const hat = document.querySelector("header .brand svg").cloneNode(true); hat.setAttribute("height", "18"); hat.setAttribute("width", "25"); hat.style.fill = "currentColor"; nb.querySelector("svg").replaceWith(hat); }
      const f = document.querySelector(".talk-overlay .chat-input input"); if (f) f.focus();
      const c = document.querySelector(".talk-overlay .chips-start"); if (c) c.style.cssText += ";" + OUT;
    }, [OUT]);
    await p.waitForTimeout(300); await shot(p, n); await p.close();
  }
  b.kill(); process.exit(0);
})();
