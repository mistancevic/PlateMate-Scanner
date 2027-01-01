// DT379 (0.4.14, board Stories332; Coach Milan, Go 15 December 2026, 16:46; product model 3.4, R11): one plate at a time, and
// no screen in its way. What I put on the Plate from elsewhere starts a plate of its own at once; the meal that was there is
// in Recipes, with no second copy, and Chef Mealan's message says so (DT401, 0.4.28: two short lines, and Undo after + New). Put them together brings it back
// with the new thing next to it. Plain state in, state out, so the unit tests read it without a screen.
import type { Ingredient, Meal, PilotState } from "./pilot";
import { aggregate, servingsOf } from "./pilot";
import { EMPTY_PLATE, plateOldOf, plateSince, snapOf, swapOut, withSnap, type PlateSnap } from "./cooking";
import { autoTitleOf, hasPlateSteps, plateChanged, syncDraft } from "./plateRecipe";
import { recipeHasPhotos, recipePhotosOf, withRecipePhotos } from "./photos";
import { ownPhotosOf } from "./covers";
import { dishKey } from "./dishKey";
import { itemToOpt } from "./parts";
import { w } from "./words";
import { forOne, portionsOn, saidPortions } from "./forMany";

// what brought the new plate: a dish (a recipe, a meal, the chat's idea, a photo's foods), New recipe, a recipe opened to
// edit, or a meal to fill in (nothing new is on the Plate yet)
// new: + New, or New plate under a long press on Plate (DT401)
export type Did = "dish" | "newRecipe" | "edit" | "slot" | "new";
// the meal the plate was in when the new one started
export type InMeal = { name: string; date: string; how: "planned" | "eaten" };
export type Say = { did: Did; dish?: string; name: string; draft: boolean; kept: boolean; meal?: InMeal & { kcal: number; protein: number } };
export type KeptPlate = { id: string; title: string; kind: "photo" | "recipe" | "new"; made: boolean; back: PlateSnap & { recipeId?: string | null };
  // DT379: the message; join: what Put them together puts next to my foods; settled: the Plate has settled the new foods'
  // amounts (eggs as whole eggs), so a change from here on is mine; at: when it was written, which tells one message from the next
  say?: Say; join?: Ingredient[]; settled?: true; at?: string };

const named = (s: Pick<PilotState, "title">) => (s.title && s.title !== "DaaM" ? s.title.trim() : "");
const foodWord = (i: Ingredient) => i.food.name.split(",")[0].trim();
// a plate with no name: its foods; from three on, the first two and a count (Chicken breast, Rice and 3 more)
export const nameOfFoods = (items: Ingredient[]) => (items.length <= 2 ? autoTitleOf(items) : w("plate.shortName", { a: foodWord(items[0]), b: foodWord(items[1]), n: items.length - 2 }));
// a name over 30 characters is cut at a word, with …
export const NAME_MAX = 30;
export function cutName(t: string): string {
  if (t.length <= NAME_MAX) return t;
  const head = t.slice(0, NAME_MAX + 1), at = head.lastIndexOf(" ");
  return `${(at > 0 ? head.slice(0, at) : t.slice(0, NAME_MAX)).replace(/[\s,&]+$/, "")}…`;
}
const gramsOf = (items: Ingredient[]) => items.reduce((n, i) => n + i.grams, 0);
const sameFoods = (a: Ingredient[], b: Ingredient[]) => a.length === b.length && a.every((x, i) => x.food.id === b[i].food.id && Math.round(x.grams) === Math.round(b[i].grams));
// the plate is this dish as the recipe has it, at any size: the same foods, each by the same factor (3 percent, for whole eggs)
export function isDishAsIs(items: Ingredient[], of: Ingredient[]): boolean {
  if (!items.length || items.length !== of.length) return false;
  const total = gramsOf(items), whole = gramsOf(of);
  if (total <= 0 || whole <= 0) return false;
  const k = total / whole;
  return items.every((x, i) => x.food.id === of[i].food.id && Math.abs(x.grams - of[i].grams * k) <= Math.max(1, of[i].grams * k * 0.03));
}
const mine = (m: Meal) => !m.from && !m.memberOf;
// as recipeBuilder.ts marks a recipe with the plate it was made from (plateSigOf there; that file reads this one)
const foodsSigOf = (items: Ingredient[]) => items.filter((i) => i.grams > 0).map((i) => `${i.food.id}:${Math.round(i.grams)}`).join("|");

