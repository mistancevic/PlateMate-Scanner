// B177 (0.3.214, board Stories314; product model 1.5, R9): the Plate's status, as a document. Draft from the first opening,
// empty too; Saved once a tap put the plate somewhere: in a day (it is a meal I ate, or the plate is opened from one), in the
// plan, or in My recipes. Building it keeps it a draft: its foods, its name, a meal that has passed. The meal's own words,
// Planned and Eaten, stay on the meal line.
export type PlateStatus = "draft" | "saved";
export function plateStatus(s: { plannedAt?: unknown; savedPlate?: unknown }, inADay: boolean): PlateStatus {
  return inADay || !!s.plannedAt || !!s.savedPlate ? "saved" : "draft";
}
// a draft that waits on Today: one with foods on it; an empty plate is a draft too, but nothing floats around
export const draftWaits = (s: { items: unknown[]; plannedAt?: unknown; savedPlate?: unknown }, inADay: boolean) => s.items.length > 0 && plateStatus(s, inADay) === "draft";
