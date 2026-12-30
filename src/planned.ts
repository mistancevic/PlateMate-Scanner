// What is in the slots (0.2.2, canvas S "Plan purpose one" and H7): a meal per slot per date, with its numbers, so the day
// adds up before anything is cooked. A meal comes from My recipes, Coach's recipes, Chef Mealan's starters, or the Plate.
import { dec, w, wn, wIn, wordV, mealV } from "./words";
import { aggregate, density, servingsOf, sizedFor, type Ingredient, type Meal } from "./pilot";
import type { Slot } from "./slots";
import { REFERENCE, referenceFood } from "./reference";
import { kindOf, countOf, howMany, gramsOfOne } from "./counted";
import { proteinOf, weekPenalty, type ProteinKind, type Week } from "./variety";
import { kindOfSlot, suitPenalty, type Suits } from "./mealFit";

export type Source = "mine" | "coach" | "starter" | "plate";
export type PlannedMeal = { title: string; kcal: number; protein: number; source: Source; mealId?: string; items?: Ingredient[]; portion?: number; servings?: number;
  // 0.2.6 (canvas board CW, CW7): skipped on purpose; the meal counts as closed for a day lived by the plan
  skipped?: boolean;
  // SL6 (0.2.64): how a meal changed for this day only came to be (from a shopping list, picked from Chef Mealan's ideas); shown when it is opened
  note?: string;
  // DT74 (0.2.74): how much of the meal, when the day's portions were fitted (1.3 is a third more); kcal and protein are counted at it
  // DT79 (0.2.79): for a batch recipe (servings > 1) it is whole pieces of what the recipe makes, 3 sarmas
  amount?: number;
  // DT79: what a batch recipe says it makes, plural (sarmas, bars), and the count picked for the slot or set by hand. Without
  // a unit the recipe was divided by the Plate into portions, and is shopped as its share
  unit?: string; usual?: number;
  // 0.2.121 (Tester 2, Milan 28 October 15:32): the recipe's foods and grams when it was planned; a recipe changed since then
  // updates the slot, on today and later, when the slot still holds the recipe as planned
  sig?: string;
  // 0.3.157 (DT308.11, board Stories242, frames d to g): Add as another dish. The meal stays one meal: its foods are all
  // the dishes' foods, at the grams eaten, and its kcal and protein are the dishes added up, so everything that reads the
  // plan (Today, the shopping list, Fill, the calendar, the coach's view) reads it as before. dishes names them, in the
  // order of the foods: n foods each, for Plan to show one row per dish and to take one out again.
  dishes?: PlannedDish[];
  // B187 (0.4.19, src/clock.ts): the record the clock gave this meal when its time passed, so it is settled once; "other": another
  // meal was eaten there. cooked: the record of its cook, waiting for that time. late: put in a day before the clock counted
  settled?: string; cooked?: string; late?: true;
  // DT386 (0.4.21, src/slotPlate.ts): a recipe changed on the Plate for this meal only: its foods are what I eat of it, and an edit
  // of the recipe leaves it alone. The number is how many of the recipe's portions it stands for
  own?: number;
  // DT356 (0.4.38, src/forMany.ts): one portion of a plate for this many; its foods are the one portion
  for?: number };
export type PlannedDish = { title: string; kcal: number; protein: number; source: Source; mealId?: string; n: number; cooked?: string; own?: number; for?: number };
export type Planned = Record<string, Record<string, PlannedMeal>>; // by date (ymd), then by slot id

