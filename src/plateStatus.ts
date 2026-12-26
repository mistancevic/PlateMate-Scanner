// B177 (0.3.214, board Stories314; product model 1.5, R9): the Plate's status, as a document. Draft from the first opening,
// empty too; Saved once a tap put the plate somewhere: in a day (it is a meal I ate, or the plate is opened from one), in the
// plan, or in My recipes. Building it keeps it a draft: its foods, its name, a meal that has passed. The meal's own words,
// Planned and Eaten, stay on the meal line.
// DT371 (0.4.5, board Stories323; product model 3.0, R9): the tag says Draft or In Plan, and switches by itself both ways:
// Draft with no meal, In Plan once the plate is in a meal (eaten in a day, or planned). Saved is no longer a word of the
// Plate: a plate kept in My recipes and in no meal is a Draft.
// DT393 (0.4.27, board Stories350; product model 3.13, R9): the words Draft and In Plan are gone from the Plate. The tag says where
// the plate counts, its time slot and its day: Dinner, today. In no slot, or with no food, there is no tag (plateTag).
import { dateText, mealName, w } from "./words";
export type PlateStatus = "draft" | "inplan";
export function plateStatus(s: { plannedAt?: unknown }, inADay: boolean): PlateStatus {
  return inADay || !!s.plannedAt ? "inplan" : "draft";
}
// a draft that waits on Today: one with foods on it; an empty plate is a draft too, but nothing floats around
export const draftWaits = (s: { items: unknown[]; plannedAt?: unknown }, inADay: boolean) => s.items.length > 0 && plateStatus(s, inADay) === "draft";
// DT377 (0.4.11): the Chef's sheet of 0.4.3 went, and with it the tile's name of a plate left open (draftName) and the line
// The Plate is here now, shown once (chefOnce). The dot of a plate that waits stands on Plate.
// the slot and its day: today, tomorrow, yesterday, else the short day (Thu 19)
export function plateTag(at: { name: string; date: string } | null, foods: number, today: string): string | null {
  if (!at || !foods) return null;
  const t = new Date(`${today}T12:00:00`), d = new Date(`${at.date}T12:00:00`), off = Math.round((d.getTime() - t.getTime()) / 86400000);
  const day = off === 0 ? w("plate.todayLow") : off === 1 ? w("plate.tomorrowLow") : off === -1 ? w("plate.yesterdayLow") : `${dateText(d, { weekday: "short" })} ${d.getDate()}`;
  return `${mealName(at.name)}, ${day}`;
}
