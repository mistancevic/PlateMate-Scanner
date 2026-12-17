// DT346, release 2 (0.3.211, board Stories313; product model docs/product-model.md, part 5): My meals. What I ate, one line
// per dish, the most eaten first. It fills by itself from the meals in my days: nothing is saved to get it, and nothing it
// shows is written anywhere. A dish is the same recipe, or the same name with the same foods; names that differ only in
// capitals or spaces are one dish. Only meals I ate count, not meals planned or prepared and not eaten.
// A dish keeps its place once it has a recipe: it then says so and leads to it (Coach Milan 30 November 10:41: do not make
// it leave, it may feel lost). The recipe made from it keeps the dish's key (Meal.fromMeal), so the two find each other.
import type { Feedback, Meal } from "./pilot";
import { hasSteps } from "./recipeMark";

export type MealDish = { key: string; title: string; cards: Feedback[]; last: Feedback; n: number; recipe: Meal | null; hasRecipe: boolean };

const fold = (x: string) => x.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
// the dish a meal I ate belongs to: its name and the set of its foods, amounts left out
export const dishKey = (meal: Pick<Meal, "title" | "items">) =>
  `${fold(meal.title || "")}|${[...new Set((meal.items ?? []).map((i) => fold(i.food?.name ?? "")).filter(Boolean))].sort().join("+")}`;

// the recipe of a dish: one made from it (fromMeal), one a meal of it points at, or one I saved with the same name and foods
export function recipeOfDish(key: string, cards: Feedback[], meals0: Meal[]): Meal | null {
  // DT364 B (0.3.219): a draft is not a recipe yet; the dish's Prep steps opens it on the Plate
  const meals = meals0; // DT382 (0.4.17): a Draft of before is a normal recipe
  const made = meals.find((m) => m.fromMeal?.key === key);
  if (made) return made;
  for (const f of cards) { const r = f.recipeId ? meals.find((m) => m.id === f.recipeId) : undefined; if (r) return r; }
  const same = meals.find((m) => m.from !== "coach" && !m.memberOf && dishKey(m) === key);
  if (same) return same;
  // DT363 (0.4.0): the one list shows a dish once, as its recipe; the meal's page already says "Has a recipe" when the
  // meal is the recipe's own or carries its name (PastMeal.recipeOfEaten), so the list goes by the same rule
  for (const f of cards) { const r = meals.find((m) => !m.memberOf && (m.id === f.meal?.id || (!!f.meal?.title && m.title === f.meal.title))); if (r) return r; }
  return null;
}

export function dishesOf(feedback: Feedback[], meals: Meal[]): MealDish[] {
  const by = new Map<string, Feedback[]>();
  for (const f of feedback) {
    if (f.status !== "eaten" || !f.meal || !(f.meal.items?.length)) continue;
    // a meal of a recipe belongs to that recipe's dish, whatever amounts it was eaten at
    const r = f.recipeId ? meals.find((m) => m.id === f.recipeId) : undefined;
    const key = r ? (r.fromMeal?.key ?? dishKey(r)) : dishKey(f.meal);
    by.set(key, [...(by.get(key) ?? []), f]);
  }
  const out: MealDish[] = [];
  for (const [key, cards] of by) {
    const sorted = [...cards].sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    const recipe = recipeOfDish(key, sorted, meals);
    out.push({ key, title: sorted[0].meal.title, cards: sorted, last: sorted[0], n: sorted.length, recipe, hasRecipe: Boolean(recipe && hasSteps(recipe)) });
  }
  // the most eaten first; among the same count, the one eaten last
  return out.sort((a, b) => b.n - a.n || (a.last.createdAt < b.last.createdAt ? 1 : -1));
}

// the dish's foods as a new recipe for Recipe builder: copied, so nothing of the meals I ate is touched
export function draftOfDish(d: MealDish, id: string, now: string): Meal {
  const m = d.last.meal;
  const items = (m.items ?? []).map((i) => ({ ...structuredClone(i), id: `${id}-${i.id}` }));
  return { id, title: m.title, items, portion: items.reduce((s, i) => s + (i.grams || 0), 0), savedAt: now, steps: [], fromMeal: { key: d.key, title: d.title } };
}
