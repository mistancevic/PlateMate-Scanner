// Finding F3 (Navigator chat, 7 December 2026; Coach Milan 09:11: yes, draw F3). Two words for going on: the draft line
// on Today says Finish it ›, the note after a meal says Go on ›, and Go on › does not say where it leads (it opens the
// question How did it carry you? further down Today). f3-1*: the app as it is, 0.4.2. f3-2*: new, drawn into the real
// Today: the note's button says Answer ›, and the line under the question speaks of the note, not of a cook.
// The phone of tests/flows/plate157.cjs. Pictures go to /home/claude/boards/f3.
const path = require("node:path"), fs = require("node:fs");
const ROOT = path.resolve(__dirname, "../.."); const start = require(path.join(ROOT, "tests/flows/plate157.cjs")); const CE = require(path.join(ROOT, "tests/flows/cook-eat.cjs"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/f3"; fs.mkdirSync(R, { recursive: true });
const OUT = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px";
const FIX = "header, .topbar, .bottom-nav, nav { position: static !important; } .chat-fab, .toast, .snack { display: none !important; } main { padding-bottom: 24px !important; }";
(async () => { const h = await start(process.env.PORT || "3802"); const info = {};
  const fix = (p) => p.evaluate((FIX) => { if (document.getElementById("bfix")) return; const st = document.createElement("style"); st.id = "bfix"; st.textContent = FIX; document.head.append(st); }, FIX);
  const shot = async (p, name) => { await fix(p); await p.mouse.move(2, 2); await p.waitForTimeout(350); await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `${R}/${name}.png`, fullPage: true }); console.log(name, await p.evaluate(() => document.documentElement.scrollHeight)); };
  try { const p = await h.open({ foods: [] });
    for (const n of ["Skyr", "Oats"]) { await p.locator(".row-food").filter({ hasText: n }).first().getByRole("button", { name: /Add/ }).click(); await p.waitForTimeout(700); }
    const x = p.locator(".add-more-top button").first(); if (await x.count()) await x.click();
    await p.locator(".plan-line-pen").click(); await p.waitForTimeout(400); await h.row(p, "Lunch", ".meal-line-open").click(); await p.waitForTimeout(600); await p.locator(".plan-line-close").click();
    await h.tab(p, "Today"); await shot(p, "f3-1a");
    await p.locator(".open-draft .open-go").click(); await p.waitForTimeout(600); await CE.start(p); await CE.ate(p); await p.waitForTimeout(600); await shot(p, "f3-1b");
    info.stripY = await p.evaluate(() => Math.round(document.querySelector(".cook-strip").getBoundingClientRect().top + scrollY));
    // what the other button on the meal, How was it? ›, opens (not the same question)
    await p.locator(".cs-go").first().click(); await p.waitForTimeout(900);
    info.askY = await p.evaluate(() => { const e = [...document.querySelectorAll("main *")].find((n) => /^How did it carry you/.test(n.textContent.trim()) && n.children.length === 0) || [...document.querySelectorAll("main p, main span, main div")].find((n) => /^How did it carry you/.test(n.innerText || "")); return e ? Math.round(e.getBoundingClientRect().top + scrollY) : -1; });
    info.scrollAfter = await p.evaluate(() => Math.round(scrollY)); await shot(p, "f3-1c");
    const CHIPS = await p.evaluate(() => [...document.querySelectorAll("main button")].find((b) => b.textContent.trim() === "Light and awake").parentElement.outerHTML);
    // ---- new, drawn in
    await p.evaluate((OUT) => { const go = document.querySelector(".cook-strip .cs-go"); go.textContent = "Answer ›"; document.querySelector(".cook-strip").style.cssText += ";" + OUT;
      const line = [...document.querySelectorAll("main small, main p")].find((n) => /closes the cook/.test(n.textContent)); if (line) { line.textContent = "Your answer closes the note above. The meal keeps it."; line.style.cssText += ";" + OUT + ";display:block"; } }, OUT); await shot(p, "f3-2c");
    await p.evaluate(() => { const q = [...document.querySelectorAll("main .bubble, main .chef-line")].find((n) => /How did it carry you/.test(n.textContent)); const box = q?.parentElement; });
    fs.writeFileSync(`${R}/info.json`, JSON.stringify(info)); console.log(info);
    await p.locator(".meal-how").first().click(); await p.waitForTimeout(800); console.log("HOW WAS IT opens:", (await h.body(p)).match(/How was it[\s\S]{0,260}/)?.[0]); await p.screenshot({ path: `${R}/how.png`, fullPage: true });
    await p.context().close();
    // 2b: the note folded, with the new word (a fresh run, before the tap)
    const q = await h.open({ foods: [] });
    for (const n of ["Skyr", "Oats"]) { await q.locator(".row-food").filter({ hasText: n }).first().getByRole("button", { name: /Add/ }).click(); await q.waitForTimeout(700); }
    const x2 = q.locator(".add-more-top button").first(); if (await x2.count()) await x2.click();
    await q.locator(".plan-line-pen").click(); await q.waitForTimeout(400); await h.row(q, "Lunch", ".meal-line-open").click(); await q.waitForTimeout(600); await q.locator(".plan-line-close").click();
    await CE.start(q); await CE.ate(q); await q.waitForTimeout(600);
    await q.evaluate((OUT) => { document.querySelector(".cook-strip .cs-go").textContent = "Answer ›"; document.querySelector(".cook-strip").style.cssText += ";" + OUT; }, OUT); await shot(q, "f3-2b");
    // way 2: the note holds the question and its three answers; no Go on, no scroll
    await q.evaluate(([CHIPS, OUT]) => { const st = document.querySelector(".cook-strip"); st.style.flexWrap = "wrap"; st.querySelector(".cs-go").remove();
      st.querySelector(".cs-words").innerHTML = "<b>Eaten 18:00</b> · Skyr &amp; Oats · How did it carry you?"; const d = document.createElement("div"); d.style.cssText = "flex:0 0 100%;padding:2px 10px 10px"; d.innerHTML = CHIPS; st.append(d); }, [CHIPS, OUT]); await shot(q, "f3-3b");
  } catch (e) { console.log("ERR", e.message.slice(0, 500)); }
  process.exit(0);
})();
