// DT402 step 1 (0.4.29, board Stories352, row 8): Chef Mealan writes the raw foods for a cooked meal. The shape of his answer and
// the checks every answer must hold. The server cleans what the AI sent with cleanRawFoods; the Evals page checks it with
// rawFoodChecks. Step 2, the offer in Recipe builder, builds on the same two.
// local: the name in the language of the app, when that is not English (0.4.33)
export type RawFood = { name: string; local?: string; grams: number; calories: number; protein: number; fats: number; carbs: number; fiber: number };
// what a food of the meal is: one a home cook can make (it gets raw foods), raw, or bought (both stay). Since 0.4.30 he never decides
// that a food is bought: bread, a bun and ajvar get raw foods too, and start says which answer is chosen first, make (I make it) or
// ready (It's ready). The person changes it with one tap
export type RawAnswer = { n: number; kind: "cooked" | "raw" | "bought"; start?: "make" | "ready"; raw: RawFood[]; /* 0.4.33: about how long, start to end, and how, in a few words */ mins?: number; how?: string };
// kcal: the energy of this food in the meal (0.4.33): the raw foods have about as much
export type AskedFood = { name: string; grams: number; label?: boolean; kcal?: number };

const num = (x: unknown, max: number) => { const v = Number(x); return Number.isFinite(v) && v >= 0 ? Math.min(max, v) : 0; };
// half a gram of yeast or pepper stays in, as 1 g: until 0.4.30 it was rounded to 0 and dropped
const atLeastOne = (g: number) => (g > 0 ? Math.max(1, Math.round(g)) : 0);
// Mix, form, fry. A full stop at the end, no amounts
const howOf = (d: any) => { const mins = Math.round(num(d?.minutes, 2880)), how = String(d?.how ?? "").replace(/\s+/g, " ").trim().replace(/[.!]+$/, "").slice(0, 60); return { ...(mins > 0 ? { mins } : {}), ...(how && !/\d/.test(how) ? { how: how.charAt(0).toUpperCase() + how.slice(1) } : {}) }; };
// 0.4.33: what cannot be right in his answer, food by food, so he is asked once more with the reason; still wrong, that food stays as it
// is. The raw foods have about the energy of the food, and what takes in water (rice, pasta, pulses) weighs less dry, not more
export function wrongIn(asked: AskedFood[], answer: RawAnswer[]): { n: number; why: string }[] {
  return answer.flatMap((a) => { const f = asked[a.n - 1]; if (a.kind !== "cooked" || !f) return [];
    const kcal = a.raw.reduce((k, r) => k + (r.calories * r.grams) / 100, 0), grams = a.raw.reduce((k, r) => k + r.grams, 0);
    if (f.kcal && f.kcal >= 40 && (kcal > f.kcal * 1.35 || kcal < f.kcal * 0.6)) return [{ n: a.n, why: `the raw foods of ${f.name} have ${Math.round(kcal)} kcal, it has ${Math.round(f.kcal)}` }];
    if (/\b(rice|pasta|spaghetti|noodles?|penne|couscous|bulgur|quinoa|lentils?|beans|chickpeas)\b/i.test(f.name) && /\b(cooked|boiled)\b/i.test(f.name) && a.raw[0].grams > f.grams * 0.7) return [{ n: a.n, why: `${a.raw[0].name} takes in water: dry it weighs far less than ${f.grams} g` }];
    if (grams > f.grams * 4 || grams < f.grams * 0.15) return [{ n: a.n, why: `${grams} g of raw foods cannot make ${f.grams} g of ${f.name}` }];
    return []; });
}
export const withoutWrong = (answer: RawAnswer[], wrong: { n: number }[]): RawAnswer[] => answer.map((a) => (wrong.some((x) => x.n === a.n) ? { n: a.n, kind: "bought", raw: [] } : a));
// One answer per food asked, in order. A food with a label or a barcode stays, whatever the AI said; a cooked food with no usable
// raw food stays as it is; a food he forgot stays too. null when the AI sent nothing that can be read
export function cleanRawFoods(asked: AskedFood[], data: any): RawAnswer[] | null {
  if (!data || !Array.isArray(data.foods)) return null;
  return asked.map((a, i) => {
    const d = data.foods.find((x: any) => Number(x?.n) === i + 1);
    const raw: RawFood[] = (Array.isArray(d?.raw) ? d.raw : []).slice(0, 12).map((r: any) => ({ name: String(r?.name ?? "").replace(/\s+/g, " ").trim().slice(0, 60), ...(typeof r?.local === "string" && r.local.trim() ? { local: r.local.replace(/\s+/g, " ").trim().slice(0, 60) } : {}), grams: atLeastOne(num(r?.grams, 5000)), calories: num(r?.calories, 900), protein: num(r?.protein, 100), fats: num(r?.fats, 100), carbs: num(r?.carbs, 100), fiber: num(r?.fiber, 100) })).filter((r: RawFood) => r.name && r.grams > 0);
    if (a.label) return { n: i + 1, kind: "bought", raw: [] };
    if ((d?.kind === "cooked" || d?.kind === "ready") && raw.length) return { n: i + 1, kind: "cooked", start: d.kind === "ready" ? "ready" : "make", raw, ...howOf(d) };
    if (d?.kind === "ready") return { n: i + 1, kind: "bought", raw: [] };
    return { n: i + 1, kind: d?.kind === "bought" ? "bought" : "raw", raw: [] };
  });
}

