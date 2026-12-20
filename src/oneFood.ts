// B187 (0.4.19): a meal with a title and numbers but no foods (a snack the coach wrote): one food with its name that gives those
// numbers, so the meal counts and the app can read it. Until 0.4.18 such a meal, taken out of its slot, was stored with no food,
// and the app set it aside the next time it opened (a meal without foods is refused, DT358); repairState gives it its food back.
import type { Ingredient } from "./pilot";
export function asOneFood(title: string, kcal: number, protein: number, at: string): Ingredient[] {
  const grams = Math.max(100, Math.ceil(kcal / 900) * 100, Math.ceil(protein / 100) * 100), per = 100 / grams;
  return [{ id: "as-planned", food: { id: "as-planned", name: title.trim() || "Meal", brand: "estimate", basis: "100g", source: "estimate", notes: "", reviewedAt: at, readyToEat: true,
    calories: (kcal || Math.round(protein * 4)) * per, protein: protein * per, fats: null, carbs: null, fiber: null } as unknown as Ingredient["food"], grams, locked: false }];
}
