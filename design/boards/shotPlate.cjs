// The Plate by its job (Navigator chat, 7 December 2026; Coach Milan 09:33 to 09:38: does this contribute to the overall UX;
// what does the change require; Draw). The job: I ate this for lunch, two foods. p-1*: the app as it is, 0.4.2. p-2*: new,
// drawn into the real Plate. Every picture is the phone's screen, 390 x 844, as it stands after the tap: what shows
// without scrolling. The phone of tests/flows/plate157.cjs. Pictures go to /home/claude/boards/plate.
const path = require("node:path"), fs = require("node:fs");
const ROOT = path.resolve(__dirname, "../.."); const start = require(path.join(ROOT, "tests/flows/plate157.cjs")); const CE = require(path.join(ROOT, "tests/flows/cook-eat.cjs"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/plate"; fs.mkdirSync(R, { recursive: true });
const OUT = "outline:3px solid #2a72d9;outline-offset:2px;border-radius:12px";
(async () => { const h = await start(process.env.PORT || "3806"); const info = {};
  const shot = async (p, name) => { await p.evaluate(() => { if (!document.getElementById("bfix")) { const st = document.createElement("style"); st.id = "bfix"; st.textContent = ".toast, .snack { display: none !important; }"; document.head.append(st); } }); await p.mouse.move(2, 400); await p.waitForTimeout(350); await p.screenshot({ path: `${R}/${name}.png` });
    info[name] = await p.evaluate(() => ({ page: document.documentElement.scrollHeight, scroll: Math.round(scrollY), foodsToAdd: [...document.querySelectorAll(".row-food")].filter((e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight - 70; }).length })); console.log(name, JSON.stringify(info[name])); };
  const lunch = async (p) => { await p.locator(".plan-line-pen").click(); await p.waitForTimeout(400); await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(600); };
  const add = async (p, n) => { await p.locator(".row-food").filter({ hasText: n }).first().getByRole("button", { name: /Add/ }).click(); await p.waitForTimeout(800); };
  // the new Plate, drawn in: o.more opens what is folded
  const NEW = (p, o) => p.evaluate(([o, OUT]) => { const $ = (s, r = document) => r.querySelector(s); const card = $(".plate-card"); document.querySelectorAll("[data-new]").forEach((e) => e.remove());
    [...document.querySelectorAll(".step-head *")].find((n) => !n.children.length && /Name it, or keep/.test(n.textContent))?.remove(); $(".plate-own-photo")?.remove();
    const ml = $(".plan-line.meal-line"); const set = ml.classList.contains("is-set"); ml.remove(); $(".meal-line-open")?.remove();
    const pd = $(".pd-card", card); if (pd) { if (pd.classList.contains("pd-empty")) pd.remove(); else { const t = pd.querySelector(".pd-cols").innerText.split("\n").map((x) => x.trim()).filter(Boolean); const bg = getComputedStyle(pd).background;
      const b = document.createElement("button"); b.type = "button"; b.dataset.new = "1"; b.style.cssText = `display:flex;justify-content:space-between;align-items:center;width:100%;border:0;border-radius:12px;padding:10px 14px;margin:6px 0 10px;color:#fff;font:inherit;font-weight:800;background:${bg};${OUT}`;
      b.innerHTML = `<span><span style="opacity:.85;font-size:12px">PD</span> <span style="font-size:20px">${t[0]}</span> &nbsp;·&nbsp; ${t[2]} kcal &nbsp;·&nbsp; ${t[8]} g protein</span><span>›</span>`; pd.replaceWith(b); } }
    for (const s of [".fit-top", ".plate-acts", ".swipe-line", ".gate-card", ".ms-ask", ".pe-save"]) card.querySelectorAll(s).forEach((e) => e.remove()); card.querySelectorAll(":scope > p.small").forEach((e) => e.remove());
    const top = $(".card-top", card); top.style.cssText += ";display:flex;justify-content:space-between;align-items:center"; const mb = document.createElement("button"); mb.type = "button"; mb.dataset.new = "1"; mb.className = "link"; mb.style.cssText = "font-weight:800;min-height:32px;padding:2px 8px;" + OUT; mb.textContent = o.more ? "More ⌃" : "More ⌄"; top.append(mb);
    if (o.more) { const m = document.createElement("div"); m.dataset.new = "1"; m.style.cssText = "margin:8px 0 12px;border:1px solid #d1dcf0;border-radius:12px;overflow:hidden;" + OUT;
      m.innerHTML = [["Fit to my target", ""], ["Group into parts", ""], ["Taste and moment", "Any taste · Regular meal"], ["Name and photo", "Skyr &amp; Oats, no photo"], ["Save it to My recipes", ""], ["Chef Mealan on this plate", "✓ Nutrition · ✓ Your day"], ["Empty plate", ""]].map(([a, b2], i, all) => `<button type="button" style="display:flex;justify-content:space-between;align-items:center;width:100%;min-height:46px;padding:6px 12px;border:0;${i < all.length - 1 ? "border-bottom:1px solid #e3e8f2;" : ""}background:#fff;font:inherit;text-align:left;color:${a === "Empty plate" ? "#b3261e" : "inherit"}"><span><b>${a}</b>${b2 ? `<br><small class="muted">${b2}</small>` : ""}</span><span style="color:#2a72d9;font-weight:900">›</span></button>`).join(""); top.after(m); }
    const nav = $(".bottom-nav") || $("nav"); const nh = nav.getBoundingClientRect().height; const pr = $(".plate-end .pill-primary", card); const bar = document.createElement("div"); bar.dataset.new = "1";
    bar.style.cssText = `position:fixed;left:0;right:0;bottom:${nh}px;z-index:60;background:#fff;box-shadow:0 -2px 12px rgba(18,58,122,.14);padding:8px 14px 10px;display:flex;gap:10px;align-items:center;box-sizing:border-box`;
    bar.innerHTML = `<button type="button" style="flex:1;text-align:left;border:0;background:none;font:inherit;padding:2px 4px;border-radius:10px;${OUT}"><span style="font-size:11px;letter-spacing:.05em;font-weight:800;color:#5b6b8a">MEAL AND DAY</span><br><b style="font-size:16px">Lunch</b> <small>today, 13:45</small> <span style="font-size:15px">✎</span></button><button type="button" class="pill pill-primary" style="position:static;flex:none;min-width:150px;min-height:48px;box-shadow:none;${pr ? "" : "opacity:.4;"}${OUT}">I ate it ›</button>`;
    $(".plate-end", card)?.remove(); document.body.append(bar); const fab = $(".chat-fab"); if (fab) fab.style.bottom = (nh + 78) + "px"; $("main").style.paddingBottom = "150px"; }, [o, OUT]);
  try {
    // ---- as it is, 0.4.2: Plate, + Add, + Add, (scroll up) the pencil, Lunch, Eat it ›, I ate it ›
    let p = await h.open({ foods: [] }); await p.evaluate(() => scrollTo(0, 0)); await shot(p, "p-1a");
    await add(p, "Skyr"); await add(p, "Oats"); await shot(p, "p-1b");
    await p.evaluate(() => scrollTo(0, 0)); await lunch(p); await p.evaluate(() => scrollTo(0, 0)); await shot(p, "p-1c");
    await CE.start(p); await p.evaluate(() => scrollTo(0, 0)); await shot(p, "p-1d");
    await CE.ate(p); await p.waitForTimeout(500); await p.evaluate(() => scrollTo(0, 0)); await shot(p, "p-1e");
    await p.context().close();
    // ---- new
    p = await h.open({ foods: [] }); await lunch(p); await p.locator(".plan-line-close").click(); await p.waitForTimeout(300); await p.evaluate(() => scrollTo(0, 0)); await NEW(p, {}); await shot(p, "p-2a"); await p.context().close();
    p = await h.open({ foods: [] }); await lunch(p); await p.locator(".plan-line-close").click(); await p.waitForTimeout(300); await add(p, "Skyr"); await add(p, "Oats"); await p.evaluate(() => scrollTo(0, 0)); await NEW(p, {}); await shot(p, "p-2b");
    await p.context().close();
    p = await h.open({ foods: [] }); await lunch(p); await p.locator(".plan-line-close").click(); await p.waitForTimeout(300); await add(p, "Skyr"); await add(p, "Oats"); await p.evaluate(() => scrollTo(0, 0)); await NEW(p, { more: true }); await shot(p, "p-2d"); await p.context().close();
    fs.writeFileSync(`${R}/info.json`, JSON.stringify(info));
  } catch (e) { console.log("ERR", e.message.slice(0, 600)); }
  process.exit(0);
})();
