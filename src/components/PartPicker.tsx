// DT372 (0.4.6, board Stories324, DT372.6b and 6c; AC11, AC12): in the grouping mode a food has one control, its part
// picker. It lists No part, the parts there are, New part… (asks for a name and sets it) and Optional, with its line Not
// on the plate until I add it. Optional does what the Optional button of 0.4.2 did; choosing a part on an optional food
// puts it on the plate in that part. The picker is at least 44 px high and closes on a choice, outside or with Escape.
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Check } from "lucide-react";
import { w } from "../words";

export function PartPicker({ food, value, optional, parts, onPart, onOptional }: {
  food: string; value: string; optional: boolean; parts: string[];
  onPart: (part: string) => void; onOptional: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [naming, setNaming] = useState<string | null>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (box.current && !box.current.contains(e.target as Node)) { setOpen(false); setNaming(null); } };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); setNaming(null); } };
    document.addEventListener("pointerdown", out); document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", esc); };
  }, [open]);
  const shown = optional ? w("plate.optional") : value || w("plate.noPart");
  const pick = (f: () => void) => { f(); setOpen(false); setNaming(null); };
  const all = [...new Set([...parts, ...(value ? [value] : [])])];
  const opt = (key: string, on: boolean, label: string, act: () => void, small?: string) => (
    <button key={key} type="button" role="menuitemradio" aria-checked={on} className={`pp-opt${on ? " on" : ""}`} onClick={act}>
      <span className="pp-tick" aria-hidden="true">{on ? <Check size={16} /> : null}</span>
      <span className="pp-text"><b>{label}</b>{small ? <small>{small}</small> : null}</span>
    </button>);
  const named = (v: string) => { const t = v.trim().slice(0, 30); if (!t) return; pick(() => onPart(t.charAt(0).toUpperCase() + t.slice(1))); };
  return (
    <div className="part-picker" ref={box}>
      <button type="button" className={`pp-button${optional ? " is-opt" : ""}`} aria-haspopup="menu" aria-expanded={open} aria-label={`${w("plate.part")}, ${food}: ${shown}`} onClick={() => { setOpen(!open); setNaming(null); }}>
        <span>{shown}</span><ChevronDown size={18} aria-hidden="true" />
      </button>
      {open && (
        <div className="pp-menu" role="menu" aria-label={`${w("plate.part")}, ${food}`}>
          {opt("none", !optional && !value, w("plate.noPart"), () => pick(() => onPart("")))}
          {all.map((x) => opt(`p-${x}`, !optional && value === x, x, () => pick(() => onPart(x))))}
          {naming === null
            ? opt("new", false, w("plate.newPartMenu"), () => setNaming(""))
            : <input className="pp-new" autoFocus aria-label={w("make.nameOfTheNewPart")} placeholder={w("plate.partPlaceholder")} value={naming}
                onChange={(e) => setNaming(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") named(naming); }} onBlur={() => { if (naming.trim()) named(naming); }} enterKeyHint="done" />}
          {opt("opt", optional, w("plate.optional"), () => pick(onOptional), w("plate.notOnPlateUntil"))}
        </div>
      )}
    </div>
  );
}
