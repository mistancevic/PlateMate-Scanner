// B187 (0.4.19, board Stories342; Coach Milan, Go 20 December 2026, 15:58; product model 3.9, R9): the clock decides. A meal that
// stands in a slot counts once the slot's time has passed, and says As planned; the cross takes it out (src/slotState.ts). Nothing
// is asked. Pure rules, so the tests and the app read the same.
//
// What I ate lives in the account as records (the plan too since DT387, 0.4.42). So when a slot's time has passed, the meal gets its
// record there and then, the same one I ate it wrote, and everything that reads a day reads it: Today, the Plan, the Plate, Chef
// Mealan, the coach. The record survives a sign-out and stands on a second phone, where a number calculated from the plan would
// be gone. Each meal of the plan is settled once (settled, on the plan's own entry), so a meal I took out or deleted never comes
// back, also when that happened on another phone.
import { aggregate, type Feedback, type Ingredient, type PilotState } from "./pilot";
import { atMeal } from "./plateMode";
import { recordOfPlanned } from "./slotState";
import { dishItems, plannedPortion, withDish, type Planned, type PlannedMeal } from "./planned";
import { liveStatus, minutesOf } from "./plateLive";
import { ymd } from "./plan";
import type { PlateSnap } from "./cooking";

export const CLOCK_FROM = "chefmealan-clock-from";
// the first day this phone counts by the clock: days before it stay as they were (AC10). The whole of that day counts.
// DT387: keep false only reads it: before the account's plan was read, a phone does not know from which day the clock counts (AC15)
export function clockFrom(now = new Date(), keep = true): string {
  const today = ymd(now);
  try { const v = localStorage.getItem(CLOCK_FROM); if (v && /^\d{4}-\d\d-\d\d$/.test(v)) return v; if (keep) localStorage.setItem(CLOCK_FROM, today); } catch { /* no storage: today */ }
  return today;
}
export const slotPassed = (date: string, time: string, now = new Date()) => liveStatus({ date, time }, ymd(now), minutesOf(now)) === "eaten";

// a meal cooked before its slot's time: its record is there with the cook's photos, and it counts when the time has passed
export const waitsFor = (f: Feedback) => f.status === "prepared" && !!f.waits && !!f.slot;
export const waitingIn = (feedback: Feedback[], date: string, slotId: string) => feedback.filter((f) => waitsFor(f) && f.slot!.date === date && f.slot!.slotId === slotId);
// the cooked records the plan's meal knows: of the meal, or of its dishes
export const cookedLinks = (m: PlannedMeal | null | undefined): string[] => (m ? [m.cooked, ...(m.dishes ?? []).map((d) => d.cooked)].filter((x): x is string => !!x) : []);

const mark = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
type SlotAt = { name: string; time: string };
export type ClockSettled = { add: Feedback[]; change: Feedback[]; plan: { date: string; slotId: string; was: PlannedMeal; entry: PlannedMeal | null }[]; mine: { date: string; slotId: string; cardId: string }[] };
const eatenIn = (fb: Feedback[], date: string, slotId: string) => fb.filter((f) => f.status === "eaten" && f.slot?.date === date && f.slot.slotId === slotId);

