// B186 (0.4.18, board Stories341; Coach Milan, Go 20 December 2026, 11:04; product model 3.8, R9): eaten, planned and the slot
// are the state of a meal. The cross in the sheet Plan it takes a meal out of its slot and deletes nothing: what I ate keeps
// its record (foods, note, taste, photos) and only says not eaten, in no slot; a planned meal, stored in the plan alone until
// now, gets such a record as it leaves the plan. "not-used" is a status the app has had since its first versions, and every
// count leaves it out. Pure rules, so the tests and the app read the same.
import { dishesOf } from "./dishes";
import { asOneFood } from "./oneFood";
import { dishItems, itemsSig, plannedPortion, withoutDish, type PlannedMeal } from "./planned";
import { aggregate, type Feedback, type Ingredient, type PilotState } from "./pilot";

// the meals a slot holds, one card each. eaten: what was logged there; with nothing eaten, what the plan holds, dish by dish
// (k: which dish; null: the meal is one). The plate on the Plate is left out: it has a card of its own.
export type SlotMeal =
  | { kind: "eaten"; key: string; title: string; card: Feedback }
  | { kind: "planned"; key: string; title: string; kcal: number; protein: number; mealId?: string; k: number | null; cooked?: string; only?: true };
export function slotMeals(feedback: Feedback[], entry: PlannedMeal | null | undefined, date: string, slotId: string, except?: string | null): SlotMeal[] {
  const ate = dishesOf(feedback, date, slotId, except);
  if (ate.length) return ate.map((f) => ({ kind: "eaten" as const, key: f.id, title: f.meal.title, card: f }));
  // B187: cooked for this slot on another phone, whose plan this one does not know: its record says what stands here (only)
  if (!entry) return feedback.filter((f) => f.status === "prepared" && f.waits && f.slot?.date === date && f.slot.slotId === slotId).map((f) => { const a = aggregate(f.meal.items); return { kind: "planned" as const, key: f.id, title: f.meal.title, kcal: Math.round(a.calories ?? 0), protein: Math.round(a.protein ?? 0), mealId: f.recipeId, k: null, cooked: f.id, only: true as const }; });
  if (entry.skipped) return [];
  if (entry.dishes?.length) return entry.dishes.map((d, k) => ({ kind: "planned" as const, key: `p${k}`, title: d.title, kcal: d.kcal, protein: d.protein, mealId: d.mealId, k, ...(d.cooked ? { cooked: d.cooked } : {}) }));
  return [{ kind: "planned" as const, key: "p", title: entry.title, kcal: entry.kcal, protein: entry.protein, mealId: entry.mealId, k: null, ...(entry.cooked ? { cooked: entry.cooked } : {}) }];
}

// an eaten meal out of its slot: the same record, in no slot, and it counts nowhere. The cook it came from ends as it does when
// the meal is deleted (B167): nothing asks how a meal that was not eaten carried me.
export function outOfSlot(s: PilotState, id: string): PilotState {
  // B187: the same for a meal cooked for a slot whose time is still ahead
  if (!s.feedback.some((f) => f.id === id && (f.status === "eaten" || (f.status === "prepared" && f.waits)))) return s;
  const own = s.cook && (s.cook as { cardId?: string }).cardId === id;
  const cook = own ? (s.cook!.stage === "carry" ? undefined : { ...s.cook!, cardId: undefined }) : s.cook;
  return { ...s, feedback: s.feedback.map((f) => { if (f.id !== id) return f; const { slot, which: _w, waits: _a, asPlanned: _p, ...rest } = f; void _w; void _a; void _p; return { ...rest, status: "not-used" as const, ...(slot ? { outOf: slot } : {}) }; }), ...(cook !== s.cook ? { cook } : {}) };
}

