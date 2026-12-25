// DT391 (0.4.26, boards Stories344 and Stories344-2; Coach Milan, Go 25 December 2026, 19:28): Chef Mealan's lines when the steps and the
// foods do not fit: what the steps use and Foods does not have, what Add to Foods put there, and a step he changed. The news comes
// first; what I decide about stands in bold right over the buttons, with nothing in between.
import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { X } from "lucide-react";
import type { Ingredient, Meal, PilotState } from "../pilot";
import { addMissing, missingIn, recipeWith, type DishKey, type Missing } from "../dishRead";
import { withBefore } from "../recipeCorrect";
import { chefCount } from "../recipeBuilder";
import { foodName } from "../reference";
import { getLang } from "../lang";
import { ChefLine } from "./ChefLine";
import { say } from "../chefScript";
import { fmt } from "../ui";
import { w, wn, type WordKey } from "../words";

export function DishLine({ text, ask, children, onClose, className = "" }: { text: string; ask?: string; children?: ReactNode; onClose: () => void; className?: string }) {
  return (
    <ChefLine className={`plate-note rq-change dish-line ${className}`} text={text} beside={<button type="button" className="icon plate-note-x" aria-label={w("plate.close")} onClick={onClose}><X size={20} /></button>}>
      {ask && <p className="rq-change-ask">{ask}</p>}
      {children && <div className="plate-note-go rq-change-go">{children}</div>}
    </ChefLine>
  );
}
const NAME: Record<DishKey, WordKey> = { water: "recipe.missWater", salt: "recipe.missSalt", pepper: "recipe.missPepper" };
// Water, 1 litre. Salt. Pepper. An amount only where the steps give it
const oneMissing = (m: Missing) => { const food = w(NAME[m.key]);
  if (m.key !== "water" || m.guess) return `${food}.`;
  return `${m.grams >= 1000 && m.grams % 100 === 0 ? wn("recipe.missLitres", m.grams / 1000, { food }) : w("recipe.missMl", { food, n: fmt(m.grams, 0) })}.`; };
export const missingWords = (l: Missing[]) => l.map(oneMissing).join(" ");
const listed = (l: string[]) => { try { return new Intl.ListFormat(getLang(), { style: "long", type: "conjunction" }).format(l); } catch { return l.join(", "); } };
const low = (s: string) => (getLang() === "de" ? s : s.charAt(0).toLowerCase() + s.slice(1));
// what Add to Foods did: the foods with their grams, one serving before and now, and which amounts are his guess
export type Added = { ids: string[]; guess: string[]; was: number };
export function addedWords(a: Added, items: Ingredient[], serves: number, one: string, weigh = true): string {
  const its = items.filter((i) => a.ids.includes(i.id)); if (!its.length) return "";
  const g = items.reduce((n, i) => n + (i.grams > 0 ? i.grams : 0), 0), n = Math.max(1, serves), guess = its.filter((i) => a.guess.includes(i.id)).map((i) => low(i.food.refId === "black-pepper" ? w("recipe.missPepper") : foodName(i.food)));
  // the amount the person has typed since is theirs, so the line follows the foods
  return [say("dishAdded", listed(its.map((i) => `${low(foodName(i.food))}, ${fmt(i.grams, 0)} g`))), weigh ? say("dishServing", one, fmt(g / n, 0), fmt(a.was / n, 0)) : "",
    guess.length > 1 ? say("dishGuess", listed(guess)) : guess.length ? say("dishGuessOne", guess[0]) : ""].filter(Boolean).join(" ");
}

// the recipe's own page, over the steps, when they were just read from a link or a screenshot, or just written by Chef Mealan (AC8)
export function DishOnPage({ meal, wrote, setState, newId, own }: { meal: Meal; wrote: boolean; own: boolean; setState: (f: (s: PilotState) => PilotState) => void; newId: () => string }) {
  const [shut, setShut] = useState(false), [added, setAdded] = useState<Added | null>(null);
  useEffect(() => { setShut(false); setAdded(null); }, [meal.id, wrote]);
  const steps = meal.steps?.length ? meal.steps : meal.source?.steps ?? [], serves = meal.makes?.n ?? chefCount(meal.items, meal.kind);
  const miss = useMemo(() => missingIn(steps, meal.items, meal.cooking ?? [], serves), [JSON.stringify(steps), meal.items, meal.cooking, serves]); // eslint-disable-line react-hooks/exhaustive-deps
  if (shut) return null;
  const put = (change: (m: Meal, s: PilotState) => { items: Ingredient[]; foods?: PilotState["foods"] }) => setState((s) => { const m = s.meals.find((x) => x.id === meal.id); if (!m) return s;
    const c = change(m, s), next = recipeWith(m, c.items); return { ...s, ...(c.foods ? { foods: c.foods } : {}), meals: s.meals.map((x) => (x.id === m.id ? (own ? next : withBefore(m, next, new Date().toISOString())) : x)) }; });
  if (added && added.ids.some((id) => meal.items.some((i) => i.id === id))) return (
    <DishLine text={addedWords(added, meal.items, serves, "", false)} onClose={() => setShut(true)}>
      <button type="button" className="pill pill-small rq-undo" onClick={() => { put((m) => ({ items: m.items.filter((i) => !added.ids.includes(i.id)) })); setAdded(null); }}>{w("recipe.undo")}</button>
    </DishLine>);
  if (!miss.length) return null;
  const add = () => { const ids = miss.map(() => newId()); setAdded({ ids, guess: ids.filter((_, k) => miss[k].guess), was: 0 });
    put((m, s) => { const r = addMissing(m.items, s.foods, miss, newId, ids); return { items: r.items, foods: r.foods }; }); };
  return (
    <DishLine text={say(wrote ? "dishWrote" : "dishMissing")} ask={missingWords(miss)} onClose={() => setShut(true)}>
      <button type="button" className="pill pill-small dish-add" onClick={add}>{w("recipe.addToFoods")}</button>
    </DishLine>);
}
