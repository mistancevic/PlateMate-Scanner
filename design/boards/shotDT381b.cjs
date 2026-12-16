// DT381, Today by job (16 December 2026, 11:26: Draw. I need to see it). Clock 12:30, lunch is Lentil soup.
// DT381 (build chat, 16 December 2026, 11:09: draw it and then talk): Today, what to do next. Three ways, set into the real
// Today page of main 0.4.16 with the app's own rows and buttons. Run: CHROME=/usr/bin/google-chrome node design/boards/shotDT381.cjs
const fs = require("node:fs"), path = require("node:path"); const ROOT = path.resolve(__dirname, "../.."); process.chdir(ROOT);
const start = require(path.join(ROOT, "tests/flows/plate157.cjs")), CE = require(path.join(ROOT, "tests/flows/cook-eat.cjs"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/dt381"; fs.mkdirSync(R, { recursive: true }); const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const ring = (c) => `outline:3px solid ${c};outline-offset:2px`, OUT = ring("#2a72d9"), TAP = ring("#f0a81c");
const jpg = (n) => "data:image/jpeg;base64," + fs.readFileSync(path.join(ROOT, "tests/flows", n)).toString("base64");
const PREP = { en: "Prepare it ›", "sr-Latn": null, de: null };
const seed = (sd) => { const F = (n) => sd.foods.find((f) => f.name.startsWith(n)), mk = (id, name, calories, protein, fats, carbs, fiber, icon) => ({ ...F("Greek"), id, name, brand: "", calories, protein, fats, carbs, fiber, icon, photo: undefined });
  const oil = mk("f-oil", "Olive oil", 884, 0, 100, 0, 0, "🫒"), len = mk("f-len", "Lentils, dry", 350, 25, 1.5, 52, 15, "🫘"), car = mk("f-car", "Carrots", 41, 0.9, 0.2, 9.6, 2.8, "🥕"), tom = mk("f-tom", "Tomatoes", 18, 0.9, 0.2, 3.9, 1.2, "🍅");
  sd.foods = [...sd.foods, oil, len, car, tom]; const it = (id, l) => l.map(([f, g], i) => ({ id: id + i, food: f, grams: g, locked: false }));
  sd.meals = [{ id: "m-le", title: "Lentil soup", items: it("l", [[len, 300], [car, 200], [tom, 400], [oil, 15]]), portion: 305, makes: { n: 3, unit: "portions" }, steps: ["Rinse the lentils. Cut the carrots.", "Warm the oil, add the carrots, 5 minutes.", "Add the lentils, the tomatoes and 1 litre of water. Simmer 25 minutes.", "Salt, pepper, serve."], savedAt: "2026-11-10T10:00:00Z", photos: [jpg("pot.jpg")], cover: 0 },
    { id: "m-sk", title: "Skyr with oats", items: it("s", [[F("Skyr"), 250], [F("Oats"), 50]]), portion: 300, savedAt: "2026-11-08T10:00:00Z" }];
  sd.items = it("p", [[F("Chicken breast"), 150], [F("Rice"), 180]]); sd.title = ""; sd.plateAt = "2026-11-15T16:50:00.000Z"; };
const plan = () => { const sd = JSON.parse(fs.readFileSync("tests/flows/seed.json")); seed(sd); const [m, s] = sd.meals; const one = () => ({ title: m.title, kcal: 446, protein: 27, source: "mine", mealId: m.id, items: m.items.map((i) => ({ ...i, id: "o" + i.id, grams: i.grams / 3 })), portion: 305, servings: 3, amount: 1, unit: "portions" });
  return { "2026-11-15": { breakfast: { title: s.title, kcal: 340, protein: 35, source: "mine", mealId: s.id, items: s.items, portion: 300 }, lunch: one() }, "2026-11-16": { lunch: one() } }; };
(async () => { const h = await start("3700"), sizes = fs.existsSync(`${R}/sizes.json`) ? JSON.parse(fs.readFileSync(`${R}/sizes.json`)) : {};
  const open = async (lang = "en", W = 390, time) => { const p = await h.open({ foods: [], seed, planned: plan(), ...(time ? { time } : {}) }); p.setDefaultTimeout(8000); await p.evaluate((l) => localStorage.setItem("chefmealan-lang", l), lang); await p.setViewportSize({ width: W, height: 844 }); await p.goto(h.U + "/"); await p.waitForTimeout(1400); await hide(p); return p; };
  const hide = (p) => p.addStyleTag({ content: ".toast{display:none!important}*{user-select:none!important}" });
  const tab = async (p, n0) => { const n = n0 === "today" ? "home" : n0; await p.locator(`nav.bottom-nav [data-nav="${n}"]`).click(); await p.waitForTimeout(900); };
  const mark = (loc, css) => loc.first().evaluate((e, css) => (e.style.cssText += ";" + css), css), unmark = (p) => p.evaluate(() => document.querySelectorAll("[style*=outline]").forEach((e) => { e.style.outline = ""; }));
  // tall: the whole page; a number: that many px of it; else one screen
  const shot = async (p, name, tall = false) => { const v = p.viewportSize(); if (tall) { const H = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: v.width, height: Math.max(844, tall === true ? H : Math.min(tall, H)) }); await p.waitForTimeout(350); } if (tall !== "keep") await p.evaluate(() => scrollTo(0, 0)); const v1 = p.viewportSize();
    const c = await p.context().newCDPSession(p); await c.send("Emulation.setDeviceMetricsOverride", { width: v1.width, height: v1.height, deviceScaleFactor: 2, mobile: false }); await p.waitForTimeout(250); const r = await c.send("Page.captureScreenshot", { format: "png" }); fs.writeFileSync(`${R}/${name}.png`, Buffer.from(r.data, "base64")); await c.send("Emulation.clearDeviceMetricsOverride"); await c.detach(); await p.setViewportSize(v); sizes[name] = [v1.width, v1.height]; console.log(name, v1.width, v1.height); };
  const trow = (p) => p.locator(".today-row").filter({ hasText: "Lentil" }), prow = (p) => p.locator(".plan-meal-row").filter({ hasText: "Lentil" });
  const cookTo = async (p) => { await p.getByRole("button", { name: "Prepare it ›" }).first().click(); await p.waitForTimeout(1000); await hide(p); const b = p.getByRole("button", { name: "Buttons only" }); if (await b.count()) await b.click(); await p.waitForTimeout(400); };
  const give = async (p, pick) => { await p.evaluate((pk) => { const k = "platemate-pilot-v1", z = JSON.parse(localStorage.getItem(k)); z.cook.plate.pick = pk; localStorage.setItem(k, JSON.stringify(z)); }, pick); await p.goto(h.U + "/"); await p.waitForTimeout(1500); await hide(p); };

  // The three ways, set into the real Today page: the app's own rows, cards and pills.
  const draw = (p, way) => p.evaluate((way) => {
    const sec = document.querySelector("section.today-meals"), rows = [...sec.querySelectorAll(":scope > .today-row")];
    const chev = rows.map((r) => r.querySelector(":scope > svg")).find(Boolean);
    const el = (tag, css, html) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (html != null) e.innerHTML = html; return e; };
    const pill = (t, main, big) => { const b = el("button", `flex:none;white-space:nowrap;min-height:${big ? 48 : 44}px;${big ? "padding:0 20px" : ""}`); b.className = "pill pill-small" + (main ? " pill-primary" : ""); b.textContent = t; return b; };
    const circle = (on) => el("span", `flex:none;width:28px;height:28px;border-radius:50%;box-sizing:border-box;display:grid;place-items:center;font-weight:900;font-size:16px;${on ? "background:var(--top);color:#fff" : "border:2px solid var(--brand);background:var(--surface)"}`, on ? "✓" : "");
    const items = rows.map((r) => { const lab = r.querySelector(".today-row-label"), sub = r.querySelector(".today-row-sub"), st = sub ? sub.textContent : "";
      const it = { r, lab, sub, title: r.querySelector("b").textContent, pick: !!r.querySelector(".today-row-pick"), eaten: /Eaten/.test(st), cooked: /Cooked/.test(st), next: /next/.test(lab.textContent), thumb: r.querySelector(".meal-thumb") };
      r.querySelectorAll("button").forEach((b) => b.remove()); lab.textContent = lab.textContent.replace(" · next", "");
      if (it.eaten) { const at = (st.match(/Eaten (\d\d:\d\d)/) || [])[1]; if (at && !/Breakfast/.test(lab.textContent)) lab.textContent = lab.textContent.replace(/\d\d:\d\d/, at); sub.innerHTML = sub.innerHTML.replace(/Eaten \d\d:\d\d/, "Eaten"); }
      if (!r.querySelector(":scope > svg") && chev) r.append(chev.cloneNode(true)); r.classList.remove("is-next"); it.label = lab.textContent; it.open = !it.pick && !it.eaten; it.past = it.open && !it.next; return it; });
    const open = items.filter((i) => i.open), first = open[0];
    const ask = (i) => (i.past ? "Did you eat it?" : i.cooked ? "Cooked, ready to eat" : "Your next meal");
    const acts = (i, tick, big) => { const w = el("div", "display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;width:100%"); const add = (t, m) => w.append(pill(t, m, big));
      if (i.past) { add("Skipped it"); add("Part of it"); if (!tick) add("All of it", true); } else if (i.cooked) { if (!tick) add("I ate it", true); } else { if (!tick) add("I ate it"); add("Prepare it ›", true); } return w; };
    const head = (t) => { const h = el("p", "", t); h.className = "card-head"; return h; };
    const who = (i) => { const t = el("div", "display:grid;gap:1px;flex:1;min-width:0"); const a = el("small", "", i.label), b = el("b", "", i.title); a.className = "today-row-label"; b.style.fontSize = "var(--fs-card)"; t.append(a, b); return t; };
    if (way === "A") { const c = el("section", "display:grid;gap:10px"); c.className = "card x-new"; c.append(head(open.length ? `To do · ${open.length} open` : "To do"));
      if (!open.length) c.append(el("p", "margin:0;color:var(--top);font-weight:700", "✓ Nothing open. Every meal of today has its answer."));
      open.forEach((i) => { const b = el("div", "display:grid;gap:8px;border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--surface)"), l = el("div", "display:flex;align-items:center;gap:10px"); const t = who(i); t.append(Object.assign(el("small", "", ask(i)), { className: "today-row-sub" })); l.append(circle(false), t); b.append(l); const a = acts(i, true); if (a.children.length) b.append(a); c.append(b); });
      sec.before(c); }
    if (way === "B") { const c = el("section", "display:grid;gap:10px"); c.className = "card x-new";
      if (!first) { c.append(el("p", "margin:0;color:var(--top);font-weight:700", "✓ Today is answered. Nothing to do now.")); }
      else { c.append(head(ask(first))); const l = el("div", "display:flex;align-items:center;gap:12px"); if (first.thumb) { const t = first.thumb.cloneNode(true); t.style.cssText = "width:64px;height:64px;flex:none"; l.append(t); } l.append(who(first)); c.append(l, acts(first, false, true)); if (open.length > 1) c.append(Object.assign(el("small", "", `Then: ${open[1].label}`), { className: "today-row-sub" })); }
      sec.before(c); }
    if (way === "C") { items.forEach((i) => { i.r.prepend(i.pick ? el("span", "flex:none;width:28px") : circle(i.eaten)); if (i === first) { i.r.style.flexWrap = "wrap"; i.r.classList.add("is-next", "x-new"); i.r.querySelector(".today-row-text").style.flexBasis = "150px"; if (i.past || i.cooked) i.sub.textContent = ask(i); const a = acts(i, true); if (a.children.length) i.r.append(a); } }); }
    if ("JKL".includes(way)) { const mk = (t) => { const c = el("section", "display:grid;gap:10px"); c.className = "card x-new"; if (t) c.append(head(t)); return c; }, out = [];
      const box = "border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--surface)";
      const blank = document.querySelector(".today-meals .recipe-tile-blank");
      const job = (i) => (i.past ? "Did you eat it?" : i.pick ? "To plan" : i.cooked ? "To eat" : "To cook"), word = (i) => (i.pick ? "Pick a meal" : i.cooked ? "I ate it" : "Prepare it ›");
      const tagOf = (t, rest) => { const a = el("small", "", `<b style="color:var(--brand-text)">${t}</b>${rest ? " · " + rest : ""}`); a.className = "today-row-label"; return a; };
      const text = (i, withJob) => { const t = el("div", "display:grid;gap:1px;flex:1;min-width:0"), n = el("b", "", i.pick ? "Nothing planned yet" : i.title); n.style.fontSize = "var(--fs-card)"; t.append(withJob ? tagOf(job(i), i.label) : Object.assign(el("small", "", i.label), { className: "today-row-label" }), n); if (i.sub && !i.eaten) t.append(Object.assign(el("small", "", i.past ? i.sub.textContent.replace("Planned · ", "") : i.sub.textContent.replace("Planned · ", "")), { className: "today-row-sub" })); return t; };
      const pic = (i, big) => { const t = (i && i.thumb ? i.thumb : blank).cloneNode(true); if (big) t.style.cssText = "width:64px;height:64px;flex:none"; return t; };
      const line = (i, big) => { const l = el("div", "display:flex;align-items:center;gap:12px"); l.append(pic(i, big)); return l; };
      const answers = (i, main) => (i.past || (way === "K" && i.cooked) ? acts({ ...i, past: true }, false, true) : (() => { const w = el("div", "display:flex;justify-content:flex-end"); w.append(pill(word(i), main, true)); return w; })());
      const asks = way === "L" ? [] : items.filter((i) => i.past || (way === "K" && i.open && i.cooked)), eaten = items.filter((i) => i.eaten), todo = items.filter((i) => !i.eaten && !asks.includes(i)); let filled = false;
      if (asks.length) { const f = asks[0], c = mk("Did you eat it?"), l = line(f, true), t = text(f, false); if (f.cooked) t.lastChild.textContent = "Cooked, ready to eat"; l.append(t); c.append(l, answers(f, true)); filled = true; if (asks[1]) c.append(Object.assign(el("small", "", `Then: ${asks[1].label}`), { className: "today-row-sub" })); out.push(c); }
      if (way === "L" && todo.length) { const f = todo[0], c = mk(""), n = el("small", "font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--brand-text)", "Now"), l = line(f, true); l.append(text(f, true)); c.append(n, l, answers(f, true)); filled = true; out.push(c); }
      if (todo.length) { const c = mk("To do"); todo.forEach((i, k) => { const open1 = way === "J" && k === 0, now = way === "L" && k === 0; const bx = el("div", "display:grid;gap:8px;" + box + (now ? ";border:2px solid var(--brand);padding:9px 11px" : "")), l = line(i, open1); l.append(text(i, true)); bx.append(l);
          if (open1) { const w = el("div", "display:flex;justify-content:flex-end"); w.append(pill(word(i), !filled, true)); filled = true; bx.append(w); } else if (now) l.append(el("span", "flex:none;font-weight:800;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--brand-text)", "Now")); else if (chev) l.append(chev.cloneNode(true)); c.append(bx); });
        const bx = el("div", "display:flex;align-items:center;gap:12px;" + box), t = el("div", "display:grid;gap:1px;flex:1"); const n = el("b", "", "Shopping list"); n.style.fontSize = "var(--fs-card)"; t.append(tagOf("To buy"), n); bx.append(pic(null), t); if (chev) bx.append(chev.cloneNode(true)); c.append(bx); out.push(c); }
      if (eaten.length) { const c = mk("Eaten"); eaten.forEach((i) => { const bx = el("div", "display:flex;align-items:center;gap:12px;" + box), t = text(i, false); const st = el("small", "", i.sub.textContent.replace(/^\s*/, "").replace("Eaten · ", "")); st.className = "today-row-sub"; t.append(st); bx.append(pic(i), t, circle(true)); c.append(bx); }); out.push(c); }
      sec.replaceWith(...out); }
    document.querySelectorAll(".x-new").forEach((e) => { e.style.outline = "3px solid #2a72d9"; e.style.outlineOffset = e.classList.contains("today-row") ? "2px" : "-3px"; });
  }, way);
  const WAYS = (process.env.WAYS || "J,K,L").split(",");
  const p = await open("en", 390, "2026-11-15T12:30:00+01:00"); const one = async (n, ws = WAYS, pre = "") => { for (const w of ws) { await p.reload(); await p.waitForTimeout(1300); await hide(p); await tab(p, "today"); await draw(p, w); await shot(p, `n-${w}${pre}${n}`, true); } await p.reload(); await p.waitForTimeout(1300); await hide(p); await tab(p, "today"); };
  await tab(p, "today"); await one(1);
  await p.locator(".today-row").filter({ hasText: "Skyr" }).getByRole("button", { name: /I ate it/ }).click(); await p.waitForTimeout(900); await one(1, ["L"], "b");
  await trow(p).click(); await p.waitForTimeout(900);
  await p.locator(".rq-slot").evaluate((c) => { const row = c.querySelector(".button-row"), pr = row.querySelector(".pill-primary"); if (pr) { pr.classList.remove("pill-primary"); pr.style.order = 9; } const w = document.createElement("div"); w.style.cssText = "display:flex;justify-content:flex-end"; const b = document.createElement("button"); b.className = "pill pill-primary"; b.style.cssText = "min-height:48px;padding:0 26px;outline:3px solid #2a72d9;outline-offset:2px"; b.textContent = "Prepare it ›"; w.append(b); const links = [...c.children].at(-1); if (links !== row && links.tagName === "SMALL") links.after(w); else row.after(w); }); await shot(p, "n-Kp");
  await p.reload(); await p.waitForTimeout(1300); await hide(p); await tab(p, "today"); await trow(p).click(); await p.waitForTimeout(900);
  await cookTo(p); await p.getByRole("button", { name: /Close/ }).first().click(); await p.waitForTimeout(900); await give(p, "meal:lunch"); await one(2);
  await trow(p).getByRole("button", { name: /Go on/ }).click(); await p.waitForTimeout(900); await CE.toEnd(p); await p.locator(".cook-to-eat").click(); await p.waitForTimeout(1300); await hide(p); await one(3);
  await trow(p).getByRole("button", { name: /I ate it/ }).click(); await p.waitForTimeout(1200); await hide(p); await one(4);
  await p.context().close(); fs.writeFileSync(`${R}/sizes.json`, JSON.stringify(sizes)); await h.end(); })().catch((e) => { console.log("ERR", e.stack); process.exit(1); });
