// DT366 (0.4.10, board Stories328; Coach Milan, Go 13 December 2026, 00:53; product model 3.1, Recipe builder): DT83's parts,
// moved from the recipe page's own edit onto the Plate while it is Recipe builder, as they were. The search over every food
// (my foods, then the foods without a label, raw ones too), the choice In place of (the same energy or the same weight, both
// with their grams), and the line that says what changed for one portion, with Undo. DT83 (Milan 23 October 2026, 16:49 and
// 20:00) is the journey invariant: tests/flows/recipe-swap.cjs.
import { useState } from "react";
import type { Food, Ingredient } from "../pilot";
import { findReference, referenceFood } from "../reference";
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

// the line: what went out and came in, and what changed for one portion, with the PD; amber past a fifth; Undo
export function ChangeLine({ before, after, serves, oneWord, followed, onUndo }: { before: Ingredient[]; after: Ingredient[]; serves: number; oneWord: string; followed?: string | null; onUndo?: (() => void) | null }) {
  const delta = changeOf(before, after, serves);
  if (!delta) return null;
  return (
    <div className={`rq-change${delta.big ? " rq-change-big" : ""}`} role="status" aria-label={w("recipe.whatChanged")}>
      <small>{[delta.out.length ? w("recipe.deltaOut", { list: delta.out.join("; ") }) : "", delta.in.length ? w("recipe.deltaIn", { list: delta.in.join("; ") }) : "", delta.moved.length ? w("recipe.deltaChanged", { list: delta.moved.join("; ") }) : ""].filter(Boolean).join(" ")}</small>
      <small><b>{w("recipe.deltaOne", { one: oneWord, kcalFrom: whole(delta.kcal[0]), kcalTo: whole(delta.kcal[1]), proteinFrom: whole(delta.protein[0]), proteinTo: whole(delta.protein[1]), pd: delta.pd[0] !== null && delta.pd[1] !== null ? lineV("recipe.deltaPd", { from: fmt(delta.pd[0], 1), to: fmt(delta.pd[1], 1) }) : "" })}</b>{delta.big ? ` ${w("recipe.moreThanAFifthApart")}` : ""}</small>
      {followed && <small>{followed}</small>}
      {onUndo && <button type="button" className="pill pill-small pill-action" onClick={onUndo}>{w("recipe.undo")}</button>}
    </div>
  );
}
