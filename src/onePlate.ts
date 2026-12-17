// DT379 (0.4.14, board Stories332; Coach Milan, Go 15 December 2026, 16:46; product model 3.4, R11): one plate at a time, and
// no screen in its way. What I put on the Plate from elsewhere starts a plate of its own at once; the plate that was there is
// kept in My recipes as a Draft, with no second copy, and Chef Mealan's message says so. Put them together brings it back
// with the new thing next to it. Plain state in, state out, so the unit tests read it without a screen.
import type { Ingredient, Meal, PilotState } from "./pilot";
import { aggregate } from "./pilot";
import { EMPTY_PLATE, dayIn, plateOldOf, plateSince, snapOf, swapOut, withSnap, type PlateSnap } from "./cooking";
import { autoTitleOf, hasPlateSteps, plateChanged } from "./plateRecipe";
import { withRecipePhotos } from "./photos";
import { w, mealV, numText, type Val } from "./words";

// what brought the new plate: a dish (a recipe, a meal, the chat's idea, a photo's foods), New recipe, a recipe opened to
// edit, or a meal to fill in (nothing new is on the Plate yet)
export type Did = "dish" | "newRecipe" | "edit" | "slot";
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
  // DT382 (0.4.17): the Plate rounds a recipe's portion to 5 g (Put it on the Plate): up to 3 g is that rounding, not a change
  return items.every((x, i) => x.food.id === of[i].food.id && Math.abs(x.grams - of[i].grams * k) <= Math.max(3, of[i].grams * k * 0.03));
}
const mine = (m: Meal) => !m.from && !m.memberOf;
// DT382 (0.4.17): the name of a new one: the old name with 2, 3 and so on (Lentil soup, 2), never one that is taken
export function nextName(title: string, taken: string[]): string {
  const base = title.replace(/, \d+$/, "").trim() || title;
  let n = 2;
  while (taken.includes(`${base}, ${n}`)) n++;
  return `${base}, ${n}`;
}

// The plate kept in My recipes, with no second copy: its own draft, or a recipe of mine it is as it stands; else a new Draft
// with everything the plate holds. A plate whose foods have no grams cannot be a recipe (a stored recipe has a weight): it
// waits in Saved for later, so nothing is lost
export function keepPlate(s0: PilotState, now: string, newId: () => string): { state: PilotState; id: string; title: string; draft: boolean; made: boolean; kept: boolean } {
  // DT382 (0.4.17): the plate is in My recipes from its first food (src/autoSave.ts, syncPlate): its own, or the recipe of
  // mine it edits, which has every change in it already
  const s = s0, items = s.items;
  const edits = s.builder?.door === "edit" && s.builder.recipeId ? s.meals.find((m) => m.id === s.builder!.recipeId) : undefined;
  if (edits) return { state: s, id: edits.id, title: edits.title, draft: false, made: false, kept: true };
  const own = s.draftId ? s.meals.find((m) => m.id === s.draftId) : undefined;
  if (own) return { state: s, id: own.id, title: own.title, draft: false, made: false, kept: true };
  const title = named(s) || nameOfFoods(items), auto = autoTitleOf(items);
  const dishId = items[0]?.dish?.id, dish = dishId && items.every((i) => i.dish?.id === dishId) ? s.meals.find((m) => m.id === dishId && mine(m)) : undefined;
  const changed = s.builder?.door === "edit" && plateChanged(s, auto);
  const found = changed ? undefined : (dish && (!named(s) || named(s) === dish.title) && isDishAsIs(items, dish.items) ? dish : undefined)
    ?? s.meals.find((m) => mine(m) && (m.title === title || m.title === auto || m.id === s.fromRecipe || m.id === s.savedPlate?.id || m.id === s.photo?.saved || m.id === s.builder?.recipeId) && sameFoods(m.items, items) && (!hasPlateSteps(s) || (m.steps?.length ?? 0) > 0))
    ?? (s.fromRecipe ? s.meals.find((m) => m.id === s.fromRecipe && mine(m) && isDishAsIs(items, m.items)) : undefined);
  if (found) return { state: s, id: found.id, title: found.title, draft: false, made: false, kept: true };
  const total = aggregate(items).weight, id = newId();
  // DT382: a changed plate kept under a recipe's name is a new one: the name with 2
  const taken = s.meals.map((m) => m.title); const title2 = named(s) && taken.includes(title) ? nextName(title, taken) : title;
  if (!(total > 0)) return { state: { ...s, later: [{ id, at: now, kind: "plate" as const, plate: snapOf(s) }, ...(s.later ?? [])].slice(0, 8) }, id, title, draft: false, made: false, kept: false };
  const makes = s.makes && s.makes.n >= 1 ? { n: Math.round(s.makes.n), unit: s.makes.unit || "portions" } : undefined;
  const ph = s.photo && !s.photo.joined && s.photo.who !== "idea" ? s.photo.image : undefined;
  const photos = [s.platePhoto, ph].filter((x): x is string => !!x);
  const base = changed ? s.meals.find((m) => m.id === s.builder!.recipeId) : undefined;
  const meal: Meal = { id, title: title2, items: structuredClone(items).map((i) => ({ ...i, est: undefined })), portion: makes ? Math.min(total, Math.max(1, Math.round(total / makes.n))) : total, savedAt: now,
    steps: (s.steps ?? []).map((x) => x.trim()).filter(Boolean), ...(makes ? { makes } : {}), ...(photos.length ? withRecipePhotos(photos) : {}), ...(base ? { basedOn: { id: base.id, title: base.title } } : {}) };
  return { state: { ...s, meals: [meal, ...s.meals] }, id, title: title2, draft: false, made: true, kept: true };
}

