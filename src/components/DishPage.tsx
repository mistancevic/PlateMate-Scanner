// DT346 release 2 (0.3.211, board Stories313, DT346.6a; product model, part 5): a dish of My meals. The meal's page, for the
// dish and not for one day: its foods and numbers as I ate it last, how often, and every time I ate it. Its main button is
// Prep steps ›, which opens Recipe builder with the foods filled in; nothing is written until I save there.
import { useState } from "react";
import { PastMeal } from "./PastMeal";
import { EatLog } from "./YourCooks";
import { w, wn } from "../words";
import { dayIn, dayWord } from "../cooking";
import type { AppApi } from "../screens/api";
import type { Feedback } from "../pilot";
import type { MealDish } from "../myMeals";

export function DishPage({ p, d, back, prep }: { p: AppApi; d: MealDish; back: () => void; prep: () => void }) {
  const [one, setOne] = useState<Feedback | null>(null);
  if (one) return <PastMeal p={p} f={one} day={d.title} back={() => setOne(null)} />;
  const at = new Date(d.last.createdAt);
  return (
    <div className="dish-page">
      <PastMeal p={p} f={d.last} day={w("recipes.listMeals")} back={back} when={wn("recipes.dishEatenLine", d.n, { day: (l) => dayIn(l, at) ?? dayWord(at) })}
        extra={!d.recipe ? <div className="dish-prep">
          <button type="button" className="pill pill-primary pill-wide dish-prep-steps" onClick={prep}>{w("recipes.prepSteps")}</button>
          <small className="muted">{w("recipes.prepStepsLine")}</small>
        </div> : null} />
      <EatLog meal={d.last.meal} cards={d.cards} list={d.cards} onOpen={(f) => setOne(f)} />
    </div>
  );
}
