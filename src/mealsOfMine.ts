// DT401 (0.4.28, board Stories351; Coach Milan, Go 27 December 2026, 21:04; product model 3.14): Recipes holds every meal and
// recipe of mine. Two kinds only: a meal is foods together, from the first food; a recipe is a meal with steps. The Plate is a
// place: what is on it is a meal, and it is found in Recipes at once.
//
// Nothing is stored to get the list. A meal I left lies in meals (with the mark `draft`, which 0.4.27 on another phone reads as a
// Draft); one in the plan, one I ate, one I took out of its slot and the one on the Plate are read where they are. One tile for each
// dish (its name and its foods), however often I change, plan or eat it.
// Plain state in, state out, so the unit tests read it without a screen.
import { servingsOf, type Feedback, type Ingredient, type Meal, type PilotState } from "./pilot";
import type { Later, PlateSnap } from "./cooking";
import { EMPTY_PLATE, snapOf, withSnap } from "./cooking";
import { keepPlate, plateStands } from "./onePlate";
import { autoTitleOf } from "./plateRecipe";
import { dishItems, type Planned } from "./planned";
import { portionOf as slotPortion } from "./slotPlate";
import { dishesOf, type MealDish } from "./myMeals";
import { dishKey } from "./dishKey";
import { hasSteps } from "./recipeMark";
import { optAt } from "./parts";
import { ownPhotosOf } from "./covers";
import { isLooseRef } from "./photos";
import { forOf, portionsOn, wholeOf, withPortions } from "./forMany";

const data = (x: unknown): x is string => typeof x === "string" && x.startsWith("data:");
export const isMineMeal = (m: Meal) => !m.from && !m.memberOf;
// where the meal is, so a tap opens it as itself: on the Plate now; in a slot still to come; eaten; put aside with foods that have no
// grams; taken out of its slot
export type MealFrom = { is: "plate" } | { is: "slot"; date: string; slotId: string } | { is: "eaten" } | { is: "later"; id: string } | { is: "out"; ids: string[] };
// n0: the plate it lies on is for that many portions (DT356)
export type MineMeal = MealDish & { from: MealFrom; items: Ingredient[]; at: string; photo?: string; n0?: number };

const weight = (items: Ingredient[]) => items.reduce((n, i) => n + (i.grams > 0 ? i.grams : 0), 0);
const plateTitle = (s: Pick<PlateSnap, "title" | "items">) => (s.title && s.title !== "DaaM" ? s.title.trim() : "") || autoTitleOf(s.items ?? []);
const plateMeal = (title: string, items: Ingredient[], at: string, n = 1): Meal => ({ id: "", title, items, portion: n > 1 ? Math.max(1, Math.round(weight(items) / n)) : weight(items), savedAt: at, ...(n > 1 ? { makes: { n, unit: "portions", by: "plate" as const } } : {}) });

