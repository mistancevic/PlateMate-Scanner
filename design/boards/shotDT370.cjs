// DT370 (build chat, 11 December 2026; slice A of the Navigator's note claude/chef-mealan-navigator-to-build-slices-a-to-d.md,
// board P5 of the Navigator chat): Chef in the bottom menu. a-*: the app as it is, main 0.4.2. n-*: new, drawn into the real
// pages of 0.4.2 with the helpers of the Navigator's shotChef.cjs (branch nav-plate): the menu with Chef, the Chef's sheet.
// Orange: the place tapped. Blue: what the tap did, or what is new. Every picture is the phone's screen, 390 x 844.
// The phone of tests/flows/plate157.cjs. Pictures: /home/claude/boards/dt370.
const path = require("node:path"), fs = require("node:fs");
const ROOT = path.resolve(__dirname, "../.."); const start = require(path.join(ROOT, "tests/flows/plate157.cjs"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/dt370"; fs.mkdirSync(R, { recursive: true });
const OUT = "outline:3px solid #2a72d9;outline-offset:2px;border-radius:12px";
const TAP = "outline:3px solid #f0a81c;outline-offset:2px;border-radius:12px";
(async () => { const h = await start(process.env.PORT || "3871");
  const shot = async (p, name) => { await p.evaluate(() => { if (!document.getElementById("bfix")) { const st = document.createElement("style"); st.id = "bfix"; st.textContent = ".toast, .snack { display: none !important; }"; document.head.append(st); } }); await p.mouse.move(2, 400); await p.waitForTimeout(350); await p.screenshot({ path: `${R}/${name}.png` }); console.log(name); };
  const top = (p) => p.evaluate(() => scrollTo(0, 0));
  const mark = (p, sel, how = OUT) => p.evaluate(([sel, how]) => { const e = document.querySelector(sel); if (e) e.style.cssText += ";" + how; return !!e; }, [sel, how]);
  const fresh = (foods) => h.open({ foods });
  // the bottom menu: the middle is Chef, with the chef's hat; the round button is gone. o.on: Chef is the open one.
  const NAV = (p, o = {}) => p.evaluate(([o, OUT]) => { const fab = document.querySelector(".chat-fab"); const hat = (fab ? fab.querySelector("svg") : document.querySelector("header .brand svg")).cloneNode(true); if (fab) fab.style.display = "none"; const b = document.querySelector('.bottom-nav [data-nav="journey"]');
    hat.setAttribute("height", "24"); hat.setAttribute("width", "33"); hat.style.fill = "currentColor"; b.querySelector("svg").replaceWith(hat); b.querySelector("span:last-child").textContent = "Chef"; if (o.tap) b.style.cssText += ";outline:3px solid #f0a81c;outline-offset:2px;border-radius:12px"; else if (o.mark !== false) b.style.cssText += ";" + OUT;
    if (o.dot) { const ic = b.querySelector("svg"); const w = document.createElement("span"); w.style.cssText = "position:relative;display:inline-block;line-height:0"; ic.replaceWith(w); w.append(ic); const d = document.createElement("span"); d.style.cssText = "position:absolute;top:-2px;right:-3px;width:9px;height:9px;border-radius:50%;background:#e8590c;border:1.5px solid #fff"; w.append(d); }
    if (o.on) { document.querySelectorAll(".bottom-nav button").forEach((x) => { x.classList.remove("active"); x.removeAttribute("aria-current"); }); b.classList.add("active"); } }, [o, OUT]);
  // the Chef's sheet: o.goon a plate left open
  const SHEET = (p, o = {}) => p.evaluate(([o, OUT]) => { const nav = document.querySelector(".bottom-nav"); const nh = nav.getBoundingClientRect().height; const hat = document.querySelector(".chat-fab svg").outerHTML.replace(/fill: var\(--surface\)/, "fill:#123a7a").replace(/height="30"/, 'height="26"').replace(/width="[\d.]+"/, 'width="36"');
    const dim = document.createElement("div"); dim.style.cssText = "position:fixed;inset:0;background:rgba(18,58,122,.3);z-index:58"; document.body.append(dim); nav.style.zIndex = "61"; nav.style.position = "fixed";
    const tile = (t, s, wide) => `<button type="button" style="${wide ? "grid-column:1 / -1;" : ""}display:block;width:100%;min-height:${wide ? 58 : 70}px;padding:9px 12px;border:1.5px solid #d1dcf0;border-radius:14px;background:#fff;font:inherit;text-align:left;color:inherit"><b style="font-size:15.5px;color:#123a7a">${t}</b><br><small class="muted" style="font-size:12.5px">${s}</small></button>`;
    const sh = document.createElement("div"); sh.style.cssText = `position:fixed;left:0;right:0;bottom:${nh}px;z-index:59;background:#f4f7fd;border-radius:20px 20px 0 0;box-shadow:0 -4px 18px rgba(18,58,122,.22);padding:14px 14px 14px;box-sizing:border-box;${o.mark === false ? "" : OUT}`;
    sh.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px"><span style="display:flex;align-items:center;gap:8px">${hat}<b style="font-size:19px;color:#123a7a">Chef Mealan</b></span><span style="font-size:20px;font-weight:800;color:#5b6b8a">✕</span></div><div style="font-size:15px;margin:0 0 10px">What do you want to do?</div>`
      + (o.once ? `<div style="font-size:14px;font-weight:700;color:#123a7a;margin:0 0 10px;padding:6px 10px;border-radius:10px;background:#e8f0fd;outline:3px solid #2a72d9;outline-offset:1px">The Plate is here now, under A meal.</div>` : "")
      + (o.goon ? `<button type="button" style="display:flex;justify-content:space-between;align-items:center;width:100%;min-height:54px;margin:0 0 10px;padding:8px 12px;border:${o.tap === "goon" ? "3px solid #f0a81c" : "1.5px solid #2a72d9"};border-radius:14px;background:#e8f0fd;font:inherit;text-align:left;color:inherit"><span><small style="font-weight:800;letter-spacing:.04em;color:#123a7a;font-size:11px">GO ON</small><br><b>${o.goon}</b> <small class="muted">· a draft on the Plate</small></span><span style="font-size:20px;font-weight:900;color:#2a72d9">›</span></button>` : "")
      + `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">` + (o.draft ? tile(`A meal</b> <span class="plate-status draft" style="margin-left:6px;vertical-align:1px">Draft</span><b>`, o.draft) : tile("A meal", "Build it on the Plate")).replace('border:1.5px solid #d1dcf0', o.tap === "meal" ? 'border:3px solid #f0a81c' : o.draft ? 'border:1.5px solid #2a72d9' : 'border:1.5px solid #d1dcf0') + tile("Camera", "A meal, or a pack to scan") + tile("A recipe", "New, from a photo, from a link") + tile("Plan", "A meal, a day, a trip") + tile("What should I eat now?", "Chef Mealan suggests a meal", true) + `</div>`
      + `<div style="display:flex;align-items:center;gap:8px;margin:12px 0 8px;padding:0 12px;min-height:46px;border:1.5px solid #d1dcf0;border-radius:999px;background:#fff"><span class="muted" style="flex:1;font-size:14.5px">Ask Chef Mealan…</span><span style="font-size:18px;font-weight:900;color:#2a72d9">➤</span></div><button type="button" class="link" style="font-weight:800;padding:2px 0">Show me how ›</button>`; document.body.append(sh); }, [o, OUT]);
  try { let p;
    // ---- DT370.1 as it is: Today, the Plate in the middle, Chef Mealan the round button
    p = await fresh([]); await h.tab(p, "Today"); await top(p); await mark(p, '.bottom-nav [data-nav="journey"]', TAP); await shot(p, "a-1a");
    await h.tab(p, "Plate"); await top(p); await mark(p, ".chat-fab", TAP); await shot(p, "a-1b");
    await p.locator(".chat-fab").click(); await p.waitForTimeout(900); await shot(p, "a-1c"); await p.context().close();
    // ---- DT370.4b redrawn (11 December, 10:26): no line Go on; the tile A meal carries the tag Draft and the plate's name
    if (process.env.ONLY === "4b") { p = await fresh(["Skyr", "Oats"]); await h.tab(p, "Today"); await top(p); await NAV(p, { mark: false, dot: true }); await SHEET(p, { draft: "Skyr &amp; Oats", tap: "meal" }); await shot(p, "n-4b"); await p.context().close(); }
    // ---- DT370.7 new (11 December, 09:31): the first time the sheet opens, one line says where the Plate went; never again
    if (process.env.ONLY === "7") { p = await fresh([]); await h.tab(p, "Today"); await top(p); await NAV(p, { mark: false }); await SHEET(p, { once: true, mark: false }); await shot(p, "n-7a");
      await p.setViewportSize({ width: 360, height: 740 }); await p.waitForTimeout(300); await shot(p, "fit-7-360"); await p.context().close();
      p = await fresh(["Skyr", "Oats"]); await h.tab(p, "Today"); await p.setViewportSize({ width: 360, height: 740 }); await top(p); await NAV(p, { mark: false, dot: true }); await SHEET(p, { once: true, draft: "Skyr &amp; Oats", mark: false }); await shot(p, "fit-7-360-draft"); await p.context().close(); h.kill(); process.exit(0); }
    // ---- DT370.2 new: Chef in the menu, the sheet, A meal opens the Plate
    p = await fresh([]); await h.tab(p, "Today"); await top(p); await NAV(p, { tap: true }); await shot(p, "n-2a");
    await p.evaluate(() => { document.querySelectorAll('.bottom-nav [data-nav="journey"]').forEach((b) => { b.style.outline = "none"; }); });
    await SHEET(p, { tap: "meal" }); await shot(p, "n-2b"); await p.context().close();
    p = await fresh([]); await top(p); await NAV(p, { on: true, mark: false }); await shot(p, "n-2c"); await p.context().close();
    // ---- DT370.3 as it is: a draft, Open on Today
    p = await fresh(["Skyr", "Oats"]); await h.tab(p, "Today"); await top(p); await mark(p, ".open-line.open-draft", TAP); await shot(p, "a-3a");
    await p.locator(".open-line.open-draft").getByText(/Finish it/).first().click(); await p.waitForTimeout(900); await top(p); await shot(p, "a-3b"); await p.context().close();
    // ---- DT370.4 new: a draft, the dot, Go on
    p = await fresh(["Skyr", "Oats"]); await h.tab(p, "Today"); await top(p); await NAV(p, { tap: true, dot: true }); await shot(p, "n-4a");
    await p.evaluate(() => { document.querySelectorAll('.bottom-nav [data-nav="journey"]').forEach((b) => { b.style.outline = "none"; }); });
    await SHEET(p, { draft: "Skyr &amp; Oats", tap: "meal" }); await shot(p, "n-4b"); await p.context().close();
    p = await fresh(["Skyr", "Oats"]); await top(p); await NAV(p, { on: true, mark: false, dot: true }); await shot(p, "n-4c"); await p.context().close();
    // ---- DT370.5 new: the other starts open what opens them today
    p = await fresh([]); await top(p); await NAV(p, { on: true, mark: false }); await h.toCam(p); await shot(p, "n-5cam"); await p.context().close();
    p = await fresh([]); await h.tab(p, "Recipes"); await top(p); await NAV(p, { mark: false }); await p.locator(".rb-add").click(); await p.waitForTimeout(500); await mark(p, ".recipe-add-menu"); await shot(p, "n-5recipe"); await p.context().close();
    p = await fresh([]); await h.tab(p, "Plan"); await top(p); await NAV(p, { mark: false }); await shot(p, "n-5plan"); await p.context().close();
    p = await fresh([]); await top(p); await NAV(p, { on: true, mark: false }); await p.evaluate(() => { document.querySelector(".chat-fab").style.display = ""; }); await p.locator(".chat-fab").click(); await p.waitForTimeout(900); await NAV(p, { on: true, mark: false }); await shot(p, "n-5now"); await p.context().close();
    p = await fresh([]); await h.tab(p, "Today"); await top(p); await p.locator(".chat-fab").click(); await p.waitForTimeout(900); await NAV(p, { mark: false }); await shot(p, "n-5ask"); await p.context().close();
  } catch (e) { console.log("ERR", e.message.slice(0, 600)); }
  h.kill(); process.exit(0);
})();
