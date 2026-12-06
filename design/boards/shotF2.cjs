// Finding F2 (Navigator chat, 6 December 2026; Coach Milan 16:20: Draw F2). The pencil of Meal and day opens more than a
// meal. f2-1*: the app as it is, 0.4.2. f2-2*: new, drawn into the real Plate: the pencil opens only days and meals, a tap
// on a meal sets it and folds the rows, What is it? and What kind of moment? move into one folded row under the foods.
// The phone of tests/flows/plate157.cjs. Pictures go to /home/claude/boards/f2.
const path = require("node:path"), fs = require("node:fs");
const ROOT = path.resolve(__dirname, "../.."); const start = require(path.join(ROOT, "tests/flows/plate157.cjs"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/f2"; fs.mkdirSync(R, { recursive: true });
const OUT = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px";
const FIX = "header, .topbar, .bottom-nav, nav { position: static !important; } .chat-fab, .toast, .snack { display: none !important; } .plate-card > .plate-end > .pill-primary { position: static !important; box-shadow: none !important; width: 100% !important; } main { padding-bottom: 24px !important; }";
(async () => { const h = await start(process.env.PORT || "3799"); const sizes = {};
  const fix = (p) => p.evaluate((FIX) => { if (document.getElementById("bfix")) return; const st = document.createElement("style"); st.id = "bfix"; st.textContent = FIX; document.head.append(st); }, FIX);
  const shot = async (p, name) => { await fix(p); await p.mouse.move(2, 2); await p.waitForTimeout(350); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${R}/${name}.png`, fullPage: true }); sizes[name] = await p.evaluate(() => [document.documentElement.scrollHeight, Math.round(document.querySelector(".plate-card .rows").getBoundingClientRect().top + scrollY)]); console.log(name, sizes[name]); };
  const plate = async () => { const p = await h.open({ foods: [] }); for (const n of ["Skyr", "Oats", "Nutella"]) { await p.locator(".row-food").filter({ hasText: n }).first().getByRole("button", { name: /Add/ }).click(); await p.waitForTimeout(700); }
    const x = p.locator(".add-more-top button").first(); if (await x.count()) { await x.click(); await p.waitForTimeout(300); } return p; };
  // the folded row under the foods, after + Add more to your plate; open = the two questions moved there
  const ROW = (p, ASK) => p.evaluate(([ASK, OUT]) => { document.querySelector("[data-f2row]")?.remove(); const fit = document.querySelector(".plate-card .add-more-open"); const w = document.createElement("div"); w.dataset.f2row = "1"; w.style.cssText = "margin:10px 0 2px;" + OUT;
    w.innerHTML = `<button type="button" style="display:flex;align-items:center;justify-content:space-between;width:100%;min-height:48px;padding:8px 12px;border:1px solid var(--line, #d1dcf0);border-radius:12px;background:#fff;font:inherit;color:inherit;text-align:left"><span><b>Taste and moment</b><br><small class="muted">Nothing picked: everything is offered</small></span><span style="font-size:20px;font-weight:900;color:var(--brand, #2e7be8)">${ASK ? "⌃" : "⌄"}</span></button>` + (ASK ? `<div class="meal-line-open" style="margin-top:8px;padding:0;border:0;background:none">${ASK}</div>` : ""); fit.after(w); }, [ASK || "", OUT]);
  try {
    // ---- as it is, 0.4.2
    let p = await plate(); await shot(p, "f2-1a");
    await p.locator(".plan-line-pen").click(); await p.waitForTimeout(500); await shot(p, "f2-1b");
    const ASK = await p.evaluate(() => document.querySelector(".meal-line-ask").outerHTML);
    await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(800); await shot(p, "f2-1c");
    const SAYS = await p.evaluate(() => document.querySelector(".live-says").outerHTML);
    await p.locator(".plan-line-close").click(); await p.waitForTimeout(400); await shot(p, "f2-1d");
    console.log("closed line:", await p.locator(".meal-line").innerText());
    await p.context().close();
    // ---- new
    p = await plate(); await p.locator(".plan-line-pen").click(); await p.waitForTimeout(500);
    await p.evaluate((OUT) => { document.querySelector(".meal-line-ask").remove(); document.querySelector(".meal-line-open").style.cssText += ";" + OUT; }, OUT); await ROW(p); await shot(p, "f2-2b");
    await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(800); await p.locator(".plan-line-close").click(); await p.waitForTimeout(400);
    await p.evaluate((OUT) => { document.querySelector(".meal-line").style.cssText += ";" + OUT; }, OUT); await ROW(p); await shot(p, "f2-2c");
    await ROW(p, ASK); await p.evaluate(() => { document.querySelector(".meal-line").style.outline = "none"; }); await shot(p, "f2-2d");
    await p.context().close();
    fs.writeFileSync(`${R}/heights.json`, JSON.stringify(sizes));
  } catch (e) { console.log("ERR", e.message.slice(0, 500)); }
  process.exit(0);
})();
