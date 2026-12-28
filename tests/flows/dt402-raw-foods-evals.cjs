// DT402 step 1 (0.4.29 and 0.4.30, board Stories352, row 8, AC14 to AC18): ten meals on Menu, Evals, raw foods. The AI is a stand-in here: the
// real answers come only from Preview.
const fs = require("node:fs"), path = require("node:path"), start = require("./plate157.cjs");
const CASES = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../evals/raw-foods-cases.json"), "utf8")).cases;
(async () => { const h = await start("3702"), ok = (c, m) => { console.log(c ? "ok  " : "FAIL", m); if (!c) process.exitCode = 1; };
  const p = await h.open({ foods: [] }), errs = []; p.on("pageerror", (e) => errs.push(e.message)); const base = new URL(p.url()).origin, asked = []; let broken = false;
  await p.route("**/api/raw-foods", (r) => { const b = r.request().postDataJSON(); asked.push(b); const c = CASES.find((x) => x.title === b.title);
    if (broken) return r.fulfill({ status: 502, contentType: "application/json", body: JSON.stringify({ error: "Chef Mealan could not write the raw foods now." }) });
    const NAME = { R01: ["Wheat flour", "Beef mince, raw", "Potatoes, raw"], R02: ["Chicken breast, raw", "Rice, dry", "Broccoli, raw"], R03: ["Salmon, raw", "Potatoes, raw", "Lettuce"], R04: ["Spaghetti, dry", "Beef mince, raw"], R05: ["Pork loin, raw", "Potatoes, raw"], R06: ["Lentils, dry"], R07: ["Eggs", "Wholegrain flour"], R10: ["Beef mince, raw", "Wheat flour", "", "Red peppers, raw"] };
    // the stand-in: the middle of each range, with the energy the cooked food had; the schnitzel is wrong on purpose
    return r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ foods: c.foods.map((f, i) => { if (!f.cooked) return { n: i + 1, kind: f.label ? "bought" : "raw", raw: [] }; const g = c.id === "R05" && i === 0 ? 40 : Math.round((f.weigh.min + f.weigh.max) / 2); return { n: i + 1, kind: "cooked", start: f.ready ? "ready" : "make", raw: [{ name: NAME[c.id][i], grams: g, calories: Math.min(900, (f.kcal * f.grams) / g), protein: 10, fats: 5, carbs: 5, fiber: 1 }] }; }) }) }); });
  const evals = async () => { await p.goto(base + "/menu/evals"); await p.waitForTimeout(1300); await p.getByRole("button", { name: /^raw foods$/ }).click(); await p.waitForTimeout(400); };
  const st = () => p.locator(".eval-status").allTextContents(), line = async () => ((await p.locator(".eval-passed").allTextContents())[0] ?? "");
  await evals(); ok((await st()).length === 10 && (await st()).every((s) => s === "not run") && await line() === "", "AC14: raw foods has ten meals, none run yet");
  await p.getByRole("button", { name: /Run 10/ }).click(); await p.waitForTimeout(3000); let s = await st();
  ok(asked.length === 10 && s.filter((x) => /checks pass/.test(x)).length === 9 && /check failed/.test(s[4]), "AC14, AC15: ten answers; nine checks pass, the wrong schnitzel says check failed: " + s.join(" | "));
  ok(asked[8].items[0].label === true && asked[0].items.every((i) => i.label === undefined && i.name && i.grams), "AC2: a food with a label is sent as bought; nothing says where the meal is from: " + JSON.stringify(asked[0]));
  await p.locator(".eval-head").first().click(); await p.waitForTimeout(300); let body = (await p.locator(".eval-body").innerText()).replace(/\s+/g, " ");
  ok(/The meal: Burger bun 80 g; Beef patty, grilled 150 g; French fries 150 g\./.test(body) && /Beef patty, grilled, 150 g: Beef mince, raw 208 g/.test(body) && /Burger bun, 80 g: Wheat flour 55 g\. Starts on It's ready/.test(body) && !/Beef mince, raw 208 g\. Starts/.test(body), "AC15, AC18: the meal and what he wrote, also for the bun: " + body.slice(0, 330));
  ok((await p.locator(".eval-checks li.ok").count()) === 6, "AC15: six checks, all right");
  await p.getByRole("button", { name: /^Pass$/ }).click(); await p.waitForTimeout(300); ok(/1 of 10\. 9 left to judge/.test(await line()), "AC16: " + await line());
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/dt402-one.png`, fullPage: true });
  for (let i = 1; i < 10; i++) { await p.locator(".eval-head").nth(i).click(); await p.waitForTimeout(150); await p.getByRole("button", { name: i === 4 ? /^Fail$/ : /^Pass$/ }).click(); await p.waitForTimeout(120); }
  ok(/9 of 10\. That is enough for the offer in Recipe builder\./.test(await line()), "AC16: " + await line());
  await evals(); s = await st(); ok(/9 of 10/.test(await line()) && /you: pass/.test(s[0]) && /you: fail/.test(s[4]), "AC16: closed and opened, my answers are there");
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/dt402-all.png`, fullPage: true });
  const fit = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1); ok(fit, "nothing is wider than the phone");
  // a new answer is judged again; the old Pass does not count for it. And no answer says so
  await p.locator(".eval-head").first().click(); await p.waitForTimeout(200); await p.locator(".eval-body").getByRole("button", { name: /^Run$/ }).click(); await p.waitForTimeout(700); s = await st(); ok(!/you:/.test(s[0]) && /8 of 10\. 1 left to judge/.test(await line()), "AC16: a new answer has to be judged again: " + await line());
  broken = true; await p.locator(".eval-body").getByRole("button", { name: /^Run$/ }).click(); await p.waitForTimeout(700); body = await p.locator(".eval-body").innerText(); ok(/could not write the raw foods now/.test(body) && /check failed/.test((await st())[0]), "no answer: it says so, and it is no pass");
  // AC18: answers and marks of 0.4.29 (no rule kept). The three meals with bread are asked again, the seven others keep their mark
  broken = false; await p.evaluate(() => { const k = Object.keys(localStorage).find((k) => { try { return JSON.parse(localStorage.getItem(k))?.R02?.output; } catch { return false; } }), s = JSON.parse(localStorage.getItem(k)); for (const id in s) { delete s[id].output.rule; delete s[id].output.error; s[id].label = id === "R05" ? "fail" : "pass"; } localStorage.setItem(k, JSON.stringify(s)); });
  await evals(); s = await st(); ok([0, 6, 9].every((i) => s[i] === "not run") && s.filter((x) => /you: pass/.test(x)).length === 6 && /you: fail/.test(s[4]) && /6 of 10\. 3 left to judge/.test(await line()), "AC18: with the answers of 0.4.29, three meals say not run, seven keep their mark: " + await line());
  const before = asked.length; ok(/Run 3$/.test((await p.getByRole("button", { name: /Run \d+/ }).innerText()).trim()), "AC18: Run asks only the three"); await p.getByRole("button", { name: /Run 3/ }).click(); await p.waitForTimeout(1500); s = await st();
  ok(asked.length === before + 3 && s.filter((x) => /you: pass/.test(x)).length === 6 && [0, 6, 9].every((i) => s[i] === "checks pass") && /Run 10/.test(await p.getByRole("button", { name: /Run \d+/ }).innerText()), "AC18: three new answers, the seven marks stay: " + s.join(" | "));
  if (process.env.SHOTS) await p.screenshot({ path: `${process.env.SHOTS}/dt402-three.png`, fullPage: true });
  // AC17: nothing for users: Make a recipe asks nothing
  const n = asked.length; await p.goto(base + "/plate"); await p.waitForTimeout(1200); await p.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")), f = { ...s.foods[0] }; s.items = [{ id: "z1", food: { ...f, id: "zp", name: "Beef patty, grilled" }, grams: 150, locked: false }]; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s)); }); await p.reload(); await p.waitForTimeout(1500);
  await p.locator(".recipe-row").first().click(); await p.waitForTimeout(1500); ok(/Recipe builder/.test(await p.locator(".topbar").innerText()) && asked.length === n && !/start from these foods/.test(await p.locator("main").innerText()), "AC17: Make a recipe is as in 0.4.28: no question to the AI, no offer");
  // the real server: only with a key, and never without the foods
  const bare = await fetch(base + "/api/raw-foods", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }); ok(bare.status >= 400, "the server answers nothing without foods or a key: " + bare.status);
  ok(!errs.length, "no errors on the page " + errs.join(" ")); await h.end?.(); process.exit(process.exitCode ?? 0); })().catch((e) => { console.log("FAIL", e.message); process.exit(1); });
