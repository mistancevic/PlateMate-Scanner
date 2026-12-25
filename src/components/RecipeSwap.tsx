// DT366 (0.4.10, board Stories328; Coach Milan, Go 13 December 2026, 00:53; product model 3.1, Recipe builder): DT83's parts,
// moved from the recipe page's own edit onto the Plate while it is Recipe builder, as they were. The search over every food
// (my foods, then the foods without a label, raw ones too), the choice In place of (the same energy or the same weight, both
// with their grams), and the line that says what changed for one portion, with Undo. DT83 (Milan 23 October 2026, 16:49 and
// 20:00) is the journey invariant: tests/flows/recipe-swap.cjs.
import { useState } from "react";
import { X } from "lucide-react";
import type { Food, Ingredient, Meal } from "../pilot";
import { findReference, foodName, referenceFood } from "../reference";
import { ChefLine } from "./ChefLine";
import { say } from "../chefScript";
import { getLang } from "../lang";
import { addedIn, changedToday, goneIn, mainGone, shortName, twoFoods } from "../recipeCorrect";
import { fmt } from "../ui";
import { w, wn, wIn, wordV, type Val, type WordKey } from "../words";
import { changeOf, sameKind, swapChoices, type SwapWay } from "../swap";
import { tokenOf } from "../steps";

const lineV = (k: WordKey, v?: Record<string, Val>): Val => (l) => wIn(l, k, v);
const whole = (n: number) => fmt(n, 0);

// the steps name a food by its row; a food that takes another's place takes its place in the steps too (DT83, 21:56)
export const followSteps = (steps: string[], oldId: string, next: Ingredient) => steps.map((x) => x.replace(/\[\[i:([^|\]]*)\|[^\]]*\]\]/g, (t, id: string) => (id === oldId ? tokenOf(next) : t)));
// how many steps a follow changed, and the line that says so
export const followedLine = (before: string[], after: string[], food: string, old: string) => { const n = after.filter((x, j) => x !== before[j]).length; return n ? wn("recipe.stepsFollow", n, { food, old }) : null; };
// the new row for a food that takes another's place, by the way chosen
export function placed(old: Ingredient, food: Food, way: SwapWay, id: string): Ingredient {
  const grams = swapChoices(old, food).find((c) => c.way === way)?.grams ?? old.grams;
  return { id, food, grams, locked: old.locked, ...(old.part ? { part: old.part } : {}), ...(old.role ? { role: old.role } : {}) };
}

// the search: my foods first, then the foods without a label (raw rice, cabbage)
export function FoodFind({ foods, items, title, onPick, onClose, newId }: { foods: Food[]; items: Ingredient[]; title?: string | null; onPick: (f: Food) => void; onClose: () => void; newId: () => string }) {
  const [find, setFind] = useState("");
  const q = find.trim();
  const refMatches = q.length < 2 ? [] : findReference(q, 6, q.length < 3).filter((r) => !foods.some((f) => f.name.toLowerCase() === r.en.toLowerCase()) && !items.some((i) => i.food.name.toLowerCase() === r.en.toLowerCase()));
  const onIt = new Set(items.map((i) => i.food.id));
  const matches = foods.filter((f) => !onIt.has(f.id) && (!q || f.name.toLowerCase().includes(q.toLowerCase()))).slice(0, 8);
  return (
    <div className="rq-find">
      <input autoFocus placeholder={w("recipe.searchMyFoods")} aria-label={w("recipe.searchMyFoods")} value={find} onChange={(e) => setFind(e.target.value)} />
      {title && <small className="rq-find-h">{title}</small>}
      {matches.map((f) => <button key={f.id} type="button" className="rq-find-row" onClick={() => onPick(f)}><span>{f.name}</span><small>{w("recipe.per100g", { kcal: fmt(f.calories, 0), protein: fmt(f.protein, 1) })}</small></button>)}
      {refMatches.map((r) => <button key={r.id} type="button" className="rq-find-row" onClick={() => onPick(referenceFood(r, null, newId))}><span>{r.en}</span><small>{w("recipe.per100gNoLabel", { kcal: fmt(r.kcal, 0), protein: r.protein })}</small></button>)}
      {matches.length === 0 && refMatches.length === 0 && <small className="muted">{w("recipe.noFoodWithThatName")}</small>}
      <button type="button" className="link" onClick={onClose}>{w("recipe.closeTheSearch")}</button>
    </div>
  );
}

