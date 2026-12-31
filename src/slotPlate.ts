// DT386 (0.4.21, board Stories346; Coach Milan, Go 22 December 2026, 13:20; product model 3.11, R6 and R11): a meal that stands in
// a slot is one meal. Opened from Today or the Plan it is on the Plate as itself: a change is saved in its slot, opening it writes
// nothing, and opening it again starts no new plate. Until 0.4.20 the Plate got a copy: opened twice, my dinner was a Draft in My
// recipes, and a change counted only after Put it in today's dinner. Pure rules, so the tests and the app read the same.
import { aggregate, servingsOf, type Ingredient, type Meal, type PilotState } from "./pilot";
import { dishItems, dishTitle, fromMeal, itemsSig, plannedPortion, withDish, withPieces, type Planned, type PlannedMeal } from "./planned";
import { isDishAsIs, itemOf } from "./onePlate";
import { ownPhotosOf } from "./covers";
import { autoTitleOf } from "./plateRecipe";
import { wholeOnPlate } from "./counted";
import { optAt } from "./parts";
import { allOf, forOf, ofMany, forOne, portionsOn, withPortions } from "./forMany";

import { diffLine } from "./recipeDiff";
import { w } from "./words";

const sizedAs = (items: Ingredient[], k: number) => items.map((i) => ({ ...i, grams: i.grams * k }));
const sum = (items: Ingredient[]) => items.reduce((n, i) => n + i.grams, 0);
const clean = (items: Ingredient[]) => structuredClone(items).map((i) => ({ ...i, est: undefined }));

// what the plan holds of a meal, as one word: another recipe, other foods or another amount give another one. Its name, its cook
// and its record do not
export const entrySig = (m: PlannedMeal): string => `${m.mealId ?? ""}~${m.amount ?? 1}~${m.servings ?? 1}~${itemsSig(m.items)}~${(m.dishes ?? []).map((d) => `${d.mealId ?? ""}.${d.n}`).join(",")}${forOf(m) > 1 ? `~x${forOf(m)}` : ""}`;
export const plateSig = (items: Ingredient[], title: string) => `${items.map((i) => `${i.id}:${i.food.id}:${Math.round(i.grams * 10)}`).join("|")}~${title}`;
// a planned recipe as its cook wrote it opens its page; changed for this meal only, the meal is not that page any more: it opens on
// the Plate, where its Recipe row leads to the recipe
export const isRecipeAsIs = (m: PlannedMeal, rec: Meal | null | undefined) => !!rec && !m.own && !m.dishes?.length && (!m.items?.length || isDishAsIs(m.items, rec.items));
// what the plan counts of the meal
export const portionOf = (m: PlannedMeal): Ingredient[] => plannedPortion(m, "p", "")?.items ?? [];

// the meal's foods as they stand on the Plate: what I eat of it, at the grams the plan counts. A recipe that makes several stands
// as my portion of it (1 of 4); a meal of more dishes keeps them apart
export function plateOfSlot(m: PlannedMeal, meals: Meal[], newId: () => string): Ingredient[] {
  const marked = (items: Ingredient[], d: { mealId?: string; title: string; key: string }, always: boolean): Ingredient[] => {
    if (!items.length || items.some((i) => i.dish)) return items;
    const rec = d.mealId ? meals.find((x) => x.id === d.mealId) : undefined, of = rec ? servingsOf(rec) : 1;
    const one = rec && of > 1 ? sum(rec.items) / of : 0, n = one > 0 ? sum(items) / one : 1, whole = Math.round(n) >= 1 && Math.abs(n - Math.round(n)) < 0.03 ? Math.round(n) : 0;
    if (!always && (of < 2 || !whole || !rec || !isDishAsIs(items, rec.items))) return items;
    const k = of > 1 && whole ? whole : 1;
    return items.map((i) => ({ ...i, locked: true, dish: { id: d.key, title: d.title, of: of > 1 && whole ? of : 1, n: k, base: i.grams / k } }));
  };
  const seen = new Set<string>();
  const items = m.dishes?.length
    ? m.dishes.flatMap((d, k) => { let key = d.mealId ?? `slot-dish-${k}`; if (seen.has(key)) key = `slot-dish-${k}`; seen.add(key); return marked(dishItems(m, k), { mealId: d.mealId, title: d.title, key }, true); })
    : marked(portionOf(m), { mealId: m.mealId, title: m.title, key: m.mealId ?? "slot-dish" }, false);
  // its foods keep their ids: when the clock counts the meal, its record holds them too, and the Plate goes on into it (DT246)
  const ids = new Set<string>(), out = clean(items).map((i) => { const id = i.id && !ids.has(i.id) ? i.id : newId(); ids.add(id); return { ...i, id }; });
  return wholeOnPlate(out) ?? out;
}