const KEY = "chefmealan-planned";
export const getPlanned = (): Planned => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch { return {}; } };
export const storePlanned = (p: Planned) => { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {} };
// R21 (0.2.49, board RS20): a recipe planned before 0.2.49 kept the numbers of the portion saved in grams (649 kcal for a
// fritter the recipe counts at 650); read again, it counts one of what the recipe makes, as every screen now does
export const itemsSig = (items: Ingredient[] | undefined) => (items ?? []).map((i) => `${i.food.id}:${Math.round(i.grams)}`).join("|");
const localDay = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const isShareOf = (items: Ingredient[] | undefined, whole: Ingredient[]): boolean => {
  if (!items?.length || items.length !== whole.length) return false;
  const g = (xs: Ingredient[]) => xs.reduce((n, i) => n + i.grams, 0), k = g(whole) > 0 ? g(items) / g(whole) : 1;
  return k > 0 && k < 0.97 && items.every((x, i) => x.food.id === whole[i].food.id && Math.abs(x.grams - whole[i].grams * k) <= Math.max(1, whole[i].grams * k * 0.03));
};
export function refreshPlanned(p: Planned, meals: Meal[], today = localDay()): Planned {
  const byId = new Map(meals.map((m) => [m.id, m]));
  let changed = false;
  const next: Planned = {};
  for (const [date, day] of Object.entries(p)) {
    next[date] = {};
    for (const [slot, m0] of Object.entries(day)) {
      let m = m0;
      // B187: a meal the clock has counted has its record; the plan keeps it as it was
      if (m.settled || m.own) { next[date][slot] = m; continue; }
      // 0.2.121: a recipe edited after it was planned (egg whites out, cheese in): today's and later slots that still hold it as
      // planned take the recipe as it is now, at the same amount. A slot changed for one day, a past day or a skipped one stay.
      const rec = m.mealId ? byId.get(m.mealId) : undefined;
      // DT386 (0.4.21): my portion of a recipe that makes several, planned from its page (DT385): its foods are my share, with no
      // count and no sig. It is what I planned, so it stays. 0.4.20 read it as an old meal and gave it the recipe's count and
      // another energy; that is put back from its foods
      if (rec && !m.sig && servingsOf(rec) > 1 && isShareOf(m.items, rec.items)) {
        if (!m.servings) { next[date][slot] = m; continue; }
        const { servings: _s, unit: _u, amount: _a, usual: _w, ...own } = m, t = aggregate(own.items!); void _s; void _u; void _a; void _w;
        next[date][slot] = { ...own, kcal: Math.round(t.calories ?? 0), protein: Math.round(t.protein ?? 0) }; changed = true; continue;
      }
      if (rec && m.items?.length && date >= today && !m.skipped && !m.note) {
        const sigNow = itemsSig(fromMeal(rec, m.source).items);
        const asPlanned = m.sig ?? (m.items.some((i) => i.dish) || m.source === "plate" ? null : itemsSig(m.items));
        if (asPlanned && itemsSig(m.items) === asPlanned && sigNow !== asPlanned) {
          const f = fromMeal(rec, m.source);
          if (isBatch(f)) { const c = Math.max(1, Math.round(m.amount ?? m.usual ?? 1)); m = { ...withPieces({ ...f, title: m.title }, c, false), usual: m.usual ?? c, sig: sigNow }; }
          else { const a = m.amount ?? 1; m = { ...m, ...f, title: m.title, kcal: Math.round(f.kcal * a), protein: Math.round(f.protein * a), amount: m.amount, usual: m.usual, sig: sigNow }; }
          changed = true;
        }
      }
      const r = m.mealId && !m.servings ? byId.get(m.mealId) : undefined;
      if (r && servingsOf(r) > 1) { const f = fromMeal(r, m.source); const a = m.amount ?? 1; next[date][slot] = { ...m, kcal: Math.round(f.kcal * a), protein: Math.round(f.protein * a), servings: f.servings, ...(f.unit ? { unit: f.unit } : {}) }; changed = true; }
      // DT80: a recipe now says what it makes (or makes something else): a planned meal of it takes the new pieces, as many as
      // keep its kcal, so the day stays as planned
      else if (m.mealId && m.servings && byId.get(m.mealId) && ((fromMeal(byId.get(m.mealId)!, m.source).servings ?? 1) !== m.servings || (fromMeal(byId.get(m.mealId)!, m.source).unit ?? "") !== (m.unit ?? ""))) {
        const f = fromMeal(byId.get(m.mealId)!, m.source);
        if (!isBatch(f)) next[date][slot] = { ...m, ...f, amount: undefined, usual: undefined, unit: undefined, servings: undefined, note: m.note };
        else { const c = Math.max(1, Math.min(f.servings!, Math.round(m.kcal / Math.max(1, f.kcal)))); next[date][slot] = { ...withPieces({ ...f, title: m.title, note: m.note }, c, false), usual: c }; }
        changed = true;
      }
      else if (!m.mealId && !m.dishes && m.items?.length && twice(m.items)) { next[date][slot] = withoutTwice(m); changed = true; }
      // DT76: a starter planned before 0.2.76 had no foods; it takes them, its numbers from the foods, at its amount
      else if (m.source === "starter" && !m.items?.length && STARTERS.some((x) => x.title === m.title)) {
        const st = STARTERS.find((x) => x.title === m.title)!, a = m.amount ?? 1;
        next[date][slot] = { ...m, items: st.items, portion: st.portion, kcal: Math.round(st.kcal * a), protein: Math.round(st.protein * a) }; changed = true;
      }
      else next[date][slot] = m;
    }
  }
  return changed ? next : p;
}
// 0.2.65 (Milan 20:46): before 0.2.64, a second Use this on a meal already changed added Chef Mealan's food again (spelt
// flakes twice). A meal changed for one day that holds the same estimated food twice, same grams and part, keeps it once.
const sameItem = (a: Ingredient, b: Ingredient) => a.food.source === "estimate" && b.food.source === "estimate" && a.food.name.toLowerCase() === b.food.name.toLowerCase() && Math.round(a.grams) === Math.round(b.grams) && (a.part ?? "") === (b.part ?? "");
const twice = (items: Ingredient[]) => items.some((x, i) => items.slice(0, i).some((y) => sameItem(x, y)));
function withoutTwice(m: PlannedMeal): PlannedMeal {
  const items = m.items!.filter((x, i) => !m.items!.slice(0, i).some((y) => sameItem(x, y)));
  const t = aggregate(items);
  return { ...m, items, kcal: Math.round(t.calories ?? 0), protein: Math.round(t.protein ?? 0), portion: Math.round(items.reduce((n, i) => n + i.grams, 0)) };
}
// DT308.11: one more dish in a meal of the plan. Each dish comes in at the portion the plan counts (plannedPortion), so the
// meal's foods are what is eaten; a meal without foods (a title with numbers) joins with its numbers alone.
const oneDish = (m: PlannedMeal): { d: PlannedDish; items: Ingredient[] } => {
  const { dishes: _d, ...plain } = m; void _d;
  const k = m.for ? 1000 : 10, items = plannedPortion(plain, "dish", "")?.items.map((i) => ({ ...i, grams: Math.round(i.grams * k) / k })) ?? [];
  return { d: { title: m.title, kcal: m.kcal, protein: m.protein, source: m.source, ...(m.mealId ? { mealId: m.mealId } : {}), ...(m.cooked ? { cooked: m.cooked } : {}), ...(m.own ? { own: m.own } : {}), ...(m.for ? { for: m.for } : {}), n: items.length }, items };
};
export const dishTitle = (ds: { title: string }[]) => ds.map((d) => d.title).join(" + ");
export function dishItems(m: PlannedMeal, k: number): Ingredient[] {
  const ds = m.dishes ?? []; const from = ds.slice(0, k).reduce((n, d) => n + d.n, 0);
  return (m.items ?? []).slice(from, from + (ds[k]?.n ?? 0));
}
const ofDishes = (ds: PlannedDish[], items: Ingredient[], skipped?: boolean): PlannedMeal => ({
  title: dishTitle(ds), kcal: ds.reduce((n, d) => n + d.kcal, 0), protein: ds.reduce((n, d) => n + d.protein, 0),
  source: ds.every((d) => d.source === ds[0].source) ? ds[0].source : "plate", items, portion: Math.round(items.reduce((n, i) => n + i.grams, 0)), dishes: ds, ...(skipped ? { skipped } : {}) });