// what the clock has to do now, or null when there is nothing. slotOf: the slot as it stands on that date, null when my day has
// no such slot (it is shown nowhere, so it counts nowhere)
export function byTheClock(feedback: Feedback[], planned: Planned, o: { from: string; now: Date; slotOf: (date: string, slotId: string) => SlotAt | null; dayType?: string; stamp?: string; keepSettled?: boolean }): ClockSettled | null {
  const out: ClockSettled = { add: [], change: [], plan: [], mine: [] }, ids = new Set(feedback.map((f) => f.id)), done = new Set<string>();
  const today = ymd(o.now), at = o.stamp ?? o.now.toISOString();
  const eatNow = (f: Feedback, items?: Ingredient[]): Feedback => {
    const { waits: _w, ...rest } = f; void _w;
    return { ...rest, status: "eaten", asPlanned: true, createdAt: atMeal(f.slot!.date, f.slot!.time), ...(items?.length ? { meal: { ...f.meal, items: structuredClone(items), portion: (aggregate(items).weight || 1) } } : {}) };
  };
  for (const date of Object.keys(planned).sort()) {
    if (date > today) continue;
    for (const [slotId, m] of Object.entries(planned[date])) {
      if (m.skipped || (date < o.from && !m.late)) continue;
      const ate = eatenIn(feedback, date, slotId);
      if (m.settled) {
        // taken out, or deleted on its page, here or on another phone: the plan lets go of it too. A meal that never got a
        // record (another one was eaten in its place) gets one now, so its foods are not lost
        // DT387: keepSettled: the account's records were not read, so no record here says nothing
        if (ate.length || o.keepSettled) continue;
        if (m.settled === "other") { let id = `ap-${date}-${slotId}-o`; while (ids.has(id)) id += "o"; ids.add(id); out.add.push(recordOfPlanned(m, null, { card: id, meal: `${id}-m` }, at)); }
        out.plan.push({ date, slotId, was: m, entry: null });
        continue;
      }
      const sl = o.slotOf(date, slotId);
      if (!sl || !slotPassed(date, sl.time, o.now)) continue;
      // another meal was eaten there: the planned one is not counted next to it
      const links = cookedLinks(m);
      if (ate.length && !ate.some((f) => links.includes(f.id))) { out.plan.push({ date, slotId, was: m, entry: { ...m, settled: "other" } }); continue; }
      const slot = { date, slotId, name: sl.name, time: sl.time }, when = atMeal(date, sl.time);
      let last = "";
      (m.dishes?.length ? m.dishes.map((d, k) => ({ k: k as number | null, cooked: d.cooked })) : [{ k: null as number | null, cooked: m.cooked }]).forEach(({ k, cooked }) => {
        const rec = cooked ? feedback.find((f) => f.id === cooked) : undefined;
        if (rec && rec.status === "eaten") { last = rec.id; return; }
        if (rec && waitsFor(rec)) { done.add(rec.id); last = rec.id; out.change.push(eatNow({ ...rec, slot }, k === null ? plannedPortion(m, "x", when)?.items : dishItems(m, k))); return; }
        // DT387: the meal is in the id: the same meal counted on two phones is one record, two different ones are never one
        const one = k === null ? m : m.dishes![k], base = `ap-${date}-${slotId}${k === null ? "" : `-${k}`}-${mark(one.mealId ?? one.title)}`; let id = base, n = 2;
        while (ids.has(id)) id = `${base}-${n++}`;
        ids.add(id); last = id;
        out.add.push({ ...recordOfPlanned(m, k, { card: id, meal: `${id}-m` }, when), status: "eaten", slot, asPlanned: true, createdAt: when, ...(date === today && o.dayType ? { dayType: o.dayType } : {}) });
      });
      out.plan.push({ date, slotId, was: m, entry: { ...m, settled: last || "other" } });
      out.mine.push({ date, slotId, cardId: last });
    }
  }
  // cooked for a slot this phone's plan does not know (cooked on another phone): its own record says when it counts
  for (const f of feedback) if (waitsFor(f) && !done.has(f.id) && !cookedLinks(planned[f.slot!.date]?.[f.slot!.slotId]).includes(f.id)) {
    const time = o.slotOf(f.slot!.date, f.slot!.slotId)?.time ?? f.slot!.time;
    if (slotPassed(f.slot!.date, time, o.now)) out.change.push(eatNow({ ...f, slot: { ...f.slot!, time } }));
  }
  return out.add.length || out.change.length || out.plan.length ? out : null;
}

