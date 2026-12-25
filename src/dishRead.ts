// DT391 (0.4.26, boards Stories344 and Stories344-2; Coach Milan, Go 25 December 2026, 19:28): the steps read against the foods, by
// the app itself, in the language of the steps, with no AI. Two things it finds: water the steps use that Foods does not have (with
// the salt and pepper that are missing too), and a step that still needs a food I took out. Water that is poured off, or only rinses
// or soaks, is not in the dish, so it is not missing. Plain values in, plain values out.
import type { Food, Ingredient, Meal, PilotState } from "./pilot";
import { textLang, type Lang } from "./lang";
import { REFERENCE, namesOf, referenceFood } from "./reference";
import { TOKEN } from "./steps";

export type DishKey = "water" | "salt" | "pepper";
// grams for the whole recipe; guess: the steps give no amount, so it is Chef Mealan's
export type Missing = { key: DishKey; grams: number; guess: boolean };
export const DISH_REF: Record<DishKey, string> = { water: "water", salt: "salt", pepper: "black-pepper" };

const fold = (s: string) => String(s ?? "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/ß/g, "ss");
const GAP = " ¤ ";
const bare = (step: string) => fold(step.replace(TOKEN, GAP)).replace(/\s+/g, " ");
const langOf = (steps: string[]): Lang => textLang(steps.map((s) => s.replace(TOKEN, (_m, _i, n) => n)).join(" "));

// ---- a food that is water, salt or black pepper, by any of its names ----
const IS: Record<DishKey, RegExp> = {
  water: /^((mineral|sparkling|still|tap) )?(water|wasser|leitungswasser|mineralwasser|voda|mineralna voda)\b(?! ?melon)/,
  salt: /^((sea|table|rock|fine|coarse|kosher|iodi[sz]ed|himalayan) )?salt\b|^(meer|stein|tafel)?salz\b|^((morska|kuhinjska) )?so\b(?!-)/,
  pepper: /^((black|white|ground) )?pepper(,? ?(black|white|ground).*)?$|^((schwarzer|weisser) )?pfeffer\b|^((crni|beli|mleveni) )?biber\b/,
};
const isKind = (k: DishKey, name: string) => IS[k].test(fold(name).trim());
export const isSeasoning = (name: string) => (Object.keys(IS) as DishKey[]).some((k) => isKind(k, name));
const has = (k: DishKey, items: Ingredient[], cooking: string[]) => items.some((i) => i.grams > 0 && (i.food.refId === DISH_REF[k] || isKind(k, i.food.name))) || cooking.some((c) => isKind(k, c));

// ---- amounts ----
const NUM = "(?:\\d+\\s+\\d+\\s*/\\s*\\d+|\\d+\\s*/\\s*\\d+|\\d+\\s*[½¼¾]|\\d+(?:[.,]\\d+)*|[½¼¾]|(?:half an?|an? half|einen halben|ein halber|eine halbe|pola|an?|one|two|three|ein(?:en|e)?|zwei|drei|jedan|jednu|jedna|dva|dve|tri)\\b)";
const WORD_N: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, ein: 1, eine: 1, einen: 1, zwei: 2, drei: 3, jedan: 1, jednu: 1, jedna: 1, dva: 2, dve: 2, tri: 3 };
const FR: Record<string, number> = { "½": 0.5, "¼": 0.25, "¾": 0.75 };
export function numberIn(x: string): number {
  const t = x.trim();
  if (/half|halb|pola/.test(t)) return 0.5;
  if (t in WORD_N) return WORD_N[t];
  const mix = t.match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/); if (mix) return Number(mix[1] ?? 0) + Number(mix[2]) / Math.max(1, Number(mix[3]));
  const f = t.match(/^(\d+)?\s*([½¼¾])$/); if (f) return Number(f[1] ?? 0) + FR[f[2]];
  if (/^\d{1,3}([.,]\d{3})+$/.test(t)) return Number(t.replace(/[.,]/g, "")); // 1.000 ml, 1,000 ml
  return Number(t.replace(",", "."));
}
const UNITS: [string, number][] = [
  ["ml|millilit(?:er|re)s?|mililit(?:ar|ra|ara)", 1], ["cl", 10], ["dl|deci|decilit(?:ar|ra|ara)", 100], ["l|lit(?:er|ers|re|res|ar|ra|ara)", 1000], ["kg", 1000], ["g|gr|grams?|gramm|grama?", 1],
  ["cups?|tassen?|solj[aeu]", 250], ["glass(?:es)?|glas|glaser|cas[aeu]", 200], ["tbsp|tablespoons?|el|essloffel|(?:supen[aeu] )?kasik[aeu]", 15], ["tsp|teaspoons?|tl|teeloffel|kasicic[aeu]", 5], ["pints?", 500],
];
const UNIT = `(?:${UNITS.map(([u]) => u).join("|")})`;
const unitOf = (u: string) => UNITS.find(([r]) => new RegExp(`^(?:${r})$`).test(u.trim()))![1];
const BETWEEN = "(?:\\s+(?:of|the|more|extra|about|hot|cold|warm|lukewarm|boiling|fresh|salted|(?:heiss|kalt|warm|kochend|lauwarm|frisch)(?:e[snrm]?)?|(?:topl|hladn|vrel|kljucal|mlak|obicn|cist)\\w*)){0,3}";
const amountsOf = (t: string, noun: string): number[] => {
  const out: number[] = [];
  for (const m of t.matchAll(new RegExp(`(${NUM})\\s*(${UNIT})\\b\\.?${BETWEEN}\\s+${noun}`, "g"))) out.push(numberIn(m[1]) * unitOf(m[2]));
  for (const m of t.matchAll(new RegExp(`${noun}\\s*[,(:]\\s*(?:about |ca\\.? |oko )?(${NUM})\\s*(${UNIT})\\s*(?=[).,;]|$)`, "g"))) out.push(numberIn(m[1]) * unitOf(m[2]));
  return out.filter((n) => n > 0);
};

