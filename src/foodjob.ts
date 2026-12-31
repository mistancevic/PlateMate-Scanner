// What a food is, by its job on a plate. A property of the food, never a verdict: that depends on the day (see todayLine).
import { w, wn, numText, type WordKey } from "./words";
import type { Lang } from "./lang";
import { foodNameIn } from "./reference";
import { dec } from "./words";
import { englishName } from "./foodId";
import { density, type Food } from "./pilot";
import { roleOf } from "./swaps";
import { kindOf, gramsOfOne } from "./counted";
export const JOBS = ["Protein base", "Flavour food", "Carb base", "Fat source", "Volume food", "Drink", "Mixed"] as const;
// DT203 phase 9: a food's job on the screen, in the language chosen; the job itself stays the English id it is saved as
const JOB_WORD: Record<string, WordKey> = { "Protein base": "job.protein", "Flavour food": "job.flavour", "Carb base": "job.carb", "Fat source": "job.fat", "Volume food": "job.volume", Drink: "job.drink", Mixed: "job.mixed", spread: "job.spread" };
export const jobName = (j: string) => (JOB_WORD[j] ? w(JOB_WORD[j]) : j);
// the brand line of a food: a generic food's "typical values, check your pack" in the language chosen
export const brandName = (b: string) => (/typical values|check your pack/i.test(b) ? w("job.typical") : b);
export type Job = (typeof JOBS)[number];
const SPREAD = /nutella|spread|aufstrich|creme|crème|butter|peanut ?butter|erdnussmus|nussmus|honig|honey|jam|marmelade|konfit/i;
const DRINK = /drink|juice|saft|milk\b|milch\b|cola|soda|tea\b|tee\b|coffee|kaffee|smoothie|shake|wasser|water|bier|beer|wein|wine|alkoholfrei|alcohol-free|pils\b|lager\b|radler|kombucha|lemonade|limonade|sprite|fanta|energy drink/i;
export function jobOf(f: Food): { job: Job; note: string; taste: "sweet" | "savoury" | null; mine: boolean } {
  // DT125 (0.2.104): the job comes from what the food is, by its English name, never from a name in another language
  // (Thunfisch in Wasser read as a Drink because of Wasser)
  const name = englishName(f);
  const role = roleOf(name);
  const sugarsLine = f.table?.find((r) => r.key === "sugars")?.amount ?? null;
  const taste = role === "sweet" || role === "fruit" ? "sweet" : role === "savoury" ? "savoury" : sugarsLine !== null && sugarsLine >= 25 ? "sweet" : null;
  if (f.job && (JOBS as readonly string[]).includes(f.job)) return { job: f.job as Job, note: SPREAD.test(name) ? "spread" : "", taste, mine: true };
  const kcal = f.calories ?? 0, pd = density(f.protein, f.calories) ?? 0;
  const fat = kcal ? ((f.fats ?? 0) * 9) / kcal : 0, carb = kcal ? ((f.carbs ?? 0) * 4) / kcal : 0;
  const sugars = f.table?.find((r) => r.key === "sugars")?.amount ?? null;
  const spread = SPREAD.test(name);
  let job: Job;
  if ((f.basis as string) === "100ml" || (DRINK.test(name) && kcal < 120)) job = "Drink";
  else if (pd >= 8) job = "Protein base";
  else if (kcal > 0 && kcal < 60) job = "Volume food";
  else if (pd < 3 && (role === "sweet" || spread || (sugars !== null && sugars >= 25))) job = "Flavour food";
  else if (fat >= 0.55) job = "Fat source";
  else if (carb >= 0.6 && pd < 5) job = "Carb base";
  else job = "Mixed";
  return { job, note: spread && job === "Flavour food" ? "spread" : "", taste, mine: false };
}
// A typical portion by job, for the plain line. A starting point, not advice: the solver sets real amounts.
export const PORTION: Record<Job, number> = { "Protein base": 150, "Flavour food": 20, "Carb base": 80, "Fat source": 20, "Volume food": 150, "Drink": 250, "Mixed": 100 };
// The least a moved food can be and still be a portion: a plate reaches the target, it never reaches it with 8 g of chicken.
export const MIN_PORTION: Record<Job, number> = { "Protein base": 80, "Flavour food": 10, "Carb base": 50, "Fat source": 5, "Volume food": 50, "Drink": 100, "Mixed": 50 };
export const minPortionOf = (f: Food) => (roleOf(f.name) === "supplement" ? 20 : MIN_PORTION[jobOf(f).job]);
export function plainLine(f: Food, target: number | null): string {
  const { job } = jobOf(f);
  const pd = density(f.protein, f.calories);
  const g = PORTION[job];
  const kcal = f.calories == null ? null : Math.round((f.calories * g) / 100);
  const prot = f.protein == null ? null : Math.round((f.protein * g) / 10) / 10;
  const portion = kcal == null ? "" : ` ${prot != null ? w("foods.portionKcalProt", { g, kcal, prot: dec(prot, 1).replace(/[.,]0$/, "") }) : w("foods.portionKcal", { g, kcal })}`;
  if (pd == null || target == null) return portion.trim();
  const fits = pd >= target;
  const what = w(job === "Flavour food" ? "foods.whatFlavour" : job === "Protein base" ? "foods.whatProtein" : fits ? "foods.whatFits" : "foods.whatPair");
  return `${w(fits ? "foods.pdOn" : "foods.pdBelow", { pd: dec(pd, 1), target: dec(target, 1) })} ${what}${portion}`;
}
// Today, for this person: computed fresh every time, never stored.
export function todayLine(f: Food, dayKcal: number | null, eatenKcal: number, dayName: string): string | null {
  if (dayKcal == null || f.calories == null) return null;
  const { job } = jobOf(f);
  // a counted food's portion is one serving; the line says so in the pack's own word
  const grams = f.serving ? f.serving.grams : PORTION[job];
  const portion = f.serving ? w("foods.oneServing", { serving: f.serving.name, grams: f.serving.grams }) : w("foods.aPortion", { grams: PORTION[job] });
  const portionKcal = Math.round((f.calories * grams) / 100);
  const left = Math.round(dayKcal - eatenKcal);
  const so = eatenKcal > 0 ? w("foods.soFarToday", { eaten: numText(Math.round(eatenKcal)), day: numText(Math.round(dayKcal)) }) : w("foods.plannedNothingLogged", { day: numText(Math.round(dayKcal)) });
  if (left <= 0) return w("foods.todayNotToday", { day: dayName, so });
  if (portionKcal > left) return w("foods.todayMoreThanLeft", { day: dayName, so, portion, left });
  return w("foods.todayFits", { day: dayName, so, portion });
}

