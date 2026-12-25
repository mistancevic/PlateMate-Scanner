// DT397 (0.4.25, board Stories349; Coach Milan, Go 25 December 2026, 09:27; product model 3.12, R4): what a change makes of a
// recipe of mine. A correction stays in it: its name, photo, steps, portions, amounts, a food added, a small food swapped or taken
// out. A main food swapped or taken out makes another dish, a new recipe. A main food gives a third or more of the recipe's
// weight, without water, or of its protein. The recipe as it was stays stored with it (Meal.before), so a correction can be undone
// on the recipe's page until the end of the day, and after the app was closed. Plain state in, state out.
import type { Ingredient, Meal, PilotState } from "./pilot";
import { kindWords } from "./swap";

export const MAIN_SHARE = 1 / 3;
// the parts of a recipe a correction can change; photos are files of the recipe and stay with it
export type RecipeWas = Pick<Meal, "title" | "items" | "steps" | "makes" | "portion" | "cooking" | "stepParts" | "stepMarks" | "moves" | "stepsFor">;
// day: the day the change was made, on the phone; undone: the recipe is back as it was, and was holds what the Undo took back
export type RecipeBefore = { day: string; at: string; was: RecipeWas; undone?: true };

export const dayOf = (now: string | Date) => { const d = new Date(now); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const on = (its: Ingredient[]) => its.filter((i) => i.grams > 0);
const bare = (i: Ingredient): Ingredient => { const { photo: _p, photos: _ps, ...food } = i.food as Ingredient["food"] & { photo?: string; photos?: string[] }; return { ...structuredClone({ ...i, food }), est: undefined }; };

// the recipe's content, as it can be put back; the foods without their photos (those are the library's files)
export const contentOf = (m: Meal): RecipeWas => ({ title: m.title, items: m.items.map(bare), portion: m.portion, ...(m.steps ? { steps: [...m.steps] } : {}),
  ...(m.makes ? { makes: { ...m.makes } } : {}), ...(m.cooking ? { cooking: [...m.cooking] } : {}), ...(m.stepParts ? { stepParts: [...m.stepParts] } : {}),
  ...(m.stepMarks ? { stepMarks: structuredClone(m.stepMarks) } : {}), ...(m.moves ? { moves: structuredClone(m.moves) } : {}), ...(m.stepsFor ? { stepsFor: [...m.stepsFor] } : {}) });
// the same recipe to a person: its name, foods, amounts, steps and the count they set. Chef Mealan's count follows the foods
const sigOf = (c: RecipeWas) => JSON.stringify([c.title, on(c.items).map((i) => `${i.food.id}:${Math.round(i.grams * 10)}`).sort(), (c.steps ?? []).map((x) => x.trim()).filter(Boolean), c.makes && c.makes.by !== "chef" ? [c.makes.n, c.makes.unit] : null, c.cooking ?? []]);
export const sameContent = (a: RecipeWas, b: RecipeWas) => sigOf(a) === sigOf(b);
// the content put back into the recipe: everything else of it (photos, its page, its marks) stays as it is now
export function withContent(m: Meal, c: RecipeWas, foods: PilotState["foods"] = []): Meal {
  const lib = new Map(foods.map((f) => [f.id, f])), here = new Map(m.items.map((i) => [i.food.id, i.food]));
  const x = structuredClone(c);
  return { ...m, title: x.title, items: x.items.map((i) => ({ ...i, food: here.get(i.food.id) ?? (lib.has(i.food.id) ? { ...i.food, photo: lib.get(i.food.id)!.photo, photos: lib.get(i.food.id)!.photos } : i.food) })),
    steps: x.steps, portion: x.portion, makes: x.makes, cooking: x.cooking, stepParts: x.stepParts, stepMarks: x.stepMarks, moves: x.moves, stepsFor: x.stepsFor };
}

// ---- a main food ----
const isWater = (name: string) => /^(water|voda|wasser|leitungswasser)\b/i.test(name.trim());
export function mainFoods(items: Ingredient[]): Ingredient[] {
  const its = on(items).filter((i) => !isWater(i.food.name));
  const weight = its.reduce((n, i) => n + i.grams, 0), protein = its.reduce((n, i) => n + (i.grams * (i.food.protein ?? 0)) / 100, 0), E = 1e-9;
  return its.filter((i) => (weight > 0 && i.grams / weight >= MAIN_SHARE - E) || (protein > 0 && (i.grams * (i.food.protein ?? 0)) / 100 / protein >= MAIN_SHARE - E));
}
// the same food, raw or cooked or of another brand: beef mince raw and cooked, Barilla penne and penne
export function sameFood(a: Ingredient["food"], b: Ingredient["food"]): boolean {
  if (a.id === b.id || (!!a.refId && a.refId === b.refId)) return true;
  const words = (f: Ingredient["food"]) => { const own = kindWords(f.name), brand = new Set(kindWords(f.brand ?? "")), k = own.filter((x) => !brand.has(x)); return k.length ? k : own; };
  const x = words(a), y = words(b);
  return x.length > 0 && y.length > 0 && x[0] === y[0] && (x.every((t) => y.includes(t)) || y.every((t) => x.includes(t)));
}
const idsIn = (its: Ingredient[]) => new Set(its.map((i) => i.food.id));
export const addedIn = (was: Ingredient[], now: Ingredient[]) => { const h = idsIn(was); return on(now).filter((i) => !h.has(i.food.id)); };
export const goneIn = (was: Ingredient[], now: Ingredient[]) => { const h = idsIn(now); return on(was).filter((i) => !h.has(i.food.id)); };
// the main food that went and is not there as another kind of itself; null: the change is a correction. A food whose amount is
// being typed (no number yet) has not gone
export function mainGone(was: Ingredient[], now: Ingredient[]): { old: Ingredient; by: Ingredient | null } | null {
  const have = idsIn(now), came = addedIn(was, now);
  const old = mainFoods(was).filter((i) => !have.has(i.food.id) && !came.some((c) => sameFood(i.food, c.food))).sort((a, b) => b.grams * (b.food.protein ?? 0) - a.grams * (a.food.protein ?? 0))[0];
  if (!old) return null;
  // what came in its place: the row the swap put there, else the most of what came
  const rowOf = was.findIndex((i) => i.id === old.id), at = now[rowOf];
  const by = at && came.some((c) => c.id === at.id) ? at : [...came].sort((a, b) => b.grams - a.grams)[0] ?? null;
  return { old, by };
}
export const anotherDish = (was: Ingredient[], now: Ingredient[]) => mainGone(was, now) !== null;

// ---- the two foods in words: Soya for beef (Beef mince, Soya mince), Chicken breast for beef mince ----
export const shortName = (f: { name: string }) => f.name.split(",")[0].trim();
export function twoFoods(neu: string, old: string): { neu: string; old: string } {
  const a = neu.split(/\s+/), b = old.split(/\s+/);
  let k = 0; while (k < a.length - 1 && k < b.length - 1 && a[a.length - 1 - k].toLowerCase() === b[b.length - 1 - k].toLowerCase()) k++;
  return k ? { neu: a.slice(0, a.length - k).join(" "), old: b.slice(0, b.length - k).join(" ") } : { neu, old };
}
const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// the new food takes the old one's place in the name: Beef chili, Soya chili. null when the name does not have the old food
export function nameInPlace(title: string, old: string, neu: string): string | null {
  const two = twoFoods(neu, old), words = kindWords(two.old);
  for (const [from, to] of [[old, neu], [two.old, two.neu], ...words.map((x) => [x, two.neu])] as [string, string][]) {
    if (from.length < 3) continue;
    const m = new RegExp(`(^|[^\\p{L}\\p{N}])(${esc(from)})(?=$|[^\\p{L}\\p{N}])`, "iu").exec(title);
    if (!m) continue;
    const at = m.index + m[1].length, big = title.charAt(at) !== title.charAt(at).toLowerCase();
    const word = big ? to.charAt(0).toUpperCase() + to.slice(1) : to.charAt(0).toLowerCase() + to.slice(1);
    return title.slice(0, at) + word + title.slice(at + m[2].length);
  }
  return null;
}

// ---- the recipe as it was, kept with it ----
// a change written into the recipe: what it was before today's first change stays with it. Back as it was, there is nothing to keep
export function withBefore(was: Meal, now: Meal, at: string): Meal {
  const day = dayOf(at), had = was.before && was.before.day === day && !was.before.undone ? was.before : undefined;
  const before: RecipeBefore = had ?? { day, at, was: contentOf(was) };
  if (sameContent(before.was, contentOf(now))) { const { before: _b, ...rest } = withContent(now, before.was); return rest as Meal; }
  return { ...now, before };
}
// the row Changed today shows until the end of the day, while the recipe differs from what it was
export const changedToday = (m: Meal, now: Date = new Date()): RecipeBefore | null => (m.before && m.before.day === dayOf(now) && !sameContent(m.before.was, contentOf(m)) ? m.before : null);
// its Undo: the recipe is as it was before today's changes. What the tap takes back stays with it the same way, so a tap by
// mistake loses nothing: the row shows it, and Undo there brings it back
export function undoToday(s: PilotState, id: string, now: string): PilotState {
  const m = s.meals.find((x) => x.id === id); if (!m?.before) return s;
  const back = withContent(m, m.before.was, s.foods);
  const next: Meal = { ...back, before: { day: dayOf(now), at: now, was: contentOf(m), ...(m.before.undone ? {} : { undone: true as const }) } };
  return { ...s, meals: s.meals.map((x) => (x.id === id ? next : x)), ...(s.rbBack?.id === id ? { rbBack: undefined } : {}) };
}
