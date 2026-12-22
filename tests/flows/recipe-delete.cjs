// Deleting a recipe (0.2.22, canvas board Parts02, IM22 to IM22c; Milan 17 October 2026, 14:28 and 14:34). Delete recipe says
// what goes, what others still see, and what stays, before anything goes. Ticked: the Members share is taken back and the
// live page goes down with its content. Unticked: the page stays live. The foods stay: a food holds nothing personal.
// Changed by DT372 (0.4.6, board Stories324): the tiles Recipe photo and Recipe link left the Plate; the recipe comes in from the Chef, A recipe, is read on Recipes and saved, then Put it on the Plate (recipe-in.cjs).
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): Delete recipe is in Recipe builder, on Done's row (AC13): Chef Mealan's line asks, with the bin and how to bring it back, in the place of the card with its counts and ticks. A recipe shared with members and live on chefmealan.com is taken back and taken down with it, as both ticks were on by default; a tick to keep the page is gone. Recipes shows it gone with no other message.
const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../..");
const seed = JSON.parse(fs.readFileSync(path.join(ROOT, "tests/flows/seed.json"), "utf8"));
seed.items = []; seed.meals = []; seed.feedback = [];
seed.goals = { ...seed.goals, calories: 2800, protein: 180, fats: 93, carbs: 300 };
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
const it = (name, written, grams, role, calories, protein, part) => ({ name, written, grams, how: "recipe", role, calories, protein, fats: 5, carbs: 5, optional: false, part });
const cake = { recipe: { title: "Protein cheesecake", source: "@highproteinbakes on Instagram", servings: 8, servingsUnit: "slices", servingsHow: "recipe", stated: null, steps: ["Crush the biscuits and mix with the melted butter.", "Beat the filling and bake for 45 minutes."], items: [
  it("Digestive biscuits", "120g", 120, "base", 480, 7, "Base"), it("Butter", "40g", 40, "fat", 740, 0.7, "Base"), it("Low-fat quark", "500g", 500, "dairy", 67, 12, "Filling"), it("Vanilla whey protein powder", "30g", 30, "protein", 390, 78, "Filling")] } };
const cookie = { recipe: { title: "Choc chip cookie", source: "@christopherkaiyu on Instagram", servings: 2, servingsUnit: "cookies", servingsHow: "recipe", stated: null, steps: [], items: [
  it("Light butter", "35g", 35, "fat", 360, 1, ""), it("Egg", "50g", 50, "protein", 143, 12.6, ""), it("Casein protein powder", "25g", 25, "protein", 360, 80, "")] } };
