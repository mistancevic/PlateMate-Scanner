// DT213 (0.3.74, board Stories172; Coach Milan 2 November 12:03 to 12:17, Go 3 November 18:21): Chef Mealan's script. Every line
// he says, by name, in one place: the screen shows it in his bubble (ChefLine) and voice (VO1) will read the same words. The
// numbers and names are filled in by code. src/chefScript.test.ts checks that no ChefLine is written anywhere but here.
import { getLang, srCount, type Lang } from "./lang";
import deLines from "./i18n/de.json" with { type: "json" };
import { wIn, wnIn, mealV } from "./words";
import { whenWords, whenIn, agoWords, agoIn } from "./cooking";
import srLines from "./i18n/sr-Latn.json" with { type: "json" };
const n = (k: number, one: string, many = `${one}s`) => `${k} ${k === 1 ? one : many}`;
const cap1 = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const CHEF = {
  // ---- the Plate ----
  photoWhose: (from: string) => `${from.replace(/\.$/, "")}. Whose plate is it, and when?`,
  // DT305 (0.3.151, board Stories230): the photo screen. He says where the photo is from and asks nothing: the meal line holds it
  photoHere: (from: string) => from,
  // 0.3.159 (DT313, board Stories250): what arrives on a plate that has foods, said in the app's words for where it comes from
  plateArrives: (what: string) => what,
  photoNoFoods: () => "I could not find foods on this photo. Take it again, from above with the whole plate in, or add the foods yourself.",
  oneDish: () => "A food here is cooked, so these foods are made together. Is this one dish? Grouped into parts, Fit keeps each part's proportions and the steps go part by part.",
  whatMoment: () => "What kind of moment?",
  // DT203 release 2 (0.3.77): the plate's time and foods come raw; each language makes its own words of them
  plateOldAte: (at: Date, plate: PlateIn) => `Your plate from ${whenWords(at)}. ${plate("en")}. Did you eat it?`,
  plateOldBeforeCook: (at: Date, plate: PlateIn) => `Before you cook: your plate from ${whenWords(at)}. ${plate("en")}. Did you eat it?`,
  plateSaveOrClear: (foods: number, since: Date | null, dish: string) => `Your plate has ${n(foods, "food")}, from ${since ? agoWords(since) : "now"}. ${dish} starts on its own plate. Shall I save yours for later, or clear it?`,
  // DT258 (0.3.112, board Stories193): the same with a photo's foods, its own line, so each language says the whole sentence
  // B146 (0.3.152, board Stories235, frame h): on the decision screen he says what the photo holds; the issue stands above him
  plateHolds: (list: string) => `The photo holds ${list}.`,
  // B152 (0.3.216, board Stories318): a photo of one portion onto the whole dish. What the photo holds, which foods are on the
  // plate already, and how much of the plate the photo is, by energy (kcal and of come written as numbers in the language)
  plateSameAll: (list: string) => `The photo holds ${list}. All of them are on your plate already.`,
  plateSameAllPart: (list: string, kcal: string, of: string, k: number) => `The photo holds ${list}. All of them are on your plate already. It looks like one portion: about ${kcal} kcal of its ${of} kcal, so about ${k} portions.`,
  plateSameSome: (list: string, fresh: string, freshN: number) => `The photo holds ${list}. ${cap1(fresh)} ${freshN === 1 ? "is" : "are"} new; the rest is on your plate already.`,
  plateSameSomePart: (list: string, fresh: string, freshN: number, kcal: string, of: string, k: number) => `The photo holds ${list}. ${cap1(fresh)} ${freshN === 1 ? "is" : "are"} new; the rest is on your plate already. It looks like one portion: about ${kcal} kcal of its ${of} kcal, so about ${k} portions.`,
  // and on the Plate, beside the photo that went with it
  photoOnPlate: () => "Your photo goes with this plate.",
  photoOnPlatePart: (kcal: string, of: string, k: number) => `Your photo is one portion of this plate: about ${kcal} kcal of its ${of} kcal, so about ${k} portions. Save it, and the recipe keeps the photo and ${k} portions.`,
  photoOnPlateAdded: (added: string, kcal: string, of: string, k: number) => `${cap1(added)} joined your plate, marked ~. The rest of your photo is one portion of this plate: about ${kcal} kcal of its ${of} kcal, so about ${k} portions.`,
  // DT308.12 (0.3.157, board Stories245, frame w): the same screen for a recipe from Recipe photo or Recipe link: what the recipe is
  plateRecipe: (title: string, foods: number) => `The recipe is ${title}: ${n(foods, "food")}.`,
  plateRecipeFor: (title: string, foods: number, makes: string) => `The recipe is ${title}: ${n(foods, "food")}, for ${makes}.`,
  plateAddPhoto: (foods: number, title: string, what: string) => `Your plate already has ${n(foods, "food")}${title ? `: ${title}` : ""}. ${what} Add them to yours, or start a new plate with them?`,
  whereGoes: () => "Where does this go?",
  // ---- cooking ----
  scanWhileCooking: (dish: string, food: string) => `You are cooking ${dish}. Shall I use this ${food} in it, put it on the Plate, or keep it in your foods?`,
  useInCook: (food: string, dish: string) => `${food}: what does it replace in ${dish}, or does it add to it?`,
  whoMadePhoto: () => "Who made it?",
  howCooking: () => "How did the cooking go?",
  resume: (dish: string, done: string) => `You were cooking ${dish}${done ? `: ${done}` : ""}. Go on where you left off?`,
  // ---- eating ----
  howMuchAte: () => "Enjoy it. How much did you eat?",
  howManyAte: (made: string) => `You made ${made}. How many did you eat?`,
  // DT312 (0.3.201, board DT312): a cooked meal that waits is asked about once; I ate it with no meal set asks which meal
  didYouEat: (dish: string) => `Did you eat your ${dish}?`,
  eatWhichMeal: () => "Which meal was it?",
  howTaste: () => "And how did it taste?",
  didTryWork: (kind: "change" | "side") => (kind === "change" ? "Did the swap work?" : "Did the side work?"),
  remember: () => "Anything you want to remember about it?",
  carryLater: () => "About 30 minutes on: how do you feel after it?",
  carryNow: (min: number) => `How do you feel after it? Answer now, or in ${n(min, "minute")}, when I ask.`,
  // ---- the day ----
  whichMeal: () => "Which meal is it?",
  whatDay: () => "What kind of day is it?",
  busyMeal: (meal: string, time: string, block: string, day: string) => `${meal} at ${time} is in a busy block, ${block}. Move it for ${day}?`,
  busyLate: (until: string, meal: string, time: string, free: number, quick: string) => `Busy until ${until}. ${meal} at ${time} leaves ${free ? `${free} minutes` : "no time"} to cook. A quick ${quick}?`,
  // DT258: with a cook the day before, its own line
  busyLateAhead: (until: string, meal: string, time: string, free: number, quick: string, day: string) => `Busy until ${until}. ${meal} at ${time} leaves ${free ? `${free} minutes` : "no time"} to cook. A quick ${quick}, or cook on ${day} and warm it up?`,
  busyCarry: (block: string, meal: string) => `Booked from ${block}. Take ${meal} along?`,
  busyTraining: (time: string, block: string, day: string) => `Training at ${time} is in a busy block, ${block}. Move it for ${day}?`,
  // ---- DT240 to DT247 (0.3.96, boards Stories182 and Stories183; Go 6 November 12:24) ----
  cookOpen: (cook: string, dish: string) => `You were cooking ${cook}. A new plate came in. Go on with ${dish}, or end it?`,
  photoLost: () => "The connection was lost. Your photo is kept.",
  // DT385 (0.4.20, AC13): Delete recipe in Recipe builder asks in his line, with no title and no icons; the way back in words
  recipeDeleteAsk: () => "Delete this recipe?",
  recipeDeleteHow: () => "It stays in the bin for 30 days, with its photos. To bring it back: Menu, then Bin, then Restore.",
  // DT397 (0.4.25, board Stories349): what a change made of a recipe, over the foods in Recipe builder; a correction that can be a
  // recipe of its own ends with the question Keep both answers
  recipeAdded: (food: string, title: string) => `${cap1(food)}, is in ${title} now.`,
  recipeAddedMore: (list: string, title: string) => `New in ${title}: ${list}.`,
  recipeOut: (food: string, title: string) => `${cap1(food)} is out of ${title} now.`,
  recipeSwapped: (food: string, old: string, title: string) => `${cap1(food)} is in ${title} now, in the place of ${old}.`,
  recipeMixed: (title: string, added: string, gone: string) => `${title} has changed. In: ${added}. Out: ${gone}.`,
  recipePageLater: () => "The page on chefmealan.com shows it once you publish the changes.",
  recipeKeepWithout: (food: string) => `Keep the one without ${food} too?`,
  recipeKeepWith: (food: string) => `Keep the one with ${food} too?`,
  recipeKeepBefore: () => "Keep the one from before too?",
  recipeOtherDish: (food: string, old: string, name: string, title: string) => `${cap1(food)} for ${old} is another dish. This is a new recipe now: ${name}. ${title} stays as it was.`,
  recipeOtherLive: (food: string, old: string, name: string, title: string) => `${cap1(food)} for ${old} is another dish. This is a new recipe now: ${name}. ${title} and its page stay as they were.`,
  recipeOtherOut: (old: string, name: string, title: string) => `Without ${old} it is another dish. This is a new recipe now: ${name}. ${title} stays as it was.`,
  recipeOtherOutLive: (old: string, name: string, title: string) => `Without ${old} it is another dish. This is a new recipe now: ${name}. ${title} and its page stay as they were.`,
  // DT391 (0.4.26, boards Stories344 and Stories344-2): the steps read against the foods; what I decide about stands right over the button
  dishMissing: () => "The steps use these, and Foods does not have them:",
  dishWrote: () => "I wrote the steps. They use these, and Foods does not have them:",
  dishAdded: (list: string) => `Added: ${list}.`,
  dishServing: (one: string, now: string, was: string) => `One ${one} is now ${now} g, not ${was} g.`,
  dishGuess: (foods: string) => `The amounts of ${foods} are my guess.`,
  dishGuessOne: (food: string) => `The amount of ${food} is my guess.`,
  dishNeeds: (n: number, step: string) => `Step ${n} still needs it: ${step}`,
  dishNeedsFood: (n: number, food: string, step: string) => `Step ${n} still needs ${food}: ${step}`,
  dishStepNow: (n: number, step: string) => `Step ${n} is changed: ${step}`,
  recipeBoth: (title: string, name: string) => `${title} is as it was. This one is a recipe of its own: ${name}.`,
  plateFills: (meal: string, kcal: string) => `Your plate already fills this ${meal.toLowerCase()}: ${kcal} kcal, in its range.`,
  secondDish: (dish: string, minutes: number, prev: string, meal: string) => `${dish}, ${n(minutes, "minute")} after your ${prev}. Dessert to your ${meal.toLowerCase()}, or its own snack?`,
  // DT250 (0.3.99, board Stories185): a recipe in another language than the app's; from and to are languages (Lang)
  recipeOther: (from: Lang, to: Lang) => `This recipe is ${inLangWord("en", from)}. Show it ${inLangWord("en", to)}?`,
  cookOther: (from: Lang, to: Lang) => `This recipe is ${inLangWord("en", from)}. Cook it ${inLangWord("en", to)}?`,
} as const;
export type ChefLineName = keyof typeof CHEF;
// DT250: "in English", "na engleskom", "auf Englisch": a language as the words of a line put it
export function inLangWord(l: Lang, of: Lang): string { return wIn(l, of === "sr-Latn" ? "lang.inSr" : of === "de" ? "lang.inDe" : "lang.inEn") ?? wIn("en", of === "sr-Latn" ? "lang.inSr" : of === "de" ? "lang.inDe" : "lang.inEn")!; }
// DT203 (0.3.76): his lines in Srpski (latinica), in src/i18n/sr-Latn.json, written in Coach Milan's table. A line goes into the
// app only once he ticked it; until then it stays English. Slots in braces ({dish}) take the values below, in his order.
// A line whose slots are English words made elsewhere (a day name, "yesterday", a calendar block) waits for the screens.
type SrSlots = (...a: any[]) => Record<string, string | null>;
const local = (): Exclude<Lang, "en"> => { const l = getLang(); return l === "en" ? "sr-Latn" : l; };
// a plate in words, in a language: its name, or its foods; null while a word of it has no ticked Serbian
export type PlateIn = (l: Lang) => string | null;
// DT258 (0.3.112, board Stories193; Go 8 November 08:21): the words his eight waiting lines take, in the phone's language.
// Srpski: a meal or a weekday after za, u or a verb takes its accusative (za večeru, u subotu, za nedelju); a name of your own stays
const EN_DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const acc = (t: string) => (t.endsWith("a") ? t.slice(0, -1) + "u" : t);
export function dayIn(l: Exclude<Lang, "en">, day: string): string {
  const i = EN_DAYS.indexOf(day);
  if (i < 0) return day;
  const t = new Date(Date.UTC(2026, 10, 1 + i, 12)).toLocaleDateString(l === "de" ? "de-DE" : "sr-Latn-RS", { weekday: "long", timeZone: "UTC" });
  return l === "de" ? t : acc(t.toLowerCase());
}
const MEAL_KEYS = ["breakfast", "lunch", "snack", "dinner", "meal"];
export function mealAcc(l: Exclude<Lang, "en">, name: string): string {
  const t = (mealV(name, true) as (x: Lang) => string | null)(l) ?? name;
  return l === "sr-Latn" && MEAL_KEYS.includes(name.toLowerCase()) ? acc(t) : t;
}
const mealIn = (name: string) => (mealV(name) as (x: Lang) => string | null)(local()) ?? name;
const minutesIn = (m: number) => (getLang() === "de" ? (m ? `${m} ${m === 1 ? "Minute" : "Minuten"}` : "keine Zeit") : srCount(m, "minut", "minuta", "minuta"));
const foodsHas = (k: number) => (getLang() === "de" ? wnIn("de", "plate.foodsCount", k) : srCount(k, "namirnicu", "namirnice", "namirnica"));
const addOrNew = (foods: number, title: string, what: string) => ({ foods: foodsHas(foods), title: title ? `: ${title}` : "", what });
const late = (until: string, meal: string, time: string, free: number, quick: string) => ({ until, meal: mealIn(meal), time, free: minutesIn(free), quick: mealAcc(local(), quick) });
export const SR_SLOTS: Partial<Record<ChefLineName, SrSlots>> = {
  photoWhose: (from: string) => ({ from: from.replace(/\.$/, "") }),
  photoHere: (from: string) => ({ from }),
  plateArrives: (what: string) => ({ what }),
  plateAddPhoto: addOrNew,
  plateHolds: (list: string) => ({ list }),
  plateSameAll: (list: string) => ({ list }),
  plateSameAllPart: (list: string, kcal: string, of: string, k: number) => ({ list, kcal, of, n: String(k) }),
  plateSameSome: (list: string, fresh: string) => ({ list, fresh: cap1(fresh) }),
  plateSameSomePart: (list: string, fresh: string, _f: number, kcal: string, of: string, k: number) => ({ list, fresh: cap1(fresh), kcal, of, n: String(k) }),
  photoOnPlatePart: (kcal: string, of: string, k: number) => ({ kcal, of, n: String(k) }),
  photoOnPlateAdded: (added: string, kcal: string, of: string, k: number) => ({ added: cap1(added), kcal, of, n: String(k) }),
  plateRecipe: (title: string, foods: number) => ({ title, foods: foodsHas(foods) }),
  plateRecipeFor: (title: string, foods: number, makes: string) => ({ title, foods: foodsHas(foods), makes }),
  busyMeal: (meal: string, time: string, block: string, day: string) => ({ meal: mealIn(meal), time, block, day: dayIn(local(), day) }),
  busyLate: late,
  busyLateAhead: (until: string, meal: string, time: string, free: number, quick: string, day: string) => ({ ...late(until, meal, time, free, quick), day: dayIn(local(), day) }),
  busyCarry: (block: string, meal: string) => ({ block, meal: mealAcc(local(), meal) }),
  busyTraining: (time: string, block: string, day: string) => ({ time, block, day: dayIn(local(), day) }),
  resume: (dish: string, done: string) => ({ dish, done: done ? `: ${done}` : "" }),
  howManyAte: (made: string) => ({ made }),
  didYouEat: (dish: string) => ({ dish }),
  scanWhileCooking: (dish: string, food: string) => ({ dish, food }),
  useInCook: (food: string, dish: string) => ({ food, dish }),
  carryNow: (min: number) => ({ minutes: getLang() === "de" ? `${min} ${min === 1 ? "Minute" : "Minuten"}` : srCount(min, "minut", "minuta", "minuta") }),
  didTryWork: (kind: "change" | "side") => ({ kind }),
  // DT238 (0.3.92): in the language on this phone, Srpski or Deutsch
  plateOldAte: (at: Date, plate: PlateIn) => ({ when: whenIn(local(), at), plate: plate(local()) }),
  plateOldBeforeCook: (at: Date, plate: PlateIn) => ({ when: whenIn(local(), at), plate: plate(local()) }),
  plateSaveOrClear: (foods: number, since: Date | null, dish: string) => ({ foods: wnIn(local(), "plate.foodsCount", foods), ago: since ? agoIn(local(), since) : wIn(local(), "ago.now"), dish }),
  // DT240 to DT247 (0.3.96): the meal's name and the minutes in the language on this phone
  cookOpen: (cook: string, dish: string) => ({ cook, dish }),
  recipeAdded: (food: string, title: string) => ({ food: cap1(food), title }),
  recipeAddedMore: (list: string, title: string) => ({ list, title }),
  recipeOut: (food: string, title: string) => ({ food: cap1(food), title }),
  recipeSwapped: (food: string, old: string, title: string) => ({ food: cap1(food), old, title }),
  recipeMixed: (title: string, added: string, gone: string) => ({ title, added, gone }),
  recipeKeepWithout: (food: string) => ({ food }),
  recipeKeepWith: (food: string) => ({ food }),
  recipeOtherDish: (food: string, old: string, name: string, title: string) => ({ food: cap1(food), old, name, title }),
  recipeOtherLive: (food: string, old: string, name: string, title: string) => ({ food: cap1(food), old, name, title }),
  recipeOtherOut: (old: string, name: string, title: string) => ({ old, name, title }),
  recipeOtherOutLive: (old: string, name: string, title: string) => ({ old, name, title }),
  dishAdded: (list: string) => ({ list }),
  dishServing: (one: string, now: string, was: string) => ({ one, now, was }),
  dishGuess: (foods: string) => ({ foods }),
  dishGuessOne: (food: string) => ({ food }),
  dishNeeds: (n: number, step: string) => ({ n: String(n), step }),
  dishNeedsFood: (n: number, food: string, step: string) => ({ n: String(n), food, step }),
  dishStepNow: (n: number, step: string) => ({ n: String(n), step }),
  recipeBoth: (title: string, name: string) => ({ title, name }),
  plateFills: (meal: string, kcal: string) => ({ meal: (mealV(meal, true) as (l: Lang) => string | null)(local()) ?? meal, kcal }),
  recipeOther: (from: Lang, to: Lang) => ({ from: inLangWord(local(), from), to: inLangWord(local(), to) }),
  cookOther: (from: Lang, to: Lang) => ({ from: inLangWord(local(), from), to: inLangWord(local(), to) }),
  secondDish: (dish: string, minutes: number, prev: string, meal: string) => ({ dish, minutes: getLang() === "de" ? `${minutes} ${minutes === 1 ? "Minute" : "Minuten"}` : srCount(minutes, "minut", "minuta", "minuta"), prev, meal: (mealV(meal, true) as (l: Lang) => string | null)(local()) ?? meal }),
};
// the slots each line takes, by name: the Serbian line names each of them once or more, and no other (the release check, the table)
export const SR_ALLOWED: Partial<Record<ChefLineName, string[]>> = {
  photoWhose: ["from"], photoHere: ["from"], plateArrives: ["what"], plateOldAte: ["when", "plate"], plateOldBeforeCook: ["when", "plate"], plateSaveOrClear: ["foods", "ago", "dish"],
  plateAddPhoto: ["foods", "title", "what"], plateHolds: ["list"], plateSameAll: ["list"], plateSameAllPart: ["list", "kcal", "of", "n"], plateSameSome: ["list", "fresh"], plateSameSomePart: ["list", "fresh", "kcal", "of", "n"],
  photoOnPlatePart: ["kcal", "of", "n"], photoOnPlateAdded: ["added", "kcal", "of", "n"], plateRecipe: ["title", "foods"], plateRecipeFor: ["title", "foods", "makes"], scanWhileCooking: ["dish", "food"], useInCook: ["food", "dish"], resume: ["dish", "done"],
  howManyAte: ["made"], didYouEat: ["dish"], carryNow: ["minutes"], busyMeal: ["meal", "time", "block", "day"], busyLate: ["until", "meal", "time", "free", "quick"], busyLateAhead: ["until", "meal", "time", "free", "quick", "day"],
  busyCarry: ["block", "meal"], busyTraining: ["time", "block", "day"],
  recipeAdded: ["food", "title"], recipeAddedMore: ["list", "title"], recipeOut: ["food", "title"], recipeSwapped: ["food", "old", "title"], recipeMixed: ["title", "added", "gone"],
  recipeKeepWithout: ["food"], recipeKeepWith: ["food"], recipeOtherDish: ["food", "old", "name", "title"], recipeOtherLive: ["food", "old", "name", "title"], recipeOtherOut: ["old", "name", "title"], recipeOtherOutLive: ["old", "name", "title"], recipeBoth: ["title", "name"],
  dishAdded: ["list"], dishServing: ["one", "now", "was"], dishGuess: ["foods"], dishGuessOne: ["food"], dishNeeds: ["n", "step"], dishNeedsFood: ["n", "food", "step"], dishStepNow: ["n", "step"],
  cookOpen: ["cook", "dish"], plateFills: ["meal", "kcal"], secondDish: ["dish", "minutes", "prev", "meal"], recipeOther: ["from", "to"], cookOther: ["from", "to"],
};
export const slotsOf = (t: string) => [...new Set([...t.matchAll(/\{(\w+)\}/g)].map((m) => m[1]))].sort();
// a slot the line misses, or one it names that the app does not fill; empty when the line fits
export function slotProblems(k: string, t: string): string[] {
  const want = [...(SR_ALLOWED[k as ChefLineName] ?? [])].sort(), have = slotsOf(t);
  const parts = t.split("|");
  // didTryWork: the swap|the side. Any other line: one form, or he|she (Pojeo si|Pojela si), the profile's sex picks
  const two = k === "didTryWork" ? (parts.length !== 2 ? ["Two lines are needed, split by |"] : []) : parts.length > 2 ? ["At most two forms, he|she"] : [];
  const each = k === "didTryWork" || parts.length === 1 ? [t] : parts;
  const out: string[] = [...two];
  for (const p of each) { const h = slotsOf(p); for (const x of want) if (!h.includes(x)) out.push(`{${x}} is missing`); for (const x of h) if (!want.includes(x)) out.push(`{${x}} is not a slot here`); }
  if (k === "didTryWork" || parts.length === 1) { out.length = two.length; out.push(...want.filter((x) => !have.includes(x)).map((x) => `{${x}} is missing`), ...have.filter((x) => !want.includes(x)).map((x) => `{${x}} is not a slot here`)); }
  return [...new Set(out)];
}
// the lines that wait for the screens: their slots are English words made outside the script. DT258 (0.3.112): none left
export const SR_LATER: ChefLineName[] = [];
type SrLine = { text: string; checked: boolean };
const SR = (srLines as unknown as { chef: Record<string, SrLine> }).chef;
const DE = (deLines as unknown as { chef: Record<string, SrLine> }).chef;
const isShe = () => { try { return JSON.parse(localStorage.getItem("chefmealan-personal") || "{}").sex === "female"; } catch { return false; } };
export function fill(t: string, v: Record<string, string>) { return t.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)); }
// a Serbian line, when it is ticked and every slot it names is filled; else null (the English one is used)
export function srLine(k: ChefLineName, a: unknown[]): string | null {
  const l = (getLang() === "de" ? DE : SR)[k];
  if (!l || !l.checked || SR_LATER.includes(k)) return null;
  const v0 = SR_SLOTS[k] ? SR_SLOTS[k]!(...a) : {};
  // a value with no ticked Serbian yet keeps the whole line English
  if (Object.values(v0).some((x) => x === null)) return null;
  const v = v0 as Record<string, string>;
  if (k === "didTryWork") return fill(l.text.split("|")[a[0] === "change" ? 0 : 1] ?? l.text, v);
  const forms = l.text.split("|");
  const out = fill(forms.length === 2 ? forms[isShe() ? 1 : 0] : l.text, v);
  return /\{\w+\}/.test(out) ? null : out;
}
// one of his lines, by name: say("howCooking"), say("carryNow", 12); in the language he speaks on this phone
export function say<K extends ChefLineName>(k: K, ...a: Parameters<(typeof CHEF)[K]>): string {
  if (getLang() !== "en") { const sr = srLine(k, a); if (sr) return sr; }
  return (CHEF[k] as (...x: unknown[]) => string)(...a);
}
