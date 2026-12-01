// DT361 (0.3.213, board Stories316; Coach Milan, Go 1 December 2026, 13:22): Today gathers what waits on me in one block,
// Open, under My goal. One line per open point: what I started and did not finish, and a planned meal whose time passed. Every
// line has the same shape: what and when, the name, one button of one width, and ✕ to let it go (13:11: the same act has the
// same words on every line; › only where the button leaves Today). The block is not there when nothing is open.
import { useState, type ReactNode } from "react";
import { w as wd, wn as wdn, dateText } from "../words";
import type { AppApi } from "../screens/api";
import { stripWords, staleCook, stepAt, giveEatAnswer } from "../cooking";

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
export function CookOpenLine({ p, ask }: { p: AppApi; ask?: { ate: () => void; notAfterAll: () => void; notYet: () => void; line: string } | null }) {
  const c = p.state.cook;
  const [stop, setStop] = useState<null | "choose" | "end">(null);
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
  if (ask) return (
    <OpenLine cls="open-cook open-ask" kind={words.lead} title={c.title} sub={ask.line}
      go={{ label: wd("strip.iAteIt"), on: ask.ate }} x={{ label: wd("today.notAfterAll"), on: ask.notAfterAll }}
      extra={<button type="button" className="link open-not-yet" onClick={ask.notYet}>{wd("today.notYet")}</button>} />
  );
  return (
    <OpenLine cls="open-cook" kind={words.lead} title={words.rest}
      go={{ label: wd(eat ? "strip.iAteIt" : "strip.goOn"), aria: wd(eat ? "strip.iAteItAria" : "strip.goOnAria", { lead: words.lead, rest: words.rest }), on: () => { if (eat) giveEatAnswer("ate"); p.goOnCook(); } }}
      x={{ label: cooking ? wd("strip.stopCooking", { title: c.title }) : wd("strip.endTheCook"), on: () => (cooking ? setStop("choose") : p.endCook()) }}
      extra={stopRow} />
  );
}
