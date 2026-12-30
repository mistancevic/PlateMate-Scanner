// DT202 (0.3.75, board Stories174; Coach Milan 1 November 17:48, 3 November 19:22 to 19:39, Go): a mark on each recipe. From the
// kitchen: cooked at least once, to the end of Eat (its first eaten card says when), or marked I cooked this when published.
// On paper: calculated from labels and food tables, not cooked yet.
import type { Feedback, Meal } from "./pilot";
import { cookedCardsOf } from "./carry";
import { w, dateV } from "./words";
export type KitchenMark = { cooked: boolean; at: string | null };
export function kitchenMark(m: Pick<Meal, "id" | "title" | "cookedAt" | "fromMeal">, cards: Feedback[]): KitchenMark {
  // DT375 (0.4.36, AC8): cooked for a meal still ahead: its record waits for the clock, and the recipe is from the kitchen now
  const waits = cookedCardsOf(m, cards.filter((f) => f.status === "prepared" && f.waits).map((f) => ({ ...f, status: "eaten" as const })));
  const first = cookedCardsOf(m, cards).filter((f) => !f.asPlanned || !!f.prep) /* B187: counted by the clock is not cooked */.map((f) => f.createdAt).sort()[0] ?? null;
  const at = [m.cookedAt, first].filter(Boolean).sort()[0] ?? null;
  // a meal of another day is not dated yet: its record has the day it is for, not the day I cooked it
  const now = new Date(), soon = waits.map((f) => f.createdAt).filter((d) => new Date(d).toDateString() === now.toDateString()).sort()[0] ?? null;
  return { cooked: Boolean(at) || waits.length > 0, at: at ?? soon };
}
// DT243 part two: the words live in src/i18n/en.json (recipe.mark*)
export const MARK_WORDS = { get cooked() { return w("recipe.markCooked"); }, get paper() { return w("recipe.markPaper"); } };
export const markWord = (k: { cooked: boolean }) => (k.cooked ? MARK_WORDS.cooked : MARK_WORDS.paper);
// DT346 (0.3.210, board Stories313; product model R3, docs/product-model.md): a dish with steps is a Recipe, one with no steps a
// Meal. Its own steps, or the original's steps read from a screenshot or a link, count.
export const hasSteps = (m: { steps?: string[]; source?: { steps?: string[] } }) => (m.steps?.length ?? 0) > 0 || (m.source?.steps?.length ?? 0) > 0;
export const kindWord = (recipe: boolean) => (recipe ? w("recipe.kindRecipe") : w("recipe.kindMeal"));
export const markLine = (k: KitchenMark) =>
  k.cooked ? (k.at ? w("recipe.markLineCookedOn", { date: dateV(new Date(k.at), { day: "numeric", month: "long" }) }) : w("recipe.markLineCooked"))
  : w("recipe.markLinePaper");
