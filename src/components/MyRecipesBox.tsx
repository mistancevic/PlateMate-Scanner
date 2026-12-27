// DT380 (0.4.16, board Stories334; Coach Milan 16 December 2026, Go 07:07; product model 3.5, R11): From My recipes, inside the
// box Add foods. My recipes as the box lists foods: picture, name, one serving's numbers, + Add on the right. + Add puts one
// serving next to my foods, on the same plate; the row then says ✓ On plate and a tap takes it off again. All foods takes the
// box back to the foods.
import { kindWord } from "../recipeMark";
import { useState } from "react";
import { Plus } from "lucide-react";
import { portionOf, servingsOf, type Meal } from "../pilot";
import { w } from "../words";
import { fmt, pdText } from "../ui";
import { ClearField } from "./ClearField";
import { Picture, pictureOfRecipe } from "./MealPicture";

export function MyRecipesBox({ recipes, onPlate, onAdd, onTakeOff, onAllFoods }: {
  recipes: Meal[]; onPlate: (id: string) => boolean;
  onAdd: (m: Meal) => void; onTakeOff: (id: string) => void; onAllFoods: () => void;
}) {
  const [q, setQ] = useState("");
  const look = q.trim().toLowerCase();
  const shown = look ? recipes.filter((m) => m.title.toLowerCase().includes(look)) : recipes;
  const line = (m: Meal): string[] => { const o = portionOf(m), of = Math.max(1, servingsOf(m));
    return [...(o ? [w("plate.kcalN", { kcal: fmt(o.kcal, 0) }), pdText(o.pd)] : []), ...(of > 1 ? [w("plate.nOf", { n: 1, of })] : []), ...(m.draft ? [kindWord(false)] : [])]; };
  return (
    <div className="past-box recipes-box">
      <ClearField value={q} onClear={() => setQ("")} label={w("make.clearTheSearch")}><input className="search past-search" aria-label={w("plate.searchMyRecipes")} placeholder={w("plate.searchMyRecipes")} value={q} onChange={(e) => setQ(e.target.value)} /></ClearField>
      <div className="rows past-rows">
        {shown.map((m) => { const on = onPlate(m.id), parts = line(m); return (
          <div key={m.id} className="row row-food recipe-to-add" data-recipe={m.id}>
            <Picture src={pictureOfRecipe(m)} small />
            {/* the line wraps at its dots and is never cut (DT380.4b, DT380.4d) */}
            <div className="row-text"><b>{m.title}</b><small>{parts.map((x, i) => <span key={i}>{x}{i < parts.length - 1 ? " · " : ""}</span>)}</small></div>
            <button type="button" className={`pill pill-small row-add${on ? " pill-done" : ""}`} aria-label={on ? w("plate.takeOffPlate", { name: m.title }) : undefined} onClick={() => (on ? onTakeOff(m.id) : onAdd(m))}>{on ? <>✓ {w("plate.onPlate")}</> : <><Plus size={14} /> {w("plate.add")}</>}</button>
          </div>); })}
      </div>
      <div className="button-row list-ends"><button type="button" className="pill pill-small past-back" onClick={onAllFoods}>{w("plate.allFoods")}</button></div>
    </div>
  );
}
