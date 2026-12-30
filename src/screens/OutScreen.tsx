import { forOne, portionsOn } from "../forMany";
import { carryReads } from "../carry";
import { w, wn, wordV, dateV, mealV, mealName, type Val } from "../words";
import type { Lang } from "../lang";
import { useEffect, useRef, useState } from "react";
import { useChefContext } from "../chefContext";
import { Camera, Send } from "lucide-react";
import { aggregate, density, solveIngredient, uid, type Ingredient, type Food } from "../pilot";
import { fmt, fixed, pdText, pdVal, pdTag, pdRange } from "../ui";
import { CHEF_NAME } from "../components/Mark";
import { resizeImageBase64 } from "../utils/image";
import { log } from "../log";
import type { AppApi } from "./api";
import { SafetyNote } from "../components/SafetyNote";
import { SafetyQuestion } from "../components/SafetyQuestion";
import { FIXED, takeModelFlag } from "../safety";
import { slotsOf, slotsOn, withTimeOn, trainingTime, trainingWhen, trainingShown, workHoursOf } from "../slots";
import { tasteForChef } from "../kitchens";
import { getStore, openList, shortMeals } from "../shopping";
import { intentOf, wantOf, plateAnswer, planAnswer, leftAnswer, moveOf, swapOk, swapFallback, swapLead, type DaySlot } from "../chatIntent";
import { lifestyleOf, dayFor, getDay } from "../personal";
import { ymd } from "../plan";
import { STARTERS, fillDay, fromMeal, sumOf, needOf, type FillRow, type FillMode, type FillChoice, type PlannedMeal } from "../planned";
import { weekAround, slotChoices, likedCount, proteinOf, type ProteinKind } from "../variety";
import { suitsOf, kindOfSlot } from "../mealFit";
import { dayRecord } from "../record";
import { dayLog } from "../today";
import { chatRows, type ChatRow } from "../chatFoods";
import { failWhy, plateQuestion } from "../chatFail";
import { ClearField } from "../components/ClearField";
import { WaitSteps } from "../components/WaitSteps";
import { cookName } from "../cookWords";
import { planDateShown } from "./PlanScreen";
import { Mic } from "lucide-react";
import type { Tab } from "./api";

type Rec = { name: string; calories: number | null; protein: number | null; fats: number | null; carbs: number | null; typical_grams: number; confidence: string };
export type Turn = { role: "you" | "mealan"; text: string; picks?: Ingredient[]; pd?: number | null; kcal?: number | null; photo?: string; plate?: string[]; fill?: { date: string; dayName: string; rows: FillRow[]; done?: boolean };
  // 0.2.8 (canvas board CH, CH6): where the answer comes from, a swap to tap, a move to confirm
  tag?: "plate" | "day" | "plan" | "chef";
  swap?: { date: string; slotId: string; slotName: string; time: string; options: { meal: PlannedMeal; why: string }[]; done?: string };
  move?: { date: string; slotId: string; from: string; to: string; usual: string; done?: "moved" | "kept" };
  // DT106 (0.2.92): the foods Chef Mealan named, as rows with Add, Take it out or Scan it; done holds what was tapped
  rows?: ChatRow[]; rowsDone?: Record<string, "added" | "out" | "scan">;
  // DT152 (0.2.132): Chef Mealan didn't answer; the question stays, with Ask again
  failed?: { text: string; photo?: string; why: string; plate: boolean; retried?: boolean } };
const TAG: Record<NonNullable<Turn["tag"]>, string> = { get plate() { return w("out.tagPlate"); }, get day() { return w("out.tagDay"); }, get plan() { return w("out.tagPlan"); }, get chef() { return w("out.tagChef"); } };

const asFood = (r: Rec): Food => ({
  id: uid(), name: r.name, brand: "estimate", basis: "100g", source: "estimate", notes: `${r.confidence} confidence`,
  reviewedAt: new Date().toISOString(), readyToEat: true, calories: r.calories, protein: r.protein, fats: r.fats, carbs: r.carbs, fiber: null,
});

// DT153 (0.2.132): a done row is a plain tick, not a pill; Undo under it while the chat is open
function Done({ text, undo, start }: { text: string; undo?: () => void; start?: boolean }) {
  return <span className={`done-tick${start ? " done-start" : ""}`}><b>✓ {text}</b>{undo && <button type="button" className="pill pill-small pill-action done-undo" onClick={undo}>{w("out.undo")}</button>}</span>;
}

