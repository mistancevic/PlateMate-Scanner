// Look at a board before it goes to the canvas: node design/boards/render.cjs <board.dc.html> <width> [<assetsID.json> <folder with the pictures>]
// Writes /tmp/board.png and prints the real height and the boxes whose words do not fit. A board's height is this number plus 10.
const { chromium } = require("playwright"), fs = require("fs");
(async () => {
  const [, , file, width, assets, dir] = process.argv; let s = fs.readFileSync(file, "utf8");
  if (assets) { const A = JSON.parse(fs.readFileSync(assets, "utf8")); for (const k in A) s = s.split(A[k]).join(`file://${dir}/${k}.png`); }
  s = s.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<\/?helmet>/g, "").replace(/<link[^>]*>/g, "");
  fs.writeFileSync("/tmp/board.html", s);
  const b = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome" }), p = await b.newPage({ viewport: { width: +width, height: 1000 } });
  await p.goto("file:///tmp/board.html"); await p.waitForTimeout(1200);
  console.log(await p.evaluate(() => JSON.stringify({ height: [document.querySelector("x-dc > div").offsetHeight, document.querySelector("x-dc > div").scrollHeight], tooLong: [...document.querySelectorAll("x-dc *")].filter((e) => (e.scrollWidth > e.clientWidth + 2 || e.scrollHeight > e.clientHeight + 3) && e.clientWidth > 20 && e.clientHeight > 20).map((e) => e.innerText.slice(0, 40)).slice(0, 10) })));
  await p.screenshot({ path: "/tmp/board.png", fullPage: true }); await b.close();
})();
