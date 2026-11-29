// Measures the card and the agreement block of each board of gen202.py, so the generator can place the rows.
const { chromium } = require(require("node:path").resolve(__dirname, "../../node_modules/playwright")); const fs = require("node:fs");
(async () => { const out = JSON.parse(fs.readFileSync(process.env.BOARDS_OUT || "/home/claude/boards/out202.json", "utf8")); const b = await chromium.launch(); const res = {};
  for (const [id, o] of Object.entries(out)) { const p = await b.newPage({ viewport: { width: o.w, height: 1000 } });
    await p.setContent(`<html><head><style>body{margin:0;font-family:'Nunito',ui-sans-serif,system-ui,sans-serif;font-size:15px;color:#172742}</style></head><body>${o.inner}</body></html>`, { waitUntil: "load" }).catch(() => {});
    await p.waitForTimeout(800);
    res[id] = await p.evaluate(() => { const ac = document.querySelector("[data-ac]"); return { card: Math.ceil(document.querySelector("[data-card]").offsetHeight), ac: ac ? Math.ceil(ac.offsetHeight) : 0 }; });
    if (process.env.SHOT) await p.screenshot({ path: `${process.env.SHOT}/${id}.png`, fullPage: true });
    await p.close(); }
  fs.writeFileSync(__dirname + "/heights202.json", JSON.stringify(res)); console.log(JSON.stringify(res)); await b.close(); })();
