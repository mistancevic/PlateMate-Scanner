// DT375 (0.4.36, board Stories356; Coach Milan, Go 30 December 2026, 07:28): what a planned meal says while I cook it and after.
// Its card on Today and in the Plan, and the Plan block of its page, read this one rule: Planned, Cooking now with the step, or
// Cooked. Nothing is stored for it: the cook knows its meal (src/clock.ts, slotOfCook), and a meal cooked before its time has its
// record, which waits for the clock (B187). Pure rules, so the tests and the app read the same.
import type { PilotState } from "./pilot";
import type { PlannedMeal } from "./planned";
import { stepAt, type Cook } from "./cooking";
import { dishOfCook, slotOfCook, waitsFor } from "./clock";
import { w } from "./words";

type SlotsOf = (date: string) => { id: string; name: string; time: string }[];
type At = { date: string; slotId: string };
type Dish = { title: string; mealId?: string; cooked?: string };
export type CookSays = { kind: "cooking"; at: { k: number; n: number } | null } | { kind: "cooked" };

const nameOf = (c: Cook) => ({ title: c.title, mealId: c.plateRecipeId ?? c.recipeId ?? c.filling?.mealId ?? null });
const isDish = (c: Cook, d: Dish) => dishOfCook({ title: d.title, mealId: d.mealId } as PlannedMeal, nameOf(c)) !== null;
// the open cook, when it is the cook of that slot
export const cookFor = (s: Pick<PilotState, "cook">, x: At, slotsOf: SlotsOf): Cook | null => {
  const c = s.cook; if (!c || c.stage !== "make") return null;
  const at = slotOfCook(c, slotsOf); return at && at.date === x.date && at.slotId === x.slotId ? c : null;
};
export function cookSays(s: Pick<PilotState, "cook" | "feedback">, x: At, d: Dish, slotsOf: SlotsOf): CookSays | null {
  const c = cookFor(s, x, slotsOf);
  if (c && isDish(c, d)) return { kind: "cooking", at: stepAt(c) };
  return d.cooked && s.feedback.some((f) => f.id === d.cooked && waitsFor(f)) ? { kind: "cooked" } : null;
}
export const cookWord = (y: CookSays) => (y.kind === "cooked" ? w("today.cooked") : y.at ? w("today.cookingStep", { k: y.at.k, n: y.at.n }) : w("today.cookingNow"));

// AC6: the meal I am cooking left its slot (the cross, Empty, or another meal in its place). The cook stays as it is, with its
// steps, ticks and photos, and is a meal in no slot from then on, or Cooked would put it back where I took it out.
export function cookOut(s: PilotState, x: At, out: Dish[], left: Dish[], slotsOf: SlotsOf): PilotState {
  const c = cookFor(s, x, slotsOf);
  if (!c || c.inView || !out.some((d) => isDish(c, d)) || left.some((d) => isDish(c, d))) return s;
  const { pick, plannedAt, recorded, ...plate } = c.plate; void pick; void plannedAt; void recorded;
  return { ...s, cook: { ...c, filling: undefined, plate } };
}
export const dishesIn = (m: PlannedMeal | null | undefined): Dish[] => (!m || m.skipped ? [] : m.dishes?.length ? m.dishes : [m]);