// 0.2.118 (Milan 27 October 18:23, "Fix Paprika"): a sweet pepper is a vegetable, not the spice. Bell pepper, red, raw and
// Paprika, rot read as pepper, the spice: a portion of 1 to 5 g, and an ingredient that is never a quick pick. In German and
// Serbian Paprika is the vegetable; the spice says so (Paprikapulver, smoked paprika, aleva paprika). Pepper flakes, ground
// pepper and peppercorns stay the spice. One rule, here; mixtip and dishTaste ask it too (C50).
export const SPICE_PAPRIKA = /paprika ?(powder|pulver)|paprikapulver|\b(smoked|sweet|hot|ground|hungarian|spanish) paprika\b|edelsüß|edelsuess|rosenscharf|geräuchert|\baleva\b|mlevena paprika|dimljena paprika|piment[oó]n/i;
export function isVegPepper(name: string): boolean {
  const n = String(name ?? "").toLowerCase();
  if (/flakes?|flocken|powder|pulver|ground|peppercorn|corns?\b|gemahlen|mleven/.test(n)) return false;
  if (/paprika|paprike\b/.test(n)) return !SPICE_PAPRIKA.test(n);
  if (/\bbabur|šiljat|siljat|paprikaschote|\bpeppers\b/.test(n)) return true;
  return /\b(bell|sweet|pointed|romano|stuffed|roasted|grilled|chil[il]i|hot|jalape[nñ]o|padr[oó]n|banana|cherry|red|green|yellow|orange)\s+pepper\b|\bpepper,\s*(red|green|yellow|orange|sweet|bell)\b/.test(n);
}

