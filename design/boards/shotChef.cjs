// Chef, the hub (Navigator chat, 7 December 2026; Coach Milan 14:08: the Plate was the perfect solution for the meal, the
// hub is something else and opens different tools and flows, a different job in the middle of the bottom menu; 14:16:
// the name Chef; 14:19: Chef on the button, Chef Mealan on the screen; Draw). Drawn into the real pages of 0.4.2; every
// picture is the phone's screen, 390 x 844. c-*: the menu and the Chef's sheet. k-*: the Plate as the meal builder the
// Chef opens: Meal and day on top, Save in the top bar, no tiles, nothing pinned at the bottom.
// The phone of tests/flows/plate157.cjs. Pictures: /home/claude/boards/chef.
const path = require("node:path"), fs = require("node:fs");
const ROOT = path.resolve(__dirname, "../.."); const start = require(path.join(ROOT, "tests/flows/plate157.cjs"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/chef"; fs.mkdirSync(R, { recursive: true });
const OUT = "outline:3px solid #2a72d9;outline-offset:2px;border-radius:12px";
(async () => { const h = await start(process.env.PORT || "3812");
  const shot = async (p, name) => { await p.evaluate(() => { if (!document.getElementById("bfix")) { const st = document.createElement("style"); st.id = "bfix"; st.textContent = ".toast, .snack { display: none !important; }"; document.head.append(st); } scrollTo(0, 0); }); await p.mouse.move(2, 400); await p.waitForTimeout(350); await p.screenshot({ path: `${R}/${name}.png` }); console.log(name); };
  const add = async (p, n) => { await p.locator(".row-food").filter({ hasText: n }).first().getByRole("button", { name: /Add/ }).click(); await p.waitForTimeout(800); };
  const pen = async (p) => { await p.evaluate(() => scrollTo(0, 0)); await p.locator(".plan-line-pen").click(); await p.waitForTimeout(500); };
  const meal = async (p, m) => { await pen(p); await h.row(p, m, ".meal-line-open").click(); await p.waitForTimeout(600); await p.locator(".plan-line-close").click(); await p.waitForTimeout(300); };
  const fresh = async (fn) => { const p = await h.open({ foods: [] }); await fn(p); return p; };
  // the bottom menu: the middle is Chef, with the chef's hat; the round button is gone. o.on: Chef is the open one.
  const NAV = (p, o = {}) => p.evaluate(([o, OUT]) => { const fab = document.querySelector(".chat-fab"); const hat = fab.querySelector("svg").cloneNode(true); fab.style.display = "none"; const b = document.querySelector('.bottom-nav [data-nav="journey"]');
    hat.setAttribute("height", "24"); hat.setAttribute("width", "33"); hat.style.fill = "currentColor"; b.querySelector("svg").replaceWith(hat); b.querySelector("span:last-child").textContent = "Chef"; b.style.cssText += ";" + OUT;
    if (o.on) { document.querySelectorAll(".bottom-nav button").forEach((x) => { x.classList.remove("active"); x.removeAttribute("aria-current"); }); b.classList.add("active"); } }, [o, OUT]);
  // the Chef's sheet: o.goon a plate left open
  const SHEET = (p, o = {}) => p.evaluate(([o, OUT]) => { const nav = document.querySelector(".bottom-nav"); const nh = nav.getBoundingClientRect().height; const hat = document.querySelector(".chat-fab svg").outerHTML.replace(/fill: var\(--surface\)/, "fill:#123a7a").replace(/height="30"/, 'height="26"').replace(/width="[\d.]+"/, 'width="36"');
    const dim = document.createElement("div"); dim.style.cssText = "position:fixed;inset:0;background:rgba(18,58,122,.3);z-index:58"; document.body.append(dim); nav.style.zIndex = "61"; nav.style.position = "fixed";
    const tile = (t, s, wide) => `<button type="button" style="${wide ? "grid-column:1 / -1;" : ""}display:block;width:100%;min-height:${wide ? 58 : 70}px;padding:9px 12px;border:1.5px solid #d1dcf0;border-radius:14px;background:#fff;font:inherit;text-align:left;color:inherit"><b style="font-size:15.5px;color:#123a7a">${t}</b><br><small class="muted" style="font-size:12.5px">${s}</small></button>`;
    const sh = document.createElement("div"); sh.style.cssText = `position:fixed;left:0;right:0;bottom:${nh}px;z-index:59;background:#f4f7fd;border-radius:20px 20px 0 0;box-shadow:0 -4px 18px rgba(18,58,122,.22);padding:14px 14px 14px;box-sizing:border-box;${OUT}`;
    sh.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:2px"><span style="display:flex;align-items:center;gap:8px">${hat}<b style="font-size:19px;color:#123a7a">Chef Mealan</b></span><span style="font-size:20px;font-weight:800;color:#5b6b8a">✕</span></div><div style="font-size:15px;margin:0 0 10px">What do you want to do?</div>`
      + (o.goon ? `<button type="button" style="display:flex;justify-content:space-between;align-items:center;width:100%;min-height:54px;margin:0 0 10px;padding:8px 12px;border:1.5px solid #2a72d9;border-radius:14px;background:#e8f0fd;font:inherit;text-align:left;color:inherit"><span><small style="font-weight:800;letter-spacing:.04em;color:#123a7a;font-size:11px">GO ON</small><br><b>${o.goon}</b> <small class="muted">· a draft on the Plate</small></span><span style="font-size:20px;font-weight:900;color:#2a72d9">›</span></button>` : "")
      + `<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">` + tile("A meal", "Build it on the Plate") + tile("Camera", "A meal, or a pack to scan") + tile("A recipe", "New, from a photo, from a link") + tile("Plan", "A meal, a day, a trip") + tile("What should I eat now?", "Chef Mealan suggests a meal", true) + `</div>`
      + `<div style="display:flex;align-items:center;gap:8px;margin:12px 0 8px;padding:0 12px;min-height:46px;border:1.5px solid #d1dcf0;border-radius:999px;background:#fff"><span class="muted" style="flex:1;font-size:14.5px">Ask Chef Mealan…</span><span style="font-size:18px;font-weight:900;color:#2a72d9">➤</span></div><button type="button" class="link" style="font-weight:800;padding:2px 0">Show me how ›</button>`; document.body.append(sh); }, [o, OUT]);
  // the Plate as the meal builder: o.fit (a meal ahead), o.sheet (the days and the meals as a sheet)
  const PLATE = (p, o = {}) => p.evaluate(([o, OUT]) => { const $ = (s, r = document) => r.querySelector(s); const hide = (s, r = document) => r.querySelectorAll(s).forEach((e) => { e.style.display = "none"; }); const card = $(".plate-card"); const empty = !!$(".pd-empty", card);
    hide(".plate-own-photo"); hide(".step-head small, .step-head p"); if (empty) hide(".step-head");
    hide(".plate-acts", card); hide(".swipe-line", card); hide(".ms-ask", card); hide(".plate-end", card); card.querySelectorAll(":scope > p.small").forEach((e) => { e.style.display = "none"; }); if (!o.fit) { hide(".fit-top", card); hide(".gate-card", card); }
    hide(".ways-tiles", card); card.querySelectorAll("b.ways-head:not(.ways-head-second)").forEach((e) => { e.style.display = "none"; }); const h2 = $(".ways-head-second", card); if (h2) { h2.textContent = "Pick foods"; h2.style.cssText += ";border-top:0;margin-top:0;padding-top:4px"; }
    const pd = $(".pd-card", card); if (pd) pd.style.cssText += ";" + OUT; const fit = $(".fit-top", card); if (fit && o.fit) fit.style.cssText += ";" + OUT;
    const bar = $("header.topbar"); const sv = document.createElement("button"); sv.type = "button"; sv.className = "pill pill-primary"; sv.textContent = "Save"; sv.style.cssText = `position:static;margin-left:auto;margin-right:6px;min-height:36px;min-width:72px;padding:4px 16px;box-shadow:none;${empty ? "opacity:.4;" : ""}${OUT}`; const mn = $(".menu-button", bar); mn.style.marginLeft = "0"; mn.before(sv);
    if (o.sheet) { const nav = $(".bottom-nav"); const nh = nav.getBoundingClientRect().height; const rows = $(".meal-line-open"); hide(".meal-line-ask", rows); const dim = document.createElement("div"); dim.style.cssText = "position:fixed;inset:0;background:rgba(18,58,122,.28);z-index:58"; document.body.append(dim);
      const sh = document.createElement("div"); sh.style.cssText = `position:fixed;left:0;right:0;bottom:${nh}px;z-index:59;background:#fff;border-radius:18px 18px 0 0;box-shadow:0 -4px 18px rgba(18,58,122,.2);padding:14px 14px 12px;box-sizing:border-box;${OUT}`;
      sh.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:17px">Meal and day</b><span style="font-size:20px;font-weight:800;color:#5b6b8a">✕</span></div>`; rows.style.margin = "0"; sh.append(rows); document.body.append(sh); } }, [o, OUT]);
  try { let p;
    p = await fresh(async (p) => { await h.tab(p, "Today"); }); await shot(p, "c-1"); await NAV(p); await shot(p, "c-2"); await SHEET(p); await shot(p, "c-3"); await p.context().close();
    p = await fresh(async () => {}); await NAV(p, { on: true }); await PLATE(p); await shot(p, "k-a"); await p.context().close();
    p = await fresh(async (p) => { await add(p, "Skyr"); await add(p, "Oats"); }); await NAV(p, { on: true }); await PLATE(p); await shot(p, "k-b"); await p.context().close();
    p = await fresh(async (p) => { await add(p, "Skyr"); await add(p, "Oats"); await pen(p); }); await NAV(p, { on: true }); await PLATE(p, { sheet: true }); await shot(p, "k-c"); await p.context().close();
    p = await fresh(async (p) => { await add(p, "Skyr"); await add(p, "Oats"); await meal(p, "Lunch"); }); await NAV(p, { on: true }); await PLATE(p); await shot(p, "k-d"); await p.context().close();
    p = await fresh(async (p) => { await add(p, "Skyr"); await add(p, "Oats"); await h.tab(p, "Today"); }); await NAV(p); await SHEET(p, { goon: "Skyr &amp; Oats" }); await shot(p, "c-4"); await p.context().close();
  } catch (e) { console.log("ERR", e.message.slice(0, 600)); }
  process.exit(0);
})();
