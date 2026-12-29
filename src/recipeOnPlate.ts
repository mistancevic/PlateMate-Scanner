// DT400 (0.4.34, board Stories354; Coach Milan, Go 29 December 2026, 07:26; product model 3.15, R6): the recipe that is on the Plate, so
// the line under its name can say before a change that it stays. By the recipe, never by the name alone: opened from its slot or put
// there (plateRecipeId), read from a link (fromRecipe), or one dish of it. After the app was closed a plate in no slot has lost that
// id: then it is a recipe of the same name that still shares at least half of its foods. A meal with no steps is no recipe.
import type { Meal, PilotState } from "./pilot";
import { hasSteps } from "./recipeMark";
export function recipeOnPlate(s: Pick<PilotState, "items" | "title" | "meals" | "fromRecipe">, plateRecipeId?: string | null): Meal | null {
  if (!s.items.length) return null;
  const dish = s.items[0].dish?.id, one = dish && s.items.every((i) => i.dish?.id === dish) ? dish : null, id = plateRecipeId ?? s.fromRecipe ?? one;
  const by = id ? s.meals.find((m) => m.id === id) : undefined; if (by) return hasSteps(by) ? by : null;
  const name = (s.title ?? "").trim(); if (!name || name === "DaaM") return null;
  const mine = new Set(s.items.map((i) => i.food.id));
  return s.meals.find((m) => m.title === name && hasSteps(m) && m.items.length > 0 && m.items.filter((i) => mine.has(i.food.id)).length * 2 >= m.items.length) ?? null;
}
