// The recipes bar (0.2.105, board Stories72, DT126; 0.2.106, board Stories74, DT126c; Milan 25 October 13:49 to 15:12): one
// search, Made by and Kitchen as drop-downs (tens of members and ten kitchens are a wall of chips, so one line each with
// counts), Moment, three chips that stack, a sort, and a line that says what is shown of what. No tabs: Recipes is one list
// under this bar, and who made a recipe is a filter like any other.
import { w, wn } from "../words";
import { optWord } from "../optWords";
import { useState } from "react";
import { Plus, SlidersHorizontal } from "lucide-react";
import { ClearField } from "./ClearField";
import { pdTag, pdVal } from "../ui";
import { EMPTY, MOMENTS, PDS, pdRangeLabel, pdRangeOf, SORTS, type Filters, type Line, type Sort } from "../recipeFilter";

// DT363 (0.4.0, board Stories319; Coach Milan, Go 4 December 2026): the search full width, without its card, finds in
// everything; the sort and the filters open behind its icon as one panel: Source first (All, My recipes, Others, My meals, with
// their numbers), then Sort, then the filters as before. Under the search one row, + Add a recipe, the look of Add a photo
// (D15). The count line went with the lists' chips.
export type SourceKey = "all" | "mine" | "others" | "meals";
export function RecipeBar({ f, set, sort, setSort, kitchens, shown, total, served, target, source, onAdd }:
  { target?: number | null; f: Filters; set: (f: Filters) => void; sort: Sort; setSort: (s: Sort) => void; kitchens: Line[]; shown: number; total: number;
    // DT268 (0.3.118): the Served row, when there are plates scanned to explore
    served?: { n: number; on: boolean; toggle: () => void };
    source: { value: SourceKey; lines: { key: SourceKey; label: string; count: number }[]; pick: (k: SourceKey) => void };
    onAdd: (el: HTMLElement) => void }) {
  const [open, setOpen] = useState(false);
  const momentLines = MOMENTS.map((m) => ({ key: m.id, label: m.label, count: "" }));
  // how many filters are set (the search stays outside); a Source other than All counts as one
  const nSet = [f.kitchen, f.madeBy, f.moment, f.pd, f.day, f.nocook, f.withMine, served?.on, source.value !== "all"].filter(Boolean).length;
  return (
    <section className="card rb rb-top" aria-label={w("recipebar.findARecipe")}>
      <div className="rb-row">
        <ClearField value={f.q} onClear={() => set({ ...f, q: "" })} label={w("recipebar.clearTheSearch")}>
          <input className="search rb-search" aria-label={w("recipebar.searchRecipes")} placeholder={w("recipebar.searchRecipesAndMeals")} value={f.q} onChange={(e) => set({ ...f, q: e.target.value })} />
        </ClearField>
        <button type="button" className={`icon rb-filter-icon${open || nSet ? " on" : ""}`} aria-label={nSet ? w("recipebar.sortAndFiltersN", { n: nSet }) : w("recipebar.sortAndFilters")} aria-expanded={open} aria-controls="rb-filters" onClick={() => setOpen(!open)}><SlidersHorizontal size={22} aria-hidden="true" /></button>
      </div>
      {open && (
        <div className="rb-sheet rb-panel" id="rb-filters" role="group" aria-label={w("recipebar.filters")}>
          <small className="rb-sheet-title">{w("rf.source")}</small>
          {source.lines.map((l) => <button type="button" key={l.key} className={`rb-line rb-source ${source.value === l.key ? "on" : ""}`} aria-pressed={source.value === l.key} onClick={() => source.pick(l.key)}><span>{l.label}</span><small>{l.count}</small></button>)}
          <small className="rb-sheet-title">{w("recipebar.sort")}</small>
          {SORTS.map((x) => <button type="button" key={x.id} className={`rb-line rb-sort ${sort === x.id ? "on" : ""}`} aria-pressed={sort === x.id} onClick={() => setSort(x.id)}><span>{x.label}</span><small /></button>)}
          <small className="rb-sheet-title">{w("rb.kitchen")}</small>
          {[{ key: null as string | null, label: w("recipebar.allKitchens"), count: String(total) }, ...kitchens].map((l) => <button type="button" key={l.key ?? "all"} className={`rb-line ${f.kitchen === l.key ? "on" : ""}`} onClick={() => set({ ...f, kitchen: f.kitchen === l.key ? null : l.key })}><span>{l.label}</span><small>{l.count}</small></button>)}
          <small className="rb-sheet-title">{w("rb.moment")}</small>
          {[{ key: null as string | null, label: w("recipebar.anyMoment"), count: "" }, ...momentLines].map((l) => <button type="button" key={l.key ?? "any"} className={`rb-line ${f.moment === l.key ? "on" : ""}`} onClick={() => set({ ...f, moment: (f.moment === l.key ? null : l.key) as Filters["moment"] })}><span>{l.label}</span><small>{l.count}</small></button>)}
          {/* DT347 (Coach Milan 12:41): PD by ranges; the range that holds my target says so */}
          <small className="rb-sheet-title">{w("rf.pdTitle", { tag: pdTag() })}</small>
          {[{ key: null as string | null, label: w("rf.pdAny", { tag: pdTag() }), count: "" }, ...PDS.map((r) => ({ key: r.id as string | null, label: pdRangeLabel(r.id), count: target != null && pdRangeOf(target) === r.id ? w("rf.pd.yours", { v: pdVal(target) }) : "" }))].map((l) => <button type="button" key={l.key ?? "any"} className={`rb-line ${f.pd === l.key ? "on" : ""}`} onClick={() => set({ ...f, pd: (f.pd === l.key ? null : l.key) as Filters["pd"] })}><span>{l.label}</span><small>{l.count}</small></button>)}
          <small className="rb-sheet-title">{w("recipebar.more")}</small>
          {[{ on: f.day, label: w("recipebar.fitsMyDay"), flip: () => set({ ...f, day: !f.day }) }, { on: f.nocook, label: w("recipebar.noCooking"), flip: () => set({ ...f, nocook: !f.nocook }) },
            { on: f.withMine, label: w("recipebar.withMyFoods"), flip: () => set({ ...f, withMine: !f.withMine }) },
            ...(served && served.n > 0 ? [{ on: served.on, label: w("served.chip", { n: served.n }), flip: served.toggle }] : [])].map((x) =>
            <button type="button" key={x.label} className={`rb-line ${x.on ? "on" : ""}`} aria-pressed={x.on} onClick={x.flip}><span>{x.label}</span><small /></button>)}
          <div className="rb-panel-actions">
            <button type="button" className="pill pill-danger-line" disabled={!nSet} onClick={() => { set({ ...EMPTY, q: f.q }); source.pick("all"); if (served?.on) served.toggle(); }}>{w("recipebar.clearAll")}</button>
            <button type="button" className="pill pill-primary" onClick={() => setOpen(false)}>{wn("recipebar.showN", shown)}</button>
          </div>
        </div>
      )}
      {!open && <button type="button" className="photo-add-row rb-add" onClick={(e) => onAdd(e.currentTarget)}><Plus size={22} aria-hidden="true" /><span>{w("recipes.addARecipe")}</span></button>}
    </section>
  );
}