// ---- B191 (0.4.43, board Stories362; Coach Milan, Go 1 January 2027, 00:40): my photo belongs to my meal. It goes where the meal
// goes, and it leaves only when I remove it. The plan holds foods and no photo, so the photo lies with the meal's item in my recipes.
const isPic = (x: unknown): x is string => typeof x === "string" && x.startsWith("data:");
// the photo on the plate: its own, or the one it was read from (also one that joined it); never a plate I was only looking at
export const myPhoto = (s: Pick<PilotState, "platePhoto" | "photo">): string | null => (isPic(s.platePhoto) ? s.platePhoto : s.photo && s.photo.who !== "idea" && isPic(s.photo.image) ? s.photo.image : null);
// my meal with this name and these foods, with no steps; one that has a photo of mine first
export function itemOf(meals: Meal[], x: Pick<Meal, "title" | "items">): Meal | null {
  const key = dishKey(x), all = meals.filter((m) => mine(m) && !m.steps?.length && dishKey(m) === key);
  return all.find((m) => ownPhotosOf(m).length > 0) ?? all[0] ?? null;
}
// photos it has on another phone, not here yet: nothing is written over them
const loading = (m: Meal) => recipeHasPhotos(m) && !recipePhotosOf(m).length;
const picInto = (m: Meal, ph: string): Meal => { const had = recipePhotosOf(m); return had.includes(ph) ? m : { ...m, ...withRecipePhotos(ownPhotosOf(m).length ? [...had, ph] : [ph, ...had]) }; };
// a photo that is stored nowhere but on the plate
const onlyHere = (s: PilotState) => { const ph = myPhoto(s); return !!ph && !s.meals.some((m) => recipePhotosOf(m).includes(ph)) && !s.feedback.some((f) => f.photo === ph || f.photos?.includes(ph)); };

