// DT385 (0.4.20, board Stories340; Coach Milan, Go 21 December 2026, 17:08; product model 3.10): one builder, two places.
// The Plate crafts a meal: its foods, their numbers and the Plan, no steps. Recipe builder is a screen of its own in Recipes:
// Foods, Steps, Makes. It crafts a recipe and saves by itself; Done leaves; my plate does not move.
//
// How it is kept: the builder has a place of its own in the state, next to the Plate's. While Recipe builder is open its
// recipe's plate is in the Plate's fields (so the foods list, Add foods, the PD card and the steps work as they always did)
// and my plate waits in rb.plate, untouched. Leaving Recipe builder puts my plate back in one write. This is the swap the cook
// uses (cooking.ts), so a phone that closes in between opens with both as they were.
// Plain state in, state out, so the unit tests read it without a screen.
import { besideOf, itemOf } from "./onePlate";
import { portionsOn } from "./forMany";
import type { Ingredient, Meal, PilotState } from "./pilot";
import { aggregate } from "./pilot";
import { EMPTY_PLATE, snapOf, withSnap, swapOut, type PlateSnap } from "./cooking";
import { autoTitleOf, hasPlateSteps, plateChanged, plateOfRecipe, recipeOfPlate, sameRecipe, syncDraft, type Builder } from "./plateRecipe";
import { foodsChanged } from "./recipeChange";
import { dishNameFor, newNameFor } from "./recipeDiff";
import { recipeHasPhotos, recipePhotosOf, withRecipePhotos } from "./photos";
import { dishKey } from "./dishKey";
import { closeUsed, followParts } from "./homeVersion";
import { anotherDish, contentOf, sameContent, withBefore, withContent } from "./recipeCorrect";

// rb: Recipe builder is open; plate: my plate, waiting. rbBack: what Recipe builder holds while it is not open (an overlay such
// as Chef Mealan or the menu, or a reload on another screen): the recipe it had open, or, when that recipe has no food yet and
// so is not in My recipes, the builder's plate itself, so nothing typed is lost.
export type Rb = { plate: PlateSnap; at: string };
export type RbBack = { id?: string; own?: boolean; was?: Ingredient[]; open?: Builder["open"]; snap?: PlateSnap; at: string };

const weightOf = (its: Ingredient[]) => its.reduce((n, i) => n + (i.grams > 0 ? i.grams : 0), 0);
const foodIds = (its: Ingredient[]) => its.filter((i) => i.grams > 0).map((i) => i.food.id).sort().join("|");
// a food swapped, removed or added; an amount is not
export const foodsDiffer = (a: Ingredient[], b: Ingredient[]) => foodIds(a) !== foodIds(b);
const hasContent = (s: Pick<PilotState, "items" | "title" | "steps" | "platePhoto">) => s.items.length > 0 || !!(s.title ?? "").trim() || hasPlateSteps(s) || !!s.platePhoto;

// ---- Makes, the Chef's count (R10; model 3.10, the row Table) ----
// total weight over a usual serving for the kind of dish, calculated, no AI; at least 1. A dessert's serving is smaller.
export const USUAL_SERVING = { meal: 400, dessert: 150 } as const;
export function chefCount(items: Ingredient[], kind?: string): number {
  const g = aggregate(items.filter((i) => i.grams > 0 && !i.season)).weight;
  return Math.max(1, Math.round(g / (kind === "dessert" ? USUAL_SERVING.dessert : USUAL_SERVING.meal)));
}
// the count follows the foods while it is the Chef's; a count I set stays mine. A recipe with no count yet gets the Chef's at
// its first food. A count stored before 0.4.20 has no mark and so is mine (Your count).
export function withChefCount(s: PilotState, kind?: string): PilotState {
  const foods = s.items.some((i) => i.grams > 0);
  if (!foods) return s.makes?.by === "chef" ? { ...s, makes: undefined } : s;
  if (s.makes && s.makes.n >= 1 && s.makes.by !== "chef") return s;
  // DT402 (0.4.33, AC7): the raw foods weigh more than the plate did, and it still makes as many as before
  const n = s.home?.at === "used" && s.home.n ? s.home.n : chefCount(s.items, kind);
  return s.makes?.by === "chef" && s.makes.n === n ? s : { ...s, makes: { n, unit: s.makes?.unit || "portions", by: "chef" } };
}
export const isChefCount = (m: { makes?: { by?: string } } | undefined) => m?.makes?.by === "chef";

