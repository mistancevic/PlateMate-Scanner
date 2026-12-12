import { dec, numLocale, w, wn, wIn, mealV, mealName, dateV, dateText, dateIn, type Val, type WordKey } from "../words";
import { travelOn, placeName as placeNameOf } from "../travel";
import { hasSteps } from "../recipeMark";
import { getLang, locOf } from "../lang";
import { shelfName } from "../reference";
import { atMeal } from "../plateMode";
import { plannedName } from "../recipeDiff";
import { carryReads } from "../carry";
import { tripOn, placeName, type Trip } from "../places";
import { REGIONS } from "../moments";
import { Fragment, useEffect, useRef, useState, type ReactElement } from "react";
import { ChevronRight, ChefHat, Pencil, Circle, CircleCheck, CircleSlash, ShoppingBasket } from "lucide-react";
import { shoppingList, getStore, putStore, openList, nextStart, daysFrom, makeList, tickIn, finishList, notTicked, listText, shopAmount, stateOf, shortMeals, byMeal, replanMeal, followPlan, notCounted, planChanges, updateList, type ShopStore, type SavedList, type ShopLine } from "../shopping";
import type { AppApi, Filling } from "./api";
import { dayFor, getDay, lifestyleOf, isMinor } from "../personal";
import { planLine, isoWeek, ymd, weekdaysOf, workHintOf, minutesWords, type PlanDay } from "../plan";
import { rowsOf, slotsOf, slotsOn, trainingWhen, trainingShown, type Slot, type DayRow, workHoursOf } from "../slots";
import { fmt, pdVal, pdTag, pdText } from "../ui";
import { density, aggregate, uid } from "../pilot";
import { countOf, countLabel } from "../counted";
import { STARTERS, fitOf, fromMeal, leftOf, sumOf, plannedPortion, dayOff, proteinOff, bandOf, fitPortions, usualPortions, amountText, isBatch, isFitted, piecesFor, withPieces, oneWord, withoutDish, type PlannedMeal } from "../planned";
import { PlanRow } from "../components/PlanRow";
import { ShortHelp } from "../components/ShortHelp";
import { Picture, pictureOfRecipe } from "../components/MealPicture";
import { PastMeal, recipeOfEaten } from "../components/PastMeal";
import { eatenIn, withEaten } from "../planEaten";
import { NotCountedRow } from "../components/Served";
import { DayEditor } from "../components/DayEditor";
import { dayLog } from "../today";
import { dayRecord } from "../record";
import { giveEatAnswer } from "../cooking";
import { livedByPlan } from "../metricsCalc";
import { CalendarState, ShopOn, calendarNudge } from "../components/Calendar";
import { useDayBusy, busyBefore, busyAfter, AskCard, SlotNotes } from "../components/BusyAsk";

// Plan decides (0.2, canvas S "Plan purpose one" and H): the calendar of the day, slot by slot. The slots come from Lifestyle
// (meals a day, the eating window, the times), the training row from the Training week. 0.2.1 shows the day with its empty
// slots and its numbers; 0.2.2 fills a slot by hand: tap it, pick from My recipes, Coach's recipes or the starters, each with
// its PD mark, or make a new meal on the Plate. The day as planned adds up what the slots hold.
// 0.2.5+r19 (canvas board TW, TW3 to TW5, Milan 13 October 2026): Plan is the one calendar with dates. The training row opens
// that date's training (this date only; the Training week stays), and the arrows go back a week at a time: a past date
// shows what was eaten, with Cook again, and whether the day was lived by the plan.
// DT243: the English names from the phone's calendar (en-GB), in the English forms Plan keeps; other languages write their own below
const enDate = (o: Intl.DateTimeFormatOptions) => (d: Date) => dateIn("en", d, o);
const MONTH = enDate({ month: "long" }), DAY = enDate({ weekday: "short" }), WEEKDAY_OF = enDate({ weekday: "long" });
const addDays = (d: Date, n: number) => { const x = new Date(d); x.setDate(x.getDate() + n); x.setHours(12, 0, 0, 0); return x; };
const SOURCE: Record<PlannedMeal["source"], string> = { get mine() { return w("today.srcMine"); }, get coach() { return w("today.srcCoach"); }, get starter() { return w("today.srcStarter"); }, get plate() { return w("today.srcPlate"); } };

// the day looked at last, kept while the app is open, so a trip to the Plate comes back to the same day
// DT178 (0.3.21): a link from the Chef Mealan calendar, /plan?day=2026-11-02, opens that day
let remembered: string | null = (() => { try { const d = new URLSearchParams(location.search).get("day"); return location.pathname.replace(/\/$/, "") === "/plan" && d && /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : null; } catch { return null; } })();
// the day Plan shows, for the chef's context (0.2.4)
export const planDateShown = () => remembered ?? ymd(new Date());
// R18 (0.2.46): Today's Check tomorrow and Plan tomorrow open Plan on that day
export const showPlanOn = (d: string, slotId?: string) => { remembered = d; pickOnArrival = slotId ?? null; };
// R19 (0.2.47): Swap on Today opens Plan on that day with Pick a meal open for the slot
let pickOnArrival: string | null = null;

