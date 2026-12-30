import { ChefLine } from "../components/ChefLine";
import { cookSays, cookWord } from "../cookSays";
import { useMetricsOwner } from "./MenuScreen";
import { healthFromToday } from "../health";
import { w, mealV, mealName, dateText, numLocale } from "../words";
import { say } from "../chefScript";
import { stepAt as stepAtCook, eatAskDue, giveEatAnswer } from "../cooking";
import { OpenLine, CookOpenLine, cookIsOpen, type MealRow } from "../components/OpenBlock";
import { calRows } from "../plateCal";
import { calStateText } from "./PlateCalendar";
import { Fragment, useEffect, useState, type ReactNode } from "react";
import { ChevronRight, Check, Pencil, X } from "lucide-react";
import { slotMeals } from "../slotState";
import { density } from "../pilot";
import { fmt, pdVal, pdTag } from "../ui";
import { COACH_NAME } from "../components/Mark";
import { goalName } from "../goal";
import { DAY_TYPES, dayModeOf, hasPlan, isMinor, lifestyleOf } from "../personal";
import { planLine, schoolLine, studyLine, loadOf, LOAD_DAY, weekdaysOf, dayKindOf, type PlanDay } from "../plan";
import { DayEditor } from "../components/DayEditor";
import { dayLog } from "../today";
import { unreadNote, REASONS, suggestTitle, waitingWords, cardWhen } from "../coachNotes";
import { needOf } from "../planned";
import { withTimeOn } from "../slots";
import type { AppApi, Filling } from "./api";
import { showPlanOn } from "./PlanScreen";
import { KnowCard, ReadyCard } from "../components/Measured";
import { slotsOf, slotsOn, rowsOf, toMin, workHoursOf } from "../slots";
import { closedSlots, WINDOW } from "../makeMeal";
import { answersFor } from "../unlogged";
import { ymd } from "../plan";
import { dishItems, type PlannedMeal } from "../planned";
import { isRecipeAsIs } from "../slotPlate";
import { dayRecord } from "../record";
import { log } from "../log";
import { Picture, pictureOfRecipe } from "../components/MealPicture";
import { hhmm } from "../photoAsk";
import { closeDays, openedToday } from "../metrics";
import { PastMeal, recipeOfEaten } from "../components/PastMeal";
import { NotCountedRow } from "../components/Served";
import type { Feedback, Meal } from "../pilot";

// DT357 (0.3.207): the link shows for the account the server names as the owner, and for nobody else
function AsideLogLink({ open }: { open: () => void }) {
  return useMetricsOwner(true) ? <button type="button" className="link aside-log" onClick={open}>{w("aside.openLog")}</button> : null;
}

// the Go on that opened its meal once (back from the meal stays on Today)
let carryOpened = 0;

