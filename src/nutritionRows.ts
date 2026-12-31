// DT356 step 2 (0.4.39, board Stories358, AC12 and AC13): the rows of the one Nutrition table (components/NutritionTable.tsx) as numbers
import { FIBRE_PER_1000_KCAL } from "./letters";
import { nutritionOf } from "./nutrition";
import { aggregate, type Ingredient } from "./pilot";
import { w, type WordKey } from "./words";

const NAME: Record<string, WordKey> = { fat: "letters.name.fat", carbs: "letters.name.carbs", fibre: "letters.name.fibre", protein: "letters.name.protein" };
export type TableRow = { key: string; name: string; unit: string; sub: boolean; whole: boolean; one: number | null; all: number | null; per100: number | null; day: number | null; atLeast?: true };
// the rows as numbers, never rounded here; n: for how many portions the foods are
export function tableRows(items: Ingredient[], n: number, day: { kcal: number; protein: number; fats: number; carbs: number } | null): TableRow[] {
  const t = nutritionOf(items, n); if (!t) return [];
  const a = aggregate(items), share = (x: number | null, of: number | undefined) => (x === null || !of ? null : (100 * x) / of);
  const dayOf: Record<string, number | undefined> = day ? { energy: day.kcal, fat: day.fats, carbs: day.carbs, fibre: (FIBRE_PER_1000_KCAL * day.kcal) / 1000, protein: day.protein } : {};
  const rows: TableRow[] = [{ key: "weight", name: w("letters.weight"), unit: "g", sub: false, whole: true, one: t.grams / n, all: t.grams, per100: 100, day: null },
    ...t.rows.map((r): TableRow => ({ key: r.key, name: NAME[r.key] ? w(NAME[r.key]) : r.label, unit: r.unit, sub: r.sub, whole: r.unit === "kcal", one: r.serving, all: r.all, per100: r.per100, day: share(r.serving, dayOf[r.key]) }))];
  // fibre is voluntary on a label. A food with none by nature (olive oil, src/fibre0.ts) counts as 0; when other foods have no value the
  // table says what the rest give, at least that much
  if (!rows.some((r) => r.key === "fibre")) {
    const all = a.fiber ?? null, g = all ?? (a.fiberMissing?.length && a.fiberMissing.length < items.length ? a.fiberKnown ?? null : null);
    if (g !== null) rows.splice(rows.findIndex((r) => r.key === "protein"), 0, { key: "fibre", name: w(NAME.fibre), unit: "g", sub: false, whole: false, one: g / n, all: g, per100: (100 * g) / t.grams, day: share(g / n, dayOf.fibre), ...(all === null ? { atLeast: true as const } : {}) });
  }
  return rows;
}
