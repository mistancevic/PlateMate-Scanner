// DT174 (0.3.16, board Stories121; Coach Milan 30 October 16:39 Go): cook mode. One big step at a time, read aloud, steered by
// voice or by tap. Everything here runs on the phone: the browser's own speech recognition and the phone's own voice. Nothing
// goes to Gemini. This file is the part without a screen: what a step's timer is, what was said, how much of a food.
import type { Ingredient, StepMoves } from "./pilot";
import { TOKEN, stepText, shortName, waterOut } from "./steps";
import { w, wn } from "./words";

// a timer from the step's own words: "for 12 minutes", "6 to 8 minutes" (the first, to check early), "1 hour", "30 seconds"
// DT255 (0.3.110, board Stories190; Coach Milan 7 November 22:25, Go): the numbers and units in Srpski and German too, so a
// step's "10 minuta" or "10 Minuten" gets its timer and "tajmer pet minuta", "eine halbe Stunde" set one
const WORDS: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, thirty: 30, forty: 40, "forty-five": 45, sixty: 60,
  jedan: 1, jedna: 1, jedno: 1, dva: 2, dve: 2, tri: 3, "četiri": 4, cetiri: 4, pet: 5, "šest": 6, sest: 6, sedam: 7, osam: 8, devet: 9, deset: 10, jedanaest: 11, dvanaest: 12, petnaest: 15, dvadeset: 20, trideset: 30, "četrdeset": 40, cetrdeset: 40, pola: 0.5,
  ein: 1, eine: 1, eins: 1, zwei: 2, drei: 3, vier: 4, "fünf": 5, funf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, "zwölf": 12, zwolf: 12, "fünfzehn": 15, funfzehn: 15, zwanzig: 20, "dreißig": 30, dreissig: 30, vierzig: 40, halbe: 0.5, halb: 0.5 };