// ---- open and leave ----
const foodsOnly = (its: Ingredient[]) => its.filter((i) => i.grams > 0).map((i) => ({ id: i.id, food: { id: i.food.id, name: i.food.name }, grams: i.grams, locked: i.locked })) as unknown as Ingredient[];
// Recipe builder opens on a recipe (Edit recipe, Prep steps, Write my own, Draft the steps, Add steps ›), on a new one, or on my
// plate (Make a recipe ›: a copy). My plate waits in rb.plate; a cook in view goes aside first. Already open: the recipe there is
// saved already, so it gives way and my plate keeps waiting.
export function openRb(s0: PilotState, m: Meal, b: Builder, x: { now: string; newId: () => string }): PilotState {
  const s1 = s0.cook?.inView ? swapOut(s0) : s0;
  const waiting = s1.rb ? s1.rb.plate : snapOf(s1);
  const base = withSnap(s1.rb ? saveRb(s1, x.now, x.newId) : s1, EMPTY_PLATE);
  // a recipe of mine opened by its card: it is the one Recipe builder saves into; a Draft of mine changes in place
  const b2: Builder = m.id && !b.recipeId ? { ...b, recipeId: m.id, ...(m.draft ? { own: true } : {}) } : m.draft && b.recipeId === m.id ? { ...b, own: true } : b;
  const b3: Builder = m.id && m.items.length ? { ...b2, ...(b2.was ? {} : { was: foodsOnly(m.items) }), ...(b2.own || b2.open ? {} : { open: openOf(m) }) } : b2;
  const n = plateOfRecipe(base, m, b3, x.newId);
  // the herbs of Chef Mealan's dish (for cooking, not counted) are part of the recipe: shown here, and named to him for the steps
  const herbs = m.cooking?.length ? { cooking: [...m.cooking], cookingFor: n.items.map((i) => i.food.id) } : {};
  return { ...n, ...herbs, draftId: undefined, rb: { plate: waiting, at: x.now }, rbBack: undefined };
}
// Make a recipe ›: the plate's name, photo, foods and amounts, the first step open. A copy: the plate is not moved or changed
// home (DT402, 0.4.33): Chef Mealan is asked for a home version, once, as Recipe builder opens
export function openRbFromPlate(s: PilotState, x: { now: string; newId: () => string; name: string; chef?: Pick<Meal, "kitchen" | "byChef">; home?: { ate: boolean } }): PilotState {
  const n = rbFromPlate(s, x);
  return x.home ? { ...n, home: { at: "ask", ...(x.home.ate ? { ate: true as const } : {}) } } : n;
}
function rbFromPlate(s: PilotState, x: { now: string; newId: () => string; name: string; chef?: Pick<Meal, "kitchen" | "byChef"> }): PilotState {
  const items = structuredClone(s.items).filter((i) => i.grams > 0).map((i) => ({ ...i, est: undefined, locked: false, dish: undefined }));
  const photo = s.platePhoto ?? (s.photo && s.photo.who !== "idea" && !s.photo.image.startsWith("pf:") ? s.photo.image : undefined);
  // a photo of one portion already said how many the plate makes (B152, 0.3.216): that count goes with the recipe, as Save it
  // kept it until 0.4.19; it is no guess from the weight, so it stays until I change it
  // DT356 (0.4.38, AC7): the number I said on the Plate goes with it before that, as Your count; at 1 the recipe starts at Chef Mealan's
  const many = portionsOn(s), part = many > 1 ? { n: many } : s.photo?.joined ? s.photo.part : undefined;
  const m = { id: "", title: x.name, items, portion: 0, savedAt: "", steps: [], ...besideOf(s), ...(part && part.n >= 1 ? { makes: { n: part.n, unit: "portions" } } : {}), ...(photo ? { photo, photos: [photo] } : {}) } as unknown as Meal;
  // DT401 (0.4.28, AC7): the meal and its recipe are one tile. A meal of my recipes with no steps grows into the recipe, in place; a
  // meal I ate or have on the Plate gives the recipe its key, and what I ate until now stays my history (at, src/carry.ts)
  const dish = { key: dishKey({ title: x.name, items }), title: x.name, n: 0 }, from = plateSigOf(s);
  // B191 (AC4): a meal in a slot that is in my recipes too grows there, so there is one item and not two
  const own = !items.length ? undefined : s.ofMeal?.id ? s.meals.find((y) => y.id === s.ofMeal!.id && !y.from && !y.memberOf && !y.steps?.length) : s.plannedAt && !s.items.some((i) => i.dish) ? itemOf(s.meals, { title: x.name, items }) ?? undefined : undefined;
  if (own) {
    const mk = many > 1 ? { n: many, unit: own.makes?.unit || "portions" } : own.makes?.by === "plate" ? undefined : own.makes;
    const total = weightOf(items), of = mk?.n && mk.n > 1 ? mk.n : 1, grown: Meal = { ...own, makes: mk, title: x.name, items: structuredClone(items), portion: of > 1 ? Math.min(total, Math.max(1, Math.round(total / of))) : total, fromPlate: from, fromMeal: own.fromMeal ?? { key: dish.key, title: dish.title, at: x.now }, ...(photo && photo.startsWith("data:") && !recipePhotosOf(own).includes(photo) ? withRecipePhotos([photo, ...recipePhotosOf(own)]) : {}) };
    const s2 = { ...s, ...(s.ofMeal ? { ofMeal: { dish: dish.key, ...(s.ofMeal.out ? { out: s.ofMeal.out } : {}) } } : {}), meals: s.meals.map((y) => (y.id === own.id ? grown : y)) };
    return saveRb(openRb(s2, grown, { door: "plate", recipeId: own.id, own: true, from, step: true }, x), x.now, x.newId);
  }
  // the tap on Make a recipe › is the ask: the recipe is in My recipes at once
  const n = saveRb(openRb(s, m, { door: "plate", from, step: true, dish }, x), x.now, x.newId), id = n.builder?.recipeId;
  // a dinner Chef Mealan made keeps his kitchen and who made it, as How was it? keeps them
  return x.chef && id ? { ...n, meals: n.meals.map((y) => (y.id === id ? { ...y, ...x.chef } : y)) } : n;
}
// the plate a recipe was made from, by its foods: the Recipe row then says it is in My recipes
export const plateSigOf = (s: Pick<PilotState, "items">) => s.items.filter((i) => i.grams > 0).map((i) => `${i.food.id}:${Math.round(i.grams)}`).join("|");
// The recipe made from this plate, while the plate still is what it was made from
export function recipeFromPlate(s: PilotState): Meal | null {
  const sig = plateSigOf(s); if (!sig) return null;
  return s.meals.find((m) => m.fromPlate === sig && !m.from && !m.memberOf) ?? null;
}