export function withDish(was: PlannedMeal, add: PlannedMeal): PlannedMeal {
  const prev = was.dishes?.length ? was.dishes.map((d, k) => ({ d, items: dishItems(was, k) })) : [oneDish(was)];
  const all = [...prev, oneDish(add)];
  return ofDishes(all.map((x) => x.d), all.flatMap((x) => x.items));
}
// B190 (0.4.37, board Stories357): does a slot hold a meal of mine that is still ahead? Then no button of the app writes over it.
// A slot I skipped is free to take; a meal already eaten has its record in my meals, so the plan's entry is not all there is of it
export const holdsMeal = (m: PlannedMeal | null | undefined): m is PlannedMeal => !!m && !m.skipped && (!m.settled || m.settled === "other");
// one more meal for a slot: next to the one that stands there, as one more dish, or on its own when the slot is free
export const joinSlot = (held: PlannedMeal | null | undefined, m: PlannedMeal): PlannedMeal => (holdsMeal(held) ? withDish(held, m) : m);
// a dish taken out again; with one dish left the meal is that dish, as a meal planned on its own
export function withoutDish(m: PlannedMeal, k: number): PlannedMeal | null {
  const ds = m.dishes ?? []; if (!ds[k]) return m;
  const left = ds.map((d, j) => ({ d, items: dishItems(m, j) })).filter((_, j) => j !== k);
  if (!left.length) return null;
  if (left.length === 1) { const { d, items } = left[0]; return { title: d.title, kcal: d.kcal, protein: d.protein, source: d.source, ...(d.mealId ? { mealId: d.mealId } : {}), ...(d.cooked ? { cooked: d.cooked } : {}), ...(d.own ? { own: d.own } : {}), ...(d.for ? { for: d.for } : {}), ...(items.length ? { items, portion: Math.round(items.reduce((n, i) => n + i.grams, 0)) } : {}) }; }
  return ofDishes(left.map((x) => x.d), left.flatMap((x) => x.items));
}
// put a meal in a slot, or empty it with null; a date with nothing left disappears
export function withPlanned(p: Planned, date: string, slotId: string, meal: PlannedMeal | null): Planned {
  const day = { ...(p[date] ?? {}) };
  if (meal) day[slotId] = meal; else delete day[slotId];
  const next = { ...p };
  if (Object.keys(day).length) next[date] = day; else delete next[date];
  return next;
}