// every meal of mine that is no item of my recipes yet, one for each dish. today: from which day on a slot is still to come
export function mealsOfMine(s: PilotState, planned: Planned, today: string): MineMeal[] {
  const out = new Map<string, MineMeal>();
  const own = s.meals.filter(isMineMeal), keyOf = new Map(own.map((m) => [m.id, dishKey(m)]));
  // an item of my recipes this dish is already: the one made from it, or the same name with the same foods
  const itemOf = (key: string, id?: string) => own.find((m) => m.fromMeal?.key === key || keyOf.get(m.id) === key) ?? (id ? own.find((m) => m.id === id) : undefined) ?? null;
  const add = (key: string, x: Omit<MineMeal, "key" | "recipe" | "hasRecipe" | "cards" | "n" | "last"> & Partial<MineMeal>) => {
    const had = out.get(key);
    if (had) { if (x.from.is === "out" && had.from.is === "out") had.from.ids.push(...x.from.ids); if (!had.photo && x.photo) had.photo = x.photo; if (x.at > had.at) had.at = x.at; if (!had.cards.length && x.cards?.length) { had.cards = x.cards; had.n = x.cards.length; had.last = x.last!; } return; }
    const recipe = x.recipe !== undefined ? x.recipe : itemOf(key), last = x.last ?? ({ id: "", meal: plateMeal(x.title, x.items, x.at, x.n0), status: "suggested", taste: "", notes: "", createdAt: x.at } as unknown as Feedback);
    out.set(key, { ...x, key, cards: x.cards ?? [], n: x.cards?.length ?? 0, last, recipe, hasRecipe: Boolean(recipe && hasSteps(recipe)) } as MineMeal);
  };
  // on the Plate now, unless it is a recipe of mine as it stands, or a meal of my day (that one is read below)
  const free = s.cook?.inView ? s.cook.free : s.rb ? s.rb.plate : s.aside ? s.aside.plate : snapOf(s);
  if (free?.items?.length && weight(free.items) > 0 && !free.plannedAt && !free.recorded) {
    const plate = withSnap(s, free);
    if (!plateStands(plate)) { const title = plateTitle(free), ph = [free.platePhoto, free.photo && free.photo.who !== "idea" ? free.photo.image : undefined].find(data);
      add(dishKey({ title, items: free.items }), { title, items: free.items, at: free.plateAt ?? new Date().toISOString(), from: { is: "plate" }, n0: portionsOn(free), ...(ph ? { photo: ph } : {}) }); }
  }
  // in a slot still to come: a meal I put together (a recipe stands as itself, Chef Mealan's and the coach's meals are theirs)
  for (const date of Object.keys(planned).filter((d) => d >= today).sort()) for (const [slotId, m] of Object.entries(planned[date] ?? {})) {
    if (!m || m.skipped || m.settled) continue;
    const parts = m.dishes?.length ? m.dishes.map((d, k) => ({ d, items: dishItems(m, k) })) : [{ d: m, items: slotPortion(m) }];
    for (const { d, items } of parts) if (d.source === "plate" && !d.own && items.length && weight(items) > 0) add(dishKey({ title: d.title, items }), { title: d.title, items, at: `${date}T00:00:00.000Z`, from: { is: "slot", date, slotId }, recipe: itemOf(dishKey({ title: d.title, items }), d.mealId) });
  }
  // what I ate
  for (const d of dishesOf(s.feedback, s.meals)) add(d.key, { ...d, recipe: d.recipe ?? itemOf(d.key), items: d.last.meal.items, at: d.last.createdAt, from: { is: "eaten" }, photo: d.cards.find((c) => Boolean(c.photo))?.photo });
  // put aside by 0.4.27 with foods that have no grams yet (every other plate is an item of my recipes from the first opening on)
  for (const x of s.later ?? []) if (x.kind === "plate" && x.plate?.items?.length) { const title = plateTitle(x.plate); add(dishKey({ title, items: x.plate.items }), { title, items: x.plate.items, at: x.at, from: { is: "later", id: x.id }, n0: portionsOn(x.plate), photo: [x.plate.platePhoto, x.plate.photo?.image].find(data) }); }
  // taken out of its slot: it is kept, in no slot (B186)
  for (const f of s.feedback) if (f.status === "not-used" && f.outOf && !f.gave && f.meal?.items?.length && weight(f.meal.items) > 0 && !(f.recipeId && s.meals.some((m) => m.id === f.recipeId))) add(dishKey(f.meal), { title: f.meal.title, items: f.meal.items, at: f.createdAt, from: { is: "out", ids: [f.id] }, ...(f.photo ? { photo: f.photo } : {}) });
  return [...out.values()];
}
// the slot still to come that holds this item of my recipes, or a meal with its name and foods
export function slotAhead(m: Meal, planned: Planned, today: string): { date: string; slotId: string } | null {
  const key = dishKey(m);
  for (const date of Object.keys(planned).filter((d) => d >= today).sort()) for (const [slotId, e] of Object.entries(planned[date] ?? {})) {
    if (!e || e.skipped || e.settled || e.dishes?.length || !e.items?.length) continue;
    if (e.mealId === m.id || (!e.mealId && dishKey({ title: e.title, items: e.items }) === key)) return { date, slotId };
  }
  return null;
}

// ---- a tap on a meal opens it on the Plate ----
// a pot of several portions, as it says or by its weight
// DT356: my plate for 6 portions, with no steps, is no pot of a recipe: it opens on the Plate as I left it, with my number
const isPot = (m: Meal) => servingsOf(m) > 1 && m.makes?.by !== "plate";
// a meal of my recipes with no steps opens on the Plate as I left it. One with a page of its own (shared, published, cooked, an idea,
// from others, read from a link, or a pot that makes several, with what the plan takes of it) keeps its page
export const opensOnPlate = (m: Meal) => isMineMeal(m) && !hasSteps(m) && !isPot(m) && !m.publish && !m.members && !m.idea && !m.cookedAt && !m.source;
// the meal on the Plate, with its photo. of says what it is, so leaving it makes nothing new
// n: it is for that many portions, and items are the foods for all of them (DT356)
export function placeMeal(s: PilotState, x: { title: string; items: Ingredient[]; photo?: string | null; of?: PilotState["ofMeal"]; n?: number }): PilotState {
  const items = structuredClone(x.items).map((i) => ({ ...i, est: undefined, locked: i.dish ? i.locked : false }));
  const title = x.title === autoTitleOf(items) ? "" : x.title;
  const put = withSnap(s, { ...EMPTY_PLATE, items, title, ...(data(x.photo) ? { platePhoto: x.photo } : {}), ...(x.of ? { ofMeal: x.of } : {}) });
  return x.n && x.n > 1 ? withPortions(put, x.n, new Date().toISOString()) : put;
}
export const placeOwn = (s: PilotState, m: Meal): PilotState => ({ ...placeMeal(s, { title: m.title, items: m.items, photo: ownPhotosOf(m)[0], of: { id: m.id }, ...(m.makes?.by === "plate" ? { n: m.makes.n } : {}) }),
  // a picture drawn by Chef Mealan stays with the tile, where it says so. Its optional foods in their parts, and the herbs and spices it was written with
  ...(m.optional?.length ? { optional: optAt(m.optional, 1, () => crypto.randomUUID()) } : {}), ...(m.cooking?.length ? { cooking: m.cooking, cookingFor: m.items.filter((i) => !i.optional).map((i) => i.food.id) } : {}) });
