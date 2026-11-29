// DT359 (0.3.205, board DT359; Coach Milan, Go 29 November 2026): the bin. A recipe, a food or a meal deleted with its
// button stays 30 days, with its photos, and can be restored. On the phone it is a list (chefmealan-bin); in the account the
// deleted note keeps the record's content next to it (`bin`) for the same 30 days. Delete for good, Empty the bin and the
// 30 days remove the content: the list entry goes, and the account's note is written again without content (`purged`).
// Photos of a record in the bin stay in the phone's store and in the account (photos.ts mayDropPhoto, `kept`).
// Pure functions first; the two small stores at the end.
import { clean, type Kind, type Remote, type Del } from "./records";

export const BIN_KEY = "chefmealan-bin", PURGE_KEY = "chefmealan-bin-purge", BIN_DAYS = 30;
export type BinEntry = { k: string; at: string; data: any };
const DAY = 86400000;
const ms = (x: string) => new Date(x).getTime();
export const binAlive = (at: string, now: string) => ms(now) - ms(at) < BIN_DAYS * DAY;
export const daysLeft = (at: string, now: string) => Math.max(1, Math.min(BIN_DAYS, Math.ceil(BIN_DAYS - (ms(now) - ms(at)) / DAY)));
export const kindOf = (k: string) => k.slice(0, k.indexOf("/")) as Kind;
export const idOf = (k: string) => k.slice(k.indexOf("/") + 1);
const listOf = (s: any, kind: Kind): any[] => (kind === "foods" ? s?.foods : kind === "recipes" ? s?.meals : s?.feedback) ?? [];
const has = (s: any, k: string) => listOf(s, kindOf(k)).some((x: any) => x?.id === idOf(k));

// into the bin: the record as the account keeps it (no photos inside: they stay in the photo store), or whole when this
// phone has no photo store to keep them in
export function addBin(list: BinEntry[], kind: Kind, x: any, at: string, whole = false): BinEntry[] {
  if (!x?.id) return list;
  const k = `${kind}/${x.id}`;
  return [{ k, at, data: whole ? JSON.parse(JSON.stringify(x)) : clean(kind, x) }, ...list.filter((e) => e.k !== k)];
}
// what is past its 30 days leaves the list; `expired` names it, so its content leaves the account too
export function pruneBin(list: BinEntry[], now: string): { list: BinEntry[]; expired: string[] } {
  const expired = list.filter((e) => !binAlive(e.at, now)).map((e) => e.k);
  return expired.length ? { list: list.filter((e) => binAlive(e.at, now)), expired } : { list, expired };
}
// Restore: the record goes back where it was: a food in Foods, a recipe in Recipes, a meal on its day
export function restoreIn<S>(state: S, e: BinEntry): S {
  const s: any = state, kind = kindOf(e.k);
  if (has(s, e.k) || !e.data) return state;
  if (kind === "foods") return { ...s, foods: [...(s.foods ?? []), e.data] };
  if (kind === "recipes") return { ...s, meals: [e.data, ...(s.meals ?? [])] };
  return { ...s, feedback: [...(s.feedback ?? []), e.data].sort((a: any, b: any) => (b.createdAt > a.createdAt ? 1 : -1)) };
}

// After the account was read and merged: the bin follows the account, so every phone of the account shows the same list.
// - a deleted note with content, inside its 30 days, for a record this phone does not hold: listed here too;
// - a note with content past its 30 days: named in `expired`, the content is removed from the account;
// - a note marked purged (Delete for good or Empty the bin on another phone): it leaves this list;
// - a record that is alive on this phone (restored here or on another phone) is not in the bin.
// `purge` holds what was deleted for good here and is not written yet: the account's content does not bring it back.
export function binFromRemote(list: BinEntry[], remote: Remote, state: any, purge: ReadonlySet<string>, now: string): { list: BinEntry[]; expired: string[] } {
  let out = list.filter((e) => !has(state, e.k));
  const expired: string[] = [];
  for (const kind of ["foods", "recipes", "cards"] as Kind[]) for (const r of remote[kind] ?? []) {
    const k = `${kind}/${r.id}`;
    if (!r.deletedAt) continue;
    if (r.purged) { out = out.filter((e) => e.k !== k); continue; }
    if (r.bin === null || r.bin === undefined) continue;
    if (!binAlive(r.deletedAt, now)) { expired.push(k); out = out.filter((e) => e.k !== k); continue; }
    if (purge.has(k) || has(state, k) || out.some((e) => e.k === k)) continue;
    out = [...out, { k, at: r.deletedAt, data: r.bin }];
  }
  const p = pruneBin(out, now);
  out = p.list.sort((a, b) => (b.at > a.at ? 1 : -1));
  const same = out.length === list.length && out.every((e, i) => e.k === list[i].k && e.at === list[i].at);
  return { list: same ? list : out, expired: [...new Set([...expired, ...p.expired])] };
}
// The deleted notes as they go to the account: one for a record in the bin carries its content and the day it was deleted;
// one that was deleted for good, or is past its 30 days, goes without content and marked purged.
export function binDels(dels: Del[], list: BinEntry[], purge: Iterable<string>, now: string): Del[] {
  const by = new Map(list.map((e) => [e.k, e]));
  const out: Del[] = dels.map((d) => { const e = by.get(`${d.kind}/${d.id}`); return e ? { ...d, bin: e.data, deletedAt: e.at } : d; });
  const named = new Set(out.map((d) => `${d.kind}/${d.id}`));
  for (const k of purge) { if (by.has(k)) continue; const i = out.findIndex((d) => `${d.kind}/${d.id}` === k);
    if (i >= 0) out[i] = { ...out[i], purged: true }; else if (!named.has(k)) out.push({ kind: kindOf(k), id: idOf(k), at: now, purged: true }); }
  return out;
}
// which photo keys belong to a record (photos.ts keys: meal:, src:, step:, fb:, food:)
export const photoRecord = (key: string): string | null => {
  const [kind, id] = key.split(":");
  if (kind === "loose" || !id) return null;
  return `${kind === "meal" || kind === "src" || kind === "step" ? "recipes" : kind === "fb" ? "cards" : "foods"}/${id}`;
};

// ---- the stores on the phone ----
let cache: BinEntry[] | null = null, keys: Set<string> | null = null;
export function currentBin(): BinEntry[] {
  if (cache) return cache;
  try { const v = JSON.parse(localStorage.getItem(BIN_KEY) || "[]"); cache = Array.isArray(v) ? v.filter((e) => e && typeof e.k === "string" && typeof e.at === "string") : []; } catch { cache = []; }
  return cache!;
}
export function saveBin(list: BinEntry[]): boolean {
  try { if (list.length) localStorage.setItem(BIN_KEY, JSON.stringify(list)); else localStorage.removeItem(BIN_KEY); } catch { return false; }
  cache = list; keys = null; return true;
}
export const binKeys = (): ReadonlySet<string> => (keys ??= new Set(currentBin().map((e) => e.k)));
export const getPurge = (): string[] => { try { const v = JSON.parse(localStorage.getItem(PURGE_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
export const setPurge = (v: string[]) => { try { if (v.length) localStorage.setItem(PURGE_KEY, JSON.stringify([...new Set(v)])); else localStorage.removeItem(PURGE_KEY); } catch {} };
export const forgetBinCache = () => { cache = null; keys = null; };