// the plate that stood in the plan for that slot is now that meal: what I change on the Plate goes on into it (DT246)
const rebind = <T extends PlateSnap | undefined>(s: T, mine: ClockSettled["mine"], fb: Feedback[]): T => {
  const at = s?.plannedAt; if (!at) return s;
  const m = mine.find((x) => x.date === at.date && x.slotId === at.slotId), card = m && fb.find((f) => f.id === m.cardId);
  if (!card) return s;
  return { ...s!, plannedAt: undefined, recorded: { cardId: card.id, date: at.date, slot: card.slot?.name ?? null, at: card.createdAt, live: true, ...(at.open?.slot ? { slotMeal: true as const } : {}) } };
};
// the records and the plates, written in one go. Read against the state as it stands, so running it twice adds nothing
export function settleState(s: PilotState, x: ClockSettled): PilotState {
  const have = new Set(s.feedback.map((f) => f.id)), ch = new Map(x.change.map((f) => [f.id, f]));
  const add = x.add.filter((f) => !have.has(f.id));
  const feedback = [...add, ...s.feedback.map((f) => { const c = ch.get(f.id); return c && waitsFor(f) ? c : f; })];
  const n = rebind({ ...s, feedback } as PilotState & PlateSnap, x.mine, feedback) as PilotState;
  if (n.cook) { const plate = rebind(n.cook.plate, x.mine, feedback), free = rebind(n.cook.free, x.mine, feedback); if (plate !== n.cook.plate || free !== n.cook.free) n.cook = { ...n.cook, plate, free }; }
  if (n.aside) { const plate = rebind(n.aside.plate, x.mine, feedback); if (plate !== n.aside.plate) n.aside = { ...n.aside, plate }; }
  // DT385 (0.4.20): my plate waiting while Recipe builder is open
  if (n.rb) { const plate = rebind(n.rb.plate, x.mine, feedback); if (plate !== n.rb.plate) n.rb = { ...n.rb, plate }; }
  return n;
}
export function settlePlan(p: Planned, x: ClockSettled): Planned {
  const next = { ...p };
  for (const c of x.plan) {
    if (next[c.date]?.[c.slotId] !== c.was) continue; // changed since: the next look settles it
    const day = { ...next[c.date] }; if (c.entry) day[c.slotId] = c.entry; else delete day[c.slotId];
    if (Object.keys(day).length) next[c.date] = day; else delete next[c.date];
  }
  return next;
}

// the same meal put in its slot again (picked again, or planned from the Plate) keeps the cook it had
export function keepCook(feedback: Feedback[], date: string, slotId: string, entry: PlannedMeal | null): PlannedMeal | null {
  if (!entry || entry.skipped) return entry;
  const free = waitingIn(feedback, date, slotId).filter((f) => !cookedLinks(entry).includes(f.id)); let out = entry;
  for (const f of free) { const k = dishOfCook(out, { title: f.meal.title, mealId: f.recipeId ?? null }); if (k === null) continue;
    out = k < 0 ? (out.cooked ? out : { ...out, cooked: f.id }) : { ...out, dishes: out.dishes!.map((d, j) => (j === k && !d.cooked ? { ...d, cooked: f.id } : d)) }; }
  return out;
}
// the plan holds another meal there now, or nothing: what was cooked for the meal before stays stored, in no slot
export function outWaiting(s: PilotState, date: string, slotId: string, entry: PlannedMeal | null): PilotState {
  const links = cookedLinks(entry), gone = new Set(waitingIn(s.feedback, date, slotId).filter((f) => !links.includes(f.id)).map((f) => f.id));
  if (!gone.size) return s;
  return { ...s, feedback: s.feedback.map((f) => { if (!gone.has(f.id)) return f; const { slot: _s, waits: _w, ...rest } = f; void _s; void _w; return { ...rest, status: "not-used" as const }; }) };
}

// a meal nobody touched says As planned; the first thing I change on it makes it a meal I ate, and it says Eaten with its time
export const touched = (f: Feedback): Feedback => { if (!f.asPlanned) return f; const { asPlanned: _a, ...rest } = f; void _a; return rest; };