// ---- water in the steps ----
const WATER_W = "(?:water|wasser|leitungswasser|voda|vode|vodu|vodom|vodi)";
const NOT_WATER = new RegExp(`\\b(?:coconut|rose|tonic|blossom|pasta|cooking|starchy|ice|kokosov[aeu]|ruzin[aeu]|ledena?)\\s+${WATER_W}\\b|\\b${WATER_W}\\s+(?:bath|chestnuts?)\\b`, "g");
const RINSE = /\b(rinse|wash|soak\w*|under (?:cold |running )*water|abspul\w*|spul\w*|wasch\w*|einweich\w*|unter (?:fliessendem|kaltem)\w*|isp(?:e?r|ir)\w*|oper\w*|pere\w*|potop\w*|nakvas\w*|pod (?:mlazom|tekucom|hladnom))\b/;
const DRAIN = /\b(drain|strain|pour (?:it |the water )?(?:off|away|out)|discard the (?:cooking )?(?:water|liquid)|colander|abgiess\w*|abseih\w*|abtropf\w*|giess\w* .{0,30}\bab\b|ocedi\w*|proced\w*|odli\w*|prospi\w*|cediljk\w*)\b/;
const LITTLE = new RegExp(`\\b(?:splash|dash|little|bit|drops?|schuss|etwas|wenig|spritzer|malo|kap|mrvicu)\\b(?:\\s+\\w+){0,2}\\s+${WATER_W}\\b`);
const IN_WATER = new RegExp(`\\b(?:in|u|im)(?:\\s+(?!(?:a|the|ein|dem|etwas|malo)\\b)\\w+){0,3}\\s+${WATER_W}\\b`);
// parts of a step that say one thing: rinse the lentils | cover them with water
const clauses = (t: string) => t.split(/[.!?;](?=\s|$)|,(?!\d)|\b(?:and|then|und|dann|zatim|pa|i)\b/);
type Water = { ml: number; little: boolean; none: boolean };
function waterOf(steps: string[]): Water {
  const texts = steps.map((s) => bare(s).replace(NOT_WATER, " ")), W = new RegExp(`\\b${WATER_W}\\b`);
  let ml = 0, open = false, little = false;
  texts.forEach((t, k) => {
    if (!W.test(t)) return;
    const at = t.search(W), after = `${t.slice(at)} . ${texts[k + 1] ?? ""}`;
    if (DRAIN.test(after)) return; // what is poured off is not in the dish
    const kept = clauses(t).filter((c) => W.test(c) && !RINSE.test(c)); if (!kept.length) return;
    // cooked in water, with no amount: the water of a pot, not of the dish (soften the leaves in hot water)
    const inIt = kept.every((c) => IN_WATER.test(c) && !amountsOf(c, WATER_W).length);
    if (inIt && !amountsOf(t, WATER_W).length) return;
    const n = RINSE.test(t) ? kept.flatMap((c) => amountsOf(c, WATER_W)) : amountsOf(t, WATER_W);
    if (n.length) ml += n.reduce((a, b) => a + b, 0); else if (kept.every((c) => LITTLE.test(c))) little = true; else open = true;
  });
  return { ml, little, none: !ml && !open && !little };
}

