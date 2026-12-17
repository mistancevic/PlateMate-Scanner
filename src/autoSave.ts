// DT382 (0.4.17, board Stories337; Coach Milan, Go 17 December 2026, 18:06; product model 3.6, R4, R6, R9, R11): the Plate
// saves by itself. A plate is in My recipes from its first food, like a new document; nothing asks to save and nothing is
// a Draft. The tag at the top says where my changes go: My recipe while I edit one of mine, New for everything else.
// In Edit recipe a name, a photo, the steps, the portions and an amount go into the recipe at once, with Undo; an amount
// can also make a new one (Keep both). A food swapped, removed or added makes a new recipe at once, the old name with 2:
// the recipe I opened stays as it was. A recipe put on the Plate is that recipe while nothing changes: no copy. Everything
// here is plain state in, state out, so the unit tests read it without a screen.
import type { Ingredient, Meal, PilotState } from "./pilot";
import { autoTitleOf, hasPlateSteps, plateOfRecipe, recipeOfPlate, recipeSig } from "./plateRecipe";
import { isDishAsIs, keepPlate, nameOfFoods, nextName } from "./onePlate";
import { EMPTY_PLATE, snapOf, swapOut, withSnap, type PlateSnap } from "./cooking";
import { recipePhotosOf, withRecipePhotos } from "./photos";
import { itemToOpt, leanFood } from "./parts";

export type PlateTag = "mine" | "new";
// Chef Mealan's line under the foods while I edit: edit (a name, a photo, steps, portions), amount (with Keep both), food
// (a food changed made a new one), kept (Keep both made a new one). opened: the recipe as it was when Edit recipe opened
// it, which Undo brings back; newId: the new one made from it
export type EditLine = { kind: "edit" | "amount" | "food" | "kept"; recipeId: string; title: string; opened: Meal; newId?: string; newTitle?: string;
  changes?: { food: string; from: number; to: number }[]; at: string };
// what a recipe keeps of the version before its last edit, for Changed today on its page: no photos (they are kept as
// files of their own), so a photo change is undone on the Plate's line only
export type Before = { at: string; title: string; items: Ingredient[]; steps?: string[]; makes?: Meal["makes"]; portion: number };

const named = (s: Pick<PilotState, "title">) => (s.title && s.title !== "DaaM" ? s.title.trim() : "");
const mineMeal = (m: Meal) => !m.from && !m.memberOf;
const foodIds = (items: { food: { id: string } }[]) => items.map((i) => i.food.id).sort().join("|");

export function plateTag(s: Pick<PilotState, "builder" | "meals">): PlateTag {
  const b = s.builder;
  return b?.door === "edit" && !!b.recipeId && s.meals.some((m) => m.id === b.recipeId) ? "mine" : "new";
}

export { nextName };

// The plate is a recipe as it stands, at any size: a recipe put on the Plate with nothing changed. Then it is that recipe:
// no copy (R6)
export function savedAsIs(s: PilotState): Meal | undefined {
  const items = s.items.filter((i) => i.grams > 0);
  if (!items.length || items.length !== s.items.length) return undefined;
  // R6 counts a food or an amount: steps written on the plate go with the recipe as before (Prepare it keeps them)
  const stepsSame = (_m: Meal) => true;
  const dishId = items[0].dish?.id;
  if (dishId && items.every((i) => i.dish?.id === dishId)) {
    const m = s.meals.find((x) => x.id === dishId);
    return m && isDishAsIs(items, m.items) && (!named(s) || named(s) === m.title) && stepsSame(m) ? m : undefined;
  }
  if (items.some((i) => i.dish)) return undefined;
  const ids = [s.fromRecipe, s.savedPlate?.id, s.photo?.saved].filter((x): x is string => !!x);
  const t = named(s), auto = nameOfFoods(items);
  // with no name: the plate kept under its foods' name, the same foods and amounts (Undo on Today brings a plate back)
  return s.meals.find((m) => (ids.includes(m.id) || (!!t && m.title === t) || (!t && m.title === auto)) && isDishAsIs(items, m.items) && (!t || m.title === t) && stepsSame(m));
}

