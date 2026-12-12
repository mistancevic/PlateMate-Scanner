// B182 (0.4.8, board Stories326; Coach Milan, Go 12 December 2026, 19:28): what an answer of Open Food Facts means.
// found: a product. missing: it does not know the barcode (404 with status 0, or 200 with status 0). busy: past its read
// limits (429; 503 for its global limits). down: any other error. The server's words; the app shows its own, by kind.
export type OffKind = "found" | "missing" | "busy" | "down";
export const OFF_WORDS = {
  missing: "Not in the Open Food Facts database yet.",
  busy: "The Open Food Facts database is busy. Try again in a minute, or photograph the label.",
  down: "The Open Food Facts database is not available. Try a label photo or manual entry.",
};
export function offKind(status: number, body: unknown): OffKind {
  const b = body && typeof body === "object" ? (body as { status?: unknown; status_verbose?: unknown; product?: unknown }) : null;
  if (status === 429 || status === 503) return "busy";
  if (status === 404) return b && (b.status === 0 || /not found/i.test(String(b.status_verbose ?? ""))) ? "missing" : "down";
  if (status >= 200 && status < 300) return b && b.product && b.status !== 0 ? "found" : "missing";
  return "down";
}
