// DT357, release 2 (0.3.207, board DT357.2c): what this phone reports to Health, and what the owner's page reads.
// Two signals (the rules and the server's side are in src/healthCore.ts and server.ts):
//   aside   once for each record the app set aside (DT358): how many meals, recipes, foods, or the whole copy
//   counts  once a day, after the exchange with the account: how many recipes, foods and meals this phone holds, and how
//           many of each were deleted by hand since the last report
// Numbers, the version and a random number for this phone. Never a name, a food or a photo. A failed report is tried
// again at the next open; nothing in the app waits for it.
import type { AsideEntry } from "./aside";
import type { Copy, Kinds } from "./healthCore";
const DEV = "chefmealan-device", SENT = "chefmealan-health-aside", DAY = "chefmealan-health-day", LAST = "chefmealan-health-last";
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* reported again next time */ } };
const version = () => String((import.meta as any).env?.VITE_VERSION ?? "");
export function deviceId(): string {
  let d = read(DEV);
  if (!d) { d = Math.random().toString(36).slice(2, 12) + Date.now().toString(36).slice(-4); write(DEV, d); }
  return d;
}
const post = async (body: unknown): Promise<{ ok?: boolean; id?: string } | null> => {
  try { const r = await fetch("/api/health/signal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return r.ok ? await r.json() : null; }
  catch { return null; }
};
const sentAside = (): string[] => { try { const v = JSON.parse(read(SENT) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
const keyOf = (e: AsideEntry) => `${e.k}@${e.at}`;
// what was set aside and not reported yet, counted by kind (the card's own count, src/aside.ts asideCount, by the same keys)
export function asideToReport(list: AsideEntry[], sent: string[]): { keys: string[]; aside: Kinds & { whole?: boolean } } | null {
  const have = new Set(sent), fresh = list.filter((e) => !have.has(keyOf(e)));
  if (!fresh.length) return null;
  const c = (kind: string) => fresh.filter((e) => e.k.startsWith(kind + "/")).length;
  return { keys: fresh.map(keyOf), aside: { meals: c("cards"), recipes: c("recipes"), foods: c("foods") + c("plate"), ...(fresh.some((e) => e.k === "whole") ? { whole: true } : {}) } };
}
export async function reportAside(list: AsideEntry[]): Promise<void> {
  const sent = sentAside(), r = asideToReport(list, sent);
  if (!r) return;
  const ans = await post({ kind: "aside", v: version(), dev: deviceId(), aside: r.aside });
  if (!ans?.ok) return;
  write(SENT, JSON.stringify([...sent, ...r.keys].slice(-400)));
  if (ans.id) write(LAST, ans.id);
}
// deleted by hand since the last report: counted when it happens (App.tsx writes the delete down, DT358), because the
// app's own list of deletes is emptied once the account has them
const DEL = "chefmealan-health-del";
const none = (): Kinds => ({ recipes: 0, foods: 0, meals: 0 });
export const deletedTally = (): Kinds => { try { const v = JSON.parse(read(DEL) || "{}"); return { recipes: Number(v.recipes) || 0, foods: Number(v.foods) || 0, meals: Number(v.meals) || 0 }; } catch { return none(); } };
// keys are kind/id, as the app writes them: recipes/, foods/, cards/ (a logged meal)
export function addDeleted(t: Kinds, keys: string[]): Kinds {
  const n = (kind: string) => keys.filter((k) => k.startsWith(kind + "/")).length;
  return { recipes: t.recipes + n("recipes"), foods: t.foods + n("foods"), meals: t.meals + n("cards") };
}
export const noteDeleted = (keys: string[]) => { if (keys.length) write(DEL, JSON.stringify(addDeleted(deletedTally(), keys))); };
// copy (B189, 0.4.24): whether the phone's own stored copy was there when the app opened. One report at a time: a second look
// while the first is on its way sends nothing.
let counting = false;
export async function reportCounts(counts: Kinds, today: string, copy?: Copy): Promise<void> {
  if (counting || read(DAY) === today) return;
  counting = true;
  const del = deletedTally();
  const ans = await post({ kind: "counts", v: version(), dev: deviceId(), counts, del, ...(copy ? { copy } : {}) }).finally(() => { counting = false; });
  if (!ans?.ok) return;
  write(DAY, today); if (ans.id) write(LAST, ans.id);
  // what was deleted while the report was on its way stays for the next one
  const now = deletedTally(); write(DEL, JSON.stringify({ recipes: Math.max(0, now.recipes - del.recipes), foods: Math.max(0, now.foods - del.foods), meals: Math.max(0, now.meals - del.meals) }));
}
// the log line this phone's last report made, so Open the log can show it (AC11)
export const lastReported = (): string | null => read(LAST);

// ---- the owner's page ----
export type HealthAlarm = { id: string; kind: "aside" | "missing"; v: string; what: string; first: string; last: string; state: "open" | "closed"; closedAt?: string; copy?: Copy; phones: number; accounts: { email: string; you: boolean }[] };
export type HealthLog = { id: string; at: string; kind: "aside" | "missing"; v: string; what: string; alarm: string; mine: boolean; state: "open" | "closed"; closedAt?: string; copy?: Copy };
export type HealthData = { open: number; alarms: HealthAlarm[]; log: HealthLog[] };
export async function loadHealth(): Promise<HealthData | null> {
  try { const r = await fetch("/api/health"); return r.ok ? await r.json() : null; } catch { return null; }
}
export async function closeHealthAlarm(id: string): Promise<boolean> {
  try { return (await fetch(`/api/health/alarms/${encodeURIComponent(id)}/close`, { method: "POST" })).ok; } catch { return false; }
}
// Open the log on the card of DT358 leads to Health and back to Today (AC11): kept for the one visit
let fromToday = false;
export const healthFromToday = (v?: boolean): boolean => { if (v !== undefined) fromToday = v; return fromToday; };