// DT386 (0.4.21): foods that already are my portion, next to the recipe's count (a dish of a bigger recipe put in the plan from the
// Plate): the numbers the plan shows say so. Until 0.4.20 the clock counted a share of them, a quarter of my dinner
export function holdsPortion(m: PlannedMeal): boolean {
  if (!m.servings || m.servings < 2 || !m.items?.length) return false;
  const k0 = aggregate(m.items).calories ?? 0, near = (x: number) => Math.abs(x - m.kcal) <= Math.max(2, m.kcal * 0.03);
  return !near((k0 / m.servings) * (m.amount ?? 1)) && near(k0);
}
// R16 (0.2.44, board RS15): I ate it on Today logs the planned meal as it is in the plan: one portion of the recipe, its
// foods scaled as the plan counts them (fromMeal). A meal without foods has nothing to log; the Plate makes it. DT76: starters have foods.
export function plannedPortion(m: PlannedMeal, id: string, savedAt: string): Meal | null {
  if (!m.items?.length) return null;
  const weight = m.items.reduce((n, i) => n + (i.grams > 0 ? i.grams : 0), 0);
  const batch = !!m.servings && m.servings > 1, mine = holdsPortion(m);
  const ratio = mine ? 1 : (batch ? 1 / m.servings! : m.portion && weight > 0 ? Math.min(1, m.portion / weight) : 1) * (m.amount ?? 1);
  // DT76: a meal cooked as one portion and fitted to another amount keeps eggs and bananas whole (3¾ eggs is 4); a share
  // of a batch recipe stays a share. The plan counts the meal at these grams (fitPortions, usualPortions).
  const whole = !!m.amount && m.amount !== 1 && !(m.servings && m.servings > 1);
  const items = m.items.map((i) => {
    const grams = i.grams * ratio, c = whole ? countOf({ ...i, grams: i.grams }) : null;
    return c ? { ...i, grams: Math.max(1, Math.round(howMany(c, grams))) * gramsOfOne(c) } : { ...i, grams };
  });
  // the portion is the foods' own weight, never rounded past it: a stored meal heavier than its foods is not read back
  return { id, title: m.title, items, portion: items.reduce((n, i) => n + i.grams, 0), savedAt, ...(m.for ? { for: m.for } : {}) };
}

// a recipe as a planned meal: its numbers at the portion saved
// R21 (0.2.49): a recipe that makes several counts one of them, the recipe divided by what it makes, as the Plate does
export function fromMeal(m: Meal, source: Source): PlannedMeal {
  // DT81: a recipe with a batch counted after cooking: its pieces are what that batch made (11 sarmas of what was cooked for 10)
  const b = m.batch && m.makes && m.makes.n > 1 && m.batch.made > 1 ? m.batch : null;
  const items = b ? sizedFor(m, b.cooked) : m.items;
  const t = aggregate(items);
  const n = b ? b.made : servingsOf(m);
  const ratio = n > 1 ? 1 / n : m.portion && t.weight > 0 ? Math.min(1, m.portion / t.weight) : 1;
  return { title: m.title, kcal: Math.round((t.calories ?? 0) * ratio), protein: Math.round((t.protein ?? 0) * ratio), source, mealId: m.id, items, portion: m.portion, sig: itemsSig(items), ...(n > 1 ? { servings: n, ...(m.makes?.unit && m.makes.n > 1 ? { unit: m.makes.unit } : {}) } : {}) };
}

// DT79 (Milan 23 October 11:12 and 11:15): a batch recipe is planned in whole pieces of what it makes, 3 sarmas. Chef Mealan
// picks the count closest to what the slot has left, so a training day or a bigger person gets more; − and + change it by
// one, and that count is the one Back to the usual portions returns to.
export const isBatch = (m: PlannedMeal) => (m.servings ?? 1) > 1;
export const oneWord = (unit: string) => unit.replace(/ies$/, "y").replace(/(?<!s)s$/, "");
const perPiece = (m: PlannedMeal) => { const a = m.amount ?? 1; return { kcal: m.kcal / a, protein: m.protein / a }; };
export function piecesFor(m: PlannedMeal, need: { kcal: number } | null): number {
  if (!isBatch(m)) return 1;
  const one = perPiece(m).kcal;
  const c = need && need.kcal > 0 && one > 0 ? Math.round(need.kcal / one) : 1;
  return Math.max(1, Math.min(m.servings!, c));
}
export function withPieces(m: PlannedMeal, count: number, byHand = true): PlannedMeal {
  if (!isBatch(m)) return m;
  const one = perPiece(m), c = Math.max(1, Math.round(count));
  return { ...m, amount: c, kcal: Math.round(one.kcal * c), protein: Math.round(one.protein * c), ...(byHand || m.usual === undefined ? { usual: c } : {}) };
}
// DT79: what the plan takes of a batch recipe from a day on: 8 sarmas: 3 on Monday lunch, 4 on Wednesday lunch, 1 left
export function batchUse(planned: Planned, mealId: string, from: string): { date: string; slot: string; n: number }[] {
  const out: { date: string; slot: string; n: number }[] = [];
  for (const d of Object.keys(planned).sort()) if (d >= from) for (const [slot, m] of Object.entries(planned[d])) if (m.mealId === mealId && !m.skipped) out.push({ date: d, slot, n: m.own ?? m.amount ?? 1 });
  return out;
}
export const usualCount = (m: PlannedMeal) => (isBatch(m) ? m.usual ?? m.amount ?? 1 : 1);

