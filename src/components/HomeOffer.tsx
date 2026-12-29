// DT402 step 2 (0.4.33, board Stories352; Coach Milan, Go 29 December 2026, 00:04): Chef Mealan's block above Foods in Recipe builder,
// when the recipe starts from a meal: the waiting card (2b), his offer (2c), the line after Use these foods with Undo (2d), the block
// Home version when I closed the offer (4b), and his line when he could not answer (7a). What a tap does is in src/homeVersion.ts.
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { uid, type Food, type Ingredient } from "../pilot";
import { askTap, closeUsed, iHaveIt, landOffer, leaveOffer, offerOf, pickIn, askFor, sameDish, stillThere, tableFood, timeOf, undoOffer, useOffer, type HomeFood, type HomePart } from "../homeVersion";
import type { RawAnswer, RawFood } from "../rawFoods";
import { REFERENCE, foodName, foodNameIn, referenceFood } from "../reference";
import { sameFoodName } from "../mixtip";
import { blockedByAllergy } from "../safety";
import { safeIdeaItem } from "../craving";
import { validateFood } from "../pilot";
import { itemsOf } from "../members";
import { chefCount } from "../recipeBuilder";
import { w } from "../words";
import { getLang } from "../lang";
import { log } from "../log";
import { estimate } from "./RecipeInBlock";
import { membersList } from "./Members";
import { CHEF_NAME, Mark } from "./Mark";
import { ThinkingCard } from "./ThinkingCard";
import type { AppApi } from "../screens/api";

export const timeWords = (mins?: number) => { const t = timeOf(mins); return !t ? "" : t.hours ? w("homev.aboutHours", { n: t.hours }) : w("homev.aboutMin", { n: t.min! }); };
// About 15 min. Mix, form, fry. or It's ready.
export const partLine = (x: Pick<HomePart, "mins" | "how" | "ready"> | undefined) => (!x ? "" : x.ready ? w("homev.isReady") : [timeWords(x.mins), x.how].filter(Boolean).map((t) => `${t}.`).join(" "));
// the head of a part's steps: About 15 min, or It's ready
export const partTime = (x: HomePart | undefined) => (!x ? "" : x.ready ? w("homev.itsReady") : timeWords(x.mins));

