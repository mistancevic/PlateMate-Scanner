// Finding F1 (Navigator chat, 6 December 2026; Coach Milan 12:09, 12:23, 12:25, 12:29: draw it). Adding the second food from
// the list. f1-1*: the app as it is, 0.4.0, from the list. f1-2*: new, the list stays and + Add turns into On plate.
// f1-3*: new, a long press on + Add starts a selection, one button adds them all. The new flows are drawn into the
// real pages in the browser. The phone of tests/flows/plate157.cjs. Pictures go to /home/claude/boards/f1.
const path = require("node:path"), fs = require("node:fs");
const ROOT = path.resolve(__dirname, "../.."); const start = require(path.join(ROOT, "tests/flows/plate157.cjs")); const MORE = require(path.join(ROOT, "tests/flows/more.cjs"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/f1"; fs.mkdirSync(R, { recursive: true });
const OUT = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px";
const FIX = "header, .topbar, .bottom-nav, nav { position: static !important; } .chat-fab, .toast, .snack { display: none !important; } .plate-card > .plate-end > .pill-primary { position: static !important; box-shadow: none !important; width: 100% !important; } main { padding-bottom: 24px !important; }";
(async () => { const h = await start(process.env.PORT || "3797");
  const fix = (p) => p.evaluate((FIX) => { if (document.getElementById("bfix")) return; const st = document.createElement("style"); st.id = "bfix"; st.textContent = FIX; document.head.append(st); }, FIX);
  const shot = async (p, name) => { await fix(p); await p.mouse.move(2, 2); await p.waitForTimeout(350); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${R}/${name}.png`, fullPage: true }); console.log(name, await p.evaluate(() => document.documentElement.scrollHeight)); };
  const addList = async (p, n) => { await p.locator(".row-food").filter({ hasText: n }).first().getByRole("button", { name: /Add/ }).click(); await p.waitForTimeout(800); };
  const addSearch = async (p, n) => { const s = await MORE(p); await s.fill(n); await p.waitForTimeout(500); await p.locator(".row-food").filter({ hasText: n }).first().getByRole("button", { name: /Add/ }).click(); await p.waitForTimeout(700); };
  const openMore = async (p) => { const s = await MORE(p); await s.fill(""); await p.waitForTimeout(400); };
  const closeMore = async (p) => { const x = p.locator(".add-more-top button").first(); if (await x.count()) { await x.click(); await p.waitForTimeout(300); } };
  const listOf = (p) => p.evaluate(() => document.querySelector(".from-list .rows").outerHTML);
  // the list drawn into the open block: on = the foods on the plate (✓ On plate); sel = selection (tick boxes, ticked ones), with its button
  const DRAW = (p, LIST, o) => p.evaluate(([LIST, o, OUT]) => { const fl = document.querySelector(".add-more .from-list") || document.querySelector(".from-list"); fl.querySelector(".rows")?.remove(); fl.querySelectorAll("[data-f1]").forEach((e) => e.remove());
    const d = document.createElement("div"); d.innerHTML = LIST; const rows = d.firstElementChild; const inp = fl.querySelector("input"); (inp.closest("label, .search, div") || inp).after(rows);
    for (const r of rows.querySelectorAll(".row-food")) { const name = r.querySelector("b").textContent, bt = r.querySelector("button");
      if (o.sel) { const on = o.sel.some((n) => name.startsWith(n)); const s = document.createElement("span"); s.setAttribute("role", "checkbox"); s.textContent = on ? "✓" : "";
        s.style.cssText = `flex:none;width:28px;height:28px;margin:8px;box-sizing:border-box;border-radius:8px;border:2px solid var(--brand, #2e7be8);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:17px;color:#fff;background:${on ? "var(--brand, #2e7be8)" : "transparent"}`; bt.replaceWith(s); }
      else if ((o.on || []).some((n) => name.startsWith(n))) { bt.className = "pill pill-small pill-done"; bt.innerHTML = "✓ On plate"; bt.disabled = false; } }
    if (o.sel) { const n = o.sel.length; const bar = document.createElement("div"); bar.dataset.f1 = "1"; bar.style.cssText = "display:flex;gap:8px;align-items:center;margin:10px 0 4px";
      bar.innerHTML = `<button type="button" class="pill pill-small" style="flex:none">Cancel</button><button type="button" class="pill pill-wide pill-primary" style="flex:1;position:static;box-shadow:none"${n ? "" : " disabled"}>${n ? `Add ${n} food${n === 1 ? "" : "s"}` : "Tick the foods to add"}</button>`; rows.after(bar);
      const lab = document.createElement("small"); lab.dataset.f1 = "1"; lab.className = "muted"; lab.style.cssText = "display:block;margin:6px 0 2px;font-weight:700"; lab.textContent = n ? `${n} ticked. Nothing is on the plate yet.` : "Tick the foods, then add them together."; rows.before(lab); }
    fl.style.cssText += ";" + OUT; }, [LIST, o, OUT]);
  try {
    // ---- as it is, 0.4.0, from the list
    let p = await h.open({ foods: [] }); const LIST = await listOf(p); await shot(p, "f1-1a");
    await addList(p, "Skyr"); await shot(p, "f1-1b");
    await openMore(p); await shot(p, "f1-1c");
    { const s = await MORE(p); await s.fill("Oats"); await p.waitForTimeout(500); await shot(p, "f1-1d"); await p.locator(".row-food").filter({ hasText: "Oats" }).first().getByRole("button", { name: /Add/ }).click(); await p.waitForTimeout(700); }
    await closeMore(p); await shot(p, "f1-1e");
    await p.context().close();
    // ---- new A: the list stays, + Add turns into ✓ On plate
    p = await h.open({ foods: [] }); await addList(p, "Skyr"); await openMore(p); await DRAW(p, LIST, { on: ["Skyr"] }); await shot(p, "f1-2b");
    await p.context().close(); p = await h.open({ foods: [] }); await addList(p, "Skyr"); await addSearch(p, "Oats"); await openMore(p); await DRAW(p, LIST, { on: ["Skyr", "Oats"] }); await shot(p, "f1-2c");
    await p.context().close();
    // ---- new B: a long press on + Add starts a selection
    p = await h.open({ foods: [] }); await DRAW(p, LIST, { sel: ["Skyr"] }); await shot(p, "f1-3b");
    await DRAW(p, LIST, { sel: ["Skyr", "Oats", "Nutella"] }); await shot(p, "f1-3c");
    await p.context().close();
    p = await h.open({ foods: [] }); await addList(p, "Skyr"); await addSearch(p, "Oats"); await addSearch(p, "Nutella"); await openMore(p); await DRAW(p, LIST, { on: ["Skyr", "Oats", "Nutella"] }); await shot(p, "f1-3d");
    await p.context().close();
  } catch (e) { console.log("ERR", e.message.slice(0, 500)); }
  process.exit(0);
})();
