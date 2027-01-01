// DT364 B (0.3.219, board Stories320; Coach Milan, Go 4 December 2026, 13:03 and 15:24; product model 1.9, the Plate and
// Recipe builder): a plate grows by what is added. Steps written make it a recipe, and Makes [ ] portions comes with them.
// Recipe builder is the Plate while it has steps. Four doors open it with the Steps card open: Edit recipe (a recipe of
// mine), Prep steps (a dish of My meals), a draft's card in My recipes, and New recipe (DT363). Everything here is plain
// state in, state out, so the unit tests read it without a screen.
import type { Ingredient, Meal, PilotState } from "./pilot";
import { aggregate } from "./pilot";
import { recipePhotosOf, withRecipePhotos } from "./photos";
import { w } from "./words";
import { keptHome } from "./homeVersion";

// the name a plate takes when none was typed: its foods (moved here from the Plate screen, one place for both)
export const autoTitleOf = (its: Ingredient[]) => { const n = its.map((i) => i.food.name.split(",")[0].trim()); return n.length <= 1 ? n[0] ?? w("meal.meal") : `${n.slice(0, -1).join(", ")} & ${n[n.length - 1]}`; };

// DT385 (0.4.20): plate, Make a recipe › on the Plate (a copy of my plate)
export type Door = "edit" | "prep" | "draft" | "new" | "plate";
// which door opened the Plate: edit names the recipe of mine; prep the dish of My meals (its key, name and how many
// times it was eaten, for the door's line); draft the draft in My recipes
// base: the recipe as it stood on the Plate once the Plate had settled it (a counted food such as eggs is shown as whole
// eggs), so a change is only what I change
// DT385 (0.4.20, src/recipeBuilder.ts): own, the recipe was made in Recipe builder this time (every change goes into it); copy,
// a recipe stored by 0.4.19 with changes not saved (its first save is a copy); forkOf, the recipe of mine this one was made from
// by a food changed (R4); from, the plate it was made from; step, the first step opens; box, the small box Add a photo opens
export type Builder = { door: Door; recipeId?: string; dish?: { key: string; title: string; n: number }; base?: string;
  own?: boolean; copy?: boolean; forkOf?: string; from?: string; step?: boolean; box?: "photo";
  // the recipe's foods and amounts as Recipe builder opened it (ids and grams only): B160's question about meals eaten from it
  was?: Ingredient[];
  // DT397 (0.4.25, src/recipeCorrect.ts): open, the recipe as Recipe builder opened it (with its photos' marks), so another dish or
  // Keep both leaves it as it was; apart, Keep both made this one a recipe of its own (and the name it had before); named, the name
  // the app gave another dish, which follows the foods until I change it
  open?: import("./recipeCorrect").RecipeWas & { pics?: string[] }; apart?: { title: string }; named?: string };

export const hasPlateSteps = (s: Pick<PilotState, "steps">) => (s.steps ?? []).some((x) => x.trim().length > 0);
const weightOf = (items: Ingredient[]) => items.reduce((n, i) => n + (i.grams > 0 ? i.grams : 0), 0);
const clean = (items: Ingredient[]) => structuredClone(items).filter((i) => i.grams > 0).map((i) => ({ ...i, est: undefined, locked: false }));
const stepsOf = (s: Pick<PilotState, "steps">) => (s.steps ?? []).map((x) => x.replace(/\s+/g, " ").trim()).filter(Boolean).slice(0, 30);
// the parts of the steps that stepsOf keeps (an empty step goes with its part); none when no step has one
const stepPartsOf = (s: Pick<PilotState, "steps" | "stepParts">): string[] | undefined => { const st = s.steps ?? [], pt = s.stepParts; if (!pt || pt.length !== st.length) return undefined; const out = st.map((x, k) => [x.trim(), pt[k] ?? ""]).filter(([x]) => x).map(([, y]) => y).slice(0, 30); return out.some(Boolean) ? out : undefined; };
const sameFoodsAs = (m: Meal, items: Ingredient[]) => { const a = m.items.map((i) => i.food.id).sort().join("|"), b = items.filter((i) => i.grams > 0).map((i) => i.food.id).sort().join("|"); return a === b; };
const titleOf = (s: Pick<PilotState, "title">, auto: string) => (s.title && s.title !== "DaaM" && s.title.trim() ? s.title.trim().slice(0, 60) : auto);