export function HomeOffer({ p, title, hide }: { p: AppApi; title: string; hide: boolean }) {
  const { state, setState } = p, asleep = state.home!.at === "ask" && !askTap.mine, home = asleep ? { ...state.home!, at: "left" as const } : state.home!, id = state.builder?.recipeId;
  const [failed, setFailed] = useState(false), [tries, setTries] = useState(0);
  const [theirs, setTheirs] = useState<{ id: string; title: string } | null>(null);
  const box = useRef<HTMLDivElement | null>(null), now = useRef({ items: state.items, title }); now.current = { items: state.items, title };
  const allergies = p.safety.allergies ?? [];
  const foods = stillThere(home.foods, state.items);
  const have = home.at === "offer" ? iHaveIt(state.meals, { title, items: state.items }, id) : null;

  // the name is stored in the language of the app, so Foods, the chips of the steps and the steps read in one language (AC13)
  const toFood = (r: RawFood): Food | null => {
    const v = safeIdeaItem(r); if (!v) return null;
    const lib = state.foods.find((f) => [r.name, r.local].some((n) => n && sameFoodName(f.name, n))), ref = lib ? null : tableFood(r.name, r.calories, REFERENCE);
    const food = lib ?? (ref ? { ...referenceFood(ref, null, uid), name: foodNameIn(getLang(), { refId: ref.id, name: ref.en }) } : { ...estimate({ ...v, name: getLang() !== "en" && r.local ? r.local : v.name }), fiber: Number.isFinite(r.fiber) ? r.fiber : null });
    return blockedByAllergy(food, allergies) || validateFood(food).length ? null : food;
  };
  // the page stays where I am when his answer comes and I am further down (AC25): what stands after the block does not move
  const steady = (change: () => void) => {
    const el = box.current, next = el?.nextElementSibling, above = !!el && el.getBoundingClientRect().bottom < 60, was = next?.getBoundingClientRect().top ?? 0;
    change();
    if (above && next) requestAnimationFrame(() => requestAnimationFrame(() => { const d = next.getBoundingClientRect().top - was; if (Math.abs(d) > 1) window.scrollBy(0, d); }));
  };
  // after a tap in a long offer the new block is in view, at the top
  const settle = () => window.setTimeout(() => { const t = box.current?.getBoundingClientRect().top; if (t !== undefined && t < 70) window.scrollBy(0, t - 90); }, 60);

  useEffect(() => { if (asleep) setState(leaveOffer); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [asleep]);
  // he is asked once, when Recipe builder opens from a meal, and by Make it at home or Try again
  useEffect(() => {
    if (home.at !== "ask" || failed) return;
    let gone = false; const stop = new AbortController(), t = window.setTimeout(() => stop.abort(), 90_000), t0 = Date.now();
    const here = window.setTimeout(() => { const el = box.current; if (!el || tries) return; window.scrollBy(0, el.getBoundingClientRect().top - Math.min(330, window.innerHeight * 0.38)); }, 120);
    const items = now.current.items;
    void (async () => {
      try {
        const res = await fetch("/api/raw-foods", { method: "POST", headers: { "Content-Type": "application/json" }, signal: stop.signal, body: JSON.stringify({ title: now.current.title, items: askFor(items) }) });
        const d = await res.json().catch(() => null); if (!res.ok || !Array.isArray(d?.foods)) throw new Error("no answer");
        if (gone) return;
        const offer = offerOf(items, d.foods as RawAnswer[], { toFood, newId: uid, showName: foodName });
        log("home_version", { how: offer ? "offer" : "none", n: offer?.length ?? 0, ms: Date.now() - t0 });
        steady(() => setState((s) => { if (s.home?.at !== "ask" || s.builder?.recipeId !== id) return s; const still = stillThere(offer ?? [], s.items); return landOffer(s, still.length ? still : null); }));
      } catch { if (!gone) { log("home_version", { how: "no answer" }); steady(() => setFailed(true)); } }
    })();
    return () => { gone = true; stop.abort(); window.clearTimeout(t); window.clearTimeout(here); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [home.at, tries]);
  // a recipe of a member, when none of mine or my coach's is the same dish (AC21)
  useEffect(() => {
    if (home.at !== "offer" || have || !p.user) { setTheirs(null); return; }
    let gone = false;
    void membersList(p.user.uid).then((list) => { if (gone) return; const r = list.find((x) => !x.mine && x.steps.length > 0 && !itemsOf(x).some((i) => blockedByAllergy(i.food, allergies)) && sameDish({ title: now.current.title, items: now.current.items }, { title: x.title, items: itemsOf(x) })); setTheirs(r ? { id: r.id, title: r.title } : null); }).catch(() => {});
    return () => { gone = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [home.at, have?.id, p.user?.uid]);

  if (hide) return <div ref={box} className="hv" hidden />;
  const who = (close?: () => void) => <div className="hv-who"><span className="bubble-tag tag-chef"><Mark size={14} color="var(--brand)" />{CHEF_NAME.toUpperCase()}</span>{close && <button type="button" className="icon hv-x" aria-label={w("plate.close")} onClick={close}><X size={20} /></button>}</div>;
  const again = () => { setFailed(false); setTries((n) => n + 1); };
  const body = () => {
    if (home.at === "ask" && failed) return (
      <div className="bubble mealan chef-line hv-card" role="status">{who(() => { setFailed(false); setState(leaveOffer); })}<p>{w("homev.noAnswer")}</p>
        <div className="hv-go"><button type="button" className="pill pill-small hv-again" onClick={again}>{w("make.tryAgain")}</button></div></div>);
    if (home.at === "ask") return <ThinkingCard className="hv-wait" title={w("homev.writing")} />;
    if (home.at === "used") return !home.undo || (state.steps ?? []).some((x) => x.trim()) ? null : (
      <div className="bubble mealan chef-line hv-card hv-used" role="status">{who(() => setState((s) => ({ ...s, home: closeUsed(s.home) })))}<p>{w(home.ate ? "homev.usedAte" : "homev.used")}</p>
        <div className="hv-go"><button type="button" className="pill pill-small hv-undo" onClick={() => { log("home_version", { how: "undo" }); setState(undoOffer); settle(); }}>{w("make.undo")}</button></div></div>);
    if (home.at === "left" || !foods.length) { const open = () => { log("home_version", { how: "open" }); if (foods.length) setState((s) => (s.home ? { ...s, home: { ...s.home, at: "offer" } } : s)); else { askTap.mine = true; setFailed(false); setTries((n) => n + 1); setState((s) => (s.home ? { ...s, home: { ...s.home, at: "ask", foods: undefined } } : s)); } };
      return (
        <div className="recipe-row rr-empty hv-left" onClick={open}><div className="rr-text"><b className="rr-name">{w("homev.homeVersion")}</b><small className="rr-gives">{w("homev.homeVersionGives")}</small></div>
          <button type="button" className="recipe-row-go"><Mark size={16} color="var(--brand)" />{w("homev.makeItAtHome")}</button></div>); }
    const got = have ? { title: have.title, open: () => p.openMeal(have.id, { tab: "builder" }) } : theirs ? { title: theirs.title, open: () => p.openMeal(theirs.id, { tab: "builder" }, true) } : null;
    return (
      <div className="bubble mealan chef-line hv-card hv-offer" role="group" aria-label={w("homev.homeVersion")}>{who(() => { log("home_version", { how: "leave" }); setState(leaveOffer); settle(); })}
        {got && <div className="recipe-row rr-set hv-have" onClick={() => { log("home_version", { how: "have it" }); got.open(); }}><div className="rr-text"><b className="rr-meal">{got.title}</b><small className="rr-gives">{w("homev.haveIt")}</small></div><button type="button" className="recipe-row-go">{w("rbuild.open")}</button></div>}
        <p>{w(home.ate ? "homev.startAte" : "homev.start")}</p>
        {foods.map((h) => <OfferFood key={h.id} h={h} pick={(k) => setState((s) => pickIn(s, h.id, k))} />)}
        <div className="hv-go"><button type="button" className="pill pill-primary hv-use" onClick={() => { log("home_version", { how: "use", make: foods.filter((h) => h.pick === "make").length, ready: foods.filter((h) => h.pick === "ready").length }); setState((s) => useOffer(s, s.makes?.n ?? chefCount(s.items))); settle(); }}>{w("homev.use")}</button></div>
      </div>);
  };
  return <div ref={box} className="hv">{body()}</div>;
}

function OfferFood({ h, pick }: { h: HomeFood; pick: (k: "make" | "ready") => void }) {
  return (
    <div className="hv-food">
      <small className="hv-name">{h.name}, {h.grams} g</small>
      <span className="hv-how">{partLine(h)}</span>
      {h.pick === "make" && h.raw.map((r: Ingredient) => <div key={r.id} className="hv-raw"><span>{foodName(r.food)}</span><span>{Math.round(r.grams)} g</span></div>)}
      <div className="hv-pick" role="radiogroup" aria-label={w("homev.askAria", { food: h.name })}>
        {(["make", "ready"] as const).map((k) => <button key={k} type="button" role="radio" aria-checked={h.pick === k} className={`choice${h.pick === k ? " on" : ""}`} onClick={() => pick(k)}>{w(k === "make" ? "homev.iMakeIt" : "homev.itsReady")}</button>)}
      </div>
    </div>
  );
}