// In place of: the same energy or the same weight; after a Remove, also No, a food of its own
export function InPlaceOf({ old, food, mode, onPlace, onCancel }: { old: Ingredient; food: Food; mode: "swap" | "after-remove"; onPlace: (way: SwapWay | "new") => void; onCancel: () => void }) {
  const ch = swapChoices(old, food), one = (c: { way: SwapWay; grams: number }) => w("recipe.swapChoice", { way: wordV(c.way === "energy" ? "recipe.theSameEnergy" : "recipe.theSameWeight"), grams: whole(c.grams), food: food.name });
  return (
    <div className="rq-swap" role="group" aria-label={w("recipe.inPlaceOf", { food: old.food.name })}>
      <small><b>{mode === "swap" ? w("recipe.inPlaceOfGrams", { food: old.food.name, grams: whole(old.grams) }) : w("recipe.inPlaceOfRemoved", { food: old.food.name, grams: whole(old.grams) })}</b></small>
      {ch.map((c) => <button key={c.way} type="button" className="pill pill-small" onClick={() => onPlace(c.way)}>{one(c)}</button>)}
      {mode === "after-remove" && <button type="button" className="pill pill-small" onClick={() => onPlace("new")}>{w("recipe.noAFoodOfIts")}</button>}
      <small className="muted">{ch.length < 2 ? w("recipe.oneOfTheTwoHas") : sameKind(old.food, food) ? w("recipe.theSameFoodRawOr") : w("recipe.aDifferentFood")}</small>
      <button type="button" className="link" onClick={onCancel}>{w("recipe.cancel")}</button>
    </div>
  );
}

