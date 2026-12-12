// B182 (0.4.8): Open Food Facts faked for the server's barcode lookup. The answer is read at each call from OFF_MODE_FILE:
// 404 (product not found, status 0), 429 (Too Many Requests), 500, or found (a product). Each call is counted in OFF_COUNT_FILE.
const fs = require("node:fs");
const real = globalThis.fetch;
globalThis.fetch = async (u, o) => {
  const url = String(u && u.url ? u.url : u);
  if (/openfoodfacts\.org\/api\/v2\/product\//.test(url)) {
    const cf = process.env.OFF_COUNT_FILE; if (cf) { let n = 0; try { n = +fs.readFileSync(cf, "utf8") || 0; } catch {} fs.writeFileSync(cf, String(n + 1)); }
    let mode = "404"; try { mode = fs.readFileSync(process.env.OFF_MODE_FILE, "utf8").trim() || mode; } catch {}
    const code = (url.match(/product\/(\d+)/) || [])[1] || "";
    if (mode === "404") return new Response(JSON.stringify({ code, status: 0, status_verbose: "product not found" }), { status: 404, headers: { "content-type": "application/json" } });
    if (mode === "429") return new Response("Too Many Requests", { status: 429 });
    if (mode === "500") return new Response("Server error", { status: 500 });
    if (mode === "found") return new Response(JSON.stringify({ code, status: 1, product: { product_name: "Test bar", brands: "Testers", nutriments: { "energy-kcal_100g": 380, proteins_100g: 30, fat_100g: 12, carbohydrates_100g: 35 }, nutrition_data_per: "100g" } }), { status: 200, headers: { "content-type": "application/json" } });
  }
  return real(u, o);
};
module.exports = {}; // a helper, preloaded into the server: not a walkthrough of its own
