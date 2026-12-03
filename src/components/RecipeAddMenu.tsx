// DT363 (0.3.217, board Stories319; Coach Milan 2 and 3 December 2026, Go 3 December 08:35): Add a recipe is three tiles,
// New recipe, Screenshot, Link, the icon above the word. In My recipes they stand in one row, so the first recipe shows
// above the fold; a long press on Recipes in the bottom bar opens the same three in a small menu above the icon, as the long
// press on Plate opens the camera's (DT309). The X, or a tap outside, closes it and nothing else happens.
import { useLayoutEffect, useRef } from "react";
import { Plus, Image as ImageIcon, Link as LinkIcon, X } from "lucide-react";
import { w } from "../words";

export type RecipeStart = { kind: "new" } | { kind: "link" } | { kind: "shots"; files: File[] };

export function RecipeAddTiles({ pick }: { pick: (s: RecipeStart) => void }) {
  return (
    <div className="plate-cam-modes recipe-add-tiles">
      <button type="button" className="pill pill-small plate-cam-mode ra-new" onClick={() => pick({ kind: "new" })}><Plus size={24} aria-hidden="true" /><span>{w("recipes.newRecipe")}</span></button>
      <label className="pill pill-small plate-cam-mode ra-shot"><ImageIcon size={24} aria-hidden="true" /><span>{w("recipes.addScreenshot")}</span>
        <input type="file" accept="image/*" multiple hidden onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (files.length) pick({ kind: "shots", files }); }} /></label>
      <button type="button" className="pill pill-small plate-cam-mode ra-link" onClick={() => pick({ kind: "link" })}><LinkIcon size={24} aria-hidden="true" /><span>{w("recipes.addLink")}</span></button>
    </div>
  );
}

export function RecipeAddMenu({ pick, close }: { pick: (s: RecipeStart) => void; close: () => void }) {
  const ref = useRef<HTMLDivElement>(null), arrow = useRef<HTMLSpanElement>(null);
  // the menu stands above Recipes, its point on the icon; on a wide screen it sits as the camera's menu does
  useLayoutEffect(() => {
    const m = ref.current, a = arrow.current, b = document.querySelector<HTMLElement>('.bottom-nav [data-nav="recipes"]');
    if (!m || !a || !b || window.innerWidth >= 920) return;
    const r = b.getBoundingClientRect(), mw = m.getBoundingClientRect().width, at = r.left + r.width / 2;
    const left = Math.max(12, Math.min(window.innerWidth - mw - 12, at - mw / 2));
    m.style.left = `${left}px`; m.style.transform = "none"; a.style.left = `${at - left}px`;
  }, []);
  return (
    <div className="plate-cam-back" onClick={close} onContextMenu={(e) => e.preventDefault()}>
      <div ref={ref} className="plate-cam-menu recipe-add-menu" role="dialog" aria-label={w("recipes.addARecipe")} onClick={(e) => e.stopPropagation()}>
        <div className="plate-cam-top">
          <b>{w("recipes.addARecipe")}</b>
          <button type="button" className="icon plate-cam-x" aria-label={w("plate.close")} onClick={close}><X size={22} /></button>
        </div>
        <RecipeAddTiles pick={pick} />
        <span ref={arrow} className="ra-arrow" aria-hidden="true" />
      </div>
    </div>
  );
}
