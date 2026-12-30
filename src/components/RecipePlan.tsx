// DT385 (0.4.20, board Stories340, row 6; AC10; Coach Milan 20 December 2026, 22:36 to 22:38): a recipe's page plans the recipe
// with the Plate's own Plan block, over the PD card, mine or from Others. Plan it opens the Plate's own sheet; the slot counts from
// its tap (D16), my portion for that meal. Each slot is the card of the Plate's sheet (B186, R9): it shows the meal it holds, a cross
// takes that meal out, and an open slot takes this recipe. Done keeps me on the page, the block filled with the next meal that
// holds the recipe. The Plate is not touched.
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
import { planItSlots, type SlotCard, type SlotMine } from "../screens/PlanItSlots";
import { slotMeals } from "../slotState";
import { pictureOfRecipe } from "./MealPicture";
import { recipeOfEaten } from "./PastMeal";
import { hhmm } from "../photoAsk";
import type { CalRow } from "../plateCal";
import type { AppApi } from "../screens/api";
import { cookSays, cookWord, dishesIn } from "../cookSays";
import { slotPassed } from "../clock";

export type PlanSlot = { date: string; slotId: string; name: string; time: string | null };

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

// onPut: a member's recipe tells its cook it was taken into a day
// at: opened from a slot of Today or the Plan (DT386), the block says that slot while the recipe stands in it
// prep (DT375, 0.4.36, AC1 to AC4): the page was opened from a slot, so the block holds Prepare it, for the slot it says. now: that
// slot, for the page's other Prepare it at the end of the Steps. steps: 0 when there is nothing to prepare
export function RecipePlan({ p, meal, mealId, onPut, at = null, prep = null }: { prep?: { steps: number; go: () => void; now: (s: PlanSlot | null) => void } | null; onPut?: () => void; at?: { date: string; slotId: string; name: string; time: string | null } | null; p: AppApi; meal: Pick<Meal, "title" | "items"> & { makes?: Meal["makes"] }; mealId?: string }) {
  const [open, setOpen] = useState(false), [day, setDay] = useState<string | null>(null), [more, setMore] = useState(false);
  // DT375: the sheet of a planned meal's page stays on that meal's day, also when I take the meal out in it
  const [own] = useState(at?.date ?? null);
  const plan = planFor(p, meal.title, meal.items, mealId);
  if (!plan) return null;
  const here = at ? p.planned[at.date]?.[at.slotId] : undefined, holds = !!here && !here.skipped && (here.mealId === mealId || !!here.dishes?.some((d) => d.mealId === mealId));
  const set = (holds ? at : null) ?? nextSlotOf(p, { id: mealId, title: meal.title }), whole = aggregate(meal.items.filter((i) => i.grams > 0));
  const dish = set && prep ? dishesIn(p.planned[set.date]?.[set.slotId]).find((d) => (mealId ? d.mealId === mealId : d.title === meal.title)) : undefined;
  const says = set && dish ? cookSays(p.state, set, dish, (d) => slotsOn(lifestyleOf(p.personal), p.personal.timesOn, d)) : null;
  const go = prep && prep.steps > 0 && set && says?.kind !== "cooked" && (says || !set.time || !slotPassed(set.date, set.time)) ? prep.go : null;
  prep?.now(set);
  const date = day ?? own ?? set?.date ?? plan.today, planned = p.planned[date];
  // my portion for that meal; on a day with nothing left for it, one serving of the recipe
  const put = (slotId: string) => { const k = plan.kcalFor(date, slotId); plan.put(date, slotId, k ? portionShare(k, whole.calories) : 1 / Math.max(1, meal.makes?.n ?? 1)); onPut?.(); };
  const slotRow = (r: CalRow) => {
    if (!r.id) return null;
    const id = r.id, cards: SlotCard[] = []; let mine: SlotMine | null = null;
    for (const m of slotMeals(p.state.feedback, planned?.[id], date, id)) {
      if (m.kind === "eaten") { const n = aggregate(m.card.meal.items); cards.push({ key: m.key, title: m.title, pic: m.card.photo ?? pictureOfRecipe(recipeOfEaten(m.card, p.state.meals)), ate: hhmm(new Date(m.card.createdAt)), ...(m.card.asPlanned ? { byClock: true } : {}), kcal: n.calories ?? 0, protein: n.protein ?? 0, out: () => p.takeOut({ date, slotId: id, cardId: m.card.id }) }); continue; }
      const rec = m.mealId ? p.state.meals.find((x) => x.id === m.mealId) : null, out = () => p.takeOut({ date, slotId: id, k: m.k, ...(m.only ? { cardId: m.cooked } : {}) });
      const pic = (m.cooked ? p.state.feedback.find((f) => f.id === m.cooked)?.photo : undefined) ?? pictureOfRecipe(rec);
      if (!mine && (mealId ? m.mealId === mealId : !m.mealId && m.title === meal.title)) mine = { title: m.title, pic, planned: true, kcal: m.kcal, protein: m.protein, out };
      else cards.push({ key: m.key, title: m.title, pic, kcal: m.kcal, protein: m.protein, out });
    }
    return planItSlots(r, cards, mine, () => put(id), !!r.off);
  };
  return (<>
    <PlanBlock set={set ? { meal: mealName(set.name), day: mealDayText(set.date, set.time) } : null} says={says ? cookWord(says) : null} go={go} open={open} onOpen={() => setOpen(true)} />
    {open && (
      <MealSheet close={() => setOpen(false)}>
        <div className="meal-line-open rq-plan-sheet">
          <div className="meal-sheet-top"><b>{w("plate.planIt")}</b>
            <button type="button" className="icon plan-line-close" aria-label={w("plate.closeMealEdit")} onClick={() => setOpen(false)}><X size={22} /></button></div>
          <b className="meal-sheet-q">{w("plate.whichDayAndSlot")}</b>
          {plateCal({ mode: "plan", day: date, setDay: (d) => setDay(d), more, setMore, now: new Date(), today: plan.today, infoOf: plan.infoOf,
            slots: slotRow, onPick: () => {} })}
          <div className="meal-sheet-done"><button type="button" className="pill pill-primary" onClick={() => setOpen(false)}>{w("make.done")}</button></div>
        </div>
      </MealSheet>)}
  </>);
}
