// DT402 step 2 (0.4.33, board Stories352, rows 2 to 7, 9 and 10; Coach Milan, Go 29 December 2026, 00:04): a meal I ate becomes a home
// version I can cook. Chef Mealan offers the raw foods, with about how long and how, under each food; I say I make it or It's ready;
// nothing changes until I tap Use these foods. Then each food of the offer is a part of the recipe, and the parts keep their time and
// method in Foods, Steps and My recipe. What I ate never changes: this lives on the recipe (Meal.home) and in Recipe builder
// (PilotState.home). Plain state in, state out, so the unit tests read it without a screen.
import type { Food, Ingredient, Meal, PilotState } from "./pilot";
import { cleanPart, leanFood, partsOf } from "./parts";
import { mainFoods, sameFood } from "./recipeCorrect";
import type { RawAnswer } from "./rawFoods";

// one food of the meal in the offer. id, food and grams say what it was asked for: changed meanwhile, it is out of the offer (AC25)
export type HomeFood = { id: string; foodId: string; name: string; grams: number; part: string; pick: "make" | "ready"; mins?: number; how?: string; raw: Ingredient[] };
export type HomePart = { part: string; mins?: number; how?: string; ready?: true };
// at: ask, he is asked once when Recipe builder opens; offer, his offer stands; left, I closed it (or the app closed while he wrote):
// one block stays, Make it at home; used, his foods are in. n: how many it made before, so the count does not jump (AC7).
// undo: the foods before, until I close the line. ate: I ate it, so the words say that what I ate stays. one: a meal of one food has
// no parts, its line stands under Foods
export type Home = { at: "ask" | "offer" | "left" | "used"; foods?: HomeFood[]; parts?: HomePart[]; n?: number; undo?: { items: Ingredient[]; makes?: PilotState["makes"] }; ate?: true; one?: true };

// photos never travel in home (they would be stored a second time, in the recipe on the account): the foods go in without them and get
// them back from my foods when they stand in Foods again
const lean = (its: Ingredient[]): Ingredient[] => structuredClone(its.map((i) => ({ ...i, food: leanFood(i.food) })));
const dressed = (its: Ingredient[], s: PilotState): Ingredient[] => structuredClone(its).map((i) => { const f = s.items.find((x) => x.food.id === i.food.id)?.food ?? s.foods.find((x) => x.id === i.food.id); return f && (f.photo || (f as { photos?: unknown }).photos) ? { ...i, food: { ...i.food, photo: f.photo, ...((f as { photos?: unknown }).photos ? { photos: (f as { photos?: unknown }).photos } : {}) } as Food } : i; });
const on = (its: Ingredient[]) => its.filter((i) => i.grams > 0);
export const hasLabel = (f: Food) => f.source === "label" || f.source === "barcode" || !!f.barcode;

// a tap of mine asks him, in this visit only: the app closed while he wrote, and opened again (or the recipe open on another phone),
// asks nothing by itself; the block Home version stands there (AC12)
export const askTap = { mine: false };
// is there something to ask about: a plate of mine that is no recipe already, with a food that has no label or barcode (AC8)
export function worthAsking(s: Pick<PilotState, "items" | "fromRecipe">): boolean {
  const its = on(s.items);
  return its.length > 0 && its.length <= 20 && !s.fromRecipe && !its.some((i) => i.dish) && its.some((i) => !hasLabel(i.food) && !i.season);
}
// what the server is asked: the foods by name, weight and energy
export const askFor = (items: Ingredient[]) => on(items).filter((i) => !i.season).map((i) => ({ name: i.food.name, grams: Math.round(i.grams), ...(typeof i.food.calories === "number" ? { kcal: Math.round((i.food.calories * i.grams) / 100) } : {}), ...(hasLabel(i.food) ? { label: true } : {}) }));

