// B152 (0.3.216, board Stories318; Coach Milan, A 2 December 09:58, Go 20:05): a photo read onto a plate that has foods.
// Which of the photo's foods are on the plate already, and how much of the plate the photo shows. Done in code, not by the AI.
import { aggregate, type Ingredient } from "./pilot";
import { basicOf } from "./foodId";
import { kindWords } from "./swap";
import { locOf, getLang } from "./lang";

// a few foods go by two names that the table does not join; prawns and shrimp are one kind
const SAME: Record<string, string> = { prawn: "shrimp", prawns: "shrimp", shrimps: "shrimp", garnele: "shrimp", garnelen: "shrimp", skampi: "shrimp", kozice: "shrimp", kozica: "shrimp" };
const one = (w: string) => SAME[w] ?? (w.length > 4 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w);
// the food's kind: its words up to the first comma, without its state (raw, cooked, dry) and numbers
export const kindKey = (name: string) => kindWords(name).map(one).join(" ");

export function onPlateAlready(a: Ingredient, b: Ingredient): boolean {
  if (a.food.id === b.food.id) return true;
  const ra = basicOf(a.food)?.id, rb = basicOf(b.food)?.id;
  if (ra && ra === rb) return true;
  const ka = kindKey(a.food.name);
  return ka.length > 1 && ka === kindKey(b.food.name);
}

export type PhotoSame = {
  same: number[]; // the photo's foods on the plate already, by place in the read
  fresh: number[]; // the photo's foods new to the plate
  readKcal: number; // the photo's energy of the foods on the plate already
  plateKcal: number; // the plate's energy of the same foods
  n: number | null; // how many portions of the plate the photo is; null under 2
};

const kcal = (items: Ingredient[]) => aggregate(items).calories ?? 0;

export function photoSame(plate: Ingredient[], read: Ingredient[]): PhotoSame | null {
  const same: number[] = [], fresh: number[] = [], on = new Set<Ingredient>();
  read.forEach((r, i) => { const hit = plate.filter((p) => onPlateAlready(p, r)); if (hit.length) { same.push(i); hit.forEach((h) => on.add(h)); } else fresh.push(i); });
  if (!same.length) return null;
  const readKcal = kcal(same.map((i) => read[i])), plateKcal = kcal([...on]);
  const ratio = readKcal > 0 ? plateKcal / readKcal : 0;
  return { same, fresh, readKcal, plateKcal, n: ratio >= 1.5 ? Math.round(ratio) : null };
}

// energy as it is said, to the nearest 10: about 500 kcal, about 3,080 kcal
export const r10 = (k: number) => Math.round(k / 10) * 10;
// foods in words, as the language joins them: mixed salad; rice and beans; rice, beans and corn
export const listWords = (xs: string[]) => { try { return new (Intl as any).ListFormat(locOf(getLang()), { style: "long", type: "conjunction" }).format(xs) as string; } catch { return xs.join(", "); } };
