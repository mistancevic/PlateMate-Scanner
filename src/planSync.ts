// DT387 (0.4.42, board Stories361; Coach Milan, Go 31 December 2026, 21:18): the plan is kept in the account. Slot by slot: each
// slot has the time of my last change (at). A phone sends the slots that changed and takes the ones that changed elsewhere; where
// both changed, my later change counts and the other meal is kept with my past meals. The phone keeps its copy (planned.ts).
// Pure rules here; the account calls are loadPlan and savePlan in cloud.ts, and App.tsx runs them.
import { cookedLinks } from "./clock";
import { itemsSig, type Planned, type PlannedMeal } from "./planned";
import type { Feedback, PilotState } from "./pilot";
import { outOfSlot, recordOfPlanned } from "./slotState";

// at: my last change; "" is a plan from before 0.4.42, which had no time. app: a change the app made by itself after it (the
// recipe changed, the clock counted the meal): it orders only what stands on the same change of mine (AC14)
export type Ver = { sig: string; at: string; app?: string };
export type Stamp = { at?: string; app?: string };
export type SlotRow = { date: string; slot: string; at: string; app?: string; m: PlannedMeal | null };
export type Out = { date: string; slot: string; loser: PlannedMeal; winner: PlannedMeal | null; at: string };
// what this phone knows of the account's plan. full: the whole plan was read once; since: the account's time of the last change read
export type PlanKnown = { full?: true; since?: number; slots: Record<string, Ver>; outs?: Out[] };
export type Lost = { date: string; slot: string; loser: PlannedMeal; winner: PlannedMeal | null; keep: boolean; out: boolean };

const KNOWN = "chefmealan-plan-known", STAMPS = "chefmealan-plan-at";
const read = <T,>(k: string, d: T): T => { try { return (JSON.parse(localStorage.getItem(k) || "null") as T) ?? d; } catch { return d; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* the plan itself is stored on its own */ } };
export const getPlanKnown = (): PlanKnown => { const k = read<PlanKnown>(KNOWN, { slots: {} }); return k.slots ? k : { slots: {} }; };
export const storePlanKnown = (k: PlanKnown) => write(KNOWN, k);
export const getStamps = (): Record<string, Stamp> => read(STAMPS, {});
export const storeStamps = (s: Record<string, Stamp>) => write(STAMPS, s);

export const slotKey = (date: string, slot: string) => `${date}/${slot}`;
const split = (k: string): [string, string] => { const i = k.indexOf("/"); return [k.slice(0, i), k.slice(i + 1)]; };
// as the account keeps it: no photos (they are files), nothing undefined
export function cleanPlanned(m: PlannedMeal | null): PlannedMeal | null {
  if (!m) return null;
  const c = JSON.parse(JSON.stringify(m)) as PlannedMeal;
  for (const i of c.items ?? []) { const f = i.food as any; if (f) { delete f.photo; delete f.photos; } }
  return c;
}
const stable = (x: any): string => (Array.isArray(x) ? `[${x.map(stable).join()}]` : x && typeof x === "object" ? `{${Object.keys(x).sort().map((k) => `${JSON.stringify(k)}:${stable(x[k])}`).join()}}` : JSON.stringify(x));
const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return `${s.length.toString(36)}${(h >>> 0).toString(36)}`; };
export const planSig = (m: PlannedMeal | null | undefined): string => (m ? hash(stable(cleanPlanned(m))) : "-");
// the same meal, whatever the app noted on it
const mealSig = (m: PlannedMeal | null) => (m ? [m.skipped ? 1 : 0, m.title, m.mealId ?? "", m.amount ?? "", itemsSig(m.items)].join("|") : "-");

