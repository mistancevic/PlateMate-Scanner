// DT406 (0.4.41, board Stories360; Coach Milan, Go 31 December 2026, 15:31): each part of a recipe ends, in Foods, with its total: PD
// beside the word, its weight on the right under the weights of its foods. Under it the link Nutrition opens the regular Nutrition
// table (NutritionTable, one design in the whole app) for that part, right there; a second tap closes it (rule D16). Before, By part
// stood at the end of the recipe's own table with a design of its own, without a weight and without the foods that are in no part.
//   items: the foods of the part, as the recipe counts them; n: for how many the recipe is
import { useId, useState } from "react";
import { pdText, fmt } from "../ui";
import { w } from "../words";
import { NutritionTable } from "./NutritionTable";
import type { Ingredient } from "../pilot";
import type { Rates } from "../letters";
import type { DayNumbers } from "./Letters";
import { partSum } from "../parts";

export function PartTotal({ part, items, n, head, rates = null, day = null }: { part: string; items: Ingredient[]; n: number; head: string; rates?: Rates | null; day?: DayNumbers | null }) {
  const [open, setOpen] = useState(false), id = useId(), s = partSum(items);
  if (!s.grams) return null;
  return (
    <div className="pt-total" data-part={part}>
      <div className="pt-sum"><b>{w("letters.total")}{s.pd === null ? null : <span> · {pdText(s.pd)}</span>}</b><b>{fmt(s.grams, 0)} g</b></div>
      <button type="button" className="pt-go" aria-expanded={open} aria-controls={id} aria-label={`${w("nutrition.nutrition")}: ${part}`} onClick={() => setOpen(!open)}>{w("nutrition.nutrition")}<span aria-hidden="true">{open ? "⌃" : "›"}</span></button>
      <div id={id} hidden={!open}>{open && <NutritionTable untitled={part} items={items} n={n} head={head} rates={rates} day={day} />}</div>
    </div>
  );
}
