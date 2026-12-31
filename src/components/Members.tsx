import { NutritionCard } from "./NutritionCard";
import { PartTotal } from "./PartTotal";
import { partGroups } from "../parts";
import { partName, unitHead } from "../recipeWords";
import { kindWord } from "../recipeMark";
import { RecipePlan } from "./RecipePlan";
// Members on the Recipes tab (0.2.11, canvas board CO, CO2 to CO4b; Milan 16 October 2026, 15:37 to 16:24).
import { w, wn, wIn, wordV, mealV, dateText, type Val, type WordKey } from "../words";
// a line of its own as a value in another line, in that line's language (or null, and the whole line stays English)
const lineV = (k: WordKey, v?: Record<string, Val>): Val => (l) => wIn(l, k, v);
import { tempsIn } from "../units";
// CO2: the recipes members shared, each at your portion for the meal ahead; at or above your PD target first, then your
// kitchens; your kitchens filter the list. CO3: a member's recipe at your portion, with Make it and Keep in mine.
// CO4 and CO4b: For members on a recipe of yours: the cover members see, your first name only when you switch it on,
// Share with members, and Take it back. Sharing needs no coach's OK; Milan, as owner, can take any recipe down.
import { useEffect, useRef, useState } from "react";
import { log } from "../log";
import { ChevronLeft, Utensils } from "lucide-react";
import type { Meal } from "../pilot";
import { fmt, pdText, pdVal } from "../ui";
import { useBack } from "../back";
import { stepParts } from "../steps";
import { recipePhotosOf, sig } from "../photos";
import { isDrawnPhoto } from "../covers";
import { resizeImageBase64 } from "../utils/image";
import { ConfirmButton } from "./Confirm";
import { portionOf, membersFor, sharedOf, contentSig, firstName, type SharedRecipe } from "../members";
import { mealShare, mealNow, closedSlots } from "../makeMeal";
import { answersFor } from "../unlogged";
import { slotsOn } from "../slots";
import { lifestyleOf } from "../personal";
import { dayRecord } from "../record";
import { dayLog } from "../today";
import { ymd } from "../plan";
import type { AppApi } from "../screens/api";
import type { RecipeRow } from "../recipeFilter";