// Save by itself (AC2). Nothing is kept while the recipe has no food (a recipe's portion would be 0). A recipe made here, or
// from my plate, is written in place. A recipe of mine opened to edit (R4, model 3.12, DT397): a correction changes it in place, and
// what it was before today stays with it; a main food swapped or taken out makes a new recipe and the one I opened stays as it
// was. The main food back (Undo) puts the change into the one I opened again, and the new one goes.
export function saveRb(s0: PilotState, now: string, newId: () => string): PilotState {
  if (!s0.rb || !s0.builder) return s0;
  const s = withChefCount(s0, kindOf(s0));
  const b = s.builder!, auto = autoTitleOf(s.items);
  const target = b.recipeId ? s.meals.find((m) => m.id === b.recipeId) : undefined;
  if (!target) {
    const id = newId();
    const m = recipeOfPlate(s, { id, savedAt: now, ...(b.dish ? { fromMeal: { key: b.dish.key, title: b.dish.title, ...(b.door === "plate" ? { at: now } : {}) } } : {}), ...(b.door === "plate" && b.from ? { fromPlate: b.from } : {}) } as Meal, auto);
    if (!m) return s;
    if (s.cooking?.length) m.cooking = [...s.cooking];
    return { ...s, meals: [m, ...s.meals], builder: { ...b, recipeId: id, own: true } };
  }
  // DT402 (0.4.33, AC26): a part I renamed in Edit parts takes its time and its steps along; a part with no food left loses them
  const f = s.home?.parts && !s.home.one ? followParts(target.items, s.items, s.home.parts, s.stepParts) : null;
  if (f && (f.parts !== s.home!.parts || f.stepParts !== s.stepParts)) return saveRb({ ...s, home: { ...s.home!, parts: f.parts }, stepParts: f.stepParts }, now, newId);
  const m = recipeOfPlate(typing(s, b), target, auto); if (!m) return s;
  // a herb I took out here goes from the recipe; a list the screen let go of (another food) changes nothing in it
  if (s.cooking && !foodsDiffer(target.items, m.items)) m.cooking = s.cooking.length ? [...s.cooking] : undefined;
  if (!b.own) {
    // a recipe stored by 0.4.19 with changes on the Plate never saved: a copy, never over the recipe (data first)
    const fork = b.copy ? !sameRecipe(target, m) : anotherDish((b.open ?? target).items, m.items);
    if (fork) {
      const id = newId(), taken = s.meals.map((x) => x.title);
      const old = b.open ?? target, given = m.title === old.title, name = !given ? m.title : b.copy ? newNameFor(old.title, target.items, m.items, taken) : dishNameFor(old.title, old.items, m.items, taken);
      return { ...s, title: name, meals: [ownCopy(m, { id, title: name, savedAt: now, basedOn: { id: target.id, title: old.title } }), ...s.meals.map((x) => (x.id === target.id ? asOpened(x, b, s.foods) : x))],
        builder: { ...b, recipeId: id, own: true, forkOf: target.id, copy: undefined, ...(given ? { named: name } : {}) } };
    }
  } else if (b.forkOf && !b.apart) {
    const orig = s.meals.find((x) => x.id === b.forkOf);
    // the name the app gave follows the foods until I change it (beef taken out, then soya added)
    if (orig && b.named && m.title === b.named && b.open && anotherDish(b.open.items, m.items)) {
      const name = dishNameFor(b.open.title, b.open.items, m.items, s.meals.filter((x) => x.id !== target.id).map((x) => x.title));
      if (name !== b.named) return { ...s, title: name, meals: s.meals.map((x) => (x.id === target.id ? stepsFollow(target, { ...m, title: name }) : x)), builder: { ...b, named: name } };
    }
    if (orig && (b.open ? !anotherDish(b.open.items, m.items) : !foodsDiffer(orig.items, m.items))) {
      const back = recipeOfPlate({ ...s, title: s.title === target.title ? orig.title : s.title }, orig, auto);
      if (back) return { ...s, title: back.title, meals: s.meals.filter((x) => x.id !== target.id).map((x) => (x.id === orig.id ? edited(orig, back, now) : x)), builder: { ...b, recipeId: orig.id, own: false, forkOf: undefined, named: undefined } };
    }
  }
  if (sameRecipe(target, m) && picsSig(target) === picsSig(m)) return s;
  // opening a recipe that has no count yet is no change: Chef Mealan's count shows, and is kept with the first change I make
  if (!target.makes && m.makes?.by === "chef" && sameRecipe(target, { ...m, makes: undefined, portion: target.portion }) && picsSig(target) === picsSig(m)) return s;
  return { ...s, meals: s.meals.map((x) => (x.id === target.id ? (b.own ? withSteps(stepsFollow(target, m)) : edited(target, m, now)) : x)) };
}
// DT401: with its first step a meal is a recipe: the mark an app of 0.4.27 shows as Draft goes
const withSteps = (m: Meal): Meal => { if (!m.draft || !m.steps?.length) return m; const { draft: _d, ...rest } = m; void _d; return rest as Meal; };
// a correction written into the recipe I opened; what it was before today stays with it
const edited = (was: Meal, m: Meal, now: string): Meal => withBefore(was, stepsFollow(was, m), now);
// the recipe as Recipe builder opened it: its content, and which photos it had (not said while its photos are still loading)
const photoMark = (x: string) => `${x.length}:${x.slice(-24)}`;
const openOf = (m: Meal): NonNullable<Builder["open"]> => ({ ...contentOf(m), ...(recipeHasPhotos(m) && !recipePhotosOf(m).length ? {} : { pics: recipePhotosOf(m).map((x) => photoMark(x)) }) });
// a food of the recipe whose amount is being typed has no number for a moment: until it has one, the recipe keeps the amount it had
const typing = (s: PilotState, b: Builder): PilotState => {
  if (!b.open || !s.items.some((i) => !(i.grams > 0))) return s;
  const had = new Map(b.open.items.map((i) => [i.food.id, i.grams]));
  return { ...s, items: s.items.map((i) => (!(i.grams > 0) && had.has(i.food.id) ? { ...i, grams: had.get(i.food.id)! } : i)) };
};
// a recipe of its own made from this one: its page, its members, its marks of a cook and its cover drawn by Chef Mealan do not go with it
function ownCopy(m: Meal, x: Pick<Meal, "id" | "title" | "savedAt" | "basedOn">): Meal {
  const { draft: _d, members: _mb, publish: _p, cookedAt: _c, cover: _cv, coverSig: _cs, before: _b, ...rest } = m as Meal & Record<string, unknown>;
  return { ...rest, ...x } as Meal;
}
// Keep both (DT397 AC5): the recipe I opened is as it was, and the corrected one is a recipe of its own, named with its food
export const canKeepBoth = (s: PilotState) => !!s.rb && !!s.builder?.open && !s.builder.own && !!s.builder.recipeId && foodsDiffer(s.builder.open.items, s.items);
export function keepBothRb(s0: PilotState, now: string, newId: () => string): PilotState {
  const s = saveRb(s0, now, newId), b = s.builder, target = b?.recipeId ? s.meals.find((m) => m.id === b.recipeId) : undefined;
  if (!b?.open || !target || b.own || !foodsDiffer(b.open.items, target.items)) return s;
  const id = newId(), name = target.title === b.open.title ? newNameFor(b.open.title, b.open.items, target.items, s.meals.map((x) => x.title)) : target.title;
  return { ...s, title: name, meals: [ownCopy(target, { id, title: name, savedAt: now, basedOn: { id: target.id, title: b.open.title } }), ...s.meals.map((x) => (x.id === target.id ? asOpened(x, b, s.foods) : x))],
    builder: { ...b, recipeId: id, own: true, forkOf: target.id, apart: { title: target.title } } };
}
// its Undo: one recipe again, with the correction in it
export function undoKeepBoth(s: PilotState, now: string, newId: () => string): PilotState {
  const b = s.builder; if (!b?.apart || !b.forkOf || !s.meals.some((m) => m.id === b.forkOf)) return s;
  const own = s.meals.find((m) => m.id === b.recipeId), title = own && s.title === own.title ? b.apart.title : s.title;
  return saveRb({ ...s, title, meals: s.meals.filter((m) => m.id !== b.recipeId), builder: { ...b, recipeId: b.forkOf, own: false, forkOf: undefined, apart: undefined, named: undefined } }, now, newId);
}
// R4: the recipe I opened stays as it was: amounts changed before the food that made a new recipe go with the new one, and the
// one I opened has its own amounts back
// DT397: with all it had: its name, foods, amounts, steps and count, and its own photos
const asOpened = (m: Meal, b: Builder, foods: PilotState["foods"]): Meal => {
  if (!b.open) return amountsAsOpened(m, b.was);
  // a cover added in Recipe builder since then goes with the other recipe; no other photo is touched
  const mine = recipePhotosOf(m), pics = b.open.pics; let n = 0; if (pics) while (n < mine.length && !pics.includes(photoMark(mine[n]))) n++;
  const same = sameContent(b.open, contentOf(m)), back = same ? m : withContent(m, b.open, foods), x: Meal = n ? { ...back, photo: undefined, photos: undefined, ...(mine.length > n ? withRecipePhotos(mine.slice(n)) : {}) } : back;
  if (!x.before || !sameContent(x.before.was, contentOf(x))) return x;
  const { before: _b, ...rest } = x; return rest as Meal;
};
const amountsAsOpened = (m: Meal, was?: Ingredient[]): Meal => {
  if (!was || foodsDiffer(m.items, was)) return m;
  const g = new Map(was.map((i) => [i.id, i])); if (!m.items.every((i) => g.has(i.id))) return m;
  const items = m.items.map((i) => ({ ...i, grams: g.get(i.id)!.grams, locked: g.get(i.id)!.locked })), total = items.reduce((n, i) => n + i.grams, 0);
  return { ...m, items, portion: m.makes ? Math.max(1, Math.round(total / m.makes.n)) : total };
};
// a step's photos changed is a change too, and a tenth of a gram (recipeSig does not hold them)
// DT402 (0.4.33): and the parts of the foods and of the steps, and the home version
const picsSig = (m: Meal) => JSON.stringify([m.items.map((i) => i.part ?? ""), m.stepParts?.some(Boolean) ? m.stepParts : null, m.home ?? null, m.cooking ?? [], m.items.map((i) => Math.round(i.grams * 10)), (m.stepPicMeta ?? []).map((x) => x?.step ?? null), (m.stepPics ?? []).map((x) => (x ? `${x.length}:${x.slice(-24)}` : null))]);
// R4: Update keeps the recipe's other parts; steps written anew drop the marks that belonged to the old ones
const stepsFollow = (was: Meal, now: Meal): Meal => (JSON.stringify(was.steps ?? []) === JSON.stringify(now.steps ?? []) ? now : { ...now, stepMarks: undefined, moves: undefined, stepsFor: undefined });
export const kindOf = (s: PilotState) => (s.builder?.recipeId ? s.meals.find((m) => m.id === s.builder!.recipeId)?.kind : undefined);