// one meal, or one dish of it, as the plan holds it once its foods or amounts changed on the Plate
function pieceOf(of: { title?: string; items?: Ingredient[]; mealId?: string; source: PlannedMeal["source"]; cooked?: string }, items: Ingredient[], title: string, meals: Meal[]): PlannedMeal {
  const a = aggregate(items), rec = of.mealId ? meals.find((m) => m.id === of.mealId) : undefined, cooked = of.cooked ? { cooked: of.cooked } : {};
  const nums = { kcal: Math.round(a.calories ?? 0), protein: Math.round(a.protein ?? 0), items: clean(items), portion: sum(items) };
  // a starter of Chef Mealan's stays his while its foods stand as he set them, at any size; changed, it is made on the Plate
  const his = of.source === "starter" && title === of.title && !!of.items && isDishAsIs(items, of.items);
  // nothing of the recipe is left in it: it is a meal of its own
  if (!rec || !rec.items.some((r) => items.some((i) => i.food.id === r.food.id))) return { title, ...nums, source: rec || (of.source === "starter" && !his) ? "plate" : of.source, ...cooked };
  const makes = servingsOf(rec), n = sum(rec.items) > 0 ? (sum(items) / sum(rec.items)) * makes : 1;
  // as the recipe has it, in whole portions: the plan holds the recipe, and follows it
  if (isDishAsIs(items, rec.items) && Math.abs(n - Math.round(n)) < 0.03 && Math.round(n) >= 1 && (makes > 1 || Math.round(n) === 1)) {
    const f = { ...fromMeal(rec, of.source), title };
    return { ...(makes > 1 ? withPieces(f, Math.round(n)) : f), ...cooked };
  }
  // how many of its portions it stands for, by the recipe's own foods: what I added does not count, one amount changed does not either
  const ks = rec.items.flatMap((r) => { const i = items.find((x) => x.food.id === r.food.id); return i && r.grams > 0 ? [i.grams / r.grams] : []; }).sort((x, y) => x - y), of1 = (ks[Math.floor((ks.length - 1) / 2)] ?? 1) * makes;
  // changed for this meal only: the recipe stays, and an edit of the recipe does not reach in here (own, src/planned.ts). note says
  // how, and it is what 0.4.20, still open on another phone, reads to leave the meal alone
  return { title, ...nums, source: of.source, mealId: rec.id, own: Math.max(1, Math.round(of1)), note: w("plate.changedForDay", { diff: diffLine(sizedAs(rec.items, of1 / makes), items) }), ...cooked };
}
// n: the plate is for that many portions, and items is one of them (DT356)
export function entryOfPlate(held: PlannedMeal, items: Ingredient[], title: string, meals: Meal[], n = 1): PlannedMeal {
  const late = held.late ? { late: held.late } : {}, name = title.trim() || held.title;
  // a note says how the meal came to be (swapped from a shopping list): it stays with it
  if (!held.dishes?.length) { const m = pieceOf(held, items, name, meals); return { ...(held.note && !held.own ? { note: held.note } : {}), ...m, ...late, ...ofMany(n) }; }
  // more dishes: each stays its own, and foods next to them are one more
  const keys: (string | null)[] = []; for (const i of items) { const k = i.dish?.id ?? null; if (!keys.includes(k)) keys.push(k); }
  const parts = keys.map((k) => { const its = items.filter((i) => (i.dish?.id ?? null) === k);
    const d = k === null ? undefined : held.dishes!.find((x, j) => x.mealId === k || `slot-dish-${j}` === k);
    return pieceOf(d ? { ...d, items: dishItems(held, held.dishes!.indexOf(d)) } : { source: "plate" }, its, d?.title ?? its[0].dish?.title ?? autoTitleOf(its), meals); });
  const all = parts.length > 1 ? parts.slice(1).reduce((a, b) => withDish(a, b), parts[0]) : parts[0];
  return { ...all, ...(name !== held.title && name !== dishTitle(held.dishes) ? { title: name } : {}), ...late };
}