// full: the day is planned or eaten in full, so nothing is left for the meal ahead (0.2.66, Milan 21:14: Dinner is about 0 kcal)
export type Ahead = { name: string; kcal: number; target: number | null; full?: boolean };
// The meal ahead and its size: what is left of the day shared over the meals still to come (the rule of Make it a meal, CH1)
export function aheadOf(p: AppApi): Ahead | null {
  const today = ymd(new Date());
  const slots = slotsOn(lifestyleOf(p.personal), p.personal.timesOn, today);
  const rec = dayRecord(slots, p.planned[today], dayLog(p.state.feedback, new Date()).logged, today);
  const closed = closedSlots(slots, rec, answersFor(today));
  const slot = mealNow(slots, closed, new Date());
  const nums = p.numbersFor(new Date());
  if (!slot || !nums) return null;
  const share = mealShare(slots, slot.id, { kcal: nums.kcal, protein: nums.protein }, { kcal: rec.kcal, protein: rec.protein }, closed);
  return share ? { name: slot.name.toLowerCase(), kcal: share.kcal, target: p.dayPd ?? p.pdRef, ...(share.kcal < 50 ? { full: true } : {}) } : null;
}
// DT349 (board B168 and DT349): the size of one meal on one day, for Plan it on a recipe page. The same rule as the meal
// ahead (N11): what is left of that day shared over the meals still to come, a snack counts half.
export function mealSizeOn(p: AppApi, date: string, slotId: string): number | null {
  const slots = slotsOn(lifestyleOf(p.personal), p.personal.timesOn, date);
  const nums = p.numbersFor(new Date(`${date}T12:00:00`));
  if (!nums) return null;
  const today = ymd(new Date());
  const rec = dayRecord(slots, p.planned[date], date === today ? dayLog(p.state.feedback, new Date()).logged : [], date);
  const closed = date === today ? closedSlots(slots, rec, answersFor(date)) : new Set<string>();
  const sh = mealShare(slots, slotId, { kcal: nums.kcal, protein: nums.protein }, { kcal: date === today ? rec.kcal : 0, protein: date === today ? rec.protein : 0 }, closed);
  return sh && sh.kcal >= 50 ? sh.kcal : null;
}
export const cooksOf = (list: SharedRecipe[]) => { const n = new Map<string, number>(); for (const r of list) if (r.name && !r.mine) n.set(r.name, (n.get(r.name) ?? 0) + 1); return [...n.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map((x) => x[0]); };
const byLine = (r: SharedRecipe) => [r.kitchen, r.mine ? (r.name ? w("members.sharedByYou") : w("members.sharedByYouWithoutName")) : r.name ? w("members.sharedBy", { name: r.name }) : w("members.sharedByAMember"), r.made ? wn("members.madeTimes", r.made) : ""].filter(Boolean).join(" · ");
const tag = (r: SharedRecipe) => (r.coverKind === "photo" ? (r.name ? w("members.photoBy", { name: r.name }) : r.mine ? w("members.yourPhoto") : w("members.photoByAMember")) : w("members.drawnByChef"));

// the members' list is kept for a minute in the tab (RecipesScreen.loadMembers); a change of yours forgets it
export const MEMBERS_CACHE = "chefmealan-members-list";
export const forgetMembers = () => { try { sessionStorage.removeItem(MEMBERS_CACHE); } catch { /* nothing kept */ } };
// the same list outside Recipes (DT402, 0.4.33): from the minute's cache, else asked once
export async function membersList(uid: string): Promise<SharedRecipe[]> {
  try { const c = JSON.parse(sessionStorage.getItem(MEMBERS_CACHE) ?? "null"); if (c && c.uid === uid && Date.now() - c.at < 60_000) return c.recipes ?? []; } catch { /* no cache */ }
  const r = await fetch("/api/members"), d = await r.json().catch(() => ({})); if (!r.ok) return [];
  try { sessionStorage.setItem(MEMBERS_CACHE, JSON.stringify({ at: Date.now(), uid, recipes: d.recipes ?? [], owner: Boolean(d.owner) })); } catch { /* no room */ }
  return d.recipes ?? [];
}
// a shared recipe as the bar reads it (DT126, DT126c)
export const rowOfShared = (r: SharedRecipe): RecipeRow => { const w = portionOf(r, null); return { id: r.id, title: r.title, foods: r.items.map((i) => i.food.name), steps: r.steps ?? [], kitchen: r.kitchen ?? null, source: "member", cook: r.name ?? "", at: r.sharedAt ?? "", made: r.made ?? 0, kcal: w.kcal || null, pd: w.pd }; };
// the lead line of the members' group: your portion for the meal ahead (CO2)
export const membersLead = (ahead: Ahead | null) => ahead?.full
  ? w("members.membersRecipesEachAsThe")
  : ahead
  ? w("members.leadForYourDay", { meal: mealV(ahead.name), kcal: fmt(ahead.kcal, 0), first: ahead.target !== null ? lineV("members.leadFirst", { pd: pdText(ahead.target) }) : "" })
  : w("members.membersRecipesSetYourGoal");
// CO2: one tile. DT126c (0.2.106): the Members tab is gone; the tiles sit in the one list under Made by members
export function MemberTile({ r, ahead, open }: { r: SharedRecipe; ahead: Ahead | null; open: (id: string) => void }) {
  const x = portionOf(r, ahead && !ahead.full ? ahead.kcal : null);
  const ok = ahead?.target == null || (x.pd !== null && x.pd >= ahead.target - 0.05);
  return (
    <button type="button" className="card recipe-tile" onClick={() => open(r.id)} aria-label={w("members.open", { title: r.title })}>
      {r.cover ? <span className="recipe-tile-cover"><img src={r.cover} alt="" /><span className="tile-drawn">{tag(r)}</span></span> : <div className="recipe-tile-blank"><Utensils size={28} /></div>}
      <div className="recipe-tile-body">
        <div className="card-top"><b className="tile-name">{r.title}</b></div>
        <small>{byLine(r)}</small>
        {/* DT346 (0.3.210): Recipe when it has steps, Meal when not */}
        <span className="tile-marks"><small className={`tile-kind ${r.steps.length ? "recipe" : "meal"}`}>{kindWord(r.steps.length > 0)}</small></span>
        <small className={`tile-state ${ok ? "live" : "under"}`}>{ahead && !ahead.full ? w("members.yourMealPortion", { meal: mealV(ahead.name, true), grams: fmt(x.grams, 0), kcal: fmt(x.kcal, 0), pd: pdText(x.pd) }) : ahead?.full ? w("members.wholeRecipePortion", { grams: fmt(x.grams, 0), kcal: fmt(x.kcal, 0), pd: pdText(x.pd) }) : `${fmt(x.grams, 0)} g · ${fmt(x.kcal, 0)} kcal · ${pdText(x.pd)}`}{ok ? "" : w("members.underYour", { pd: pdVal(ahead!.target) })}</small>
      </div>
    </button>
  );
}

// CO3: a member's recipe at your portion; nothing here can be edited
export function MemberPage({ r, ahead, p, owner, close, takeDown, toCook, backLabel }: { backLabel?: string; r: SharedRecipe; ahead: Ahead | null; p: AppApi; owner: boolean; close: () => void; takeDown: () => void; toCook?: (name: string) => void }) {
  useBack(true, close);
  useEffect(() => { log("members", { how: "open" }); }, [r.id]);
  const x = portionOf(r, ahead && !ahead.full ? ahead.kcal : null);
  const steps = r.steps ?? [];
  // DT353 (0.3.195, board DT353, canvas Page 6; Coach Milan 25 November 2026, 16:26 to 17:27): the same structure as my own
  // recipe's page (DT349). The page is for deciding (16:39): the recipe as the member wrote it on top, Foods, the Nutrition
  // table, the steps with the recipe's amounts; then What do you do with it?, a note first (16:41), then Plan it (my portion
  // for the meal picked), Put it on the Plate (my portion for the meal ahead, as Make it did) and Save to My recipes (as Keep in
  // mine did). No Servings card: the servings to cook are chosen after Save to My recipes.
  const whole = portionOf(r, null);
  // Made by members: counted when the recipe goes into my day, as Put it on the Plate counted it; once each time I open the page
  const counted = useRef(false);
  const made = () => { if (counted.current || r.mine) return; counted.current = true; void fetch(`/api/members/${encodeURIComponent(r.id)}/made`, { method: "POST" }).catch(() => {}); };
  return (
    <div className="rq">
      <button className="link rq-back" onClick={close}><ChevronLeft size={18} /> {backLabel ?? w("members.members")}</button>
      <h2 className="rq-name rq-name-fixed">{r.title}</h2>
      <small className="muted mb-by">{byLine(r)}{r.made ? ` ${w("members.byMembers")}` : ""}</small>
      {r.source && <small className="muted mb-by">{w("members.adaptedFrom", { source: r.source })}</small>}
      {r.name && !r.mine && toCook && <button className="link mb-cook-link" onClick={() => toCook(r.name)}>{w("members.allOfRecipes", { name: r.name })}</button>}
      {r.cover ? <figure className="rq-hero"><img src={r.cover} alt={w("members.theCoverOf", { title: r.title })} /><span className="rq-drawn">{tag(r)}</span></figure> : null}
      {/* DT385 (0.4.20, AC10): the Plate's own Plan block over the PD card, as on my own recipe's page; What do you do with it?,
          its note and Put it on the Plate go. Save to My recipes stays at the end */}
      <RecipePlan p={p} meal={{ title: r.title, items: whole.items }} onPut={made} />
      <NutritionCard readoutOnly rates={p.rates} items={whole.items} serves={1} one="" all="" stated={null} pdRef={p.pdRef ?? null} fitPd={p.fitPd} />
      <section className="card rq-foods">
        <b>{w("members.foods")}</b>
        {/* DT406 (0.4.41): the parts as on a recipe's page: each once, those in no part last, each with its total and its table */}
        {(() => { const groups = partGroups(whole.items), row = (it: (typeof whole.items)[number]) => <div className="sheet-row rq-food" key={it.id}><small>{it.food.name}</small><b>{fmt(it.grams, 0)} g</b></div>;
          return groups.length ? groups.map((g) => { const name = g.part ? partName(g.part) : w("recipe.otherPart"); return [<div className="rq-part" key={`h${g.part}`}>{name}</div>, ...g.items.map(row), groups.length > 1 ? <PartTotal key={`t${g.part}`} part={name} items={g.items} n={1} head={unitHead(undefined)} rates={p.rates} /> : null]; }) : whole.items.map(row); })()}
      </section>
      <NutritionCard tableOnly items={whole.items} serves={1} one="" all="" stated={null} pdRef={null} />
      <section className="card rq-steps">
        <b>{w("members.steps")}</b>
        {steps.length
          ? <ol className="rp-steps">{steps.map((s, k) => <li key={k}><span>{k + 1}</span><div className="rp-step-text">{stepParts(tempsIn(s), whole.items).map((pt, j) => ("text" in pt ? pt.text : <b key={j} className="st-amt">{pt.label}</b>))}</div></li>)}</ol>
          : <small className="muted">{w("members.sharedNoSteps", { name: r.name || wordV("members.theMember") })}</small>}
      </section>
      {!r.mine && <section className="card rq-actions" aria-label={w("members.saveToMine")}>
        <button className="pill pill-wide" onClick={() => { close(); p.takeMember(r, "keep"); }}>{w("members.saveToMine")}</button>
        <small className="muted rq-under">{w("members.aCopyInMine", { whose: r.name ? lineV("members.nameS", { name: r.name }) : wordV("members.theMemberS") })}</small>
      </section>}
      {owner && !r.mine && <ConfirmButton className="pill pill-small pill-danger-line rq-delete" label={w("members.takeItDownOwner")} confirmLabel={w("members.sureItGoesForEvery")} onConfirm={takeDown} />}
    </div>
  );
}

// CO4 and CO4b: For members, on a recipe of yours
export function SharePanel({ meal, p, made, onPatch }: { meal: Meal; p: AppApi; made: number | null; onPatch: (patch: Partial<Meal>) => void }) {
  const shared = meal.members ?? null;
  const photos = recipePhotosOf(meal).filter((x) => !meal.foreignPhotos?.includes(sig(x))).slice(0, 4); // DT130: never a photo that is not yours
  const drawnFirst = photos.find((x) => isDrawnPhoto(meal, x));
  const [pick, setPick] = useState<string | null>(shared?.coverSig ?? (drawnFirst ? sig(drawnFirst) : photos[0] ? sig(photos[0]) : null));
  const [named, setNamed] = useState(shared?.named ?? false);
  // MB1 (0.2.61): one name in Members, unique, checked by the server; asked the first time you share with your name
  const [memberName, setMemberName] = useState<string | null | undefined>(undefined);
  const [typed, setTyped] = useState(""), [check, setCheck] = useState<{ ok: boolean; why: string } | null>(null);
  // asked only when the name matters: the switch on, or a recipe already shared with it (the server allows 30 calls a minute)
  useEffect(() => { if (!named || memberName !== undefined) return; fetch("/api/members/name").then((r) => r.json()).then((d) => { setMemberName(d.name ?? null); if (!d.name) setTyped(firstName(p.user?.name) || ""); }).catch(() => setMemberName(null)); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [named]);
  useEffect(() => {
    if (memberName || !typed.trim()) { setCheck(null); return; }
    const t = setTimeout(() => { fetch(`/api/members/name?check=${encodeURIComponent(typed.trim())}`).then((r) => r.json()).then((d) => setCheck({ ok: Boolean(d.ok), why: d.why || "" })).catch(() => setCheck(null)); }, 350);
    return () => clearTimeout(t);
  }, [typed, memberName]);
  const kitchens = p.personal.kitchens ?? [];
  const [kitchen, setKitchen] = useState<string | null>(shared?.kitchen ?? meal.kitchen ?? null);
  const [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const name = memberName || "you";
  const chosen = photos.find((x) => sig(x) === pick) ?? null;
  const share = async () => {
    setBusy(true); setErr("");
    try {
      if (named && !memberName) {
        const r = await fetch("/api/members/name", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: typed.trim() }) });
        const d = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(d.error || w("members.thatNameDidnTWork"));
        setMemberName(d.name);
      }
      const cover = chosen ? await resizeImageBase64(chosen, 640, 480).catch(() => null) : null;
      const recipe = sharedOf(meal, kitchen);
      const r = await fetch("/api/members", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ recipe, cover, coverKind: chosen && isDrawnPhoto(meal, chosen) ? "drawn" : "photo", named, name: p.user?.name ?? "" }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || w("members.sharingDidnTWorkTry"));
      forgetMembers();
      onPatch({ members: { id: d.id, at: d.sharedAt, named, coverSig: pick, kitchen, sent: contentSig(recipe) } });
      log("members", { how: "share" });
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  const changeCover = async () => {
    if (!shared) return;
    setBusy(true); setErr("");
    try {
      const cover = chosen ? await resizeImageBase64(chosen, 640, 480).catch(() => null) : null;
      const recipe = sharedOf(meal, shared.kitchen);
      const r = await fetch("/api/members", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: shared.id, recipe, cover, coverKind: chosen && isDrawnPhoto(meal, chosen) ? "drawn" : "photo", named: shared.named, name: p.user?.name ?? "" }) });
      if (!r.ok) throw new Error(w("members.theCoverDidnTChange"));
      forgetMembers();
      onPatch({ members: { ...shared, coverSig: pick, sent: contentSig(recipe) } });
      p.notify(w("members.membersSeeTheNewCover"));
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  const takeBack = async () => {
    setBusy(true); setErr("");
    try {
      const r = await fetch(`/api/members/${encodeURIComponent(shared!.id)}`, { method: "DELETE" });
      if (!r.ok) throw new Error(w("members.takingItBackDidnT"));
      forgetMembers();
      onPatch({ members: undefined });
    } catch (e: any) { setErr(e.message); } finally { setBusy(false); }
  };
  const since = shared ? dateText(new Date(shared.at), { day: "numeric", month: "long" }) : "";
  const coverWord = shared?.coverSig && photos.some((x) => sig(x) === shared.coverSig && isDrawnPhoto(meal, x)) ? w("members.thePictureByChef") : shared?.coverSig ? w("members.yourPhotoLower") : w("members.noCover");
  return (
    <section className="card mb-share">
      <div className="card-top"><b>{w("members.forMembers")}</b><small className={`mb-state ${shared ? "live" : "none"}`}>{shared ? w("members.shared") : w("members.notShared")}</small></div>
      {shared ? (<>
        {/* MB4 (0.2.66, Milan 21:14): the cover members see can change; your own photos only when you pick one */}
        {photos.length > 0 && (<>
          <small className="mb-sub">{w("members.theCoverMembersSee")}</small>
          <div className="mb-covers">{photos.map((x) => {
            const d = isDrawnPhoto(meal, x), on = sig(x) === pick;
            return <button key={sig(x)} className={`mb-cover ${on ? "on" : ""}`} onClick={() => setPick(sig(x))} aria-pressed={on}><img src={x} alt="" /><small>{on ? "✓ " : ""}{d ? w("members.drawnByChef") : w("members.yourPhoto")}</small></button>;
          })}</div>
          {pick !== (shared.coverSig ?? null) && <div className="button-row"><button className="pill pill-small" disabled={busy} onClick={changeCover}>{w("members.changeTheCover")}</button></div>}
        </>)}
        <small className="muted">{w("members.seeItSince", { date: since, as: shared.named ? (name === "you" ? wordV("members.you") : name) : wordV("members.aMember"), cover: coverWord })}{made !== null ? ` ${made === 0 ? w("members.madeZeroSoFar") : wn("members.madeLine", made)}` : ""} {w("members.aChangeReachesThem")}</small>
        <div className="button-row"><button className="pill pill-small" disabled={busy} onClick={takeBack}>{w("members.takeItBack")}</button></div>
        <small className="muted">{w("members.takeItBackRemovesIt")}</small>
      </>) : (<>
        <small className="muted">{w("members.membersSeeTheCoverThe")}</small>
        {photos.length > 0 && (<>
          <small className="mb-sub">{w("members.theCoverMembersSee")}</small>
          <div className="mb-covers">{photos.map((x) => {
            const d = isDrawnPhoto(meal, x), on = sig(x) === pick;
            return <button key={sig(x)} className={`mb-cover ${on ? "on" : ""}`} onClick={() => setPick(sig(x))} aria-pressed={on}><img src={x} alt="" /><small>{on ? "✓ " : ""}{d ? w("members.drawnByChef") : w("members.yourPhoto")}</small></button>;
          })}</div>
          <small className="muted">{w("members.yourPlatePhotosStayYours")}</small>
        </>)}
        {kitchens.length > 0 && (<>
          <small className="mb-sub">{w("members.itsKitchen")}</small>
          <div className="mb-chips" role="group" aria-label={w("members.itsKitchen")}>{kitchens.map((k) => <button key={k} className={`choice ${kitchen === k ? "on" : ""}`} onClick={() => setKitchen(kitchen === k ? null : k)}>{k}</button>)}</div>
        </>)}
        <label className="mb-switch"><input type="checkbox" role="switch" checked={named} onChange={(e) => setNamed(e.target.checked)} /><span className="mb-knob" aria-hidden="true" />{w("members.showMyName")}</label>
        {named && memberName === null && (<>
          <small className="mb-sub">{w("members.yourNameInMembers")}</small>
          <input className="mb-name" aria-label={w("members.yourNameInMembers")} value={typed} maxLength={20} onChange={(e) => setTyped(e.target.value)} />
          <small className={check?.ok ? "mb-name-ok" : "muted"}>{check ? (check.ok ? w("members.nameIsFree", { name: typed.trim() }) : check.why) : w("members.oneNamePerMemberSo")}</small>
        </>)}
        <small className="muted">{w(named ? "members.switchOn" : "members.switchOff", { as: name === "you" ? wordV("members.yoursByYourName") : lineV("members.nameS", { name }) })}</small>
        <div className="button-row"><button className="pill pill-small" disabled={busy || (named && memberName === null && !check?.ok)} onClick={share}>{w("members.shareWithMembers")}</button></div>
      </>)}
      {err && <small className="muted" style={{ color: "var(--low)" }}>{err}</small>}
    </section>
  );
}