// The plate in My recipes from its first food: made once, then it follows the plate (draftId links them). Not while a
// photo is read (nothing is decided yet), not a meal opened from a day (it is that day's meal), not a recipe being made
// (its meal's page asks what to keep: the whole recipe, its steps and source), not Prep steps before a step is written (it is
// a dish of My meals as it was), and never while a recipe of mine is edited (syncEdit does that)
export function syncPlate(s0: PilotState, now: string, newId: () => string): PilotState {
  if (s0.aside || s0.cook?.inView) return s0;
  const door = s0.builder?.door;
  if (door === "edit") return syncEdit(s0, now, newId);
  if (door === "prep" && !hasPlateSteps(s0) && !s0.draftId) return s0;
  if (!s0.items.some((i) => i.grams > 0) || s0.photo?.view === "read") return s0;
  const at = s0.draftId ? s0.meals.find((m) => m.id === s0.draftId) : undefined;
  if (!at) {
    if (s0.recorded) return s0;
    // a recipe being made with a food of its own changed (a way of Chef Mealan's): its meal's page keeps the whole recipe as
    // changed, with the steps for the change; an amount changed on a recipe put on the Plate is a new one here (AC10)
    const from = s0.fromRecipe ? s0.meals.find((m) => m.id === s0.fromRecipe) : undefined;
    if (s0.fromRecipe && (!from || s0.items.some((i) => !i.optional && !from.items.some((r) => r.food.id === i.food.id)))) return s0;
    const same = savedAsIs(s0);
    // the same plate as one kept under its foods' name: it is that one again, and it follows the plate from here
    if (same) return !named(s0) && same.title === nameOfFoods(s0.items) && mineMeal(same) ? { ...s0, draftId: same.id } : s0;
  }
  // a plate with no name: its foods; from three on, the first two and a count (DT379)
  const auto = nameOfFoods(s0.items);
  let s = s0;
  // a recipe's name on a changed plate: the new one takes the name with 2 (Lentil soup, 2)
  const t = named(s);
  if (!at && t) {
    const taken = s.meals.map((m) => m.title);
    if (taken.includes(t)) s = { ...s, title: nextName(t, taken) };
  }
  const id = at?.id ?? newId();
  const dishId = s.items.find((i) => i.dish)?.dish?.id, from = s.meals.find((m) => m.id === (dishId ?? s.fromRecipe));
  // a food marked optional stays out of the numbers: it is kept in the recipe's optional list, with those not on the plate
  const flat: PilotState = { ...s, items: s.items.filter((i) => !i.optional).map((i) => (i.dish ? { ...i, dish: undefined } : i)) };
  const opts = [...(s.optional ?? []), ...s.items.filter((i) => i.optional).map(itemToOpt)].map((o) => ({ name: o.name, written: o.written ?? "", ...(o.note ? { note: o.note } : {}), grams: o.grams, food: leanFood(o.food), ...(o.part ? { part: o.part } : {}) }));
  const next = recipeOfPlate(flat, { ...(at ?? {}), id, savedAt: at?.savedAt ?? now,
    ...(!at && from ? { basedOn: { id: from.id, title: from.title } } : {}),
    ...(s.builder?.dish ? { fromMeal: { key: s.builder.dish.key, title: s.builder.dish.title } } : {}) } as Meal, auto);
  if (!next) return s;
  const { draft: _d, ...m0 } = next as Meal & { draft?: boolean };
  // B152: a photo that went with the plate is the recipe's photo; a photo of one portion gives it that many portions
  const jp = s.photo?.joined && s.photo.who !== "idea" && typeof s.photo.image === "string" ? s.photo : undefined;
  const total = m0.items.reduce((n, i) => n + i.grams, 0), n = jp?.part?.n;
  const m = { ...m0, optional: opts.length ? opts : undefined,
    ...(jp ? withRecipePhotos([jp.image, ...recipePhotosOf(m0).filter((x) => x !== jp.image)].slice(0, 6)) : {}),
    ...(n && n >= 1 && !s.makes ? { makes: { n, unit: "portions" }, portion: Math.round(total / n) } : {}) } as Meal;
  if (at && recipeSig(at) === recipeSig(m) && at.portion === m.portion && JSON.stringify(at.optional ?? null) === JSON.stringify(m.optional ?? null)) return s.draftId === id ? s : { ...s, draftId: id };
  return { ...s, draftId: id, meals: at ? s.meals.map((x) => (x.id === id ? { ...(m as Meal), ...(at.draft ? { draft: at.draft } : {}) } : x)) : [m as Meal, ...s.meals] };
}