// the slots that differ between two plans
export function changedSlots(prev: Planned, next: Planned): string[] {
  const out: string[] = [];
  for (const date of new Set([...Object.keys(prev), ...Object.keys(next)])) {
    const a = prev[date] ?? {}, b = next[date] ?? {}; if (a === b) continue;
    for (const s of new Set([...Object.keys(a), ...Object.keys(b)])) if (a[s] !== b[s] && planSig(a[s]) !== planSig(b[s])) out.push(slotKey(date, s));
  }
  return out;
}
// who changed them, and when. My change is always later than what I saw in the slot, also when another phone's clock runs ahead
export function stampPlan(stamps: Record<string, Stamp>, known: PlanKnown, keys: string[], how: "me" | "app", now: string): Record<string, Stamp> {
  if (!keys.length) return stamps;
  const n = { ...stamps };
  for (const k of keys) {
    const seen = known.slots[k]?.at ?? "";
    n[k] = how === "app" ? { ...n[k], app: now } : { at: now > seen ? now : new Date(new Date(seen).getTime() + 1).toISOString() };
  }
  return n;
}

// what the account does not have yet. A slot counts as emptied only when a change says so: one that is merely missing on this
// phone is never emptied in the account (as with every record since DT358)
export function planUps(cur: Planned, known: PlanKnown, stamps: Record<string, Stamp>, now: string): SlotRow[] {
  const out: SlotRow[] = [];
  const add = (k: string, m: PlannedMeal | null) => { const [date, slot] = split(k), kn = known.slots[k], st = stamps[k], app = st ? st.app : kn ? now : undefined; out.push({ date, slot, at: st?.at ?? kn?.at ?? "", ...(app ? { app } : {}), m: cleanPlanned(m) }); };
  for (const [date, day] of Object.entries(cur)) for (const [slot, m] of Object.entries(day)) { const k = slotKey(date, slot); if (m && known.slots[k]?.sig !== planSig(m)) add(k, m); }
  for (const k of Object.keys(stamps)) { const [date, slot] = split(k); if (!cur[date]?.[slot] && known.slots[k]?.sig !== "-") add(k, null); }
  return out;
}
export const verOf = (r: SlotRow): Ver => ({ sig: planSig(r.m), at: r.at, ...(r.app ? { app: r.app } : {}) });
// the stamps as they stand now, without the ones that are done: a slot changed again meanwhile keeps its own
export const doneStamps = (now: Record<string, Stamp>, before: Record<string, Stamp>, after: Record<string, Stamp>): Record<string, Stamp> => Object.fromEntries(Object.entries(now).filter(([k, v]) => after[k] || JSON.stringify(v) !== JSON.stringify(before[k])));
// after they went out: known now. A slot changed again meanwhile keeps its stamp and goes next time
export function planSent(known: PlanKnown, stamps: Record<string, Stamp>, before: Record<string, Stamp>, ups: SlotRow[]): { known: PlanKnown; stamps: Record<string, Stamp> } {
  const slots = { ...known.slots }, st = { ...stamps };
  for (const r of ups) { const k = slotKey(r.date, r.slot); slots[k] = verOf(r); if (JSON.stringify(st[k]) === JSON.stringify(before[k])) delete st[k]; }
  return { known: { ...known, slots }, stamps: st };
}

