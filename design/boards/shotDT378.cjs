// DT378 (build chat, 14 December 2026): Chef Mealan installs as an app. As it is: Coach Milan's own phone, 14 December 23:21
// (his three screenshots, scaled to 390 px): the icon on his home screen is a plain shortcut, the app opens in Chrome's frame
// (Chef Mealan, chefmealan.com, ⋮) and is full screen only after a scroll. New, from the real app (main 0.4.12): full screen
// from the start, and the icon's long press with Plate, Barcode and Chef. The long-press menu is Android's own; no local run
// can show it, so it is drawn onto his home screen with the app's own icons, and the board says so.
// Run: node --import tsx design/boards/shotDT378.cjs (needs dist/server.cjs, npm run build).
const { chromium } = require("playwright");
const { spawn } = require("node:child_process"); const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../.."); const R = process.env.BOARDS_SHOTS || "/home/claude/boards/dt378"; fs.mkdirSync(R, { recursive: true });
const OUT = "outline:3px solid #2a72d9;outline-offset:2px;border-radius:12px", TAP = "outline:3px solid #f0a81c;outline-offset:2px;border-radius:12px";
const NOTE = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px;background:#fff8d6;padding:8px 10px;font-size:14px;line-height:1.45;color:#172742;font-family:Nunito,system-ui,sans-serif;font-weight:400;text-align:left";
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8")); seed.items = []; seed.feedback = [];
const T = "2026-12-14T23:21:00+01:00";
const SEED = (s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
  localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "profile" }));
  localStorage.setItem("chefmealan-region", "munich"); localStorage.setItem("seeded", "1"); };
(async () => {
  const PORT = "3728", U = `http://127.0.0.1:${PORT}`;
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 2500));
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const sizes = {};
  const open = async (at = "/today") => { const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: "Europe/Berlin", locale: "en-GB" }); const p = await ctx.newPage();
    await p.clock.setFixedTime(new Date(T)); await p.addInitScript(SEED, structuredClone(seed));
    await p.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await require(path.join(ROOT, "tests/flows/adult.cjs"))(p);
    await p.goto(U + at); await p.waitForTimeout(1600); await p.addStyleTag({ content: "*{user-select:none!important} .toast{display:none!important}" }); return p; };
  const shot = async (p, name) => { await p.screenshot({ path: `${R}/${name}.png` }); sizes[name] = [390, 844]; console.log(name); };
  const note = (p, sel, html, where = "afterend") => p.locator(sel).first().evaluate((e, [html, css, where]) => { const d = document.createElement("div"); d.style.cssText = css + ";margin:10px 0"; d.innerHTML = html; e.insertAdjacentElement(where, d); }, [html, NOTE, where]);
  const NAV = (p, id) => p.locator(`nav.bottom-nav [data-nav="${id}"]`);
  try {
    // the app's own icons for the long-press menu
    let p = await open();
    const svg = async (sel) => p.locator(sel).first().evaluate((e) => e.outerHTML);
    const ICON = { plate: await svg('nav.bottom-nav [data-nav="plate"] svg'), chef: await svg('nav.bottom-nav [data-nav="chef"] svg') };
    { const bx = await NAV(p, "plate").boundingBox(); await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up(); await p.waitForTimeout(400); }
    ICON.barcode = await svg('.hold-menu [data-tile="barcode"] svg');
    await p.context().close();

    // 2b: the app opened from the icon, full screen from the start: Today at its top, no Chrome frame
    p = await open();
    await p.evaluate(([OUT]) => { const h = document.querySelector("header"); h.style.cssText += ";" + OUT; }, [OUT]);
    await note(p, "header", "<b>New:</b> opened from the icon, the app is full screen from the start: no Chrome bar with the name and the address, no scroll needed.");
    await shot(p, "n-2b"); await p.context().close();
    // 3b: Plate from the icon: the Plate
    p = await open("/plate"); await shot(p, "n-3b"); await p.context().close();
    // 4b: Barcode from the icon: the camera in Barcode mode, as the hold on Plate opens it
    p = await open();
    { const bx = await NAV(p, "plate").boundingBox(); await p.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await p.mouse.down(); await p.waitForTimeout(650); await p.mouse.up(); await p.waitForTimeout(400); }
    await p.locator('.hold-menu [data-tile="barcode"]').click(); await p.waitForTimeout(1500);
    await shot(p, "n-4b"); await p.context().close();
    // 5b: Chef from the icon: the conversation over Today
    p = await open(); await NAV(p, "chef").click(); await p.waitForTimeout(900);
    await shot(p, "n-5b"); await p.context().close();

    // the long-press menu, drawn onto his home screen at the Chef Mealan icon (scaled: the icon's centre at 267, 385)
    const home = "data:image/png;base64," + fs.readFileSync(`${R}/a-1a.png`).toString("base64");
    for (const [name, tap, first] of [["n-2a", null, true], ["n-3a", "plate"], ["n-4a", "barcode"], ["n-5a", "chef"]]) {
      const q = await b.newPage({ viewport: { width: 390, height: 845 } });
      const row = (id, label, icon) => `<div data-row="${id}" style="display:flex;align-items:center;gap:14px;height:48px;padding:0 16px;${id === tap ? TAP + ";background:#fff" : ""}"><span style="width:26px;height:26px;display:grid;place-items:center;color:#1f5fc4">${icon}</span><span style="font:600 16px/1 Roboto,system-ui,sans-serif;color:#1d1d1f">${label}</span></div>`;
      const menu = first ? "" : `<div id="menu" style="position:absolute;left:150px;top:432px;width:225px;background:#f6f7fb;border-radius:22px;box-shadow:0 8px 28px rgba(0,0,0,.45);padding:8px 0;${OUT}">
        ${row("plate", "Plate", ICON.plate)}${row("barcode", "Barcode", ICON.barcode)}${row("chef", "Chef", ICON.chef)}</div>
        <div style="position:absolute;left:14px;top:650px;width:362px;box-sizing:border-box;${NOTE}"><b>New, drawn:</b> a long press on the Chef Mealan icon. Android shows this menu itself, from the app's manifest; no local run can show it, so it is drawn here with the app's own icons. The words follow the phone's language.</div>`;
      const ring = first ? `<div style="position:absolute;left:233px;top:350px;width:68px;height:68px;border-radius:20px;${TAP}"></div>
        <div style="position:absolute;left:14px;top:650px;width:362px;box-sizing:border-box;${NOTE}"><b>New:</b> the same icon, installed from Chrome's menu as an app (Install app) in place of the shortcut. It opens the app full screen.</div>` : `<div style="position:absolute;left:233px;top:350px;width:68px;height:68px;border-radius:20px;outline:3px solid #8a97b0;outline-offset:2px"></div>`;
      await q.setContent(`<html><body style="margin:0"><div style="position:relative;width:390px;height:845px;background:url(${home}) 0 0/390px 845px">${ring}${menu}</div></body></html>`);
      await q.waitForTimeout(300); await q.screenshot({ path: `${R}/${name}.png` }); sizes[name] = [390, 845]; console.log(name); await q.close();
    }
  } catch (e) { console.log("ERR", e.message.slice(0, 500)); }
  for (const n of ["a-1a", "a-1b", "a-1c"]) sizes[n] = [390, 845];
  fs.writeFileSync(`${R}/sizes.json`, JSON.stringify(sizes));
  await b.close(); server.kill(); process.exit(0);
})();
