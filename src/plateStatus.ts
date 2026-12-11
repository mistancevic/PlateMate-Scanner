// B177 (0.3.214, board Stories314; product model 1.5, R9): the Plate's status, as a document. Draft from the first opening,
// empty too; Saved once a tap put the plate somewhere: in a day (it is a meal I ate, or the plate is opened from one), in the
// plan, or in My recipes. Building it keeps it a draft: its foods, its name, a meal that has passed. The meal's own words,
// Planned and Eaten, stay on the meal line.
// DT371 (0.4.5, board Stories323; product model 3.0, R9): the tag says Draft or In Plan, and switches by itself both ways:
// Draft with no meal, In Plan once the plate is in a meal (eaten in a day, or planned). Saved is no longer a word of the
// Plate: a plate kept in My recipes and in no meal is a Draft.
export type PlateStatus = "draft" | "inplan";
export function plateStatus(s: { plannedAt?: unknown }, inADay: boolean): PlateStatus {
  return inADay || !!s.plannedAt ? "inplan" : "draft";
}
// a draft that waits on Today: one with foods on it; an empty plate is a draft too, but nothing floats around
export const draftWaits = (s: { items: unknown[]; plannedAt?: unknown }, inADay: boolean) => s.items.length > 0 && plateStatus(s, inADay) === "draft";
// DT370 (0.4.3): the name of a plate left open, as Today's strip gives it and the Chef's tile A meal shows it: its name, else
// its foods ("Skyr & Oats"); def when it has neither
export function draftName(s: { title?: string; items: { food: { name: string } }[] }, def: string): string {
  const t = (s.title || "").trim();
  if (t && t !== "DaaM") return t;
  const n = s.items.map((i) => i.food.name.split(",")[0].trim());
  return n.length > 1 ? `${n.slice(0, -1).join(", ")} & ${n[n.length - 1]}` : n[0] ?? def;
}
// DT370 AC11: the line The Plate is here now shows once, the first time the Chef's sheet opens, only to an account that was
// used before 0.4.3 (it has meals or plates on record). A new account opens the sheet first with nothing kept and never sees it.
export const chefOnceKey = (uid: string) => `chefmealan-chef-here:${uid || "local"}`;
export function chefOnce(seen: boolean, s: { meals: unknown[]; feedback: unknown[] }): boolean {
  return !seen && (s.meals.length > 0 || s.feedback.length > 0);
}
