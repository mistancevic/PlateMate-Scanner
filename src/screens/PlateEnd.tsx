// What do you do with it? Save it, Plan it, Ate it: the end of a plate (0.3.157, DT308.4 to DT308.6 and DT308.11; boards
// Stories237 and Stories242; Go 18 November 11:14). The three are choices, so all three are white (DT310). Save it keeps the
// plate in My recipes and the plate stays. Plan it and Ate it open your calendar right under the button; with a meal already
// set they act at once (Coach Milan, 18 November). A plain function the Plate screen calls while it draws: which calendar
// is open and its day stay in the Plate screen.
import type { ReactNode } from "react";
import { w } from "../words";

export type PlateEndIn = {
  calendar: ReactNode;
  open: "plan" | "ate" | null;
  saved: boolean;
  // the name the recipe took when none was typed: the line under the buttons says so
  savedAs: string | null;
  // DT382 (0.4.17): null when the plate is in My recipes already (from its first food): no Save it
  onSave: (() => void) | null; onPlan: () => void; onAte: () => void;
  // B151 (0.3.171, board B151): the end of a plate you build yourself. The pencil already said whether it counts or is a
  // plan, so there is no question, no Plan it and no Ate it: Prepare it (null when the
  // plate has its own button to prepare it) and Save it to My recipes as the last step
  // B154 (0.3.172): Prepare it says the same on every plate; Prepare it again is gone
  // DT371 (0.4.5): inFlow, Prepare it stands in the page, not pinned at the bottom
  live?: { prepare: (() => void) | null; label: string; inFlow?: boolean };
  // DT346.9 (0.3.210, board Stories313; Coach Milan 17:06: not clear where I am after the save): I stay on the Plate; the line
  // says it was saved as a meal when it has no steps, and a link opens it in My recipes
  asMeal?: boolean; openSaved?: () => void;
};

export function plateEnd(given: PlateEndIn) {
  const { calendar, open, saved, savedAs, onSave, onPlan, onAte, live, asMeal, openSaved } = given;
  const savedWord = asMeal ? w("plate.savedAsMeal") : w("recipes.savedInMyRecipes");
  const after = saved && openSaved ? <>
    <button type="button" className="link plate-end-open" onClick={openSaved}>{w("plate.openInMyRecipes")}</button>
    <small className="muted plate-end-stay">{asMeal ? w("plate.youStayMeal") : w("plate.youStay")}</small></> : null;
  const as = savedAs ? w("plate.savedAs", { title: "\u0001" }).split("\u0001") : null;
  if (live) return !live.prepare ? null : (
    <div className="plate-end plate-end-live">
      {live.prepare && <button type="button" className={`pill pill-wide pill-primary prepare-it${live.inFlow ? " in-flow" : ""}`} onClick={live.prepare}>{live.label}</button>}
      {/* DT382 (0.4.17, product model 3.6): the plate is in My recipes from its first food; nothing asks to save */}
    </div>);
  return (
    <div className="pa-row rv-q plate-end">
      <small className="pa-row-q">{w("plate.whatDoYouDo")}</small>
      <div className={`plate-end-btns${saved ? " has-saved" : ""}`} role="group" aria-label={w("plate.whatDoYouDo")}>
        {/* DT382 (0.4.17, product model 3.6, R9): Save it only for a plate not in My recipes yet (a photo just read); a plate
            is in My recipes from its first food */}
        {onSave && <button type="button" className="pill pill-small pe-save" disabled={saved} onClick={onSave}>{saved ? savedWord : w("plate.saveIt")}</button>}
        <button type="button" className={`pill pill-small pe-plan${open === "plan" ? " on" : ""}`} aria-expanded={open === "plan"} onClick={onPlan}>{w("plate.planIt")}</button>
        <button type="button" className={`pill pill-small pe-ate${open === "ate" ? " on" : ""}`} aria-expanded={open === "ate"} onClick={onAte}>{w("plate.ateIt")}</button>
      </div>
      {after}
      {saved && as && <small className="plate-end-saved">{as[0]}<b>{savedAs}</b>{as[1] ?? ""}</small>}
      {calendar}
    </div>
  );
}