// ---- salt and pepper in the steps ----
const SALT: Record<Lang, RegExp> = { en: /\bsalt\b(?!ed)/, de: /\b(?:meer)?salz(?:en|e)?\b/, "sr-Latn": /\b(?:so|soli|solju|posoli\w*)\b/ };
const PEPPER: Record<Lang, RegExp> = {
  en: /\b(?:black|white|ground|cracked) pepper\b|\bsalt\b[^.;¤]{0,12}(?<!bell |red |green |yellow |sweet )\bpepper\b|\bpepper\b[^.;¤]{0,6}\bsalt\b|\b(?:pinch|bit|little|twist|some) of pepper\b|\bwith pepper\b|(?:^|[.;] )pepper\b/,
  de: /\bpfeffer(?:n|e)?\b/, "sr-Latn": /\b(?:biber|bibera|biberom|pobiber\w*)\b/,
};
const WITHOUT = /\b(?:no|without|ohne|bez)\s+(?:\w+\s+(?:or|oder|ili)\s+)?(?:salt|pepper|salz|pfeffer|soli|bibera)\b/g;
const PINCH = /\b(?:pinch(?:es)?|prisen?|prstohvat\w*)\b/;
function seasonOf(k: "salt" | "pepper", steps: string[], l: Lang): { grams: number; there: boolean } {
  const noun = k === "salt" ? "(?:salt|salz|soli|so)" : "(?:(?:black |ground )?pepper|pfeffer|bibera?)", spoon = k === "salt" ? 1.2 : 0.46;
  let grams = 0, there = false;
  for (const s of steps) {
    const t = bare(s).replace(WITHOUT, " "); if (!(k === "salt" ? SALT : PEPPER)[l].test(t)) continue;
    there = true;
    for (const m of t.matchAll(new RegExp(`(${NUM})\\s*(${UNIT})\\b\\.?${BETWEEN}\\s+${noun}\\b`, "g"))) { const u = unitOf(m[2]); grams += numberIn(m[1]) * u * (u === 1 || u >= 1000 ? 1 : spoon); }
    if (new RegExp(`${PINCH.source}(?:\\s+of)?\\s+${noun}\\b`).test(t)) grams += 1;
  }
  return { grams: grams > 0 ? Math.max(1, Math.round(grams)) : 0, there };
}

// What the steps use and Foods does not have. Salt and pepper alone say nothing (AC3): the list is empty unless water is missing.
const DRY = /\b(dry|dried|uncooked|raw)\b|\btrocken\b|\bsuv[aeio]?\b/, DRINKS = /lentil|bean|pea|chickpea|rice|barley|quinoa|bulgur|couscous|oat|pasta|noodle|linse|bohne|reis|hafer|nudel|sociv|pasulj|pirin|ovs|jecam|leblebi/;
export function missingIn(steps: string[], items: Ingredient[], cooking: string[] = [], serves = 1): Missing[] {
  const real = steps.filter((s) => s.trim()), on = items.filter((i) => i.grams > 0 && !i.optional);
  if (!real.length || !on.length || has("water", on, cooking)) return [];
  const wt = waterOf(real); if (wt.none) return [];
  const n = Math.max(1, Math.round(serves)), dry = on.filter((i) => DRINKS.test(fold(i.food.name)) && (DRY.test(fold(i.food.name)) || i.food.calories! > 250)).reduce((a, i) => a + i.grams, 0);
  // no amount in the steps: a splash is 50; dry lentils, beans, rice take two and a half times their weight; else 100 a serving
  const guess = wt.little && !dry ? 50 : Math.max(100, Math.round((dry ? dry * 2.5 : n * 100) / 50) * 50);
  const out: Missing[] = [{ key: "water", grams: wt.ml ? Math.max(1, Math.round(wt.ml)) : guess, guess: !wt.ml }], l = langOf(real);
  for (const k of ["salt", "pepper"] as const) {
    if (has(k, on, cooking)) continue;
    const x = seasonOf(k, real, l); if (!x.there) continue;
    out.push({ key: k, grams: x.grams || Math.max(1, Math.round(n * (k === "salt" ? 1.5 : 0.3))), guess: !x.grams });
  }
  return out;
}