// what the base (the recipe as the Plate settled it when Edit recipe opened it) holds: its foods and grams
const baseFoods = (base: string): [string, number][] => { try { const b = JSON.parse(base); return Array.isArray(b?.[1]) ? b[1] : []; } catch { return []; } };
const beforeOf = (m: Meal, at: string): Before => ({ at, title: m.title, items: structuredClone(m.items), ...(m.steps ? { steps: [...m.steps] } : {}), ...(m.makes ? { makes: { ...m.makes } } : {}), portion: m.portion });
const plain = (m: Meal): Meal => { const { before: _b, ...x } = m as Meal & { before?: Before }; return structuredClone(x) as Meal; };

// Edit recipe: what I change goes into the recipe at once (R4). A food swapped, removed or added makes a new one instead,
// and the recipe I opened stays as it was
export function syncEdit(s: PilotState, now: string, newId: () => string): PilotState {
  const b = s.builder!, r = s.meals.find((m) => m.id === b.recipeId);
  if (!r || !b.base || !s.items.length) return s;
  // the version before was brought back on the recipe's page (Changed today): the Plate shows the recipe as it is now
  if (b.opened && !r.before) return { ...plateOfRecipe(s, r, { door: "edit", recipeId: r.id }, newId), editLine: undefined };
  const auto = autoTitleOf(s.items), cur = recipeOfPlate(s, r, auto);
  if (!cur) return s;
  const base = baseFoods(b.base), opened = b.opened ?? plain(r);
  if (foodIds(cur.items) !== base.map((x) => x[0]).sort().join("|")) {
    // a food changed: a new recipe, the old name with 2; the recipe I opened as it was
    const id = newId(), taken = s.meals.map((m) => m.title), name = nextName(opened.title, taken);
    const made = recipeOfPlate({ ...s, title: name }, { id, savedAt: now, basedOn: { id: r.id, title: opened.title }, ...(r.kind ? { kind: r.kind } : {}) } as Meal, autoTitleOf(s.items));
    if (!made) return s;
    const meals = [made, ...s.meals.map((m) => (m.id === r.id && b.opened ? plain(opened) : m))];
    return { ...s, title: name, meals, builder: { door: "draft" }, draftId: id,
      editLine: { kind: "food", recipeId: r.id, title: opened.title, opened, newId: id, newTitle: name, at: now } };
  }
  const sig = recipeSig(cur);
  if (sig === b.base) {
    // all changed back: the recipe is as I opened it
    if (!b.opened) return s;
    return { ...s, meals: s.meals.map((m) => (m.id === r.id ? plain(opened) : m)), builder: { ...b, opened: undefined }, editLine: undefined };
  }
  const changes = amountsChanged(base, cur.items);
  const stepsSame = JSON.stringify(opened.steps ?? []) === JSON.stringify(cur.steps ?? []);
  const upd = { ...cur, ...(stepsSame ? {} : { stepMarks: undefined, moves: undefined, stepParts: undefined, stepsFor: undefined }), before: beforeOf(opened, now) } as Meal;
  const same = recipeSig(r) === recipeSig(upd) && r.portion === upd.portion;
  const kind: EditLine["kind"] = changes.length ? "amount" : "edit";
  const line: EditLine = { kind, recipeId: r.id, title: upd.title, opened, changes, at: s.editLine?.kind === kind && s.editLine.recipeId === r.id ? s.editLine.at : now };
  // written already: the line stays as it is, or closed if I closed it
  if (same && b.opened) return s;
  return { ...s, meals: same ? s.meals : s.meals.map((m) => (m.id === r.id ? upd : m)), builder: { ...b, opened }, editLine: line };
}
function amountsChanged(base: [string, number][], items: Ingredient[]): { food: string; from: number; to: number }[] {
  const out: { food: string; from: number; to: number }[] = [];
  for (const i of items) {
    const was = base.find((x) => x[0] === i.food.id);
    if (was && Math.round(was[1]) !== Math.round(i.grams)) out.push({ food: i.food.name.split(",")[0].trim(), from: Math.round(was[1]), to: Math.round(i.grams) });
  }
  return out;
}