// DT93 (0.2.88, board Stories60; Milan 24 October 13:58): a normal portion of a food, by its name first, else by its job.
// Code holds these, not the AI. Fit never moves a food past its range, and a food outside it gets a line under it.
// A counted food (a bar, an egg) goes by its piece: one to three pieces.
const NAMED: [RegExp, [number, number], WordKey | ""][] = [
  // 0.2.115: a salad is a salad by its name, dressed or not; its oil made it read as a fat source (5 to 40 g)
  [/\b(salad|salat|salata)\b/i, [50, 300], ""],
  [/\byeast\b|hefe/i, [3, 10], "plate.noteDough"],
  [/\b(baking powder|baking soda|backpulver|natron)\b/i, [2, 10], ""],
  [/\b(salt|salz|pepper|pfeffer)\b/i, [1, 5], ""],
  [SPICE_PAPRIKA, [1, 5], ""],
  [/\b(protein|whey|casein) ?(powder|pulver)\b|\bwhey\b|\bcasein\b/i, [20, 40], "plate.noteScoop"],
  [/peanut ?butter|erdnussmus|nussmus|almond butter|tahini|nutella|spread|aufstrich/i, [15, 40], ""],
  [/\b(honey|honig|jam|marmelade|maple|sirup|syrup|sugar|zucker)\b/i, [5, 30], ""],
  [/\b(oil|öl|butter|ghee|lard|schmalz)\b/i, [5, 25], ""],
  [/\b(nuts?|almonds?|walnuts?|cashews?|hazelnuts?|pistachios?|seeds?|nüsse|mandeln)\b/i, [15, 50], "plate.noteHandful"],
  [/\b(parmesan|feta|cheddar|gouda|mozzarella|cheese|käse)\b/i, [20, 80], ""],
  [/\b(chocolate|schokolade)\b/i, [10, 40], ""],
  [/\b(cookie|keks|biscuit|cracker)\b/i, [15, 60], ""],
  [/\b(chicken|turkey|beef|pork|lamb|veal|steak|mince|salmon|tuna|cod|fish|trout|breast|thigh|tofu|tempeh)\b/i, [80, 300], ""],
  [/\b(egg|eggs|eier)\b/i, [50, 200], ""],
  [/\b(rice|reis|bulgur|couscous|quinoa|pasta|penne|spaghetti|noodles?|nudeln)\b.*\b(cooked|boiled|gekocht)\b/i, [100, 300], ""],
  [/\b(rice|reis|bulgur|couscous|quinoa|pasta|penne|spaghetti|noodles?|nudeln|oats?|haferflocken)\b/i, [40, 120], ""],
  [/\b(bread|brot|roll|brötchen|tortilla|wrap|pita|toast)\b/i, [30, 150], ""],
  [/\b(potato|kartoffel)/i, [100, 400], ""],
  [/\b(skyr|quark|yogurt|yoghurt|joghurt|cottage|hüttenkäse)\b/i, [100, 400], ""],
];
const JOB_RANGE: Record<Job, [number, number]> = { "Protein base": [80, 300], "Flavour food": [10, 50], "Carb base": [40, 250], "Fat source": [5, 40], "Volume food": [50, 400], "Drink": [100, 500], "Mixed": [50, 300] };
export type Portion = { min: number; max: number; note: string; piece?: { grams: number; name: string }; scaled?: boolean };
// DT135 (0.2.116, board Stories92; Milan 27 October 15:34, Go at 17:00): a food's portion grows with the meal. The ranges
// above are for a meal of a day of three meals; the most of each food grows by the meal's energy over a third of the day,
// from 1 to 3 times (one meal a day: 3 times; two: about 1.5). The least stays. Yeast, baking powder, salt and pepper keep
// theirs: a dough does not grow with the meal. A food counted in pieces keeps its pieces, up to 3 times as many.
export const MEALS_OF_A_DAY = 3;
export function mealScale(mealKcal: number | null | undefined, dayKcal: number | null | undefined): number {
  if (!mealKcal || !dayKcal || dayKcal <= 0) return 1;
  const s = mealKcal / (dayKcal / MEALS_OF_A_DAY);
  return Math.min(3, Math.max(1, Math.round(s * 10) / 10));
}
const FIXED = /\byeast\b|hefe|\b(baking powder|baking soda|backpulver|natron|salt|salz|pepper|pfeffer)\b/i;
const up = (g: number, scale: number) => { const x = g * scale; return x < 20 ? Math.round(x) : Math.round(x / 5) * 5; };
export function portionOf(f: Food, scale = 1): Portion {
  const p = portionOfMeal(f);
  if (scale <= 1 || ((FIXED.test(f.name) || SPICE_PAPRIKA.test(f.name)) && !isVegPepper(f.name))) return p;
  return { ...p, max: p.piece ? Math.round(p.max * scale) : up(p.max, scale), scaled: true };
}
function portionOfMeal(f: Food): Portion {
  if (f.serving && f.serving.grams > 0) return { min: f.serving.grams, max: f.serving.grams * 3, note: w("plate.noteOneServing", { serving: f.serving.name, grams: Math.round(f.serving.grams) }), piece: f.serving };
  if (/\bbar\b|riegel/i.test(f.name)) return { min: 35, max: 100, note: w("plate.noteOneBar"), piece: { grams: 50, name: "bar" } };
  if (isVegPepper(f.name)) return { min: 50, max: 300, note: "" };
  for (const [re, [min, max], note] of NAMED) if (re.test(f.name)) return { min, max, note: note ? w(note) : "" };
  const [min, max] = JOB_RANGE[jobOf(f).job];
  return { min, max, note: "" };
}
// the line under a food outside its portion: 150 g is 3 bars. One bar is 50 g. / 158 g is over a portion of yeast, 3 to 10 g. A dough uses 5 to 10 g.
// DT356 (0.4.38, AC5): n: the amount is for that many portions, so each one gets grams / n. Over a portion for each it says so with
// both amounts; there is no line for under, because the food for several is still being put together
export function portionLine(f: Food, grams: number, scale = 1, n = 1): string | null {
  const p = portionOf(f, scale);
  if (n > 1) {
    const each = grams / n; if (each <= p.max) return null;
    return w(p.scaled ? "plate.forNOverMeal" : "plate.forNOver", { grams: Math.round(grams), n, each: Math.round(each), food: (l) => (l === "en" ? f.name.split(",")[0].trim().toLowerCase() : foodNameIn(l, f).split(",")[0].trim()), min: Math.round(p.min), max: Math.round(p.max) });
  }
  if (grams <= p.max && grams >= p.min) return null;
  const short = f.name.split(",")[0].trim().toLowerCase();
  if (grams > p.max && p.piece) { const n = Math.round(grams / p.piece.grams); return `${f.serving && f.serving.grams > 0 ? wn("plate.gIsServings", n, { grams: Math.round(grams), serving: p.piece.name }) : wn("plate.gIsBars", n, { grams: Math.round(grams) })} ${p.note}`.trim(); }
  const food = (l: Lang) => (l === "en" ? short : foodNameIn(l, f).split(",")[0].trim());
  if (grams > p.max) return w(p.scaled ? "plate.overMealPortion" : "plate.overPortion", { grams: Math.round(grams), food, min: p.min, max: p.max }) + (p.note && !p.scaled ? ` ${p.note}` : "");
  // DT203 release 2 (0.3.77): in Srpski the food stands after a colon, so no word changes its ending
  return w("plate.underPortion", { grams: Math.round(grams), food: (l) => (l === "en" ? short : foodNameIn(l, f).split(",")[0].trim()), min: p.min, max: p.max });
}
// DT96 (0.2.89, board Stories61; Milan 24 October 17:04): Add puts a food on the plate at its normal portion: a piece when the
// pack prints one (1 bar, 1 can), one M egg or banana when it is counted, else the middle of its range, to 5 g. Before, every
// Add landed at 150 g (50 g under PD 3), so a bar came as 3 bars and yeast as 150 g.
// DT135: for a bigger meal, the middle of the meal's range (one meal a day: pasta 40 to 360 g dry starts at 200 g)
export function startGrams(f: Food, scale = 1): number {
  if (f.serving && f.serving.grams > 0) return f.serving.grams;
  const k = kindOf(f.name);
  if (k) return gramsOfOne({ kind: k, size: "M" });
  const p = portionOf(f, scale);
  if (p.piece) return p.piece.grams;
  const mid = (p.min + p.max) / 2;
  return mid < 20 ? Math.round(mid) : Math.round(mid / 5) * 5;
}

