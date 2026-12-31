import { numbersOfTotals } from "../letters";
// IM21, IM21b (0.2.21), RP2 (0.2.25): the Nutrition table, worked out by code from the foods and their grams. Shared by the
// recipe page and, since R6 (0.2.43, board RS14), the read card on the Plate and on Recipes.
import { dec, w, wIn, wordV, type Val, type WordKey } from "../words";
import { aggregate } from "../pilot";
import { Letters, NumbersTable, type DayNumbers } from "./Letters";
import { NutritionTable, NutritionToggle } from "./NutritionTable";
import type { Ingredient, Meal } from "../pilot";
import { fmt, pdVal } from "../ui";
import { useState } from "react";
import { PdCard } from "./PdCard";
import { nutritionOf } from "../nutrition";
// a line of its own as a value in another line, in that line's language (or null, and the whole line stays English)
const lineV = (k: WordKey, v?: Record<string, Val>): Val => (l) => wIn(l, k, v);

// IM21, IM21b: Nutrition, worked out by code from the foods and their grams, in the EU label order; exact counts (All 2)
export function NutritionCard({ items, serves, one, all, stated, pdRef, fitPd, readoutOnly, tableOnly, rates, perServing = false, oneAndAll = false, day, head }: { day?: DayNumbers | null; head?: string; perServing?: boolean; /* DT356 (0.4.38, AC2): my recipe's page: the card shows one and all, as the Plate does */ oneAndAll?: boolean; rates?: import("../letters").Rates | null; items: Ingredient[]; serves: number; one: string; all: string; stated: Meal["stated"] | null; pdRef: number | null; fitPd?: (pd: number | null) => string; readoutOnly?: boolean; tableOnly?: boolean }) {
  const n = nutritionOf(items, serves);
  const [numbersOpen, setNumbersOpen] = useState(false);
  if (!n) return null;
  const many = serves > 1;
  const v = (x: number | null, unit: string, d: number) => (x === null ? "?" : unit === "kcal" ? `${fmt(x, 0)} kcal` : `${fmt(x, d)} g`);
  const energy = n.rows[0].serving;
  const pdS = stated && stated.kcal > 0 ? (100 * stated.protein) / stated.kcal : null;
  const diff = stated && energy ? Math.round(((energy - stated.kcal) / stated.kcal) * 100) : null;
  const missing = [...new Set(n.rows.flatMap((r) => r.missing))];
  // RP2 (0.2.25): what each column weighs, and PD above the table, as on the Plate
  const grams = items.filter((i) => i.grams > 0).reduce((k, i) => k + i.grams, 0);
  const prot = n.rows.find((r) => r.key === "protein");
  const pd1 = n.pd === null ? null : Math.round(n.pd * 10) / 10;
  const gw = (g: number) => <span className="nt-w">{fmt(g, 0)} g</span>;
  // what the recipe itself says stands under the rows. DT406 (0.4.41): By part left this table; each part has its total and its own
  // table in Foods (PartTotal)
  const saysLine = stated && (
        <small className="nt-says">{w("nutrition.recipeSays", { one, kcal: fmt(stated.kcal, 0), fat: stated.fats !== null ? lineV("nutrition.saysFat", { g: fmt(stated.fats, 1) }) : "", carbs: stated.carbs !== null ? lineV("nutrition.saysCarbs", { g: fmt(stated.carbs, 1) }) : "", protein: fmt(stated.protein, 1), pd: pdS !== null ? lineV("nutrition.saysPd", { pd: fmt(pdS, 1) }) : "" })}{` ${diff !== null && Math.abs(diff) > 15 ? w("nutrition.oursIsApart", { n: Math.abs(diff), way: wordV(diff > 0 ? "nutrition.higher" : "nutrition.lower") }) : w("nutrition.oursAgrees")}`}{n.rows.some((r) => r.key === "polyols") && stated.carbs !== null ? ` ${w("nutrition.polyols")}` : ""}</small>
      );
  // DT356 step 2 (0.4.39, AC12): my recipe's page has one table, the Plate's, opened by the letters in the card; the one at the end of
  // the page is gone
  if (oneAndAll) {
    const both = Number.isInteger(serves) && serves > 1, tAll = aggregate(items), k = both ? serves : 1;
    return (<>
      <PdCard className="rq-readout" label={w("nutrition.proteinDensity")} fit={fitPd ? fitPd(n.pd) : "plan"} pd={pd1} title={both ? "" : w("nutrition.wholeRecipe")}
        all={both ? { n: serves, kcal: n.rows[0].all, grams, protein: prot?.all ?? null } : null}
        line={pd1 === null || pdRef === null ? w("nutrition.noTargetSet") : n.pd! >= pdRef ? w("nutrition.fitsYourPlan") : w("nutrition.underYour", { under: dec(Math.round((pdRef - n.pd!) * 10) / 10, 1), target: dec(pdRef, 1) })}
        kcal={both ? n.rows[0].serving : n.rows[0].all} grams={grams / k} protein={(both ? prot?.serving : prot?.all) ?? null}
        scale={pdRef !== null && pd1 !== null ? { target: pdRef, title: w("plate.pdScaleTitle", { t: pdVal(pdRef), pd: pdVal(pd1) }) } : null}
        letters={rates && tAll.calories ? <Letters n={numbersOfTotals(tAll)} rates={rates} who={w("letters.thisRecipe")} open={numbersOpen} setOpen={setNumbersOpen} /> : <NutritionToggle open={numbersOpen} setOpen={setNumbersOpen} />} />
      {numbersOpen && <NutritionTable card items={items} n={serves} head={head ?? w("nutrition.servingsHead")} rates={rates && tAll.calories ? rates : null} day={day ?? null}>{saysLine}</NutritionTable>}
    </>);
  }
  return (<>
    {/* R6 (0.2.43): on the read card the table stands alone; the card has its own PD line */}
    {/* B168 and DT349 (board B168 and DT349, canvas Page 6): the card is the whole meal, as the recipe makes it, and it is the
        Plate's card, PdCard; the numbers open under it (design rule D14). One serving and 100 g stay in the table below. */}
    {/* perServing: the read card of a recipe added from a link keeps one serving, as before (not on the board B168 and DT349);
        its numbers then count one serving too, so the card and its numbers say the same */}
    {!tableOnly && (() => { const one1 = perServing && many, t = aggregate(one1 ? items.map((i) => ({ ...i, grams: i.grams / serves })) : items); return (<>
      <PdCard className="rq-readout" label={w("nutrition.proteinDensity")} fit={fitPd ? fitPd(n.pd) : "plan"} pd={pd1}
        title={one1 ? w("nutrition.oneServing", { one }) : w("nutrition.wholeRecipe")}
        line={pd1 === null || pdRef === null ? w("nutrition.noTargetSet") : n.pd! >= pdRef ? w("nutrition.fitsYourPlan") : w("nutrition.underYour", { under: dec(Math.round((pdRef - n.pd!) * 10) / 10, 1), target: dec(pdRef, 1) })}
        kcal={one1 ? n.rows[0].serving : n.rows[0].all} grams={one1 ? grams / serves : grams} protein={(one1 ? prot?.serving : prot?.all) ?? null}
        scale={pdRef !== null && pd1 !== null ? { target: pdRef, title: w("plate.pdScaleTitle", { t: pdVal(pdRef), pd: pdVal(pd1) }) } : null}
        /* DT113 (0.2.94): the four letters, rates, the same for a serving or the whole meal */
        letters={rates && t.calories ? <Letters n={numbersOfTotals(t)} rates={rates} who={w("letters.thisRecipe")} open={numbersOpen} setOpen={setNumbersOpen} /> : null} />
      {rates && t.calories && numbersOpen ? <NumbersTable n={numbersOfTotals(t)} rates={rates} weight={t.weight ?? null} /> : null}
    </>); })()}
    {/* editing: the readout follows as you type; the table comes back with Save */}
    {!readoutOnly && <section className="card nt-card" aria-label={w("nutrition.nutrition")}>
      <b>{w("nutrition.nutrition")}</b>
      <div className={`nt-row nt-th ${many ? "" : "nt-two"}`}><span />{many && <b>1 {one.toUpperCase()}{gw(grams / serves)}</b>}<small>{many ? w("nutrition.allN", { n: serves % 1 === 0 ? serves : fmt(serves, 1) }) : w("nutrition.all")}{gw(grams)}</small><small>{w("nutrition.per100Head")}</small></div>
      {n.rows.map((r) => (
        <div className={`nt-row ${r.sub ? "nt-sub" : ""} ${many ? "" : "nt-two"}`} key={r.key}>
          <span>{r.label}</span>
          {many && <b>{v(r.serving, r.unit, 1)}</b>}
          <small>{v(r.all, r.unit, 0)}</small>
          <small>{v(r.per100, r.unit, 1)}</small>
        </div>
      ))}
      {missing.length > 0 && <small className="muted">{w("nutrition.noValueFor", { list: missing.join(", ") })}</small>}
      {saysLine}
      <small className="muted">{w("nutrition.fromTheFoods")}{many ? ` ${w("nutrition.plateRounds")}` : ""}</small>
    </section>}
  </>);
}