export const placeDish = (s: PilotState, d: MineMeal | MealDish, newId: () => string): PilotState => {
  const from = "from" in d ? d.from : null, meal = d.last.meal;
  return placeMeal(s, { title: d.title, n: forOf(meal), items: wholeOf(meal).map((i) => ({ ...i, id: newId() })), photo: ("photo" in d ? d.photo : undefined) ?? d.cards.find((c) => c.photo)?.photo, of: { dish: d.key, ...(from?.is === "out" ? { out: [...from.ids] } : {}) } });
};
// a meal I ate, on the Plate as itself, in its slot: a change goes into that meal (DT246)
export function placeEaten(s: PilotState, cardId: string, dayOf: (iso: string) => string): PilotState {
  const c = s.feedback.find((f) => f.id === cardId && f.status === "eaten"); if (!c) return s;
  const n = placeMeal(s, { title: c.meal.title, items: wholeOf(c.meal), photo: c.photo, of: { eaten: true } });
  return { ...n, title: c.meal.title, ...(forOf(c.meal) > 1 ? { plateFor: { n: forOf(c.meal), at: c.createdAt } } : {}), plateAt: c.createdAt, plateAsked: c.createdAt, recorded: { cardId: c.id, date: c.slot?.date ?? dayOf(c.createdAt), slot: c.slot?.name ?? null, at: c.createdAt, live: true }, ...(c.course ? { course: c.course } : {}) };
}

// ---- data first: what 0.4.27 kept elsewhere ----
// Plates in Saved for later go into my recipes as meals, each with all it had; none runs out and none is dropped. The id comes from
// the plate's own, so two phones that open this version at the same time make one meal of it, not two. A plate whose foods have no
// grams cannot be an item (an item has a weight), and one whose photo is still on its way waits: both stay where they are and show
// in Recipes from there. A Draft with steps is a recipe
export function bringMealsHome(s0: PilotState): PilotState {
  let s = s0;
  for (const x of [...(s0.later ?? [])].reverse()) {
    if (x.kind !== "plate" || !x.plate) continue;
    const p = x.plate, photos = [p.platePhoto, p.photo?.image].filter((v): v is string => !!v);
    if (!(weight(p.items ?? []) > 0) || photos.some((v) => isLooseRef(v))) continue;
    const id = `later-${x.id}`, rest = (s.later ?? []).filter((y: Later) => y.id !== x.id);
    if (s.meals.some((m) => m.id === id)) { s = { ...s, later: rest }; continue; }
    const temp: PilotState = withSnap({ ...s, cook: undefined, rb: undefined, aside: undefined, oldPlate: undefined }, p);
    // the same recipe as it stands is no new meal, unless the plate has a photo of its own
    const k = keepPlate(temp, x.at, () => id, photos.length > 0);
    s = { ...s, meals: k.state.meals, later: rest };
  }
  if (s.meals.some((m) => m.draft && hasSteps(m))) s = { ...s, meals: s.meals.map((m) => { if (!m.draft || !hasSteps(m)) return m; const { draft: _d, ...rest } = m; void _d; return rest as Meal; }) };
  return s;
}
// what the meal on the Plate has no day for goes with Empty plate: its item in my recipes, or its records out of a slot
export function emptiedAway(s: PilotState, of: PilotState["ofMeal"], planned: Planned, today: string): { meal: Meal | null; cards: Feedback[] } {
  const m = of?.id ? s.meals.find((x) => x.id === of.id && opensOnPlate(x)) ?? null : null;
  const dated = !!m && (!!slotAhead(m, planned, today) || s.feedback.some((f) => f.status === "eaten" && (f.recipeId === m.id || f.meal?.id === m.id || dishKey(f.meal) === dishKey(m))));
  return { meal: dated ? null : m, cards: (of?.out ?? []).flatMap((id) => s.feedback.filter((f) => f.id === id && f.status === "not-used")) };
}