// The item of my recipes this plate is already, with nothing to write: a recipe of mine as it stands, a meal opened from Recipes
// and not changed, or a dish I ate and only looked at
export function plateStands(s: PilotState): { id: string; title: string; draft: boolean } | null {
  const items = s.items, own = ownOf(s);
  if (own) return { id: own.id, title: own.title, draft: !!own.draft };
  if (s.ofMeal?.dish && s.ofMeal.dish === dishKey({ title: titleNow(s), items }) && asLastEaten(s)) return { id: "", title: titleNow(s), draft: false };
  const title = titleNow(s), auto = autoTitleOf(items);
  const dishId = items[0]?.dish?.id, dish = dishId && items.every((i) => i.dish?.id === dishId) ? s.meals.find((m) => m.id === dishId && mine(m)) : undefined;
  if (s.builder?.door === "edit" && plateChanged(s, auto)) return null;
  const found = (dish && (!named(s) || named(s) === dish.title) && isDishAsIs(items, dish.items) ? dish : undefined)
    ?? s.meals.find((m) => mine(m) && (m.title === title || m.title === auto || m.id === s.fromRecipe || m.id === s.savedPlate?.id || m.id === s.photo?.saved || m.id === s.builder?.recipeId) && sameFoods(m.items, items) && (!hasPlateSteps(s) || (m.steps?.length ?? 0) > 0))
    ?? (s.fromRecipe ? s.meals.find((m) => m.id === s.fromRecipe && mine(m) && isDishAsIs(items, m.items)) : undefined);
  // DT356: a number of portions I said is part of the meal: an item with the same foods and another number is not this plate as it
  // stands. The recipe I made from this very plate holds it, whatever it makes by now
  const said = saidPortions(s);
  if (found && said !== null && said !== servingsOf(found) && found.fromPlate !== foodsSigOf(items) && !(said === 1 && !found.makes)) return null;
  return found ? { id: found.id, title: found.title, draft: !!found.draft } : null;
}
const titleNow = (s: Pick<PilotState, "title" | "items">) => named(s) || autoTitleOf(s.items);
// the meal of my recipes with no steps that this plate was opened from: what I change here goes into it (DT401)
const ownOf = (s: PilotState) => (s.ofMeal?.id && !s.items.some((i) => i.dish) ? s.meals.find((m) => m.id === s.ofMeal!.id && mine(m) && !(m.steps?.length)) : undefined);
// the foods and amounts of a meal I ate, or took out of its slot
const asLastEaten = (s: PilotState) => s.feedback.some((f) => (f.status === "eaten" || f.status === "not-used") && f.meal?.items && dishKey(f.meal) === s.ofMeal!.dish && (f.meal.for ?? 1) === portionsOn(s) && sameFoods(f.meal.items, forOne(s.items, portionsOn(s))));
// what the plate holds beside its foods: optional foods in their parts, a part left out (0.4.5 and before), and the herbs and spices
// that are not counted. They go into the meal with its foods, so it opens as I left it (DT401)
export function besideOf(s: Pick<PilotState, "optional" | "leftOut" | "cooking">): Pick<Meal, "optional" | "cooking"> {
  const opt = [...(s.optional ?? []), ...(s.leftOut ?? []).flatMap((l) => l.items.map((i) => ({ ...itemToOpt(i), part: i.part ?? l.part })))]
    .map((o) => ({ name: o.name, written: o.written ?? "", ...(o.note ? { note: o.note } : {}), grams: o.grams, food: o.food, ...(o.part ? { part: o.part } : {}) }));
  return { ...(opt.length ? { optional: opt } : {}), ...(s.cooking?.length ? { cooking: s.cooking } : {}) };
}
function intoOwn(s: PilotState, own: Meal): PilotState {
  const total = aggregate(s.items).weight; if (!(total > 0)) return s;
  // DT356: my number goes into the meal too; a plate nobody said a number for leaves the item's own count alone
  const said = saidPortions(s), makes = said === null ? own.makes : said > 1 ? { n: said, unit: own.makes?.unit || "portions", by: "plate" as const } : undefined;
  const n = makes && makes.n >= 1 ? makes.n : 1, had = recipePhotosOf(own), title = titleNow(s);
  const items = structuredClone(s.items).map((i) => ({ ...i, est: undefined }));
  // B191: a photo the plate was read from again goes into it too, behind the cover it has
  const ph = myPhoto(s), pic = !ph || had.includes(ph) || loading(own) ? {} : withRecipePhotos(ph === s.platePhoto || !ownPhotosOf(own).length ? [ph, ...had] : [...had, ph]);
  const beside = besideOf(s), optSig = (x: Pick<Meal, "optional" | "cooking">) => JSON.stringify([(x.optional ?? []).map((o) => [o.name, Math.round(o.grams), o.part ?? ""]), x.cooking ?? []]), partSig = (xs: Ingredient[]) => xs.map((i) => i.part ?? "").join("|");
  if (sameFoods(own.items, items) && own.title === title && !Object.keys(pic).length && optSig(own) === optSig(beside) && partSig(own.items) === partSig(items) && (said === null || (own.makes?.n ?? 1) === said)) return s;
  return { ...s, meals: s.meals.map((m) => (m.id === own.id ? { ...m, title, items, optional: beside.optional, cooking: beside.cooking, makes, portion: n > 1 ? Math.min(total, Math.max(1, Math.round(total / n))) : total, ...pic } : m)) };
}

