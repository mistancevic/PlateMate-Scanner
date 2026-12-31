// DT356 (0.4.38, board Stories358; Coach Milan, Go 30 December 2026, 23:16; product model 3.16, the row Table): a plate can hold
// food for several portions. The Plate keeps every food at the grams for all; I say how many portions it is, and one portion is my
// meal: in Today, in the Plan and when I ate it. This file is the only place that divides or puts together again.
//
// How it is kept: plateFor, my number, beside the plate's foods, with the plate's own start (plateAt). A number of another plate is
// never read: an app of 0.4.37 on another phone does not know plateFor and leaves it standing when it starts a new plate there, and
// that plate has another start. A meal in the plan or a meal I ate holds one portion, as it always did, and `for` says of how many it
// is one: so nothing that reads them changes, and opened on the Plate again it has all its foods and my number back.
// Plain state in, state out, so the unit tests read it without a screen.
import type { Ingredient, Meal, PilotState } from "./pilot";

export const MOST_PORTIONS = 100;
const whole = (n: unknown) => (typeof n === "number" && Number.isFinite(n) && n >= 1 ? Math.min(MOST_PORTIONS, Math.round(n)) : 1);
type OnPlate = Pick<Partial<PilotState>, "plateFor" | "plateAt">;
// did I say a number for this plate? One is a number too, once I tapped it
export const saidPortions = (s: OnPlate): number | null => (s.plateFor && s.plateFor.at === s.plateAt && s.plateFor.n >= 1 ? whole(s.plateFor.n) : null);
export const portionsOn = (s: OnPlate): number => saidPortions(s) ?? 1;
export function withPortions<T extends OnPlate>(s: T, n: number, now: string): T {
  const at = s.plateAt ?? now;
  return { ...s, plateAt: at, plateFor: { n: whole(n), at } };
}
// one portion of the plate: the same foods, each divided by my number, never rounded here
export const forOne = (items: Ingredient[], n: number): Ingredient[] => (n > 1 ? items.map((i) => ({ ...i, grams: i.grams / n })) : items);
// and all of it again. was: the plate before, so a food nothing changed keeps the very grams it had
export function allOf<T extends { id: string; food: { id: string }; grams: number }>(items: T[], n: number, was: { id: string; food: { id: string }; grams: number }[] = []): T[] {
  if (!(n > 1)) return items;
  return items.map((i) => { const b = was.find((x) => x.id === i.id && x.food.id === i.food.id);
    return { ...i, grams: b && Math.abs(b.grams / n - i.grams) < 0.01 ? b.grams : Math.round(i.grams * n * 10) / 10 }; });
}
// what a meal of the plan or a meal I ate says: one of how many
export const ofMany = (n: number): { for?: number } => (whole(n) > 1 ? { for: whole(n) } : {});
export const forOf = (m: { for?: number } | null | undefined): number => whole(m?.for);
// the foods of such a meal for all its portions, as they were on the Plate
export const wholeOf = (m: Pick<Meal, "items" | "for">): Ingredient[] => allOf(m.items, forOf(m));