// the names of the parts: the food's own name without how it was cooked, each once
function partNames(names: string[]): string[] {
  const out: string[] = [];
  for (const n of names) { const base = cleanPart(n.split(/[,(]/)[0]) || "Food"; let x = base, k = 2; while (out.includes(x)) x = `${base} ${k++}`; out.push(x); }
  return out;
}
// his answer as an offer. toFood finds the food in my foods or makes one from his values; null leaves the raw food out (an allergy).
// showName: the food's name in the language of the app. null: there is nothing to make, so there is no offer (AC8)
export function offerOf(items: Ingredient[], answer: RawAnswer[], x: { toFood: (r: RawAnswer["raw"][number]) => Food | null; newId: () => string; showName: (f: Food) => string }): HomeFood[] | null {
  const its = on(items).filter((i) => !i.season), got = its.map((i, k) => ({ i, a: answer.find((y) => y.n === k + 1) })).filter((y) => y.a?.kind === "cooked");
  const made = got.map(({ i, a }) => ({ i, a: a!, raw: a!.raw.map((r) => { const f = x.toFood(r); return f ? ({ id: x.newId(), food: f, grams: r.grams, locked: false, made: true } as Ingredient) : null; }).filter((r): r is Ingredient => !!r) })).filter((y) => y.raw.length > 0);
  if (!made.length) return null;
  // what one makes stands first, what is usually ready last; inside, the order of the meal
  made.sort((p, q) => Number(p.a.start === "ready") - Number(q.a.start === "ready"));
  const parts = partNames(made.map((y) => x.showName(y.i.food)));
  return made.map((y, k) => ({ id: y.i.id, foodId: y.i.food.id, name: x.showName(y.i.food), grams: Math.round(y.i.grams), part: parts[k], pick: y.a.start === "ready" ? "ready" : "make", ...(y.a.mins ? { mins: y.a.mins } : {}), ...(y.a.how ? { how: y.a.how } : {}), raw: lean(y.raw) }));
}
// the foods of the offer that are still in the recipe as they were asked for (AC25)
export const stillThere = (foods: HomeFood[] | undefined, items: Ingredient[]): HomeFood[] => (foods ?? []).filter((h) => items.some((i) => i.id === h.id && i.food.id === h.foodId && Math.round(i.grams) === h.grams));

// ---- the taps ----
export const landOffer = (s: PilotState, foods: HomeFood[] | null): PilotState => ({ ...s, home: foods ? { ...(s.home ?? { at: "offer" }), at: "offer", foods } : undefined });
export const pickIn = (s: PilotState, id: string, pick: "make" | "ready"): PilotState => (s.home?.foods ? { ...s, home: { ...s.home, foods: s.home.foods.map((h) => (h.id === id ? { ...h, pick } : h)) } } : s);
export const leaveOffer = (s: PilotState): PilotState => (s.home ? { ...s, home: { ...s.home, at: "left" } } : s);

// Use these foods: each food I make is replaced by its raw foods, one that is ready stays, and every food of the offer is a part, in
// the offer's order. Foods with no question (raw, or with a label) keep their place after them. count: how many it makes now
export function useOffer(s: PilotState, count: number): PilotState {
  const foods = stillThere(s.home?.foods, s.items); if (!s.home || !foods.length) return s;
  const others = s.items.filter((i) => !foods.some((h) => h.id === i.id)), one = foods.length === 1 && on(others).length === 0;
  const inPart = (h: HomeFood, i: Ingredient): Ingredient => ({ ...structuredClone(i), ...(one ? {} : { part: h.part }) });
  const items = [...foods.flatMap((h) => (h.pick === "make" ? dressed(h.raw, s).map((r) => inPart(h, r)) : s.items.filter((i) => i.id === h.id).map((i) => inPart(h, i)))), ...others];
  const parts: HomePart[] = foods.map((h) => (h.pick === "ready" ? { part: h.part, ready: true } : { part: h.part, ...(h.mins ? { mins: h.mins } : {}), ...(h.how ? { how: h.how } : {}) }));
  return { ...s, items, portion: null, home: { ...s.home, at: "used", parts, n: Math.max(1, count), undo: { items: lean(s.items), makes: s.makes }, ...(one ? { one: true as const } : { one: undefined }) } };
}
// Undo in the line: the foods, amounts and count as they were, and the offer is back (AC4)
export function undoOffer(s: PilotState): PilotState {
  const u = s.home?.undo; if (!u) return s;
  return { ...s, items: dressed(u.items, s), makes: u.makes, portion: null, home: { at: "offer", foods: s.home!.foods, ...(s.home!.ate ? { ate: true as const } : {}) } };
}
// the line closed, or Done: Undo and the offer's foods go, the parts with their time stay
export function closeUsed(h: Home | undefined): Home | undefined {
  if (!h || h.at !== "used") return h;
  const { undo: _u, foods: _f, ...rest } = h; void _u; void _f; return rest;
}
// as it is stored with the recipe: a question that was running is not asked again by itself, the block stays (AC12)
export const keptHome = (h: Home | undefined): Home | undefined => (h?.at === "ask" ? { ...h, at: "left" } : h);

// ---- the parts, while I work on the recipe ----
// a part renamed (all its foods went into one part that has no line yet) takes its line along; a part with no food left loses it
export function followParts(was: Ingredient[], now: Ingredient[], parts: HomePart[] | undefined, stepParts?: string[]): { parts?: HomePart[]; stepParts?: string[] } {
  if (!parts?.length) return { parts, stepParts };
  const live = partsOf(on(now)), to = new Map<string, string>();
  for (const p of parts) {
    if (live.includes(p.part)) continue;
    const ids = was.filter((i) => i.part === p.part).map((i) => i.id), went = new Set(now.filter((i) => ids.includes(i.id)).map((i) => i.part ?? ""));
    const q = went.size === 1 ? [...went][0] : ""; if (q && !parts.some((x) => x.part === q)) to.set(p.part, q);
  }
  const next = parts.map((p) => (to.has(p.part) ? { ...p, part: to.get(p.part)! } : p)).filter((p) => live.includes(p.part));
  return { parts: JSON.stringify(next) === JSON.stringify(parts) ? parts : next, stepParts: to.size ? stepParts?.map((x) => to.get(x) ?? x) : stepParts };
}
export const partInfo = (h: Home | undefined, part: string | undefined): HomePart | undefined => (part ? h?.parts?.find((p) => p.part === part) : undefined);

// the part of each step after I changed the steps: a step that stayed keeps its part, a changed one the part of its place, a new one
// the part of the step before it
export function alignParts(was: string[], parts: string[] | undefined, now: string[]): string[] | undefined {
  if (!parts || !parts.some(Boolean)) return undefined;
  const a = was.map((x) => x.trim()), b = now.map((x) => x.trim()), L = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const out: string[] = []; let i = 0, j = 0;
  const gap = (to: number, tj: number) => { while (j < tj) { out.push(i < to ? parts[i] ?? "" : out[out.length - 1] ?? parts[Math.min(i, parts.length - 1)] ?? ""); if (i < to) i++; j++; } i = to; };
  let x = 0, y = 0;
  while (x < a.length && y < b.length) { if (a[x] === b[y]) { gap(x, y); out.push(parts[x] ?? ""); x++; y++; i = x; j = y; } else if (L[x + 1][y] >= L[x][y + 1]) x++; else y++; }
  gap(a.length, b.length);
  return out;
}

// my change of the steps moves their parts along; new steps from Chef Mealan bring their own
export function partsFollow(prev: Pick<PilotState, "steps" | "stepParts">, s: PilotState): PilotState {
  if (!s.stepParts || prev.stepParts !== s.stepParts || prev.steps === s.steps) return s;
  const next = alignParts(prev.steps ?? [], s.stepParts, s.steps ?? []);
  return JSON.stringify(next) === JSON.stringify(s.stepParts) ? s : { ...s, stepParts: next };
}

// ---- I have it already (AC21) ----
const fold = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "dj").toLowerCase();
const SMALL = new Set(["and", "with", "the", "a", "of", "in", "on", "i", "sa", "u", "na", "od", "und", "mit", "im", "auf", "home", "homemade", "my", "moj", "moja", "mein", "meine", "domaci", "domaca", "restaurant", "style", "easy", "quick", "light"]);
const stem = (x: string) => (x.length > 4 ? x.replace(/(es|s|e|i|a|u)$/, "") : x);
export const nameWords = (t: string) => [...new Set(fold(t).split(/[^\p{L}\d]+/u).filter((x) => x.length > 1 && !SMALL.has(x)).map(stem))];
// the same dish: the names share their words (all of the shorter one, or two thirds of the longer one's), and the main food of one is a
// food of the other, raw or cooked
export function sameDish(a: { title: string; items: Ingredient[] }, b: { title: string; items: Ingredient[] }): boolean {
  const x = nameWords(a.title), y = nameWords(b.title); if (!x.length || !y.length) return false;
  const both = x.filter((t) => y.includes(t)).length, short = Math.min(x.length, y.length), long = Math.max(x.length, y.length);
  if (!both || (both < short && both / long < 2 / 3)) return false;
  const mine = mainFoods(a.items), theirs = mainFoods(b.items);
  const alike = (p: Food, q: Food) => sameFood(p, q) || nameWords(p.name.split(",")[0]).some((t) => nameWords(q.name.split(",")[0]).includes(t));
  return mine.some((i) => b.items.some((j) => alike(i.food, j.food))) || theirs.some((j) => a.items.some((i) => alike(i.food, j.food)));
}
// mine first, then my coach's. not: the recipe that is open here
export function iHaveIt(meals: Meal[], me: { title: string; items: Ingredient[] }, not?: string): Meal | null {
  const ok = (m: Meal) => m.id !== not && !m.draft && (m.steps?.length ?? 0) > 0 && sameDish(me, m);
  return meals.find((m) => m.from !== "coach" && ok(m)) ?? meals.find((m) => m.from === "coach" && ok(m)) ?? null;
}

