// DT373 (build chat, 11 December 2026; slice D of the Navigator's note, board P6 part 3, finding F15): Today, clean. a-*:
// Today as it is, main 0.4.2, the whole page in one tall picture, with a lunch eaten. n-*: where each thing goes, real
// pages of 0.4.2 with the menu of DT370 drawn in: Me with Where I shop and cook, How to, tomorrow in the Plan.
const path = require("node:path"), fs = require("node:fs");
const ROOT = path.resolve(__dirname, "../.."); const start = require(path.join(ROOT, "tests/flows/plate157.cjs"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/dt373"; fs.mkdirSync(R, { recursive: true });
const OUT = "outline:3px solid #2a72d9;outline-offset:2px;border-radius:12px";
const TAP = "outline:3px solid #f0a81c;outline-offset:2px;border-radius:12px";
(async () => { const h = await start(process.env.PORT || "3874");
  const shot = async (p, name) => { await p.evaluate(() => { if (!document.getElementById("bfix")) { const st = document.createElement("style"); st.id = "bfix"; st.textContent = ".toast, .snack { display: none !important; }"; document.head.append(st); } }); await p.mouse.move(2, 400); await p.waitForTimeout(350); await p.screenshot({ path: `${R}/${name}.png` }); console.log(name); };
  const top = (p) => p.evaluate(() => scrollTo(0, 0));
  const mark = (p, sel, how = OUT, txt) => p.evaluate(([sel, how, txt]) => { const e = [...document.querySelectorAll(sel)].filter((x) => !txt || x.innerText.includes(txt)).sort((a, b) => a.innerText.length - b.innerText.length)[0]; if (e) e.style.cssText += ";" + how; return !!e; }, [sel, how, txt]);
  const menu = async (p, item) => { await p.locator(".menu-button").click(); await p.waitForTimeout(600); await p.getByText(item, { exact: true }).first().click(); await p.waitForTimeout(900); };
  // the bottom menu: the middle is Chef, with the chef's hat; the round button is gone. o.on: Chef is the open one.
  const NAV = (p, o = {}) => p.evaluate(([o, OUT]) => { const fab = document.querySelector(".chat-fab"); const hat = (fab ? fab.querySelector("svg") : document.querySelector("header .brand svg")).cloneNode(true); if (fab) fab.style.display = "none"; const b = document.querySelector('.bottom-nav [data-nav="journey"]');
    hat.setAttribute("height", "24"); hat.setAttribute("width", "33"); hat.style.fill = "currentColor"; b.querySelector("svg").replaceWith(hat); b.querySelector("span:last-child").textContent = "Chef"; if (o.mark !== false) b.style.cssText += ";" + OUT;
    if (o.dot) { const ic = b.querySelector("svg"); const w = document.createElement("span"); w.style.cssText = "position:relative;display:inline-block;line-height:0"; ic.replaceWith(w); w.append(ic); const d = document.createElement("span"); d.style.cssText = "position:absolute;top:-2px;right:-3px;width:9px;height:9px;border-radius:50%;background:#e8590c;border:1.5px solid #fff"; w.append(d); }
    if (o.on) { document.querySelectorAll(".bottom-nav button").forEach((x) => { x.classList.remove("active"); x.removeAttribute("aria-current"); }); b.classList.add("active"); } }, [o, OUT]);
  try { let p;
    // ---- DT373.1 as it is: Today, the whole page, a lunch eaten
    p = await h.open({ foods: ["Skyr", "Oats"] }); await p.locator(".plan-line-pen").click(); await p.waitForTimeout(500); await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(700); await p.locator(".plan-line-close").click(); await p.waitForTimeout(400);
    const eat = p.locator(".plate-end .pill-primary").first(); if (await eat.count()) { await eat.click(); await p.waitForTimeout(1200); }
    const ate = p.getByRole("button", { name: /I ate it/ }).first(); if (await ate.count()) { await ate.click(); await p.waitForTimeout(1200); }
    await h.tab(p, "Today"); await top(p); const H = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: 390, height: Math.min(H, 3400) }); await shot(p, "a-1a"); console.log("H", H);
    await p.setViewportSize({ width: 390, height: 844 });
    // ---- DT373.3 where each thing goes
    await menu(p, "Me"); await top(p); await NAV(p, { mark: false }); await mark(p, "main button, main a, main .row, main div", OUT, "Where I shop and cook"); await shot(p, "n-3a");
    await h.tab(p, "Today"); await p.locator(".menu-button").click(); await p.waitForTimeout(700); await p.locator("button, a, [role=button]").filter({ hasText: /^\s*How to/ }).first().click(); await p.waitForTimeout(900); await top(p); await NAV(p, { mark: false }); await shot(p, "n-3b");
    await h.tab(p, "Plan"); await p.locator("button").filter({ hasText: /^Mon 16/ }).first().click(); await p.waitForTimeout(800); await top(p); await NAV(p, { mark: false }); await shot(p, "n-3d");
    await p.context().close();
  } catch (e) { console.log("ERR", e.message.slice(0, 600)); }
  h.kill(); process.exit(0);
})();