// Leaving Recipe builder (Done, another tab, Chef Mealan or the menu over it): the recipe is saved, my plate is back. What the
// builder held stays in rbBack, so Recipe builder can open again where it was.
export function closeRb(s0: PilotState, now: string, newId: () => string): PilotState {
  if (!s0.rb) return s0;
  const s = saveRb(s0, now, newId), b = s.builder;
  const kept = b?.recipeId && s.meals.some((m) => m.id === b.recipeId);
  const back: RbBack | undefined = kept ? { id: b!.recipeId, own: !!b!.own, ...(b!.was && !b!.forkOf ? { was: b!.was, ...(b!.open ? { open: b!.open } : {}) } : {}), at: now } : hasContent(s) ? { snap: snapOf(s), at: now } : undefined;
  return { ...withSnap(s, s.rb!.plate), rb: undefined, rbBack: back };
}
// Done: I am done with it, so a plate or a recipe kept as a Draft by 0.4.19 is a recipe of mine now, as Save to My recipes made it
export function doneRbState(s0: PilotState, now: string, newId: () => string): PilotState {
  const s = closeRb(s0.home ? { ...s0, home: closeUsed(s0.home) } : s0, now, newId), id = s.rbBack?.id;
  return id && s.meals.some((m) => m.id === id && m.draft) ? { ...s, meals: s.meals.map((m) => { if (m.id !== id) return m; const { draft: _d, ...rest } = m; return rest as Meal; }) } : s;
}
// Recipe builder open again where it was (after an overlay or a reload)
export function reopenRb(s: PilotState, x: { now: string; newId: () => string }): PilotState {
  const k = s.rbBack; if (!k || s.rb) return s;
  if (k.snap) { const n = withSnap(s, k.snap); return { ...n, rb: { plate: snapOf(s), at: x.now }, rbBack: undefined }; }
  const m = k.id ? s.meals.find((x) => x.id === k.id) : undefined;
  if (!m) return { ...s, rbBack: undefined };
  return openRb({ ...s, rbBack: undefined }, m, { door: "edit", recipeId: m.id, own: k.own || undefined, ...(k.was ? { was: k.was } : {}), ...(k.open ? { open: k.open } : {}) }, x);
}
// New recipe: a recipe that has no food yet and so is not in My recipes opens again as it was left; else an empty one
export const leftNew = (s: PilotState) => (s.rbBack?.snap ? s.rbBack : null);

