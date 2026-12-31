// DT108 (0.2.92) and DT113 (0.2.94): the four letters, F C Fi P, under a PD readout. 0.2.99 and 0.2.107 put grams and words
// into cells. DT129 (0.2.109, board Stories86; Milan 26 October 13:09 to 15:06): back to the first scanner's quick read, one
// line of four letters, f | c | fi- | P, and a tap opens the numbers: the plate against the planned meal (Plate, Planned, %),
// then what is in it (g, kcal, % plate, % day, a Total), read down a column. Per 100 kcal keeps the four sentences.
import { w, wn, numText, type WordKey } from "../words";
import { useState, type ReactNode } from "react";
import { lettersOf, letterLine, letterEdge, LETTER_ORDER, per100kcal, bandsNote, FIBRE_PER_1000_KCAL, type Rates, type Numbers } from "../letters";

// the quick line; open and setOpen when the table lives outside the block (the Plate), else the table follows inline
export function Letters({ n, rates, who, extra, open, setOpen, table }: { n: Numbers; rates: Rates; who: string; extra?: string | null; open?: boolean; setOpen?: (o: boolean) => void; table?: ReactNode }) {
  const [own, setOwn] = useState(false);
  const isOpen = open ?? own, flip = () => (setOpen ? setOpen(!isOpen) : setOwn(!isOpen));
  const ls = lettersOf(n, rates);
  return (
    <div className="readout-letters">
      <button type="button" className="letters-row" aria-expanded={isOpen} aria-label={w(isOpen ? "letters.ariaClose" : "letters.ariaOpen", { who, ls: ls.join(" ") })} onClick={flip}>
        <span className="letters-line">{ls.map((l, k) => <span key={k} className="letters">{l}</span>)}</span>
        <span className="letters-go" aria-hidden="true">{isOpen ? "⌃" : "›"}</span>
      </button>
      {open === undefined && isOpen && (table ?? <NumbersTable n={n} rates={rates} extra={extra} weight={null} />)}
    </div>
  );
}

export type DayNumbers = { kcal: number; protein: number; fats: number; carbs: number };
const KCAL_PER_G = { fats: 9, carbs: 4, fiber: 2, protein: 4 } as const;
const NAME: Record<(typeof LETTER_ORDER)[number], WordKey> = { fats: "letters.name.fat", carbs: "letters.name.carbs", fiber: "letters.name.fibre", protein: "letters.name.protein" };
const fmt = (n: number) => (n >= 1000 ? numText(Math.round(n)) : String(Math.round(n)));
const pct = (a: number, b: number) => (b > 0 ? `${Math.round((a / b) * 100)}%` : "");

// the numbers behind the line: the plate against the planned meal, then what is in it, each read down its column
// DT356 step 2 (0.4.39): the Plate, Recipe builder and my recipe's page have the one table (NutritionTable.tsx); this one is left on a
// food's own card, a member's recipe and a recipe from a link, as it was
export function NumbersTable({ n, rates, extra, weight }: { n: Numbers; rates: Rates; extra?: string | null; weight: number | null }) {
  const [sentences, setSentences] = useState(false);
  const kcal = n.calories ?? 0;
  return (
    <section className="nt" aria-label={w("letters.theNumbers")}>
      <b className="nt-title">{w("letters.theNumbers")}</b>
      <div className={`nt-grid nt-in nt-noday nt-head`}><span /><span>g</span><span>{w("letters.kcal")}</span><span>{w("letters.pctPlate")}</span></div>
      {LETTER_ORDER.map((m) => {
        const g = n[m];
        return (
          <div key={m} className={`nt-grid nt-in nt-noday nt-row`}><span>{w(NAME[m])}</span>
            {g === null || g === undefined ? <><span>?</span><span /><span /></>
              : <><span>{m === "fiber" && n.fiberMissing?.length ? `${fmt(g)}*` : fmt(g)}</span><span>{fmt(g * KCAL_PER_G[m])}</span><span>{kcal > 0 ? Math.round(((g * KCAL_PER_G[m]) / kcal) * 100) : ""}</span></>}
          </div>
        );
      })}
      <div className={`nt-grid nt-in nt-noday nt-row nt-total`}><span>{w("letters.total")}</span><span>{weight === null ? "" : fmt(weight)}</span><span>{fmt(kcal)}</span><span>100</span></div>
      {(n.fiberMissing?.length || n.fiberZero?.length) ? <small className="nt-fibre">{[n.fiberMissing?.length ? wn("letters.fibreAtLeast", n.fiberMissing.length, { g: fmt(n.fiber ?? 0), foods: n.fiberMissing.join(", ") }) : "", n.fiberZero?.length ? wn("letters.fibreZero", n.fiberZero.length, { foods: n.fiberZero.join(", ") }) : ""].filter(Boolean).join(" ")}</small> : null}
      <small className="nt-note">{[w("letters.noteRead"), w("letters.notePlate")].filter(Boolean).join(" ")}</small>
      <button type="button" className="link nt-more" aria-expanded={sentences} onClick={() => setSentences((x) => !x)}>{w("letters.per100kcal")} {sentences ? "⌃" : "›"}</button>
      {sentences && <div className="letters-lines">{LETTER_ORDER.map((m) => { const v = per100kcal(n[m], n.calories), e = letterEdge(v, rates[m]); return <small key={m}>{letterLine(m, v, rates[m])}{e && <> <span className="nt-edge">~ {e}</span></>}</small>; })}{extra && <small>{extra}</small>}<small className="muted">{bandsNote()}</small></div>}
    </section>
  );
}