// ---- the cook of a meal in a slot (AC6) ----
// the meal the cook is for: the one it was started from, or the one set on its plate (today's, on the day it was cooked)
export function slotOfCook(c: { filling?: { date: string; slotId: string; name: string; time: string }; plate?: PlateSnap; cookedAt?: string; startedAt: string } | null | undefined, slotsOf: (date: string) => { id: string; name: string; time: string }[]): { date: string; slotId: string; name: string; time: string } | null {
  if (!c) return null;
  if (c.filling) { const { date, slotId, name, time } = c.filling; return { date, slotId, name, time }; }
  const pick = c.plate?.pick; if (!pick?.startsWith("meal:")) return null;
  const at = c.plate?.plannedAt ?? null, date = at && `meal:${at.slotId}` === pick ? at.date : c.plate?.recorded?.live ? c.plate.recorded.date : ymd(new Date(c.cookedAt ?? c.startedAt));
  const sl = slotsOf(date).find((x) => x.id === pick.slice(5));
  return sl ? { date, slotId: sl.id, name: sl.name, time: sl.time } : null;
}
const sameDish = (a: { title: string; mealId?: string | null }, b: { title: string; mealId?: string | null }) => (!!a.mealId && a.mealId === b.mealId) || a.title.trim().toLowerCase() === b.title.trim().toLowerCase();
// the record a cook goes into when its slot's time has passed: the meal that counts there as planned, or the same meal after I
// added something to it. Another meal eaten there stays a meal of its own
export function mealOfCook(feedback: Feedback[], slot: { date: string; slotId: string }, cook: { title: string; mealId?: string | null }, entry?: PlannedMeal | null): Feedback | null {
  const ate = eatenIn(feedback, slot.date, slot.slotId);
  return ate.find((f) => sameDish({ title: f.meal.title, mealId: f.recipeId ?? f.meal.id }, cook)) ?? (ate.length === 1 && ate[0].asPlanned && !entry?.dishes?.length ? ate[0] : null);
}
// which meal of the plan the cooked one is: -1 the whole entry, k a dish of it, null none of them (it stands next to what is there)
export function dishOfCook(entry: PlannedMeal | null | undefined, cook: { title: string; mealId?: string | null }, mine = false): number | null {
  if (!entry) return null;
  if (entry.dishes?.length) { const k = entry.dishes.findIndex((d) => sameDish(d, cook)); return k >= 0 ? k : null; }
  return sameDish(entry, cook) || mine ? -1 : null;
}