// Chef Mealan's starters: a few meals so a plan can start before any recipe exists. Removable later; seeded per market later.
// DT76 (0.2.76, board DT76, Anna's second run): each starter is its foods in grams, from the reference table, so a portion
// says what to weigh (1½ portions: the grams times 1½), I ate it logs the foods, and the shopping list has them. Eggs and
// bananas are counted, size M. The numbers come from the foods, close to what the starters said before. The amounts are
// not locked: on the Plate, Chef Mealan may move them to fit the slot.
const STARTER_FOODS: [string, [string, number][]][] = [
  ["Skyr bowl with berries", [["skyr", 350], ["blueberries", 100], ["oats", 30], ["honey", 10]]],
  ["Oats, skyr and banana", [["oats", 60], ["skyr", 200], ["banana", 118], ["milk-15", 100]]],
  ["Omelette with bread", [["egg", 156], ["egg-white", 100], ["bread-wholegrain", 60], ["tomato", 100], ["olive-oil", 3]]],
  ["Chicken, rice and greens", [["chicken-breast", 150], ["rice-white-cooked", 200], ["broccoli", 150], ["olive-oil", 10]]],
  ["Tuna salad wrap", [["tortilla", 70], ["tuna-canned", 100], ["yogurt-greek", 50], ["lettuce", 40], ["tomato", 80], ["cucumber", 60], ["olive-oil", 8]]],
  ["Protein pancakes", [["oats", 60], ["egg", 104], ["quark-lowfat", 150], ["blueberries", 80], ["milk-15", 50]]],
  ["Sarma", [["cabbage", 150], ["beef-mince", 90], ["rice-white-raw", 25], ["onion", 30], ["tomato-passata", 80], ["olive-oil", 5]]],
  ["Cottage cheese and fruit", [["cottage", 250], ["strawberries", 100]]],
];
function starterOf(title: string, foods: [string, number][], k: number): PlannedMeal {
  const items: Ingredient[] = foods.map(([id, grams], j) => {
    const r = REFERENCE.find((x) => x.id === id);
    if (!r) throw new Error(`starter food ${id} is not in the reference table`);
    const food = referenceFood(r, null, () => `starter-${k}-${j}`);
    const kind = kindOf(food.name);
    return { id: `starter-${k}-${j}`, food, grams, locked: false, ...(kind ? { count: { kind, size: "M" as const } } : {}) };
  });
  const t = aggregate(items);
  return { title, kcal: Math.round(t.calories ?? 0), protein: Math.round(t.protein ?? 0), source: "starter", items, portion: Math.round(items.reduce((n, i) => n + i.grams, 0)) };
}
export const STARTERS: PlannedMeal[] = STARTER_FOODS.map(([t, f], k) => starterOf(t, f, k));

// what a slot needs: the day's numbers shared out by slot, a snack half of a meal
export const weightOf = (s: Slot) => (/snack/i.test(s.name) ? 0.5 : 1);
export function needOf(slots: Slot[], slot: Slot, day: { kcal: number; protein: number } | null): { kcal: number; protein: number } | null {
  if (!day) return null;
  const total = slots.reduce((n, s) => n + weightOf(s), 0) || 1;
  const share = weightOf(slot) / total;
  return { kcal: Math.round(day.kcal * share), protein: Math.round(day.protein * share) };
}

// DT74 (0.2.74, board DT74, Anna's first run): what a slot has left. The day's numbers less what the other slots already
// hold, shared among the slots still open and this one, a snack half of a meal. With nothing planned it is needOf.
export function leftOf(slots: Slot[], slot: Slot, day: { kcal: number; protein: number } | null, held: Record<string, PlannedMeal> | undefined): { kcal: number; protein: number } | null {
  if (!day) return null;
  const others = slots.filter((s) => s.id !== slot.id && held?.[s.id]);
  const used = others.reduce((n, s) => { const m = held![s.id]; return m.skipped ? n : { kcal: n.kcal + m.kcal, protein: n.protein + m.protein }; }, { kcal: 0, protein: 0 });
  const sharing = slots.filter((s) => s.id === slot.id || !held?.[s.id]);
  const total = sharing.reduce((n, s) => n + weightOf(s), 0) || 1;
  const share = weightOf(slot) / total;
  return { kcal: Math.max(0, Math.round((day.kcal - used.kcal) * share)), protein: Math.max(0, Math.round((day.protein - used.protein) * share)) };
}

