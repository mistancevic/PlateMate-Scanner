// DT363 (0.4.0, board Stories319; Coach Milan, Go 4 December 2026, 13:03 and 19:10; product model 2.0, R8): Add a recipe is
// one small menu of three tiles, New recipe, Screenshot, Link, the icon above the word, as the Plate's camera menu (DT309).
// + Add a recipe, the row under the search in Recipes, opens it under the row; a long press on Recipes in the bottom bar
// opens it above the icon, from any tab. The X, or a tap outside, closes it and nothing else happens.
import { useLayoutEffect, useRef } from "react";
import { Plus, Image as ImageIcon, Link as LinkIcon, X } from "lucide-react";
import { w } from "../words";

export type RecipeStart = { kind: "new" } | { kind: "link" } | { kind: "shots"; files: File[] };

function Tiles({ pick }: { pick: (s: RecipeStart) => void }) {
  return (
    <div className="plate-cam-modes recipe-add-tiles">
      <button type="button" className="pill pill-small plate-cam-mode ra-new" onClick={() => pick({ kind: "new" })}><Plus size={24} aria-hidden="true" /><span>{w("recipes.newRecipe")}</span></button>
      <label className="pill pill-small plate-cam-mode ra-shot"><ImageIcon size={24} aria-hidden="true" /><span>{w("recipes.addScreenshot")}</span>
        <input type="file" accept="image/*" multiple hidden onChange={(e) => { const files = [...(e.target.files ?? [])]; e.target.value = ""; if (files.length) pick({ kind: "shots", files }); }} /></label>
      <button type="button" className="pill pill-small plate-cam-mode ra-link" onClick={() => pick({ kind: "link" })}><LinkIcon size={24} aria-hidden="true" /><span>{w("recipes.addLink")}</span></button>
    </div>
  );
}

// under: the row + Add a recipe the menu opens under; without it, the menu stands above Recipes in the bottom bar
export function RecipeAddMenu({ pick, close, under }: { pick: (s: RecipeStart) => void; close: () => void; under?: HTMLElement | null }) {
  const ref = useRef<HTMLDivElement>(null), arrow = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const m = ref.current, a = arrow.current; if (!m || !a) return;
    const b = under ?? document.querySelector<HTMLElement>('.bottom-nav [data-nav="recipes"]');
    if (!b) return;
    if (!under && window.innerWidth >= 920) return; // on a wide screen it sits as the camera's menu does
    const r = b.getBoundingClientRect(), mw = m.getBoundingClientRect().width, at = r.left + r.width / 2;
    const left = Math.max(12, Math.min(window.innerWidth - mw - 12, at - mw / 2));
    m.style.left = `${left}px`; m.style.transform = "none"; a.style.left = `${at - left}px`;
    if (under) { m.style.top = `${r.bottom + 14}px`; m.style.bottom = "auto"; m.classList.add("ra-below"); }
  }, [under]);
  return (
    <div className="plate-cam-back" onClick={close} onContextMenu={(e) => e.preventDefault()}>
      <div ref={ref} className="plate-cam-menu recipe-add-menu" role="dialog" aria-label={w("recipes.addARecipe")} onClick={(e) => e.stopPropagation()}>
        <div className="plate-cam-top">
          <b>{w("recipes.addARecipe")}</b>
          <button type="button" className="icon plate-cam-x" aria-label={w("plate.close")} onClick={close}><X size={22} /></button>
        </div>
        <Tiles pick={pick} />
        <span ref={arrow} className="ra-arrow" aria-hidden="true" />
      </div>
    </div>
  );
}
