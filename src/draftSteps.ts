// Chef Mealan drafts a recipe's steps (0.2.10, board CH, CH5; marks 0.2.18, IM9; parts 0.2.19, IM17), shared by the recipe page
// and How to make it on the Plate (0.2.20, board IM19b). The foods go as {1}, {2}; a draft that fails the checks goes back once.
import type { Ingredient, Meal, StepMark } from "./pilot";
import { fromDraft, tokenOf, TOKEN, waterOut } from "./steps";
import { needsFood } from "./dishRead";
import { textLang } from "./lang";
import { movesFromDraft } from "./cook";
import { w } from "./words";

export type Drafted = { ok: true; steps: string[]; marks?: StepMark[]; kitchen?: string; parts?: string[]; moves?: import("./pilot").StepMoves } | { ok: false; why: string; cannot?: boolean };
// changed: a dish changed on the plate (0.2.23, IM23), how its foods differ from the original, so the marks say "your change"
export async function draftSteps(meal: Meal, o: { library: string[]; equipment: string[]; kitchens: string[]; changed?: string[]; tastes?: ReturnType<typeof import("./tasteChips").tasteForReq> }): Promise<Drafted> {
  const items = meal.items.filter((i) => i.grams > 0);
  const ask = async (failed?: string): Promise<Drafted> => {
    const res = await fetch("/api/steps", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title: meal.title, items: items.map((i) => ({ name: i.food.name, grams: i.fry?.pot ?? i.grams, part: i.part ?? "" })), optional: (meal.optional ?? []).map((x) => ({ name: x.name, part: x.part ?? "" })), kitchens: o.kitchens, failed,
      original: meal.source?.steps ?? [], ...(meal.cooking?.length ? { cooking: meal.cooking } : {}), equipment: o.equipment, makes: meal.makes ?? null, ...(o.changed?.length ? { changed: o.changed } : {}), ...(o.tastes ? { tastes: o.tastes } : {}) }) });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(d.error || w("recipe.chefMealanCouldNotAnswer"));
    if (typeof d.cannot === "string" && d.cannot) return { ok: false, why: d.cannot, cannot: true };
    // optional foods may be named in words, where the original puts them (IM17)
    const optNames = new Set((meal.optional ?? []).map((x) => x.name.toLowerCase()));
    const r = fromDraft(d.steps ?? [], items, o.library.filter((n) => !optNames.has(n.toLowerCase())));
    const parts = Array.isArray(d.parts) && items.some((i) => i.part) ? (d.parts as unknown[]).map((x) => String(x ?? "")) : undefined;
    // DT217 (0.3.56): the moves read aloud in cook mode, checked; a step that fails gets them in code
    const moves = r.ok ? movesFromDraft(d.moves, (d.steps ?? []).map((x: unknown) => String(x).replace(/\s+/g, " ").trim()).filter(Boolean), items, tokenOf) : undefined;
    return r.ok ? { ...r, ...(moves ? { moves } : {}), ...(Array.isArray(d.marks) ? { marks: d.marks as StepMark[] } : {}), ...(typeof d.kitchen === "string" ? { kitchen: d.kitchen } : {}), ...(parts ? { parts } : {}) } : r;
  };
  const first = await ask();
  return first.ok || (first as { cannot?: boolean }).cannot ? first : ask((first as { why: string }).why);
}

// DT391 (0.4.26): one step written again without a food that is out. The foods go as {1}, {2} and come back as the step's own; an answer
// that still names the food, or types an amount, goes back once. null: Chef Mealan could not be reached or could not do it, and the
// step opens for me to write
export async function rewriteStep(o: { title: string; steps: string[]; n: number; items: Ingredient[]; gone: Ingredient; name: string }): Promise<string | null> {
  const left = o.items.filter((i) => i.grams > 0), at = (id: string) => left.findIndex((i) => i.id === id) + 1;
  const plain = (s: string) => s.replace(TOKEN, (_m, id: string, name: string) => (at(id) ? `{${at(id)}}` : name)), lang = textLang(o.steps.map((s) => s.replace(TOKEN, (_m, _i, name) => name)).join(" "));
  const ask = async (failed?: string): Promise<{ step?: string; why?: string }> => {
    const res = await fetch("/api/step", { method: "POST", headers: { "Content-Type": "application/json" }, signal: AbortSignal.timeout?.(25000), body: JSON.stringify({ title: o.title, foods: left.map((i) => ({ name: i.food.name, grams: i.grams })), steps: o.steps.map(plain), n: o.n + 1, without: o.name, failed }) });
    if (!res.ok) throw new Error("no answer");
    const raw = String((await res.json())?.step ?? "").replace(/\s+/g, " ").trim(); if (!raw) throw new Error("no answer");
    if ([...raw.matchAll(/\{(\d+)\}/g)].some((m) => !left[Number(m[1]) - 1])) return { why: "a {n} is not a food of this recipe" };
    const step = raw.replace(/\{(\d+)\}/g, (_m, k: string) => tokenOf(left[Number(k) - 1]));
    if (/[{}]/.test(step)) return { why: "write a food as {n}" };
    if (needsFood(step, o.gone, left, lang)) return { why: `it still names ${o.name}` };
    if (/\{\d+\}/.test(raw) && /\b\d+\s?(g|grams?|kg|ml)\b/i.test(waterOut(raw))) return { why: "an amount is typed in the words" };
    return { step };
  };
  try { const a = await ask(); return a.step ?? (await ask(a.why)).step ?? null; } catch { return null; }
}