// The meal on the Plate goes into Recipes, with no second copy: into its own item, or it is a recipe of mine as it stands; else a new
// item with everything the plate holds (draft: what an app of 0.4.27 on another phone reads as a Draft). A plate whose foods have no
// grams cannot be an item (an item has a weight): it is put aside, and shows in Recipes from there, so nothing is lost
export function keepPlate(s0: PilotState, now: string, newId: () => string, apart = false): { state: PilotState; id: string; title: string; draft: boolean; made: boolean; kept: boolean } {
  const s1 = syncDraft(s0, now, newId, autoTitleOf(s0.items)), mineNow = ownOf(s1), s = mineNow ? intoOwn(s1, mineNow) : s1, items = s.items;
  const own = s.draftId ? s.meals.find((m) => m.id === s.draftId && m.draft) : undefined;
  if (own && !items.some((i) => i.dish)) return { state: s, id: own.id, title: own.title, draft: true, made: false, kept: true };
  const title = titleNow(s), auto = autoTitleOf(items);
  const changed = s.builder?.door === "edit" && plateChanged(s, auto);
  const found = apart ? null : plateStands(s);
  // B191: it is a recipe of mine as it stands, and my photo is only on the plate: the recipe gets it. Not the recipe made from this very
  // plate (begun before it): it had the photo, so one it has no more I took out myself. A dish I ate has no item yet: it gets one, with the photo
  const at = found?.id ? s.meals.find((m) => m.id === found.id) : undefined, pic = found && onlyHere(s) ? myPhoto(s) : null;
  if (found && pic && at && !loading(at)) return { state: at.fromPlate === foodsSigOf(items) && !((s.plateAt ?? "") > at.savedAt) ? s : { ...s, meals: s.meals.map((m) => (m.id === at.id ? picInto(m, pic) : m)) }, ...found, made: false, kept: true };
  if (found && !pic) return { state: s, ...found, made: false, kept: true };
  const total = aggregate(items).weight, id = newId();
  if (!(total > 0)) return { state: { ...s, later: [{ id, at: now, kind: "plate" as const, plate: snapOf(s) }, ...(s.later ?? [])] }, id, title, draft: false, made: false, kept: true };
  const many = portionsOn(s), makes = many > 1 ? { n: many, unit: "portions", by: "plate" as const } : s.makes && s.makes.n >= 1 ? { n: Math.round(s.makes.n), unit: s.makes.unit || "portions" } : undefined;
  const ph = s.photo && s.photo.who !== "idea" ? s.photo.image : undefined; // B191: one that joined the plate too
  const photos = [s.platePhoto, ph].filter((x): x is string => !!x);
  const base = changed ? s.meals.find((m) => m.id === s.builder!.recipeId) : undefined;
  const meal: Meal = { id, title, items: structuredClone(items).map((i) => ({ ...i, est: undefined })), portion: makes ? Math.min(total, Math.max(1, Math.round(total / makes.n))) : total, savedAt: now,
    steps: (s.steps ?? []).map((x) => x.trim()).filter(Boolean), ...(makes ? { makes } : {}), ...besideOf(s), ...(photos.length ? withRecipePhotos(photos) : {}), ...(base ? { basedOn: { id: base.id, title: base.title } } : {}), draft: true };
  return { state: { ...s, meals: [meal, ...s.meals] }, id, title, draft: true, made: true, kept: true };
}

// A new plate starts: with foods on the Plate the plate before is kept and the message is written; the Plate is then empty
// for what comes. With nothing on the Plate nothing is asked and nothing is said (AC9); an empty Recipe builder nobody wrote in
// gives way
export function startNew(s0: PilotState, x: { did: Did; dish?: string; join?: Ingredient[]; meal?: InMeal | null; recipeId?: string | null; kind?: KeptPlate["kind"]; quiet?: boolean; now: string; newId: () => string }): PilotState {
  // a cook in view goes aside first: the Plate that counts here is my own
  const s1 = s0.cook?.inView ? swapOut(s0) : s0;
  if (!s1.items.length) {
    const blank = !named(s1) && !hasPlateSteps(s1) && !s1.platePhoto;
    // DT401: + New on a Plate with no food opens an empty one: a title alone is no meal. A photo with no foods yet comes back with Undo
    if (x.did === "new" && (s1.photo || s1.platePhoto)) return { ...withSnap(s1, EMPTY_PLATE), oldPlate: { id: x.newId(), title: "", kind: "new", made: false, back: snapOf(s1), at: x.now, say: { did: "new", name: "", draft: false, kept: false } } };
    if (x.did === "new") return { ...withSnap(s1, EMPTY_PLATE), oldPlate: undefined };
    return { ...s1, oldPlate: undefined, ...(blank ? { steps: undefined, makes: undefined, builder: undefined, draftId: undefined } : {}) };
  }
  // DT386 (0.4.21, model 3.11), DT401 (0.4.28): a meal that stands in a slot, planned or eaten, stays in its slot, and Recipes finds it
  // there: no copy of it is made, so nothing is said
  if (x.meal) return { ...withSnap(photoStays(s1, x), EMPTY_PLATE), oldPlate: undefined };
  // a meal I ate and only looked at was never mine to keep here: it stands in its day, and nothing is said
  if (x.did !== "new" && s1.ofMeal?.dish && s1.ofMeal.dish === dishKey({ title: titleNow(s1), items: s1.items }) && asLastEaten(s1) && !onlyHere(s1)) return { ...withSnap(s1, EMPTY_PLATE), oldPlate: undefined };
  const k = keepPlate(s1, x.now, x.newId);
  const { recorded: _r, plannedAt: _p, plateAsked: _a, ...back } = snapOf(k.state);
  const say: Say = { did: x.did, ...(x.dish ? { dish: x.kind === "new" ? x.dish : cutName(x.dish) } : {}), name: cutName(k.title), draft: k.draft, kept: k.kept };
  return { ...withSnap(k.state, EMPTY_PLATE), oldPlate: { id: k.id, title: k.title, kind: x.kind ?? "recipe", made: k.made, back: { ...back, recipeId: x.recipeId ?? null }, at: x.now, say,
    ...(x.join?.length ? { join: structuredClone(x.join) } : {}) } };
}