// Add to Foods: the foods of the library when they are there, else new ones from the table. season marks them as the steps' own, so
// Chef Mealan's count of servings and the foods the steps were written for do not change with them
export function addMissing(items: Ingredient[], foods: Food[], miss: Missing[], newId: () => string, rows: string[] = miss.map(() => newId())): { items: Ingredient[]; foods: Food[]; ids: string[] } {
  const lib = [...foods], out = [...items], ids: string[] = [];
  for (const [at, m] of miss.entries()) {
    const r = REFERENCE.find((x) => x.id === DISH_REF[m.key])!, names = new Set(namesOf(r).map(fold));
    let food = lib.find((f) => f.refId === r.id) ?? lib.find((f) => names.has(fold(f.name).trim()));
    if (!food) { food = referenceFood(r, null, newId); lib.push(food); }
    const id = rows[at]; ids.push(id); out.push({ id, food, grams: m.grams, locked: false, season: true });
  }
  return { items: out, foods: lib, ids };
}
// the same on a recipe's own page: the recipe with them, its portion with them
export const recipeWith = (m: Meal, items: Ingredient[]): Meal => { const g = items.reduce((a, i) => a + (i.grams > 0 ? i.grams : 0), 0); return { ...m, items, portion: m.makes && m.makes.n >= 1 ? Math.max(1, Math.round(g / m.makes.n)) : g }; };