const WORD_ALT = Object.keys(WORDS).sort((x, y) => y.length - x.length).join("|");
const NUM = `(\\d+(?:[.,]\\d+)?|½|${WORD_ALT})`;
const num = (s: string) => (s === "½" ? 0.5 : WORDS[s.toLowerCase()] ?? Number(s.replace(",", ".")));
const UNITS = ["hours", "hour", "hrs", "hr", "h", "minutes", "minute", "mins", "min", "seconds", "second", "secs", "sec", "sati", "sata", "sat", "minuta", "minute", "minut", "sekundi", "sekunde", "sekunda", "sekund", "stunden", "stunde", "std", "minuten", "sekunden", "sek"];
const UNIT = `(${[...new Set(UNITS)].sort((x, y) => y.length - x.length).join("|")})(?![\\p{L}])`;
const unitSec = (u: string) => (/^(h|sat|stund|std)/i.test(u) ? 3600 : /^m/i.test(u) ? 60 : 1);
export function secondsIn(text: string): number | null {
  const t = text.replace(TOKEN, (_, __, name: string) => name);
  const m = new RegExp(`(?<![\\p{L}\\d])${NUM}(?:\\s*(?:-|to|or|–|do|ili|bis|oder)\\s*${NUM})?\\s*${UNIT}`, "iu").exec(t);
  if (!m) return null;
  const s = Math.round(num(m[1]) * unitSec(m[3]));
  return s >= 10 && s <= 6 * 3600 ? s : null;
}
// a timer is named after the first food of its step, else the step's number
export function timerName(step: string, k: number): string {
  const m = new RegExp(TOKEN.source).exec(step);
  const name = m ? m[2].trim() : "";
  return name ? name.charAt(0).toUpperCase() + name.slice(1) : w("cookmode.stepN", { n: k + 1 });
}
export const clock = (sec: number) => { const s = Math.max(0, Math.round(sec)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60; return h ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}` : `${m}:${String(r).padStart(2, "0")}`; };
export const minutesWords = (sec: number) => (sec % 60 === 0 ? `${sec / 60} ${sec === 60 ? "minute" : "minutes"}` : sec < 60 ? `${sec} seconds` : `${Math.floor(sec / 60)} minutes ${sec % 60} seconds`);

// what was said: a command, or nothing we know (then the screen says what it heard and what it can do)
export type Command =
  | { kind: "next" } | { kind: "back" } | { kind: "repeat" } | { kind: "stop" } | { kind: "left" }
  | { kind: "howMuch"; food: string } | { kind: "timer"; seconds: number } | { kind: "none"; said: string }
  // DT175 (0.3.17): a question for Chef Mealan starts with Chef; everything else stays on the phone
  | { kind: "ask"; question: string }
  // DT175a (0.3.18): go to step 4
  | { kind: "goto"; step: number }
  // DT395 (0.4.23): Hey Chef and nothing more: Chef Mealan says Yes? and waits for the question
  | { kind: "wake" };
export function parseCommand(said: string): Command {
  const s = said.toLowerCase().replace(/[.,!?]/g, " ").replace(/\s+/g, " ").trim();
  if (!s) return { kind: "none", said };
  const toChef = (rest: string): Command => { const q = rest.trim(); return q.length >= 3 ? { kind: "ask", question: q } : { kind: "wake" }; };
  const chef = /^(?:(?:hey|hei|hej|ok|okay|hallo) )?chef(?: mealan| milan)?(?![\p{L}])\s*(.*)$/u.exec(s);
  if (chef) return toChef(chef[1]);
  const much = /\bhow (?:much|many)(?: of)?(?: the)? (.+)$/.exec(s);
  if (much) return { kind: "howMuch", food: much[1].replace(/\b(do i need|is it|is there|again|please)\b/g, "").trim() };
  // DT203 (0.3.76): Srpski. Koliko (how much), dalje (next), nazad (back), ponovi (repeat), stani (stop); Chef, kuvaru for a question
  // DT395: and šefe, as it is said: Hej šefe
  const kuvar = /^(?:(?:hej|ej|hey) )?(?:kuvaru|šefe|sefe|šef|sef)(?![\p{L}])\s*(.*)$/u.exec(s);
  if (kuvar) return toChef(kuvar[1]);
  // DT255: what is left, and a step by its number, before koliko takes the words
  if (/(^| )(šta|sta|koliko) je (još |jos )?ostalo( |$)|(^| )(šta|sta) (još |jos )?sledi( |$)/.test(s)) return { kind: "left" };
  const korak = new RegExp(`(?:^| )(?:idi na |pređi na |predji na |na )?korak (\\d+|${WORD_ALT})$`, "u").exec(s);
  if (korak) { const n = num(korak[1]); if (Number.isFinite(n) && n >= 1) return { kind: "goto", step: Math.round(n) }; }
  const koliko = /\bkoliko(?: je| ima| treba)?(?: mi)? (.+)$/.exec(s);
  if (koliko) return { kind: "howMuch", food: koliko[1].replace(/\b(treba|je|ima|još|molim)\b/g, "").trim() };
  if (/\b(stani|stop|kraj|završi|zavrsi|izađi|izadji)\b/.test(s)) return { kind: "stop" };
  if (/\b(ponovi|opet|još jednom|jos jednom|molim\?)\b/.test(s)) return { kind: "repeat" };
  if (/\b(nazad|prethodni|vrati)\b/.test(s)) return { kind: "back" };
  if (/\b(dalje|sledeći|sledeci|sledeće|sledece|gotovo|nastavi)\b/.test(s)) return { kind: "next" };
  // DT238 (0.3.92): Deutsch. Wie viel (how much), weiter (next), zurück (back), nochmal (repeat), stopp (stop); Koch, for a question
  const koch = /^(?:(?:hey|hei|hallo) )?koch(?![\p{L}])\s*(.*)$/u.exec(s);
  if (koch) return toChef(koch[1]);
  // DT255: was fehlt noch, and a step by its number, before wie viel takes the words
  if (/(^| )(was fehlt noch|was noch fehlt|was kommt noch|wie viele schritte noch|wie viel fehlt noch)( |$)/.test(s)) return { kind: "left" };
  const schritt = new RegExp(`(?:^| )(?:zu |gehe zu |geh zu |zum )?schritt (\\d+|${WORD_ALT})$`, "u").exec(s);
  if (schritt) { const n = num(schritt[1]); if (Number.isFinite(n) && n >= 1) return { kind: "goto", step: Math.round(n) }; }
  const wieviel = /\bwie ?viele?(?: brauche ich| ist| sind)?(?: von)?(?: der| die| das| dem| den)? (.+)$/.exec(s);
  if (wieviel) return { kind: "howMuch", food: wieviel[1].replace(/\b(brauche ich|noch|bitte)\b/g, "").trim() };
  if (/(^|\s)(stopp|ende|beenden|aufhören|aufhoren)(\s|$)/.test(s)) return { kind: "stop" };
  if (/(^|\s)(nochmal|noch einmal|wiederholen|wie bitte)(\s|$)/.test(s)) return { kind: "repeat" };
  if (/(^|\s)(zurück|zuruck|vorheriger)(\s|$)/.test(s)) return { kind: "back" };
  if (/(^|\s)(weiter|nächster|nachster|fertig)(\s|$)/.test(s)) return { kind: "next" };
  const go = /^(?:(?:go|jump|back|skip) to )?step (\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)$|\b(?:go|jump|back|skip) to step (\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/.exec(s);
  if (go) { const n = num(go[1] ?? go[2]); if (Number.isFinite(n) && n >= 1) return { kind: "goto", step: Math.round(n) }; }
  if (/\btimer\b|\bset (?:a )?timer\b|(^| )tajmer( |$)|(^| )(kurzzeit)?wecker( |$)/.test(s)) {
    const sec = secondsIn(s);
    return sec ? { kind: "timer", seconds: sec } : { kind: "none", said };
  }
  if (/\b(what'?s|what is|how much is|how many steps are) left\b|\bwhat'?s next after\b/.test(s)) return { kind: "left" };
  if (/\b(stop|close|exit|finish cooking|end)\b/.test(s)) return { kind: "stop" };
  if (/\b(repeat|again|say that|read it|one more time|pardon|what was that)\b/.test(s)) return { kind: "repeat" };
  if (/\b(back|previous|go back|last step|before)\b/.test(s)) return { kind: "back" };
  if (/\b(next|done|ok next|continue|go on|forward|finished)\b/.test(s)) return { kind: "next" };
  return { kind: "none", said };
}

// DT395 (0.4.23, AC13): what is said after Yes?. A short command stays a command (next, stop, timer 5 minutes); a sentence is the
// question, also when a command's word stands in it (can I stop the heat now)
export function afterYes(said: string): Command {
  const c = parseCommand(said), n = said.trim().split(/\s+/).filter(Boolean).length;
  if (c.kind === "ask" || c.kind === "wake") return c;
  if (c.kind !== "none" && (n <= 3 || (n <= 6 && (c.kind === "howMuch" || c.kind === "timer" || c.kind === "goto" || c.kind === "left")))) return c;
  const q = said.trim(); return q.length >= 3 ? { kind: "ask", question: q } : { kind: "none", said };
}

// how much of a food: from the amounts being cooked, and the step it first comes in
const plain = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();
const stem = (w: string) => w.replace(/(ies)$/, "y").replace(/(es|s)$/, "");
// DT255: a food's word whatever its ending: pasulja is pasulj, luka luk, ulja ulje, pirinča pirinač, Zwiebeln Zwiebel
const sameWord = (a: string, b: string) => {
  if (a === b) return true;
  const m = Math.min(a.length, b.length); if (m < 3) return false;
  let c = 0; while (c < m && a[c] === b[c]) c++;
  return c === m || (m >= 4 && c >= m - 1) || (m >= 6 && c >= m - 2);
};
// DT255: the name to say for a food: its own, unless the steps call it in another language (a translated recipe: Bohnen
// for Pasulj); a step's word in another case (na ulju) is the same food, so its own name (ulje) is said
export function shownName(i: Ingredient, stepName?: string): string {
  const own = shortName(i.food);
  if (!stepName) return own;
  const a = plain(own).split(" "), b = plain(stepName).split(" ");
  return a.some((x) => x.length > 2 && b.some((y) => sameWord(x, y))) ? own : stepName;
}
export function howMuch(food: string, steps: string[], items: Ingredient[]): string {
  const want = plain(food).split(" ").filter((w) => w.length > 2 && !["the", "and", "some", "von", "der", "die", "das", "den", "dem"].includes(w)).map(stem);
  if (!want.length) return w("cookmode.sayTheFood");
  // DT255: a food is also known by the name its steps give it (a translated recipe: Bohnen for Pasulj)
  const named = new Map<string, string>(); for (const s of steps) for (const m of s.matchAll(TOKEN)) if (!named.has(m[1])) named.set(m[1], m[2]);
  const score = (i: Ingredient) => { const words = plain(`${i.food.name} ${i.food.brand ?? ""} ${named.get(i.id) ?? ""}`).split(" ").map(stem); return want.filter((w) => words.some((x) => x === w || (w.length > 3 && x.startsWith(w)) || sameWord(w, x))).length; };
  const best = items.filter((i) => i.grams > 0).map((i) => ({ i, s: score(i) })).filter((x) => x.s > 0).sort((a, b) => b.s - a.s)[0];
  if (!best) return w("cookmode.notInRecipe", { food: food.charAt(0).toUpperCase() + food.slice(1) });
  const tok = `[[i:${best.i.id}|${shownName(best.i, named.get(best.i.id))}]]`;
  const amount = stepText(tok, items);
  const at = steps.findIndex((x) => new RegExp(`\\[\\[i:${best.i.id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\|`).test(x));
  const cap1 = amount.charAt(0).toUpperCase() + amount.slice(1);
  return at >= 0 ? w("cookmode.amountInStep", { amount: cap1, n: at + 1 }) : `${cap1}.`;
}
// what is left, said aloud
// DT248 (0.3.98): in two parts, so the voice says the first in the app's language and the next step in the recipe's
export function leftSay(k: number, steps: string[], items: Ingredient[]): { head: string; next: string | null } {
  const left = steps.length - k - 1;
  if (left <= 0) return { head: w("cookmode.lastStep"), next: null };
  return { head: wn("cookmode.stepsAfter", left), next: stepText(steps[k + 1], items) };
}
export function leftLine(k: number, steps: string[], items: Ingredient[]): string {
  const s = leftSay(k, steps, items);
  return s.next ? `${s.head} ${s.next}` : s.head;
}
// the step as it is read aloud: amounts in words the voice reads well
export const spoken = (step: string, items: Ingredient[]) => stepText(step, items).replace(/(\d+(?:[.,]\d+)?) g\b/g, "$1 grams").replace(/(\d+) ml\b/g, "$1 millilitres").replace(/°C\b/g, " degrees");

export const VOICE_KEY = "chefmealan-cook-voice";
export type VoiceChoice = "on" | "off" | null;
export function voiceChoice(): VoiceChoice { try { const v = localStorage.getItem(VOICE_KEY); return v === "on" || v === "off" ? v : null; } catch { return null; } }
export function setVoiceChoice(v: "on" | "off") { try { localStorage.setItem(VOICE_KEY, v); } catch { /* private mode: asked again next time */ } }

// 0.3.54 (Coach Milan 2 November 14:20, on the preview): the microphone heard the phone's own voice. It read its answer aloud,
// heard part of it ("recipe", "repeat how much timer ... about the dish") as a command, answered that, and went round in a
// circle while his own words were lost. While the phone speaks nothing is taken; just after, words that are the phone's own
// line are dropped. A short command of the cook's (next, back) stays a command.
const wordsOf = (t: string) => t.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
// the heard words are mostly words of what the phone just said
function ownWords(heard: string, spoken: string): boolean {
  const h = wordsOf(heard), s = new Set(wordsOf(spoken));
  if (!h.length || !s.size) return false;
  return h.filter((w) => s.has(w)).length / h.length >= 0.7;
}
// 0.3.55 (Coach Milan 14:47, cut in): while the phone reads, a command of the cook's stops it: next, back, repeat, stop, what's
// left, go to step N. Taken only when its words are not the sentence being read (the help line says next and back itself).
export function cutsIn(heard: string, spoken: string): boolean {
  const k = parseCommand(heard).kind;
  if (!(k === "next" || k === "back" || k === "repeat" || k === "stop" || k === "left" || k === "goto")) return false;
  return !ownWords(heard, spoken);
}
export function isEcho(heard: string, spoken: string): boolean {
  const h = wordsOf(heard), s = new Set(wordsOf(spoken));
  if (!h.length || !s.size) return false;
  // one or two words that are a plain command (next, back, repeat, stop, what's left) are the cook's, even right after the help line
  const k = parseCommand(heard).kind;
  if (h.length <= 2 && (k === "next" || k === "back" || k === "repeat" || k === "stop" || k === "left")) return false;
  const inIt = h.filter((w) => s.has(w)).length;
  return inIt / h.length >= 0.7;
}

// DT217 v2 (0.3.56, board Stories163; Coach Milan 2 November 16:09 to 16:38, Go): cook mode reads a step one move at a time,
// one food or one action, while the whole step stays on screen. Moves Chef Mealan drafted with the steps are used as they
// are; a step without them gets them here, in code: each food the step names becomes Add, then the step's own action. A step
// with one food or none is one move, the step itself.
const T = () => new RegExp(TOKEN.source, "g");
const sentences = (s: string) => s.split(/(?<=[.!?])\s+(?=[A-Z])/).map((x) => x.trim()).filter(Boolean);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const end = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);
export function movesFor(step: string, drafted?: string[] | null): string[] {
  if (drafted && drafted.length) return drafted;
  // foods written as a list (a, b and c) are added one at a time; the sentence then says what to do with "them"
  const LIST = new RegExp(`${TOKEN.source}(?:\\s*(?:,\\s*and|,|and)\\s*${TOKEN.source})+`, "g");
  if ([...step.matchAll(T())].length >= 2) {
    const out: string[] = [];
    let split = false;
    for (const sen of sentences(step)) {
      const lists = [...sen.matchAll(LIST)];
      if (!lists.length) { out.push(sen); continue; }
      split = true;
      for (const l of lists) for (const t of l[0].matchAll(T())) out.push(`Add ${t[0]}.`);
      const rest = sen.replace(LIST, "them").trim();
      if (!/^(add|put|place|tip)\s+them\s*[.!]?$/i.test(rest)) out.push(end(cap(rest.replace(/^(add|put|place|tip)\s+them\s+and\s+/i, ""))));
    }
    return split ? out : [step];
  }
  // a step written in words with its amounts (the bowl steps kept before 0.3.56): Add 104 g Eggs and 100 g Milk ... and stir
  const AMT = /(?:^|,\s*|\s+and\s+)(?=\d+(?:[.,]\d+)?\s?(?:g|ml|kg)\b)/;
  const TAIL = /^(.*?)(?:\s+and\s+(?=[a-z])|\s+(?=(?:until|in a|in the|into|on top|over|with|for|then)\b))(.*)$/;
  const out: string[] = [];
  let split = false;
  for (const sen of sentences(step)) {
    const head = sen.match(/^(.*?)(\d+(?:[.,]\d+)?\s?(?:g|ml|kg)\b.*)$/);
    const parts = head ? head[2].split(AMT).map((x) => x.trim()).filter(Boolean) : [];
    if (parts.length < 2) { out.push(sen); continue; }
    split = true;
    const verb = head![1].trim() || "Add", adds = /^(add|put|place|tip)$/i.test(verb);
    const last = parts[parts.length - 1].replace(/[.!]$/, "");
    const t = last.match(TAIL), andTail = !!t && /\s+and\s+$/.test(last.slice(0, last.length - t[2].length));
    const items = [...parts.slice(0, -1), t ? t[1] : last];
    items.forEach((it, k) => out.push(end(adds && k === 0 ? `${cap(verb)} ${it}` : `Add ${it}`)));
    if (!adds) out.push(end(`${cap(verb)} them${t && !andTail ? ` ${t[2]}` : ""}`));
    if (t && (andTail || adds)) out.push(end(cap(t[2])));
  }
  return split ? out : [step];
}
// the moves Chef Mealan drafted, checked: one food at most in a move, every food of the step in one of its moves, no other
// food, no amount typed; {n} become the recipe's food chips. A step that fails gets its moves in code (null).
export function movesFromDraft(moves: unknown, draftSteps: string[], items: Ingredient[], token: (i: Ingredient) => string): StepMoves | undefined {
  if (!Array.isArray(moves)) return undefined;
  const out = draftSteps.map((st, k) => {
    const mv = moves[k];
    if (!Array.isArray(mv) || !mv.length || mv.length > 12) return null;
    const ms = mv.map((x) => String(x ?? "").replace(/\s+/g, " ").trim()).filter(Boolean);
    const want = new Set([...st.matchAll(/\{(\d+)\}/g)].map((m) => m[1]));
    const got: string[] = [];
    for (const m of ms) { const ns = [...m.matchAll(/\{(\d+)\}/g)].map((x) => x[1]); if (ns.length > 1) return null; got.push(...ns); if (/\b\d+\s?(g|grams?|kg|ml)\b/i.test(waterOut(m.replace(/\{\d+\}/g, " ")))) return null; }
    if (got.some((n) => !want.has(n)) || [...want].some((n) => !got.includes(n))) return null;
    return ms.map((m) => m.replace(/\{(\d+)\}/g, (_, n: string) => token(items[Number(n) - 1])));
  });
  // 0.3.57: kept as { m } per step, an empty m where the step gets its moves in code (no list inside a list)
  return out.some(Boolean) ? out.map((x) => ({ m: x ?? [] })) : undefined;
}

// DT221 (0.3.58, board Stories164; Coach Milan 2 November 17:58): when cook mode doesn't catch what was said, the phone says
// only this. The words the cook can say stay on the screen, small, never read aloud (canSayLine).
export const SAY_AGAIN = "Sorry, say that again?";
// DT248 (0.3.98): the same line, in the app's language
export const sayAgain = () => w("cookmode.sayAgain");
// DT248: a time said aloud, in the app's language (minutesWords stays for the screen's Start 12 min timer)
export const timeSaid = (sec: number) => (sec % 60 === 0 ? wn("cookmode.minutes", sec / 60) : sec < 60 ? wn("cookmode.seconds", sec) : `${wn("cookmode.minutes", Math.floor(sec / 60))} ${wn("cookmode.seconds", sec % 60)}`);
export function canSayLine(step: string, items: Ingredient[]): string {
  const low = (s: string) => s.toLowerCase();
  const word = (i: Ingredient) => low(i.food.name.split(/[ ,(]/)[0] ?? "");
  const food = /\[\[i:[^|\]]+\|([^\]]+)\]\]/.exec(step)?.[1]
    ?? items.map(word).find((w) => w.length > 2 && low(step).includes(w))
    ?? (items[0] ? word(items[0]) : "");
  return food ? w("cookmode.canSayFood", { food: low(food) }) : w("cookmode.canSayNoFood");
}
