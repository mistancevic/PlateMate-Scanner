// R12 (0.2.38, Milan 18 October 2026, 13:55 and 14:36, board RS9): the whole recipe in your portions, not the recipe's numbers.
// A plate sized for your lunch makes the whole recipe about N of your lunches; the rest is left, each the size of your lunch.
export const plural = (w: string) => (/(ch|sh|s|x|z)$/.test(w) ? `${w}es` : `${w}s`);
export const yourPortions = (wholeKcal: number, plateKcal: number) => (plateKcal > 0 ? Math.max(1, Math.round(wholeKcal / plateKcal)) : 1);
// DT376 (0.4.12, board Stories330; Coach Milan, Go 14 December 2026, 09:58; product model 3.3): what a recipe gives me for my
// goal. A recipe's Makes is its cook's count, the same for everyone. My serving follows my goal: the whole recipe counted in a
// full meal of my day, at least 1, and one serving's weight, the recipe's weight over that count, to 5 g. Calculated where it
// shows, never stored. No goal, or a recipe with no energy or weight: nothing to say.
export function forGoal(wholeKcal: number | null | undefined, wholeGrams: number | null | undefined, mealKcal: number | null | undefined): { n: number; grams: number } | null {
  if (!mealKcal || mealKcal < 150 || !wholeKcal || wholeKcal <= 0 || !wholeGrams || wholeGrams <= 0) return null;
  const n = yourPortions(wholeKcal, mealKcal);
  return { n, grams: Math.max(5, Math.round(wholeGrams / n / 5) * 5) };
}
