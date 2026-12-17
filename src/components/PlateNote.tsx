// DT379 (0.4.14, board Stories332): Chef Mealan's message about a plate, in his white card. The words and the ✕ share the
// first row; a next step stands alone on its own row, on the right (Coach Milan's design rule). No ✕: the line about a plate
// from earlier, which goes by itself when a meal is chosen or the plate changes.
import type { ReactNode } from "react";
import { X } from "lucide-react";
import { ChefLine } from "./ChefLine";
import { w } from "../words";

// DT382 (0.4.17): gos, more than one next step, side by side on that row (Undo, Keep both); extra, what stands under the words
export function PlateNote({ children: text, className = "", onClose, go, gos, extra }: { children: ReactNode; className?: string; onClose?: () => void; go?: { label: string; on: () => void }; gos?: { label: string; on: () => void }[]; extra?: ReactNode }) {
  const all = gos ?? (go ? [go] : []);
  return (
    <ChefLine className={`plate-note ${className}`.trim()} text={text} beside={onClose && <button type="button" className="icon plate-note-x" aria-label={w("plate.close")} onClick={onClose}><X size={20} /></button>}>
      {extra}
      {all.length > 0 && <div className="plate-note-go">{all.map((g) => <button key={g.label} type="button" className="pill pill-small" onClick={g.on}>{g.label}</button>)}</div>}
    </ChefLine>
  );
}