export function HomeScreen(p: AppApi) {
  // to the measured burn's card on Me, Goal (FT3, FT4)
  const toBurn = () => { p.openMenu("goal"); setTimeout(() => document.querySelector(".ft-burn")?.scrollIntoView({ block: "center" }), 350); };
  const [mealOpen, setMealOpen] = useState<string | null>(null);
  // DT312 (Coach Milan 27 November 2026, 19:00): I ate it logs at once, everywhere; How was it? is on the logged meal's card
  const [howOpen, setHowOpen] = useState(false);
  const ateIt = () => { giveEatAnswer("ate"); p.goOnCook(); };
  // Not after all: the cook ends, nothing is logged, and the dish is kept as not used, as the Eat page's Not after all kept it
  const notAfterAll = () => { giveEatAnswer("not"); p.goOnCook(); };
  // the 30 minute check (Y1 column 13): the card shows once Today is open 30 minutes or more after the meal
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 60_000); return () => clearInterval(t); }, []);
  // DT218 (0.3.58): Go on scrolls to the meal's card with the question
  // DT373 (0.4.7, AC6): the question is on the meal now, so Go on opens the meal, with the question on it
  useEffect(() => {
    if (!p.carryNow || carryOpened === p.carryNow.at) return;
    carryOpened = p.carryNow.at; setMealOpen(p.carryNow.id);
    const t = window.setTimeout(() => document.querySelector(`[data-carry="${p.carryNow!.id}"]`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 160);
    return () => clearTimeout(t);
  }, [p.carryNow]);
  const { state, setTab, clientName, goal } = p;
  const bandName = goal?.band ? goalName(goal.band) : null;
  const byCoach = goal?.setBy === "coach";
  const today = dayLog(state.feedback, new Date());
  // the day against the plan (0.2.3): today's slots, what they hold, what is eaten, what came from outside
  const key = ymd(new Date());
  const slots = slotsOn(lifestyleOf(p.personal), p.personal.timesOn, ymd(new Date()));
  const held = p.planned[key] ?? {};
  const rec = dayRecord(slots, held, today.logged, key);
  // the counter (0.2.5+r17, board M): Today opened once a day, and the days before closed against the plan
  useEffect(() => {
    openedToday(key, (e) => log(e));
    closeDays({ today: new Date(), ymd, slots, planned: p.planned, logged: (d) => dayLog(state.feedback, d).logged, target: (d) => p.numbersFor(d), log: (e, data) => log(e, data) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  // R5 (0.2.42, Milan 17:23 to 19:00, board RS13): Today is the day against the plan. On top, today against the goal; under it,
  // by time and importance: what comes next, the batch, the plan, today's meals newest first, the last two days.
  const dayT = sumOf(today.logged.flatMap((f) => f.meal.items));
  const kT = p.todayKcal ?? state.goals.calories, pT = p.todayMacros?.protein ?? state.goals.protein;
  const closedNow = closedSlots(slots, rec, answersFor(key));
  const nowMin = new Date(now).getHours() * 60 + new Date(now).getMinutes();
  const openSlots = slots.filter((s) => !closedNow.has(s.id) && toMin(s.time) + WINDOW.after >= nowMin);
  const next = openSlots[0] ?? null;
  // DT312 (Coach Milan 27 November 2026, 16:42): a meal that is being cooked, or is cooked, for a meal of today sits in that
  // meal's place on Today; without a meal set it stays on the strip
  const ck = p.state.cook && !p.state.cook.inView && (p.state.cook.stage === "make" || p.state.cook.stage === "eat") ? p.state.cook : null;
  const ckPick = (ck?.plate as { pick?: string } | undefined)?.pick;
  // a planned meal of today being eaten keeps its place too
  const ckFill = ck?.filling?.mode === "eat" && ck.filling.date === ymd(new Date()) ? ck.filling.slotId : null;
  const ckSlot = ck && (ckFill || ckPick?.startsWith("meal:")) ? slots.find((x) => x.id === (ckFill ?? ckPick!.slice(5))) ?? null : null;
  // B187 (0.4.19, AC5): a meal in a slot counts by the clock, cooked or not, so nothing asks about it. A dish cooked in no slot
  // still waits for I ate it (DT312.13: asked about once, 30 minutes after Cooked), because the app has to ask which meal it was
  const ckAsk = !!ck && !ckSlot && eatAskDue(ck, null, new Date());
  // which meal a meal was: its slot, the meal it was logged as (a snack, or the meal the plate was sized for), else the meal
  // nearest its time within two hours, else a snack
  const whichOf = (f: Feedback) => {
    if (f.slot?.name) return f.slot.name;
    if (f.which) return f.which;
    const d = new Date(f.createdAt), t = d.getHours() * 60 + d.getMinutes();
    return slots.filter((s) => Math.abs(t - toMin(s.time)) <= 120).sort((x, y) => Math.abs(t - toMin(x.time)) - Math.abs(t - toMin(y.time)))[0]?.name ?? "Snack";
  };
  const [asking, setAsking] = useState<string | null>(null);
  const [asWhich, setAsWhich] = useState<string>("snack");
  const askFor = (id: string) => { setAsking(id); setAsWhich(next && nowMin >= toMin(next.time) - WINDOW.before ? next.id : "snack"); };
  const asSlot = openSlots.find((s) => s.id === asWhich);
  const eatFrom = (slotId: string) => {
    const slot = slots.find((x) => x.id === slotId)!, m = held[slotId];
    const f: Filling = { date: key, slotId, name: slot.name, time: slot.time, dayName: "today", mealId: m.mealId, mode: "eat" };
    p.fillOnPlate(f, m.items ? { id: m.mealId ?? "", title: m.title, items: m.items, portion: m.portion ?? 0, savedAt: "" } : null, m.title);
  };
  // R16: the next slot's planned meal, and a meal kept for later today (a batch's rest is not Today's)
  const kept = today.prepared.filter((f) => !((f.left ?? 0) > 0));
  // R19 (0.2.47, board RS18): one rule for meals. A tap shows the meal (its page, with the slot on top); actions are buttons
  // and swipes. A planned meal without a recipe (a starter) opens the Plate, where Chef Mealan makes it.
  const recipeOf = (m: PlannedMeal | undefined) => (m?.mealId ? state.meals.find((x) => x.id === m.mealId) ?? null : null);
  const openSlotMeal = (date: string, sl: { id: string; name: string; time: string }, m: PlannedMeal, orElse: () => void, cooking = false) => {
    // DT386 (0.4.21): the meal itself opens, its page or the Plate, the same as from the Plan
    const r = recipeOf(m); if (r && isRecipeAsIs(m, r)) p.openMeal(r.id, { tab: "home", slot: { date, slotId: sl.id, name: sl.name, time: sl.time } }); else if (cooking) p.goOnCook(); /* DT375: a meal with no page of its own goes on with its cook */ else if (!p.openInSlot(date, sl.id)) orElse();
  };
  const swapOn = (date: string, slotId: string) => { showPlanOn(date, slotId); setTab("plan"); };
  void rowsOf;
  const longDate = (d: Date) => dateText(d, { weekday: "long", month: "long", day: "numeric" }, "en");
  const follow = dayModeOf(p.personal) === "each";
  // The day pills show while the day is still assumed, and again after Change, until a pill is tapped.
  const [changing, setChanging] = useState(false);
  const [draft, setDraft] = useState<PlanDay | null>(null);
  // with a Training week Today reads it; without one, Today asks what kind of day it is
  const planned = hasPlan(p.personal);
  const inbox = p.inbox.map((it) => (
    <section className="card inbox" key={it.id}>
      <div className="card-top"><span>{w("today.sentRecipe", { coach: p.coachLabel })}</span><button className="link" onClick={() => p.dismissRecipe(it)}>{w("today.dismiss")}</button></div>
      <b>{it.meal?.title || w("today.recipe")}</b>
      <small>{(it.meal?.items ?? []).map((i: any) => `${Math.round(i.grams)} g ${i.food?.name}`).join(" · ")}</small>
      {it.note && <p className="client-note">“{it.note}”</p>}
      <div className="button-row" style={{ marginTop: 10 }}>
        <button className="pill pill-small pill-primary" onClick={() => p.takeRecipe(it, "make")}>{w("today.makeIt")}</button>
        <button className="pill pill-small" onClick={() => p.takeRecipe(it, "keep")}>{w("today.keepIt")}</button>
      </div>
    </section>
  ));
  const minor = isMinor(p.personal);
  // Release B: a study day says so; the editor offers the kinds of day Lifestyle allows
  const ls = lifestyleOf(p.personal), wkd = weekdaysOf(ls), peOn = !!ls.peWeek && ls.peWeek !== "none";
  const todayLine = (d: PlanDay) => (minor ? schoolLine(d) : dayKindOf(d, ls) === "study" ? studyLine({ ...d, study: true }) : planLine(d));
  const openedMeal = mealOpen ? p.state.feedback.find((f) => f.id === mealOpen) ?? null : null;
  // DT361 (0.3.213, board Stories316): what waits on me, in one block Open. The cook first (the strip moved here), then planned
  // meals whose time passed and are not answered (the question moved here from What's in the plan), by their time, then what
  // is left of a batch (the cards moved here). Each stands once: where it stood before, it is not any more.
  const openCook = cookIsOpen(p, !!ckSlot);
  // B177: Which meal was it? for a dish cooked with no meal: today's meals, as the pencil shows them, and Snack
  const eatenToday: Record<string, string[]> = {};
  for (const f of state.feedback) if (f.status === "eaten" && f.slot?.date === key) (eatenToday[f.slot.slotId] ??= []).push(f.meal.title);
  const mealRows: MealRow[] = calRows({ date: key, now: new Date(now), slots, eaten: eatenToday, planned: held, mode: "ate" }).filter((r) => !r.off).map((r) => ({ pick: r.id ? `meal:${r.id}` : "snack", name: mealName(r.name), state: calStateText(r), done: r.state === "eaten" }));
  // the clock's guess is marked, as the Plate's calendar marked it: the meal that is now, or next
  { const g = mealRows.find((r) => /now|next/.test(r.state)) ?? null; if (g) g.guess = true; }
  // DT373 (0.4.7, board Stories325, DT373.2; AC2, AC3): today's meals as rows of one block, in the order of the day
  // the clock as the slots show it, 13:45, in every language
  const hm = (iso: string) => { return hhmm(new Date(iso)); };
  const eatenIn: Record<string, Feedback[]> = {}; const extras: Feedback[] = [];
  for (const f of [...today.logged].sort((a, b) => (a.createdAt < b.createdAt ? -1 : 1))) { if (f.slot?.date === key && slots.some((x) => x.id === f.slot!.slotId)) (eatenIn[f.slot.slotId] ??= []).push(f); else extras.push(f); }
  const goRow = (e: { target: EventTarget; currentTarget: EventTarget }, open: () => void) => { if ((e.target as HTMLElement).closest("button,a,input,label")) return; open(); };
  // B183 (0.4.9, board Stories327; Coach Milan, Go 12 December 2026, 22:39): each row with a meal shows its picture, 44 px,
  // left of its words, by the rule the Plan and Recipes use: the meal's own photo, else the recipe's photo or its drawn
  // cover, else the knife-and-fork tile (pic null). Pick a meal has no tile (pic left out).
  const row = (o: { k: string; label: string; title: string; pick?: boolean; sub?: ReactNode; cls?: string; open: () => void; act?: ReactNode; aria: string; pic?: string | null }) => (
    <div key={o.k} className={`today-row${o.cls ? ` ${o.cls}` : ""}`} role="button" tabIndex={0} aria-label={o.aria} onClick={(e) => goRow(e, o.open)} onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && e.target === e.currentTarget) { e.preventDefault(); o.open(); } }}>
      {o.pic !== undefined && <Picture src={o.pic} small />}
      <div className="today-row-text"><small className="today-row-label">{o.label}</small><b className={o.pick ? "today-row-pick" : undefined}>{o.title}</b>{o.sub ? <small className="today-row-sub">{o.sub}</small> : null}</div>
      {o.act ?? <ChevronRight size={18} className="today-row-go" aria-hidden="true" />}
    </div>);
  const nums = (items: Feedback["meal"]["items"]) => { const a = sumOf(items); return w("today.kcalProtein", { kcal: fmt(a.kcal, 0), protein: fmt(a.protein, 0) }); };
  const recipePic = (id?: string | null) => pictureOfRecipe(id ? state.meals.find((x) => x.id === id) ?? null : null);
  // B187 (AC3): the cross on any meal: it leaves Today, the numbers are without it, and it stays stored (src/slotState.ts)
  const cross = (label: string, title: string, out: () => void) => <button type="button" className="icon slot-x today-row-x" aria-label={w("today.takeOut", { meal: label, title })} onClick={out}><X size={18} /></button>;
  const eatenRow = (f: Feedback, label: string) => row({ k: f.id, label, title: f.meal.title, cls: "is-eaten", aria: `${label}: ${f.meal.title}`, open: () => setMealOpen(f.id),
    pic: f.photo ?? pictureOfRecipe(recipeOfEaten(f, state.meals)),
    // counted by the clock and not touched since: As planned; put in or changed by me: Eaten with its time
    sub: <span className="fit-ok"><Check size={13} aria-hidden="true" /> {f.asPlanned ? w("today.byClock") : w("cook.eatenAt", { time: hm(f.createdAt) })} · {nums(f.meal.items)}</span>,
    act: !f.slot && p.ateBack?.cardId === f.id ? <button type="button" className="pill pill-small meal-undo" onClick={() => p.undoAte()}>{w("today.undo")}</button>
      : cross(label, f.meal.title, () => p.takeOut({ date: key, slotId: f.slot?.slotId ?? "", cardId: f.id })) });
  // B183 AC7 (Coach Milan 21:42): the rows in the order of the day: a meal of the day at its meal's time, a meal eaten outside
  // them at the time it was eaten (DT373 put those at the end)
  const saysOf = (slotId: string, d: { title: string; mealId?: string; cooked?: string }) => cookSays(state, { date: key, slotId }, d, (x) => slotsOn(lifestyleOf(p.personal), p.personal.timesOn, x));
  const slotRows = slots.map((sl) => ({ at: toMin(sl.time), node: (() => {
      const isNext = next?.id === sl.id, label = `${mealName(sl.name)}, ${sl.time}${isNext ? ` · ${w("cal.next")}` : ""}`;
      const ate = eatenIn[sl.id] ?? [];
      // a meal of today being cooked, or cooked, keeps its place; a plate eaten at the tap and cooked is that meal once
      // DT375 (0.4.36, AC3, AC5): a planned meal keeps its own card, and the card says Cooking now; its page has Prepare it. This
      // card is for a cook with no planned meal behind it, or whose time has passed while I cook
      const m0 = held[sl.id], ahead0 = m0 && !m0.skipped && !ate.length ? slotMeals(state.feedback, m0, key, sl.id).filter((c) => c.kind === "planned") : [];
      if (ck && ck.stage === "make" && ckSlot?.id === sl.id && !ahead0.some((c) => saysOf(sl.id, c)?.kind === "cooking")) {
        const at = stepAtCook(ck), others = ate.filter((f) => f.meal.title !== ck.title), mine = ate.find((f) => f.meal.title === ck.title);
        const cookRow = row({ k: sl.id + "-cook", label, title: ck.title, cls: "is-next is-cook next-cook", aria: `${label}: ${ck.title}`, open: () => p.goOnCook(),
          pic: ck.ui?.final || recipePic(ck.recipeId ?? ck.plateRecipeId), /* B174: the photo taken in the cook, else the recipe's */
          sub: at ? w("today.cookingStep", { k: at.k, n: at.n }) : w("today.cookingNow"),
          ...(mine ? { act: cross(label, ck.title, () => p.takeOut({ date: key, slotId: sl.id, cardId: mine.id })) } : {}) });
        return <Fragment key={sl.id}>{others.map((f) => eatenRow(f, label))}{cookRow}</Fragment>;
      }
      if (ate.length) return <Fragment key={sl.id}>{ate.map((f) => eatenRow(f, label))}</Fragment>;
      const m = held[sl.id];
      if (m && m.skipped) return row({ k: sl.id, label, title: m.title, cls: "is-skipped plan-slot-skipped", aria: `${label}: ${m.title}`, open: () => openSlotMeal(key, sl, m, () => eatFrom(sl.id)), pic: recipePic(m.mealId),
        sub: <span className="skipped-mark">{w("today.skippedOnPurpose")}</span>, act: <button type="button" className="pill pill-small pill-action plan-skip on" onClick={() => p.fill(key, sl.id, { ...m, skipped: undefined })}>{w("today.undo")}</button> });
      // a meal ahead: Planned, it counts for nothing yet. Each dish of it is a card with its own cross, as in the sheet Plan it
      const ahead = slotMeals(state.feedback, m, key, sl.id).filter((c) => c.kind === "planned");
      if (ahead.length) return <Fragment key={sl.id}>{ahead.map((c) => { if (c.kind !== "planned") return null; const says = saysOf(sl.id, c), cooking = says?.kind === "cooking"; return row({ k: `${sl.id}-${c.key}`, label, title: c.title, cls: `is-planned${isNext || cooking ? " is-next" : ""}${cooking ? " is-cook next-cook" : ""}`, aria: `${label}: ${c.title}`,
        open: () => (m ? openSlotMeal(key, sl, c.k === null ? m : { ...m, dishes: undefined, items: dishItems(m, c.k), mealId: c.mealId }, () => eatFrom(sl.id), cooking) : undefined),
        pic: (c.cooked ? state.feedback.find((f) => f.id === c.cooked)?.photo : undefined) ?? recipePic(c.mealId),
        sub: cooking ? cookWord(says!) : `${says ? cookWord(says) : w("plate.livePlanned")} · ${w("today.kcalProtein", { kcal: fmt(c.kcal, 0), protein: fmt(c.protein, 0) })}`,
        act: cross(label, c.title, () => p.takeOut({ date: key, slotId: sl.id, k: c.k, ...(c.only ? { cardId: c.cooked } : {}) })) }); })}</Fragment>;
      return row({ k: sl.id, label, title: w("today.pickAMeal"), pick: true, cls: isNext ? "is-next" : undefined, aria: `${label}: ${w("today.pickAMeal")}`, open: () => swapOn(key, sl.id) });
  })() }));
  const extraRows = extras.map((f) => { const d = new Date(f.createdAt); return { at: d.getHours() * 60 + d.getMinutes(), node: eatenRow(f, `${mealName(whichOf(f))}, ${hm(f.createdAt)}`) }; });
  const mealRows2 = (<>
    {[...slotRows, ...extraRows].sort((a, b) => a.at - b.at).map((x) => x.node)}
  </>);
  if (openedMeal) {
    return <PastMeal p={p} f={openedMeal} day={w("tab.today")} slot={openedMeal.slot?.name ? mealName(openedMeal.slot.name) : undefined} start={howOpen ? "change" : undefined} back={() => { setMealOpen(null); setHowOpen(false); }}
      onChange={(ch) => p.changeCard(openedMeal.id, ch)} onDelete={() => { p.deleteCard(openedMeal.id, true); setMealOpen(null); }} />;
  }
  return (
    <>
      {/* R24 (0.2.51, board RS24): the day stays in sight while you scroll: Today, Tomorrow, Earlier */}
      <DayBand day={w("today.headToday")} date={longDate(new Date(now))} />
      {/* DT358 (0.3.204, board DT358.2a): what the app could not read is set aside, never the whole copy; said once, in plain words */}
      {p.aside && (() => { const a = p.aside, one = !a.whole && a.n === 1, kind = a.meals ? "Meal" : a.recipes ? "Recipe" : "Food";
        const what = [a.meals ? w("aside.countMeals", { n: a.meals }) : "", a.recipes ? w("aside.countRecipes", { n: a.recipes }) : "", a.foods ? w("aside.countFoods", { n: a.foods }) : ""].filter(Boolean).join(", ");
        return (
          <section className="card aside-card" role="status" aria-label={w("aside.label")}>
            <b>{a.whole ? w("aside.wholeTitle") : one ? w(`aside.one${kind}` as "aside.oneMeal") : w("aside.partTitle")}</b>
            <small>{a.whole ? `${w("aside.wholeText")}${a.account ? ` ${w("aside.wholeAccount")}` : ""}` : one ? w(`aside.textOne${kind}` as "aside.textOneMeal") : w("aside.textPart", { what })}</small>
            {/* DT357, release 2 (board DT357.4a, AC11 and AC12): on the owner's own phone, a link to Health at this report */}
            <AsideLogLink open={() => { healthFromToday(true); p.openMenu("health"); }} />
            <div className="button-row aside-acts">
              <button type="button" className="pill pill-small" onClick={p.exportAside}>{w("aside.save")}</button>
              <button type="button" className="pill pill-small pill-primary" onClick={p.okAside}>{w("aside.ok")}</button>
            </div>
          </section>); })()}
      <section className="plan">
        {/* the goal is the headline and the way in; whose and who set it is one small line above it */}
        <div className="plan-goal">
          <small>{clientName ? w("today.clientGoal", { name: clientName }) : w("today.myGoal")}{byCoach ? w("today.setByCoach", { coach: (goal?.coachName || p.profile.coachName || COACH_NAME).split(" ")[0] }) : ""}</small>
          <button className="plan-goal-name" onClick={() => p.openMenu("goal")} aria-label={w("today.openMyGoal")}>{bandName || w("today.myGoal")} <ChevronRight size={22} /></button>
        </div>
        {/* DT373 (0.4.7, board Stories325, AC4): To set: where you shop is no longer repeated here; Me shows it on the goal card */}
        <div className="plan-row">
          <div><b>{dayT.kcal > 0 ? pdVal(density(dayT.protein, dayT.kcal)) : "0"}</b><small>{pdTag() === "PD" ? w("today.ofPd", { pd: pdVal(p.dayPd) }) : w("today.ofTag", { v: pdVal(p.dayPd), tag: pdTag() })}</small></div>
          <div><b>{fmt(dayT.kcal, 0)}</b><small>{!follow ? w("today.ofKcal", { kcal: fmt(kT, 0) }) : p.day.source === "assumed" ? w("today.ofKcalWeek", { kcal: fmt(kT, 0) }) : w("today.ofKcalToday", { kcal: fmt(kT, 0) })}</small></div>
          <div><b>{fmt(dayT.protein, 0)}</b><small>{w("today.ofProtein", { g: fmt(pT, 0) })}</small></div>
        </div>
        {p.todayMacros && (
          <div className="plan-macros">
            <div><b>{fmt(dayT.fats, 0)}{dayT.gap ? "+" : ""}</b><small>{w("today.ofFat", { g: p.todayMacros.fats })}</small></div>
            <div><b>{fmt(dayT.carbs, 0)}{dayT.gap ? "+" : ""}</b><small>{w("today.ofCarbs", { g: p.todayMacros.carbs })}</small></div>
            <div />
          </div>
        )}
        {/* 0.2.56 (board DS4, F, Milan 08:49 to 08:58): not "at least" in the number; a plus, and one note of value under the
            numbers: why they are not complete and which food; the name of a food in your foods opens it there, to add the values;
            a food that lives only in a recipe is named, not linked, since nothing can add its values yet */}
        {p.todayMacros && dayT.missing.length > 0 && (
          <small className="macro-gap">{w("today.whyPlus")} {dayT.missing.map((m, k) => <span key={m.id}>{k ? (k === dayT.missing.length - 1 ? ` ${w("today.andSep")} ` : ", ") : ""}{state.foods.some((x) => x.id === m.id) ? <button type="button" className="link in-inline" onClick={() => p.openFood(m.id)}>{m.name}</button> : m.name}</span>)} {(() => { const one = dayT.missing.length === 1, same = dayT.missing.every((m) => m.what === dayT.missing[0].what) && dayT.missing[0].what !== "fat or carbs"; const what = same ? (dayT.missing[0].what === "fat" ? w("today.whatFat") : w("today.whatCarbs")) : ""; return same ? w(one ? "today.plusOne" : "today.plusMany", { what }) : w(one ? "today.plusOneBoth" : "today.plusManyBoth"); })()}</small>
        )}
        {p.review?.status === "change" && <button className="strip strip-button review-ask" onClick={() => p.openMenu("goal")}>{p.review.kept?.length === 1 ? w("today.asksOne", { coach: p.review.by || p.coachLabel }) : w("today.asksAll", { coach: p.review.by || p.coachLabel })} ›</button>}
        {p.profile.coachId && !byCoach && <button className="plan-source coach-line" onClick={() => p.openMenu("coach")} aria-label={w("today.openYourCoach")}>{p.coachLabel} <ChevronRight size={12} /></button>}
        {follow && planned && p.day.plan && !changing && (
          <div className="today-plan">
            <b className="today-date">{w("today.kindOfDay")}<button className="icon today-pencil" aria-label={w("today.changeTodaySPlan")} onClick={() => { setDraft(p.day.plan!); setChanging(true); }}><Pencil size={16} /></button></b>
            <span className="today-what">{p.day.plan.kind === "rest" && !p.day.plan.pe ? w("today.noTrainingToday") : `${todayLine(p.day.plan)}. ${LOAD_DAY[loadOf(p.day.plan)]}`}</span>
            <small>{p.day.source === "today" ? w("today.changedForTodayOnlyYour") : w("today.ifTodayGoesDifferentlyTap")}</small>
            {p.day.source === "today" && <button className="link" onClick={() => p.setTodayPlan(null)}>{w("today.backToTheTrainingWeek")}</button>}
          </div>
        )}
        {follow && changing && draft && (
          <div className="today-plan">
            <b>{w("today.kindOfDayTodayOnly")}</b>
            <DayEditor minor={minor} weekdays={wkd} peOn={peOn} value={draft} onChange={setDraft} work={workHoursOf(ls)} />
            <div className="actions">
              <button className="pill pill-primary action-main" onClick={() => { p.setTodayPlan(draft); setChanging(false); }}>{w("today.saveForToday")}</button>
              <button className="link action-cancel" onClick={() => setChanging(false)}>{w("today.cancel")}</button>
            </div>
          </div>
        )}
        {follow && !planned && (
          <div className="today-plan">
            <ChefLine text={say("whatDay")} />
            <div className="day-row">
              {DAY_TYPES.map((d) => <button key={d.id} className={`choice ${p.day.type === d.id ? "on" : ""}`} onClick={() => p.setDayType(d.id)}>{d.name}</button>)}
            </div>
            <button className="link" onClick={() => p.openMenu("week")}>{w("today.setYourTrainingWeekAnd")}</button>
          </div>
        )}
        {/* 0.2.57 (board DS6, I, Milan 10:21 to 10:46): no day part. The day header has the date; Maintain › opens Goal; one set
            of numbers every day has nothing to say here. Where training and rest days differ, the kind of day stays, without the date. */}
      </section>
      {/* DT189 (0.3.31): the strip in words instead of a number on an icon; it opens Clients on the list */}
      {p.isCoach && p.waiting.length > 0 && (
        <button className="strip strip-button" onClick={() => setTab("clients")}>{waitingWords(p.waiting)}</button>
      )}
      {/* the coach's note, once (0.2.6, canvas board CW, CW5): Got it keeps it in My coach; Change the numbers opens Goal */}
      {(() => {
        const n = unreadNote(p.coachNotes);
        if (!n) return null;
        const who = n.name ? w("today.coachName", { name: n.name }) : p.coachLabel;
        const at = new Date(n.at);
        if (n.suggest && (n.suggest.kind === "snack" || n.suggest.kind === "page")) return <SuggestCard key={n.at} p={p} n={n} who={who} />;
        const answer = n.suggest?.kind === "answer" ? n.suggest.card : null;
        return (
          <section className="coach-note coach-week-note" aria-label={w("today.noteFrom", { who })}>
            <small>{who}, {dateText(at, { weekday: "long", day: "numeric", month: "long" }).replace(",", "")}, {at.toLocaleTimeString(numLocale(), { hour: "2-digit", minute: "2-digit" })}</small>
            <b>{answer ? w("today.onYour", { title: answer.title, when: cardWhen(answer.at) }) : n.verdict === "change" ? w("today.asksAll", { coach: who }) : w("today.yourWeekApproved")}</b>
            {n.text && <span className="coach-note-text">{n.text}</span>}
            <div className="button-row">
              {n.verdict === "change"
                ? <button className="pill pill-small pill-primary" onClick={() => { p.gotNote(n.at); p.openMenu("goal"); }}>{w("today.lookAtMyNumbers")}</button>
                : <button className="pill pill-small pill-primary" onClick={() => p.gotNote(n.at)}>{w("today.gotIt")}</button>}
              <button className="pill pill-small" onClick={() => { const r = window.prompt(w("today.replyTo", { who })); if (r && r.trim()) { p.replyToCoach(r.trim(), n.at); p.notify(w("today.sentTo", { who })); } }}>{w("today.replyTo", { who })}</button>
            </div>
          </section>
        );
      })()}
      {p.measured?.ready && p.measured.start && !p.measuredSeen && <ReadyCard m={p.measured} formulaKcal={p.formulaKcal} seeGoal={() => { p.seeMeasured(); toBurn(); }} gotIt={p.seeMeasured} />}
      {/* DT373 (0.4.7, board Stories325; slice D; Coach Milan, Go 12 December 2026, 14:48): Today is the Plan's page for today,
          two blocks: the day's numbers and today's meals. Each meal is a row: its slot and time, its dish or Pick a meal, its
          state (Eaten 13:45, Planned, next). A tap opens the meal. A planned meal that is next, or whose time passed, holds I ate
          it, the one button of the page. Gone from Today: the cards To set and the new ways, the strip with the Chef's question
          (the meal opened asks it, F16), the strip Open (the Chef carries the draft), Next and What's in the plan as blocks of
          their own, Tomorrow and Earlier (the Plan shows those days). A cook and what is left of a batch are rows of the block */}
      <section className="card meals-card today-meals" aria-label={w("today.todaySMeals")}>
        <p className="card-head">{w("today.todaySMeals")}</p>
        {mealRows2}
        {openCook && <CookOpenLine p={p} rows={mealRows} ask={ckAsk && ck ? { ate: ateIt, notAfterAll, notYet: () => p.setState((s) => (s.cook ? { ...s, cook: { ...s.cook, eatAsked: ymd(new Date()) } } : s)), line: w(ck.ready ? "today.readySinceNothing" : "today.cookedAtNothing", { time: new Date(ck.cookedAt!).toLocaleTimeString(numLocale(), { hour: "2-digit", minute: "2-digit" }) }) } : null} />}
        {kept.map((f) => {
          const a = sumOf(f.meal.items), r = recipeOfCard(f, state.meals), many = (f.left ?? 0) > 0;
          return (
            <OpenLine key={f.id} cls="open-batch" kind={many ? `${w("open.fromYourBatch")} · ${w("today.nLeft", { n: f.left ?? 0 })}` : w("open.fromYourBatch")} title={f.meal.title}
              sub={<>{many ? w("today.eachOne", { what: f.leftOf ?? w("today.portion") }) : ""}{w("today.kcalProtein", { kcal: fmt(a.kcal, 0), protein: fmt(a.protein, 0) })}{r && <> · <button className="link in-inline" onClick={() => p.openMeal(r.id, { tab: "home" })}>{w("today.openTheRecipe")}</button></>}</>}
              go={asking === f.id
                ? { label: w("today.logIt"), on: () => { p.settleCard(f.id, "eaten", asSlot ? { slot: { date: key, slotId: asSlot.id, name: asSlot.name, time: asSlot.time } } : { which: "Snack" }); setAsking(null); } }
                : { label: many ? w("today.iAteOne") : w("today.iAteIt"), on: () => askFor(f.id) }}
              x={{ label: many ? w("today.remove") : w("today.notToday"), on: () => { setAsking(null); p.settleCard(f.id, "not-used"); } }}
              extra={asking === f.id ? (
                <div className="which-meal">
                  <ChefLine text={say("whichMeal")} />
                  <div className="moments" role="radiogroup" aria-label={w("today.whichMealIsIt")}>
                    {openSlots.map((sl) => <button key={sl.id} className={`choice ${asWhich === sl.id ? "on" : ""}`} aria-pressed={asWhich === sl.id} onClick={() => setAsWhich(sl.id)}>{mealName(sl.name)}, {sl.time}</button>)}
                    <button className={`choice ${asWhich === "snack" ? "on" : ""}`} aria-pressed={asWhich === "snack"} onClick={() => setAsWhich("snack")}>{mealName("Snack")}</button>
                  </div>
                  <small className="muted">{asSlot ? w("today.countsAs", { meal: mealV(asSlot.name, true) }) : w("today.itCountsAsASnack")}</small>
                </div>
              ) : null} />
          );
        })}
        <NotCountedRow p={p} day={new Date()} />
      </section>
      {/* R16: a recipe the coach sent waits under the meals */}
      {inbox}
      {/* R5: Getting to know you is about logging; R24: it stays with today */}
      {p.measured?.phase && <KnowCard m={p.measured} openGoal={toBurn} />}
    </>
  );
}
// R24 (0.2.51, board RS24): a dark band with the day and its date, on top while you scroll through that day
function DayBand({ day, date }: { day: string; date: string }) {
  return <div className="day-band" role="heading" aria-level={2}><b>{day}</b><span>{date}</span></div>;
}
// R5: a list's numbers; fat and carbs count what is known, and gap says a food has no value for them;
// 0.2.56 (board DS4, F): missing names those foods, once each, so the note under the numbers can say which
function sumOf(items: Feedback["meal"]["items"]) {
  const t = { kcal: 0, protein: 0, fats: 0, carbs: 0, gap: false, missing: [] as { id: string; name: string; what: string }[] };
  for (const i of items) { if (!(i.grams > 0)) continue; const k = i.grams / 100; t.kcal += k * (i.food.calories ?? 0); t.protein += k * (i.food.protein ?? 0); if (i.food.fats == null || i.food.carbs == null) { t.gap = true; if (!t.missing.some((x) => x.id === i.food.id)) t.missing.push({ id: i.food.id, name: i.food.name, what: i.food.fats == null && i.food.carbs == null ? "fat or carbs" : i.food.fats == null ? "fat" : "carbs" }); } t.fats += k * (i.food.fats ?? 0); t.carbs += k * (i.food.carbs ?? 0); }
  return t;
}

// The recipe a meal card is of: saved from the card, or the same recipe made again
const recipeOfCard = (f: Feedback, meals: Meal[]) => meals.find((m) => m.id === f.recipeId) ?? meals.find((m) => m.id === f.meal?.id || (!!f.meal?.title && m.title === f.meal.title)) ?? null;
// DT188 (0.3.30, board Stories137, Milan 16:26): a coach's suggestion is a card with Accept and Not now. Accept does only what
// the client could have done alone: a planned snack on Plan for this week (the Lifestyle default stays the client's own), or
// an Explorer page opened. Not now carries a reason, cheap to give: one of four chips, or a line; a plain Not now goes too.
function SuggestCard({ p, n, who }: { p: AppApi; n: import("../coachNotes").CoachNote; who: string }) {
  const [later, setLater] = useState(false);
  const [line, setLine] = useState("");
  const s = n.suggest!;
  const slots = slotsOf(lifestyleOf(p.personal));
  const snackSlot = slots.find((x) => /snack/i.test(x.name)) ?? null;
  const accept = () => {
    if (s.kind === "page" && s.page) { p.answerSuggest(n.at, "accept"); p.goExplorer({ part: s.page.part, id: s.page.id, member: s.page.member }); return; }
    if (s.kind === "snack") {
      if (!snackSlot) { p.notify(w("today.addSnackFirst")); p.openMenu("life"); return; }
      const today = ymd(new Date());
      let timesOn = p.personal.timesOn;
      for (let i = 0; i < 7; i++) {
        const d = new Date(`${today}T12:00:00`); d.setDate(d.getDate() + i); const key = ymd(d);
        if (p.planned[key]?.[snackSlot.id] && !p.planned[key][snackSlot.id].skipped) continue;
        const need = needOf(slots, snackSlot, p.numbersFor(d));
        p.fill(key, snackSlot.id, { title: n.text, kcal: need?.kcal ?? 200, protein: need?.protein ?? 15, source: "coach" });
        if (s.time && s.time !== snackSlot.time) timesOn = withTimeOn(timesOn, key, snackSlot.id, s.time, snackSlot.time);
      }
      if (timesOn !== p.personal.timesOn) p.setPersonal({ ...p.personal, timesOn });
      p.answerSuggest(n.at, "accept"); p.notify(s.time ? w("today.onPlanAt", { what: n.text, time: s.time }) : w("today.onPlan", { what: n.text }));
    }
  };
  const notNow = (reason?: string) => { p.answerSuggest(n.at, "later", reason); p.notify(reason ? w("today.toldReason", { who, reason: reason.charAt(0).toLowerCase() + reason.slice(1) }) : w("today.toldNotNow", { who })); };
  return (
    <section className="coach-note coach-week-note suggest-card" aria-label={w("today.suggestionFrom", { who })}>
      <small>{w("today.whoSuggests", { who })}</small>
      <b>{suggestTitle(s, n.text)}</b>
      <span className="coach-note-text">{s.kind === "snack" ? (s.time ? w("today.landsAt", { time: s.time }) : w("today.lands")) : w("today.opensThePageInExplorer")}</span>
      {!later ? (
        <div className="button-row">
          <button className="pill pill-small pill-primary" onClick={accept}>{s.kind === "page" ? w("today.open") : w("today.accept")}</button>
          <button className="pill pill-small" onClick={() => setLater(true)}>{w("today.notNow")}</button>
        </div>
      ) : (
        <div>
          <small>{w("today.whyOneTapIsEnough")}</small>
          <div className="suggest-reasons">{REASONS.map((r) => <button key={r} type="button" className="choice" onClick={() => notNow(r)}>{r}</button>)}</div>
          <div className="button-row" style={{ marginTop: 8 }}>
            <input className="search" aria-label={w("today.aLineForYourCoach")} placeholder={w("today.orALine")} value={line} onChange={(e) => setLine(e.target.value)} />
            <button className="pill pill-small" onClick={() => notNow(line.trim() || undefined)}>{w("today.send")}</button>
          </div>
        </div>
      )}
    </section>
  );
}