// Keep both: the recipe I opened as it was, and the plate as it stands as a new one next to it, the old name with 2
export function keepBoth(s: PilotState, now: string, newId: () => string): PilotState {
  const l = s.editLine; if (!l || l.kind !== "amount") return s;
  const r = s.meals.find((m) => m.id === l.recipeId); if (!r) return s;
  const id = newId(), name = nextName(l.opened.title, s.meals.map((m) => m.title));
  const made = recipeOfPlate({ ...s, title: name }, { id, savedAt: now, basedOn: { id: r.id, title: l.opened.title }, ...(r.kind ? { kind: r.kind } : {}) } as Meal, autoTitleOf(s.items));
  if (!made) return s;
  return { ...s, title: name, meals: [made, ...s.meals.map((m) => (m.id === r.id ? plain(l.opened) : m))], builder: { door: "draft" }, draftId: id,
    editLine: { ...l, kind: "kept", newId: id, newTitle: name, at: now } };
}

// Undo on the line: everything since Edit recipe opened the recipe goes; a new one made from it is gone from My recipes,
// and the Plate is the recipe as I opened it, in Edit recipe again
export function undoEdit(s: PilotState): PilotState {
  const l = s.editLine; if (!l) return s;
  const meals = s.meals.filter((m) => m.id !== l.newId).map((m) => (m.id === l.recipeId ? plain(l.opened) : m));
  const n = plateOfRecipe({ ...s, meals }, l.opened, { door: "edit", recipeId: l.recipeId }, () => Math.random().toString(36).slice(2));
  return { ...n, editLine: undefined };
}

// Changed today, on a recipe's page: the version before the last edit is back (its photos stay as they are)
export const changedToday = (m: Meal, now = new Date()): boolean => {
  const b = (m as Meal & { before?: Before }).before; if (!b) return false;
  const d = new Date(b.at); return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
};
export function undoToBefore(meals: Meal[], id: string): Meal[] {
  return meals.map((m) => {
    const b = (m as Meal & { before?: Before }).before;
    if (m.id !== id || !b) return m;
    const { before: _b, ...rest } = m as Meal & { before?: Before };
    return { ...rest, title: b.title, items: structuredClone(b.items), steps: b.steps ? [...b.steps] : undefined, makes: b.makes ? { ...b.makes } : undefined, portion: b.portion } as Meal;
  });
}

// New plate: the plate I am on stays in My recipes (made now if it is not there yet), and the Plate is empty. What it
// returns is the row for the plate I left: its id in My recipes, its name and picture, and the plate as I left it
export type Left = { id: string | null; title: string; photo?: string; snap: PlateSnap };
export function newPlate(s0: PilotState, now: string, newId: () => string): { state: PilotState; left: Left | null } {
  const s1 = s0.cook?.inView ? swapOut(s0) : s0;
  if (!s1.items.length) return { state: { ...withSnap(s1, EMPTY_PLATE), oldPlate: undefined }, left: null };
  const k = keepPlate(syncPlate(s1, now, newId), now, newId);
  const m = k.kept ? k.state.meals.find((x) => x.id === k.id) : undefined;
  const pic = (m ? recipePhotosOf(m)[0] : undefined) ?? k.state.platePhoto;
  const { editLine: _e, ...snap } = snapOf(k.state);
  return { state: { ...withSnap(k.state, EMPTY_PLATE), oldPlate: undefined }, left: { id: m?.id ?? null, title: m?.title ?? k.title, ...(typeof pic === "string" ? { photo: pic } : {}), snap } };
}
// a tap on the row: the plate I left is back as I left it
export const openLeft = (s: PilotState, l: Left): PilotState => ({ ...withSnap(s, l.snap), oldPlate: undefined });
