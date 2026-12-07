// The Plate as a builder (Navigator chat, 7 December 2026; Coach Milan 12:45: an empty Plate is the starting point on top,
// then the calls to action that change it; Choose a meal is already under the pencil; 13:10: I don't like Ate it, Eat it
// as calls to action in the builder itself, that is breaking the tool; what is the last action and the exit; 13:22: Draw it).
// The finish is one word, Save ›, and the exit is the place it was saved to. Drawn into the real Plate of 0.4.2; every
// picture is the phone's screen, 390 x 844. The phone of tests/flows/plate157.cjs. Pictures: /home/claude/boards/plate4.
const path = require("node:path"), fs = require("node:fs");
const ROOT = path.resolve(__dirname, "../.."); const start = require(path.join(ROOT, "tests/flows/plate157.cjs"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/plate4"; fs.mkdirSync(R, { recursive: true });
const OUT = "outline:3px solid #2a72d9;outline-offset:2px;border-radius:12px";
(async () => { const h = await start(process.env.PORT || "3809");
  const shot = async (p, name) => { await p.evaluate(() => { if (!document.getElementById("bfix")) { const st = document.createElement("style"); st.id = "bfix"; st.textContent = ".toast, .snack { display: none !important; }"; document.head.append(st); } scrollTo(0, 0); }); await p.mouse.move(2, 400); await p.waitForTimeout(350); await p.screenshot({ path: `${R}/${name}.png` }); console.log(name); };
  const add = async (p, n) => { await p.locator(".row-food").filter({ hasText: n }).first().getByRole("button", { name: /Add/ }).click(); await p.waitForTimeout(800); };
  const pen = async (p) => { await p.evaluate(() => scrollTo(0, 0)); await p.locator(".plan-line-pen").click(); await p.waitForTimeout(500); };
  const meal = async (p, m) => { await pen(p); await h.row(p, m, ".meal-line-open").click(); await p.waitForTimeout(600); await p.locator(".plan-line-close").click(); await p.waitForTimeout(300); };
  const fresh = async (fn) => { const p = await h.open({ foods: [] }); await fn(p); return p; };
  // (Today's block is board P3's; not drawn again here)
  // Today: one block of starting points, in the place of the card 2 new ways to use Chef Mealan
  const TODAY = (p) => p.evaluate((OUT) => { const card = [...document.querySelectorAll("main section, main .card")].find((e) => /^2 new ways to use Chef Mealan/.test(e.innerText.trim())); [...card.children].forEach((e) => { e.style.display = "none"; });
    const tile = (t, s) => `<button type="button" style="display:block;width:100%;min-height:78px;padding:10px 12px;border:1.5px solid #d1dcf0;border-radius:14px;background:#fff;font:inherit;text-align:left;color:inherit"><b style="font-size:15.5px;color:#123a7a">${t}</b><br><small class="muted" style="font-size:12.5px">${s}</small></button>`;
    const w = document.createElement("div"); w.innerHTML = `<b style="font-size:17px">What do you want to do?</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:10px 0 8px">` + tile("Make a meal", "Foods, a photo or a pack, on the Plate") + tile("What should I eat now?", "Chef Mealan suggests") + tile("Plan", "The day, the week, a trip") + tile("Cook a recipe", "Mine, from others, a new one") + `</div><button type="button" class="link" style="font-weight:800;padding:4px 0">All tools, and how to use them ›</button>`; card.append(w); card.style.cssText += ";" + OUT; }, OUT);
  // the Plate: o.empty, o.meal [name, when] or null, o.btn the main step's word, o.fit, o.sheet (days and meals as a sheet)
  const PLATE = (p, o) => p.evaluate(([o, OUT]) => { const $ = (s, r = document) => r.querySelector(s); const hide = (s, r = document) => r.querySelectorAll(s).forEach((e) => { e.style.display = "none"; }); const card = $(".plate-card");
    hide(".plate-own-photo"); hide(".step-head small, .step-head p"); if (o.empty) hide(".step-head"); hide(".plan-line.meal-line");
    hide(".plate-acts", card); hide(".swipe-line", card); hide(".ms-ask", card); hide(".plate-end", card); card.querySelectorAll(":scope > p.small").forEach((e) => { e.style.display = "none"; }); if (!o.fit) { hide(".fit-top", card); hide(".gate-card", card); }
    const pd = $(".pd-card:not(.pd-empty)", card); if (pd) pd.style.cssText += ";" + OUT; const fit = $(".fit-top", card); if (fit && o.fit) fit.style.cssText += ";" + OUT;
    // the three other ways, by what I have in hand
    const fabPic = ($(".chat-fab svg") || $(".chat-fab img"))?.outerHTML || ""; const tiles = [...document.querySelectorAll(".ways-tiles > *")]; if (tiles.length >= 3) { const pics = tiles.map((t) => (t.querySelector("svg") || t.querySelector("img"))?.outerHTML || "");
      const set = (t, pic, a, b) => { t.innerHTML = `${pic}<span style="display:block;font-weight:800">${a}</span><small class="muted" style="display:block;font-size:11px;line-height:1.2;font-weight:600">${b}</small>`; };
      set(tiles[0], pics[2], "Camera", "a meal or a pack"); set(tiles[1], pics[0], "A recipe", "photo, link, mine"); set(tiles[2], fabPic, "Ask Chef Mealan", "what to eat now"); tiles[2].querySelectorAll("svg, img").forEach((e) => { e.style.cssText += ";width:24px;height:24px"; }); tiles[0].parentElement.style.cssText += ";" + OUT; }
    const h2 = $(".ways-head-second", card); if (h2) h2.textContent = "Pick foods"; const pe = $(".pd-empty", card); if (pe) pe.style.cssText += ";" + OUT;
    // one bar that stays: the meal and the main step
    const nav = $(".bottom-nav") || $("nav"); const nh = nav.getBoundingClientRect().height; const bar = document.createElement("div"); bar.style.cssText = `position:fixed;left:0;right:0;bottom:${nh}px;z-index:60;background:#fff;box-shadow:0 -2px 12px rgba(18,58,122,.14);padding:8px 14px 10px;display:flex;gap:10px;align-items:center;box-sizing:border-box`;
    const m = o.meal ? `<b style="font-size:16px">${o.meal[0]}</b> <small>${o.meal[1]}</small>` : `<b style="font-size:15px;color:#5b6b8a">Not chosen</b>`;
    bar.innerHTML = `<button type="button" style="flex:1;text-align:left;border:0;background:none;font:inherit;padding:2px 4px;border-radius:10px;${OUT}"><span style="font-size:11px;letter-spacing:.05em;font-weight:800;color:#5b6b8a">MEAL AND DAY</span><br>${m} <span style="font-size:15px">✎</span></button><button type="button" class="pill pill-primary" style="position:static;flex:none;min-width:120px;min-height:48px;box-shadow:none;${o.empty ? "opacity:.4;" : ""}${OUT}">Save ›</button>`;
    document.body.append(bar); const fab = $(".chat-fab"); if (fab) fab.style.bottom = (nh + 78) + "px"; $("main").style.paddingBottom = "150px";
    if (o.where) { const dim = document.createElement("div"); dim.style.cssText = "position:fixed;inset:0;background:rgba(18,58,122,.28);z-index:58"; document.body.append(dim); const sh = document.createElement("div"); sh.style.cssText = `position:fixed;left:0;right:0;bottom:${nh + 66}px;z-index:59;background:#fff;border-radius:18px 18px 0 0;box-shadow:0 -4px 18px rgba(18,58,122,.2);padding:14px 14px 12px;box-sizing:border-box;${OUT}`;
      const opt = (t, s2) => `<button type="button" style="display:flex;justify-content:space-between;align-items:center;width:100%;min-height:68px;margin:0 0 10px;padding:10px 14px;border:1.5px solid #d1dcf0;border-radius:14px;background:#fff;font:inherit;text-align:left;color:inherit"><span><b style="font-size:16.5px;color:#123a7a">${t}</b><br><small class="muted">${s2}</small></span><span style="font-size:22px;font-weight:900;color:#2a72d9">›</span></button>`;
      sh.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b style="font-size:17px">Save where?</b><span style="font-size:20px;font-weight:800;color:#5b6b8a">✕</span></div>` + opt("In a meal", "Pick the day and the meal. It goes into that day.") + opt("In My recipes", "Keep it for later, with no day."); document.body.append(sh); const fab2 = $(".chat-fab"); if (fab2) fab2.style.display = "none"; }
    if (o.sheet) { const rows = $(".meal-line-open"); hide(".meal-line-ask", rows); const dim = document.createElement("div"); dim.style.cssText = "position:fixed;inset:0;background:rgba(18,58,122,.28);z-index:58"; document.body.append(dim);
      const sh = document.createElement("div"); sh.style.cssText = `position:fixed;left:0;right:0;bottom:${nh + 66}px;z-index:59;background:#fff;border-radius:18px 18px 0 0;box-shadow:0 -4px 18px rgba(18,58,122,.2);padding:14px 14px 10px;box-sizing:border-box;${OUT}`;
      sh.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:17px">Meal and day</b><span style="font-size:20px;font-weight:800;color:#5b6b8a">✕</span></div>`; rows.style.margin = "0"; sh.append(rows); document.body.append(sh); if (fab) fab.style.display = "none"; } }, [o, OUT]);
  try { let p;
    p = await fresh(async () => {}); await PLATE(p, { empty: true, meal: null }); await shot(p, "s-a"); await p.context().close();
    p = await fresh(async (p) => { await add(p, "Skyr"); }); await PLATE(p, { meal: null }); await shot(p, "s-b"); await p.context().close();
    p = await fresh(async (p) => { await add(p, "Skyr"); await add(p, "Oats"); }); await PLATE(p, { meal: null }); await shot(p, "s-c"); await p.context().close();
    p = await fresh(async (p) => { await add(p, "Skyr"); await add(p, "Oats"); await pen(p); }); await PLATE(p, { meal: null, sheet: true }); await shot(p, "s-d"); await p.context().close();
    p = await fresh(async (p) => { await add(p, "Skyr"); await add(p, "Oats"); await meal(p, "Lunch"); }); await PLATE(p, { meal: ["Lunch", "today, 13:45"] }); await shot(p, "s-e"); await p.context().close();
    p = await fresh(async (p) => { await add(p, "Skyr"); await add(p, "Oats"); await meal(p, "Dinner"); }); await PLATE(p, { meal: ["Dinner", "today, 20:00"], fit: true }); await shot(p, "s-g"); await p.context().close();
    p = await fresh(async (p) => { await add(p, "Skyr"); await add(p, "Oats"); }); await PLATE(p, { meal: null, where: true }); await shot(p, "s-w"); await p.context().close();
  } catch (e) { console.log("ERR", e.message.slice(0, 600)); }
  process.exit(0);
})();
