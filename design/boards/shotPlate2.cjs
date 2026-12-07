// The Plate with a start (Navigator chat, 7 December 2026; Coach Milan 10:09: should the Plate define the job first and then
// display the form, an easy start point; the PD card is the heart of the Plate, not to shrink but to show at the right
// moment; 10:18: I need to see drawing). Drawn into the real Plate of 0.4.2. Every picture is the phone's screen, 390 x 844.
// q-0: the start. q-a*: I ate something. q-n*: I'm about to eat or cook. q-p*: I'm planning a meal.
// The phone of tests/flows/plate157.cjs. Pictures go to /home/claude/boards/plate2.
const path = require("node:path"), fs = require("node:fs");
const ROOT = path.resolve(__dirname, "../.."); const start = require(path.join(ROOT, "tests/flows/plate157.cjs"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/plate2"; fs.mkdirSync(R, { recursive: true });
const OUT = "outline:3px solid #2a72d9;outline-offset:2px;border-radius:12px";
(async () => { const h = await start(process.env.PORT || "3807");
  const shot = async (p, name) => { await p.evaluate(() => { if (!document.getElementById("bfix")) { const st = document.createElement("style"); st.id = "bfix"; st.textContent = ".toast, .snack { display: none !important; }"; document.head.append(st); } scrollTo(0, 0); }); await p.mouse.move(2, 400); await p.waitForTimeout(350); await p.screenshot({ path: `${R}/${name}.png` }); console.log(name); };
  const meal = async (p, m, day) => { await p.locator(".plan-line-pen").click(); await p.waitForTimeout(400); if (day) { await p.locator(".pcal-days button").filter({ hasText: day }).first().click(); await p.waitForTimeout(400); } await h.row(p, m, ".meal-line-open").click(); await p.waitForTimeout(600); await p.locator(".plan-line-close").click(); await p.waitForTimeout(300); };
  const add = async (p, n) => { await p.locator(".row-food").filter({ hasText: n }).first().getByRole("button", { name: /Add/ }).click(); await p.waitForTimeout(800); };
  const fresh = async (fn) => { const p = await h.open({ foods: [] }); await fn(p); return p; };
  // the start: one question, three large choices
  const START = (p) => p.evaluate((OUT) => { const hide = (s) => document.querySelectorAll(s).forEach((e) => { e.style.display = "none"; }); hide(".step-head"); hide(".plate-own-photo"); hide(".plan-line.meal-line"); const card = document.querySelector(".plate-card"); [...card.children].forEach((e) => { e.style.display = "none"; });
    const w = document.createElement("div"); w.style.cssText = "padding:6px 2px 10px";
    const opt = (t, s) => `<button type="button" style="display:flex;justify-content:space-between;align-items:center;width:100%;min-height:92px;margin:0 0 12px;padding:14px 16px;border:2px solid #d1dcf0;border-radius:16px;background:#fff;font:inherit;text-align:left;color:inherit;${OUT}"><span><b style="font-size:19px;color:#123a7a">${t}</b><br><small class="muted" style="font-size:13.5px">${s}</small></span><span style="font-size:24px;font-weight:900;color:#2a72d9">›</span></button>`;
    w.innerHTML = `<h2 style="margin:4px 0 4px;font-size:22px;color:#123a7a">What is this plate for?</h2><p class="muted" style="margin:0 0 16px;font-size:14px">Pick one. The plate then shows what that needs.</p>` + opt("I ate something", "Log a meal I already had. It counts at once.") + opt("I'm about to eat or cook", "Build it, see how it fits, then eat it or prepare it.") + opt("I'm planning a meal", "For later today or another day. It goes into the plan.") + `<p class="muted" style="margin:6px 2px 0;font-size:13px">You can change this at the top of the plate.</p>`; card.append(w); }, OUT);
  // the form for a job: o.job ate | now | plan, o.rows (the days and meals stay open), o.empty
  const FORM = (p, o) => p.evaluate(([o, OUT]) => { const $ = (s, r = document) => r.querySelector(s); const hide = (s, r = document) => r.querySelectorAll(s).forEach((e) => { e.style.display = "none"; }); const card = $(".plate-card");
    [...document.querySelectorAll(".step-head small, .step-head p")].forEach((e) => { e.style.display = "none"; }); hide(".plate-own-photo");
    // the job stands in one control of three segments, right under the plate's name; a tap on another segment changes the job (Coach Milan 7 December 11:36: the label in the meal line was a mess)
    document.querySelector("[data-seg]")?.remove(); const ml = $(".plan-line.meal-line"); const seg = document.createElement("div"); seg.dataset.seg = "1"; seg.setAttribute("role", "tablist"); seg.style.cssText = "display:flex;gap:0;margin:2px 0 12px;border:1.5px solid #123a7a;border-radius:12px;overflow:hidden;background:#fff;" + OUT;
    seg.innerHTML = [["ate", "I ate"], ["now", "Eat now"], ["plan", "Plan"]].map(([k, t], i) => `<button type="button" role="tab" aria-selected="${k === o.job}" style="flex:1;min-height:44px;border:0;${i ? "border-left:1.5px solid #123a7a;" : ""}font:inherit;font-weight:800;font-size:15px;background:${k === o.job ? "#123a7a" : "#fff"};color:${k === o.job ? "#fff" : "#123a7a"}">${k === o.job ? "✓ " : ""}${t}</button>`).join(""); ml.before(seg);
    if (o.rows) { hide(".meal-line-ask"); $(".meal-line-open").style.cssText += ";" + OUT; }
    hide(".pd-empty", card); hide(".plate-acts", card); hide(".swipe-line", card); hide(".ms-ask", card); hide(".pe-save", card); card.querySelectorAll(":scope > p.small").forEach((e) => { e.style.display = "none"; });
    if (o.job === "ate") { hide(".fit-top", card); hide(".gate-card", card); }
    const pd = $(".pd-card:not(.pd-empty)", card); if (pd) pd.style.cssText += ";" + OUT; const fit = $(".fit-top", card); if (fit && o.job !== "ate") fit.style.cssText += ";" + OUT;
    const top = $(".card-top", card); top.style.cssText += ";display:flex;justify-content:space-between;align-items:center"; const mb = document.createElement("button"); mb.type = "button"; mb.className = "link"; mb.style.cssText = "font-weight:800;min-height:32px;padding:2px 8px"; mb.textContent = "More ⌄"; top.append(mb);
    const word = { ate: "I ate it ›", now: null, plan: "Plan it ›" }[o.job]; let pr = $(".plate-end .pill-primary", card);
    if (!pr) { const real = document.createElement("div"); real.className = "plate-end plate-end-live"; real.innerHTML = `<button type="button" class="pill pill-wide pill-primary prepare-it" style="opacity:.4">${word || "Eat it ›"}</button>`; card.append(real); pr = real.firstChild; }
    else if (word) pr.textContent = word; pr.style.cssText += ";" + OUT; }, [o, OUT]);
  try { let p;
    p = await fresh(async () => {}); await START(p); await shot(p, "q-0"); await p.context().close();
    // I ate something: Lunch is the last meal that passed
    p = await fresh((p) => meal(p, "Lunch")); await FORM(p, { job: "ate" }); await shot(p, "q-a1"); await p.context().close();
    p = await fresh(async (p) => { await meal(p, "Lunch"); await add(p, "Skyr"); }); await FORM(p, { job: "ate" }); await shot(p, "q-a2"); await p.context().close();
    p = await fresh(async (p) => { await meal(p, "Lunch"); await add(p, "Skyr"); await add(p, "Oats"); }); await FORM(p, { job: "ate" }); await shot(p, "q-a3"); await p.context().close();
    // I'm about to eat or cook: Dinner is the next meal
    p = await fresh((p) => meal(p, "Dinner")); await FORM(p, { job: "now" }); await shot(p, "q-n1"); await p.context().close();
    p = await fresh(async (p) => { await meal(p, "Dinner"); await add(p, "Skyr"); await add(p, "Oats"); }); await FORM(p, { job: "now" }); await shot(p, "q-n2"); await p.context().close();
    // I'm planning a meal: I pick the day and the meal first
    p = await fresh(async (p) => { await p.locator(".plan-line-pen").click(); await p.waitForTimeout(500); }); await FORM(p, { job: "plan", rows: true }); await shot(p, "q-p1"); await p.context().close();
    p = await fresh(async (p) => { await meal(p, "Dinner", "Tue 17"); await add(p, "Skyr"); await add(p, "Oats"); }); await FORM(p, { job: "plan" }); await shot(p, "q-p2"); await p.context().close();
  } catch (e) { console.log("ERR", e.message.slice(0, 600)); }
  process.exit(0);
})();