// a planned meal, or one dish of it, as the record it keeps when it leaves the plan: the foods as the plan counted them. A meal
// with a title and numbers only (a snack the coach wrote) is one food with its name that gives them (src/oneFood.ts).
export function recordOfPlanned(m: PlannedMeal, k: number | null, ids: { card: string; meal: string }, at: string): Feedback {
  const d = k === null ? null : m.dishes?.[k] ?? null;
  const foods: Ingredient[] = d ? dishItems(m, k!) : plannedPortion(m, ids.meal, at)?.items ?? [];
  const one = d ?? m, items = foods.length ? foods : asOneFood(one.title, one.kcal, one.protein, at), weight = aggregate(items).weight;
  return { id: ids.card, meal: { id: one.mealId ?? ids.meal, title: one.title, items: structuredClone(items), portion: weight || 1, savedAt: at, ...(one.for ? { for: one.for } : {}) }, status: "not-used", ...(one.mealId ? { recipeId: one.mealId } : {}), ...(one.own ? { own: true as const } : {}),
    taste: "", notes: "", createdAt: at, ...(foods.length ? {} : { gave: { kcal: one.kcal, protein: one.protein } }) };
}
// what is left of the plan's meal without that dish: null when the slot is open again
export const planWithout = (m: PlannedMeal, k: number | null): PlannedMeal | null => (k === null || !m.dishes?.length ? null : withoutDish(m, k));

// I ate it on Today logs the planned meal and leaves it in the plan. Out of the slot, that one meal is out of both, or the
// cross would leave the same meal there as planned. keep: its foods in the plan are not the ones eaten, so they get a record.
export function samePlanned(f: Feedback, entry: PlannedMeal | null | undefined, others: Feedback[]): { same: boolean; keep: boolean } {
  const is = (x: Feedback) => !!entry && ((!!entry.mealId && (x.recipeId === entry.mealId || x.meal.id === entry.mealId)) || x.meal.title.trim().toLowerCase() === entry.title.trim().toLowerCase());
  if (!entry || entry.skipped || !is(f) || others.some(is)) return { same: false, keep: false };
  return { same: true, keep: itemsSig(plannedPortion(entry, "s", "")?.items ?? []) !== itemsSig(f.meal.items) };
}

// B187 (0.4.19, AC3): the cross on Today and in the Plan. An eaten meal leaves its slot and keeps its record; a planned one, or a
// dish of it, leaves the plan with a record of its own. mine: the dish is the plate on the Plate, which keeps its foods there.
// Returns the state and what the plan holds after it (undefined: the plan stays as it is).
export function takeOut(s: PilotState, entry: PlannedMeal | null | undefined, x: { date: string; slotId: string; cardId?: string | null; k?: number | null }, ids: { card: string; meal: string }, at: string): { state: PilotState; entry?: PlannedMeal | null } {
  const on = s.plannedAt && s.plannedAt.date === x.date && s.plannedAt.slotId === x.slotId ? s.plannedAt : null;
  if (x.cardId) {
    const f = s.feedback.find((c) => c.id === x.cardId); if (!f) return { state: s };
    const state = outOfSlot(s, f.id);
    // the one meal is out of both: the plan does not bring it back as planned. Its foods in the plan, when others, keep a record
    const twin = samePlanned(f, entry, dishesOf(s.feedback, x.date, x.slotId, f.id));
    if (!entry || !twin.same) return { state };
    return { state: twin.keep && !entry.settled ? { ...state, feedback: [recordOfPlanned(entry, null, ids, at), ...state.feedback] } : state, entry: null };
  }
  if (!entry) return { state: s };
  const k = x.k ?? null, left = planWithout(entry, k), link = k === null ? null : entry.dishes?.[k]?.cooked ?? null, links = k === null ? [entry.cooked, ...(entry.dishes ?? []).map((d) => d.cooked)].filter((i): i is string => !!i) : link ? [link] : [];
  const mine = !!on && (!on.add || k === null || k === (entry.dishes?.length ?? 1) - 1);
  let state = links.reduce((n, id) => outOfSlot(n, id), s);
  if (!links.length && !(mine && !on!.add)) state = { ...state, feedback: [{ ...recordOfPlanned(entry, k, ids, at), outOf: { date: x.date, slotId: x.slotId } }, ...state.feedback] };
  if (on) state = { ...state, plannedAt: mine ? undefined : { ...on, was: on.was ? planWithout(on.was, on.was.dishes?.length ? k : null) : null, ...(left?.dishes?.length ? {} : { add: undefined }) } };
  return { state, entry: left };
}