// each portion's numbers: the whole plate divided by Makes
export function eachPortion(items: Ingredient[], makes: PilotState["makes"]): { kcal: number; protein: number } | null {
  const n = makes?.n ?? 0;
  if (!(n >= 1)) return null;
  const t = aggregate(items);
  if (t.calories === null || t.weight <= 0) return null;
  return { kcal: Math.round(t.calories / n), protein: Math.round((t.protein ?? 0) / n) };
}

// the recipe as the plate stands: foods, steps, Makes, the plate's photo. null while the plate has no food with grams
// (a recipe with no foods cannot be kept: its portion would be 0)
export function recipeOfPlate(s: PilotState, base: Partial<Meal> & { id: string; savedAt: string }, auto: string): Meal | null {
  const items = clean(s.items), total = weightOf(items);
  if (!items.length || total <= 0) return null;
  // DT385 (0.4.20): the Chef's count keeps its mark
  const makes = s.makes && s.makes.n >= 1 ? { n: Math.round(s.makes.n), unit: s.makes.unit || "portions", ...(s.makes.by === "chef" ? { by: "chef" as const } : {}) } : undefined;
  const photo = s.platePhoto ? withRecipePhotos([s.platePhoto, ...recipePhotosOf(base as Meal).filter((x) => x !== s.platePhoto)]) : {};
  // DT385 (0.4.20): the steps' photos added in Recipe builder go with the recipe
  const pics = s.stepPics !== undefined ? { stepPics: s.stepPics, stepPicMeta: s.stepPicMeta } : {};
  // DT402 (0.4.33): in Recipe builder the recipe keeps the part of each step, and its home version
  const ofRb = s.rb ? { stepParts: stepPartsOf(s) ?? (JSON.stringify(stepsOf(s)) === JSON.stringify(base.steps ?? []) && !s.stepParts ? base.stepParts : undefined), home: keptHome(s.home) } : {};
  return { ...base, ...ofRb, title: titleOf(s, auto), items, steps: stepsOf(s), makes, portion: makes ? Math.max(1, Math.round(total / makes.n)) : total, ...photo, ...pics } as Meal;
}

// A plate with steps that is not a recipe of mine being edited keeps a draft in My recipes (R9, added in DT364): it is made
// at the first step with a food on the plate, follows the plate, and stays when a new plate starts. Nothing removes it but
// the cook; Save to My recipes takes Draft off.
export function syncDraft(s0: PilotState, now: string, newId: () => string, auto: string): PilotState {
  // DT363 (0.4.0): New recipe is a recipe from the start; it waits as a Draft once it has a food, steps or not
  // DT379 (0.4.14): a plate kept as a Draft can have no steps yet; opened again, its Draft follows it too
  if (!hasPlateSteps(s0) && s0.builder?.door !== "new" && s0.builder?.door !== "draft") return s0;
  // R6: a recipe's portion on the Plate (its foods carry the dish) is for that cooking: no draft
  if (s0.items.some((i) => i.dish)) return s0;
  const s = bindMine(s0);
  if (s.builder?.door === "edit") return s;
  // the plate's draft; one of the same name when the plate lost its link (a cook took the plate away and gave it back, until
  // 0.4.13). DT379: only with the same foods, so a new recipe that takes the name of a Draft never writes over that Draft
  const at = (s.draftId ? s.meals.find((m) => m.id === s.draftId) : undefined) ?? s.meals.find((m) => m.draft && m.title === titleOf(s, auto) && sameFoodsAs(m, s.items));
  if (at && !at.draft) return s; // saved already: changes ask as R4 says
  const id = at?.id ?? newId();
  const next = recipeOfPlate(s, { ...(at ?? {}), id, savedAt: at?.savedAt ?? now, ...(s.builder?.dish ? { fromMeal: { key: s.builder.dish.key, title: s.builder.dish.title } } : {}) } as Meal, auto);
  if (!next) return s;
  const draft: Meal = { ...next, draft: true };
  if (at && sameRecipe(at, draft)) return s.draftId === id ? s : { ...s, draftId: id };
  return { ...s, draftId: id, meals: at ? s.meals.map((m) => (m.id === id ? draft : m)) : [draft, ...s.meals] };
}