// ---- data first: a plate stored by 0.4.19 with steps or as Recipe builder ----
// The Plate has no steps from 0.4.20 on. A plate that is in a meal stays my plate, and its steps go to its recipe in My recipes.
// A plate that was Recipe builder and in no meal opens in Recipe builder, as it was. Nothing is deleted or written over: a recipe
// of mine changed on the Plate and not saved becomes a copy at its first save. Returns the state and whether Recipe builder opens.
export function plateOffSteps(s: PilotState, now: string, newId: () => string): { state: PilotState; open: boolean } {
  if (s.rb || s.cook?.inView) return { state: s, open: false };
  const recipeish = !!s.builder || hasPlateSteps(s) || s.draftId !== undefined || s.makes !== undefined;
  if (!recipeish) return { state: s, open: false };
  const auto = autoTitleOf(s.items), inMeal = !!s.plannedAt || !!s.recorded;
  const edited = s.builder?.door === "edit" && s.builder.recipeId ? s.meals.find((m) => m.id === s.builder!.recipeId) : undefined;
  const changed = !!edited && plateChanged(s, auto);
  if (!inMeal && (s.items.length > 0 || hasContent(s))) {
    // as it was: Recipe builder, with my plate empty, as it was in 0.4.19 while the Plate was Recipe builder
    const synced = edited ? s : syncDraft(s, now, newId, auto);
    const draft = synced.draftId ? synced.meals.find((m) => m.id === synced.draftId) : undefined;
    const b: Builder = edited ? { ...s.builder!, ...(changed ? { copy: true } : {}) } : draft ? { ...(synced.builder ?? { door: "draft" }), recipeId: draft.id, own: true } : { ...(synced.builder ?? { door: "new" }) };
    const n = { ...synced, builder: b, draftId: undefined };
    return { state: { ...n, rb: { plate: { ...EMPTY_PLATE }, at: now }, rbBack: undefined }, open: true };
  }
  // in a meal: the plate stays; its steps are kept in a recipe of mine
  let n = s;
  if (edited && changed) {
    const m = recipeOfPlate(s, { id: newId(), savedAt: now, basedOn: { id: edited.id, title: edited.title } } as Meal, auto);
    if (m) n = { ...s, meals: [{ ...m, title: newNameFor(edited.title, edited.items, m.items, s.meals.map((x) => x.title)) }, ...s.meals] };
  } else if (!edited && hasPlateSteps(s)) n = syncDraft({ ...s, builder: s.builder ?? { door: "draft" } }, now, newId, auto);
  return { state: { ...n, steps: undefined, makes: undefined, builder: undefined, draftId: undefined }, open: false };
}

// B160 (0.3.187): a recipe of mine whose foods or amounts changed since Recipe builder opened it: the foods as they were, for the
// question about the meals eaten from it, asked on the recipe's page. A food changed makes a new recipe (R4): the one I opened
// stays, so there is nothing to ask
export function foodsWere(s: PilotState): { meal: Meal; before: Ingredient[]; changed: boolean } | null {
  const b = s.builder, meal = s.rb && b?.recipeId && b.was && !b.forkOf ? s.meals.find((m) => m.id === b.recipeId) : undefined;
  return meal ? { meal, before: b!.was!, changed: foodsChanged(b!.was!, meal.items) } : null;
}