// A meal of evals/raw-foods-cases.json: its foods with kcal per 100 g, which of them one makes at home (cooked; ready: he starts on It's ready;
// needs: the yeast or the spices that have to be in, by name, 0.4.31),
// and what the raw weight can be. rule: the version of the rule the meal asks for; an answer to an older one is asked again
export type RawCase = { id: string; title: string; from: string; look: string; rule?: number; foods: { name: string; grams: number; kcal: number; label?: boolean; cooked?: boolean; ready?: boolean; needs?: string; weigh?: { raw: string; min: number; max: number } }[] };
export const ENERGY_NEAR = 0.25, SLOW_MS = 15000, NEEDED = 9;
export function rawFoodChecks(c: RawCase, answer: RawAnswer[], ms: number): Record<string, boolean> {
  const of = (i: number) => answer.find((a) => a.n === i + 1);
  const kcal = (r: RawFood[]) => r.reduce((n, f) => n + (f.calories * f.grams) / 100, 0), was = c.foods.reduce((n, f) => n + (f.kcal * f.grams) / 100, 0);
  const now = c.foods.reduce((n, f, i) => { const a = of(i); return n + (a?.kind === "cooked" ? kcal(a.raw) : (f.kcal * f.grams) / 100); }, 0);
  return {
    "every food I can make has raw foods": c.foods.every((f, i) => !f.cooked || (of(i)?.kind === "cooked" && of(i)!.raw.length > 0)),
    "raw foods and foods with a label stay": c.foods.every((f, i) => f.cooked || (!!of(i) && of(i)!.kind !== "cooked")),
    "the usual answer is chosen": c.foods.every((f, i) => !f.cooked || of(i)?.start === (f.ready ? "ready" : "make")),
    "yeast and spices are there": c.foods.every((f, i) => !f.needs || (of(i)?.raw ?? []).some((r) => new RegExp(f.needs!, "i").test(r.name))),
    "the method and the time are there": c.foods.every((f, i) => !f.cooked || (!!of(i)?.mins && !!of(i)?.how)),
    "the raw weight can be right": c.foods.every((f, i) => { if (!f.weigh) return true; const g = (of(i)?.raw ?? []).filter((r) => new RegExp(f.weigh!.raw, "i").test(r.name)).reduce((n, r) => n + r.grams, 0); return g >= f.weigh.min && g <= f.weigh.max; }),
    "about the same energy as the meal": Math.abs(now - was) <= was * ENERGY_NEAR,
    "under 15 seconds": ms < SLOW_MS,
  };
}
// the line under Run 10: how many answers the cook passed
export function passedLine(labels: (("pass" | "fail") | undefined)[]): string {
  const done = labels.filter(Boolean).length, yes = labels.filter((l) => l === "pass").length, all = labels.length;
  if (!done) return "";
  const s = `Raw foods: you passed ${yes} of ${all}.`;
  if (yes >= NEEDED) return `${s} That is enough for the offer in Recipe builder.`;
  if (done < all) return `${s} ${all - done} left to judge.`;
  return `${s} The offer in Recipe builder needs ${NEEDED}.`;
}