// the account's slots into this phone's plan
export type Take = { date: string; slot: string; was: PlannedMeal | null; m: PlannedMeal | null };
export function mergePlan(cur: Planned, rows: SlotRow[], known: PlanKnown, stamps: Record<string, Stamp>): { takes: Take[]; lost: Lost[]; known: PlanKnown; stamps: Record<string, Stamp> } {
  const slots = { ...known.slots }, st = { ...stamps }, takes: Take[] = [], lost: Lost[] = [];
  for (const r of rows) {
    const k = slotKey(r.date, r.slot), mine = cur[r.date]?.[r.slot] ?? null, ls = planSig(mine), rs = planSig(r.m), kn = slots[k], s = st[k];
    if (ls === rs) { slots[k] = verOf(r); if (s && (s.at ?? "") <= r.at) delete st[k]; continue; }
    if (kn?.sig === rs) continue; // the account's did not change: mine goes up
    const changed = !!s || (!!mine && (!kn || kn.sig !== ls));
    const at = s?.at ?? kn?.at ?? "", app = s?.app ?? "", first = !at && !r.at;
    const wins = changed && !first && (at > r.at || (at === r.at && app > (r.app ?? "")));
    slots[k] = verOf(r);
    const loser = wins ? r.m : mine, winner = wins ? mine : r.m;
    if (!wins) { takes.push({ date: r.date, slot: r.slot, was: mine, m: r.m }); delete st[k]; }
    if (!loser || loser.skipped || mealSig(loser) === mealSig(winner)) continue;
    // the other meal is kept where a change of mine lost to one I had not seen: mine here, or mine on the other phone. What the app
    // changed by itself is not a meal of its own, and a meal I saw and replaced goes as it does today
    const keep = changed && (wins ? !kn || r.at !== kn.at : (!kn || !s || !!s.at) && (first || at !== r.at));
    lost.push({ date: r.date, slot: r.slot, loser, winner, keep, out: !first });
  }
  return { takes, lost, known: { ...known, slots }, stamps: st };
}
// put into the plan as it stands now: a slot changed since it was read stays, and goes up as the later change
export function takePlan(prev: Planned, takes: Take[]): Planned {
  let next = prev;
  for (const t of takes) {
    if (planSig(prev[t.date]?.[t.slot]) !== planSig(t.was)) continue;
    const day = { ...(next[t.date] ?? {}) }; if (t.m) day[t.slot] = t.m; else delete day[t.slot];
    next = { ...next }; if (Object.keys(day).length) next[t.date] = day; else delete next[t.date];
  }
  return next;
}

const isOf = (f: Feedback, m: PlannedMeal | null) => !!m && [m, ...(m.dishes ?? [])].some((x) => (x.mealId ? f.recipeId === x.mealId || f.meal.id === x.mealId : f.meal.title === x.title));
// the meals that lost their slot. keep: a record with my past meals, the same one on every phone. What the clock alone counted for
// it leaves the slot and counts no more (AC16); a meal I touched myself (asPlanned is gone then) stays what I ate. What was cooked
// for it stays stored, in no slot, as when I put another meal there. waiting: its record is not on this phone yet
export function loseMeals(s: PilotState, lost: Lost[], now: string): { state: PilotState; waiting: Out[] } {
  const waiting: Out[] = [];
  for (const { date, slot, loser, winner, keep, out } of lost) {
    const links = cookedLinks(loser), still = cookedLinks(winner);
    for (const id of links) if (!still.includes(id) && s.feedback.some((f) => f.id === id && f.waits)) s = outOfSlot(s, id);
    const counted = !!loser.settled && loser.settled !== "other";
    if (counted && out) {
      const ids = s.feedback.filter((f) => f.status === "eaten" && f.asPlanned && f.slot?.date === date && f.slot.slotId === slot && isOf(f, loser) && !isOf(f, winner)).map((f) => f.id);
      for (const id of ids) s = outOfSlot(s, id);
      if (!ids.length && !s.feedback.some((f) => f.id === loser.settled)) waiting.push({ date, slot, loser, winner, at: now });
    }
    if (!keep || counted) continue;
    const ds = loser.dishes?.length && links.length ? loser.dishes.map((d, k) => (d.cooked ? null : k)).filter((k): k is number => k !== null) : links.length ? [] : [null];
    for (const k of ds) {
      const id = `kept-${date}-${slot}-${hash(mealSig(loser))}${k === null ? "" : `-${k}`}`;
      if (!s.feedback.some((f) => f.id === id)) s = { ...s, feedback: [{ ...recordOfPlanned(loser, k, { card: id, meal: `${id}-m` }, now), outOf: { date, slotId: slot } } as Feedback, ...s.feedback] };
    }
  }
  return { state: s, waiting };
}
