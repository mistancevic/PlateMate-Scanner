// B171 (0.3.215, board Stories317; Coach Milan, Go 2 December 2026, 07:45): testers are never named. AC1: the app's tabs
// with the walkthroughs' own test phone (Today, Plate, Recipes, Plan) show no tester's first name. AC7: the Walkthroughs
// page, built from every record kept in docs/qa/runs and the blind runs, reads as before with the invented names, and shows
// no tester's first name. The names are fingerprints only (src/testerNames.ts); this file holds none.
const start = require("./plate157.cjs");
const fs = require("node:fs"), path = require("node:path"), os = require("node:os"), crypto = require("node:crypto");
const { execFileSync } = require("node:child_process");
const ROOT = path.resolve(__dirname, "../..");
const PRINTS = new Set(fs.readFileSync(path.join(ROOT, "src/testerNames.ts"), "utf8").match(/"[0-9a-f]{24}"/g).map((x) => x.slice(1, -1)));
const named = (text) => text.normalize("NFD").replace(/\p{M}+/gu, "").split(/[^\p{L}]+/u).flatMap((r) => r.split(/(?<=\p{Ll})(?=\p{Lu})/u))
  .filter((w) => w && PRINTS.has(crypto.createHash("sha256").update("chefmealan-b171:" + w.toLowerCase()).digest("hex").slice(0, 24))).length;
const PORT = "3591";
(async () => { const h = await start(PORT); const { ok } = h; try {
  ok(PRINTS.size === 7, "the list holds 7 fingerprints: " + PRINTS.size);
  // ---- AC1: the app's tabs
  const p = await h.open({ time: "2026-11-15T12:00:00+01:00" });
  for (const t of ["Today", "Plate", "Recipes", "Plan"]) {
    await h.tab(p, t); const text = await h.body(p);
    ok(text.length > 100 && named(text) === 0, `${t}: no tester's first name on the screen (${text.length} letters read)`);
  }
  // ---- AC7: the Walkthroughs page from every kept record
  const out = path.join(os.tmpdir(), `walkthroughs-${PORT}.html`);
  execFileSync(process.execPath, [path.join(ROOT, "scripts/flows-page.cjs"), out, "blind"], { cwd: ROOT, stdio: "ignore" });
  const w = await h.b.newPage({ viewport: { width: 1200, height: 1600 } });
  await w.goto("file://" + out); await w.waitForTimeout(800);
  const page = ((await w.locator("body").innerText()) || "") + " " + (await w.content());
  ok(/0\.3\.\d+/.test(page) && page.length > 100000, "the Walkthroughs page is built from the kept records: " + page.length + " letters");
  ok(named(page.replace(/data:[^"')\s]+/g, " ").replace(/[A-Za-z0-9+/]{60,}={0,2}/g, " ").replace(/[0-9a-fA-F]{8,}/g, (m) => (/\d/.test(m) ? " " : m))) === 0, "the Walkthroughs page names no tester");
  ok(/Goran's quesadilla/.test(page) && /ivana@example\.com/.test(page), "it reads as before, with the invented names and the example address");
  await w.close();
} catch (e) { ok(false, "no error: " + e.message); } await h.end(); })();
