// DT379 (0.4.14, board Stories332, DT379.11b; AC13): what Chef Mealan sees in a photo, on the photo screen, before its foods
// join the plate that is there. Each food is a row: its name, its amount to correct, and ✕ to leave it out. One button, Add
// to my plate. An amount I correct is mine: it is no estimate any more (no ~ on the plate), as on the Plate itself.
import { useState } from "react";
import { X } from "lucide-react";
import type { Ingredient } from "../pilot";
import { foodName } from "../reference";
import { w } from "../words";
import { PlateNote } from "./PlateNote";

export function PhotoCheck({ items, add }: { items: Ingredient[]; add: (items: Ingredient[]) => void }) {
  const [rows, setRows] = useState(() => items.map((i) => ({ item: i, text: String(Math.round(i.grams)) })));
  const gramsOf = (t: string) => { const n = Number(t.replace(",", ".")); return Number.isFinite(n) && n > 0 ? Math.min(20000, n) : 0; };
  const ready = rows.length > 0 && rows.every((r) => gramsOf(r.text) > 0);
  const go = () => add(rows.map(({ item, text }) => { const g = gramsOf(text); return g === Math.round(item.grams) ? item : { ...item, grams: g, est: undefined, amountSet: true }; }));
  return (
    <div className="photo-check">
      <PlateNote>{w("plate.photoCheck")}</PlateNote>
      {rows.map((r, k) => { const name = foodName(r.item.food); return (
        <div className="photo-check-row" key={r.item.id}><b>{name}</b><span className="muted" aria-hidden="true">{r.text === String(Math.round(r.item.grams)) ? "~" : ""}</span>
          <input className="search photo-check-g" inputMode="decimal" aria-label={w("meal.gramsOf", { food: name })} value={r.text} onChange={(e) => setRows((x) => x.map((y, j) => (j === k ? { ...y, text: e.target.value.replace(/[^\d.,]/g, "").slice(0, 6) } : y)))} />
          <span className="muted">g</span>
          <button type="button" className="icon photo-check-x" aria-label={w("plate.takeOffPlate", { name })} onClick={() => setRows((x) => x.filter((_, j) => j !== k))}><X size={18} /></button></div>); })}
      <div className="photo-check-go"><button type="button" className="pill pill-primary" disabled={!ready} onClick={go}>{w("plate.addToMine")}</button></div>
    </div>
  );
}
