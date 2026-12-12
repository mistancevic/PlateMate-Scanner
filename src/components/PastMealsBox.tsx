// DT372 (0.4.6, board Stories324, DT372.3; AC5, AC6): From my past meals, inside the box Add foods. My meals, newest first;
// the field searches them; All foods takes the box back to the foods. A meal opens in place to its foods, each with a tick
// box, and Select all; the button counts the ticks: Add 2 foods. The foods are copied onto the plate with their amounts; the
// past meal stays as it is.
import { useState } from "react";
import type { Feedback, Ingredient } from "../pilot";
import { w, wn } from "../words";
import { iconFor } from "../icons";
import { foodName } from "../reference";
import { ClearField } from "./ClearField";

export function PastMealsBox({ meals, dayOf, onAdd, onAllFoods }: {
  meals: Feedback[]; dayOf: (iso: string) => string;
  onAdd: (items: Ingredient[]) => void; onAllFoods: () => void;
}) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [ticks, setTicks] = useState<string[]>([]);
  const shown = q.trim() ? meals.filter((m) => m.meal.title.toLowerCase().includes(q.trim().toLowerCase())) : meals;
  const openMeal = (id: string) => { setOpen(open === id ? null : id); setTicks([]); };
  return (
    <div className="past-box">
      <ClearField value={q} onClear={() => setQ("")} label={w("make.clearTheSearch")}><input className="search past-search" aria-label={w("plate.searchMyMeals")} placeholder={w("plate.searchMyMeals")} value={q} onChange={(e) => setQ(e.target.value)} /></ClearField>
      <div className="rows past-rows">
        {shown.map((m) => {
          const on = open === m.id, its = m.meal.items.filter((i) => !i.optional);
          return (
            <div key={m.id} className={`past-meal${on ? " on" : ""}`}>
              <button type="button" className="row past-row" aria-expanded={on} onClick={() => openMeal(m.id)}>
                <span className="thumb thumb-sm">{iconFor(m.meal.title)}</span>
                <span className="row-text"><b>{m.meal.title}</b><small>{dayOf(m.createdAt)} · {wn("plate.foodsCount", its.length)}</small></span>
              </button>
              {on && (
                <div className="past-foods" role="group" aria-label={m.meal.title}>
                  <button type="button" className="link past-all" onClick={() => setTicks(ticks.length === its.length ? [] : its.map((i) => i.id))}>{w("plate.selectAll")}</button>
                  {its.map((i) => { const t = ticks.includes(i.id); return (
                    <div key={i.id} className="row row-food past-food">
                      <span className="thumb thumb-sm">{i.food.photo ? <img src={i.food.photo} alt="" /> : (i.food.icon || iconFor(i.food.name))}</span>
                      <div className="row-text"><b>{foodName(i.food)}</b><small>{Math.round(i.grams)} g</small></div>
                      <button type="button" role="checkbox" aria-checked={t} aria-label={w("plate.tickFood", { name: foodName(i.food) })} className={`pick-box${t ? " on" : ""}`} onClick={() => setTicks(t ? ticks.filter((x) => x !== i.id) : [...ticks, i.id])}><span aria-hidden="true">{t ? "✓" : ""}</span></button>
                    </div>); })}
                  <button type="button" className="pill pill-wide pill-action past-add" disabled={!ticks.length} onClick={() => { onAdd(its.filter((i) => ticks.includes(i.id))); setOpen(null); setTicks([]); }}>{ticks.length ? wn("plate.addNFoods", ticks.length) : w("plate.tickTheFoodsToAdd")}</button>
                </div>
              )}
            </div>);
        })}
      </div>
      <div className="button-row list-ends"><button type="button" className="pill pill-small past-back" onClick={onAllFoods}>{w("plate.allFoods")}</button></div>
    </div>
  );
}
