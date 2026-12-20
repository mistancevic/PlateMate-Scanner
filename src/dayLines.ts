// The coach's week (0.2.6, canvas board CW, CW1 to CW3, Milan 13 and 15 October 2026). The client's phone closes each day
// into one line: the meals planned against the meals eaten, swaps, skips, extras, the numbers against the day's own target,
// and whether the day was lived by the plan. The lines go to the account with the rest; the coach's page reads them.
// Meal names travel as the person named them. Words and photos travel only on cards the person shares.
import { aggregate, type Feedback } from "./pilot";
import type { PlannedMeal } from "./planned";
import type { Slot } from "./slots";
import { dayRecord } from "./record";
import { livedByPlan } from "./metricsCalc";
import { fullOf } from "./measured";
import { w, wn, mealName, numText } from "./words";
import { getLang } from "./lang";

export type SlotMark = "plan" | "swapped" | "skipped" | "missed" | "open";
export type SlotLine = { name: string; time: string; planned: string | null; eaten: string | null; mark: SlotMark; kcal: number; protein: number;
  // B187 (0.4.19): counted by the clock and nobody touched it: the coach reads As planned
  clock?: true };
export type DayLine = {
  date: string; when: "past" | "today" | "future";
  planned: number; byPlan: number; swapped: number; skipped: number; missed: number; open: number;
  kcal: number; protein: number; target: { kcal: number; protein: number } | null; lived: boolean;
  slots: SlotLine[]; extras: { title: string; kcal: number; protein: number }[]; training: string | null;
  // 0.2.7 (board FT): the meal slots of the day, and whether the day counts for the measured burn (see measured.ts)
  slotCount?: number; full?: boolean;
};
const n = (f: Feedback) => { const a = aggregate(f.meal.items); return { kcal: Math.round(a.calories ?? 0), protein: Math.round(a.protein ?? 0) }; };

// what was eaten is the meal the plan held there, or a dish of it
export const asPlannedIn = (h: PlannedMeal, f: Feedback) => [h, ...(h.dishes ?? [])].some((m) => (m.mealId && f.meal.id ? m.mealId === f.meal.id || m.mealId === f.recipeId : f.meal.title === m.title));

export function dayLineOf(o: { date: string; today: string; slots: Slot[]; held: Record<string, PlannedMeal> | undefined; logged: Feedback[]; target: { kcal: number; protein: number } | null; training: string | null; out?: Feedback[] }): DayLine {
  const when = o.date < o.today ? "past" : o.date === o.today ? "today" : "future";
  const rec = dayRecord(o.slots, o.held, when === "future" ? [] : o.logged, o.date);
  const slots: SlotLine[] = []; let crossed = 0;
  for (const s of o.slots) {
    // B187 (0.4.19): a slot can hold more than one meal (each dish of the plan counts as its own); the line is all of them
    const h = o.held?.[s.id], es = rec.eaten.filter((f) => f.slot!.slotId === s.id), e = es[0];
    // B187: taken out with the cross, and nothing else eaten there: not eaten on purpose, as a skipped meal was
    const x = !h && !e && when !== "future" ? o.out?.find((f) => f.status === "not-used" && f.outOf?.date === o.date && f.outOf.slotId === s.id) : undefined;
    if (x) { crossed++; slots.push({ name: s.name, time: s.time, planned: x.meal.title, eaten: null, mark: "skipped", ...n(x) }); continue; }
    if (!h && !e) continue;
    const swapped = !!h && es.length > 0 && !es.some((f) => asPlannedIn(h, f));
    const mark: SlotMark = e ? (swapped ? "swapped" : "plan") : h?.skipped ? "skipped" : when === "past" ? "missed" : "open";
    const nums = e ? es.map(n).reduce((a, b) => ({ kcal: a.kcal + b.kcal, protein: a.protein + b.protein })) : { kcal: Math.round(h?.kcal ?? 0), protein: Math.round(h?.protein ?? 0) };
    slots.push({ name: s.name, time: s.time, planned: h?.title ?? null, eaten: e ? es.map((f) => f.meal.title).join(" + ") : null, mark, ...nums, ...(e && es.every((f) => f.asPlanned) ? { clock: true as const } : {}) });
  }
  const count = (m: SlotMark) => slots.filter((x) => x.mark === m).length;
  const target = o.target ? { kcal: Math.round(o.target.kcal), protein: Math.round(o.target.protein) } : null;
  const lived = when === "past" && livedByPlan({ planned: rec.planned, open: rec.open.length, kcal: rec.kcal, protein: rec.protein }, target).lived;
  const line: DayLine = {
    date: o.date, when, planned: rec.planned + crossed, byPlan: count("plan"), swapped: count("swapped"), skipped: count("skipped"), missed: count("missed"), open: count("open"),
    kcal: Math.round(rec.kcal), protein: Math.round(rec.protein), target, lived, slots,
    extras: rec.extras.map((f) => ({ title: f.meal.title, ...n(f) })), training: o.training, slotCount: o.slots.length,
  };
  return { ...line, full: fullOf(line) };
}

// the line's words, the same on the coach's page: status, colour and the detail under it
export type LineWords = { status: string; tone: "lived" | "plan" | "changed" | "today" | "none"; detail: string };
const lower = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
// DT243: a slot's name in the line's language: the meals have their words, a name of your own stays as written (German keeps its capital)
const slotLow = (n: string) => { const t = /^(breakfast|lunch|snack|dinner|meal)$/i.test(n) ? mealName(n) : n; return getLang() === "de" && t !== n ? t : lower(t); };
export function wordsOf(l: DayLine): LineWords {
  const of = w("clientweek.nOf", { n: l.byPlan + l.swapped, of: l.planned });
  const extra = l.extras.length ? w("clientweek.extra", { n: l.extras.length, list: l.extras.map((x) => w("clientweek.extraItem", { title: lower(x.title), kcal: numText(x.kcal) })).join("; ") }) : "";
  const skip = l.skipped ? w("clientweek.skippedOnPurpose", { n: l.skipped }) : "";
  if (l.when === "future") return { status: l.planned ? w("clientweek.nPlanned", { n: l.planned }) : w("clientweek.nothingPlannedYet"), tone: "none", detail: "" };
  if (l.when === "today") {
    const next = l.slots.find((s) => s.mark === "open");
    return { status: w("clientweek.todaySoFar"), tone: "today", detail: [of, next ? w("clientweek.mealAt", { meal: slotLow(next.name), time: next.time }) : "", skip, extra].filter(Boolean).join(" · ") };
  }
  if (!l.planned && !l.extras.length) return { status: w("clientweek.nothingPlannedOrEaten"), tone: "none", detail: "" };
  if (!l.planned) return { status: w("clientweek.notPlanned"), tone: "none", detail: extra };
  const changes = l.slots.filter((s) => s.mark === "swapped" || s.mark === "missed");
  if (changes.length) {
    const what = changes.map((s) => w(s.mark === "swapped" ? "clientweek.mealSwapped" : "clientweek.mealNotEaten", { meal: slotLow(s.name) })).join(", ");
    return { status: wn("clientweek.nChanges", changes.length), tone: "changed", detail: [what, skip, extra].filter(Boolean).join(" · ") };
  }
  return { status: w("clientweek.byThePlan"), tone: l.lived ? "lived" : "plan", detail: [of, skip, l.training, extra].filter(Boolean).join(" · ") };
}