const U = "http://127.0.0.1:3214";
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: ROOT, env: { ...process.env, NODE_ENV: "production", PORT: "3214", GEMINI_API_KEY: "" }, stdio: "ignore" });
  process.on("exit", () => { try { server.kill(); } catch {} });
  for (let i = 0; i < 60; i++) { try { await fetch(U + "/"); break; } catch { await new Promise((r) => setTimeout(r, 500)); } }
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const fails = []; const ok = (c, m) => { console.log((c ? "ok   " : "FAIL ") + m); if (!c) fails.push(m); };
  const errs = [];
  const ctx = await b.newContext({ viewport: { width: 390, height: 1600 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage(); page.on("pageerror", (e) => errs.push(e.message));
  await page.clock.setFixedTime(new Date("2026-10-17T14:50:00"));
  await page.addInitScript((s) => { if (localStorage.getItem("seeded")) return; localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
    localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "maintain", setBy: "you", setAt: "2026-10-01T08:00:00Z", source: "exact" }));
    localStorage.setItem("chefmealan-personal", JSON.stringify({ dayMode: "same", sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, kitchens: ["Italian"], plan: Array(7).fill({ work: true, kind: "rest" }), lifestyle: { weekdays: "work", hours: "fixed", move: "sitting", meals: 3 } }));
    localStorage.setItem("chefmealan-safety", JSON.stringify({ situations: [], flags: [], allergies: [], none: true, adultAt: "2026-10-06T09:00:00Z", consentBodyAt: "2026-10-06T09:00:00Z", declaredAt: "2026-10-06T09:00:00Z" }));
    localStorage.setItem("chefmealan-unlogged", JSON.stringify({}));
    localStorage.setItem("chefmealan-coach", "1");
    localStorage.setItem("seeded", "1"); }, seed);
  await require("./adult.cjs")(page);
  await page.route("**/api/cover", (r) => r.fulfill({ status: 503, contentType: "application/json", body: "{}" }));
  const text = (sel) => page.locator(sel).first().textContent().then((t) => t.replace(/\s+/g, " "));
  const stateOf = () => page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")));
  const readIn = async (rd) => {
    await page.route("**/api/recipe/read", (r) => r.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(rd) }));
    await page.goto(U + "/plate"); await page.waitForTimeout(1300);
    await require("./recipe-in.cjs")(page, { files: [{ name: "a.png", mimeType: "image/png", buffer: PNG }], read: true });
    await require("./recipe-in.cjs").toPlate(page); await page.waitForTimeout(1300);
    await page.unroute("**/api/recipe/read");
  };
  const openRecipe = async (title) => { await page.locator("nav button").filter({ hasText: "Recipes" }).click(); await page.waitForTimeout(800); await page.getByText(title, { exact: true }).last().click(); await page.waitForTimeout(900); };
  const publish = async () => {
    await page.locator(".rq-pub").getByRole("button", { name: "Publish", exact: true }).click(); await page.waitForTimeout(600);
    await page.locator(".publish-sheet").getByRole("button", { name: "Publish", exact: true }).click(); await page.waitForTimeout(1200);
    await page.locator(".publish-sheet").getByRole("button", { name: "Close" }).click(); await page.waitForTimeout(600);
  };
  const shot = async (name) => { if (!process.env.SHOTS) return; await page.evaluate(() => document.querySelectorAll(".chat-fab, .bottom-nav, .toast").forEach((x) => (x.style.display = "none"))); await page.locator(name === "im22c" ? ".dl-done" : ".dl-card").screenshot({ path: path.join(process.env.SHOTS, `${name}.png`) }); await page.evaluate(() => document.querySelectorAll(".chat-fab, .bottom-nav").forEach((x) => (x.style.display = ""))); };

  // IM22: the cheesecake, shared with members and live on chefmealan.com
  await readIn(cake);
  await openRecipe("Protein cheesecake");
  await page.getByRole("button", { name: "Share with members" }).click(); await page.waitForTimeout(900);
  ok(/Shared/.test(await text(".mb-share")), "The cheesecake is shared with members");
  await publish();
  const slug = (await page.evaluate(() => fetch("/api/my-recipes").then((r) => r.json()))).recipes.find((r) => r.title === "Protein cheesecake")?.slug;
  ok(Boolean(slug) && (await page.evaluate((s) => fetch(`/api/recipes/${s}`).then((r) => r.status), slug)) === 200, `The page is live at /r/${slug}`);
  const before = await stateOf();
  const meal = before.meals.find((m) => m.title === "Protein cheesecake");
  const used = before.foods.filter((f) => meal.items.some((i) => i.food.id === f.id)).length;
  const E = require("./edit-on-plate.cjs"), ask = async () => { await E.edit(page); await page.locator(".rb-delete").click(); await page.waitForTimeout(400); };
  ok(await page.getByRole("button", { name: "Delete recipe" }).count() === 0, "DT385 AC11: the recipe's page has no Delete recipe");
  await ask(); const card = await text(".rb-del-ask");
  ok(/Delete this recipe\?/.test(card) && /It stays in the bin for 30 days, with its photos\. To bring it back: Menu, then Bin, then Restore\./.test(card), "IM22, DT359, changed by DT385 AC13: the line asks, says the bin's 30 days and how to bring it back: " + card);
  await page.locator(".rb-del-x").click(); await page.waitForTimeout(300);
  ok(await page.locator(".rb-del-ask").count() === 0 && (await stateOf()).meals.some((m) => m.title === "Protein cheesecake"), "The ✕: nothing goes");
  await page.locator(".rb-delete").click(); await page.waitForTimeout(300);
  await page.locator(".rb-del-it").click(); await page.waitForTimeout(2200);
  ok(await page.locator(".dl-done").count() === 0 && !/is deleted/.test(await text("main")), "DT385 AC13: Recipes shows it gone with no other message");
  const after = await stateOf();
  ok(!after.meals.some((m) => m.title === "Protein cheesecake"), "The recipe is gone");
  // DT358 (0.3.204, board DT358, AC6): a recipe deleted with its button is written down as deleted by hand; only such a
  // record gets a deleted note in the account
  const byHand = await page.evaluate(() => JSON.parse(localStorage.getItem("chefmealan-by-hand") || "{}"));
  ok(Object.keys(byHand).includes(`recipes/${meal.id}`) && !Object.keys(byHand).some((k) => k.startsWith("foods/")), `DT358 AC6: the deleted recipe is written down as deleted by hand, and no food is (${Object.keys(byHand).join(", ")})`);
  ok(after.foods.length === before.foods.length && meal.items.every((i) => after.foods.some((f) => f.id === i.food.id)), "The foods stay");
  const members = await page.evaluate(() => fetch("/api/members").then((r) => r.json()));
  ok(!members.recipes.some((r) => r.title === "Protein cheesecake"), "Members: taken back");
  const gone = await page.evaluate((s) => fetch(`/api/recipes/${s}`).then(async (r) => ({ status: r.status, body: await r.json() })), slug);
  ok(gone.status === 410 && gone.body.title === "Protein cheesecake", "chefmealan.com: the link says it was taken down");
  const mine = await page.evaluate(() => fetch("/api/my-recipes").then((r) => r.json()));
  const rec = mine.recipes.find((r) => r.slug === slug);
  ok(rec && !rec.items && !rec.steps && !rec.mealId, "chefmealan.com: the page's content is gone, only the address and the name stay");
  const html = await page.evaluate((s) => fetch(`/r/${s}`).then((r) => r.status), slug);
  ok(html === 410, "The page itself says taken down");

  // IM22b: the cookie, only yours: no ticks. Then live, with the page kept: the page stays live
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem("platemate-pilot-v1")); localStorage.setItem("platemate-pilot-v1", JSON.stringify({ ...s, items: [], title: "", portion: null, fromRecipe: undefined, optional: undefined, leftOut: undefined })); localStorage.removeItem("chefmealan-planned"); }); // DT385: and Dinner is free for the next one
  await page.setExtraHTTPHeaders({ "X-Forwarded-For": "10.50.1.2" }); // the server answers only so many requests a minute from one place
  await readIn(cookie);
  await openRecipe("Choc chip cookie");
  await ask(); await page.locator(".rb-del-x").click(); await page.waitForTimeout(200); await E.save(page);
  await publish();
  const slug2 = (await page.evaluate(() => fetch("/api/my-recipes").then((r) => r.json()))).recipes.find((r) => r.title === "Choc chip cookie")?.slug;
  await ask(); await page.locator(".rb-del-it").click(); await page.waitForTimeout(2200);
  ok(!(await stateOf()).meals.some((m) => m.title === "Choc chip cookie") && (await page.evaluate((s) => fetch(`/api/recipes/${s}`).then((r) => r.status), slug2)) === 410, "Live, not shared: deleted, and its live page is down");
  await page.reload(); await page.waitForTimeout(1300);
  ok(!/could not be read/.test(await text("main")), "The stored data reads back after deleting");
  ok(errs.length === 0, `No page errors${errs.length ? `: ${errs.join(" | ")}` : ""}`);
  await b.close(); server.kill();
  if (fails.length) { console.log(`\n${fails.length} failed`); process.exit(1); }
  console.log("\nall passed");
})().catch((e) => { console.error(e); process.exit(1); });