// the mark next to a meal. DT74: "fits" only when it does. Its PD at the target (a tenth or two under is the same number on
// screen) fits; within a point under is "close", landing around the target as Milan wants; further under says how far.
// DT75 (board DT75, Anna's second run): no size mark; the size of the day is the range's to say (dayOff, fitPortions).
export type Fit = { pd: number | null; state: "fits" | "close" | "under" | "none"; gap: number | null; text: string };
// DT386 (0.4.21, AC13; found by Coach Milan 22 December 2026, 13:10): one meal has one PD. It comes from the exact numbers of its
// foods, as on the Plate (70.15 g by 553.5 kcal is 12.7), not again from the rounded ones shown (70 by 554 is 12.6). A meal whose
// stored numbers are not its foods' (an old one, or no foods) keeps the stored ones
export function exactOf(m: Pick<PlannedMeal, "kcal" | "protein"> & Partial<PlannedMeal>): { kcal: number; protein: number } {
  const its = m.items?.length ? (m.dishes?.length ? m.items : plannedPortion(m as PlannedMeal, "x", "")?.items) : undefined;
  if (its) { const a = aggregate(its), k = a.calories ?? 0, p = a.protein ?? 0; if (Math.abs(k - m.kcal) <= 1 && Math.abs(p - m.protein) <= 1) return { kcal: k, protein: p }; }
  return { kcal: m.kcal, protein: m.protein };
}
export function fitOf(meal: { kcal: number; protein: number } & Partial<PlannedMeal>, target: number | null, unit: "pd" | "pct" = "pd"): Fit {
  const e = exactOf(meal), pd = density(e.protein, e.kcal);
  if (pd === null || target === null) return { pd, state: "none", gap: null, text: "" };
  const gap = target - pd;
  if (gap <= 0.2) return { pd, state: "fits", gap: 0, text: "fits" };
  if (gap <= 1) return { pd, state: "close", gap, text: "close" };
  const g = unit === "pct" ? `${Math.round(gap * 4)} %` : dec(gap, 1);
  return { pd, state: "under", gap, text: `${g} under` };
}