// the plan holds foods and no photo, and a meal logged with the pencil has none yet: a photo I put on the Plate goes with the meal,
// into what I ate, or for a planned meal into an item of my recipes with its name and foods (one tile, mealsOfMine.ts)
function photoStays(s: PilotState, x: { now: string; newId: () => string }): PilotState {
  const ph = s.platePhoto ?? (s.photo && s.photo.who !== "idea" ? s.photo.image : undefined); if (!ph) return s;
  const id = s.recorded?.cardId;
  if (id) return s.feedback.some((f) => f.id === id && !f.photo && !f.photos?.length) ? { ...s, feedback: s.feedback.map((f) => (f.id === id ? { ...f, photo: ph, photos: [ph] } : f)) } : s;
  if (s.meals.some((m) => recipePhotosOf(m).includes(ph))) return s;
  // B191: my item with this name and these foods gets it, so there is no second one
  const own = itemOf(s.meals, { title: titleNow(s), items: s.items });
  return own && isPic(ph) && !loading(own) ? { ...s, meals: s.meals.map((m) => (m.id === own.id ? picInto(m, ph) : m)) } : keepPlate(s, x.now, x.newId, true).state;
}

// after + New: Undo brings the meal back on the Plate as it was, and takes out the item this made, unless I changed it since
export const canUndoNew = (o: PilotState["oldPlate"]) => o?.say?.did === "new";
export function undoNew(s: PilotState): PilotState {
  const o = s.oldPlate; if (!o || !canUndoNew(o)) return s;
  const { recipeId: _r, ...back } = o.back;
  const copy = o.made ? s.meals.find((m) => m.id === o.id) : undefined, untouched = !!copy?.draft && copy.title === o.title && sameFoods(copy.items, back.items ?? []);
  const later = (s.later ?? []).filter((x) => x.id !== o.id);
  return { ...withSnap(s, back), oldPlate: undefined, meals: untouched ? s.meals.filter((m) => m.id !== o.id) : s.meals, ...(s.later ? { later } : {}) };
}

export const canTogether = (o: PilotState["oldPlate"]) => !!o?.say && !!o.join?.length && !o.say.meal;
// Put them together: my plate is back with the new thing next to it, and the Draft this made is gone from My recipes. A Draft
// I changed since, or any recipe that was there before, stays
export function together(s: PilotState): PilotState {
  const o = s.oldPlate; if (!o || !canTogether(o)) return s;
  const { recipeId: _r, ...back } = o.back, mineNow = back.items ?? [];
  const copy = o.made ? s.meals.find((m) => m.id === o.id) : undefined;
  const untouched = !!copy?.draft && copy.title === o.title && sameFoods(copy.items, mineNow);
  // DT386: the new thing is a meal of the plan: my foods go into that meal, in its slot
  if (s.plannedAt?.open) return { ...s, items: [...s.items, ...structuredClone(mineNow).map((i) => (s.items.some((y) => y.id === i.id) ? { ...i, id: `${i.id}-2` } : i))], portion: null, oldPlate: undefined, meals: untouched ? s.meals.filter((m) => m.id !== o.id) : s.meals };
  const n: PilotState = { ...withSnap(s, back), items: [...structuredClone(mineNow), ...structuredClone(o.join!)], portion: null, oldPlate: undefined, meals: untouched ? s.meals.filter((m) => m.id !== o.id) : s.meals };
  // it is one plate I just changed: no line about a plate from earlier
  const at = plateSince(n); return at ? { ...n, plateAsked: at.toISOString() } : n;
}

