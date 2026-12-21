// 0.3.157 (DT311, board Stories246; Coach Milan, Go 18 November 11:14), changed by the story: Empty plate stands in the row above the foods, not at the top of the plate card.
// Changed by DT364 A (0.3.218; Coach Milan 4 December 14:07, Go): an empty plate's grey PD card has + Add a food to see its PD and numbers, so the first food is added from its own row's + Add.
// Changed by DT385 (0.4.20, board Stories340; product model 3.10): the line under the plate's name says what the Plate is for (AC19): two sentences, two lines at the most.

const { chromium } = require("playwright");
const { spawn } = require("node:child_process");
const fs = require("node:fs");
const seed = JSON.parse(fs.readFileSync(require("node:path").resolve(__dirname, "seed.json"), "utf8"));
seed.items = [];
(async () => {
  const server = spawn(process.execPath, ["dist/server.cjs"], { cwd: require("node:path").resolve(__dirname, "../.."), env: { ...process.env, NODE_ENV: "production", PORT: "3121", GEMINI_API_KEY: "" }, stdio: ["ignore", "pipe", "pipe"] });
  await new Promise((r) => { server.stdout.on("data", (d) => { if (String(d).includes("ready")) r(); }); setTimeout(r, 6000); });
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
  const page = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = [];
  page.on("pageerror", (e) => errs.push("PAGEERROR " + e.message));
  await page.addInitScript((s) => {
    if (!localStorage.getItem("seeded")) {
      localStorage.setItem("platemate-pilot-v1", JSON.stringify(s));
      localStorage.setItem("chefmealan-goal", JSON.stringify({ band: "recomp", setBy: "you", setAt: new Date().toISOString(), source: "quick" }));
      localStorage.setItem("chefmealan-personal", JSON.stringify({ sex: "male", birthYear: 1981, heightCm: 182, weightKg: 95, activity: "moderate", dayMode: "follow", pdUnit: "pct" }));
      localStorage.setItem("seeded", "1");
    }
  }, seed);
  await require("./adult.cjs")(page);
  await page.goto("http://127.0.0.1:3121/");
  await page.waitForTimeout(800);
  const shot = async (n) => page.screenshot({ path: `/tmp/f2-${n}.png`, fullPage: true });
  const click = async (text) => { await page.getByRole("button", { name: text }).first().click({ timeout: 4000 }); await page.waitForTimeout(400); };
  const step = async (name, fn) => { try { await fn(); console.log("ok  ", name); } catch (e) { console.log("FAIL", name, "->", e.message.split("\n")[0]); await shot("fail-" + name.replace(/\W+/g, "_")); } };
  await step("plate", async () => { await require("./chef.cjs").toPlate(page); await page.waitForTimeout(400); });
  await step("add first food", async () => { await page.locator(".row-food").first().getByRole("button", { name: /Add/ }).click(); await page.waitForTimeout(300); });
  await step("add second food", async () => { await (await require("./more.cjs")(page)).fill("Rice"); await page.waitForTimeout(300); await page.locator(".add-more .row-food").first().getByRole("button", { name: /Add/ }).click(); await page.waitForTimeout(300); }); // DT308 Release 2 (0.3.155): under + Add more to your plate
  await shot("1-plate");
  console.log("items in state:", await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).items.length));
  // Changed by DT372 (0.4.6, board Stories324, AC4 and AC14): with foods on the plate the box Add foods starts with the two
  // ways (no tiles); Empty plate stands alone at the end of the card, apart from the box, and asks Sure? Empty it
  await step("one line in, two ways in", async () => {
    const sub = page.locator(".step-head p, .step-head small").first();
    const box = await sub.boundingBox(); if (!box || box.height > 46 || (await sub.innerText()).trim() !== "What you eat now. Changes count for this meal only.") throw new Error("the sub line: " + (box && box.height) + " " + (await sub.innerText()));
    const ways = (await page.locator(".add-more .add-ways .pill").allTextContents()).map((x) => x.trim()); if (ways.join(" | ") !== "Photo of a meal or a pack | From my past meals") throw new Error("ways: " + ways.join(" | "));
    if (!/Empty plate/.test(await page.locator(".plate-card .plate-empty-end").textContent()) || /Empty plate/.test(await page.locator(".plate-card .card-top").textContent())) throw new Error("Empty plate is not at the end of the card (DT372)");
  });
  await step("empty plate asks twice, then empties", async () => {
    await click(/Empty plate/i); await click(/Sure\? Empty it/i);
    const n = await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).items.length); if (n !== 0) throw new Error("items left: " + n);
    if (await page.getByRole("button", { name: /Empty plate/ }).count() !== 0) throw new Error("Empty plate still shown on an empty plate");
  });
  await step("add first food again", async () => { await page.locator(".row-food").first().getByRole("button", { name: /Add/ }).click(); await page.waitForTimeout(300); });
  await step("add second food again", async () => { await (await require("./more.cjs")(page)).fill("Oats"); await page.waitForTimeout(300); await page.locator(".add-more .row-food").first().getByRole("button", { name: /Add/ }).click(); await page.waitForTimeout(300); });
  await step("moment afterwork", async () => { await require("./line.cjs")(page); await click(/Afterwork event/i); await require("./close-meal.cjs")(page); }); // DT371: the sheet closes before the plate's buttons
  await step("ask", () => click(/^(Fit to my target|Make it an? \w+)$/i));
  await shot("2-recipe");
  // 0.2.88 (DT93, DT94): Fit works in place on the Plate
  // JOURNEY INVARIANT, changed by DT312 (0.3.201, board DT312; Coach Milan, Go 28 November 2026, 22:19; the three ways go, 27
  // November 15:44): after Fit the Plate ends with its one main step, Prepare it › or Eat it ›. There is no way to pick, no
  // Make page and no Eat page. A plate to cook goes through the one cook, which asks for the meal's photo and how the cooking
  // went and ends with Cooked ›. On Today the meal waits; I ate it › logs it at once (which meal, when none was set); then
  // How was it? › on its card asks how much was eaten and how it tasted, with Save in My recipes, saved.
  const CE = require("./cook-eat.cjs");
  // Changed by DT371 (0.4.5, board Stories323): a plate ready to eat has no main step; the pencil eats it in its meal (CE.ate),
  // so it does not wait on Today. A plate to cook keeps Prepare it ›, and waits on Today after the cook as before.
  let where = null;
  await step("the Plate's main step", async () => {
    if (await page.getByRole("button", { name: /^Prepare it$|Lock the recipe/ }).count()) throw new Error("the old Prepare it is still on the Plate"); // DT346: Prepare it › is the main step
    where = await CE.start(page);
    if (await page.locator(".way").count() || /How do you want to eat it/.test(await page.locator("body").innerText())) throw new Error("the ways to eat it are still asked");
    if (await page.locator(".phase-bar").count()) throw new Error("the Prep, Make, Eat bar is still there");
    if (where === "cook") { await CE.toEnd(page); if (!/How did the cooking go\?/.test(await page.locator(".cook-mode").innerText())) throw new Error("How did the cooking go? is missing on the cook's last screen"); await CE.cooked(page); }
  });
  if (where !== "plate") await step("the meal waits on Today", async () => { if (!/Ready to eat|Cooked, ready to eat/.test(await page.locator("body").innerText())) throw new Error("Today does not say the meal is ready to eat"); if ((await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).feedback.length)) !== 0) throw new Error("it was logged before I ate it"); });
  await step("I ate it", async () => { await CE.ate(page); if ((await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).feedback.filter((f) => f.status === "eaten").length)) !== 1) throw new Error("the meal is not logged"); });
  await step("How was it?", async () => { await CE.how(page, { open: true }); if ((await page.locator(".pm-form-title").innerText()).trim() !== "How was it?") throw new Error("the meal's page does not ask How was it?"); if (!/How much did you eat\?/.test(await page.locator(".pm-form").innerText()) || !/Save in My recipes/.test(await page.locator(".pm-form").innerText())) throw new Error("how much, or Save in My recipes, is missing"); });
  await step("rate", () => page.locator(".pm-form").getByRole("button", { name: "DaaM good", exact: true }).click());
  await step("save in My recipes", () => page.locator(".pm-keep").getByRole("button", { name: "Yes, save it" }).click());
  await step("save", async () => { await page.locator(".pm-save-changes").click(); await page.waitForTimeout(900); const st = await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1"))); if (st.meals.length !== 1 || !st.feedback[0].taste || st.feedback[0].recipeId !== st.meals[0].id) throw new Error("not saved: " + st.meals.length + " recipes"); });
  console.log("feedback:", JSON.stringify(await page.evaluate(() => JSON.parse(localStorage.getItem("platemate-pilot-v1")).feedback.map((f) => [f.meal.title, f.moment, f.dayType, f.meal.items.length]))));
  console.log(errs.join("\n") || "no page errors");
  await b.close(); server.kill();
})();
