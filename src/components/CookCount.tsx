// DT394 (0.4.22, board Stories345; Coach Milan 22 December 2026, 16:50 to 17:17): how many I cook, on Get it ready. Nothing is asked: one
// line says For 3 servings, and a pen opens the numbers. Servings: 1 to 5; pieces: half a batch, one, two; and a field for another
// number. A tap changes the amounts at once; a typed number does it at Done or a tap elsewhere (src/servings.ts has the rules).
import { useRef, useState } from "react";
import { Pencil } from "lucide-react";
import { w, wn } from "../words";
import { unitWord, ONE } from "../recipeWords";
import { cookChips, inServings, typedCount, type Makes } from "../servings";

export function CookCount({ n, makes, set }: { n: number; makes: Makes; set: (n: number) => void }) {
  const [open, setOpen] = useState(false), [typed, setTyped] = useState<string | null>(null), [most, setMost] = useState(false);
  const box = useRef<HTMLInputElement>(null);
  const chips = cookChips(makes), other = !chips.includes(n), typing = typed !== null, unit = unitWord(makes.unit, n, ONE.notSs), serve = inServings(makes.unit);
  const pick = (c: number) => { setTyped(null); setMost(false); set(c); };
  const done = () => { if (typed === null) return; const x = typedCount(typed, n, makes); setTyped(null); setMost(x.over); if (x.n !== n) set(x.n); };
  return (
    <div className="cook-many">
      <div className="cook-many-line">
        <span><b>{serve ? wn("cookmode.forServings", n) : w("cookmode.forUnit", { n, unit })}</b><small className="muted">{w("cookmode.recipeMakes", { n: makes.n })}</small></span>
        <button type="button" className="icon cook-many-pen" aria-label={w("cookmode.changeHowMany")} aria-expanded={open} onClick={() => { setOpen(!open); setMost(false); setTyped(null); }}><Pencil size={20} /></button>
      </div>
      {open && <>
        <div className="cook-many-row" role="group" aria-label={w("cookmode.changeHowMany")}>
          {chips.map((c) => <button key={c} type="button" className={`choice ${!typing && c === n ? "on" : ""}`} aria-pressed={!typing && c === n} onClick={() => pick(c)}>{c}</button>)}
          <input ref={box} className={`cook-many-other${other && !typing ? " on" : ""}`} type="text" inputMode="numeric" pattern="[0-9]*" enterKeyHint="done" autoComplete="off" maxLength={4} aria-label={w("cookmode.anotherNumber")} placeholder={w("cookmode.other")}
            value={typed ?? (other ? String(n) : "")} onFocus={(e) => e.target.select()} onChange={(e) => { setMost(false); setTyped(e.target.value.replace(/\D/g, "")); }} onBlur={done} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); box.current?.blur(); } }} />
        </div>
        <small className="muted" role="status">{most ? (serve ? wn("cookmode.mostServings", n) : w("cookmode.mostUnit", { n, unit })) : w("cookmode.amountsFollow")}</small>
      </>}
    </div>
  );
}
