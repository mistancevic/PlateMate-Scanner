// B189 (0.4.24): the built app on an account in memory. build() builds the app once with tests/account/cloud.ts in the place of
// src/cloud.ts, into a folder of its own; account() is the account; phone() opens the app as a phone of that account. The page
// comes from that build, /api from the real server (dist/server.cjs), so what Health concludes is the server's own answer.
const fs = require("node:fs"), os = require("node:os"), path = require("node:path");
const ROOT = path.resolve(__dirname, "../.."), CLOUD = path.join(__dirname, "cloud.ts");
const TYPES = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json" };
async function build() {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "cm-account-"));
  const { build: vite } = await import("vite"), react = (await import("@vitejs/plugin-react")).default, tailwind = (await import("@tailwindcss/vite")).default;
  const version = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8")).version;
  await vite({ configFile: false, logLevel: "error", root: ROOT, publicDir: false, define: { "import.meta.env.VITE_VERSION": JSON.stringify(version) }, build: { outDir: out, emptyOutDir: true, minify: false },
    plugins: [{ name: "account-in-memory", enforce: "pre", resolveId(s, from) { if (/^\.{1,2}\/cloud$/.test(s) && from && !from.startsWith(CLOUD)) return CLOUD; } }, react(), tailwind()] });
  return out;
}
const copy = (x) => JSON.parse(JSON.stringify(x));
// o.records: { foods, recipes, cards } as the app keeps them; o.main: the account's own document
function account({ main, records }) {
  const at = "2026-12-20T10:00:00.000Z", put = (l) => l.map((d) => ({ id: d.id, data: copy(d), at }));
  const a = { main: copy(main), rec: { foods: put(records.foods), recipes: put(records.recipes), cards: put(records.cards) }, cached: false, sent: { ups: 0, dels: 0 }, plan: {}, planOn: {}, planFrom: null, tick: 1000000 };
  a.answer = async (op, x) => {
    await new Promise((r) => setTimeout(r, 80));
    if (op === "main") return copy(a.main);
    if (op === "saveMain") { a.main = { ...a.main, ...x }; return null; }
    // DT387: the plan, slot by slot, with the account's own time of each day's change; planDown: it does not answer, planWait: it answers late (ms)
    if (op === "plan") { if (a.planDown) throw new Error("unavailable"); if (a.planWait) await new Promise((r) => setTimeout(r, a.planWait)); const rows = [];
      for (const [date, slots] of Object.entries(a.plan)) if (a.planOn[date] > x.since) for (const [slot, r] of Object.entries(slots)) rows.push({ date, slot, ...copy(r) });
      return { rows, ...(a.planFrom && a.planOn.meta > x.since ? { from: a.planFrom } : {}), last: Math.max(x.since, 0, ...Object.values(a.planOn)) }; }
    if (op === "savePlan") { if (a.planDown) throw new Error("unavailable"); a.tick += 1000; a.planWrites = (a.planWrites ?? 0) + 1;
      if (x.from) { a.planFrom = x.from; a.planOn.meta = a.tick; }
      for (const { date, slot, ...r } of x.ups) { (a.plan[date] ??= {})[slot] = r; a.planOn[date] = a.tick; } return null; }
    // without a connection the account's library answers from the phone's memory: an empty list, and it says so
    if (op === "records") return a.cached ? { foods: [], recipes: [], cards: [], cached: true } : { ...copy(a.rec), cached: false };
    if (op === "saveRecords") {
      a.sent.ups += x.ups.length; a.sent.dels += x.dels.length;
      const set = (kind, r) => { const l = a.rec[kind], i = l.findIndex((y) => y.id === r.id); if (i < 0) l.push(r); else l[i] = r; };
      for (const u of x.ups) set(u.kind, { id: u.id, data: u.data, at: u.at });
      for (const d of x.dels) set(d.kind, { id: d.id, data: null, at: d.at, deletedAt: d.deletedAt ?? d.at, bin: d.bin ?? null, purged: !!d.purged });
    }
    return null;
  };
  a.alive = () => Object.fromEntries(["foods", "recipes", "cards"].map((k) => [k, a.rec[k].filter((r) => r.data).length]));
  a.text = () => JSON.stringify(a.rec);
  return a;
}
let ip = 0;
async function phone(b, { U, dist, acct, width = 390, lang, onSignal }) {
  const ctx = await b.newContext({ viewport: { width, height: 844 }, timezoneId: "Europe/Berlin" });
  await ctx.setExtraHTTPHeaders({ "X-Forwarded-For": `10.8.${Math.floor(++ip / 250)}.${(ip % 250) + 1}` });
  await ctx.exposeFunction("__acct", (op, x) => acct.answer(op, x));
  await ctx.route((u) => u.href.startsWith(U) && !u.pathname.startsWith("/api/"), (r) => {
    const p = new URL(r.request().url()).pathname, f = path.join(dist, p);
    if (path.extname(p) && !fs.existsSync(f)) return r.fulfill({ status: 404, body: "" });
    const file = path.extname(p) ? f : path.join(dist, "index.html");
    return r.fulfill({ status: 200, contentType: TYPES[path.extname(file)] || "application/octet-stream", body: fs.readFileSync(file) });
  });
  if (lang) await ctx.addInitScript((l) => localStorage.setItem("chefmealan-lang", l), lang);
  ctx.on("request", (r) => { if (r.url().endsWith("/api/health/signal") && onSignal) onSignal(JSON.parse(r.postData() || "{}")); });
  return ctx;
}
module.exports = { build, account, phone };
