// DT349 (board B168 and DT349, canvas Page 6; Coach Milan 24 November 2026, 07:42): one PD card for the Plate and a recipe.
// Two columns, each label heading its own (25 November 13:16; variation B chosen 14:26): on the left, under PD, the number
// (a tap opens its scale, DT338, when there is a target) and the short words against the target; on the right, under the
// title, Energy, Weight and Protein. A long line takes the full width under both. The letters under them. The numbers are
// never inside the card: the caller draws them under it (design rule D14).
// B184 (0.4.15, board Stories333; Coach Milan 15 December 2026, Go 21:02): on the Plate the card goes to the edges of the white
// card; the number never covers the three, and the three are exactly as high as its digits (src/pdFit.ts)
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Plus } from "lucide-react";
import { w, wn } from "../words";
import { fmt, pdVal, pdTag } from "../ui";
import { PdScale } from "./PdScale";
import { levelPdCard } from "../pdFit";

export function PdCard({ fit, title, pd, line, kcal, grams, protein, scale, scaleOpen, setScaleOpen, letters, className, label, children, empty, all }: {
  fit: string; title: ReactNode; pd: number | null; line: ReactNode;
  kcal: number | null; grams: number | null; protein: number | null;
  // the scale opens on a tap on PD when there is a target; the Plate keeps its open state, a recipe the card's own
  scale?: { target: number; title: string } | null; scaleOpen?: boolean; setScaleOpen?: (o: boolean) => void;
  // DT356 (0.4.38, board Stories358, 2b): food for several portions: kcal, grams and protein are one portion's, and all holds how
  // many there are and the numbers of all of them. The units then stand in the row names, so the columns hold only numbers
  all?: { n: number; kcal: number | null; grams: number | null; protein: number | null } | null;
  letters?: ReactNode; className?: string; label?: string; children?: ReactNode;
  // DT364 A (0.3.218, board Stories320.6c; Coach Milan 4 December 2026, 12:46): an empty plate shows the card complete in grey,
  // dashes for every value (no made up numbers or letters), and in the line's place the way to add a food
  // DT385 (0.4.20, AC15): in Recipe builder the empty card has no link; its line only says it
  empty?: { label: string; go?: () => void };
}) {
  const [own, setOwn] = useState(false);
  const cols = useRef<HTMLDivElement>(null);
  // again when a number or the language changes, when the card gets another width (the phone turned), and when the font arrives
  const num = (x: number | null) => (x === null ? "?" : fmt(x, 0));
  const shown = empty ? "" : [...(all ? [all.n, num(all.kcal), num(all.grams), num(all.protein)] : []), pdVal(pd), kcal === null ? "?" : fmt(kcal, 0), grams === null ? "?" : fmt(grams, 0), protein === null ? "?" : fmt(protein, 0), w("plate.energy"), w("plate.weight"), w("plate.protein")].join("|");
  useLayoutEffect(() => {
    const el = cols.current; if (!el || !shown) return;
    levelPdCard(el);
    let wide = el.clientWidth, live = true;
    const again = () => { if (live) levelPdCard(el); };
    const seen = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(() => { if (el.clientWidth !== wide) { wide = el.clientWidth; again(); } });
    seen?.observe(el); document.fonts?.addEventListener?.("loadingdone", again); void document.fonts?.ready.then(again);
    return () => { live = false; seen?.disconnect(); document.fonts?.removeEventListener?.("loadingdone", again); };
  }, [shown]);
  const open = scaleOpen ?? own, flip = () => (setScaleOpen ? setScaleOpen(!open) : setOwn(!open));
  if (empty) return (
    <section className={`readout pd-card pd-empty${className ? ` ${className}` : ""}`} aria-label={label}>
      <div className="readout-top"><span>{title}</span><span>{pdTag()}</span></div>
      <div className="pd-cols">
        <div className="pd-num"><b aria-hidden="true">–</b></div>
        <small className="rd-rows"><span>{w("plate.energy")}</span><b>–</b> <span>{w("plate.kcal")}</span><span>{w("plate.weight")}</span><b>–</b> <span>g</span><span>{w("plate.protein")}</span><b>–</b> <span>g</span></small>
      </div>
      {empty.go ? <button type="button" className="pd-line pd-empty-go" onClick={empty.go}><Plus size={16} aria-hidden="true" /> {empty.label}</button> : <small className="pd-line pd-empty-say">{empty.label}</small>}
      <div className="readout-letters"><div className="letters-row pd-empty-letters" aria-hidden="true"><span className="letters-line">{[0, 1, 2, 3].map((k) => <span key={k} className="letters">–</span>)}</span></div></div>
    </section>
  );
  const foot = <i className="pd-foot" aria-hidden="true" />;
  return (
    <section className={`readout readout-fit-${fit} pd-card${className ? ` ${className}` : ""}`} aria-label={label}>
      <div className="readout-top"><span>{title}</span><span>{pdTag()}</span></div>
      <div className="pd-cols" ref={cols}>
        <div className="pd-num">
          {scale ? <b className="pd-tap" role="button" tabIndex={0} aria-expanded={open} aria-label={w("plate.pdScaleOpen")} onClick={flip} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } }}>{pdVal(pd)}{foot}</b> : <b>{pdVal(pd)}{foot}</b>}
        </div>
        {all ? <small className="rd-rows rd-many"><span /><span className="rd-col">1</span><span className="rd-col">{wn("plate.allPortions", all.n)}</span>
          <span>{w("plate.energy")}, {w("plate.kcal")}</span><b>{num(kcal)}{foot}</b><span className="rd-all">{num(all.kcal)}</span>
          <span>{w("plate.weight")}, g</span><b>{num(grams)}</b><span className="rd-all">{num(all.grams)}</span>
          <span>{w("plate.protein")}, g</span><b>{num(protein)}{foot}</b><span className="rd-all">{num(all.protein)}</span></small>
        : <small className="rd-rows"><span>{w("plate.energy")}</span><b>{kcal === null ? "?" : fmt(kcal, 0)}{foot}</b> <span>{w("plate.kcal")}</span><span>{w("plate.weight")}</span><b>{grams === null ? "?" : fmt(grams, 0)}</b> <span>g</span><span>{w("plate.protein")}</span><b>{protein === null ? "?" : fmt(protein, 0)}{foot}</b> <span>g</span></small>}
      </div>
      {/* DT364 A (0.3.218; Coach Milan 4 December 09:56): the line takes the card's whole width under both columns, on one line */}
      <p className="pd-line pd-short">{line}</p>
      {scale && open ? <div className="pd-scale-box"><PdScale target={scale.target} pd={pd} title={scale.title} /></div> : null}
      {letters}
      {children}
    </section>
  );
}
