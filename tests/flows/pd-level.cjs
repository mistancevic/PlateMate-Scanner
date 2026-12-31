// Helper (B184, 0.4.15, board Stories333): what the drawn PD card looks like, read from its pixels, six dots to a pixel, not
// from the code that lays it out: the room between the number and Energy, Weight and Protein, and how far the top and the foot
// of the number's first digit stand from the top of Energy's digits and the foot of Protein's. say() checks it: nothing covers
// anything, at least 11.5 px between them, level within 1 px
const look = async (page, card) => {
  await card.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" })); await page.waitForTimeout(150); // as a person sees it, on the screen
  const c = await page.context().newCDPSession(page);
  // drawn as a phone draws it, three dots to a pixel (a screen with one dot moves a letter by up to half a pixel)
  const v = page.viewportSize(); await c.send("Emulation.setDeviceMetricsOverride", { width: v.width, height: v.height, deviceScaleFactor: 3, mobile: false }); await page.waitForTimeout(120);
  const g = await card.evaluate((el) => { const r = (x) => { const b = x.getBoundingClientRect(); return { x: b.left - o.left, y: b.top - o.top, w: b.width, h: b.height }; }, o = el.getBoundingClientRect();
    const num = el.querySelector(".pd-num > b"), v = el.querySelectorAll(".rd-rows b"), first = document.createRange(), all = document.createRange(); first.setStart(num.firstChild, 0); first.setEnd(num.firstChild, 1); all.selectNodeContents(num.firstChild);
    const s = getComputedStyle(el), p = el.closest(".plate-card");
    return { clip: { x: o.left + scrollX, y: o.top + scrollY, width: o.width, height: o.height }, first: r(first), num: r(all), rows: r(el.querySelector(".rd-rows")), e: r(v[0]), p: r(v[2]), head: r(el.querySelector(".readout-top").lastElementChild),
      size: parseFloat(getComputedStyle(num).fontSize), text: num.textContent, radius: s.borderRadius, pad: [s.paddingLeft, s.paddingRight].join(" "), edge: p ? [o.left - p.getBoundingClientRect().left, p.getBoundingClientRect().right - o.right] : null, many: !!el.querySelector(".rd-many"), wide: document.documentElement.scrollWidth - innerWidth }; });
  const shot = await c.send("Page.captureScreenshot", { format: "png", captureBeyondViewport: true, clip: { ...g.clip, scale: 2 } }); await c.send("Emulation.setDeviceMetricsOverride", { width: v.width, height: v.height, deviceScaleFactor: 1, mobile: false }); await c.detach();
  const ink = await page.evaluate(async ({ src, boxes, wide }) => { const i = new Image(); i.src = "data:image/png;base64," + src; await i.decode(); const cv = document.createElement("canvas"); cv.width = i.width; cv.height = i.height; const x = cv.getContext("2d"); x.drawImage(i, 0, 0); const z = i.width / wide; // dots to a pixel
    return boxes.map(([b, y0, y1]) => { const X = Math.max(0, Math.floor(b.x * z)), W = Math.ceil(b.w * z), Y = Math.floor(y0 * z), H = Math.floor((y1 - y0) * z), d = x.getImageData(X, Y, W, H).data; let top = -1, foot = -1; for (let r = 0; r < H; r++) for (let k = 0; k < W; k++) { const q = (r * W + k) * 4; if (Math.min(d[q], d[q + 1], d[q + 2]) > 180) { if (top < 0) top = r; foot = r + 1; break; } } return { top: y0 + top / z, foot: y0 + foot / z }; });
  }, { src: shot.data, wide: g.clip.width, boxes: [[g.first, 36, Math.max(112, Math.min(g.clip.height - 40, g.p.y + g.p.h + 12))], [g.e, g.e.y, g.e.y + g.e.h], [g.p, g.p.y, g.p.y + g.p.h]] });
  return { ...g, height: g.clip.height, gap: g.rows.x - (g.num.x + g.num.w), top: ink[0].top - ink[1].top, foot: ink[0].foot - ink[2].foot, left: g.num.x - g.head.x };
};
const say = (l) => `${l.text} at ${l.size} px, ${l.gap.toFixed(1)} px free, top ${l.top.toFixed(2)}, foot ${l.foot.toFixed(2)}`;
// DT356 (0.4.38): with 1 and All 6 beside a small number the rows keep 17 px, and the number stands in their middle
const level = (l) => l.gap >= 11.5 && l.wide <= 0 && ((Math.abs(l.top) <= 1 && Math.abs(l.foot) <= 1) || (l.many && l.top > 0 && l.foot < 0 && Math.abs(l.top + l.foot) <= 2));
module.exports = { look, say, level };