// ---- the meal of a slot on the Plate ----
const named = (s: Pick<PilotState, "title">) => (s.title && s.title !== "DaaM" ? s.title.trim() : "");
export const plateNameOf = (s: Pick<PilotState, "title" | "items">) => named(s) || autoTitleOf(s.items);
// DT356: another number of portions is a change of the meal too
export const plateSigOf = (s: Pick<PilotState, "title" | "items"> & Partial<Pick<PilotState, "plateFor" | "plateAt">>) => { const n = portionsOn(s); return `${plateSig(s.items, plateNameOf(s))}${n > 1 ? `~x${n}` : ""}`; };
export type SlotAt = { date: string; slotId: string };
// the plate is that meal, as the plan has it now: what the Plate and the plan compare from here on
export const openOf = (held: PlannedMeal, s: Parameters<typeof plateSigOf>[0], slot = false) => ({ held: structuredClone(held), sig: plateSigOf(s), entry: entrySig(held), title: held.title, ...(slot ? { slot: true as const } : {}) });
// the meal goes onto the Plate, in one write; the plan is not touched. had: the dishes eaten there already
export function placeSlot(s: PilotState, at: SlotAt, held: PlannedMeal, had: number, newId: () => string): PilotState {
  // DT356: one portion of a plate for several opens with all its foods again, and my number
  const many = held.dishes?.length ? 1 : forOf(held), one = many > 1 ? clean(portionOf(held)) : [], all = many > 1 ? allOf(one, many) : [];
  const items = many > 1 ? wholeOnPlate(all) ?? all : plateOfSlot(held, s.meals, newId), auto = autoTitleOf(items), rec = held.mealId && !held.own ? s.meals.find((m) => m.id === held.mealId) : undefined;
  // B191: the plan holds no photo; my meal's photo lies with its item in my recipes. A photo on the plate already stays
  const own = !rec && !held.dishes?.length && !s.platePhoto ? itemOf(s.meals, { title: held.title, items }) : null, pic = own ? ownPhotosOf(own)[0] : undefined;
  // the foods its recipe says are optional are offered as before, in my share of it
  const n: PilotState = { ...s, items, title: held.title === auto ? "" : held.title, portion: null, photo: undefined, fromRecipe: undefined, recipeFoods: undefined, optional: rec?.optional?.length ? optAt(rec.optional, sum(items) / (sum(rec.items) || 1), newId) : undefined, leftOut: undefined, emptyParts: undefined, cooking: undefined, cookingFor: undefined, savedPlate: undefined, recorded: undefined, openRecipe: undefined, plateFor: undefined, ...(pic ? { platePhoto: pic } : {}) }, n2 = many > 1 ? withPortions(n, many, new Date().toISOString()) : n;
  return { ...n2, plannedAt: { date: at.date, slotId: at.slotId, was: null, had, open: openOf(held, n2, true) } };
}
// The plan changed under the plate (portions fitted to the day, a count, an edit of its recipe, the other phone): the Plate shows
// the meal as the plan has it. The slot is empty or holds another meal: the plate keeps its foods and is in no slot. A plate put in
// the plan by 0.4.20 is linked as it stands; where the two differ, the Plate wins, as it did there
export function syncSlot(s: PilotState, planned: Planned, newId: () => string): PilotState {
  const at = s.plannedAt;
  if (!at || at.add || !s.items.length || s.cook?.inView || s.rb || s.aside) return s;
  const cur = planned[at.date]?.[at.slotId];
  if (!cur || cur.skipped) return { ...s, plannedAt: undefined };
  if (!at.open) { const same = itemsSig(portionOf(cur)) === itemsSig(forOne(s.items, portionsOn(s))); return { ...s, plannedAt: { ...at, open: { ...openOf(cur, s), ...(same ? {} : { sig: "" }) } } }; }
  if (entrySig(cur) === at.open.entry) {
    if (cur.title === at.open.title) return s;
    // its recipe got another name: the meal has it, so the plate too
    const n = { ...s, title: cur.title }; return { ...n, plannedAt: { ...at, open: { ...at.open, held: { ...at.open.held, title: cur.title }, title: cur.title, sig: plateSigOf(n) } } };
  }
  if (cur.title !== at.open.title && !(cur.mealId && cur.mealId === at.open.held.mealId)) return { ...s, plannedAt: undefined };
  // the same foods and amounts, counted another way (the cook's record, a note): nothing moves on the Plate
  if (!cur.dishes?.length && itemsSig(portionOf(cur)) === itemsSig(forOne(s.items, portionsOn(s)))) return { ...s, plannedAt: { ...at, open: { ...at.open, held: structuredClone(cur), entry: entrySig(cur), title: cur.title } } };
  const n = placeSlot(s, at, cur, at.had, newId);
  return { ...n, photo: s.photo, plannedAt: { ...at, open: { ...n.plannedAt!.open!, ...(at.open.slot ? {} : { slot: undefined }) } } };
}
// cooked before its time, the meal has a record that waits for the clock (B187): what I change on the Plate is in it too, or the clock
// would count the meal as it was cooked
export function recordFollows(s: PilotState, m: PlannedMeal): PilotState {
  const its = new Map<string, Ingredient[]>();
  if (m.dishes?.length) m.dishes.forEach((d, k) => { if (d.cooked) its.set(d.cooked, dishItems(m, k)); }); else if (m.cooked) its.set(m.cooked, portionOf(m));
  if (![...its].some(([id, xs]) => xs.length && s.feedback.some((f) => f.id === id && f.waits && itemsSig(f.meal.items) !== itemsSig(xs)))) return s;
  return { ...s, feedback: s.feedback.map((f) => { const xs = f.waits ? its.get(f.id) : undefined; return xs?.length && itemsSig(f.meal.items) !== itemsSig(xs) ? { ...f, meal: { ...f.meal, items: structuredClone(xs), portion: sum(xs) || 1 } } : f; }) };
}