// R6 (product model 1.9): a plate that is a recipe of mine, whole, under its name (Put it on the Plate, or the name I gave
// it), with steps written: saving asks as R4 says, so the plate edits that recipe; no draft is made beside it
export function bindMine(s: PilotState): PilotState {
  if (s.builder || !s.title) return s;
  const r = s.meals.find((m) => !m.draft && !m.from && !m.memberOf && m.title === s.title);
  return r ? { ...s, builder: { door: "edit", recipeId: r.id, base: recipeSig(r) } } : s;
}

// what the recipe is made of, for "changed or not": the name, the foods and grams, the steps, Makes, the cover
export const recipeSig = (m: Pick<Meal, "title" | "items" | "steps" | "makes"> & Partial<Meal>) =>
  JSON.stringify([m.title, m.items.filter((i) => i.grams > 0).map((i) => [i.food.id, Math.round(i.grams)]), (m.steps ?? []).map((x) => x.trim()).filter(Boolean), m.makes ? [m.makes.n, m.makes.unit] : null, recipePhotosOf(m as Meal)[0] ?? null]);
export const sameRecipe = (a: Meal, b: Meal) => recipeSig(a) === recipeSig(b);

// Save to My recipes: the draft becomes a recipe (Draft taken off), or a new recipe is made; the plate then edits it
// DT363: New recipe saves once it has a name I gave it and a food
export const canSaveNew = (s: Pick<PilotState, "title" | "items">) => !!(s.title ?? "").trim() && s.title !== "DaaM" && s.items.some((i) => i.grams > 0);
export function saveToMine(s: PilotState, now: string, newId: () => string, auto: string): { state: PilotState; id: string } | null {
  const at = s.draftId ? s.meals.find((m) => m.id === s.draftId) : undefined;
  const id = at?.id ?? newId();
  const m = recipeOfPlate(s, { ...(at ?? {}), id, savedAt: now, ...(s.builder?.dish ? { fromMeal: { key: s.builder.dish.key, title: s.builder.dish.title } } : {}) } as Meal, auto);
  if (!m) return null;
  const { draft: _d, ...kept } = m;
  const meals = at ? s.meals.map((x) => (x.id === id ? (kept as Meal) : x)) : [kept as Meal, ...s.meals];
  return { id, state: { ...s, meals, draftId: undefined, builder: { door: "edit", recipeId: id } } };
}

// the recipe of mine the plate edits, and whether the plate differs from it
export function editedRecipe(s: PilotState): Meal | null {
  if (s.builder?.door !== "edit" || !s.builder.recipeId) return null;
  return s.meals.find((m) => m.id === s.builder!.recipeId && !m.draft) ?? null;
}
export function plateChanged(s: PilotState, auto: string): boolean {
  const r = editedRecipe(s); if (!r) return false;
  const now = recipeOfPlate(s, r, auto);
  return !!now && (s.builder?.base ? recipeSig(now) !== s.builder.base : !sameRecipe(r, now));
}
// the base, once: the recipe as the plate shows it now
export function withBase(s: PilotState, auto: string): PilotState {
  const r = editedRecipe(s); if (!r || !s.builder || s.builder.base) return s;
  const now = recipeOfPlate(s, r, auto);
  return now ? { ...s, builder: { ...s.builder, base: recipeSig(now) } } : s;
}
// R4: Update my recipe changes it; its other parts (where it came from, sharing, the cook's marks) stay
export function updateMine(s: PilotState, auto: string): PilotState {
  const r = editedRecipe(s); if (!r) return s;
  const m = recipeOfPlate(s, r, auto); if (!m) return s;
  const stepsSame = JSON.stringify(r.steps ?? []) === JSON.stringify(m.steps ?? []);
  const upd: Meal = { ...m, ...(stepsSame ? {} : { stepMarks: undefined, moves: undefined, stepParts: undefined, stepsFor: undefined }) };
  return { ...s, meals: s.meals.map((x) => (x.id === r.id ? upd : x)), builder: { ...s.builder!, base: recipeSig(upd) } };
}
// R4: Save as a new one: a new recipe, based on the one I edited; the one I edited stays as it is
export function saveAsNewOne(s: PilotState, now: string, newId: () => string, name: string, auto: string): { state: PilotState; id: string } | null {
  const r = editedRecipe(s); if (!r) return null;
  const id = newId();
  const m = recipeOfPlate({ ...s, title: name }, { id, savedAt: now, basedOn: { id: r.id, title: r.title }, ...(r.kind ? { kind: r.kind } : {}) } as Meal, auto);
  if (!m) return null;
  return { id, state: { ...s, title: name, meals: [m, ...s.meals], builder: { door: "edit", recipeId: id } } };
}

