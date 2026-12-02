// Board B152 (Coach Milan 2 December 2026, 09:58: A). A whole dish on the Plate, then a photo of one portion of it: the read's
// foods land on top of the dish's, so a food is there twice. 52-1 to 52-4: main, 0.3.215, this repo built. 52-5 to 52-8: the
// new flow, drawn into the real pages in the browser. The read is answered by the page (no AI), as in tests/flows/plate-ask.cjs.
// CHROME=/usr/bin/google-chrome when Playwright has no browser of its own. ONLY=52-1,52-5 runs some.
const path = require("node:path"), fs = require("node:fs"), { spawn } = require("node:child_process");
const ROOT = path.resolve(__dirname, "../.."); const { chromium } = require(path.resolve(ROOT, "node_modules/playwright"));
const R = process.env.BOARDS_SHOTS || "/home/claude/boards/rs152"; fs.mkdirSync(R, { recursive: true });
const ONLY = (process.env.ONLY || "").split(",").filter(Boolean);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const PORT = process.env.PORT || "3793";
const OUT = "outline:3px solid #2a72d9;outline-offset:3px;border-radius:12px";
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8"));
seed.items = []; seed.meals = []; seed.feedback = []; seed.goals = { ...seed.goals, calories: 2750, protein: 180, fats: 90, carbs: 300 };
const PLATE = fs.readFileSync(path.join(ROOT, "tests/flows/plate.jpg"));
const F = (n, g, kcal, p, f, c, fi, x = {}) => ({ name: n, grams: g, low: Math.round(g * 0.75), high: Math.round(g * 1.3), calories: kcal, protein: p, fats: f, carbs: c, fiber: fi, confidence: "medium", ...x });
// one portion of the dish, as a read would say it; READ2 has a salad on the side too
const READ = { dish: "Prawn fusilli in tomato sauce", foods: [F("Prawns", 50, 99, 24, 0.3, 0.2, 0), F("Tomato passata", 80, 38, 1.6, 0.2, 7, 1.5), F("Olive oil", 8, 884, 0, 100, 0, 0), F("Pasta, cooked", 220, 158, 5.8, 0.9, 31, 1.8)], unsure: null };
const READ2 = { ...READ, foods: [...READ.foods, F("Mixed salad, dressed", 90, 60, 1.2, 4.5, 3.5, 1.5)] };
(async () => {
  const s = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT, GEMINI_API_KEY: "" }, stdio: "ignore" });
  for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${PORT}/`); break; } catch { await sleep(500); } }
  const b = await chromium.launch({ ...(process.env.CHROME ? { executablePath: process.env.CHROME } : {}), args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"] }); let ip = 0;
  const open = async (read = READ) => { const ctx = await b.newContext({ viewport: { width: 390, height: 900 }, deviceScaleFactor: 2, timezoneId: "Europe/Berlin", locale: "en-GB", permissions: ["camera"] });
    const p = await ctx.newPage(); p.setDefaultTimeout(8000); await p.setExtraHTTPHeaders({ "X-Forwarded-For": `10.52.0.${++ip}` });
    await p.clock.setFixedTime(new Date("2026-12-01T18:30:00+01:00"));
    await p.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "exact" }));
      localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "female", birthYear: 1990, heightCm: 168, weightKg: 64, kitchens: ["Balkan", "Italian"], plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: "active" }));
      localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z", aiConsentAt: "2026-10-06T09:00:00Z" }));
      localStorage.setItem("seeded", "1"); }, seed);
    await require(path.resolve(ROOT, "tests/flows/adult.cjs"))(p);
    await p.route("**/api/plate-photo", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(read) }));
    await p.route("**/api/dish", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ makesIt: true, why: "A pasta dish.", around: "", better_as: "" }) }));
    await p.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
    await p.route("**/api/members/foods**", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true, foods: [] }) }));
    await p.goto(`http://127.0.0.1:${PORT}/plate`); await sleep(1800); return p; };
  // the dish she builds: the whole recipe's foods, from the reference table
  const dish = (p) => p.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1"));
    const mk = (id, name, kcal, pr, fa, ca, fi, refId) => ({ id: "f-" + id, name, brand: "", basis: "100g", refId, calories: kcal, protein: pr, fats: fa, carbs: ca, fiber: fi, source: "Reference table", notes: "", reviewedAt: "2026-09-25T00:00:00.000Z", readyToEat: false });
    const fs = [mk("shrimp", "Shrimp, raw", 85, 20, 0.5, 0, 0, "shrimp"), mk("passata", "Tomato passata", 38, 1.6, 0.2, 6, 1.5, "tomato-passata"), mk("oil", "Olive oil", 884, 0, 100, 0, 0, "olive-oil"), mk("pasta", "Pasta, dry", 371, 13, 1.5, 72, 3, "pasta-dry")];
    s.foods = [...s.foods.filter((f) => !fs.some((x) => x.id === f.id)), ...fs];
    s.items = [["shrimp", 700], ["passata", 500], ["oil", 50], ["pasta", 500]].map(([k, g], i) => ({ id: "d" + i, food: fs.find((f) => f.id === "f-" + k), grams: g, locked: false }));
    s.title = "Prawn fusilli"; s.photo = undefined; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); });
  const reload = async (p) => { await p.reload(); await sleep(1800); };
  const camera = async (p, hold) => { await (await require(path.resolve(ROOT, "tests/flows/more.cjs"))(p, "mp")).click(); await sleep(1500); await p.locator(".camera-ui input[type=file]").first().setInputFiles({ name: "plate.jpg", mimeType: "image/jpeg", buffer: PLATE }); await sleep(1500);
    if (await p.locator(".cam-analyze").count()) await p.locator(".cam-analyze").click(); await sleep(1500);
    if (!hold && await p.locator(".pa-screen").count()) { await p.getByRole("button", { name: "Read the plate" }).click(); await sleep(2200); } };
  const shot = async (p, name, from, to) => { await p.mouse.move(2, 2); await sleep(350);
    if (!from) { const h = await p.evaluate(() => document.documentElement.scrollHeight); await p.setViewportSize({ width: 390, height: h }); await sleep(400); await p.screenshot({ path: `${R}/${name}.png` }); await p.setViewportSize({ width: 390, height: 900 }); console.log(name, "full", await p.evaluate(() => document.documentElement.scrollHeight)); return; }
    const r = await p.evaluate(([from, to]) => { const fa = document.querySelector(from), te = to ? [...document.querySelectorAll(to)].pop() : null; if (!fa) return null; const a = fa.getBoundingClientRect(), e = (te || fa).getBoundingClientRect();
      return { y: a.top + scrollY - 12, h: e.bottom - a.top + 26 }; }, [from, to]);
    if (!r) { console.log(name, "MISSING", from); return; }
    await p.screenshot({ path: `${R}/${name}.png`, fullPage: true, clip: { x: 0, y: Math.max(0, r.y), width: 390, height: r.h } }); console.log(name, Math.round(r.h)); };
  const marks = async (p, name) => { const m = await p.evaluate(() => { const el = (re) => [...document.querySelectorAll("p, small, div, section")].filter((e) => re.test((e.innerText || "").trim())).sort((a, b) => a.innerText.length - b.innerText.length)[0];
      const sw = el(/^Swipe a food left/), wd = el(/^What do you do with it\?/); const r = (e) => e ? e.getBoundingClientRect() : null;
      return { swipe: r(sw) && r(sw).bottom + scrollY, what: r(wd) && [r(wd).top + scrollY, r(wd).bottom + scrollY] }; });
    const all = fs.existsSync(`${R}/marks.json`) ? JSON.parse(fs.readFileSync(`${R}/marks.json`, "utf8")) : {}; all[name] = m; fs.writeFileSync(`${R}/marks.json`, JSON.stringify(all)); };
  const st = (p) => p.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  const txt = (p, sel) => p.evaluate((sel) => document.querySelector(sel)?.innerText.replace(/\n+/g, " / ").slice(0, 600) ?? "none", sel);
  const run = async (name, f) => { if (ONLY.length && !ONLY.some((o) => name.startsWith(o))) return; try { await f(); } catch (e) { console.log("ERR", name, e.message.slice(0, 300)); } };
  const rows = (p) => p.evaluate(() => [...document.querySelectorAll(".plate-row, .ing-row, li.item")].map((x) => x.innerText.replace(/\s+/g, " ").slice(0, 60)));
  // ================= In main, 0.3.215 =================
  await run("52-1", async () => { const p = await open(); await dish(p); console.log("before", (await st(p)).items.length); await reload(p); { const a = await st(p); console.log("after", a.items.length, a.title, Object.keys(a).join(","), (a.meals||[]).length, JSON.stringify(a.parked||a.kept||null).slice(0,200)); console.log("ls", await p.evaluate(() => Object.keys(localStorage).join(","))); } await shot(p, "52-1a"); await marks(p, "52-1a");
        await camera(p, true); await shot(p, "52-2a");
    await p.getByRole("button", { name: "Read the plate" }).click(); await sleep(2200); await shot(p, "52-3a");
    console.log("ask", await txt(p, "main")); fs.writeFileSync(`${R}/ask.html`, await p.evaluate(() => document.querySelector("main").outerHTML.replace(/<svg[\s\S]*?<\/svg>/g, "<svg/>").replace(/src="data:[^"]+"/g, 'src="D"')));
    await p.getByRole("button", { name: "Add to my plate" }).click(); await sleep(900); await shot(p, "52-4a"); await marks(p, "52-4a");
    const s1 = await st(p); console.log("after add", s1.items.map((i) => i.food.name + " " + i.grams).join(", "), "photo", JSON.stringify(Object.keys(s1.photo || {})));
    fs.writeFileSync(`${R}/after-add.json`, JSON.stringify(s1)); await p.context().close(); });

  // ================= New =================
  // the decision screen, drawn into the real one: same foods found, the portion said, Use the photo for my plate first
  const ASK = (p, x) => p.evaluate(([x, OUT]) => { const m = document.querySelector("main");
    m.querySelector(".warn-box").innerHTML = x.warn; m.querySelector(".warn-box").style.cssText += ";" + OUT;
    const cp = m.querySelector(".plate-ask .chef-line-side p"); cp.textContent = x.chef; cp.closest(".chef-line").style.cssText += ";" + OUT;
    m.querySelector(".pa-ask-q").textContent = x.q; m.querySelector(".pa-ask-q").style.cssText += ";" + OUT;
    const go = m.querySelector(".pa-go"); go.innerHTML = x.btns.map((b, i) => `<button type="button" class="pill${i === 0 ? " pill-primary" : ""}">${b}</button>`).join(""); go.style.cssText += ";flex-direction:column;" + OUT;
    const sm = m.querySelector(".plate-ask > small"); sm.innerHTML = x.small; sm.style.cssText += ";" + OUT; }, [x, OUT]);
  // the photo on the Plate, drawn as Chef Mealan's line with the photo, under the plate's numbers
  const LINE = (p, text) => p.evaluate(([text, OUT]) => { const fit = [...document.querySelectorAll("button")].find((b) => b.innerText.trim() === "Fit to my target");
    const img = JSON.parse(localStorage.getItem("platemate-pilot-v1")).photo?.image || "";
    const d = document.createElement("div"); d.className = "bubble mealan chef-line"; d.style.cssText = "margin:14px 0 4px;" + OUT;
    d.innerHTML = `<span class="bubble-tag tag-chef">CHEF MEALAN</span><div class="chef-line-row"><img class="chef-line-img" alt="your photo" src="${img}"><div class="chef-line-side"><p>${text}</p><button type="button" class="pill pill-small pill-danger-line pa-keep">Remove the photo</button></div></div>`;
    fit.insertAdjacentElement("afterend", d); }, [text, OUT]);
  const SMALL = "Prawn fusilli is saved in My recipes, so nothing is lost.";
  const PORTION = "It looks like one portion: about 500 kcal of its 3,080 kcal, so about 6 portions.";
  await run("52-5", async () => { const p = await open(); await dish(p); await reload(p); await camera(p, false); await sleep(400);
    await ASK(p, { warn: "It already has <b>Prawn fusilli</b>, and your photo shows the same foods. Nothing lands on the plate until you choose.",
      chef: "The photo holds prawns ~50 g, tomato passata ~80 g, olive oil ~8 g and pasta ~220 g. All four are on your plate already. " + PORTION,
      q: "What do you do with the photo?", btns: ["Use the photo for my plate", "Start a new plate"],
      small: `Use the photo: your foods and amounts stay as they are, and the photo goes with your plate. Start a new plate: only the photo's foods. <span class="ask-old-goes">${SMALL}</span>` });
    await shot(p, "52-5a");
    // what Use the photo for my plate does, made in main: Add, then the photo's foods taken off again (the photo stays, joined)
    await p.getByRole("button", { name: "Use the photo for my plate" }).evaluate((b) => b.remove()); await p.evaluate(() => { const g = document.querySelector(".pa-go"); }); await p.context().close(); });
  const plateWithPhoto = async (read, keep) => { const p = await open(read); await dish(p); await reload(p); await camera(p, false); await sleep(400);
    await p.getByRole("button", { name: "Add to my plate" }).click(); await sleep(900);
    await p.evaluate((keep) => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); s.items = s.items.filter((i) => !i.est || keep.some((k) => new RegExp(k, "i").test(i.food.name))); localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); }, keep);
    await reload(p); return p; };
  await run("52-6", async () => { const p = await plateWithPhoto(READ, []);
    console.log("52-6 items", (await st(p)).items.map((i) => i.food.name + " " + i.grams).join(", "));
    await LINE(p, "Your photo is one portion of this plate: about 500 kcal of its 3,080 kcal, so about 6 portions. Save it to My recipes, and the recipe keeps the photo and 6 portions.");
    await shot(p, "52-6a"); await marks(p, "52-6a"); await p.context().close(); });
  await run("52-7", async () => { const p = await open(READ2); await dish(p); await reload(p); await camera(p, false); await sleep(400);
    await ASK(p, { warn: "It already has <b>Prawn fusilli</b>, and your photo shows four of its foods and one new food. Nothing lands on the plate until you choose.",
      chef: "The photo holds prawns ~50 g, tomato passata ~80 g, olive oil ~8 g, pasta ~220 g and mixed salad ~90 g. Four are on your plate already; mixed salad is new. The four look like one portion: about 500 kcal of its 3,080 kcal, so about 6 portions.",
      q: "What do you do with the photo?", btns: ["Use the photo for my plate", "Add to my plate", "Start a new plate"],
      small: `Use the photo: your foods stay as they are. Add to my plate: only mixed salad joins, marked ~. Start a new plate: only the photo's foods. <span class="ask-old-goes">${SMALL}</span>` });
    await shot(p, "52-7a"); await p.context().close(); });
  await run("52-8", async () => { const p = await plateWithPhoto(READ2, ["salad"]);
    console.log("52-8 items", (await st(p)).items.map((i) => i.food.name + " " + i.grams).join(", "));
    await p.evaluate((OUT) => { const r = [...document.querySelectorAll("*")].filter((e) => /Mixed salad/.test(e.innerText || "") && e.getBoundingClientRect().height > 50 && e.getBoundingClientRect().height < 140 && e.getBoundingClientRect().width > 300).pop(); if (r) r.style.cssText += ";" + OUT; }, OUT);
    await LINE(p, "Mixed salad joined your plate, marked ~. The rest of your photo is one portion of this plate: about 500 kcal of its 3,080 kcal, so about 6 portions.");
    await shot(p, "52-8a"); await marks(p, "52-8a"); await p.context().close(); });
  await s.kill(); await b.close();
})();
