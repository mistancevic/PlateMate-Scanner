// DT361 (0.3.213, board Stories316; Coach Milan, Go 1 December 2026, 13:22): Today gathers what waits on me in one block,
// Open, under My goal. One line per open point: what I started and did not finish, and a planned meal whose time passed. Every
// line has the same shape: what and when, the name, one button of one width, and ✕ to let it go (13:11: the same act has the
// same words on every line; › only where the button leaves Today). The block is not there when nothing is open.
import { useState, type ReactNode } from "react";
import { w as wd, wn as wdn, dateText, numLocale } from "../words";
import type { AppApi } from "../screens/api";
import { stripWords, staleCook, stepAt, giveEatAnswer } from "../cooking";
import { say } from "../chefScript";
import { ChefLine } from "./ChefLine";

export function OpenBlock({ n, children }: { n: number; children: ReactNode }) {
  if (n <= 0) return null;
  return (
    <section className="card open-block" aria-label={wd("open.aria", { n })}>
      <p className="card-head open-head">{wd("open.title")} <span className="open-count">· {n}</span></p>
      {children}
    </section>
  );
}

export type OpenAct = { label: string; on: () => void; aria?: string };
// one line: what and when, the name, a line under it, the one button, and ✕; something asked in the line stands under it
export function OpenLine({ kind, title, sub, go, x, extra, cls }: { kind: string; title: string; sub?: ReactNode; go?: OpenAct; x?: OpenAct; extra?: ReactNode; cls?: string }) {
  return (
    <div className={`open-line${cls ? ` ${cls}` : ""}`}>
      <div className="open-text">
        <small className="open-kind">{kind}</small>
        <b className="open-title">{title}</b>
        {sub ? <small className="open-sub">{sub}</small> : null}
      </div>
      {go ? <button type="button" className="pill pill-small pill-primary open-go" aria-label={go.aria} onClick={go.on}>{go.label}</button> : null}
      {x ? <button type="button" className="icon open-x" aria-label={x.aria ?? x.label} onClick={x.on}>✕</button> : null}
      {extra ? <div className="open-extra">{extra}</div> : null}
    </div>
  );
}

// whether the cook is a line in Open: cooking or ready to eat, or left open from an earlier day; not while its page is open,
// not after eating (the note Chef Mealan asks how it carried you stays a strip), and not a cook that has its meal of today
// (that one keeps its card in Next, DT312)
export const cookIsOpen = (p: AppApi, hasMeal: boolean) => {
  const c = p.state.cook;
  return !!c && !c.inView && !hasMeal && (c.stage === "make" || c.stage === "eat" || !!staleCook(c));
};