// the line over the foods. DT397 (0.4.25, board Stories349): Chef Mealan says what the change made of the recipe: a correction in it,
// another dish as a new recipe, or, after Keep both, a recipe of its own; for a food swapped or out also one portion's numbers
// before and after, with the PD, and that more than a fifth apart needs a check. A correction ends with the question Keep both
// answers. The words and the ✕ share the first row; the actions stand under them, on the right.
export type RecipeLine = { kind: "in" | "own" | "dish" | "both"; before: Ingredient[]; title: string; was: string; live: boolean };
const names = (l: Ingredient[]) => l.map((i) => lowFood(i)).join(", ");
const lowFood = (i: Ingredient) => { const n = shortName({ name: foodName(i.food) }); return getLang() === "de" ? n : n.charAt(0).toLowerCase() + n.slice(1); };
const amountOf = (i: Ingredient) => `${shortName({ name: foodName(i.food) })}, ${whole(i.grams)} g`;
// what: the news; ask: the question Keep both answers, last, right over the buttons
export function recipeLineText(x: RecipeLine, after: Ingredient[]): { what: string; ask?: string } | null {
  if (x.kind === "both") return { what: say("recipeBoth", x.was, x.title) };
  const came = addedIn(x.before, after), gone = goneIn(x.before, after);
  if (x.kind === "dish") {
    const g = mainGone(x.before, after); if (!g) return null;
    if (!g.by) return { what: say(x.live ? "recipeOtherOutLive" : "recipeOtherOut", lowFood(g.old), x.title, x.was) };
    const two = twoFoods(lowFood(g.by), lowFood(g.old));
    return { what: say(x.live ? "recipeOtherLive" : "recipeOtherDish", two.neu, two.old, x.title, x.was) };
  }
  if (!came.length && !gone.length) return null;
  // a recipe I am making now: a food more is no news, and there is no recipe from before to keep
  if (x.kind === "own" && !gone.length) return null;
  // the same food raw or cooked: the short names are one name, so the whole ones say it
  const one = came.length === 1 && gone.length === 1, alike = one && lowFood(came[0]) === lowFood(gone[0]);
  const what = one ? say("recipeSwapped", alike ? foodName(came[0].food) : lowFood(came[0]), alike ? foodName(gone[0].food) : lowFood(gone[0]), x.title)
    : came.length === 1 && !gone.length ? say("recipeAdded", amountOf(came[0]), x.title) : gone.length === 1 && !came.length ? say("recipeOut", lowFood(gone[0]), x.title)
    : !gone.length ? say("recipeAddedMore", came.map(amountOf).join("; "), x.title) : !came.length ? say("recipeOut", names(gone), x.title) : say("recipeMixed", x.title, names(came), names(gone));
  if (x.kind === "own") return { what };
  const ask = one && !alike ? say("recipeKeepWith", lowFood(gone[0])) : came.length === 1 && !gone.length ? say("recipeKeepWithout", lowFood(came[0])) : gone.length === 1 && !came.length ? say("recipeKeepWith", lowFood(gone[0])) : say("recipeKeepBefore");
  return { what: x.live ? `${what} ${say("recipePageLater")}` : what, ask };
}
export function ChangeLine({ line, after, serves, oneWord, followed, need, onBoth, onUndo, onClose }: { line: RecipeLine; /* DT391: a step still needs the food that is out: said in bold over Undo and Change step 2, in the place of the question */ need?: { text: string; label: string; busy: boolean; go: () => void } | null; after: Ingredient[]; serves: number; oneWord: string; followed?: string | null; onBoth?: (() => void) | null; onUndo?: (() => void) | null; onClose: () => void }) {
  const got = recipeLineText(line, after);
  if (!got) return null;
  const said = need ? { what: got.what, ask: need.text } : got;
  const d = line.kind === "both" ? null : changeOf(line.before, after, serves);
  const numbers = d && (d.out.length > 0 || whole(d.kcal[0]) !== whole(d.kcal[1]) || whole(d.protein[0]) !== whole(d.protein[1])) ? d : null, more = !!numbers || !!followed || !!need;
  const text = said.ask && !more ? `${said.what} ${said.ask}` : said.what;
  return (
    <ChefLine className={`plate-note rq-change${numbers?.big ? " rq-change-big" : ""}`} text={text}
      beside={<button type="button" className="icon plate-note-x" aria-label={w("plate.close")} onClick={onClose}><X size={20} /></button>}>
      {numbers && <small className="rq-change-nums">{w("recipe.deltaOne", { one: oneWord, kcalFrom: whole(numbers.kcal[0]), kcalTo: whole(numbers.kcal[1]), proteinFrom: whole(numbers.protein[0]), proteinTo: whole(numbers.protein[1]), pd: numbers.pd[0] !== null && numbers.pd[1] !== null ? lineV("recipe.deltaPd", { from: fmt(numbers.pd[0], 1), to: fmt(numbers.pd[1], 1) }) : "" })}{numbers.big ? ` ${w("recipe.moreThanAFifthApart")}` : ""}</small>}
      {followed && <small className="rq-change-nums">{followed}</small>}
      {said.ask && more && <p className={`rq-change-ask${need ? " rq-change-need" : ""}`}>{said.ask}</p>}
      {(onBoth || onUndo || need) && <div className="plate-note-go rq-change-go">
        {onBoth && !need && <button type="button" className="pill pill-small rq-keep-both" onClick={onBoth}>{w("recipe.keepBoth")}</button>}
        {onUndo && <button type="button" className="pill pill-small rq-undo" onClick={onUndo}>{w("recipe.undo")}</button>}
        {need && <button type="button" className="pill pill-small rq-step-go" disabled={need.busy} aria-busy={need.busy} onClick={need.go}>{need.label}</button>}
      </div>}
    </ChefLine>
  );
}
// the row on the recipe's page until the end of the day: what changed today, and Undo (AC12)
export function ChangedToday({ meal, onUndo }: { meal: Meal; onUndo: () => void }) {
  const b = changedToday(meal); if (!b) return null;
  const own = (l: Ingredient[]) => l.map((i) => ({ ...i, food: { ...i.food, name: foodName(i.food) } })); // each food by its name in my language
  const d = changeOf(own(b.was.items), own(meal.items), 1), same = (a: unknown, c: unknown) => JSON.stringify(a ?? null) === JSON.stringify(c ?? null), mine = (m?: Meal["makes"]) => (m && m.by !== "chef" ? m.n : null);
  const other = [b.was.title !== meal.title ? w("recipe.partName") : "", !same(b.was.steps ?? [], meal.steps ?? []) ? w("recipe.partSteps") : "", mine(b.was.makes) !== mine(meal.makes) ? w("recipe.partMakes") : ""].filter(Boolean), moved = [...(d?.moved ?? []), ...other];
  return (
    <div className="rq-today" role="group" aria-label={w("recipe.changedToday")}>
      <span><b>{w("recipe.changedToday")}</b><small className="muted">{[d?.in.length ? w("recipe.deltaIn", { list: d.in.join("; ") }) : "", d?.out.length ? w("recipe.deltaOut", { list: d.out.join("; ") }) : "", moved.length ? w("recipe.deltaChanged", { list: moved.join("; ") }) : ""].filter(Boolean).join(" ")}</small></span>
      <button type="button" className="pill pill-small rq-today-undo" onClick={onUndo}>{w("recipe.undo")}</button>
    </div>
  );
}