// ---- preparing a recipe does not touch my plate (AC8) ----
// Prepare it on a recipe: my plate is set aside in the state, at once and in one write, so it survives the app being closed at any
// moment; the cook takes it as its free Plate (cooking.ts, startCook) and gives it back when it closes or is recorded
export function setAside(s0: PilotState, x: { recipeId?: string | null; back?: string }): PilotState {
  const s = s0.cook?.inView ? swapOut(s0) : s0;
  if (s.aside) return { ...withSnap(s, EMPTY_PLATE), aside: { ...s.aside, back: x.back } };
  // an empty Plate with a meal chosen first: the meal is for what is prepared now, as it always was
  if (!s.items.length) { const { pick, ...rest } = snapOf(s); return { ...withSnap(s, { ...EMPTY_PLATE, pick }), aside: { plate: rest, recipeId: null, ...(x.back ? { back: x.back } : {}) } }; }
  return { ...withSnap(s, EMPTY_PLATE), aside: { plate: snapOf(s), recipeId: x.recipeId ?? null, ...(x.back ? { back: x.back } : {}) } };
}
// the cook never began (the app was closed in between, or I went elsewhere): my plate is back
export const bringBack = (s: PilotState): PilotState => (s.aside ? { ...withSnap(s, s.aside.plate), aside: undefined } : s);

// ---- what ends a line or the card ----
const foodSig = (s: PilotState) => `${s.items.map((i) => `${i.id}:${i.food.id}:${Math.round(i.grams)}`).join("|")}~${portionsOn(s)}`;
const idSig = (s: PilotState) => s.items.map((i) => `${i.id}:${i.food.id}`).join("|");
const mealSig = (s: PilotState) => `${s.pick ?? ""}~${s.recorded?.cardId ?? ""}~${s.plannedAt ? `${s.plannedAt.date}/${s.plannedAt.slotId}` : ""}`;
export function endNotes(prev: PilotState, s0: PilotState): PilotState {
  let s = s0;
  if (s === prev || s.cook?.inView || prev.cook?.inView || s.aside || prev.aside || !s.items.length) return s;
  const moved = foodSig(prev) !== foodSig(s) || mealSig(prev) !== mealSig(s);
  // a plate from earlier: I changed a food or chose its meal, so the line goes and does not come back for this plate (AC3, AC4)
  if (prev.items.length && prev.plateAt === s.plateAt) {
    const was = plateSince(prev)?.toISOString(), at = plateSince(s)?.toISOString();
    if (at && ((moved && plateOldOf(prev)) || (was !== at && prev.plateAsked === was && !!was)) && s.plateAsked !== at) s = { ...s, plateAsked: at };
  }
  // DT401: the line after + New goes with the first food of the new meal
  if (s.oldPlate && s.oldPlate.at === prev.oldPlate?.at && canUndoNew(s.oldPlate) && moved) return { ...s, oldPlate: undefined };
  // the message with Put them together goes with the first change of mine (AC10b)
  const o = s.oldPlate;
  if (o && o.at === prev.oldPlate?.at && o.say?.did === "dish" && !prev.openRecipe && prev.photo?.view !== "read") {
    const settling = !o.settled && idSig(prev) === idSig(s) && mealSig(prev) === mealSig(s) && prev.title === s.title;
    if ((moved || prev.title !== s.title) && !settling) s = { ...s, oldPlate: undefined };
  }
  return s;
}

// ---- the words ----
// DT401 (0.4.28; Coach Milan, 27 December, 19:00): the line starts with what I did, then where the meal is
export function sayLine(o: NonNullable<PilotState["oldPlate"]>): string {
  const x = o.say!;
  if (x.did === "new" || x.did === "slot") return x.kept ? w("plate.startedNew") : w("plate.startedNewBare");
  return w("plate.putAnother");
}
