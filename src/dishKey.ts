// the dish a meal belongs to: its name and the set of its foods, amounts left out. A file of its own since DT401 (0.4.28), because
// both what I ate (myMeals.ts) and the meals of a recipe (carry.ts) go by it
import type { Meal } from "./pilot";
const fold = (x: string) => x.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
export const dishKey = (meal: Pick<Meal, "title" | "items">) =>
  `${fold(meal.title || "")}|${[...new Set((meal.items ?? []).map((i) => fold(i.food?.name ?? "")).filter(Boolean))].sort().join("+")}`;