// C52 (DT150, 0.2.131, board Stories102; Coach Milan 29 October 00:19 to 00:24, Go at 08:33): a dish keeps its proportions.
// On a plate in parts (a base, a filling, a topping), Fit sizes the part with the most protein as a whole: every free food in
// it by the same factor, so a filling keeps its quark to egg; the other parts stay. The factor stays between half and twice,
// and no food goes past its portion (C12, C49): then the part is as big as it can be, and the line says so.
type Item = { id: string; food: Food; grams: number; locked?: boolean; part?: string };
const KIND_WORD: Record<string, WordKey> = { egg: "fit.wholeEggs", banana: "fit.wholeBananas", apple: "fit.wholeApples" };
const roundG = (g: number) => (g < 20 ? Math.round(g) : Math.round(g / 5) * 5);
export function fitPart<T extends Item>(items: T[], target: number, scale = 1): { items: T[]; part: string; factor: number; reached: boolean; whole?: string } | null {
  const parts = [...new Set(items.map((i) => i.part).filter((x): x is string => !!x))];
  if (parts.length < 2) return null;
  const pk = (its: T[]) => ({ p: its.reduce((n, i) => n + ((i.food.protein ?? 0) * i.grams) / 100, 0), k: its.reduce((n, i) => n + ((i.food.calories ?? 0) * i.grams) / 100, 0) });
  // the part that can lift the plate: its free foods have the most protein per energy
  const cands = parts.map((part) => { const free = items.filter((i) => i.part === part && !i.locked); const x = pk(free); return { part, free, pd: x.k > 0 ? (100 * x.p) / x.k : -1 }; }).filter((c) => c.free.length > 0);
  if (!cands.length) return null;
  const all = pk(items), pd0 = all.k > 0 ? (100 * all.p) / all.k : 0;
  const up = pd0 < target;
  // to lift the plate, the densest part grows; above the target, the least dense part grows (more food, the same dish)
  const c = up ? cands.sort((a, b) => b.pd - a.pd)[0] : cands.sort((a, b) => a.pd - b.pd)[0];
  const g = pk(c.free), rest = { p: all.p - g.p, k: all.k - g.k };
  const den = g.p - (target * g.k) / 100;
  let s = Math.abs(den) < 1e-9 ? 1 : ((target * rest.k) / 100 - rest.p) / den;
  if (!Number.isFinite(s) || s <= 0) s = up ? 2 : 1;
  let lo = 0.5, hi = 2;
  for (const i of c.free) { const r = portionOf(i.food, scale); if (i.grams > 0) { hi = Math.min(hi, Math.max(1, r.max / i.grams)); lo = Math.max(lo, Math.min(1, r.min / i.grams)); } }
  let f = Math.min(hi, Math.max(lo, s));
  const capped = Math.abs(f - s) >= 0.01;
  let whole: string | undefined;
  // an egg is whole: the part grows by what makes its counted food whole pieces, so the proportions hold to the egg
  const counted = c.free.find((i) => kindOf(i.food.name));
  if (counted && counted.grams > 0) {
    const k = kindOf(counted.food.name)!, one = gramsOfOne((counted as { count?: Parameters<typeof gramsOfOne>[0] }).count ?? { kind: k, size: "M" });
    let n = Math.max(1, Math.round((counted.grams * f) / one));
    if ((n * one) / counted.grams > hi + 0.01 && n > 1) n -= 1;
    const f2 = (n * one) / counted.grams;
    if (Math.abs(f2 - f) >= 0.01) whole = w(KIND_WORD[k] ?? "fit.wholePieces");
    f = f2;
  }
  const next = items.map((i) => (c.free.some((x) => x.id === i.id) ? { ...i, grams: i === counted ? Math.round(i.grams * f) : roundG(i.grams * f) } : i));
  return { items: next, part: c.part, factor: Math.round(f * 100) / 100, reached: !capped, whole };
}
// the factor in words: a third more, half as much again, 20 % less
export function factorWords(f: number): string {
  const d = Math.round((f - 1) * 100);
  if (d === 0) return w("fit.asItWas");
  const k: Record<number, WordKey> = { 25: "fit.quarterMore", 33: "fit.thirdMore", 50: "fit.halfAgain", 100: "fit.twiceAsMuch", [-25]: "fit.quarterLess", [-33]: "fit.thirdLess", [-50]: "fit.halfAsMuch" };
  return k[d] ? w(k[d]) : d > 0 ? w("fit.pctMore", { d }) : w("fit.pctLess", { d: -d });
}
