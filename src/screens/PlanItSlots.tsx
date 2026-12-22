// B186 (0.4.18, board Stories341; Coach Milan, Go 20 December 2026, 11:04): the slots of the sheet Plan it. Each slot is the card
// Today and the Plan show: picture, slot and time, name, Eaten or Planned with its numbers. A cross takes the meal out of its
// slot, a tap on an open slot puts my plate in, and there is nothing else: no question, no Undo, no pencil. A card that holds
// another meal is not a button. A plain function, as plateCal is: it keeps nothing itself.
import { X } from "lucide-react";
import { fmt } from "../ui";
import { w, mealName } from "../words";
import { Picture } from "../components/MealPicture";
import type { CalRow } from "../plateCal";

// a meal in a slot as its card says it. ate: eaten at this time; else planned
export type SlotCard = { key: string; title: string; pic: string | null; ate?: string; byClock?: boolean; kcal: number; protein: number; out: () => void };
// my plate in the slot that is chosen; with no food on it yet there is no name and there are no numbers
export type SlotMine = { title?: string; pic?: string | null; ate?: string; byClock?: boolean; planned?: boolean; kcal: number; protein: number; out: () => void };
// B187 (0.4.19): counted by the clock: As planned; put in or changed by me: Eaten with its time
const stateLine = (c: { ate?: string; byClock?: boolean; kcal: number; protein: number }) => {
  const nums = w("today.kcalProtein", { kcal: fmt(c.kcal, 0), protein: fmt(c.protein, 0) });
  return c.ate ? <small className="slot-state slot-ate">{c.byClock ? w("plan.byClock") : w("plan.eatenAt", { time: c.ate })} · {nums}</small> : <small className="slot-state">{w("plate.livePlanned")} · {nums}</small>;
};
const openWord = (r: CalRow) => (r.state === "notEaten" ? w("cal.notEaten") : r.id === null ? w("cal.now") : w("cal.free"));

export function planItSlots(r: CalRow, cards: SlotCard[], mine: SlotMine | null, pick: () => void, off = false) {
  const name = mealName(r.name), head = r.time ? `${name}, ${r.time}` : name;
  return (<>
    {cards.map((c) => (
      <div key={c.key} className="pcal-row slot-card" data-slot={r.id ?? "snack"}>
        <Picture src={c.pic} small />
        <div className="slot-text"><small>{head}</small><b>{c.title}</b>{stateLine(c)}</div>
        <button type="button" className="icon slot-x" aria-label={`${w("plate.clearSlot", { meal: name })}: ${c.title}`} onClick={c.out}><X size={18} /></button>
      </div>))}
    {mine
      ? <div className="pcal-row pcal-row-picked on slot-card slot-mine" data-slot={r.id ?? "snack"}>
          <button type="button" className="pcal-pick slot-pick" aria-pressed={true} aria-label={w("plate.takeOff", { meal: name })} onClick={mine.out}>
            {mine.title && <Picture src={mine.pic ?? null} small />}
            <span className="slot-text"><small><span aria-hidden="true">✓ </span>{head}</small>{mine.title ? <><b>{mine.title}</b>{(mine.ate || mine.planned) && stateLine(mine)}</> : <b className="slot-word">{openWord(r)}</b>}</span>
          </button>
          <button type="button" className="icon pcal-clear slot-x" aria-label={w("plate.clearSlot", { meal: name })} onClick={mine.out}><X size={18} /></button>
        </div>
      : cards.length === 0 && <button type="button" className="pcal-row slot-card slot-open" data-slot={r.id ?? "snack"} aria-pressed={false} disabled={off} onClick={pick}><span className="slot-text"><small>{head}</small><b className="slot-word">{openWord(r)}</b></span></button>}
  </>);
}
