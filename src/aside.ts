// DT358 (0.3.204, board DT358): what the app could not read is kept aside on the phone for 30 days, under its own key, so
// nothing is lost and the person can save it as a file. One entry per record (kind/id), or "whole" for a stored copy that
// was no Chef Mealan data at all. seen: the person tapped OK on the card for it.
import type { AsidePart } from "./pilot";
export const ASIDE_KEY = "chefmealan-aside", ASIDE_DAYS = 30;
export type AsideEntry = { k: string; at: string; data?: unknown; raw?: string; seen?: boolean };
const DAY = 86400000;
export const pruneAside = (list: AsideEntry[], now: number): AsideEntry[] => list.filter((e) => e && typeof e.k === "string" && now - new Date(e.at).getTime() < ASIDE_DAYS * DAY);
// new parts join the list; a record already kept (the same kind and id) is not kept twice and brings no new card
export function addAside(list: AsideEntry[], parts: AsidePart[], whole: string | null, at: string): AsideEntry[] {
  const out = [...list], have = new Set(list.map((e) => e.k));
  for (const p of parts) { const k = `${p.kind}/${p.id}`; if (have.has(k)) continue; have.add(k); out.push({ k, at, data: p.data }); }
  if (whole !== null && !list.some((e) => e.k === "whole" && e.raw === whole)) out.push({ k: "whole", at, raw: whole });
  return out;
}
export const unseenAside = (list: AsideEntry[]) => list.filter((e) => !e.seen);
// what the card says: how many of each kind wait to be seen, and whether a whole copy does
export function asideCount(list: AsideEntry[]): { meals: number; recipes: number; foods: number; whole: boolean; n: number } {
  const u = unseenAside(list), c = (kind: string) => u.filter((e) => e.k.startsWith(kind + "/")).length;
  const meals = c("cards"), recipes = c("recipes"), foods = c("foods") + c("plate"), whole = u.some((e) => e.k === "whole");
  return { meals, recipes, foods, whole, n: meals + recipes + foods };
}
export function loadAside(): AsideEntry[] { try { const v = JSON.parse(localStorage.getItem(ASIDE_KEY) || "[]"); return Array.isArray(v) ? pruneAside(v, Date.now()) : []; } catch { return []; } }
// kept in memory too: if the phone has no room for it, the session still has it for Save it as a file
let memory: AsideEntry[] | null = null;
export function saveAside(list: AsideEntry[]): void { memory = list; try { if (list.length) localStorage.setItem(ASIDE_KEY, JSON.stringify(list)); else localStorage.removeItem(ASIDE_KEY); } catch { /* no room: memory holds it for this session */ } }
export const currentAside = (): AsideEntry[] => memory ?? (memory = loadAside());
