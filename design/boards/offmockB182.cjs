// B182 reproduction: Open Food Facts answers as it does for an unknown code (404, status 0) or past its read limit (429)
const real = globalThis.fetch;
globalThis.fetch = async (u, o) => {
  const url = String(u && u.url ? u.url : u);
  if (/openfoodfacts\.org\/api\/v2\/product\//.test(url)) {
    let mode = process.env.OFF_MODE || "404"; try { mode = require("fs").readFileSync("/tmp/offmode", "utf8").trim() || mode; } catch {}
    if (mode === "404") return new Response(JSON.stringify({ code: "4260345270999", status: 0, status_verbose: "product not found" }), { status: 404, headers: { "content-type": "application/json" } });
    if (mode === "429") return new Response("Too Many Requests", { status: 429 });
    if (mode === "500") return new Response("Server error", { status: 500 });
  }
  return real(u, o);
};
