// B168 and DT349 (0.3.193, board B168 and DT349, canvas Page 6; nutrition rule N17): a serving is the recipe's equal share,
// the same for everyone; a portion is mine, calculated for a meal on a day.

import { wholeOnPlate } from "./counted";

// My portion as a share of the whole recipe: the meal's energy over the recipe's, never more than the whole recipe.
export const portionShare = (mealKcal: number, wholeKcal: number | null | undefined): number =>
  wholeKcal && wholeKcal > 0 && mealKcal > 0 ? Math.min(1, mealKcal / wholeKcal) : 1;

// How many of these portions the whole recipe is, to a tenth: 3.0 of your dinner portions.
export const portionsInWhole = (share: number): number => Math.round((1 / share) * 10) / 10;

// DT394 (0.4.22, board Stories345): how many I cook, asked nowhere and said in one line on Get it ready. It belongs to one cook: a
// recipe opens with what it makes, and the number I pick goes into that cook only. Servings: 1 to 5 and a field, 20 at the most.
// Pieces (cookies): half a batch, one and two, and a field, 100 at the most. A recipe that makes more can be cooked as it is.
export type Makes = { n: number; unit: string };
export const MOST_SERVINGS = 20, MOST_PIECES = 100;
export const inServings = (unit: string): boolean => /^(portions?|servings?)$/i.test(unit.trim());
export const mostOf = (m: Makes): number => Math.max(inServings(m.unit) ? MOST_SERVINGS : MOST_PIECES, m.n);
export const cookChips = (m: Makes): number[] =>
  inServings(m.unit) ? [1, 2, 3, 4, 5] : [...new Set([Math.ceil(m.n / 2), m.n, m.n * 2])].filter((n) => n >= 1 && n <= mostOf(m));
// what was typed: whole numbers; nothing or 0 brings the last count back; more than the most takes the most, and says so
export const typedCount = (raw: string, last: number, m: Makes): { n: number; over: boolean } => {
  const x = Number(raw.replace(/\D/g, "").slice(0, 6)), most = Math.max(mostOf(m), last);
  return !x ? { n: last, over: false } : x > most ? { n: most, over: true } : { n: x, over: false };
};
type Cooked = { grams: number; food: { id: string; name: string }; optional?: unknown; count?: any };
// a food used in place of another while cooking, or one more: the plate knows it, the recipe does not. In the order they stand
export function withPlateFoods<T extends Cooked>(recipe: T[], plate: T[], plateN: number, recipeN: number): T[] {
  const on = plate.filter((i) => !i.optional), has = new Set(on.map((i) => i.food.id)), own = new Set(recipe.map((i) => i.food.id));
  const extra = on.filter((i) => !own.has(i.food.id)), gone = recipe.filter((i) => !has.has(i.food.id));
  if (!extra.length || gone.length > extra.length) return recipe;
  const put = new Map(gone.map((i, k) => [i, extra[k]]));
  return [...recipe.map((i) => (put.has(i) ? { ...i, food: put.get(i)!.food, count: undefined } : i)), ...extra.slice(gone.length).map((i) => ({ ...i, grams: (i.grams * recipeN) / Math.max(1, plateN) }))];
}
// the foods to weigh for this count; eggs and bananas whole
export function foodsFor<T extends Cooked>(items: T[], from: number, n: number): T[] {
  if (n === from || !(from > 0)) return items;
  const sized = items.map((i) => ({ ...i, grams: (i.grams * n) / from }));
  return wholeOnPlate(sized) ?? sized;
}
