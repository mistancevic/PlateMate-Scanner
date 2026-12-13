// DT377 (0.4.11, board Stories329; Coach Milan, Go 13 December 2026, 17:32; product model 3.2, R8): a hold of half a second
// on Plate or on Chef in the bottom menu opens this small menu above the item, as the long press on Recipes does (DT363):
// a title, an X, three tiles in one row, the icon above the word, and the arrow over the item held. The X, or a tap outside,
// closes it and nothing else happens, so a hold by accident costs nothing.
import { useLayoutEffect, useRef, type ReactElement } from "react";
import { X } from "lucide-react";
import { useBack } from "../back";
import { w } from "../words";

export type HoldTile = { id: string; icon: ReactElement; label: string; pick: () => void };

export function HoldMenu({ nav, title, tiles, close }: { nav: string; title: string; tiles: HoldTile[]; close: () => void }) {
  useBack(true, close);
  const ref = useRef<HTMLDivElement>(null), arrow = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const m = ref.current, a = arrow.current; if (!m || !a) return;
    const b = document.querySelector<HTMLElement>(`.bottom-nav [data-nav="${nav}"]`);
    if (!b || window.innerWidth >= 920) return; // on a wide screen it sits as the camera's menu does
    const r = b.getBoundingClientRect(), mw = m.getBoundingClientRect().width, at = r.left + r.width / 2;
    const left = Math.max(12, Math.min(window.innerWidth - mw - 12, at - mw / 2));
    m.style.left = `${left}px`; m.style.transform = "none"; a.style.left = `${at - left}px`;
  }, [nav]);
  return (
    <div className="plate-cam-back" onClick={close} onContextMenu={(e) => e.preventDefault()}>
      <div ref={ref} className="plate-cam-menu recipe-add-menu hold-menu" data-hold={nav} role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="plate-cam-top">
          <b>{title}</b>
          <button type="button" className="icon plate-cam-x" aria-label={w("plate.close")} onClick={close}><X size={22} /></button>
        </div>
        <div className="plate-cam-modes recipe-add-tiles" style={{ gridTemplateColumns: `repeat(${tiles.length}, minmax(0, 1fr))` }}>
          {tiles.map((t) => <button key={t.id} type="button" className="pill pill-small plate-cam-mode" data-tile={t.id} onClick={t.pick}>{t.icon}<span>{t.label}</span></button>)}
        </div>
        <span ref={arrow} className="ra-arrow" aria-hidden="true" />
      </div>
    </div>
  );
}
