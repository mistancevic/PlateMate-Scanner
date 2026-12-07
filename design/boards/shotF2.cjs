// Finding F2 (Navigator chat, 6 December 2026; Coach Milan 16:20: Draw F2). The pencil of Meal and day opens more than a
// meal. f2-1*: the app as it is, 0.4.2. f2-2*: new, drawn into the real Plate: the pencil opens only days and meals, a tap
// on a meal sets it and folds the rows, What is it? and What kind of moment? move into one folded row right under Meal and day; folded, it says what is set (Any taste · Regular meal).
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
  // the folded row right under Meal and day (Coach Milan 7 December 09:23: on top, and it says what is set); open = the two questions
  const ROW = (p, ASK) => p.evaluate(([ASK, OUT]) => { document.querySelector("[data-f2row]")?.remove(); const after = document.querySelector(".meal-line-open") || document.querySelector(".meal-line"); const w = document.createElement("div"); w.dataset.f2row = "1"; w.style.cssText = "margin:0 0 12px;" + OUT;
    w.innerHTML = `<div class="plan-line meal-line" style="margin:0"><div class="meal-line-text"><span class="meal-line-title">Taste and moment</span><b>Any taste · Regular meal</b></div><button type="button" class="icon" aria-label="Change the taste and the moment" aria-expanded="${ASK ? "true" : "false"}" style="font-size:22px;font-weight:900;color:var(--brand, #2e7be8);background:none;border:0;min-width:44px;min-height:44px">${ASK ? "⌃" : "⌄"}</button></div>` + (ASK ? `<div class="meal-line-open" style="margin-top:6px;padding:0;border:0;background:none">${ASK}</div>` : ""); after.after(w); }, [ASK || "", OUT]);
  try {
    // ---- as it is, 0.4.2
    let p = await plate(); await shot(p, "f2-1a");
    await p.locator(".plan-line-pen").click(); await p.waitForTimeout(500); await shot(p, "f2-1b");
    // the two questions as they move: What kind of moment? is a plain label like What is it?, with no Chef Mealan strip (Coach Milan 7 December 09:28)
    const ASK = await p.evaluate(() => { const c = document.querySelector(".meal-line-ask").cloneNode(true); const bub = c.querySelector(".chef-line"); const l = document.createElement("p"); l.className = c.querySelector("p.label").className; l.textContent = "What kind of moment?"; l.style.marginTop = "12px"; bub.replaceWith(l); return c.outerHTML; });
    await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(800); await shot(p, "f2-1c");
    const SAYS = await p.evaluate(() => document.querySelector(".live-says").outerHTML);
    await p.locator(".plan-line-close").click(); await p.waitForTimeout(400); await shot(p, "f2-1d");
    console.log("closed line:", await p.locator(".meal-line").innerText());
    await p.context().close();
    // ---- new
    p = await plate(); await ROW(p); await shot(p, "f2-2a"); await p.locator(".plan-line-pen").click(); await p.waitForTimeout(500);
    await p.evaluate((OUT) => { document.querySelector(".meal-line-ask").remove(); document.querySelector(".meal-line-open").style.cssText += ";" + OUT; }, OUT); await ROW(p); await shot(p, "f2-2b");
    await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(800); await p.locator(".plan-line-close").click(); await p.waitForTimeout(400);
    await p.evaluate((OUT) => { document.querySelector(".meal-line").style.cssText += ";" + OUT; }, OUT); await ROW(p); await shot(p, "f2-2c");
    await ROW(p, ASK); await p.evaluate(() => { document.querySelector(".meal-line").style.outline = "none"; }); await shot(p, "f2-2d");
    await p.context().close();
    fs.writeFileSync(`${R}/heights.json`, JSON.stringify(sizes));
  } catch (e) { console.log("ERR", e.message.slice(0, 500)); }
  process.exit(0);
})();
