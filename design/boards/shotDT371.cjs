// DT371 (build chat, 11 December 2026; slice B of the Navigator's note, board P6): the Plate saves by itself. a-*: the app as it
// is, main 0.4.2. n-*: new, drawn into the real pages of 0.4.2: no Eat it, the tag Draft or In Plan, the pencil as a sheet
// with the days and the meals (a meal is the last tap), the time shown, a meal tapped again takes the plate out of it. The
// add area stays as it is in 0.4.2 (slice C changes it); the menu has Chef (slice A, DT370). Orange: the place tapped.
const path = require("node:path"), fs = require("node:fs");
const ROOT = path.resolve(__dirname, "../.."); const start = require(path.join(ROOT, "tests/flows/plate157.cjs"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/dt371"; fs.mkdirSync(R, { recursive: true });
const OUT = "outline:3px solid #2a72d9;outline-offset:2px;border-radius:12px";
const TAP = "outline:3px solid #f0a81c;outline-offset:2px;border-radius:12px";
(async () => { const h = await start(process.env.PORT || "3872");
  const shot = async (p, name, down) => { await p.evaluate(() => { if (!document.getElementById("bfix")) { const st = document.createElement("style"); st.id = "bfix"; st.textContent = ".toast, .snack { display: none !important; }"; document.head.append(st); } }); if (down !== undefined) await p.evaluate((d) => scrollTo(0, d), down); await p.mouse.move(2, 400); await p.waitForTimeout(350); await p.screenshot({ path: `${R}/${name}.png` }); console.log(name); };
  const top = (p) => p.evaluate(() => scrollTo(0, 0));
  const mark = (p, sel, how = OUT, txt) => p.evaluate(([sel, how, txt]) => { const es = [...document.querySelectorAll(sel)].filter((e) => !txt || e.innerText.includes(txt)); const e = es[0]; if (e) e.style.cssText += ";" + how; return !!e; }, [sel, how, txt]);
  const pen = async (p) => { await top(p); await p.locator(".plan-line-pen").click(); await p.waitForTimeout(500); };
  const fresh = (foods) => h.open({ foods });
  // the bottom menu: the middle is Chef, with the chef's hat; the round button is gone. o.on: Chef is the open one.
  const NAV = (p, o = {}) => p.evaluate(([o, OUT]) => { const fab = document.querySelector(".chat-fab"); const hat = (fab ? fab.querySelector("svg") : document.querySelector("header .brand svg")).cloneNode(true); if (fab) fab.style.display = "none"; const b = document.querySelector('.bottom-nav [data-nav="journey"]');
    hat.setAttribute("height", "24"); hat.setAttribute("width", "33"); hat.style.fill = "currentColor"; b.querySelector("svg").replaceWith(hat); b.querySelector("span:last-child").textContent = "Chef"; if (o.mark !== false) b.style.cssText += ";" + OUT;
    if (o.dot) { const ic = b.querySelector("svg"); const w = document.createElement("span"); w.style.cssText = "position:relative;display:inline-block;line-height:0"; ic.replaceWith(w); w.append(ic); const d = document.createElement("span"); d.style.cssText = "position:absolute;top:-2px;right:-3px;width:9px;height:9px;border-radius:50%;background:#e8590c;border:1.5px solid #fff"; w.append(d); }
    if (o.on) { document.querySelectorAll(".bottom-nav button").forEach((x) => { x.classList.remove("active"); x.removeAttribute("aria-current"); }); b.classList.add("active"); } }, [o, OUT]);
  // the Plate of slice B: no Eat it and no Save; the tag Draft or In Plan; with a meal set no line under Meal and day
  const PLATE = (p, o = {}) => p.evaluate(([o, OUT]) => { const $ = (s, r = document) => r.querySelector(s); const hide = (s, r = document) => r.querySelectorAll(s).forEach((e) => { e.style.display = "none"; });
    hide(".plate-end"); hide(".live-says"); const txt = $(".meal-line-text"); if (txt && !$(".meal-line-none", txt)) hide(".meal-line-small", txt);
    const tag = $(".plate-status"); if (tag && o.tag) { tag.textContent = o.tag; tag.className = "plate-status " + (o.tag === "In Plan" ? "saved" : "draft"); } if (tag && o.tagOut) tag.style.cssText += ";" + OUT;
    if (o.lineOut && txt) txt.style.cssText += ";" + OUT + ";outline-offset:4px"; }, [o, OUT]);
  // the pencil as a sheet: the days and the meals; the time shown, not a field; o.tick: the meal set; o.tap: the meal tapped (orange)
  const SHEETB = (p, o = {}) => p.evaluate(([o, OUT]) => { const $ = (s, r = document) => r.querySelector(s); const hide = (s, r = document) => r.querySelectorAll(s).forEach((e) => { e.style.display = "none"; });
    const nav = $(".bottom-nav"); const nh = nav.getBoundingClientRect().height; const rows = $(".meal-line-open"); hide(".live-says", rows); hide("p.for-say", rows);
    const dim = document.createElement("div"); dim.style.cssText = "position:fixed;inset:0;background:rgba(18,58,122,.28);z-index:58"; document.body.append(dim); nav.style.zIndex = "61"; nav.style.position = "fixed";
    const sh = document.createElement("div"); sh.style.cssText = `position:fixed;left:0;right:0;bottom:${nh}px;max-height:640px;overflow:hidden;z-index:59;background:#fff;border-radius:18px 18px 0 0;box-shadow:0 -4px 18px rgba(18,58,122,.2);padding:14px 14px 12px;box-sizing:border-box;${o.out === false ? "" : OUT}`;
    sh.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b style="font-size:17px">Meal and day</b><span style="font-size:20px;font-weight:800;color:#5b6b8a">✕</span></div>`; rows.style.margin = "0";
    rows.querySelectorAll('input[type="time"]').forEach((i) => { const box = i.closest("label, .time-field, .clock-field, .pcal-time") || i; const sm = document.createElement("small"); sm.textContent = i.value || "13:45"; sm.style.cssText = "color:#3d4a63;font-size:13.5px;font-weight:700"; box.style.display = "none"; box.after(sm); });
    sh.append(rows); document.body.append(sh);
    const r = (m) => [...rows.querySelectorAll(".pcal-row")].find((e) => e.innerText.trim().replace(/^✓\s*/, "").startsWith(m));
    if (o.tap) { const e = r(o.tap); if (e) e.style.cssText += ";outline:3px solid #f0a81c;outline-offset:-3px;border-radius:10px"; } }, [o, OUT]);
  const setMeal = async (p, m) => { await pen(p); await h.row(p, m, ".meal-line-open").click(); await p.waitForTimeout(700); await p.locator(".plan-line-close").click(); await p.waitForTimeout(400); };
  try { let p;
    // ---- DT371.1 as it is: Lunch, then Eat it, then I ate it on Today
    p = await fresh(["Skyr", "Oats"]); await top(p); await mark(p, ".plan-line-pen", TAP); await shot(p, "a-1a");
    await p.evaluate(() => { document.querySelector(".plan-line-pen").style.outline = "none"; }); await pen(p); await mark(p, ".meal-line-open .pcal-row", TAP, "Lunch"); await shot(p, "a-1b", 0);
    await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(800); await mark(p, ".plan-line-close", TAP); await shot(p, "a-1c", 0);
    await p.locator(".plan-line-close").click(); await p.waitForTimeout(500); await top(p); await mark(p, ".plate-end .pill-primary, .plate-end button", TAP); await shot(p, "a-1d");
    const eat = p.locator(".plate-end .pill-primary").first(); if (await eat.count()) { await eat.click(); await p.waitForTimeout(1200); } await top(p); await mark(p, "main button", TAP, "I ate it"); await shot(p, "a-1e");
    const ate = p.getByRole("button", { name: /I ate it/ }).first(); if (await ate.count()) { await ate.click(); await p.waitForTimeout(1200); } await top(p); await shot(p, "a-1f"); await p.context().close();
    // ---- DT371.2 new: a meal that has passed
    p = await fresh(["Skyr", "Oats"]); await top(p); await NAV(p, { on: true, mark: false }); await PLATE(p, { tag: "Draft" }); await mark(p, ".plan-line-pen", TAP); await shot(p, "n-2a");
    await p.evaluate(() => { document.querySelector(".plan-line-pen").style.outline = "none"; }); await pen(p); await NAV(p, { on: true, mark: false }); await SHEETB(p, { tap: "Lunch" }); await shot(p, "n-2b", 0); await p.context().close();
    p = await fresh(["Skyr", "Oats"]); await setMeal(p, "Lunch"); await top(p); await NAV(p, { on: true, mark: false }); await PLATE(p, { tag: "In Plan", tagOut: true, lineOut: true }); await shot(p, "n-2c"); await p.context().close();
    // ---- DT371.3 new: a meal ahead
    p = await fresh(["Skyr", "Oats"]); await pen(p); await NAV(p, { on: true, mark: false }); await SHEETB(p, { tap: "Dinner" }); await shot(p, "n-3a", 0); await p.context().close();
    p = await fresh(["Skyr", "Oats"]); await setMeal(p, "Dinner"); await top(p); await NAV(p, { on: true, mark: false }); await PLATE(p, { tag: "In Plan", tagOut: true, lineOut: true }); await shot(p, "n-3b");
    await h.tab(p, "Plan"); await top(p); await NAV(p, { mark: false }); await mark(p, "main a, main .slot, main div", OUT, "Dinner, 20:00"); await shot(p, "n-3c"); await p.context().close();
    // ---- DT371.4 new: undo in place
    p = await fresh(["Skyr", "Oats"]); await setMeal(p, "Lunch"); await pen(p); await NAV(p, { on: true, mark: false }); await SHEETB(p, { tap: "Lunch" }); await shot(p, "n-4a", 0); await p.context().close();
    p = await fresh(["Skyr", "Oats"]); await top(p); await NAV(p, { on: true, mark: false }); await PLATE(p, { tag: "Draft", tagOut: true, lineOut: true }); await shot(p, "n-4b"); await p.context().close();
    // ---- DT371.5 new: a change on a plate In Plan saves at once
    p = await fresh(["Skyr", "Oats"]); await setMeal(p, "Lunch"); await h.addFood(p, "Banana"); await h.closeMore(p); await top(p); await NAV(p, { on: true, mark: false }); await PLATE(p, { tag: "In Plan" }); await mark(p, ".plate-card .rows .row", OUT, "Banana"); await shot(p, "n-5a", 260); await p.context().close();
  } catch (e) { console.log("ERR", e.message.slice(0, 600)); }
  h.kill(); process.exit(0);
})();
