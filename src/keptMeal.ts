// DT383 (0.4.17, board DT383, row 17, AC8; Coach Milan, Go 19 December 2026, 19:09): a meal logged by its slot and cleared
// again, or moved to another slot, keeps what the person added to it on its page: a note, a taste, photos, how it carried them
// and the like. Until 0.4.16 a second tap on the slot deleted them for good. Now the meal waits in the bin (bin.ts) as after
// Delete, and it comes back whole when the plate is eaten in a slot again. Pure rules, so the tests and the app read the same.
import { stillSame } from "./dishes";
import type { BinEntry } from "./bin";
import { uid, type Feedback, type Ingredient } from "./pilot";

// what the app writes itself when a slot is tapped (liveLog in App.tsx). Every other field came later, so it counts as added:
// a field a later release brings is kept too, with no list to remember.
const OWN = new Set(["id", "meal", "status", "createdAt", "slot", "course", "dayType", "moment",
  // B187: the clock's own marks are not something I added
  "asPlanned", "waits", "outOf", "own"]);
const holds = (v: unknown): boolean => (typeof v === "string" ? v.trim() !== "" : Array.isArray(v) ? v.some(holds) : v !== null && v !== undefined && v !== false);
export const hasAdded = (f: Feedback | undefined | null): f is Feedback => !!f && Object.entries(f).some(([k, v]) => !OWN.has(k) && holds(v));

// the meal this plate took out of a slot and that waits in the bin: the newest one that shares a row with the plate, the same
// rule by which a plate follows its meal (dishes.ts)
export function waitingOf(bin: BinEntry[], items: Ingredient[], alive: Feedback[]): Feedback | null {
  return bin.filter((e) => e.k.startsWith("cards/") && e.data?.status === "eaten" && Array.isArray(e.data?.meal?.items) && hasAdded(e.data) && !alive.some((f) => f.id === e.data.id) && stillSame(items, e.data))
    .sort((a, b) => (a.at < b.at ? 1 : -1))[0]?.data ?? null;
}

// the meal as the slot's tap logs it, with everything that was added kept. `fresh` is what liveLog writes; what it leaves out of
// its own fields (no slot for a snack, no day type for another day) is not carried over from before.
export function withAdded(kept: Feedback | null | undefined, fresh: Feedback): Feedback {
  if (!kept) return fresh;
  const added = Object.fromEntries(Object.entries(kept).filter(([k]) => !OWN.has(k)));
  return { ...fresh, ...added, id: kept.id } as Feedback;
}

// Delete on the meal's page is a wish of its own: that meal goes to the bin as ever, and only Restore brings it back. Its rows
// get names of their own there, so the plate that is still on the Plate does not take it for the meal its slot gave up.
export const apart = (f: Feedback): Feedback => ({ ...f, meal: { ...f.meal, items: f.meal.items.map((i) => ({ ...i, id: uid() })) } });