// A door opens the Plate with the recipe whole: its foods as the recipe keeps them (the whole pot), its steps, Makes and
// photo. The plate before has been kept or emptied by the one question (AC10) before this is called.
export function plateOfRecipe(s: PilotState, m: Meal, b: Builder, newId: () => string): PilotState {
  // each food keeps its id, so the foods named in the steps ([[i:id|...]]) stay the foods on the plate; every amount is one I
  // can change (the Plate does not round a recipe's amounts while it is open as Recipe builder)
  const items = m.items.map((i) => ({ ...structuredClone(i), id: i.id || newId(), locked: false, dish: undefined }));
  const photo = recipePhotosOf(m)[0];
  return {
    ...s, items, title: m.title, portion: null, steps: [...(m.steps ?? [])], makes: m.makes ? { ...m.makes } : undefined,
    platePhoto: typeof photo === "string" && photo.startsWith("data:") ? photo : undefined, builder: b, draftId: m.draft ? m.id : undefined,
    stepPics: m.stepPics ? [...m.stepPics] : undefined, stepPicMeta: m.stepPicMeta ? [...m.stepPicMeta] : undefined,
    stepParts: m.stepParts && m.stepParts.length === (m.steps ?? []).length ? [...m.stepParts] : undefined, home: m.home ? structuredClone(m.home) : undefined,
    pick: null, fromRecipe: undefined, openRecipe: undefined, recipeFoods: undefined, optional: undefined, leftOut: undefined, emptyParts: undefined,
    photo: undefined, savedPlate: undefined, plannedAt: undefined, recorded: undefined, course: undefined, cooking: undefined, cookingFor: undefined, plateAt: undefined,
  };
}

// DT363 (0.4.0): New recipe: an empty Recipe builder, no name, no foods, no steps
export function plateOfNew(s: PilotState): PilotState {
  return plateOfRecipe(s, { id: "", title: "", items: [], portion: 0, savedAt: "", steps: [] } as Meal, { door: "new" }, () => "");
}

// A new plate (the foods and the name gone): the recipe's parts of the plate go with it. The draft stays in My recipes.
// B191 (AC7): my photo stays when only the name went, with no food on the plate, or when I took out the last food (byHand)
export function newPlateParts(prev: PilotState, s: PilotState, byHand = false): PilotState {
  const was = prev.items.length > 0 || (prev.title ?? "").trim().length > 0;
  const blank = s.items.length === 0 && !(s.title ?? "").trim();
  if (!was || !blank || s.aside) return s;
  if (s.builder?.door === "new") return s; // New recipe is empty by design: the template stays
  // DT379: the message about the plate before goes with the plate it stood on; one written just now stays
  if (s.oldPlate && s.oldPlate.at === prev.oldPlate?.at) s = { ...s, oldPlate: undefined };
  if (s.steps === undefined && s.makes === undefined && s.platePhoto === undefined && s.builder === undefined && s.draftId === undefined && s.ofMeal === undefined) return s;
  return { ...s, steps: undefined, makes: undefined, ...(byHand || !prev.items.length ? {} : { platePhoto: undefined }), builder: undefined, draftId: undefined, ofMeal: undefined };
}

// A draft is private: never shared, never shown to a coach or members, not counted as made or saved (AC6)
export const notDraft = <T extends { draft?: boolean }>(m: T) => !m.draft;