export function PlanScreen(p: AppApi) {
  const today = new Date();
  const [picked, setPickedState] = useState<string>(remembered ?? ymd(today));
  const setPicked = (d: string) => { remembered = d; setPickedState(d); };
  const [open, setOpen] = useState<Slot | null>(null);
  const [editing, setEditing] = useState<PlanDay | null>(null);
  const [shopping, setShopping] = useState(false);
  // SL6: a planned meal with foods but no recipe behind it (changed for this day only) opens to show what it is
  const [viewing, setViewing] = useState<Slot | null>(null);
  // B167: a meal eaten today, opened from Plan
  const [ateId, setAteId] = useState<string | null>(null);
  // SL3: the button names the open list; it is read again when the sheet closes
  const shopOpen = shopping ? null : openList(getStore());
  // DT207b: with earlier lists kept, the button says Shopping lists, so a past list is one tap away
  const shopEarlier = !shopping && getStore().lists.some((l) => l.doneAt);
  const stripRef = useRef<HTMLDivElement>(null);
  // the picked day stays in view
  useEffect(() => { try { stripRef.current?.querySelector<HTMLElement>(".choice.on")?.scrollIntoView({ inline: "center", block: "nearest" }); } catch {} }, [picked]);
  // two weeks, Monday first: this week and the next, or earlier weeks with the arrows
  const thisMonday = isoWeek(today).monday;
  const [offset, setOffsetState] = useState(() => { const m = isoWeek(new Date(`${picked}T12:00:00`)).monday; const n = Math.round((m.getTime() - thisMonday.getTime()) / (7 * 864e5)); return n === 1 ? 0 : n; });
  const monday = addDays(thisMonday, offset * 7);
  const strip = Array.from({ length: 14 }, (_, i) => addDays(monday, i));
  // the arrows go both ways with no limit (canvas board FX, PW1); This week comes back
  const goWeek = (n: number) => { const next = n === 0 ? 0 : offset + n; setOffsetState(next); setPicked(next === 0 ? ymd(today) : ymd(addDays(thisMonday, next * 7))); };
  const date = strip.find((d) => ymd(d) === picked) ?? strip[0];
  const key = ymd(date);
  const lifestyle = lifestyleOf(p.personal);
  const slots = slotsOn(lifestyle, p.personal.timesOn, key);
  const training = dayFor(p.personal, date)?.day ?? getDay(p.personal, date).plan ?? null;
  const rows = rowsOf(slots, training);
  // DT179 (0.3.23, board Stories127): busy times from the calendar, and what Plan asks where they meet the day
  const isPastDay = key < ymd(today);
  const dayBusy = useDayBusy(p, key, slots, training, isPastDay);
  const asksFor = (r: DayRow) => dayBusy.asks.filter((a) => (r.kind === "training" ? a.kind === "training" : a.kind !== "training" && a.slotId === r.slot.id));
  const cookedOf = (slotId: string) => { const m = p.planned[key]?.[slotId]; return Boolean(m?.mealId && p.state.meals.find((x) => x.id === m.mealId)?.steps?.length); };
  // R19: arriving from a Swap on Today, Pick a meal opens for that slot, once
  useEffect(() => { if (pickOnArrival) { const sl = slots.find((x) => x.id === pickOnArrival); pickOnArrival = null; if (sl) setOpen(sl); } // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const numbers = p.numbersFor(date);
  const tWhen = trainingWhen(training);
  const isToday = key === ymd(today);
  const isPast = key < ymd(today);
  const minor = isMinor(p.personal);
  const changed = !!dayFor(p.personal, date)?.changed;
  const wk = isoWeek(monday), sunday = addDays(monday, 6);
  const weekSpan = w("plan.weekSpan", { n: wk.week, span: (l) => l === "en" ? `${monday.getDate()}${monday.getMonth() === sunday.getMonth() ? "" : ` ${MONTH(monday)}`} to ${sunday.getDate()} ${MONTH(sunday)}` : monday.getMonth() === sunday.getMonth() ? `${monday.getDate()}–${sunday.getDate()}. ${sunday.toLocaleDateString(locOf(l), { month: "long" })}` : `${monday.getDate()}. ${monday.toLocaleDateString(locOf(l), { month: "long" })} – ${sunday.getDate()}. ${sunday.toLocaleDateString(locOf(l), { month: "long" })}` });
  // DT203 phase 9: the day in a line's own language: today · danas · Thursday · četvrtak
  const dayV: Val = isToday ? (l) => wIn(l, "plan.todayLow") : dateV(date, { weekday: "long" });
  const dayName = isToday ? "today" : WEEKDAY_OF(date);
  const line = [
    numbers ? w("plan.kcalProtein", { kcal: fmt(numbers.kcal, 0), protein: numbers.protein }) : w("plan.noNumbersYet"),
    tWhen ? trainingShown(training) ?? tWhen.phrase : training ? w("plan.restDay") : null,
  ].filter(Boolean).join(" · ");
  const target = numbers ? density(numbers.protein, numbers.kcal) : null;
  const unit = p.personal.pdUnit === "pct" ? "pct" : "pd";
  const held = p.planned[key] ?? {};
  const ateOpened = ateId ? p.state.feedback.find((f) => f.id === ateId && f.status === "eaten") ?? null : null;
  useEffect(() => { setAteId(null); }, [key]);
  // B167 (0.3.191): today, a meal already eaten counts what was eaten, in place of what was planned
  const sum = sumOf(isPast ? held : withEaten(held, p.state.feedback, key));
  const openCount = slots.filter((s) => !held[s.id]).length;
  // DT74 (board DT74, Anna's first run): every target names its day; a full day well off its kcal says so, and can fit
  const dayPoss = isToday ? "today's" : `${WEEKDAY_OF(date)}'s`;
  const off = dayOff(sum, numbers, openCount);
  // DT75: the day's kcal as a range, a tenth either side; protein in the person's range (g per kg), the target inside it
  const band = numbers ? bandOf(numbers.kcal) : null;
  const pr = p.proteinRange && numbers ? { min: Math.min(p.proteinRange.min, numbers.protein), max: Math.max(p.proteinRange.max, numbers.protein) } : null;
  const pOff = proteinOff(sum, pr, openCount);
  const Day = dayName === "today" ? "Today" : dayName;
  const fitted = isFitted(held);
  const fitDay = () => { if (!numbers) return; const next = fitPortions(held, numbers); for (const [id, m] of Object.entries(next)) p.fill(key, id, m);
    const k = sumOf(next).kcal, b = bandOf(numbers.kcal);
    p.notify(k >= b.lo && k <= b.hi ? w("plan.insideRange", { day: (l) => { const x = (dayV as (y: typeof l) => string | null)(l); return x && x.charAt(0).toUpperCase() + x.slice(1); }, kcal: fmt(k, 0) }) : w("plan.fittedTo", { day: dayV, kcal: fmt(k, 0) })); };
  const usualDay = () => { const next = usualPortions(held); for (const [id, m] of Object.entries(next)) p.fill(key, id, m); p.notify(w("plan.backUsual")); };
  const fillingOf = (s: Slot): Filling => ({ date: key, slotId: s.id, name: s.name, time: s.time, dayName });
  // B177 (0.3.214, board Stories314, B177.6): a dish cooked today with no meal: when I pick that recipe for a meal of today,
  // Plan asks once whether this is that meal. Yes gives the cooked dish the meal and plans nothing; No plans it a second time.
  const ck = p.state.cook && !p.state.cook.inView && p.state.cook.stage === "eat" ? p.state.cook : null;
  const ckPick = (ck?.plate as { pick?: string } | undefined)?.pick;
  const ckFree = isToday && !!ck && !ck.filling && !ckPick?.startsWith("meal:") && !!ck.recipeId && !ck.planAsked;
  const ckTime = ck?.cookedAt ? new Date(ck.cookedAt).toLocaleTimeString(numLocale(), { hour: "2-digit", minute: "2-digit" }) : "";
  const ckSlotId = isToday && ck && ckPick?.startsWith("meal:") ? ckPick.slice(5) : null;
  const useCooked = (s: Slot) => { p.setState((st) => (st.cook ? { ...st, cook: { ...st.cook, plate: { ...st.cook.plate, pick: `meal:${s.id}` }, planAsked: true } } : st)); setOpen(null); };
  const notCooked = (s: Slot, m: PlannedMeal) => { p.setState((st) => (st.cook ? { ...st, cook: { ...st.cook, planAsked: true } } : st)); put(s, m); };
  const put = (s: Slot, m: PlannedMeal) => { p.fill(key, s.id, m); setOpen(null); p.notify(w("plan.isSlot", { title: m.title, meal: mealV(s.name, true), day: dayV })); };
  return (
    <>
      {/* DT178 (0.3.21, board Stories126): said once, at the top, while the plan is also in Google Calendar */}
      <CalendarState p={p} plan />
      <div className="week-arrows">
        <button type="button" className="week-arrow" aria-label={w("plan.weekBefore")} onClick={() => goWeek(-1)}>‹</button>
        <span className="week-arrows-mid">{weekSpan}{offset !== 0 ? <button type="button" className="link week-back" onClick={() => goWeek(0)}>{w("plan.thisWeek")}</button>
          : key !== ymd(today) && <button type="button" className="link week-back" onClick={() => goWeek(0)}>{w("tab.today")}</button>}</span>
        <button type="button" className="week-arrow" aria-label={w("plan.weekAfter")} onClick={() => goWeek(1)}>›</button>
      </div>
      <div className="day-strip" role="tablist" aria-label={w("plan.pickADay")} ref={stripRef}>
        {strip.map((d) => {
          const on = ymd(d) === key;
          const n = Object.keys(p.planned[ymd(d)] ?? {}).length;
          // SL7 (Milan 21:20): today's day is always marked, picked or not
          const isT = ymd(d) === ymd(today);
          return <button key={ymd(d)} type="button" role="tab" className={`choice ${on ? "on" : ""} ${n ? "has" : ""} ${isT ? "is-today" : ""}`} aria-selected={on} onClick={() => setPicked(ymd(d))}>{isT ? w("tab.today") : getLang() !== "en" ? d.toLocaleDateString(locOf(getLang()), { weekday: "short" }) : DAY(d)} {d.getDate()}</button>;
        })}
      </div>
      {/* 0.3.59 (Coach Milan 2 November 19:00): no cook strip on Plan; it stays on Today and the Plate */}
      <TripCard p={p} />
      {isPast ? <PastDay p={p} date={date} dayKey={key} line={line} slots={slots} numbers={numbers} /> : ateOpened ? (
        <PastMeal p={p} f={ateOpened} day={w("plan.todayDate", { date: (l) => (l === "en" ? `${WEEKDAY_OF(date)}, ${date.getDate()} ${MONTH(date)}` : date.toLocaleDateString(locOf(l), { weekday: "long", day: "numeric", month: "long" })) })}
          slot={slots.find((x) => x.id === ateOpened.slot?.slotId)?.name} back={() => setAteId(null)}
          onChange={(ch) => p.changeCard(ateOpened.id, ch)} onDelete={() => { p.deleteCard(ateOpened.id, true); setAteId(null); }} />) : (<>
      {/* SL2 (Milan 16:03): the day's head and the day as planned are one card at the top: the date, the kind of day and the
          open slots, then the plan against the target. The target is said once, in the numbers. */}
      <section className="plan plan-head">
        <div className="plan-day-head">
          <b>{w(isToday ? "plan.todayDate" : "plan.date", { date: (l) => (l === "en" ? `${WEEKDAY_OF(date)}, ${date.getDate()} ${MONTH(date)}` : date.toLocaleDateString(locOf(l), { weekday: "long", day: "numeric", month: "long" })) })}
            {!rows.some((r) => r.kind === "training") && <button type="button" className="icon today-pencil plan-pencil" aria-label={w("plan.changeTheTrainingForThis")} onClick={() => setEditing(training ?? { work: true, kind: "rest" })}><Pencil size={15} /></button>}
          </b>
          <small>{[tWhen ? trainingShown(training) ?? tWhen.phrase : training ? w("plan.restDay") : null, openCount ? wn("plan.slotsOpen", openCount) : w("plan.allSet")].filter(Boolean).join(" · ")}</small>
        </div>
        <div className="plan-row">
          <div><b>{sum.n ? pdVal(sum.pd) : "—"}</b><small>{target !== null ? w("plan.ofTarget", { pd: pdText(target), day: dayV }) : pdTag()}</small></div>
          {/* DT144 (0.3.38, board Stories146): the kcal says its target and its day, as Today does; the range in words under it */}
          <div><b>{fmt(sum.kcal, 0)}</b><small>{numbers ? (isToday ? w("plan.ofKcalToday", { kcal: fmt(numbers.kcal, 0) }) : w("plan.ofKcalOn", { kcal: fmt(numbers.kcal, 0), day: dayV })) : band ? w("plan.ofRange", { lo: fmt(band.lo, 0), hi: fmt(band.hi, 0) }) : "kcal"}</small>{numbers && band && <small className="plan-band">{w("plan.dayFits", { lo: fmt(band.lo, 0), hi: fmt(band.hi, 0) })}</small>}</div>
          <div><b>{fmt(sum.protein, 0)}</b><small>{pr ? w("plan.ofProteinRange", { lo: pr.min, hi: pr.max }) : numbers ? w("plan.ofProtein", { g: numbers.protein }) : w("plan.gProtein")}</small></div>
        </div>
        {off && numbers && (
          <div className="plan-off" role="status">
            <p><b>{off.short ? w("plan.kcalUnder", { kcal: fmt(off.by, 0) }) : w("plan.kcalOver", { kcal: fmt(off.by, 0) })}</b> {w("plan.rangeOf", { day: dayV, lo: fmt(off.lo, 0), hi: fmt(off.hi, 0) })} {off.short ? w("plan.addASnackOrMake") : w("plan.makeThePortionsSmallerOr")}</p>
            <button type="button" className="pill pill-small pill-primary" onClick={fitDay}>{w("plan.fitTo", { day: dayV })}</button>
          </div>
        )}
        {pOff && !pOff.above && <div className="plan-off" role="status"><p><b>{w("plan.gOfProtein", { g: fmt(sum.protein, 0) })}</b>{w("plan.underYourRange", { lo: pr!.min, hi: pr!.max })}</p></div>}
        {pOff && pOff.above && <p className="small plan-protein-note" role="status">{w("plan.aboveYourRange", { g: fmt(sum.protein, 0), lo: pr!.min, hi: pr!.max })}</p>}
        {fitted && <button type="button" className="link plan-usual" onClick={usualDay}>{w("plan.backToTheUsualPortions")}</button>}
      </section>
      <section className="card plan-day">
        {rows.map((r, ri) => <Fragment key={r.kind === "training" ? "training" : r.slot.id}>{busyBefore(rows, dayBusy.blocks, ri)}{((r: DayRow) => {
          if (r.kind === "training") return (
            <button type="button" key="training" className="menu-row plan-training" aria-label={w("plan.trainingAt", { time: r.time, what: planLine(r.day) })} onClick={() => setEditing(r.day)}>
              <span className={`plan-time${r.exact ? "" : " plan-time-word"}`}>{r.exact ? r.label : r.label === "No time set" ? <>{w("plan.noTime")}<br />{w("plan.set")}</> : r.day.when ? w(`plan.whenWord.${r.day.when}` as WordKey) : r.label}</span>
              <div className="menu-row-text"><small>{changed ? w("plan.changedForThisDate") : w("plan.fromMyTrainingWeek")}</small><b>{planLine({ ...r.day, when: undefined })}{r.day.minutes ? `, ${minutesWords(r.day.minutes)}` : ""}</b>{!r.exact && r.label === "No time set" && <span className="link plan-set-time">{w("plan.setATime")}</span>}</div>
              <Pencil size={18} />
            </button>
          );
          // B167 (0.3.191, board Stories292, B167.2a and b): a meal eaten today shows what was eaten, as a past day does; a tap
          // opens the meal, where Change or delete is; no Swap and no Empty
          const ate = eatenIn(p.state.feedback, key, r.slot.id);
          if (ate.length) return (
            <div key={r.slot.id} className="plan-slot-wrap plan-eaten-wrap">
              {ate.map((f) => { const a = aggregate(f.meal.items), rr = recipeOfEaten(f, p.state.meals); return (
                <div className="past-plate past-eaten plan-slot plan-slot-eaten" key={f.id} role="button" tabIndex={0} aria-label={w("plan.openMeal", { title: f.meal.title })}
                  onClick={() => setAteId(f.id)} onKeyDown={(e) => { if (e.key === "Enter" && e.target === e.currentTarget) setAteId(f.id); }}>
                  <Picture src={f.photo ?? pictureOfRecipe(rr)} />
                  <span><small>{mealName(r.slot.name)}, {r.slot.time}</small><b>{f.meal.title}</b>
                    <small className="fit-ok plan-eaten-line">{w("plan.eatenAt", { time: new Date(f.createdAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) })} · {w("plan.kcalProteinG", { kcal: fmt(Math.round(a.calories ?? 0), 0), protein: Math.round(a.protein ?? 0) })}</small></span>
                  <ChevronRight size={18} />
                </div>); })}
            </div>);
          // B177: the cooked dish given this meal (in Plan or on the Plate) stands in its slot, ready to eat
          if (ckSlotId === r.slot.id && ck && !held[r.slot.id]) return (
            <div key={r.slot.id} className="plan-slot-wrap">
              <div className="menu-row plan-slot plan-slot-cooked">
                <div className="menu-row-text"><small>{mealName(r.slot.name)}, {r.slot.time}</small><b>{ck.title}</b><small className="plan-slot-sub">{w("today.cookedReady")}</small></div>
                <button type="button" className="pill pill-small pill-primary" onClick={() => { giveEatAnswer("ate"); p.goOnCook(); }}>{w("strip.iAteIt")}</button>
              </div>
            </div>);
          const m = held[r.slot.id];
          // a planned meal's mark is its protein; the size of the whole day is the head card's to say (plan-off)
          const fit = m ? fitOf(m, target, unit) : null;
          return (
            <div key={r.slot.id} className={`plan-slot-wrap ${fit?.state === "under" ? "plan-slot-under" : ""}`}>
              {/* R19 (0.2.47, board RS18): a planned meal is a row you tap to see it, swipe to Swap or Empty; the time is in its line */}
              {/* DT308.11 (0.3.157, board Stories242, frame g): a meal that holds more than one dish shows each as its own row.
                  A tap opens the dish; swipe to Empty takes that dish out and the meal keeps the rest; Swap is for the meal */}
              {m && !m.skipped && (m.dishes?.length ?? 0) >= 2
                ? m.dishes!.map((d, k) => { const share = m.kcal / Math.max(1, m.dishes!.reduce((n, x) => n + x.kcal, 0)), dk = { kcal: Math.round(d.kcal * share), protein: Math.round(d.protein * share) }, df = fitOf(dk, target, unit);
                    return <PlanRow key={`${d.title}-${k}`} className="plan-slot plan-slot-set plan-dish-row" label={`${mealName(r.slot.name)}, ${r.slot.time}`} title={d.title} photo={pictureOfRecipe(d.mealId ? p.state.meals.find((x) => x.id === d.mealId) : null)}
                      ariaLabel={w("plan.slotAt", { meal: mealV(r.slot.name), time: r.slot.time, title: d.title })}
                      sub={<>{SOURCE[d.source]} · {w("plan.kcalG", { kcal: fmt(dk.kcal, 0), protein: fmt(dk.protein, 0) })} · {pdText(df.pd)}{df.state === "fits" ? <span className="fit-ok"> · {w("plan.fits")}</span> : df.state === "close" ? <span className="fit-close"> · {df.text}</span> : df.state === "under" ? <span className="fit-under"> · {df.text}</span> : null}</>}
                      onOpen={() => { const rec = d.mealId ? p.state.meals.find((x) => x.id === d.mealId) : null; if (rec) p.openMeal(rec.id, { tab: "plan", slot: { date: key, slotId: r.slot.id, name: r.slot.name, time: r.slot.time } }); else setViewing(r.slot); }}
                      onSwap={() => setOpen(r.slot)} onRight={() => p.fill(key, r.slot.id, withoutDish(m, k))} rightLabel={w("plan.empty")} swapName={w("plan.swapMeal", { meal: mealV(r.slot.name, true) })} rightName={`${w("plan.emptyMeal", { meal: mealV(r.slot.name, true) })}: ${d.title}`} />; })
                : m && !m.skipped
                ? <PlanRow className="plan-slot plan-slot-set" label={`${mealName(r.slot.name)}, ${r.slot.time}`} title={plannedName(m, p.state.meals)} photo={pictureOfRecipe(m.mealId ? p.state.meals.find((x) => x.id === m.mealId) : null)}
                    ariaLabel={w("plan.slotAt", { meal: mealV(r.slot.name), time: r.slot.time, title: m.title })}
                    sub={fit ? <>{SOURCE[m.source]}{amountText(m) ? ` · ${amountText(m)}` : ""} · {w("plan.kcalG", { kcal: fmt(m.kcal, 0), protein: fmt(m.protein, 0) })} · {pdText(fit.pd)}{fit.state === "fits" ? <span className="fit-ok"> · {w("plan.fits")}</span> : fit.state === "close" ? <span className="fit-close"> · {fit.text}</span> : fit.state === "under" ? <span className="fit-under"> · {fit.text}</span> : null}</> : null}
                    onOpen={() => { const rec = m.mealId ? p.state.meals.find((x) => x.id === m.mealId) : null; if (rec) p.openMeal(rec.id, { tab: "plan", slot: { date: key, slotId: r.slot.id, name: r.slot.name, time: r.slot.time } }); else if (m.items?.length) setViewing(r.slot); else setOpen(r.slot); }}
                    onSwap={() => setOpen(r.slot)} onRight={() => p.fill(key, r.slot.id, null)} rightLabel={w("plan.empty")} swapName={w("plan.swapMeal", { meal: mealV(r.slot.name, true) })} rightName={w("plan.emptyMeal", { meal: mealV(r.slot.name, true) })} />
                : <button type="button" className={`menu-row plan-slot ${m ? "plan-slot-set" : ""}`} aria-label={w("plan.slotAt", { meal: mealV(r.slot.name), time: r.slot.time, title: m ? m.title : w("plan.pickAMealLow") })} onClick={() => setOpen(r.slot)}>
                    <div className="menu-row-text">
                      <small>{mealName(r.slot.name)}, {r.slot.time}</small>
                      {m ? <b>{plannedName(m, p.state.meals)}</b> : <b className="plan-pick">{w("plan.pickAMeal")}</b>}
                      {m?.skipped && <small className="plan-slot-sub skipped-mark">{w("plan.skippedOnPurpose")}</small>}
                    </div>
                    <ChevronRight size={18} />
                  </button>}
              {/* DT79: a batch recipe in whole pieces; − and + by one, and that count is the usual one */}
              {m && !m.skipped && isBatch(m) && (
                <div className="plan-pieces" role="group" aria-label={w("plan.howMany", { title: m.title })}>
                  <button type="button" className="icon" aria-label={w("plan.oneLess", { unit: (l) => (l === "en" ? oneWord(m.unit ?? "portions") : wIn(l, "plan.unitPortion")) })} disabled={(m.amount ?? 1) <= 1} onClick={() => p.fill(key, r.slot.id, withPieces(m, (m.amount ?? 1) - 1))}>−</button>
                  <b>{amountText(m)}</b>
                  <button type="button" className="icon" aria-label={w("plan.oneMore", { unit: (l) => (l === "en" ? oneWord(m.unit ?? "portions") : wIn(l, "plan.unitPortion")) })} disabled={(m.amount ?? 1) >= (m.servings ?? 1)} onClick={() => p.fill(key, r.slot.id, withPieces(m, (m.amount ?? 1) + 1))}>+</button>
                  <small>{w("plan.ofMakes", { n: m.servings ?? 1 })}</small>
                </div>
              )}
              {m && fit?.state === "under" && (
                <div className="button-row plan-slot-fix">
                  <button type="button" className="pill pill-small pill-primary" onClick={() => p.fillOnPlate({ ...fillingOf(r.slot), mealId: m.mealId }, m.items ? { id: m.mealId ?? "", title: m.title, items: m.items, portion: (m.portion ?? 0) * (m.amount ?? 1), savedAt: "" } : null, m.title)}>{w("plan.fitItOnThePlate")}</button>
                  <button type="button" className="pill pill-small" onClick={() => p.openOut()}>{w("plan.askChef")}</button>
                </div>
              )}
              {/* DT179: a time of its own for this date, moved in Google, or cooked ahead */}
              <SlotNotes p={p} date={key} slot={r.slot} />
            </div>
          );
        })(r)}{asksFor(r).map((a) => <AskCard key={a.kind} p={p} date={key} a={a} training={training} cooked={a.kind !== "training" && cookedOf(a.slotId)} title={a.kind !== "training" ? p.planned[key]?.[a.slotId]?.title : undefined} />)}</Fragment>)}
        {busyAfter(rows, dayBusy.blocks)}
        {/* SL2: the day's settings sit with the day, as links, one per line */}
        <div className="plan-card-links">
          <button type="button" className="link" onClick={() => { try { sessionStorage.setItem("cm-jump", "meals"); } catch {} p.openMenu("life"); }}>{w("plan.slotsAndTimes")}</button>
          <button type="button" className="link" onClick={() => p.openMenu("week")}>{w("plan.trainingWeek")}</button>
        </div>
      </section>
      {openCount > 0 && <button type="button" className="pill pill-tall pill-primary plan-fill" onClick={() => p.openOut("fill")}><ChefHat size={18} /> {w("plan.fillOpen")}</button>}
      </>)}
      <button type="button" className="pill pill-wide plan-shop" onClick={() => setShopping(true)}><ShoppingBasket size={18} /> {shopOpen ? w("plan.shopOpen", { n: shopOpen.n }) : shopEarlier ? w("plan.shoppingLists") : w("plan.makeAShoppingList")}</button>
      {shopping && <ShopSheet p={p} close={() => setShopping(false)} showDay={(d) => { setShopping(false); const n = Math.floor((isoWeek(new Date(`${d}T12:00:00`)).monday.getTime() - thisMonday.getTime()) / (7 * 864e5)); setOffsetState(n === 1 ? 0 : n); setPicked(d); }} />}
      {viewing && held[viewing.id]?.items?.length ? <MealSheet p={p} slot={viewing} m={held[viewing.id]} day={dayV} target={target} unit={unit}
        close={() => setViewing(null)} swap={() => { setOpen(viewing); setViewing(null); }}
        onPlate={() => { const m = held[viewing.id]; setViewing(null); p.fillOnPlate(fillingOf(viewing), { id: "", title: m.title, items: m.items!, portion: (m.portion ?? 0) * (m.amount ?? 1), savedAt: "" }, m.title); }}
        keep={() => { const m = held[viewing.id]; const meal = { id: uid(), title: m.title, items: m.items!, portion: m.portion ?? m.items!.reduce((n, i) => n + i.grams, 0), savedAt: new Date().toISOString() };
          p.setState((st) => ({ ...st, meals: [...st.meals, meal] })); p.fill(key, viewing.id, { ...m, mealId: meal.id, source: "mine", note: undefined }); setViewing(null); p.notify(w("plan.inMyRecipes", { title: m.title })); }} /> : null}
      {editing && (
        <div className="sheet-backdrop" onClick={() => setEditing(null)}>
          <div className="sheet date-sheet" role="dialog" aria-label={w("plan.dateTraining", { date: (l) => (l === "en" ? `${WEEKDAY_OF(date)}, ${date.getDate()} ${MONTH(date)}` : dateText(date, { weekday: "long", day: "numeric", month: "long" })) })} onClick={(e) => e.stopPropagation()}>
            <div className="card-top"><span>{w("plan.dateTraining", { date: (l) => (l === "en" ? `${WEEKDAY_OF(date)}, ${date.getDate()} ${MONTH(date)}` : date.toLocaleDateString(locOf(l), { weekday: "long", day: "numeric", month: "long" })) })}</span><button type="button" className="link" onClick={() => setEditing(null)}>{w("plan.close")}</button></div>
            <p className="small date-sheet-why">{w("plan.thisDateOnlyYourTraining")}</p>
            <section className="card seg">
              <DayEditor minor={minor} weekdays={weekdaysOf(lifestyle)} peOn={!!lifestyle.peWeek && lifestyle.peWeek !== "none"} value={editing} onChange={setEditing} workHint={workHintOf(lifestyle, minor)} work={workHoursOf(lifestyle)} />
            </section>
            <div className="actions date-sheet-actions">
              <button type="button" className="pill pill-primary action-main" onClick={() => { p.setDated(date, editing); setEditing(null); p.notify(isToday ? w("plan.changedToday") : w("plan.changedFor", { date: (l) => (l === "en" ? `${dayName}, ${date.getDate()} ${MONTH(date)}` : dateText(date, { weekday: "long", day: "numeric", month: "long" })) })); }}>{w("plan.saveForThisDate")}</button>
              {changed && <button type="button" className="link action-cancel" onClick={() => { p.setDated(date, null); setEditing(null); }}>{w("plan.backUsualDay", { day: dateV(date, { weekday: "long" }) })}</button>}
            </div>
          </div>
        </div>
      )}
      {open && <PickSheet p={p} slot={open} slots={slots} day={numbers} planned={held} target={target} unit={unit} held={held[open.id]} close={() => setOpen(null)} put={(m) => put(open, m)}
        cooked={ckFree && ck ? { recipeId: ck.recipeId!, title: ck.title, time: ckTime } : null} useCooked={() => useCooked(open)} notCooked={(m) => notCooked(open, m)} onPlate={(meal) => { setOpen(null); p.fillOnPlate(fillingOf(open), meal); }} clear={() => { p.fill(key, open.id, null); setOpen(null); }} />}
    </>
  );
}

// A past date (canvas board TW, TW5): the day's numbers against its target, what was eaten with Cook again, and whether the
// day was lived by the plan (every planned meal closed, protein at least 90 %, energy within 10 %).
function PastDay({ p, date, dayKey, line, slots, numbers }: { p: AppApi; date: Date; dayKey: string; line: string; slots: Slot[]; numbers: { kcal: number; protein: number } | null }) {
  const log = dayLog(p.state.feedback, date);
  const rec = dayRecord(slots, p.planned[dayKey], log.logged, dayKey);
  const lived = livedByPlan({ planned: rec.planned, open: rec.open.length, kcal: rec.kcal, protein: rec.protein }, numbers).lived;
  const slotName = (id?: string) => slots.find((s) => s.id === id)?.name;
  const toAdd = slots.filter((sl) => rec.open.includes(sl) || rec.empty.includes(sl) || rec.skipped.includes(sl));
  const [openId, setOpenId] = useState<string | null>(null);
  const opened = openId ? log.logged.find((f) => f.id === openId) ?? null : null;
  useEffect(() => { setOpenId(null); }, [dayKey]);
  if (opened) return <PastMeal p={p} f={opened} day={w("plan.date", { date: (l) => (l === "en" ? `${WEEKDAY_OF(date)}, ${date.getDate()} ${MONTH(date)}` : date.toLocaleDateString(locOf(l), { weekday: "long", day: "numeric", month: "long" })) })} slot={slotName(opened.slot?.slotId)} back={() => setOpenId(null)}
    onChange={(ch) => p.changeCard(opened.id, ch)} onDelete={() => { p.deleteCard(opened.id, true); setOpenId(null); }} />;
  return (
    <section className="card plan-day plan-past">
      <div className="plan-day-head">
        <b>{w("plan.date", { date: (l) => (l === "en" ? `${WEEKDAY_OF(date)}, ${date.getDate()} ${MONTH(date)}` : date.toLocaleDateString(locOf(l), { weekday: "long", day: "numeric", month: "long" })) })}</b>
        <small>{line}</small>
        {/* DT176 (0.3.19), moved by DT373 (0.4.7): Earlier left Today for the Plan, and a day spent travelling still says so */}
        {(() => { const tr = travelOn(dayKey, p.personal.trips, p.travel); return tr ? <small className="travel-day">🧳 {w("today.travelling", { place: placeNameOf(tr.place) })}</small> : null; })()}
      </div>
      <NotCountedRow p={p} day={date} />
      {log.logged.length ? (
        <>
          <div className="past-nums">
            <span><b>{Math.round(log.kcal).toLocaleString(numLocale())}</b><small>{numbers ? w("plan.ofKcal", { kcal: numbers.kcal.toLocaleString(numLocale()) }) : "kcal"}</small></span>
            <span><b>{Math.round(log.protein)}</b><small>{numbers ? w("plan.ofProtein", { g: numbers.protein }) : w("plan.gProtein")}</small></span>
            <span><b>{log.kcal ? dec(Math.round((log.protein / log.kcal) * 1000) / 10, 1) : "–"}</b><small>{w("plan.pdThatDay")}</small></span>
          </div>
          <small className="setting-name past-label">{w("plan.whatYouAte")}</small>
          {log.logged.map((f) => {
            const a = aggregate(f.meal.items);
            const name = slotName(f.slot?.slotId);
            // DT267 (0.3.117, board Stories200): the meal's picture as on Today; the whole row opens the meal; Cook again
            // only for a meal that came from a recipe
            const r = recipeOfEaten(f, p.state.meals);
            const again = () => { p.setState((s) => ({ ...s, items: f.meal.items.map((it) => ({ ...it, id: uid() })) })); p.setTab("journey"); };
            return (
              <div className="past-plate past-eaten" key={f.id} role="button" tabIndex={0} aria-label={w("plan.openMeal", { title: f.meal.title })}
                onClick={(e) => { if ((e.target as HTMLElement).closest("button")) return; setOpenId(f.id); }} onKeyDown={(e) => { if (e.key === "Enter" && e.target === e.currentTarget) setOpenId(f.id); }}>
                <Picture src={f.photo ?? pictureOfRecipe(r)} />
                <span><b>{f.meal.title}</b><small>{name ? `${mealName(name)}, ` : ""}{new Date(f.createdAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })} · {w("plan.kcalProteinG", { kcal: Math.round(a.calories ?? 0), protein: Math.round(a.protein ?? 0) })}</small></span>
                {r ? <button type="button" className="pill pill-small" onClick={again}>{hasSteps(r) ? w("plan.cookAgain") : w("plan.onThePlateAgain")}</button>
                  : <button type="button" className="pill pill-small past-open" onClick={() => setOpenId(f.id)}>{w("plan.openIt")}</button>}
              </div>
            );
          })}
          {lived && <small className="past-lived">{w("plan.aDayLivedByThePlan")}</small>}
        </>
      ) : !toAdd.length && <small className="setting-hint past-none">{w("plan.nothingWasLoggedOnThis")}</small>}
      {/* DT149 (0.2.130, board Stories101 version 2; Coach Milan 00:14 "the past is recording what I ate"): each meal of a day gone
          by can be added. A planned one is one tap, I ate it, at its time; I ate something else and Add what you ate open the
          Plate for that meal, adding what you ate: no Fit, no steps, no rating */}
      {toAdd.length > 0 && (
        <div className="past-add" aria-label={w("plan.whatYouAte")}>
          <small className="setting-name past-label">{log.logged.length ? w("plan.notAddedYet") : w("plan.whatYouAte")}</small>
          {toAdd.map((sl) => {
            const m = p.planned[dayKey]?.[sl.id], f = { date: dayKey, slotId: sl.id, name: sl.name, time: sl.time, dayName: WEEKDAY_OF(date) };
            const slot = { date: dayKey, slotId: sl.id, name: sl.name, time: sl.time };
            // DT340 (0.3.182, AC5): a meal skipped with nothing planned is kept as a skip with no title; Undo removes it
            if (m?.skipped) return <div className="past-plate" key={sl.id}><span><small>{mealName(sl.name)}, {sl.time}</small><b>{w("plan.skipped")}</b></span><button type="button" className="pill pill-small pill-action" onClick={() => p.fill(dayKey, sl.id, m.title ? { ...m, skipped: false } : null)}>{w("plan.undo")}</button></div>;
            if (m) return (
              <div className="past-plate past-planned" key={sl.id}>
                <span><small>{w("plan.slotPlanned", { meal: mealV(sl.name), time: sl.time })}</small><b>{m.title}</b></span>
                <div className="button-row">
                  <button type="button" className="pill pill-small pill-primary" onClick={() => { p.logPlanned(m, slot, atMeal(dayKey, sl.time)); }}>{w("plan.iAteIt")}</button>
                  <button type="button" className="pill pill-small" onClick={() => p.fillOnPlate(f, null, "")}>{w("plan.iAteSomethingElse")}</button>
                  <button type="button" className="pill pill-small" onClick={() => p.fill(dayKey, sl.id, { ...m, skipped: true })}>{w("plan.iSkippedIt")}</button>
                </div>
              </div>
            );
            // DT340 (0.3.182, board Stories282, AC5): a meal with nothing planned can be skipped on purpose too, so the day can be full
            return <div className="past-plate past-planned" key={sl.id}><span><small>{mealName(sl.name)}, {sl.time}</small><b>{w("plan.nothingAdded")}</b></span><div className="button-row"><button type="button" className="pill pill-small" onClick={() => p.fillOnPlate(f, null, "")}>{w("plan.addWhatYouAte")}</button><button type="button" className="pill pill-small skip-unplanned" onClick={() => p.fill(dayKey, sl.id, { title: "", kcal: 0, protein: 0, source: "mine", skipped: true })}>{w("plan.iSkippedIt")}</button></div></div>;
          })}
          <small className="muted">{w("plan.aDayBeforeTodayIs")}</small>
        </div>
      )}
    </section>
  );
}

// The shopping lists (0.2.60 board SL1; 0.2.61 board SL3): a list is saved, named and dated, for the days you pick. One is open
// at a time; tap a food when it is in the basket; Finish the list asks about the foods not ticked. Earlier lists stay readable.
const DAY_CHOICES = [1, 3, 7];
function ShopSheet({ p, close, showDay }: { p: AppApi; close: () => void; showDay: (date: string) => void }) {
  // the list follows the plan when it opens: a short meal the plan has already changed is not short (0.2.65)
  const [store, setStore] = useState<ShopStore>(() => { const s0 = getStore(), s1 = followPlan(s0, p.planned); if (s1 !== s0) putStore(s1); return s1; });
  const save = (s: ShopStore) => { putStore(s); setStore(s); };
  const [reading, setReading] = useState<number | null>(null);
  const [asking, setAsking] = useState(false);
  const [span, setSpan] = useState(7);
  const today = ymd(new Date());
  const open = openList(store);
  const dt = (d: string) => new Date(`${d}T12:00:00`);
  // DT203 phase 9: the shopping list's days in the language chosen (the phone's calendar writes the Serbian names)
  const sr = getLang() !== "en", srD = (d: Date, o: Intl.DateTimeFormatOptions) => d.toLocaleDateString(locOf(getLang()), o);
  const WD = (d: Date) => (sr ? srD(d, { weekday: "long" }) : WEEKDAY_OF(d)), MO = (d: Date) => (sr ? srD(d, { month: "long" }) : MONTH(d));
  const dayWord = (d: string) => (sr ? `${WD(dt(d))} ${dt(d).getDate()}.` : `${WD(dt(d))} ${dt(d).getDate()}`);
  const spanOf = (from: string, to: string) => sr ? (from === to ? srD(dt(from), { weekday: "long", day: "numeric", month: "long" }) : `${dayWord(from)}${dt(from).getMonth() === dt(to).getMonth() ? "" : ` ${MO(dt(from))}`} – ${dayWord(to)} ${MO(dt(to))}`)
    : from === to ? `${dayWord(from)} ${MONTH(dt(from))}` : `${dayWord(from)}${dt(from).getMonth() === dt(to).getMonth() ? "" : ` ${MONTH(dt(from))}`} to ${dayWord(to)} ${MONTH(dt(to))}`;
  const madeOn = (iso: string) => { const d = new Date(iso); return sr ? srD(d, { weekday: "long", day: "numeric", month: "long" }) : `${WEEKDAY_OF(d)} ${d.getDate()} ${MONTH(d)}`; };
  const start = nextStart(store, today, p.planned);
  const days = daysFrom(start, span);
  const cookOf = (id: string) => p.state.meals.find((x) => x.id === id)?.cook?.n;
  const preview = shoppingList(notCounted(store, p.planned, days), days, cookOf);
  const nextN = store.lists.reduce((m, x) => Math.max(m, x.n), 0) + 1;
  const shown = reading !== null ? store.lists.find((l) => l.n === reading) ?? null : open;
  const [making, setMaking] = useState(false);
  // SL4: what each food is for, and the list meal by meal; a tap goes to buy, in the basket, not this time
  const [by, setBy] = useState<"food" | "meal">("food");
  const slotName = (date: string, slot: string) => mealName(slotsOn(lifestyleOf(p.personal), p.personal.timesOn, date).find((x) => x.id === slot)?.name ?? slot.charAt(0).toUpperCase() + slot.slice(1));
  const short = (d: string) => (sr ? srD(dt(d), { weekday: "short" }) : DAY(dt(d)));
  const forWhat = (x: ShopLine) => {
    if (!x.uses?.length) return wn("shop.nMeals", x.meals);
    // one part per meal and slot: Sarma: Wed, Fri lunch
    const parts = [...new Set(x.uses.map((u) => `${u.title}\u0000${slotName(u.date, u.slot).toLowerCase()}`))];
    return parts.map((k) => { const [t, sl] = k.split("\u0000"); return `${t}: ${x.uses!.filter((u) => u.title === t && slotName(u.date, u.slot).toLowerCase() === sl).map((u) => short(u.date)).join(", ")} ${sl}`; }).join(" · ");
  };
  const row = (l: SavedList, x: ShopLine, live: boolean, grams = x.grams, note = true) => {
    const st = stateOf(l, x.key);
    return (
      <button key={x.key} type="button" className={`menu-row shop-row ${st === "got" ? "got" : st === "missing" ? "missing" : ""}`} aria-label={`${x.name}, ${shopAmount(x.name, grams)}${st === "got" ? w("shop.inBasket") : st === "missing" ? w("shop.notThisTimeLow") : ""}`} disabled={!live} onClick={() => save(tickIn(store, l.n, x.key))}>
        {st === "got" ? <CircleCheck size={20} /> : st === "missing" ? <CircleSlash size={20} /> : <Circle size={20} />}
        <div className="menu-row-text"><b>{x.name}</b>{(() => { const sh = shelfName({ name: x.name }, p.region, true); return sh ? <small className="shelf-name">{sh.name}</small> : null; })()}{note && <small>{x.added ? w("plan.added") : ""}{x.cooked ? w("shop.gCooked", { g: x.cooked.toLocaleString(numLocale()) }) : ""}{x.brand && !/typical values|generic|check your|estimate/i.test(x.brand) ? `${x.brand} · ` : ""}{forWhat(x)}</small>}{st === "missing" && <small className="shop-missing-note">{w("plan.notThisTime")}</small>}</div>
        <b className="shop-grams">{shopAmount(x.name, grams)}</b>
      </button>
    );
  };
  const copy = async (l: SavedList) => { try { await navigator.clipboard.writeText(listText(l, spanOf(l.from, l.to))); p.notify(w("shop.copied")); } catch { p.notify(w("shop.copyFailed")); } };
  const finish = (l: SavedList, carry: boolean) => { save(finishList(store, l.n, carry, new Date().toISOString())); setAsking(false); setMaking(carry); p.notify(w(carry ? "shop.finishedCarry" : "shop.finished", { n: l.n })); };
  return (
    <div className="sheet-backdrop" onClick={close}>
      <div className="sheet date-sheet shop-sheet" role="dialog" aria-label={w("plan.shoppingLists")} onClick={(e) => e.stopPropagation()}>
        <div className="card-top"><span>{reading !== null ? <button type="button" className="link" onClick={() => setReading(null)}>‹ {w("plan.shoppingLists")}</button> : w("plan.shoppingLists")}</span><button type="button" className="link" onClick={close}>{w("plan.close")}</button></div>
        {shown ? (<>
          <b className="shop-title">{w("shop.listN", { n: shown.n })}</b>
          <p className="small shop-why">{wn("shop.made", shown.meals, { on: madeOn(shown.madeAt), span: spanOf(shown.from, shown.to) })}{shown.doneAt ? w("shop.finishedOn", { on: madeOn(shown.doneAt) }) : ""}</p>
          {/* DT178 (0.3.21, board Stories126): Shop on puts the list in the Chef Mealan calendar */}
          {!shown.doneAt && <ShopOn p={p} n={shown.n} value={shown.shopOn} onChange={(v) => { save({ ...store, lists: store.lists.map((l) => (l.n === shown.n ? { ...l, shopOn: v } : l)) }); calendarNudge(); }} />}
          {shown.without.length > 0 && <p className="small shop-without">{w("shop.notOnList", { what: shown.without.map((x) => `${x.title} (${WD(dt(x.date))})`).join(", ") })}</p>}
          {!shown.doneAt && <p className="small shop-why">{w("plan.tapAFoodOnceWhen")}</p>}
          {/* SL7: the plan changed for this list's days since it was made: a new meal needs new shopping, whatever the reason */}
          {!shown.doneAt && planChanges(shown, p.planned).length > 0 && (
            <section className="shop-plan-changed">
              <b>{w("plan.thePlanChangedSinceThis")}</b>
              {planChanges(shown, p.planned).map((c) => <small key={`${c.date}${c.slot}${c.kind}`}>{WD(dt(c.date))} {slotName(c.date, c.slot).toLowerCase()}: {c.kind === "new" ? w("shop.new", { title: c.title }) : c.kind === "changed" ? w("shop.inPlaceOf", { title: c.title, was: c.was ?? "" }) : w("shop.noLonger", { title: c.title })}</small>)}
              <div className="button-row"><button type="button" className="pill pill-small" onClick={() => { const n = planChanges(shown, p.planned); save(updateList(getStore(), shown.n, p.planned, new Date().toISOString()));
                p.notify(wn("shop.updated", n.length, { list: shown.n })); }}>{w("plan.updateTheList")}</button></div>
            </section>
          )}
          {shown.updatedAt && !shown.doneAt && planChanges(shown, p.planned).length === 0 && <p className="small shop-why">{w("shop.updatedOn", { on: madeOn(shown.updatedAt) })}</p>}
          {/* SL6: what was changed from this list stays said here (the person picked it from Chef Mealan's ideas), with the way to the day */}
          {(shown.changes ?? []).length > 0 && (
            <section className="shop-changed">
              <b>{w("plan.changedFromThisList")}</b>
              {(shown.changes ?? []).map((c) => (
                <div key={`${c.date}${c.slot}`} className="shop-changed-row">
                  <small>{w("shop.nowIs", { day: WD(dt(c.date)), meal: slotName(c.date, c.slot).toLowerCase(), to: c.to })}{c.from ? w("shop.inPlace", { from: c.from }) : ""}{c.because?.length ? w("shop.because", { what: c.because.join(", ").toLowerCase() }) : ""}{w("shop.pickedIdeas")}</small>
                  <button type="button" className="link" onClick={() => showDay(c.date)}>{w("plan.seeItInPlan")}</button>
                </div>
              ))}
            </section>
          )}
          {shortMeals(shown).length > 0 && (
            <section className="shop-short-box">
              <p className="small shop-short">{w("shop.shortNow", { foods: [...new Set(shortMeals(shown).flatMap((m) => m.foods))].join(", "), meals: shortMeals(shown).map((m) => `${WD(dt(m.date))} ${slotName(m.date, m.slot).toLowerCase()}, ${m.title}`).join("; ") })}</p>
              {/* SL5: Chef Mealan helps each short meal, from here */}
              {!shown.doneAt && shortMeals(shown).map((m) => {
                const label = `${WD(dt(m.date))} ${slotName(m.date, m.slot).toLowerCase()}`;
                return <ShortHelp key={`${m.date}${m.slot}`} p={p} list={shown.n} date={m.date} slot={m.slot} label={label} title={m.title} missing={m.foods}
                  onUsed={(title, foods) => { const before = new Set(shown.lines.map((x) => x.key)); const next = replanMeal(getStore(), shown.n, m.date, m.slot, title, foods, m.title, m.foods); save(next);
                    const added = (openList(next)?.lines ?? []).filter((x) => x.added && !before.has(x.key)).map((x) => x.name);
                    p.notify(w("shop.labelNow", { label, title }) + (added.length ? w(added.length === 1 ? "shop.addedOne" : "shop.addedMany", { what: added.join(", ") }) : "")); }} />;
              })}
            </section>
          )}
          {shown.lines.some((x) => x.uses?.length) && (
            <div className="segments shop-by" role="tablist" aria-label={w("plan.showTheList")}>
              <button type="button" role="tab" aria-selected={by === "food"} className={`seg ${by === "food" ? "on" : ""}`} onClick={() => setBy("food")}>{w("plan.byFood")}</button>
              <button type="button" role="tab" aria-selected={by === "meal"} className={`seg ${by === "meal" ? "on" : ""}`} onClick={() => setBy("meal")}>{w("plan.byMeal")}</button>
            </div>
          )}
          {shown.carried.length > 0 && (<><small className="pick-group">{w("shop.fromList", { n: shown.carriedFrom ?? 0 })}</small><div className="menu-list shop-list">{shown.carried.map((x) => row(shown, x, !shown.doneAt))}</div></>)}
          {by === "food" ? (<>
            {shown.carried.length > 0 && shown.lines.length > 0 && <small className="pick-group">{w("plan.forTheseDays")}</small>}
            {shown.lines.length > 0 && <div className="menu-list shop-list">{shown.lines.map((x) => row(shown, x, !shown.doneAt))}</div>}
          </>) : daysFrom(shown.from, Math.round((dt(shown.to).getTime() - dt(shown.from).getTime()) / 864e5) + 1).map((d) => {
            const order = slotsOn(lifestyleOf(p.personal), p.personal.timesOn, d).map((x) => x.id), at = (id: string) => { const i = order.indexOf(id); return i < 0 ? 99 : i; };
            const meals = byMeal(shown).filter((m) => m.date === d).sort((a, b) => at(a.slot) - at(b.slot)), none = shown.without.filter((w) => w.date === d);
            if (!meals.length && !none.length) return null;
            return (
              <div key={d} className="shop-day">
                <small className="pick-group">{madeOn(`${d}T12:00:00`)}</small>
                {meals.map((m) => {
                  const miss = m.foods.filter((f) => stateOf(shown, f.line.key) === "missing").map((f) => f.line.name);
                  return (
                    <div key={m.slot} className="menu-list shop-list shop-meal">
                      <div className="shop-meal-head"><b>{slotName(d, m.slot)} · {m.title}</b>{miss.length > 0 && <small className="shop-missing-note">{w("shop.short", { what: miss.join(", ") })}</small>}</div>
                      {m.foods.map((f) => row(shown, f.line, !shown.doneAt, f.grams, false))}
                    </div>
                  );
                })}
                {none.map((x) => <p key={x.title} className="small shop-without">{w("shop.noFoods", { title: x.title })}</p>)}
              </div>
            );
          })}
          {!shown.doneAt && (asking ? (
            <section className="card shop-ask">
              <b>{wn("shop.notTicked", notTicked(shown).length)}</b>
              <div className="moments"><button type="button" className="choice" onClick={() => finish(shown, true)}>{notTicked(shown).length === 1 ? w("shop.carryIt") : w("shop.carryThem")}</button><button type="button" className="choice" onClick={() => finish(shown, false)}>{notTicked(shown).length === 1 ? w("shop.leaveIt") : w("shop.leaveThem")}</button></div>
            </section>
          ) : (<>
            <div className="button-row"><button type="button" className="pill pill-small" onClick={() => copy(shown)}>{w("plan.copyTheList")}</button></div>
            <button type="button" className="pill pill-wide pill-primary shop-finish" onClick={() => (notTicked(shown).length ? setAsking(true) : finish(shown, false))}>{w("plan.finishTheList")}</button>
          </>))}
        </>) : !making && store.lists.some((l) => l.doneAt) ? (<>
          {/* DT207b (0.3.48; Coach Milan 1 November 19:42 "how do I review a shopping list from the past if I don't create a new
              one?"): with no list open, the earlier lists come first and a new list is its own button */}
        </>) : (<>
          <b className="shop-title">{w("shop.listN", { n: nextN })}</b>
          <p className="small shop-why">{w("shop.whichDays", { start: start === today ? w("plan.todayLow") : madeOn(`${start}T12:00:00`) })}{store.lists.some((l) => l.to >= start) ? w("shop.notCounted") : start === today ? "" : store.lists.length ? w("shop.dayAfter") : w("shop.firstDay")}.</p>
          <div className="moments" role="group" aria-label={w("plan.days")}>{DAY_CHOICES.map((n) => <button key={n} type="button" className={`choice ${span === n ? "on" : ""}`} onClick={() => setSpan(n)}>{wn("shop.nDays", n)}</button>)}</div>
          <p className="small shop-why">{spanOf(days[0], days[days.length - 1])}: {wn("shop.plannedMeals", preview.meals)}, {wn("shop.nFoods", preview.lines.length)}{store.carry ? w("shop.plusFrom", { n: store.carry.lines.length, list: store.carry.from }) : ""}.</p>
          {/* DT79: a batch recipe is bought whole */}
          {(preview.batches ?? []).map((b) => <p key={b.title} className="small shop-why shop-batch">{b.cook ? <>{w("plan.batchCook", { title: b.title, cook: b.cook, pieces: b.pieces })}{b.cook - b.pieces > 0 ? ` ${w("plan.leftOver", { n: b.cook - b.pieces })}` : ""}</> : <>{wn("plan.batchesOf", b.batches, { title: b.title, size: b.n, pieces: b.pieces })}{b.batches * b.n - b.pieces > 0 ? ` ${w("plan.leftOver", { n: b.batches * b.n - b.pieces })}` : ""}</>}</p>)}
          <button type="button" className="pill pill-wide pill-primary shop-make" disabled={!preview.lines.length && !store.carry} onClick={() => save(makeList(store, p.planned, days, new Date().toISOString(), cookOf))}>{w("shop.makeN", { n: nextN })}</button>
        </>)}
        {reading === null && store.lists.some((l) => l.doneAt) && (<>
          <small className="pick-group">{w("plan.earlierLists")}</small>
          <div className="menu-list shop-earlier">{store.lists.filter((l) => l.doneAt).map((l) => (
            <button key={l.n} type="button" className="menu-row" onClick={() => setReading(l.n)}>
              <div className="menu-row-text"><b>{w("shop.listN", { n: l.n })}</b><small>{spanOf(l.from, l.to)} · {wn("shop.nFoods", l.lines.length + l.carried.length)} · {w("shop.finishedLow", { on: madeOn(l.doneAt!) })}</small></div><ChevronRight size={18} />
            </button>))}</div>
        </>)}
        {reading === null && !shown && !making && store.lists.some((l) => l.doneAt) && <button type="button" className="pill pill-wide pill-primary shop-new" onClick={() => setMaking(true)}>{w("plan.newShoppingList")}</button>}
      </div>
    </div>
  );
}

// SL6 (0.2.64): a meal in the plan with its foods but no recipe behind it, changed from a shopping list: what it is,
// why it is there, its foods and numbers; Make it on the Plate, Save in My recipes, or Swap it
function MealSheet({ p, slot, m, day, target, unit, close, swap, onPlate, keep }: { p: AppApi; slot: Slot; m: PlannedMeal; day: Val; target: number | null; unit: "pd" | "pct"; close: () => void; swap: () => void; onPlate: () => void; keep: () => void }) {
  const portion = plannedPortion(m, "view", "");
  const fit = fitOf(m, target, unit);
  return (
    <div className="sheet-backdrop" onClick={close}>
      <div className="sheet date-sheet meal-view" role="dialog" aria-label={`${mealName(slot.name)}, ${m.title}`} onClick={(e) => e.stopPropagation()}>
        <div className="card-top"><span>{w("plan.mealSheetHead", { day: (l) => { const t = (day as (x: typeof l) => string | null)(l); return t && t.charAt(0).toUpperCase() + t.slice(1); }, meal: mealV(slot.name, true), time: slot.time })}</span><button type="button" className="link" onClick={close}>{w("plan.close")}</button></div>
        <b className="shop-title">{m.title}</b>
        {/* DT76: a starter says what it is and how much of it, then the foods to weigh, eggs and bananas counted */}
        <p className="small shop-why">{m.note ?? (m.source === "starter" ? (amountText(m) ? w("plan.starterAmount", { amount: amountText(m) }) : w("plan.starterOnePortion")) : w("plan.thisDayOnlyNoRecipe"))}</p>
        <div className="menu-list shop-list">
          {(portion?.items ?? []).map((i) => {
            const c = countOf(i), cl = c ? countLabel(c, i.grams) : null;
            return (
              <div key={i.id} className="menu-row meal-view-row"><div className="menu-row-text"><b>{i.food.name}</b>{i.food.source === "estimate" && <small>{w("plan.chefMealanSEstimate")}</small>}{cl && <small>{cl.small}</small>}</div><b className="shop-grams">{cl ? cl.main : `${Math.round(i.grams)} g`}</b></div>
            );
          })}
        </div>
        <p className="small meal-view-nums">{w("plan.kcalProteinG", { kcal: fmt(m.kcal, 0), protein: fmt(m.protein, 0) })} · {pdText(fit.pd)}{fit.state === "fits" ? <span className="fit-ok"> · {w("plan.fits")}</span> : fit.state === "close" ? <span className="fit-close"> · {fit.text}</span> : fit.state === "under" ? <span className="fit-under"> · {fit.text}</span> : null}</p>
        <div className="button-row"><button type="button" className="pill pill-small" onClick={swap}>{w("plan.swap")}</button><button type="button" className="pill pill-small" onClick={keep}>{w("plan.saveInMyRecipes")}</button></div>
        <button type="button" className="pill pill-wide pill-primary meal-view-make" onClick={onPlate}>{w("plan.makeItOnThePlate")}</button>
      </div>
    </div>
  );
}

// the sheet for a slot: what it needs, then My recipes, Coach's recipes and the starters, each with its PD mark on the right
function PickSheet({ p, slot, slots, day, planned, target, unit, held, close, put, onPlate, clear, cooked, useCooked, notCooked }: { p: AppApi; slot: Slot; slots: Slot[]; day: { kcal: number; protein: number } | null; planned: Record<string, PlannedMeal>; target: number | null; unit: "pd" | "pct"; held?: PlannedMeal; close: () => void; put: (m: PlannedMeal) => void; onPlate: (meal: import("../pilot").Meal | null) => void; clear: () => void; cooked?: { recipeId: string; title: string; time: string } | null; useCooked?: () => void; notCooked?: (m: PlannedMeal) => void }) {
  const [cookAsk, setCookAsk] = useState<PlannedMeal | null>(null);
  // DT74: what this slot has left once the other slots' meals are counted
  const need = leftOf(slots, slot, day, planned);
  const othersSet = slots.some((s) => s.id !== slot.id && planned[s.id]);
  // DT75: the marks are judged against what is left: its PD, not the day's. Protein already covered: any meal fits.
  const leftPd = need && need.kcal > 0 ? (need.protein > 0 ? density(need.protein, need.kcal) : 0) : target;
  // DT79: a batch recipe comes in the pieces closest to what this slot has left, 4 sarmas
  const sized = (m: PlannedMeal) => (isBatch(m) ? withPieces(m, piecesFor(m, need), false) : m);
  const mine = p.state.meals.filter((m) => m.from !== "coach" && !m.draft).map((m) => ({ meal: m, planned: sized(fromMeal(m, "mine")) }));
  const coach = p.state.meals.filter((m) => m.from === "coach").map((m) => ({ meal: m, planned: sized(fromMeal(m, "coach")) }));
  // R20 (0.2.48, board RS19, R20d): a meal with a clear answer says so where you pick it
  const reads = carryReads(p.state.meals, p.state.feedback);
  const row = (m: PlannedMeal, k: string, pick: () => void) => {
    const fit = fitOf(m, leftPd, unit);
    const read = m.mealId ? reads.get(m.mealId)?.read : null;
    return (
      <button key={k} type="button" className="menu-row pick-row" onClick={pick}>
        <div className="menu-row-text"><b>{plannedName(m, p.state.meals)}</b><small>{isBatch(m) ? `${amountText(m)} · ` : ""}{w("plan.kcalProteinG", { kcal: fmt(m.kcal, 0), protein: fmt(m.protein, 0) })}</small>{read && <small className={read === "light" ? "carry-light" : "carry-heavy"}>{read === "light" ? w("plan.lightForYou") : w("plan.heavyForYou")}</small>}</div>
        <div className={`pick-pd ${fit.state}`}><b>{unit === "pct" ? `${pdVal(fit.pd)} %` : w("plan.pdN", { pd: pdVal(fit.pd) })}</b><small>{fit.text}</small></div>
      </button>
    );
  };
  const group = (title: string, rows: ReactElement[]) => rows.length ? <><small className="pick-group">{title}</small><div className="menu-list pick-list">{rows}</div></> : null;
  return (
    <div className="sheet-backdrop" onClick={close}>
      <div className="sheet pick-sheet" role="dialog" aria-label={`${mealName(slot.name)}, ${slot.time}`} onClick={(e) => e.stopPropagation()}>
        <div className="card-top"><span>{mealName(slot.name)}, {slot.time}</span><button type="button" className="link" onClick={close}>{w("plan.close")}</button></div>
        <p className="small pick-why">{held ? w("plan.heldInSlot", { dish: held.title }) : w("plan.tapAMealToPut")}{need ? ` ${othersSet ? need.kcal <= 0 ? w("plan.othersReachKcal") : need.protein <= 0 ? w("plan.proteinCovered", { kcal: fmt(need.kcal, 0) }) : w("plan.othersLeft", { kcal: fmt(need.kcal, 0), g: need.protein, pd: pdText(leftPd) }) : w("plan.itNeeds", { kcal: fmt(need.kcal, 0), g: need.protein, pd: pdText(leftPd) })}` : ""}</p>
        {group(w("plan.myRecipes"), mine.map((x) => { const plain = row(x.planned, x.meal.id, () => { put(x.planned); }); if (!(cooked && x.meal.id === cooked.recipeId)) return plain; return (<Fragment key={x.meal.id}>{row(x.planned, `${x.meal.id}-r`, () => setCookAsk(x.planned))}{cookAsk && <div className="card plan-cook-ask" role="group">
              <b>{w("plan.cookedToday", { title: cooked.title, time: cooked.time })}</b><small>{w("plan.isThisThat", { meal: mealV(slot.name, true) })}</small>
              <div className="button-row"><button type="button" className="pill pill-small" onClick={() => { const m = cookAsk; setCookAsk(null); notCooked?.(m); }}>{w("plan.noPlanAgain")}</button><button type="button" className="pill pill-small pill-primary" onClick={() => { setCookAsk(null); useCooked?.(); }}>{w("plan.yesThisIsIt")}</button></div>
            </div>}</Fragment>); }))}
        {group(w("plan.coachSRecipes"), coach.map((x) => row(x.planned, x.meal.id, () => put(x.planned))))}
        {group(w("plan.chefMealanSStarters"), STARTERS.map((m) => row(m, m.title, () => put(m))))}
        <button type="button" className="pill pill-wide pick-plate" onClick={() => onPlate(null)}><ChefHat size={18} /> {w("plan.createANewMealOn")}</button>
        {held && <button type="button" className="pill pill-wide" onClick={clear}>{w("plan.emptyThisSlot")}</button>}
      </div>
    </div>
  );
}

// DT136 (0.2.120, board Stories93): a trip lives on Plan, with its place and its days. Its switch puts the place's foods in
// your search: on for the trip's days by itself, and yours to turn on earlier or off any time. Home stays on.
function TripCard({ p }: { p: AppApi }) {
  const t = p.trip, today = ymd(new Date());
  const [edit, setEdit] = useState(false);
  const [draft, setDraft] = useState<Trip>(() => t ?? { place: (REGIONS.find((r) => r.id !== p.region)?.id ?? "belgrade") as Trip["place"], from: today, to: today });
  // DT243: the trip's days in the line's own language
  const longDay = (k: string): Val => dateV(new Date(`${k}T12:00:00`), { weekday: "short", day: "numeric", month: "long" }, "en-GB");
  if (!t && !edit) return <div className="trip-link"><button type="button" className="link" onClick={() => setEdit(true)}>{w("plan.planATrip")}</button></div>;
  if (edit) return (
    <section className="card trip-card" aria-label={w("plan.aTrip")}>
      <div className="card-top"><span>{w("plan.aTripHead")}</span><button type="button" className="link" onClick={() => setEdit(false)}>{w("plan.cancel")}</button></div>
      <small>{w("plan.whereTo")}</small>
      <div className="moments">{REGIONS.filter((r) => r.id !== p.region).map((r) => <button type="button" key={r.id} className={`choice ${draft.place === r.id ? "on" : ""}`} aria-pressed={draft.place === r.id} onClick={() => setDraft({ ...draft, place: r.id })}>{r.name}</button>)}</div>
      <div className="field-row" style={{ marginTop: 8 }}>
        <label className="field"><span>{w("plan.from")}</span><input type="date" aria-label={w("plan.tripFrom")} value={draft.from} onChange={(e) => e.target.value && setDraft({ ...draft, from: e.target.value, to: draft.to < e.target.value ? e.target.value : draft.to })} /></label>
        <label className="field"><span>{w("plan.to")}</span><input type="date" aria-label={w("plan.tripTo")} min={draft.from} value={draft.to} onChange={(e) => e.target.value && setDraft({ ...draft, to: e.target.value })} /></label>
      </div>
      <button type="button" className="pill pill-small pill-primary" onClick={() => { p.setTrip({ place: draft.place, from: draft.from, to: draft.to }); setEdit(false); p.notify(w("plan.tripToSaved", { place: placeName(draft.place), from: longDay(draft.from), to: longDay(draft.to) })); }}>{w("plan.saveTheTrip")}</button>
    </section>
  );
  const on = tripOn(t, today);
  return (
    <section className="card trip-card" aria-label={w("plan.yourTrip")}>
      <div className="card-top"><span>{w("plan.tripHead", { place: placeName(t!.place), from: longDay(t!.from), to: longDay(t!.to) })}</span><span><button type="button" className="pill pill-small pill-action" onClick={() => { setDraft(t!); setEdit(true); }}>{w("plan.change")}</button> · <button type="button" className="pill pill-small pill-danger-line" onClick={() => { p.setTrip(null); p.notify(w("plan.theTripIsOff")); }}>{w("plan.endIt")}</button></span></div>
      <div className="trip-switch">
        <span><b>{w("plan.placeFoodsInSearch", { place: placeName(t!.place) })}</b><small>{t!.on === undefined || t!.on === null ? w("plan.onByItself", { from: longDay(t!.from), to: longDay(t!.to) }) : on ? w("plan.onByYou") : w("plan.offByYou")} {w("plan.foodsYouAddTagged", { place: placeName(t!.place) })}</small></span>
        <button type="button" className={`choice ${on ? "on" : ""}`} aria-pressed={on} aria-label={w(on ? "plan.placeFoodsOn" : "plan.placeFoodsOff", { place: placeName(t!.place) })} onClick={() => p.setTrip({ ...t!, on: !on })}>{on ? w("plan.on") : w("plan.off")}</button>
      </div>
    </section>
  );
}
