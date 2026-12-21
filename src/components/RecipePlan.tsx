// DT385 (0.4.20, board Stories340, row 6; AC10; Coach Milan 20 December 2026, 22:36 to 22:38): a recipe's page plans the recipe
// with the Plate's own Plan block, over the PD card, mine or from Others. Plan it opens the Plate's own sheet; the slot counts from
// its tap (D16), my portion for that meal; a slot that holds a meal takes this one as one more dish. Done keeps me on the page,
// the block filled with the next meal that holds the recipe. The Plate is not touched.
import { useState } from "react";
import { X } from "lucide-react";
import { w, mealName } from "../words";
import { aggregate, type Meal } from "../pilot";
import { PlanBlock } from "./PlanBlock";
import { planFor } from "./PlanIt";
import { plateCal } from "../screens/PlateCalendar";
import { MealSheet, mealDayText } from "../screens/PlateMealLine";
import { portionShare } from "../servings";
import { slotsOn } from "../slots";
import { lifestyleOf } from "../personal";
import { ymd } from "../plan";
import type { AppApi } from "../screens/api";

// the next meal in the plan, from today, that holds this recipe. A recipe from Others is not in My recipes, so its meal in the plan
// has no recipe of mine behind it: it is found by its name
export function nextSlotOf(p: Pick<AppApi, "planned" | "personal">, of: { id?: string; title: string }, today = ymd(new Date())): { date: string; slotId: string; name: string; time: string | null } | null {
  const is = (d: { mealId?: string; title: string }) => (of.id ? d.mealId === of.id : !d.mealId && d.title === of.title);
  for (const date of Object.keys(p.planned).filter((d) => d >= today).sort()) {
    const day = p.planned[date] ?? {};
    for (const sl of slotsOn(lifestyleOf(p.personal), p.personal.timesOn, date)) {
      const m = day[sl.id];
      if (m && !m.skipped && (is(m) || m.dishes?.some(is))) return { date, slotId: sl.id, name: sl.name, time: sl.time ?? null };
    }
  }
  return null;
}

export function RecipePlan({ p, meal, mealId }: { p: AppApi; meal: Pick<Meal, "title" | "items">; mealId?: string }) {
  const [open, setOpen] = useState(false), [day, setDay] = useState<string | null>(null), [more, setMore] = useState(false);
  const plan = planFor(p, meal.title, meal.items, mealId);
  if (!plan) return null;
  const set = nextSlotOf(p, { id: mealId, title: meal.title }), whole = aggregate(meal.items.filter((i) => i.grams > 0));
  return (<>
    <PlanBlock set={set ? { meal: mealName(set.name), day: mealDayText(set.date, set.time) } : null} open={open} onOpen={() => setOpen(true)} />
    {open && (
      <MealSheet close={() => setOpen(false)}>
        <div className="meal-line-open rq-plan-sheet">
          <div className="meal-sheet-top"><b>{w("plate.planIt")}</b>
            <button type="button" className="icon plan-line-close" aria-label={w("plate.closeMealEdit")} onClick={() => setOpen(false)}><X size={22} /></button></div>
          <b className="meal-sheet-q">{w("plate.whichDayAndSlot")}</b>
          {plateCal({ mode: "plan", day: day ?? set?.date ?? plan.today, setDay: (d) => setDay(d), more, setMore, now: new Date(), today: plan.today, infoOf: plan.infoOf,
            marked: set ? { date: set.date, id: set.slotId } : null,
            onPick: (date, r) => { if (!r.id) return; const k = plan.kcalFor(date, r.id); if (!k) return; plan.put(date, r.id, portionShare(k, whole.calories)); } })}
          <div className="meal-sheet-done"><button type="button" className="pill pill-primary" onClick={() => setOpen(false)}>{w("make.done")}</button></div>
        </div>
      </MealSheet>)}
  </>);
}