// A new plate starts: with foods on the Plate the plate before is kept and the message is written; the Plate is then empty
// for what comes. With nothing on the Plate nothing is asked and nothing is said (AC9); an empty Recipe builder nobody wrote in
// gives way
export function startNew(s0: PilotState, x: { did: Did; dish?: string; join?: Ingredient[]; meal?: InMeal | null; recipeId?: string | null; kind?: KeptPlate["kind"]; now: string; newId: () => string }): PilotState {
  // a cook in view goes aside first: the Plate that counts here is my own
  const s1 = s0.cook?.inView ? swapOut(s0) : s0;
  if (!s1.items.length) {
    const blank = !named(s1) && !hasPlateSteps(s1) && !s1.platePhoto;
    return { ...s1, oldPlate: undefined, ...(blank ? { steps: undefined, makes: undefined, builder: undefined, draftId: undefined } : {}) };
  }
  const k = keepPlate(s1, x.now, x.newId), t = aggregate(s1.items);
  const { recorded: _r, plannedAt: _p, plateAsked: _a, ...back } = snapOf(k.state);
  const say: Say = { did: x.did, ...(x.dish ? { dish: x.kind === "new" ? x.dish : cutName(x.dish) } : {}),
    // the first two foods and a count stay whole: the count is the point of them
    name: k.title === nameOfFoods(s1.items) ? k.title : cutName(k.title), draft: k.draft, kept: k.kept,
    ...(x.meal ? { meal: { ...x.meal, kcal: Math.round(t.calories ?? 0), protein: Math.round(t.protein ?? 0) } } : {}) };
  // DT382 (0.4.17, DT382.4a): Edit recipe opens with no message about the plate I had; it is in My recipes
  if (x.did === "edit") return { ...withSnap(k.state, EMPTY_PLATE), oldPlate: undefined };
  return { ...withSnap(k.state, EMPTY_PLATE), oldPlate: { id: k.id, title: k.title, kind: x.kind ?? "recipe", made: k.made, back: { ...back, recipeId: x.recipeId ?? null }, at: x.now, say,
    // a plate in a meal is changed from the Plan: it is not put together here (AC14)
    ...(x.join?.length && !x.meal ? { join: structuredClone(x.join) } : {}) } };
}

export const canTogether = (o: PilotState["oldPlate"]) => !!o?.say && !!o.join?.length && !o.say.meal;
// Put them together: my plate is back with the new thing next to it, and the copy this made is gone from My recipes. A copy
// I changed since, or any recipe that was there before, stays
export function together(s: PilotState): PilotState {
  const o = s.oldPlate; if (!o || !canTogether(o)) return s;
  const { recipeId: _r, ...back } = o.back, mineNow = back.items ?? [];
  const copy = o.made ? s.meals.find((m) => m.id === o.id) : undefined;
  // DT382 (0.4.17): no Draft any more; the copy this start made is gone, unless I changed it since
  const untouched = !!copy && copy.title === o.title && sameFoods(copy.items, mineNow);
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
const foodSig = (s: PilotState) => s.items.map((i) => `${i.id}:${i.food.id}:${Math.round(i.grams)}`).join("|");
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
  // the message with Put them together goes with the first change of mine (AC10b)
  const o = s.oldPlate;
  if (o && o.at === prev.oldPlate?.at && o.say?.did === "dish" && !prev.openRecipe && prev.photo?.view !== "read") {
    const settling = !o.settled && idSig(prev) === idSig(s) && mealSig(prev) === mealSig(s) && prev.title === s.title;
    if ((moved || prev.title !== s.title) && !settling) s = { ...s, oldPlate: undefined };
  }
  return s;
}

// ---- the words ----
// The message, with the plate's name marked for bold where it comes first: what was on my Plate, that a new plate started as I
// asked, where the old one is, and whether it counts
const BOLD = "\u0001";
export function sayParts(o: NonNullable<PilotState["oldPlate"]>, now = new Date()): { before: string; name: string; after: string } {
  const x = o.say!, dish = x.dish ?? "";
  const did = x.did === "newRecipe" ? w("plate.did.newRecipe") : x.did === "edit" ? w("plate.did.edit", { new: dish }) : x.did === "dish" && dish ? w("plate.did.dish", { new: dish }) : "";
  const where = !x.kept ? "" : x.draft ? w("plate.keptAs", { plate: x.name }) : w("plate.oldSaved", { plate: x.name });
  const counts = x.meal ? w(x.meal.how === "eaten" ? "plate.staysEaten" : "plate.staysPlanned", { meal: mealV(x.meal.name), day: dayV(x.meal.date, now), kcal: numText(x.meal.kcal), protein: numText(x.meal.protein) }) : w("plate.notInMeal");
  const [before, rest = ""] = w("plate.was", { plate: BOLD }).split(BOLD);
  return { before, name: x.name, after: `${rest} ${[did, where, counts].filter(Boolean).join(" ")}` };
}
const dayV = (date: string, now: Date): Val => (l) => dayIn(l, new Date(`${date}T12:00:00`), now);