// DT75 (Milan 22 October 23:54 to 23:58): a day's kcal is a range, not a number. Labels may be off by a fifth, absorption
// varies, and the best formula for the burn misses by around a tenth; the two together by about 14 %. So the day aims at
// its target give or take a tenth, rounded to 50 kcal (2,100: 1,900 to 2,300). Precision comes from the week: weigh-ins.
export const BAND = 0.1;
export const bandOf = (kcal: number) => ({ lo: Math.round((kcal * (1 - BAND)) / 50) * 50, hi: Math.round((kcal * (1 + BAND)) / 50) * 50 });
// the planned day against its range: off when every slot is set and the kcal fall outside it; by how far from its edge
export function dayOff(sum: { kcal: number; n: number }, day: { kcal: number } | null, open: number): { by: number; short: boolean; lo: number; hi: number } | null {
  if (!day || open > 0 || !sum.n || sum.kcal <= 0) return null;
  const { lo, hi } = bandOf(day.kcal);
  return sum.kcal < lo ? { by: lo - sum.kcal, short: true, lo, hi } : sum.kcal > hi ? { by: sum.kcal - hi, short: false, lo, hi } : null;
}
// protein against the person's range (from g per kg), once every slot is set
export function proteinOff(sum: { protein: number; n: number }, range: { min: number; max: number } | null, open: number): { by: number; above: boolean } | null {
  if (!range || open > 0 || !sum.n) return null;
  return sum.protein > range.max ? { by: sum.protein - range.max, above: true } : sum.protein < range.min ? { by: range.min - sum.protein, above: false } : null;
}
// Fit the portions: amounts people cook, in quarters from a half to two. It aims at the target, and the range takes up what
// quarters can't hit: inside the range first, then within a twentieth of the target (an edge of the range eaten every day
// is a tenth off every day), then the smallest largest change, so it spreads over the meals, then the least change in all,
// DT79: a day is fitted when any meal is off its usual amount (a batch: its usual count)
export const isFitted = (held: Record<string, PlannedMeal>) => Object.values(held).some((m) => (isBatch(m) ? (m.amount ?? 1) !== usualCount(m) : !!m.amount && m.amount !== 1));
// then nearest the target. If no amounts reach the range, the nearest they get.
export const QUARTERS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];
export function fitPortions(held: Record<string, PlannedMeal>, day: { kcal: number }): Record<string, PlannedMeal> {
  const ids = Object.keys(held).filter((id) => !held[id].skipped);
  if (!ids.length) return held;
  // each meal's choices: quarters of its usual portion, or (DT79) whole pieces of a batch around the usual count
  type Opt = { amount: number; kcal: number; change: number };
  const opts: Opt[][] = ids.map((id) => {
    const m = held[id];
    if (isBatch(m)) {
      const one = perPiece(m).kcal, u = usualCount(m), out: Opt[] = [];
      for (let c = Math.max(1, u - 3); c <= Math.min(m.servings!, u + 3); c++) out.push({ amount: c, kcal: one * c, change: Math.abs(c / u - 1) });
      return out;
    }
    const b = usualOf(m);
    return QUARTERS.map((q) => ({ amount: q, kcal: b.kcal * q, change: Math.abs(q - 1) }));
  });
  const { lo, hi } = bandOf(day.kcal);
  let best: { pick: number[]; key: number[] } | null = null;
  const less = (a: number[], b: number[]) => { for (let j = 0; j < a.length; j++) if (Math.abs(a[j] - b[j]) > 1e-9) return a[j] < b[j]; return false; };
  const pick = ids.map(() => 0);
  const walk = (i: number) => {
    if (i === ids.length) {
      const chosen = pick.map((k, j) => opts[j][k]);
      const kcal = chosen.reduce((n, o) => n + o.kcal, 0);
      const out = kcal < lo ? lo - kcal : kcal > hi ? kcal - hi : 0;
      const key = [out, Math.abs(kcal - day.kcal) <= day.kcal * 0.05 ? 0 : 1, Math.max(...chosen.map((o) => o.change)), chosen.reduce((n, o) => n + o.change, 0), Math.abs(kcal - day.kcal)];
      if (!best || less(key, best.key)) best = { pick: [...pick], key };
      return;
    }
    for (let k = 0; k < opts[i].length; k++) { pick[i] = k; walk(i + 1); }
  };
  if (ids.length <= 6) walk(0);
  const found = best as { pick: number[]; key: number[] } | null;
  const out: Record<string, PlannedMeal> = { ...held };
  ids.forEach((id, j) => {
    const m = held[id];
    if (isBatch(m)) { const c = found ? opts[j][found.pick[j]].amount : usualCount(m); out[id] = { ...withPieces(m, c, false), usual: usualCount(m) }; return; }
    const q = found ? opts[j][found.pick[j]].amount : 1, base = usualOf(m);
    if (q === 1) { const { amount: _a, ...rest } = m; void _a; out[id] = { ...rest, kcal: Math.round(base.kcal), protein: Math.round(base.protein) }; }
    else out[id] = counted({ ...m, amount: q, kcal: Math.round(base.kcal * q), protein: Math.round(base.protein * q) });
  });
  return out;
}
function usualOf(m: PlannedMeal): { kcal: number; protein: number } {
  const a = m.amount ?? 1;
  if (a === 1) return { kcal: m.kcal, protein: m.protein };
  const { amount: _a, ...one } = m; void _a;
  const p = m.items?.some((i) => countOf(i)) ? plannedPortion(one, "n", "") : null;
  if (!p) return { kcal: m.kcal / a, protein: m.protein / a };
  const t = aggregate(p.items);
  return { kcal: t.calories ?? 0, protein: t.protein ?? 0 };
}
// DT76: a fitted meal with whole eggs or bananas counts at the grams it is weighed at
function counted(m: PlannedMeal): PlannedMeal {
  const p = m.items?.some((i) => countOf(i)) ? plannedPortion(m, "n", "") : null;
  if (!p) return m;
  const t = aggregate(p.items);
  return { ...m, kcal: Math.round(t.calories ?? 0), protein: Math.round(t.protein ?? 0) };
}
// back to the portions as saved
export function usualPortions(held: Record<string, PlannedMeal>): Record<string, PlannedMeal> {
  const out: Record<string, PlannedMeal> = {};
  for (const [id, m] of Object.entries(held)) {
    if (isBatch(m)) { out[id] = withPieces(m, usualCount(m), false); continue; }
    const a = m.amount ?? 1, u = usualOf(m);
    out[id] = a === 1 ? m : (({ amount: _a, ...rest }) => ({ ...rest, kcal: Math.round(u.kcal), protein: Math.round(u.protein) }))(m);
  }
  return out;
}
// DT75: in quarters, as people cook: ½ portion, 1¼ portions
const FRACTION: Record<number, string> = { 0: "", 0.25: "¼", 0.5: "½", 0.75: "¾" };
export const amountText = (m: PlannedMeal) => {
  // DT79: a batch recipe always says its pieces, 1 sarma, 3 sarmas
  // DT243: portions are the app's word, in count lines; a recipe's own unit (sarmas) stays as written
  if (isBatch(m)) { const c = m.amount ?? 1, u = m.unit; return u && u !== "portions" ? `${c} ${c === 1 ? oneWord(u) : u}` : wn("plan.portionsN", c); }
  if (!m.amount || m.amount === 1) return null;
  const whole = Math.floor(m.amount), part = FRACTION[Math.round((m.amount - whole) * 4) / 4];
  if (part === undefined) return wn("plan.portionsN", Math.max(2, Math.round(m.amount)), { n: dec(m.amount, 2).replace(/0$/, "") });
  return wn("plan.portionsN", m.amount <= 1 ? 1 : Math.max(2, Math.round(m.amount)), { n: `${whole || ""}${part}` });
};