// ---- a raw food as a food of mine ----
// first a food in my foods with this name, then one of the app's food table (its values and its names in every language), then his own
// values. A table food fits when its first word group is the same, it is not a cooked one, and its energy is near
const head = (t: string) => fold(t).split(",")[0].replace(/\([^)]*\)/g, " ").replace(/\b(raw|dry|dried|fresh|uncooked)\b/g, " ").replace(/[^\p{L}\d]+/gu, " ").trim();
const one = (t: string) => t.split(" ").map((x) => (x.length > 3 ? x.replace(/(?<=o)es$|(?<!s)s$/, "") : x)).join(" ");
const COOKED = /\b(cooked|boiled|grilled|fried|baked|roasted|steamed|canned|smoked|in water|in oil)\b/i;
export function tableFood<T extends { en: string; kcal: number }>(name: string, kcal: number, table: T[]): T | null {
  const h = one(head(name)); if (!h) return null;
  const near = (r: T) => Math.abs(r.kcal - kcal) <= Math.max(25, kcal * 0.3);
  return table.filter((r) => one(head(r.en)) === h && !COOKED.test(r.en) && near(r)).sort((a, b) => Math.abs(a.kcal - kcal) - Math.abs(b.kcal - kcal))[0] ?? null;
}
// About 15 min, to five minutes; from 100 minutes in hours
export const timeOf = (mins: number | undefined): { hours?: number; min?: number } | null => (!mins ? null : mins >= 100 ? { hours: Math.round(mins / 60) } : { min: mins < 5 ? Math.max(1, mins) : Math.round(mins / 5) * 5 });
