// The Plate saves by itself (Navigator chat, 7 December 2026; Coach Milan 14:20: Save as a button in the menu line is bad
// UX, rather Draft switching to Saved and back; 14:31: a meal that has passed counts as eaten at once: Agree. Draw new
// approach). Drawn into the real pages of 0.4.2; every picture is the phone's screen, 390 x 844. No Save button: the tag
// in the top bar switches by itself, and one line under Meal and day says where the plate is.
// The phone of tests/flows/plate157.cjs. Pictures: /home/claude/boards/auto.
const path = require("node:path"), fs = require("node:fs");
const ROOT = path.resolve(__dirname, "../.."); const start = require(path.join(ROOT, "tests/flows/plate157.cjs")); const CE = require(path.join(ROOT, "tests/flows/cook-eat.cjs"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/auto"; fs.mkdirSync(R, { recursive: true });
const OUT = "outline:3px solid #2a72d9;outline-offset:2px;border-radius:12px";
(async () => { const h = await start(process.env.PORT || "3812");
  const shot = async (p, name) => { if (process.env.ONLY && !process.env.ONLY.split(",").includes(name)) return; await p.evaluate(() => { if (!document.getElementById("bfix")) { const st = document.createElement("style"); st.id = "bfix"; st.textContent = ".toast, .snack { display: none !important; }"; document.head.append(st); } scrollTo(0, 0); }); await p.mouse.move(2, 400); await p.waitForTimeout(350); await p.screenshot({ path: `${R}/${name}.png` }); console.log(name); };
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
    
    const tag = $(".plate-status"); if (o.tag) { tag.textContent = o.tag; tag.className = "plate-status " + (o.tag === "Saved" ? "saved" : "draft"); } tag.style.cssText += ";" + OUT;
    const txt = $(".meal-line-text"); if (txt && !$(".meal-line-none")) [...txt.children].forEach((e) => { if (!/meal-line-(title|meal|day)/.test(e.className)) e.style.display = "none"; }); if (o.place && txt) { const pl = document.createElement("small"); pl.style.cssText = "display:block;flex-basis:100%;margin-top:4px;font-weight:700;font-size:13.5px;border-radius:8px;padding:2px 4px;margin-left:-4px;width:fit-content;" + OUT.replace("12px", "8px"); pl.innerHTML = o.place; txt.append(pl); }
    const none = $(".meal-line-none"); if (none) none.style.cssText += ";width:fit-content;padding:2px 4px;margin-left:-4px;" + OUT.replace("12px", "8px");
    if (o.sheet) { const nav = $(".bottom-nav"); const nh = nav.getBoundingClientRect().height; const rows = $(".meal-line-open"); hide(".meal-line-ask", rows); const dim = document.createElement("div"); dim.style.cssText = "position:fixed;inset:0;background:rgba(18,58,122,.28);z-index:58"; document.body.append(dim);
      const sh = document.createElement("div"); sh.style.cssText = `position:fixed;left:0;right:0;bottom:${nh}px;z-index:59;background:#fff;border-radius:18px 18px 0 0;box-shadow:0 -4px 18px rgba(18,58,122,.2);padding:14px 14px 12px;box-sizing:border-box;${OUT}`;
      sh.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:17px">Meal and day</b><span style="font-size:20px;font-weight:800;color:#5b6b8a">✕</span></div>`; rows.style.margin = "0"; hide(".live-says", rows); sh.append(rows); if (o.out) { const t = document.createElement("button"); t.type = "button"; t.style.cssText = "display:block;width:100%;margin-top:10px;min-height:46px;border:1.5px solid #d1dcf0;border-radius:12px;background:#fff;font:inherit;font-weight:800;color:#123a7a;" + OUT; t.textContent = o.out; sh.append(t); } document.body.append(sh); } }, [o, OUT]);
  // 14:54: no Eaten, Not eaten on the Plate; eaten or not is kept in the plan. The line says only where the plate is.
  // 15:02: the line In your plan, See it there is out: it was a button turned into a link. With a meal set the Plate shows the tag, Meal and day and the pencil.
  const EAT = "", PLAN = "";
  const two = async (p) => { await add(p, "Skyr"); await add(p, "Oats"); };
  try { let p;
    // row 1: a lunch I ate
    p = await fresh(async () => {}); await NAV(p, { on: true }); await PLATE(p, { tag: "Draft" }); await shot(p, "a-1"); await p.context().close();
    p = await fresh(two); await NAV(p, { on: true }); await PLATE(p, { tag: "Draft" }); await shot(p, "a-2"); await p.context().close();
    p = await fresh(async (p) => { await two(p); await pen(p); }); await NAV(p, { on: true }); await PLATE(p, { tag: "Draft", sheet: true }); await shot(p, "a-3"); await p.context().close();
    p = await fresh(async (p) => { await two(p); await meal(p, "Lunch"); }); await NAV(p, { on: true }); await PLATE(p, { tag: "Saved", place: EAT }); await shot(p, "a-4"); await p.context().close();
    p = await fresh(async (p) => { await two(p); await meal(p, "Lunch"); await CE.start(p); await CE.ate(p); await p.waitForTimeout(500); }); await p.evaluate((OUT) => { const w = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/Eaten 18:00/.test(n.nodeValue)) { n.nodeValue = n.nodeValue.replace("18:00", "13:45"); let e = n.parentElement; for (let i = 0; i < 4 && e.parentElement && e.getBoundingClientRect().width < 300; i++) e = e.parentElement; e.style.cssText += ";" + OUT; } }, OUT); await NAV(p); await shot(p, "a-5"); await p.context().close();
    // row 2: a dinner ahead
    p = await fresh(async (p) => { await two(p); await meal(p, "Dinner"); }); await NAV(p, { on: true }); await PLATE(p, { tag: "Saved", place: PLAN, fit: true }); await shot(p, "b-1"); await p.context().close();
    p = await fresh(async (p) => { await two(p); await meal(p, "Dinner"); await h.tab(p, "Today"); }); await NAV(p); await shot(p, "b-2"); await p.context().close();
    // row 3: after Saved
    p = await h.open({ foods: ["Skyr", "Oats", "Banana"] }); await meal(p, "Lunch"); await NAV(p, { on: true }); await PLATE(p, { tag: "Saved", place: EAT }); await shot(p, "c-1"); await p.context().close();
    p = await fresh(async (p) => { await two(p); await meal(p, "Lunch"); await CE.start(p); await CE.ate(p); await p.waitForTimeout(500); await h.tab(p, "Plan"); }); await p.evaluate((OUT) => { const w = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) if (/Eaten 18:00/.test(n.nodeValue)) { n.nodeValue = n.nodeValue.replace("18:00", "13:45"); let e = n.parentElement; for (let i = 0; i < 4 && e.parentElement && e.getBoundingClientRect().width < 300; i++) e = e.parentElement; e.style.cssText += ";" + OUT; } }, OUT); await NAV(p); await shot(p, "e-1"); await p.context().close();
    p = await fresh(async (p) => { await two(p); await meal(p, "Lunch"); await pen(p); }); await NAV(p, { on: true }); await PLATE(p, { tag: "Saved", place: EAT, sheet: true, out: "Take it out of Lunch" }); await shot(p, "c-3"); await p.context().close();
    p = await fresh(two); await NAV(p, { on: true }); await PLATE(p, { tag: "Draft" }); await shot(p, "c-4"); await p.context().close();
    // row 4: a draft is never lost
    p = await fresh(async (p) => { await two(p); await h.tab(p, "Today"); }); await NAV(p); await shot(p, "d-1"); await SHEET(p, { goon: "Skyr &amp; Oats" }); await shot(p, "d-2"); await p.context().close();
  } catch (e) { console.log("ERR", e.message.slice(0, 600)); }
  process.exit(0);
})();
