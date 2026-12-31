// DT356 step 2 (0.4.39, board Stories358, AC12 to AC14; Coach Milan, Go 30 December 2026, 23:16): one Nutrition table on the Plate,
// in Recipe builder and on my recipe's page, closed until the letters open it, with no box of its own and nothing more to open
// inside it. It took the place of Against your planned day, of Per 100 kcal, and of the second table at the end of the recipe page.
//   The first row says for how many: Portions (Servings of a recipe), 1, 6, 100 g, % day. Each row names its unit, so the columns
//   hold only numbers. The rows stand in the order of a label in the EU (Regulation 1169/2011, Annex XV; src/nutrition.ts), the
//   weight above them. Fat to salt have one decimal, as on a label; energy and weight are whole. Every number lines up at the
//   decimal point: a whole one carries an unseen ".0". Rounded only here, on the screen.
import { useId, type ReactNode } from "react";
import { fixed, fmt } from "../ui";
import { dec, w, wn } from "../words";
import { tableRows } from "../nutritionRows";
import { LETTER_ORDER, lettersOf, numbersOfTotals, type Rates } from "../letters";
import { aggregate, type Ingredient } from "../pilot";
import type { DayNumbers } from "./Letters";

// a long German name breaks where it may, with its hyphen, never before the comma
const soft = (t: string) => t.replace(/(Kohlen)(hydrate)|(Ballast)(stoffe)|(gesät)(tigte)|(Fett)(säuren)/g, (...m) => m.slice(1, 9).filter(Boolean).join("\u00ad"));
const LETTER_OF: Record<string, (typeof LETTER_ORDER)[number]> = { fat: "fats", carbs: "carbs", fibre: "fiber", protein: "protein" };
export function NutritionTable({ items, n, head, rates, day, card, untitled, children }: { card?: boolean; /* DT406: the table of a part has no title; the link over it is its name, and the part is read out */ untitled?: string; items: Ingredient[]; n: number; head: string; rates: Rates | null; day: DayNumbers | null; children?: ReactNode }) {
  const id = useId(), rows = tableRows(items, n, day); if (!rows.length) return null;
  const many = n > 1, a = aggregate(items), ls = rates ? lettersOf(numbersOfTotals(a), rates) : null, letter = (key: string) => (ls && LETTER_OF[key] ? ls[LETTER_ORDER.indexOf(LETTER_OF[key])] : null);
  const point = dec(0.1, 1).replace(/\d/g, "") || ".";
  const cell = (x: number | null, whole: boolean, star = false) => (x === null ? <>?<i className="nut-0" aria-hidden="true">{point}0</i></> : whole ? <>{fmt(x, 0)}<i className="nut-0" aria-hidden="true">{point}0</i></> : <>{fixed(x, 1)}{star ? <i className="nut-star">*</i> : null}</>);
  const missing = [...new Set(items.filter((i) => i.grams > 0 && (["calories", "fats", "carbs", "protein"] as const).some((k) => i.food[k] === null || i.food[k] === undefined)).map((i) => i.food.name))];
  return (
    <section className={`nut${card ? " card" : ""}`} {...(untitled === undefined ? { "aria-labelledby": id } : { "aria-label": `${w("nutrition.nutrition")}: ${untitled}` })}>
      {untitled === undefined && <b className="nut-title" id={id}>{w("nutrition.nutrition")}</b>}
      <table>
        <thead><tr><th scope="col">{head}</th><th scope="col">1<i className="nut-0" aria-hidden="true">{point}0</i></th>{many && <th scope="col">{n % 1 === 0 ? n : fmt(n, 1)}<i className="nut-0" aria-hidden="true">{point}0</i></th>}<th scope="col">100 g</th>{day && <th scope="col">{w("letters.pctDay")}</th>}</tr></thead>
        <tbody>
          {rows.map((r) => { const l = letter(r.key); return (
            <tr key={r.key} data-row={r.key} className={r.sub ? "nut-sub" : ""}>
              <th scope="row">{ls && !r.sub && LETTER_OF[r.key] ? <span className="nut-l">{l}</span> : null}<span className="nut-name">{soft(r.name)}<span className="nut-unit">,{"\u00a0"}{r.unit}</span></span></th>
              <td className="nut-one">{cell(r.one, r.whole, r.atLeast)}</td>{many && <td>{cell(r.all, r.whole, r.atLeast)}</td>}<td>{cell(r.per100, r.whole, r.atLeast)}</td>{day && <td>{r.day === null ? "" : fmt(r.day, 0)}</td>}
            </tr>); })}
        </tbody>
      </table>
      {missing.length > 0 && <small className="nut-note">{w("nutrition.noValueFor", { list: missing.join(", ") })}</small>}
      {(rows.some((r) => r.atLeast) || !!a.fiberZero?.length) && <small className="nut-note nut-fibre">{[rows.some((r) => r.atLeast) ? wn("letters.fibreAtLeast", a.fiberMissing!.length, { g: fmt((a.fiberKnown ?? 0) / n, 1), foods: a.fiberMissing!.join(", ") }) : "", a.fiberZero?.length ? wn("letters.fibreZero", a.fiberZero.length, { foods: a.fiberZero.join(", ") }) : ""].filter(Boolean).join(" ")}</small>}
      {ls && <small className="nut-note nut-letters">{w("letters.noteLetters")}</small>}
      {children}
    </section>
  );
}
// without a target there are no letters: the same row says Nutrition and opens the same table
export function NutritionToggle({ open, setOpen }: { open: boolean; setOpen: (o: boolean) => void }) {
  return (
    <div className="readout-letters">
      <button type="button" className="letters-row" aria-expanded={open} onClick={() => setOpen(!open)}><span className="nut-open">{w("nutrition.nutrition")}</span><span className="letters-go" aria-hidden="true">{open ? "⌃" : "›"}</span></button>
    </div>
  );
}