export function OutScreen(p: AppApi & { toPlate: () => void; close: () => void; turns: Turn[]; setTurns: (f: (t: Turn[]) => Turn[]) => void; tab: Tab; ask?: "fill" | "plate" | "around" | { q: string } | null; clearAsk: () => void }) {
  const { pdRef, setState, state } = p;
  const [text, setText] = useState("");
  const [doorOpen, setDoorOpen] = useState(false);
  const [chatStage, setChatStage] = useState<"ask" | "match">("ask");
  // The chef in context (0.2.4, canvas S "Chef Mealan, about this screen", H5, H6, H11): the chat opens knowing the screen.
  // One line about where the person is, chips written for that screen; a chip only asks, the button on the answer acts.
  const lifestyle = lifestyleOf(p.personal);
  const WEEKDAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
  const planDate = p.tab === "plan" ? planDateShown() : ymd(new Date());
  const planDay = (() => { const [y, m, d] = planDate.split("-").map(Number); const x = new Date(y, m - 1, d, 12); return x; })();
  const dayName = planDate === ymd(new Date()) ? "today" : WEEKDAY[(planDay.getDay() + 6) % 7];
  // DT243: the day in a line's own language: today · danas · Monday · ponedeljak; DayV starts a sentence
  const dayV: Val = planDate === ymd(new Date()) ? wordV("day.today") : dateV(planDay, { weekday: "long" }, "en-GB");
  const DayV: Val = (l) => { const t = (dayV as (x: Lang) => string | null)(l); return t && t.charAt(0).toUpperCase() + t.slice(1); };
  const slots = slotsOn(lifestyle, p.personal.timesOn, planDate);
  const held = p.planned[planDate] ?? {};
  const open = slots.filter((s) => !held[s.id]);
  const training = dayFor(p.personal, planDay)?.day ?? getDay(p.personal, planDay).plan ?? null;
  const tWhen = trainingWhen(training);
  const numbers = p.numbersFor(planDay);
  const rec = dayRecord(slots, p.planned[ymd(new Date())], dayLog(state.feedback, new Date()).logged, ymd(new Date()));
  // DT356 (0.4.38): what I ask about is my meal, one portion of the plate
  const plateOne = forOne(state.items, portionsOn(state));
  const plateT = aggregate(plateOne); const platePd = density(plateT.protein, plateT.calories);
  // DT93: the meal the plate is for, by the clock: for the chips and the first question from the Plate
  const mealSlot = (() => { const m = new Date().getHours() * 60 + new Date().getMinutes(); const sl = slots.find((x) => { const [h, mi] = x.time.split(":").map(Number); return h * 60 + mi + 90 >= m; }) ?? slots[slots.length - 1]; return sl?.name ?? "meal"; })();
  const mealV1 = mealV(mealSlot, true);
  // DT180 (0.3.25): a page of its own, such as an Explorer situation, can say where the person is and which chips to start with
  const ctx = useChefContext();
  const about = ctx ? ctx.about : p.tab === "plan"
    ? w("out.aboutDay", { day: dayV, what: [open.length ? wn("plan.slotsOpen", open.length) : w("out.everySlotSet"), tWhen ? trainingShown(training) ?? tWhen.phrase : null, numbers ? w("out.toPlace", { kcal: fmt(numbers.kcal, 0), g: numbers.protein }) : null].filter(Boolean).join(", ") })
    : p.tab === "home"
      ? (rec.planned ? wn(rec.extras.length ? "out.slotsToComeExtra" : "out.slotsToCome", rec.planned, { open: rec.open.length, extra: rec.extras.length }) : w("out.nothingPlannedForTodayYet"))
      : p.tab === "journey"
        ? (state.items.length ? w(pdRef !== null ? "out.onThePlateAgainst" : "out.onThePlate", { foods: state.items.map((i) => i.food.name).join(", "), pd: pdText(platePd), ref: pdRef !== null ? pdVal(pdRef) : "" }) : w("out.thePlateIsEmpty"))
        : w("out.outMissingSomethingOrAfter");
  // the next planned meal still to come today (0.2.8: a chip only offers what the chat can do)
  const eatenIds = new Set(rec.eaten.map((f) => f.slot!.slotId)), skippedIds = new Set(rec.skipped.map((x) => x.id));
  const nextHeld = slots.find((x) => held[x.id] && !eatenIds.has(x.id) && !skippedIds.has(x.id));
  // DT243: Fill today is a chip and a question the chat answers itself, in any language
  const fillChip = w("out.fillDay", { day: dayV });
  const chips: string[] = ctx ? ctx.chips : p.tab === "plan"
    ? [...(open.length ? [fillChip] : []), w("out.makeItAVegetarianDay"), w("out.lunchFromWhatIHave"), w("out.somethingQuickForDinner")]
    : p.tab === "home"
      ? [nextHeld ? w("out.swapForLighter", { meal: mealV(nextHeld.name, true) }) : w("out.whatIsPlannedToday"), w("out.whatSLeftToday"), ...(trainingTime(training) && slots.length ? [w("out.moveToAfterTraining", { meal: mealV(slots[slots.length - 1].name, true) })] : []), w("out.imOutWhatDoITake")]
      : p.tab === "journey"
        ? [...(state.items.length ? [w("out.swapAFoodOnMyPlate"), w("out.makeMyPlateA", { meal: mealV1 }), w("out.makeMyPlateASnack")] : []), w("out.whatGoesWithThis"), w("out.betterMatchForMyTarget"), w("out.imOutWhatDoITake")]
        : [w("out.noIdeaInspireMe"), w("out.imOutWhatDoITake"), w("out.hotelBreakfastBuffet"), w("out.planFoodForATrip"), w("out.italianTonightIWantDessert")];
  // Fill a day: from My recipes and the starters, the same picking as the tip; a turn with the rows and one button that acts
  const choices: PlannedMeal[] = [...state.meals.filter((m) => !m.draft).map((m) => fromMeal(m, m.from === "coach" ? "coach" : "mine")), ...STARTERS];
  const target = numbers ? density(numbers.protein, numbers.kcal) : pdRef;
  const fillNow = () => {
    const reads = carryReads(state.meals, state.feedback);
    // DT287 (0.3.142, board Stories215): the week around the day counts; each slot gets two or three choices with why
    const week = weekAround(planDate, state.feedback, p.planned, open.map((x) => x.id));
    const rows = fillDay(slots, held, choices, numbers, target, (m) => (m.mealId ? reads.get(m.mealId) : null), week, suitsFor)
      .map((r) => { const cs = fitWhy(r, slotChoices(r, "goal", week, liked)); return { ...r, meal: cs[0]?.meal ?? r.meal, choices: cs, mode: "goal" as const }; });
    const sum = sumOf(Object.fromEntries(rows.map((r) => [r.slot.id, r.meal])));
    const heldSum = sumOf(held);
    const text = rows.length
      ? w(numbers ? "out.filledOf" : "out.filled", { day: DayV, rows: rows.map((r) => `${r.slot.name} ${r.meal.title}`).join(", "), kcal: fmt(sum.kcal + heldSum.kcal, 0), protein: fmt(sum.protein + heldSum.protein, 0), ofKcal: numbers ? fmt(numbers.kcal, 0) : "", ofProtein: numbers ? numbers.protein : "" }) + (rows.some((r) => r.why) ? ` ${rows.map((r) => r.why).filter(Boolean).join(" ")}` : "")
      : w("out.everySlotIsSetAlready");
    setTurns((t) => [...t, { role: "you", text: fillChip }, { role: "mealan", text, fill: rows.length ? { date: planDate, dayName, rows } : undefined }]);
  };
  const liked = (m: PlannedMeal) => likedCount(state.feedback, m);
  // DT290 (0.3.144, board Stories217): which meals a dish suits; your usual meal, or what kind of meal it is, leads its why
  const suitsFor = (m: PlannedMeal) => suitsOf(m, m.mealId ? state.meals.find((x) => x.id === m.mealId) : null, state.feedback, p.planned);
  const fitWhy = (r: FillRow, cs: FillChoice[]): FillChoice[] => { const k = kindOfSlot(r.slot.name); if (!k) return cs;
    return cs.map((c) => { const s = suitsFor(c.meal); if (!s || !s.kinds.includes(k)) return c;
      if (s.usual === k) return { ...c, why: w("out.whyUsual", { meal: mealV(r.slot.name, true) }) };
      return k === "breakfast" ? { ...c, why: `${w("out.whyA", { meal: mealV(r.slot.name, true) })} · ${c.why}` } : c; }); };
  // DT287: pick one of a slot's choices; a chip brings choices of another kind
  const pickChoice = (ti: number, slotId: string, k: number) => setTurns((t) => t.map((turn, i) => {
    if (i !== ti || !turn.fill) return turn;
    const rows = turn.fill.rows.map((r) => (r.slot.id === slotId && r.choices?.[k] ? { ...r, meal: r.choices[k].meal } : r));
    const r = rows.find((x) => x.slot.id === slotId); if (r) log("fill_choice", { slot: slotId, title: r.meal.title, k, mode: r.mode });
    return { ...turn, fill: { ...turn.fill, rows } };
  }));
  const chipFor = (ti: number, slotId: string, mode: FillMode) => setTurns((t) => t.map((turn, i) => {
    if (i !== ti || !turn.fill) return turn;
    const week = weekAround(turn.fill.date, state.feedback, p.planned, turn.fill.rows.map((x) => x.slot.id));
    const rows = turn.fill.rows.map((r) => { if (r.slot.id !== slotId) return r;
      const shown = (r.choices ?? []).map((c) => proteinOf(c.meal)).filter((k): k is ProteinKind => Boolean(k));
      const cs = fitWhy(r, slotChoices(r, mode, week, liked, shown));
      log("fill_chip", { slot: slotId, mode, n: cs.length });
      if (!cs.length) { p.notify(w("out.noChoiceFits")); return r; }
      return { ...r, choices: cs, meal: cs[0].meal, mode }; });
    return { ...turn, fill: { ...turn.fill, rows } };
  }));
  const putThemIn = (ti: number) => {
    const turn = p.turns[ti]; if (!turn?.fill) return;
    const date = turn.fill.date, before = turn.fill.rows.map((r) => [r.slot.id, p.planned[date]?.[r.slot.id] ?? null] as const);
    for (const r of turn.fill.rows) p.fill(date, r.slot.id, r.meal);
    setTurns((t) => t.map((x, i) => (i === ti && x.fill ? { ...x, fill: { ...x.fill, done: true } } : x)));
    undoable(`${ti}:fill`, () => { for (const [id, m] of before) p.fill(date, id, m); setTurns((t) => t.map((x, i) => (i === ti && x.fill ? { ...x, fill: { ...x.fill, done: false } } : x))); p.notify((before.length === 1 ? w("out.slotAsBefore") : w("out.slotsAsBefore"))); });
    p.notify(wn("out.slotsSetFor", turn.fill.rows.length, { day: (l) => (l === "en" ? turn.fill.dayName : null) }));
  };
  useEffect(() => { if (p.ask === "fill") { p.clearAsk(); fillNow(); } }, [p.ask]); // eslint-disable-line react-hooks/exhaustive-deps
  // DT179 (0.3.23): a question asked from Plan (a quick dinner after a late evening, a meal to carry on a full day)
  useEffect(() => { if (p.ask && typeof p.ask === "object") { const q = p.ask.q; p.clearAsk(); void ask(q); } }, [p.ask]); // eslint-disable-line react-hooks/exhaustive-deps
  // DT93 (0.2.88): Ask Chef Mealan from the Plate: the plate goes in the first question, asked at once
  // DT105 (0.2.92): an ingredient on the plate: ask for a dish around it
  useEffect(() => { if (p.ask === "around") { p.clearAsk(); void ask(plateQuestion(w("out.dishAroundMyPlate", { meal: mealV1 }), plateOne.map((i) => `${Math.round(i.grams)} g ${i.food.name}`))); } }, [p.ask]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (p.ask === "plate") { p.clearAsk(); void ask(plateQuestion(w("out.changeMyPlateSoItMakes", { meal: mealV1 }), plateOne.map((i) => `${Math.round(i.grams)} g ${i.food.name}`))); } }, [p.ask]); // eslint-disable-line react-hooks/exhaustive-deps
  // the mic (0.2.4): the browser's own speech recognition, when it has one; the words land in the field
  const Speech = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  const [listening, setListening] = useState(false);
  const listen = () => {
    if (!Speech) return;
    try {
      const r = new Speech(); r.lang = navigator.language || "en"; r.interimResults = false;
      r.onresult = (e: any) => { const said = Array.from(e.results).map((x: any) => x[0].transcript).join(" "); setText((t) => (t ? `${t} ${said}` : said)); };
      r.onend = () => setListening(false); r.onerror = () => setListening(false);
      setListening(true); r.start();
    } catch { setListening(false); }
  };
  const [photo, setPhoto] = useState("");
  const photoNow = photo;
  const { turns, setTurns, close } = p;
  const fileRef = useRef<HTMLInputElement>(null);
  const [thinking, setThinking] = useState(false);
  // B143 (0.3.149, board Stories222): the page moves only when a new message arrives, and then to the top of that message,
  // under the sticky heads. A tap on a choice, a chip or Put them in changes a message in place and leaves the page where it is.
  // On opening with messages already there (Fill), the page shows the top of the newest one.
  const seen = useRef(-1);
  useEffect(() => {
    const n = turns.length, before = seen.current; seen.current = n;
    if (n === 0 || (before >= 0 && n <= before)) return;
    const id = requestAnimationFrame(() => {
      try {
        const el = document.querySelectorAll<HTMLElement>(".chat-screen .chat > .bubble")[n - 1];
        const head = document.querySelector<HTMLElement>(".chat-screen .chat-head");
        if (!el) return;
        const off = head ? (parseFloat(getComputedStyle(head).top) || 0) + head.offsetHeight + 12 : 12;
        window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - off), behavior: before < 0 ? "auto" : "smooth" });
      } catch { /* nothing to scroll */ }
    });
    return () => cancelAnimationFrame(id);
  }, [turns]);
  const history = turns.filter((t) => !t.failed).slice(-6).map((t) => ({ role: t.role === "you" ? "user" : "assistant", content: t.text }));

  const say = (...t: Turn[]) => setTurns((x) => [...x, ...t]);
  // DT153: what each tick can undo, only while the chat is open: the map goes when the chat closes
  const undos = useRef(new Map<string, () => void>());
  const [, bump] = useState(0);
  const undoable = (key: string, fn: () => void) => { undos.current.set(key, fn); bump((n) => n + 1); };
  const undoOf = (key: string) => { const fn = undos.current.get(key); return fn ? () => { undos.current.delete(key); fn(); bump((n) => n + 1); } : undefined; };
  // DT153: the head says where you came from
  const backLabel = p.tab === "journey" ? w("out.backToThePlate") : p.tab === "plan" ? w("out.backToThePlan") : null;
  const usualOf = (id: string) => slotsOf(lifestyle).find((x) => x.id === id)?.time ?? "";
  const trainWhat = (d: { kind?: string } | null) => (d?.kind === "strength" ? "strength session" : d?.kind === "cardio" ? "cardio" : d?.kind === "walk" ? "walk" : "training");
  const dayRows = (): DaySlot[] => slots.map((x) => ({ name: x.name, time: x.time, meal: held[x.id]?.title ?? null, kcal: held[x.id]?.kcal ?? null,
    state: !held[x.id] ? "empty" : planDate === ymd(new Date()) && eatenIds.has(x.id) ? "eaten" : held[x.id]?.skipped ? "skipped" : "planned" }));
  // the swap's candidates: My recipes and Coach's recipes, then Chef Mealan's starters; each with an id Chef Mealan can name
  const swapChoices = () => [...state.meals.filter((m) => !m.draft).map((m) => ({ id: m.id, meal: fromMeal(m, m.from === "coach" ? "coach" : "mine") })), ...STARTERS.map((m, k) => ({ id: `starter-${k}`, meal: m }))];
  async function answerHere(msg: string, it: ReturnType<typeof intentOf>) {
    const you: Turn = { role: "you", text: msg };
    if (it.kind === "plate") {
      const t = aggregate(plateOne);
      say(you, { role: "mealan", tag: "plate", text: plateAnswer(plateOne.map((i) => ({ name: i.food.name, grams: i.grams })), { kcal: t.calories ?? 0, protein: t.protein ?? 0, pd: platePd !== null ? pdText(platePd) : null }, pdRef !== null ? pdVal(pdRef) : null) });
      return;
    }
    if (it.kind === "day") {
      const today = p.numbersFor(new Date());
      const text = it.ask === "left" ? leftAnswer(today ? { kcal: today.kcal, protein: today.protein } : null, { kcal: rec.kcal, protein: rec.protein })
        : planAnswer(dayRows(), numbers ? { kcal: numbers.kcal, protein: numbers.protein } : null, sumOf(held));
      say(you, { role: "mealan", tag: "day", text });
      return;
    }
    if (it.kind === "move") {
      const slot = slots.find((x) => x.id === it.slotId)!;
      const start = trainingTime(training);
      const m = moveOf(slot, it.to, start ? { start, minutes: training?.minutes ?? 60, what: trainWhat(training) } : null, slots);
      say(you, { role: "mealan", tag: "plan", text: m.text, move: m.ok ? { date: planDate, slotId: slot.id, from: m.from, to: m.to, usual: usualOf(slot.id) } : undefined });
      return;
    }
    if (it.kind === "swap") {
      const slot = slots.find((x) => x.id === it.slotId)!;
      const now = held[slot.id] ?? null, want = wantOf(msg);
      const day = numbers ? { kcal: numbers.kcal, protein: numbers.protein } : null;
      const tgt = day ? density(day.protein, day.kcal) : pdRef;
      const need = needOf(slots, slot, day)?.kcal ?? null;
      const choices = swapChoices().filter((c) => !now || c.meal.title.toLowerCase() !== now.title.toLowerCase());
      say(you); setThinking(true);
      let options: { meal: PlannedMeal; why: string }[] = [];
      try {
        if (p.ai.on) {
          const res = await fetch("/api/swap", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
            slot: { name: slot.name, time: slot.time }, now: now ? { title: now.title, kcal: now.kcal, protein: now.protein } : null, ask: msg,
            candidates: choices.map((c) => ({ id: c.id, title: c.meal.title, kcal: c.meal.kcal, protein: c.meal.protein, from: c.meal.source })),
            library: state.foods.slice(0, 30).map((f) => ({ name: f.name, calories: f.calories, protein: f.protein })), target: tgt, need, goal: p.goal?.band, region: p.region, kitchens: p.personal.kitchens ?? [], taste: tasteForChef(p.personal) }) });
          const data = await res.json().catch(() => ({}));
          if (res.ok) for (const o of (data.options ?? []) as { id: string | null; title: string; why: string; foods: { name: string; grams: number; calories: number; protein: number }[] }[]) {
            let meal: PlannedMeal | null = choices.find((c) => c.id === o.id)?.meal ?? choices.find((c) => c.meal.title.toLowerCase() === o.title.toLowerCase())?.meal ?? null;
            if (!meal && o.foods?.length) {
              // a new meal: the person's own food values where the name is theirs, else Chef Mealan's estimate
              const items: Ingredient[] = o.foods.map((f) => { const lib = state.foods.find((x) => x.name.toLowerCase() === f.name.toLowerCase()); return { id: uid(), food: lib ?? asFood({ name: f.name, calories: f.calories, protein: f.protein, fats: (f as { fats?: number | null }).fats ?? null, carbs: (f as { carbs?: number | null }).carbs ?? null, typical_grams: f.grams, confidence: "medium" }), grams: f.grams, locked: false }; });
              const t = aggregate(items);
              meal = { title: o.title, kcal: Math.round(t.calories ?? 0), protein: Math.round(t.protein ?? 0), source: "starter", items, portion: Math.round(t.weight) };
            }
            if (meal && swapOk(meal, now, want, tgt) === null && !options.some((x) => x.meal.title === meal!.title)) options.push({ meal, why: o.why });
          }
        }
      } catch { /* the app's own picks below */ }
      // the app's own picks fill what Chef Mealan's ideas did not (failed the checks, or no answer)
      if (options.length < 2) for (const c of swapFallback(choices.map((x) => x.meal).filter((m) => !options.some((o) => o.meal.title === m.title)), now, want, tgt, 2 - options.length))
        options.push({ meal: c, why: c.source === "starter" ? w("out.oneOfChefMealanS") : w("out.fromYourRecipes") });
      setThinking(false);
      say({ role: "mealan", tag: "chef", text: swapLead(slot.name, now, want, options.length), swap: options.length ? { date: planDate, slotId: slot.id, slotName: slot.name, time: slot.time, options } : undefined });
    }
  }
  const doSwap = (ti: number, k: number) => {
    const turn = p.turns[ti]; const sw = turn?.swap; if (!sw) return;
    const o = sw.options[k]; const was = p.planned[sw.date]?.[sw.slotId] ?? null; p.fill(sw.date, sw.slotId, o.meal);
    setTurns((t) => t.map((x, i) => (i === ti && x.swap ? { ...x, swap: { ...x.swap, done: o.meal.title } } : x)));
    undoable(`${ti}:swap`, () => { p.fill(sw.date, sw.slotId, was); setTurns((t) => t.map((x, i) => (i === ti && x.swap ? { ...x, swap: { ...x.swap, done: undefined } } : x))); p.notify(w("out.slotIsAsBefore", { meal: mealV(sw.slotName) })); });
    p.notify(w("out.slotIsNow", { meal: mealV(sw.slotName), title: o.meal.title.toLowerCase() }));
  };
  const doMove = (ti: number, yes: boolean) => {
    const turn = p.turns[ti]; const mv = turn?.move; if (!mv) return;
    const was = p.personal.timesOn;
    if (yes) p.setPersonal({ ...p.personal, timesOn: withTimeOn(p.personal.timesOn, mv.date, mv.slotId, mv.to, mv.usual) });
    setTurns((t) => t.map((x, i) => (i === ti && x.move ? { ...x, move: { ...x.move, done: yes ? "moved" : "kept" } } : x)));
    undoable(`${ti}:move`, () => { if (yes) p.setPersonal({ ...p.personal, timesOn: was }); setTurns((t) => t.map((x, i) => (i === ti && x.move ? { ...x, move: { ...x.move, done: undefined } } : x))); });
    if (yes) p.notify(w(mv.date === ymd(new Date()) ? "out.movedForToday" : "out.movedForThatDay", { time: mv.to }));
  };
  async function ask(given?: string, again?: { ti: number; photo?: string }) {
    const msg = (typeof given === "string" ? given : text).trim();
    const photo = again ? again.photo ?? "" : photoNow;
    if (!msg && !photo) return;
    if (/^fill (today|monday|tuesday|wednesday|thursday|friday|saturday|sunday)$/i.test(msg) || msg === fillChip) { setText(""); fillNow(); return; }
    // sorted first (0.2.8, board CH, CH6): the app answers what it knows, and proposes plan changes; only ideas go to the AI
    const it = intentOf(msg, slots);
    if (!photo && it.kind !== "ideas") { setText(""); await answerHere(msg, it); return; }
    if (!p.ai.on) { setTurns((t) => [...t, { role: "you", text: msg || w("out.photoOnly") }, { role: "mealan", text: p.ai.why || FIXED.off }]); setText(""); setPhoto(""); return; }
    const mine: Turn = { role: "you", text: msg || w("out.photoOnly"), photo: photo || undefined };
    // DT152: Ask again sends the same question; the failed line greys, Asked again
    if (again) setTurns((t) => t.map((x, i) => (i === again.ti && x.failed ? { ...x, failed: { ...x.failed, retried: true } } : x)));
    else { setTurns((t) => [...t, mine]); setText(""); setPhoto(""); }
    const plateSent = p.tab === "journey" || /\bplate\b/i.test(msg);
    setThinking(true); setChatStage("ask");
    try {
      const res = await fetch("/api/out", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: msg, image: photo || undefined, history, screen: about,
          target: { pd: pdRef, mealKcal: state.goals.calories ? Math.round(state.goals.calories * (p.kind === "dessert" ? 0.1 : 0.35)) : null },
          kind: p.kind,
          // DT147 (0.2.128): the work hours, so advice on when to eat and train fits them
          work: workHoursOf(lifestyle),
          plate: p.tab === "journey" || /\bplate\b/i.test(msg) ? plateOne.map((i) => ({ name: i.food.name, grams: i.grams, calories: i.food.calories, protein: i.food.protein })) : [],
          today: dayRows().map((r) => ({ slot: r.name, time: r.time, meal: r.meal, kcal: r.kcal, state: r.state })),
          left: (() => { const d = p.numbersFor(new Date()); return d ? { kcal: Math.round(d.kcal - rec.kcal), protein: Math.round(d.protein - rec.protein) } : null; })(),
          goal: p.goal?.band,
          kitchens: p.personal.kitchens ?? [], taste: tasteForChef(p.personal), rhythm: p.usual, moment: p.moment, region: p.region, travelTo: p.moment === "travel" ? p.travelTo : null,
          library: state.foods.slice(0, 24).map((f) => ({ name: f.name, calories: f.calories, protein: f.protein })),
          // SL5 (0.2.63): the meals the open shopping list left short (foods marked Not this time), so Chef Mealan knows when asked
          short: (() => { const l = openList(getStore()); return l ? shortMeals(l).map((m) => ({ day: m.date, slot: m.slot, meal: m.title, not_this_time: m.foods })) : []; })(),
        }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || w("out.chefMealanCouldNotAnswer"));
      const recs: Rec[] = data.recognised ?? [];
      // build the plate from Mealan's picks, then let the solver, not the model, settle the numbers
      let picks: Ingredient[] = (data.picks ?? []).map((pk: { name: string; grams: number }) => {
        const r = recs.find((x) => x.name.toLowerCase() === pk.name.toLowerCase()) ?? recs.find((x) => x.name.toLowerCase().includes(pk.name.toLowerCase()));
        return r ? { id: uid(), food: asFood(r), grams: Math.max(0, pk.grams), locked: true } : null;
      }).filter(Boolean) as Ingredient[];
      let pd = density(aggregate(picks).protein, aggregate(picks).calories);
      let fitNote = "";
      if (picks.length >= 2 && pd !== null && pdRef !== null && pd < pdRef - 0.05) {
        // move the pick with the most protein until the plate fits, within a normal portion
        const lever = [...picks].sort((a, b) => (density(b.food.protein, b.food.calories) ?? -1) - (density(a.food.protein, a.food.calories) ?? -1))[0];
        const trial = picks.map((i) => ({ ...i, locked: i.id !== lever.id }));
        const sol = solveIngredient(trial, lever.id, pdRef, null);
        if (sol.ok && sol.grams <= 400) { picks = sol.items.map((i) => ({ ...i, locked: true })); pd = density(aggregate(picks).protein, aggregate(picks).calories); fitNote = ` ${w("out.iMovedTheFood", { food: lever.food.name, g: fmt(sol.grams, 0) })}`; }
        else fitNote = ` ${w("out.evenWithMore", { food: lever.food.name })}`;
      }
      const kcal = aggregate(picks).calories;
      const taken = takeModelFlag(data.reply || ""); if (taken.flag) p.flagFromModel(taken.flag);
      setChatStage("match");
      // DT106: the foods he named, as rows under the answer, through the rules; only when a plate is open
      const rows = p.tab === "journey" && state.items.length ? chatRows(data.named ?? [], data.skip ?? [], state.foods, state.items, p.region, uid) : [];
      const reply: Turn = { role: "mealan", tag: "chef", text: taken.text + fitNote, picks, pd, kcal, ...(rows.length ? { rows } : {}) };
      setTurns((t) => [...t, reply]);
      log("out", { picks: picks.length, pd });
    } catch (e: any) {
      // DT152 (0.2.132): the failure is his answer, under the question, with Ask again; not the message at the bottom
      log("out_failed", { why: String(e?.message ?? "").slice(0, 80) });
      setTurns((t) => [...t, { role: "mealan", text: w(plateSent && state.items.length ? "out.didntAnswerPlate" : "out.didntAnswer", { why: failWhy(e) }), failed: { text: msg, photo: photo || undefined, why: failWhy(e), plate: plateSent } }]);
    } finally { setThinking(false); }
  }

  // DT106: what a row does; the turn remembers it
  function rowDone(i: number, key: string, what: "added" | "out" | "scan") { setTurns((ts) => ts.map((t, k) => (k === i ? { ...t, rowsDone: { ...(t.rowsDone ?? {}), [key]: what } } : t))); }
  function rowUndone(i: number, key: string) { setTurns((ts) => ts.map((t, k) => { if (k !== i || !t.rowsDone) return t; const d = { ...t.rowsDone }; delete d[key]; return { ...t, rowsDone: d }; })); }
  function rowAdd(i: number, r: Extract<ChatRow, { kind: "add" }>) {
    const before = new Set(state.items.map((x) => x.id));
    p.add(r.food); rowDone(i, r.name, "added"); p.notify(w("out.gOnThePlate", { g: Math.round(r.grams), food: cookName(r.food.name).short.toLowerCase() }));
    // DT153: Undo takes off what this tap put on, nothing else
    undoable(`${i}:row:${r.name}`, () => { setState((s) => { const mine = s.items.filter((x) => !before.has(x.id) && (x.food.id === r.food.id || x.food.name.startsWith(r.food.name))); const drop = mine[mine.length - 1]?.id; return { ...s, items: s.items.filter((x) => x.id !== drop), portion: null }; }); rowUndone(i, r.name); p.notify(w("out.isOffThePlate", { food: cookName(r.food.name).short })); });
  }
  function rowOut(i: number, r: Extract<ChatRow, { kind: "drop" }>) {
    const at = state.items.findIndex((x) => x.id === r.itemId), item = state.items[at];
    setState((s) => ({ ...s, items: s.items.filter((x) => x.id !== r.itemId), portion: null })); rowDone(i, r.name, "out");
    if (item) undoable(`${i}:row:${r.name}`, () => { setState((s) => { const items = [...s.items]; items.splice(Math.min(at, items.length), 0, item); return { ...s, items, portion: null }; }); rowUndone(i, r.name); p.notify(w("out.isBackOnThePlate", { food: cookName(item.food.name).short })); });
  }
  function rowScan(i: number, r: Extract<ChatRow, { kind: "scan" }>) { rowDone(i, r.name, "scan"); p.openScan(); }
  function toPlate(t: Turn) {
    if (!t.picks?.length) return;
    const items = t.picks.map((i) => {
      const lib = state.foods.find((f) => f.name.toLowerCase() === i.food.name.toLowerCase());
      return { id: uid(), food: lib ?? i.food, grams: i.grams, locked: false };
    });
    p.chatLand(items);
  }
  function keep(t: Turn) {
    if (!t.picks?.length) return;
    const meal = { id: uid(), title: w("out.withChefMealan", { foods: t.picks.map((i) => i.food.name).join(", ") }), items: t.picks, portion: t.picks.reduce((n, i) => n + i.grams, 0), savedAt: new Date().toISOString() };
    setState((s) => ({ ...s, feedback: [{ id: uid(), meal, status: "eaten" as const, taste: "Chat", notes: turns.filter((x) => x.role === "you").map((x) => x.text).join(" / ").slice(0, 300), createdAt: new Date().toISOString() }, ...s.feedback] }));
    log("feedback", { status: "eaten", taste: "Chat" });
    p.notify(w("out.savedToYourMeals"));
  }

  return (
    <div className="chat-screen">
      {/* DT153 (0.2.132): the head stays at the top and says where you came from; outside .head, so it can stick */}
      <div className="menu-head chat-head"><h2>{CHEF_NAME}</h2><button className="link" onClick={close}>{backLabel ?? w("out.close")}</button></div>
      <div className="head">
        <p>{about} {w("out.sayWhatYouWant")}</p>
        {doorOpen ? <SafetyQuestion p={p} doneLabel={w("out.backToTheChat")} onDone={() => setDoorOpen(false)} /> : <SafetyNote safety={p.safety} ai={p.ai} onAnswer={() => setDoorOpen(true)} />}
      </div>
      <div className="chat">
        {turns.length === 0 && (
          <div className="moments chips-start">
            {chips.map((c) => (
              <button key={c} className="pill pill-small" onClick={() => ask(c)}>{c}</button>
            ))}
          </div>
        )}
        {turns.map((t, i) => (
          <div key={i} className={`bubble ${t.role}${t.failed?.retried ? " bubble-greyed" : ""}`}>
            {t.photo && <img src={t.photo} alt="" />}
            {t.plate && <span className="plate-chip">{w("out.plateFoods", { foods: t.plate.join(" · ") })}</span>}
            {t.tag && <small className={`bubble-tag tag-${t.tag}`}>{TAG[t.tag]}</small>}
            <p>{t.text}</p>
            {t.failed && (
              <div className="button-row">
                {t.failed.retried ? <span className="done-tick done-start done-quiet"><b>{w("out.askedAgain")}</b></span>
                  : <><button type="button" className="pill pill-small pill-primary" disabled={thinking} onClick={() => void ask(t.failed!.text, { ti: i, photo: t.failed!.photo })}>{w("out.askAgain")}</button>{backLabel && <button type="button" className="pill pill-small" onClick={close}>{backLabel}</button>}</>}
              </div>
            )}
            {t.swap && (
              <div className="picks fill-rows">
                {t.swap.options.filter((o) => !t.swap!.done || o.meal.title === t.swap!.done).map((o, k) => (
                  <div key={o.meal.title} className="fill-row">
                    <div className="fill-text"><small>{t.swap!.slotName}, {t.swap!.time}</small><b>{o.meal.title}</b><small>{fmt(o.meal.kcal, 0)} kcal · {fmt(o.meal.protein, 0)} g · {pdText(density(o.meal.protein, o.meal.kcal))}</small>{o.why && <small className="swap-why">{o.why}</small>}</div>
                    {t.swap!.done ? <Done text={w("out.swapped")} undo={undoOf(`${i}:swap`)} /> : <button className="pill pill-small" onClick={() => doSwap(i, t.swap!.options.indexOf(o))}>{w("out.swap")}</button>}
                  </div>
                ))}
              </div>
            )}
            {t.move && (
              <div className="button-row">
                {t.move.done ? <Done start text={t.move.done === "moved" ? w("out.movedTo", { time: t.move.to }) : w("out.keptAt", { time: t.move.from })} undo={undoOf(`${i}:move`)} />
                  : <><button className="pill pill-small pill-primary" onClick={() => doMove(i, true)}>{w("out.moveIt")}</button><button className="pill pill-small" onClick={() => doMove(i, false)}>{w("out.keepTime", { time: t.move.from })}</button></>}
              </div>
            )}
            {t.fill && (
              <div className="picks fill-rows">
                {t.fill.rows.map((r) => (r.choices && r.choices.length && !t.fill!.done ? (
                  <div key={r.slot.id} className="fill-slot">
                    <small className="fill-slot-name">{mealName(r.slot.name)}, {r.slot.time}</small>
                    {r.choices.map((c, k) => { const on = c.meal.title === r.meal.title; return (
                      <button key={c.meal.title} type="button" className={`fill-choice${on ? " on" : ""}`} aria-pressed={on} onClick={() => pickChoice(i, r.slot.id, k)}>
                        <span className="fill-dot" aria-hidden="true">{on ? "●" : "○"}</span>
                        <span className="fill-text"><b>{c.meal.title}</b><small>{fmt(c.meal.kcal, 0)} kcal · {fmt(c.meal.protein, 0)} g · {pdText(density(c.meal.protein, c.meal.kcal))}</small><small className="fill-why">{c.why}</small></span>
                      </button>); })}
                    <div className="fill-chips">
                      {(["protein", "lighter", "crave"] as const).map((m) => <button key={m} type="button" className={`pill pill-small${r.mode === m ? " pill-primary" : ""}`} aria-pressed={r.mode === m} onClick={() => chipFor(i, r.slot.id, m)}>{w(m === "protein" ? "out.chipAnotherProtein" : m === "lighter" ? "out.chipLighter" : "out.chipCrave")}</button>)}
                    </div>
                  </div>
                ) : (
                  <div key={r.slot.id} className="fill-row">
                    <div className="fill-text"><small>{mealName(r.slot.name)}, {r.slot.time}</small><b>{r.meal.title}</b><small>{fmt(r.meal.kcal, 0)} kcal · {fmt(r.meal.protein, 0)} g · {pdText(density(r.meal.protein, r.meal.kcal))}</small></div>
                  </div>
                )))}
                {/* B143 (0.3.149, board Stories222, B143h): In the plan on its own line, in line with the meal names; under it one row,
                    Undo on the left and Back to the plan on the right, both 44 px and level */}
                {t.fill.done ? (() => { const undo = undoOf(`${i}:fill`), back = p.tab === "plan"; return (
                  <div className="fill-done">
                    <b className="fill-done-line">✓ {w("out.inThePlan")}</b>
                    {(undo || back) && <div className="button-row fill-done-row">
                      {undo && <button type="button" className="pill pill-small pill-action" onClick={undo}>{w("out.undo")}</button>}
                      {back && <button type="button" className="pill pill-small pill-primary back-after" onClick={close}>{w("out.backToThePlan")}</button>}
                    </div>}
                  </div>); })()
                  : <div className="button-row fill-put"><button className="pill pill-small pill-primary" onClick={() => putThemIn(i)}>{w("out.putThemInThePlan")}</button></div>}
              </div>
            )}
            {t.rows && t.rows.length > 0 && (
              <div className="picks chat-rows">
                {t.rows.map((r) => { const done = t.rowsDone?.[r.name]; return (
                  <div key={r.kind + r.name} className="tip-row">
                    {r.kind === "add" && <><div className="tip-text"><b>{r.name}</b><small>{r.from === "mine" ? w("out.inYourFoods") : w("out.basicFood")} · {fmt(r.grams, 0)} g · {pdText(density(r.food.protein, r.food.calories))}{r.reaches !== null ? ` · ${w("out.thePlateReaches", { pd: pdVal(r.reaches) })}` : ""}</small></div>
                      {done === "added" ? <Done text={w("out.onThePlateDone")} undo={undoOf(`${i}:row:${r.name}`)} /> : <button type="button" className="pill pill-small pill-primary" onClick={() => rowAdd(i, r)}>{w("out.plusAdd")}</button>}</>}
                    {r.kind === "drop" && <><div className="tip-text"><b>{r.name}</b><small>{w("out.onThePlateGrams", { g: fmt(r.grams, 0) })}</small></div>
                      {done === "out" ? <Done text={w("out.outDone")} undo={undoOf(`${i}:row:${r.name}`)} /> : <button type="button" className="pill pill-small" onClick={() => rowOut(i, r)}>{w("out.takeItOut")}</button>}</>}
                    {r.kind === "scan" && <><div className="tip-text"><b>{r.name}</b><small>{w("out.notInYourFoods")}</small></div>
                      <button type="button" className="pill pill-small" onClick={() => rowScan(i, r)}>{w("out.scanIt")}</button></>}
                  </div>); })}
                {/* 02:08: a way back to the Plate under the rows, not only Close at the top */}
                {p.tab === "journey" && <div className="button-row"><button type="button" className={`pill pill-small${Object.values(t.rowsDone ?? {}).some((d) => d === "added") ? " pill-primary" : ""}`} onClick={close}>{w("out.backToThePlate")}</button></div>}
              </div>
            )}
            {/* 02:08: the photo block (Work on it with Chef Mealan, This is what I had) belongs to a photo; a written answer with rows never shows it */}
            {t.picks && t.picks.length > 0 && !(t.rows && t.rows.length) && (
              <div className="picks">
                {t.picks.map((i) => <div key={i.id}><b>{fmt(i.grams, 0)} g</b> {i.food.name} <small>{w("out.per100", { kcal: fmt(i.food.calories, 0), protein: fmt(i.food.protein) })}</small></div>)}
                <div className="picks-total">{pdText(t.pd ?? null)}{pdRef !== null ? ` · ${w("out.targetPd", { pd: pdVal(pdRef) })}` : ""} · {fmt(t.kcal ?? null, 0)} kcal</div>
                <div className="button-row">
                  <button className="pill pill-small pill-primary" onClick={() => toPlate(t)}>{w("out.workOnItWithChef")}</button>
                  <button className="pill pill-small" onClick={() => keep(t)}>{w("out.thisIsWhatIHad")}</button>
                </div>
              </div>
            )}
          </div>
        ))}
        {/* DT107 (0.2.92): the chips come back under every answer, not only in an empty chat */}
        {turns.length > 0 && !thinking && turns[turns.length - 1].role === "mealan" && (
          <div className="moments chips-start chips-again">
            {chips.map((c) => (
              <button key={c} className="pill pill-small" onClick={() => ask(c)}>{c}</button>
            ))}
          </div>
        )}
        {/* DT111 (0.2.94): the wait shows its steps, collapsed, above the field */}
        {thinking && <WaitSteps steps={[{ key: "ask", text: w("out.askedChefMealan") }, { key: "match", text: w("out.matchingTheFoodsHeNames") }]} at={chatStage} done={chatStage === "match" ? ["ask"] : []} />}
      </div>
      <div className="chat-bottom">
      {photo && <div className="strip">{w("out.photoAttached")} <button className="pill pill-small pill-danger-line" onClick={() => setPhoto("")}>{w("out.remove")}</button></div>}
      <div className="chat-input">
        <button className="icon" aria-label={w("out.addAPhoto")} onClick={() => fileRef.current?.click()}><Camera size={20} /></button>
        <ClearField value={text} onClear={() => setText("")} label={w("out.clearTheQuestion")}><input value={text} placeholder={w("out.orAskInYourWords")} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") ask(); }} enterKeyHint="send" /></ClearField>
        {Speech && <button className={`icon ${listening ? "listening" : ""}`} aria-label={listening ? w("out.listening") : w("out.sayIt")} onClick={listen}><Mic size={20} /></button>}
        <button className="icon" aria-label={w("out.send")} onClick={() => ask()}><Send size={20} /></button>
        <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={(e) => {
          const f = e.target.files?.[0]; if (!f) return;
          const r = new FileReader(); r.onload = () => resizeImageBase64(String(r.result), 1024, 1024).then(setPhoto).catch(() => {}); r.readAsDataURL(f); e.target.value = "";
        }} />
      </div>
      </div>
    </div>
  );
}