// ---- a step that still needs a food ----
const PLAIN = new Set(["raw", "dry", "dried", "cooked", "fresh", "frozen", "whole", "low", "fat", "extra", "virgin", "light", "large", "small", "white", "red", "green", "yellow", "brown", "black", "ground", "chopped", "sliced", "canned", "tinned", "baking", "roh", "gekocht", "frisch", "trocken", "sirov", "sirova", "sirovo", "kuvan", "kuvana", "kuvano", "sveze", "svezi", "with", "and", "the", "und", "mit"]);
const DE_HEAD = ["ol", "milch", "kase", "fleisch", "mehl", "zucker", "bruhe", "bohnen", "reis", "nudeln", "butter", "joghurt", "sahne", "quark", "filet", "brust", "sosse", "essig", "saft", "brot", "pulver", "salat", "kartoffeln", "zwiebeln", "tomaten"];
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// one word whatever its ending: tomato, tomatoes; Karotte, Karotten; ulje, ulja, ulju; pirinač, pirinča
function wordRe(x: string, l: Lang): string {
  if (l === "de") { const s = x.replace(/(en|n|e)$/, ""); return s.length >= 3 ? `${esc(s)}(?:e|en|n|er|ern|s|es)?` : `${esc(x)}(?:e|en|n|s|es)?`; }
  if (l === "sr-Latn") {
    const s = x.replace(/[aeiou]$/, ""), st = s.length >= 2 ? s : x, gone = st.replace(/a([^aeiou])$/, "$1"), end = "(?:a|e|i|o|u|om|em|og|im|ih|oj|ama|ima|ovi|ova|ove|evi|eva|eve)?";
    return gone !== st && gone.length >= 4 ? `(?:${esc(st)}|${esc(gone)})${end}` : `${esc(st)}${end}`;
  }
  const s = x.replace(/ies$/, "y").replace(/oes$/, "o").replace(/([^s])s$/, "$1");
  return s.endsWith("y") ? `${esc(s.slice(0, -1))}(?:y|ies)` : `${esc(s)}(?:s|es)?`;
}
const partsOfName = (name: string) => fold(name.split(",")[0]).replace(/\([^)]*\)/g, " ").split(/[^a-z0-9]+/).filter((x) => x.length > 1 && !PLAIN.has(x) && !/^\d/.test(x));
// the names a food has in the language of the steps
function namesIn(f: Food, l: Lang): string[] {
  const r = f.refId ? REFERENCE.find((x) => x.id === f.refId) : REFERENCE.find((x) => namesOf(x).some((n) => fold(n.split(",")[0]) === fold(f.name.split(",")[0])));
  return [...new Set([f.name, ...(r ? [l === "de" ? r.de : l === "sr-Latn" ? r.sr : r.en] : [])])];
}
// the words that mean this food in a step: its last word (oil), its first when it names the food (chicken breast, not olive oil),
// and in German the head of a long word (Öl for Olivenöl)
const wordsFor = (f: Food, l: Lang): string[] => [...new Set(namesIn(f, l).flatMap((n) => {
  const p = partsOfName(n); if (!p.length) return [];
  const last = p[p.length - 1], head = l === "de" ? DE_HEAD.filter((h) => last.length > h.length + 1 && last.endsWith(h)) : [];
  const first = /^(breast|breasts|mince|fillets?|thighs?|steaks?|brust|filet|hack|grudi|file|mleveno|powder|flakes)$/.test(last) ? [p[0]] : [];
  return [last, ...first, ...head];
}))].filter((x) => x.length >= 2);
export function needsFood(step: string, gone: Ingredient, left: Ingredient[], l: Lang): boolean {
  for (const m of step.matchAll(TOKEN)) if (m[1] === gone.id) return true;
  const t = bare(step), others = left.filter((i) => i.grams > 0 && i.id !== gone.id);
  const hit = (re: string) => new RegExp(`(?<![a-z0-9])${re}(?![a-z0-9])`).test(t);
  // its whole name first: beli luk is not crni luk
  if (namesIn(gone.food, l).some((n) => { const p = fold(n.split(",")[0]).split(/[^a-z0-9]+/).filter(Boolean); return p.length > 1 && hit(p.map((x) => wordRe(x, l)).join("\\s+")); })) return true;
  // a word another food of the recipe also has says nothing about this one: the oil that is left may be the oil of the step
  return wordsFor(gone.food, l).some((x) => hit(wordRe(x, l)) && !others.some((o) => namesIn(o.food, l).some((n) => partsOfName(n).some((y) => y === x || y.endsWith(x) || new RegExp(`^${wordRe(x, l)}$`).test(y)))));
}
// the first step that still needs a food that is out; n counts from 0
export function stepNeeds(steps: string[], gone: Ingredient[], left: Ingredient[]): { n: number; food: Ingredient } | null {
  if (!gone.length) return null;
  const l = langOf(steps);
  for (let n = 0; n < steps.length; n++) { const food = gone.find((g) => needsFood(steps[n], g, left, l)); if (food) return { n, food }; }
  return null;
}
// a food named in the steps in plain words, so it is not said to be in no step
export const namedInWords = (steps: string[], i: Ingredient): boolean => {
  const k = (Object.keys(DISH_REF) as DishKey[]).find((x) => i.food.refId === DISH_REF[x] || isKind(x, i.food.name)); if (!k) return false;
  if (k === "water") return steps.some((s) => new RegExp(`\\b${WATER_W}\\b`).test(bare(s).replace(NOT_WATER, " ")));
  return seasonOf(k, steps, langOf(steps)).there;
};
// a step as words in a line: the foods by name, no amounts, short enough to read
export function stepWords(step: string, max = 160): string {
  const t = step.replace(TOKEN, (_m, _i, n) => n).replace(/\s+/g, " ").trim();
  return t.length <= max ? t : `${t.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

// ---- a step changed by Chef Mealan ----
type StepPics = Pick<PilotState, "stepPics" | "stepPicMeta">;
// the step's photo stays with the step when its words change
export const picsFollow = (s: StepPics, from: string, to: string): Partial<StepPics> => (s.stepPicMeta?.some((x) => x?.step === from) ? { stepPicMeta: s.stepPicMeta.map((x) => (x?.step === from ? { ...x, step: to } : x)) } : {});
// Undo of one step: only that step goes back, wherever it stands now; written on since, my words stay
export const stepBack = (now: string[], n: number, from: string, to: string): string[] => { const at = now[n] === to ? n : now.indexOf(to); return at < 0 ? now : now.map((x, k) => (k === at ? from : x)); };
