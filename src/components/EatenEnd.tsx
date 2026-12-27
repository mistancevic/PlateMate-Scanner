// DT401 (0.4.28, board Stories351, 5c, 5j, 5k; product model 3.14, R11): the end of the Plate for a meal I ate. It has no page of its
// own when I come from Recipes: How was it? stands in the Plan block's look (design rule D16), the pen opens what the meal's page asks
// (how much, how it was, my words, the photo, how I feel after it), and Delete this meal asks in place, as on that page.
import { useState } from "react";
import { Pencil } from "lucide-react";
import { w, dateText } from "../words";
import { tasteWord, EatLog } from "./YourCooks";
import { PastMeal } from "./PastMeal";
import type { AppApi } from "../screens/api";
import type { Feedback, Meal } from "../pilot";

export function EatenEnd({ p, f }: { p: AppApi; f: Feedback }) {
  const [open, setOpen] = useState(false), [sure, setSure] = useState(false);
  const words = (f.notes ?? "").trim(), said = !!f.taste || !!words;
  if (open) return <PastMeal bare p={p} f={f} day="" back={() => setOpen(false)} start="change" onChange={(ch) => { p.changeCard(f.id, ch); p.openEaten(f.id); }} />;
  return (<>
    <div className={`plan-line meal-line plan-block how-block ${said ? "is-set" : "is-empty"}`} onClick={() => setOpen(true)}>
      <div className="meal-line-text">
        {said ? <><span className="meal-line-title">{w("make.howWasIt")}</span>{f.taste && <b className="meal-line-meal">{tasteWord(f.taste)}</b>}{words && <span className="meal-line-day">{words}</span>}</>
          : <b className="plan-block-name">{w("make.howWasIt")}</b>}
      </div>
      {said ? <button type="button" className="icon plan-line-pen" aria-label={w("pastmeal.changeThisMeal")}><Pencil size={20} /></button>
        : <button type="button" className="plan-line-pen plan-block-go">{w("cardanswer.answer")}</button>}
    </div>
    <div className="how-delete">
      {!sure ? <button type="button" className="pill pill-danger-line pm-delete" onClick={() => setSure(true)}>{w("pastmeal.deleteThisMeal")}</button> : <>
        <button type="button" className="pill pill-danger pm-sure" onClick={() => { p.deleteCard(f.id, true); p.mealGone(); }}>{w("pastmeal.sureDelete")}</button>
        <button type="button" className="link pm-keep" onClick={() => setSure(false)}>{w("pastmeal.keepIt")}</button>
        <small className="muted">{w("pastmeal.deleteWhy", { date: dateText(new Date(f.createdAt), { weekday: "long", day: "numeric", month: "long" }) })}</small></>}
    </div>
  </>);
}
// a meal opened from Recipes that I ate before: every time I ate it; a tap on a day opens that meal in its slot
export function EatenTimes({ p, meal, cards }: { p: AppApi; meal: Meal; cards: Feedback[] }) {
  return cards.length ? <EatLog meal={meal} cards={cards} list={cards} onOpen={(f) => p.openEaten(f.id)} /> : null;
}