// the cook as a line: what the strip said, in the line's shape. ✕ while cooking asks Save for later or End it, as the strip
// did; a cook left from an earlier day asks Tap again to end, since End it keeps nothing of its steps.
// B177 (0.3.214, board Stories314, B177.5): a dish cooked with no meal: I ate it asks Which meal was it? in its line, with the
// rows of today's meals; a tap gives the dish that meal and logs it, once. It stays on Today, so the button has no ›.
export type MealRow = { pick: string; name: string; state: string; done?: boolean; guess?: boolean };
export function CookOpenLine({ p, ask, rows }: { p: AppApi; ask?: { ate: () => void; notAfterAll: () => void; notYet: () => void; line: string } | null; rows: MealRow[] }) {
  const c = p.state.cook;
  const [stop, setStop] = useState<null | "choose" | "end">(null);
  const [which, setWhich] = useState(false);
  const whichRows = which ? (
    <div className="open-which">
      <ChefLine text={say("eatWhichMeal")} />
      <div className="pcal-rows" role="group" aria-label={say("eatWhichMeal")}>
        {rows.map((r) => <button key={r.pick} type="button" className={`pcal-row${r.done ? " done" : ""}${r.guess ? " on" : ""}`} aria-pressed={!!r.guess} onClick={() => { setWhich(false); giveEatAnswer("ate"); p.goOnCook(r.pick); }}><b>{r.guess && <span aria-hidden="true">✓ </span>}{r.name}</b><span>{r.state}</span></button>)}
      </div>
    </div>
  ) : null;
  if (!c) return null;
  const stale = staleCook(c);
  if (stale) {
    const at = stepAt(c), day = dateText(new Date(stale.since), { day: "numeric", month: "long" });
    return (
      <OpenLine cls="open-cook open-stale" kind={wdn("strip.staleDays", stale.days)} title={c.title}
        sub={<>{at ? wd("strip.staleAt", { title: c.title, day, k: at.k, n: at.n }) : wd("strip.staleNoStep", { title: c.title, day })} {wd("strip.staleHelp")}</>}
        go={{ label: wd("strip.goOnWithIt"), on: () => { p.cookAsked(); p.goOnCook(); } }}
        x={{ label: wd("strip.endIt"), on: () => setStop("end") }}
        extra={stop === "end" ? <div className="button-row"><button type="button" className="pill pill-small cs-end-it" onClick={() => { setStop(null); p.endCook(); }}>{wd("strip.tapAgainToEnd")}</button><button type="button" className="link cs-keep" onClick={() => setStop(null)}>{wd("strip.keep")}</button></div> : null} />
    );
  }
  const words = stripWords(c);
  if (!words) return null;
  const cooking = c.stage === "make" || c.stage === "eat";
  const eat = c.stage === "eat";
  const stopRow = stop && cooking ? (
    <div className="button-row cook-strip-ask" role="group" aria-label={wd("strip.stopCooking", { title: c.title })}>
      {stop === "choose"
        ? <><button type="button" className="pill pill-small" onClick={() => { setStop(null); p.saveCookForLater(); }}>{wd("strip.saveForLater")}</button><button type="button" className="pill pill-small cs-end-it" onClick={() => setStop("end")}>{wd("strip.endIt")}</button></>
        : <button type="button" className="pill pill-small cs-end-it" onClick={() => { setStop(null); p.endCook(); }}>{wd("strip.tapAgainToEnd")}</button>}
      <button type="button" className="link cs-keep" onClick={() => setStop(null)}>{wd("strip.keep")}</button>
    </div>
  ) : null;
  // DT312.13: 30 minutes on, a cooked dish is asked about once; in its line now: I ate it, ✕ Not after all, and Not yet
  // DT312: a plate with nothing to cook waits as Ready to eat, never as Cooked
  const cookedAt = c.cookedAt && !c.ready ? new Date(c.cookedAt).toLocaleTimeString(numLocale(), { hour: "2-digit", minute: "2-digit" }) : null;
  if (ask) return (
    <OpenLine cls="open-cook open-ask" kind={eat && cookedAt ? wd("open.cookedNoMeal", { time: cookedAt }) : words.lead} title={c.title} sub={ask.line}
      go={{ label: wd("today.iAteIt"), on: () => setWhich(!which) }} x={{ label: wd("today.notAfterAll"), on: ask.notAfterAll }}
      extra={<>{whichRows}<button type="button" className="link open-not-yet" onClick={ask.notYet}>{wd("today.notYet")}</button></>} />
  );
  if (eat) return (
    <OpenLine cls="open-cook" kind={cookedAt ? wd("open.cookedNoMeal", { time: cookedAt }) : words.lead} title={c.title} sub={cookedAt ? wd("cook.readyToEat") : undefined}
      go={{ label: wd("today.iAteIt"), aria: wd("strip.iAteItAria", { lead: words.lead, rest: words.rest }), on: () => setWhich(!which) }}
      x={{ label: wd("strip.endTheCook"), on: () => setStop("choose") }}
      extra={<>{whichRows}{stopRow}</>} />
  );
  return (
    <OpenLine cls="open-cook" kind={words.lead} title={words.rest}
      go={{ label: wd(eat ? "strip.iAteIt" : "strip.goOn"), aria: wd(eat ? "strip.iAteItAria" : "strip.goOnAria", { lead: words.lead, rest: words.rest }), on: () => { if (eat) giveEatAnswer("ate"); p.goOnCook(); } }}
      x={{ label: cooking ? wd("strip.stopCooking", { title: c.title }) : wd("strip.endTheCook"), on: () => (cooking ? setStop("choose") : p.endCook()) }}
      extra={stopRow} />
  );
}
