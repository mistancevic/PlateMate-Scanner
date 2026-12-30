// DT383 (0.4.17, board DT383, rows 2, 3 and 9; design rule D16; Coach Milan, Go 19 December 2026, 19:09): the block that leads
// to the Plan, one component with two states. Empty, it is one row like Add a photo: its name, what the step gives me, and the
// action point Plan it; the whole row is the tap. Filled, it is a card: the meal, its day and its time, and the pen, which opens
// the same sheet again. No other button: what is in it is changed and undone in the sheet. DT385 uses it on a recipe's page.
// DT375 (0.4.36, board Stories356): on the page of a planned meal it says what the meal is doing (Cooking now with the step, or
// Cooked) under its day, and Prepare it in words, alone on its row, on the right (D16).
import type { ReactNode } from "react";
import { Pencil } from "lucide-react";
import { w } from "../words";

export type PlanBlockSet = { meal: string; day: string };
export function PlanBlock({ set, small, says, go, open, onOpen, close }: { set: PlanBlockSet | null; small?: string; says?: string | null; go?: (() => void) | null; open: boolean; onOpen: () => void; close?: ReactNode }) {
  return (
    <div className={`plan-line meal-line plan-block ${set ? "is-set" : "is-empty"}${set && go ? " has-go" : ""}${open ? " is-open" : ""}`} onClick={onOpen}>
      <div className="meal-line-text">
        {set ? <><span className="meal-line-title">{w("tab.plan")}</span><b className="meal-line-meal">{set.meal}</b><span className="meal-line-day">{set.day}</span>{says && <span className="meal-line-day plan-block-says">{says}</span>}</>
          : <><b className="plan-block-name">{w("tab.plan")}</b><small className="plan-block-gives">{w("plate.planGives")}</small></>}
        {small && <small className="meal-line-small">{small}</small>}
      </div>
      {close ?? (set
        ? <button type="button" className="icon plan-line-pen" aria-label={w("make.changeWhatThisPlateIs")} aria-expanded={open}><Pencil size={20} /></button>
        : <button type="button" className="plan-line-pen plan-block-go" aria-expanded={open}>{w("plate.planIt")}</button>)}
      {set && go && <button type="button" className="plan-line-pen plan-block-go plan-block-prep" onClick={(e) => { e.stopPropagation(); go(); }}>{w("recipe.prepareIt")}</button>}
    </div>
  );
}