// the same foods in the same shares: the cook made the meal as planned, whatever the batch or the portion
export function sameShare(a: Ingredient[], b: Ingredient[]): boolean {
  const g = (xs: Ingredient[]) => { const m = new Map<string, number>(); for (const i of xs) if (i.grams > 0) m.set(i.food.name.trim().toLowerCase(), (m.get(i.food.name.trim().toLowerCase()) ?? 0) + i.grams); return m; };
  const x = g(a), y = g(b); if (!x.size || x.size !== y.size) return false;
  const sum = (m: Map<string, number>) => [...m.values()].reduce((n, v) => n + v, 0), sx = sum(x), sy = sum(y);
  return [...x].every(([k, v]) => y.has(k) && Math.abs(v / sx - y.get(k)! / sy) < 0.01);
}
// what the cook adds to the meal that is there already: its photos, my answer about the cooking and, when I changed them, the
// foods. The meal keeps its time, its note, its taste and its own photos, and stays As planned when it was
export function cookInto(f: Feedback, c: Feedback): Feedback {
  const fresh = Object.fromEntries(Object.entries(c).filter(([, v]) => v !== undefined)) as Feedback;
  const had = [...new Set([...(f.photos ?? []), ...(f.photo ? [f.photo] : [])])], add = (c.photos ?? []).map((src, i) => ({ src, at: c.photoSteps?.[i] ?? null })).filter((x) => !had.includes(x.src));
  const photos = [...had, ...add.map((x) => x.src)];
  const items = sameShare(c.meal.items, f.meal.items) ? f.meal.items : c.meal.items;
  return { ...f, ...fresh, id: f.id, createdAt: f.createdAt, status: f.status, ...(f.slot ? { slot: f.slot } : {}), meal: { ...fresh.meal, items: structuredClone(items), portion: (aggregate(items).weight || 1) },
    taste: f.taste || c.taste, notes: f.notes.trim() ? f.notes : c.notes, ...(f.recipeId || c.recipeId ? { recipeId: c.recipeId ?? f.recipeId } : {}),
    ...(photos.length ? { photos, photo: f.photo ?? fresh.photo ?? photos[photos.length - 1], photoSteps: [...had.map((_, i) => f.photoSteps?.[i] ?? null), ...add.map((x) => x.at)] } : {}) };
}
// Cooked, for a meal in a slot. Its time has passed: the cook goes into the meal that counts there (or is that meal, when nothing
// stood there). Still ahead: the meal has its record now, photos and all, and the plan knows it; it counts when the time comes.
export function cookedInSlot(s: PilotState, entry: PlannedMeal | null | undefined, c: Feedback, x: { slot: { date: string; slotId: string; name: string; time: string } | null; live?: string | null; mine?: boolean; now: Date }): { state: PilotState; cardId: string; entry?: PlannedMeal } {
  const cook = { title: c.meal.title, mealId: c.recipeId ?? null }, live = x.live ? s.feedback.find((f) => f.id === x.live && f.status === "eaten") : undefined;
  const passed = !x.slot || slotPassed(x.slot.date, x.slot.time, x.now);
  const into = live ?? (passed && x.slot ? mealOfCook(s.feedback, x.slot, cook, entry) : null);
  if (into) return { state: { ...s, feedback: s.feedback.map((f) => (f.id === into.id ? cookInto(f, c) : f)) }, cardId: into.id };
  const slot = x.slot!, at = atMeal(slot.date, slot.time);
  if (passed) return { state: { ...s, feedback: [{ ...c, slot, createdAt: at, status: "eaten", asPlanned: true }, ...s.feedback] }, cardId: c.id };
  // cooked again before its time: the same record takes the second cook too
  const k = dishOfCook(entry, cook, x.mine), was = entry && k !== null ? (k < 0 ? entry.cooked : entry.dishes![k].cooked) : undefined, rec = was ? s.feedback.find((f) => f.id === was && waitsFor(f)) : undefined;
  const planItems = entry && k !== null ? (k < 0 ? plannedPortion(entry, "x", at)?.items ?? [] : dishItems(entry, k)) : [];
  // DT386: a dinner I changed for myself, cooked by its recipe as written: what I eat of it stays as I set it
  const rec0 = entry && k !== null && (k < 0 ? entry.own : entry.dishes![k].own) && c.recipeId ? s.meals.find((m) => m.id === c.recipeId) : undefined;
  const asPlan = planItems.length > 0 && (sameShare(c.meal.items, planItems) || (!!rec0 && sameShare(c.meal.items, rec0.items))), items = asPlan ? planItems : c.meal.items, a = aggregate(items);
  const mineOf = entry && k !== null && (k < 0 ? entry.own : entry.dishes![k].own) && asPlan;
  const card: Feedback = { ...c, slot, createdAt: at, status: "prepared", waits: true, ...(mineOf ? { own: true as const } : {}), meal: { ...c.meal, items: structuredClone(items), portion: (a.weight || 1) } };
  const id = rec?.id ?? c.id, feedback = rec ? s.feedback.map((f) => (f.id === rec.id ? { ...cookInto(f, card), waits: true as const } : f)) : [card, ...s.feedback];
  const made: PlannedMeal = { title: c.meal.title, kcal: Math.round(a.calories ?? 0), protein: Math.round(a.protein ?? 0), source: "plate", items: structuredClone(items), portion: (a.weight || 1), cooked: id, ...(c.meal.for ? { for: c.meal.for } : {}) };
  const next: PlannedMeal = !entry || entry.skipped ? made
    : k === null ? withDish(entry, made)
    : asPlan ? (k < 0 ? { ...entry, cooked: id } : { ...entry, dishes: entry.dishes!.map((d, j) => (j === k ? { ...d, cooked: id } : d)) })
    : k < 0 ? made : swapDish(entry, k, made);
  return { state: { ...s, feedback }, cardId: id, entry: next };
}
// one dish of a meal of the plan, changed while cooking: the others stay, in their order
function swapDish(m: PlannedMeal, k: number, to: PlannedMeal): PlannedMeal {
  const all = m.dishes!.map((d, j): PlannedMeal => (j === k ? to : { title: d.title, kcal: d.kcal, protein: d.protein, source: d.source, ...(d.mealId ? { mealId: d.mealId } : {}), ...(d.cooked ? { cooked: d.cooked } : {}), ...(d.own ? { own: d.own } : {}), ...(d.for ? { for: d.for } : {}), items: dishItems(m, j), portion: dishItems(m, j).reduce((n, i) => n + i.grams, 0) }));
  return all.slice(1).reduce((a, b) => withDish(a, b), all[0]);
}
