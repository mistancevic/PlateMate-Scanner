// DT379 (0.4.14, board Stories332): Chef Mealan's message about a plate, in his white card. His name and the ✕ share the
// first row (D17); a next step stands alone on its own row, on the right (Coach Milan's design rule). No ✕: the line about a plate
// from earlier, which goes by itself when a meal is chosen or the plate changes.
import type { ReactNode } from "react";
import { ChefLine } from "./ChefLine";

export function PlateNote({ children: text, className = "", onClose, go }: { children: ReactNode; className?: string; onClose?: () => void; go?: { label: string; on: () => void } }) {
  return (
    <ChefLine className={`plate-note ${className}`.trim()} text={text} onClose={onClose}>
      {go && <div className="plate-note-go"><button type="button" className="pill pill-small" onClick={go.on}>{go.label}</button></div>}
    </ChefLine>
  );
}
