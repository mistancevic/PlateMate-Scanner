// Pilot log: the Discovery instrument. Kept on the phone; since 0.2.5+r17 some events also go to the server, stripped of
// any free text, food names and health situations (metrics.ts, privacy notice section 7).
import { enqueue } from "./metrics";
export type LogEvent =
  | "adult_confirmed" // the welcome tap: 18 or older (Release A)
  | "account_delete" // Delete my account: done, data gone, stopped, or no answer
  | "plate_portions" // DT356 (0.4.38): how many portions the plate or the recipe is for: data.n
  | "carry"          // How did it carry you?, 30 minutes after a meal: data.how = light | fine | heavy
  | "meal_photo"     // DT127 (0.2.108): a photo of the meal read onto the Plate: data.foods, data.unsure
  | "meal_photo_lost" // DT242 (0.3.96): the answer to a plate photo was lost twice; the card with Try again showed
  | "calendar_on"    // DT178 (0.3.21): Google Calendar connected: data.events
  | "calendar_off"   // DT178 (0.3.21): Google Calendar off: data.removed
  | "calendar_busy"  // DT179 (0.3.23): Read when I'm busy on or off: data.on
  | "travel_on"      // DT176 (0.3.19): Travel mode on: data.place, data.kitchen
  | "travel_off"     // DT176 (0.3.19): Travel mode off
  | "plate_said"     // DT175 (0.3.17): the foods you said you have, landed on the Plate: data.foods
  | "plate_chef"     // DT308.3 (0.3.154): Chef Mealan asked through his icon on the empty Plate: data.foods, data.ideas, data.mine
  | "meal_photo_saved" // DT305 (0.3.151): Save in My recipes on the read of a photo
  | "meal_photo_idea" // DT130 (0.2.110): a plate from a photo kept as an idea in Mine: data.plan (put in a slot too)
  | "made"           // How did making it go?: data.went = as | not, data.ate = all | portion | later | not, data.photos
  | "food_in"        // a food entered the meal; data.way = manual | saved | label | barcode | group
  | "barcode_miss"   // lookup failed, client falls back
  | "lock"           // data.locked
  | "mix"            // Chef asked for a mix
  | "mix_applied"
  | "method_chosen"  // data.method = mixed | topped | base-first
  | "out"            // chat with Mealan; data.picks, data.pd
  | "out_failed"     // DT152: Chef Mealan did not answer in the chat; data.why = the first words of the reason
  | "pd_unit"        // data.unit = pd | pct
  | "plate_question" // a question at the plate; data.q, data.plate, data.n or data.applied
  | "plate_direction" // DT286: a direction chip on the Plate (or the goal on open); data.dir, data.plate
  | "plate_more" // DT286: More like this; data.dir
  | "plate_add" // DT286: a suggestion put on the plate; data.dir, data.action, data.food, data.grams
  | "not_counted" // DT278: Don't count it; data.from (second_photo or plate)
  | "fill_choice" // DT287: a choice picked in Fill the open slots; data.slot, data.title, data.k, data.mode
  | "fill_chip" // DT287: a chip in Fill the open slots; data.slot, data.mode, data.n
  | "mix_tip"        // a mix tip shown on a food card; data.food, data.moment, data.case, data.offered
  | "mix_taken"      // a mix chip tapped; data.food, data.moment, data.partners, data.kind, data.pd, data.kcal
  | "mix_ask"        // "Not quite? Tell Mealan" from a mix tip
  | "safety_flag"    // a situation flagged: data.situation, data.source (door, code, model)
  | "data_export"    // the person exported their data
  | "meal_saved"
  | "feedback"       // data.status
  // the counter (0.2.5+r17, board M): these also go to the server, stripped (metrics.ts)
  | "app_open"       // Today opened, once a day
  | "day_closed"     // a day before today: data.date, planned, byPlan, extras, swapped, lived, proteinPct, energyPct
  | "fit_used"       // Fit to my target tapped on the Plate
  | "label_read"     // an AI label read saved: data.kept = saved without a change
  // covers and Members (0.2.15, Milan 16 October 2026, 19:23): the numbers that decide drawn or realistic, later
  | "same_photo"     // DT285: the same photo already a meal of that day: data.how = update | both
  | "past_meal"      // DT284: a past meal changed or deleted: data.did = change | delete
  | "took_out"       // B187 (0.4.19): a meal taken out with the cross: data.how = as_planned | eaten | ahead
  | "cover"          // data.how = drawn (Chef Mealan drew a cover) | real (a real photo replaced a drawn cover)
  | "members"        // data.how = open | make | keep | share
  // a recipe from a screenshot or a link (0.2.16, board IM)
  | "recipe_in"      // data.how = shot | link, data.result = read | plate | login | fetch | no-recipe | not-recipe
  | "recipe_translate" // DT250 (0.3.99): data.auto, data.from, data.to, or data.failed
  | "recipe_fit"     // data.way = change | side, data.result = shown | failed | yes | ok | no
  | "parts"          // data.how = leave | change | set (0.2.19, boards IM15 to IM18)
  | "home_version"   // DT402 (0.4.33): Chef Mealan's home version in Recipe builder: data.how = offer | none | no answer | use | leave | open | undo | have it
  | "can_oil"        // the oil of a can on the Plate (DT82): data.how = none | spoon | all
  | "swap";          // a food swapped in Edit recipe (DT83): data.way = energy | weight, data.kind = same | other, data.how = swap | after-remove
const KEY = "chefmealan-log";
export function log(event: LogEvent, data: Record<string, unknown> = {}) {
  try {
    const d = new Date();
    const entry = { t: d.toISOString(), hour: d.getHours(), event, ...data };
    const raw = localStorage.getItem(KEY);
    const arr = raw ? (JSON.parse(raw) as unknown[]) : [];
    arr.push(entry);
    localStorage.setItem(KEY, JSON.stringify(arr.slice(-2000)));
  } catch {}
  enqueue(event, data);
}
export function readLog(): unknown[] {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
export function clearLog() { try { localStorage.removeItem(KEY); } catch {} }
export function exportLog() {
  const blob = new Blob([JSON.stringify(readLog(), null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `chef-mealan-pilot-log-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
}
// Coach switch: hides coach-only tools from clients. Local only.
const COACH = "chefmealan-coach";
export const isCoach = () => { try { return localStorage.getItem(COACH) === "1"; } catch { return false; } };
export const setCoach = (v: boolean) => { try { localStorage.setItem(COACH, v ? "1" : "0"); } catch {} };

const CLIENT = "chefmealan-client-name";
export const getClientName = () => { try { return localStorage.getItem(CLIENT) || ""; } catch { return ""; } };
export const setClientName = (v: string) => { try { localStorage.setItem(CLIENT, v.trim()); } catch {} };