// the day as planned: what the slots hold, added up
export function sumOf(day: Record<string, PlannedMeal> | undefined): { kcal: number; protein: number; pd: number | null; n: number } {
  const meals = Object.values(day ?? {});
  const kcal = meals.reduce((n, m) => n + m.kcal, 0), protein = meals.reduce((n, m) => n + m.protein, 0);
  const ex = meals.map((m) => exactOf(m));
  return { kcal, protein, pd: density(ex.reduce((n, m) => n + m.protein, 0), ex.reduce((n, m) => n + m.kcal, 0)), n: meals.length };
}

// Fill a day (0.2.4, canvas S "Chef Mealan, about this screen", H5 and H6): the open slots filled from My recipes and the
// starters, each with the meal that fits the slot best. The same way of picking as the tip: closest to the day's PD target
// first, then closest to the slot's share of the day. No AI call; the chat only wraps it in words. A meal is used once a day.
export type FillRow = { slot: Slot; meal: PlannedMeal; alternatives: PlannedMeal[]; why?: string; ranked?: PlannedMeal[]; choices?: FillChoice[]; mode?: FillMode };
export type FillMode = "goal" | "protein" | "lighter" | "crave";
// DT287 (0.3.142): two or three choices per slot, each with why; the first is the pick
export type FillChoice = { meal: PlannedMeal; why: string };
// R20 (0.2.48, board RS19, R20e): how a meal carries you. Among meals that fit about as well, a light one comes first and a
// heavy one second; one sentence says so when it changed the pick. A heavy meal is never left out.
export type FillRead = (m: PlannedMeal) => { read: "light" | "heavy" | null; heavy: number } | null | undefined;
export const CARRY_NUDGE = { light: -0.1, heavy: 0.25 };
export function fillDay(slots: Slot[], held: Record<string, PlannedMeal> | undefined, choices: PlannedMeal[], day: { kcal: number; protein: number } | null, target: number | null, read?: FillRead, week?: Week, suits?: (m: PlannedMeal) => Suits | null): FillRow[] {
  const open = slots.filter((s) => !held?.[s.id]);
  const used = new Set(Object.values(held ?? {}).map((m) => m.title));
  const todayKinds = Object.values(held ?? {}).map((m) => proteinOf(m)).filter((k): k is ProteinKind => Boolean(k));
  const rows: FillRow[] = [];
  for (const slot of open) {
    const need = needOf(slots, slot, day);
    // DT290 (0.3.144): a dish that does not suit this meal drops far back, and is left out while two or more do
    const slotKind = kindOfSlot(slot.name);
    const score = (m: PlannedMeal) => {
      const pd = density(m.protein, m.kcal) ?? 0;
      const pdGap = target === null ? 0 : Math.max(0, target - pd) * 2 + Math.max(0, pd - target - 3) * 0.5;
      const kcalGap = need ? Math.abs(m.kcal - need.kcal) / need.kcal : 0;
      return pdGap + kcalGap + weekPenalty(m, week, todayKinds) + suitPenalty(suits?.(m) ?? null, slotKind);
    };
    const nudge = (m: PlannedMeal) => { const r = read?.(m)?.read; return r ? CARRY_NUDGE[r] : 0; };
    // DT79: a batch recipe comes in the pieces that fit this slot
    const free = choices.filter((m) => !used.has(m.title)).map((m) => (isBatch(m) ? withPieces(m, piecesFor(m, need), false) : m));
    const plain = [...free].sort((a, b) => score(a) - score(b));
    let ranked = [...free].sort((a, b) => score(a) + nudge(a) - (score(b) + nudge(b)));
    if (!ranked.length) continue;
    let why: string | undefined;
    if (ranked[0] !== plain[0]) {
      const passed = plain[0], r = read?.(passed);
      if (r?.read === "heavy") {
        const n = r.heavy ?? 0;
        why = w("plan.fillHeavy", { title: passed.title, meal: mealV(slot.name, true), times: n === 1 ? wordV("plan.timesOnce") : n === 2 ? wordV("plan.timesTwice") : (l) => wIn(l, "plan.timesN", { n }) });
        ranked = [ranked[0], passed, ...ranked.slice(1).filter((m) => m !== passed)];
      } else if (read?.(ranked[0])?.read === "light") why = w("plan.fillLight", { title: ranked[0].title, meal: mealV(slot.name, true) });
    }
    used.add(ranked[0].title); { const k = proteinOf(ranked[0]); if (k) todayKinds.push(k); }
    const fits = suits && slotKind ? ranked.filter((m) => !suitPenalty(suits(m), slotKind)) : ranked;
    rows.push({ slot, meal: ranked[0], alternatives: ranked.slice(1, 4), ranked: (fits.length >= 2 ? fits : ranked).slice(0, 12), ...(why ? { why } : {}) });
  }
  return rows;
}
