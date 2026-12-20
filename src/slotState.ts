// B186 (0.4.18, board Stories341; Coach Milan, Go 20 December 2026, 11:04; product model 3.8, R9): eaten, planned and the slot
// are the state of a meal. The cross in the sheet Plan it takes a meal out of its slot and deletes nothing: what I ate keeps
// its record (foods, note, taste, photos) and only says not eaten, in no slot; a planned meal, stored in the plan alone until
// now, gets such a record as it leaves the plan. "not-used" is a status the app has had since its first versions, and every
// count leaves it out. Pure rules, so the tests and the app read the same.
import { dishesOf } from "./dishes";
import { dishItems, itemsSig, plannedPortion, withoutDish, type PlannedMeal } from "./planned";
import { type Feedback, type Ingredient, type PilotState } from "./pilot";

// the meals a slot holds, one card each. eaten: what was logged there; with nothing eaten, what the plan holds, dish by dish
// (k: which dish; null: the meal is one). The plate on the Plate is left out: it has a card of its own.
export type SlotMeal =
  | { kind: "eaten"; key: string; title: string; card: Feedback }
  | { kind: "planned"; key: string; title: string; kcal: number; protein: number; mealId?: string; k: number | null };
export function slotMeals(feedback: Feedback[], entry: PlannedMeal | null | undefined, date: string, slotId: string, except?: string | null): SlotMeal[] {
  const ate = dishesOf(feedback, date, slotId, except);
  if (ate.length) return ate.map((f) => ({ kind: "eaten" as const, key: f.id, title: f.meal.title, card: f }));
  if (!entry || entry.skipped) return [];
  if (entry.dishes?.length) return entry.dishes.map((d, k) => ({ kind: "planned" as const, key: `p${k}`, title: d.title, kcal: d.kcal, protein: d.protein, mealId: d.mealId, k }));
  return [{ kind: "planned" as const, key: "p", title: entry.title, kcal: entry.kcal, protein: entry.protein, mealId: entry.mealId, k: null }];
}

// an eaten meal out of its slot: the same record, in no slot, and it counts nowhere. The cook it came from ends as it does when
// the meal is deleted (B167): nothing asks how a meal that was not eaten carried me.
export function outOfSlot(s: PilotState, id: string): PilotState {
  if (!s.feedback.some((f) => f.id === id && f.status === "eaten")) return s;
  const own = s.cook && (s.cook as { cardId?: string }).cardId === id;
  const cook = own ? (s.cook!.stage === "carry" ? undefined : { ...s.cook!, cardId: undefined }) : s.cook;
  return { ...s, feedback: s.feedback.map((f) => { if (f.id !== id) return f; const { slot: _s, which: _w, ...rest } = f; void _s; void _w; return { ...rest, status: "not-used" as const }; }), ...(cook !== s.cook ? { cook } : {}) };
}

// a planned meal, or one dish of it, as the record it keeps when it leaves the plan: the foods as the plan counted them. A meal
// with a title and numbers only (a snack the coach wrote) has no foods; its numbers stay with it.
export function recordOfPlanned(m: PlannedMeal, k: number | null, ids: { card: string; meal: string }, at: string): Feedback {
  const d = k === null ? null : m.dishes?.[k] ?? null;
  const items: Ingredient[] = d ? dishItems(m, k!) : plannedPortion(m, ids.meal, at)?.items ?? [];
  const one = d ?? m, weight = items.reduce((n, i) => n + (i.grams > 0 ? i.grams : 0), 0);
  return { id: ids.card, meal: { id: one.mealId ?? ids.meal, title: one.title, items: structuredClone(items), portion: weight > 0 ? weight : 1, savedAt: at }, status: "not-used", ...(one.mealId ? { recipeId: one.mealId } : {}),
    taste: "", notes: "", createdAt: at, ...(items.length ? {} : { gave: { kcal: one.kcal, protein: one.protein } }) };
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
