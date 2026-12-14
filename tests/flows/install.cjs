// Story DT378 (0.4.13, board Stories331; Coach Milan, Go 14 December 2026, 23:48): Chef Mealan installs as an app. A web app
// manifest: Chrome offers Install app; installed, the app opens full screen from the start (display standalone); a long press on
// its icon offers Plate (/plate), Barcode (/today?camera=barcode) and Chef (/today?chef), in English, Srpski and German.
// What no run can show: the install itself and Android's long-press menu (Coach Milan on his phone, on Preview). This run
// checks what Chrome reads (Chrome's own installability check, through DevTools) and where each shortcut lands.
const start = require("./plate157.cjs");
(async () => {
  const h = await start(3656); const { ok } = h;
  try {
    let p = await h.open({ foods: [] });
    // AC1: the manifest, as Chrome reads it
    const res = await p.request.get(h.U + "/manifest.webmanifest");
    const m = await res.json().catch(() => null);
    ok(res.status() === 200 && /manifest\+json|application\/json/.test(res.headers()["content-type"] || "") && m, "AC1: /manifest.webmanifest is served as a manifest: " + res.headers()["content-type"]);
    ok(await p.locator('link[rel="manifest"][href="/manifest.webmanifest"]').count() === 1, "AC1: the page names its manifest");
    ok(m.name === "Chef Mealan" && m.short_name === "Chef Mealan" && m.display === "standalone" && m.start_url === "/today" && m.scope === "/" && m.id === "/", "AC1, AC2: Chef Mealan, standalone, from /today");
    for (const i of m.icons.concat(...m.shortcuts.map((s) => s.icons))) {
      const r = await p.request.get(h.U + i.src); const [w] = i.sizes.split("x").map(Number);
      const size = await p.evaluate(async (src) => { const im = new Image(); im.src = src; await im.decode(); return [im.naturalWidth, im.naturalHeight]; }, i.src);
      ok(r.status() === 200 && size[0] === w && size[1] === w, `AC1: icon ${i.src} is there, ${size.join("x")}${i.purpose ? ", " + i.purpose : ""}`);
    }
    const cdp = await p.context().newCDPSession(p);
    // a walkthrough runs in a private window, which Chrome never installs from: that one reason is the window's, not the app's
    const errs = ((await cdp.send("Page.getInstallabilityErrors")).installabilityErrors || []).filter((e) => e.errorId !== "in-incognito");
    ok(errs.length === 0, "AC1: Chrome's own check finds nothing that stops Install app: " + (errs.map((e) => e.errorId).join(", ") || "none"));
    const app = await cdp.send("Page.getAppManifest");
    ok(!app.errors || app.errors.length === 0, "AC1: Chrome parses the manifest with no error: " + (app.errors || []).map((e) => e.message).join(" | "));
    // AC7: the shortcuts' words in three languages
    const sc = m.shortcuts.map((s) => [s.name, s.name_localized.sr, s.name_localized["sr-Latn"], s.name_localized.de, s.url].join("/"));
    ok(sc.join(" | ") === "Plate/Tanjir/Tanjir/Teller//plate | Barcode/Bar kod/Bar kod/Barcode//today?camera=barcode | Chef/Chef/Chef/Chef//today?chef", "AC7: the shortcuts: " + sc.join(" | "));
    // AC3: Plate, with the plate I left
    await h.tab(p, "Plate");
    for (const n of ["Skyr", "Oats"]) await h.addFood(p, n);
    await h.closeMore(p);
    await p.goto(h.U + "/plate"); await p.waitForTimeout(1500);
    ok(/\/plate$/.test(p.url()) && (await h.st(p)).items.length === 2 && (await p.locator("nav.bottom-nav button.active").innerText()).trim() === "Plate", "AC3: /plate opens the Plate with Skyr and Oats on it");
    // AC4: Barcode
    await p.goto(h.U + "/today?camera=barcode"); await p.waitForTimeout(1800);
    ok(await p.locator(".camera-modal").count() === 1 && (await p.locator(".cam-modes button[aria-pressed=true]").innerText()).trim() === "Barcode", "AC4: /today?camera=barcode opens the camera in Barcode mode");
    ok(!/camera=/.test(p.url()), "AC4: the address is cleaned: " + p.url());
    await p.locator(".cam-round").first().click(); await p.waitForTimeout(600);
    ok(await p.locator(".camera-modal").count() === 0 && /\/today$/.test(p.url()) && (await p.locator("nav.bottom-nav button.active").innerText()).trim() === "Today", "AC4: closing it without a scan leaves me on Today");
    await p.reload(); await p.waitForTimeout(1500);
    ok(await p.locator(".camera-modal").count() === 0, "AC4: a reload does not open the camera again");
    // AC5: Chef
    await p.goto(h.U + "/today?chef"); await p.waitForTimeout(1800);
    ok(await p.locator(".talk-overlay").count() === 1 && /\/today$/.test(p.url()), "AC5: /today?chef opens the conversation over Today; the address is cleaned: " + p.url());
    await p.locator(".talk-overlay").getByRole("button", { name: "Close" }).first().click(); await p.waitForTimeout(500);
    ok(await p.locator(".talk-overlay").count() === 0 && /\/today$/.test(p.url()), "AC5: Close leaves me on Today");
    // AC6: the same stored meals and plate after all of it
    ok((await h.st(p)).items.length === 2, "AC6: the plate is as I left it");
    await p.context().close();
    // AC8: the home page in a browser, with no account, as before
    const q = await h.b.newPage(); await q.goto(h.U + "/"); await q.waitForTimeout(1500);
    ok(await q.locator('link[rel="manifest"]').count() === 1 && (await q.locator("body").innerText()).length > 100 && await q.locator(".camera-modal, .talk-overlay").count() === 0, "AC8: the home page opens as before");
    await q.close();
  } catch (e) { ok(false, "the walkthrough ran to its end: " + e.message.split("\n")[0]); }
  await h.end();
})();
