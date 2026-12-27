// DT267 (0.3.117, board Stories200; Coach Milan 9 November 21:31 to 21:51, Go; from a tester: "I can't find the picture, the
// sandwich's values stayed"): a meal eaten on a past day, opened from Plan. The photo large, the meal's other photos under it,
// the numbers, the foods with their grams as they were logged. Put it on the Plate again, or Save in My recipes.
import { hasSteps } from "../recipeMark";
import { useRef, useState, type ReactNode } from "react";
import { aggregate, density, uid, type Feedback, type Meal } from "../pilot";
import { w, wn, mealName, dateText } from "../words";
import { amountChoices, type CardChange } from "../pastMeal";
import { sameFoods, diffLine, newNameFor } from "../recipeDiff";
import { ChefLine } from "./ChefLine";
import { PhotoShown } from "./Photo";
import { wx } from "../wx";
import { mealsOf, foodsChanged, setRecipeAsk } from "../recipeChange";
import { countOf } from "../recipeDelete";
import { say } from "../chefScript";
import { resizeImageBase64 } from "../utils/image";
import { tasteWord } from "./YourCooks";
import { pdText, fmt } from "../ui";
import { Picture, pictureOfRecipe } from "./MealPicture";
import type { AppApi } from "../screens/api";
import { coverIsDrawn, ownPhotosOf } from "../covers";
import { recipePhotosOf } from "../photos";
import { CARRY_WORDS, momentOf, type CarryHow } from "../carry";
import { dayFor, getDay, lifestyleOf } from "../personal";
import { ymd } from "../plan";
import { trainingWhen, slotsOn, toMin } from "../slots";
import { Check } from "lucide-react";
import { Mark } from "./Mark";

// the recipe a logged meal came from, as Today finds it
// DT364 B (0.3.219): a draft is not a recipe yet: a meal of it can still be saved, and the draft then goes
export const recipeOfEaten = (f: Feedback, meals0: Meal[]) => { const meals = meals0.filter((m) => !m.draft); return meals.find((m) => m.id === f.recipeId) ?? meals.find((m) => m.id === f.meal?.id || (!!f.meal?.title && m.title === f.meal.title)) ?? null; };
const isPic = (x: unknown): x is string => typeof x === "string" && /^(data:image\/|https:\/\/|blob:|\/)/.test(x);

// DT282 (0.3.135, board Stories209; Coach Milan 11 November 21:40, Go): the same page opens a cook from the recipe's Your
// cooks. There it knows its recipe, says when and how it tasted, shows your words, and its buttons are the recipe page's
// (actions, given the photo shown large)
export function PastMeal({ p, f, day, slot, back, recipe, when, words = false, actions, onChange, onDelete, start, bare = false }: { /* DT401 (0.4.28): the questions alone, at the end of the Plate */ bare?: boolean; p?: AppApi; f: Feedback; day: string; slot?: string; back: () => void; start?: "change";
  recipe?: Meal; when?: string; words?: boolean; actions?: (shown: string | null) => ReactNode;
  // DT284 (0.3.138, board Stories211): Change it and Delete this meal
  onChange?: (ch: CardChange) => void; onDelete?: () => void }) {
  const r = recipe ?? (p ? recipeOfEaten(f, p.state.meals) : null);
  const all = [...new Set([f.photo, ...(f.photos ?? [])].filter(isPic))];
  const cover = all[0] ?? pictureOfRecipe(r);
  const [at, setAt] = useState(0);
  const big = all[at] ?? cover;
  const a = aggregate(f.meal.items);
  const [mode, setMode] = useState<"view" | "change" | "sure" | "replace">(start ?? "view");
  // DT319 (0.3.183, board Stories283; Go 23 November 2026, 14:13): Put it on the Plate again is a copy, for a new meal. The copy
  // takes the meal's name; it is bound to no meal (Meal and day stay to be set) and never to the plate that was there, so a
  // change on the Plate does not touch the meal eaten. A plate that holds foods is asked first.
  const put = () => {
    if (!p) return;
    p.setState((s) => ({ ...s, items: f.meal.items.map((it) => ({ ...it, id: uid() })), title: f.meal.title, portion: null, photo: undefined, fromRecipe: undefined, recipeFoods: undefined, recorded: undefined, plannedAt: undefined }));
    p.setFilling(null); p.setTab("journey");
  };
  const again = () => { if (!p) return; if (!r && p.state.items.length > 0 && mode !== "replace") { setMode("replace"); return; } put(); };
  const held = p?.state.items ?? [];
  // DT312.14 (0.3.201): what the Eat page did at Save is done here, with the meal's own Save: the recipe updated or kept as a
  // new one, the dish saved in My recipes (what it makes, a drink left out or kept in), the try judged, the batch counted
  const afterSave = (ch: CardChange, after?: MealAfter) => {
    if (!p) return;
    const eaten = ch.items ?? f.meal.items, wt = Math.round(eaten.reduce((a, i) => a + (i.grams || 0), 0)), now = new Date().toISOString();
    // B160 (0.3.187): Update my recipe after meals were logged from it today or yesterday: asked on the recipe's page, once
    if (r && after?.recipe?.choice === "update" && foodsChanged(r.items, eaten)) { const { recent } = mealsOf(r, p.state.feedback, new Date(), f.id); if (recent.length) setRecipeAsk({ recipeId: r.id, before: structuredClone(r.items), ids: recent.map((x) => x.id) }); }
    if (r && after?.recipe?.choice === "update") p.setState((s0) => ({ ...s0, meals: s0.meals.map((m) => (m.id === r.id ? { ...m, items: structuredClone(eaten), portion: wt } : m)) }));
    if (r && after?.recipe?.choice === "new") { const id = uid(); p.setState((s0) => ({ ...s0, meals: [{ ...structuredClone(r), id, title: after.recipe!.name, items: structuredClone(eaten), portion: wt, savedAt: now, basedOn: { id: r.id, title: r.title } }, ...s0.meals], feedback: s0.feedback.map((x) => (x.id === f.id ? { ...x, recipeId: id } : x)) })); }
    if (after?.keep) {
      const k = after.keep, typed = k.unit.trim().toLowerCase() || "portions", makes = k.makes ? { n: k.makes, unit: /s$/.test(typed) ? typed : `${typed}s` } : null;
      if (f.ask?.recipe) {
        const base = structuredClone(f.ask.recipe), id = uid();
        const items = f.ask.changed || k.drinkIn ? base.items : base.items.filter((i) => !(f.ask!.drinks ?? []).includes(i.food.name));
        const weight = items.reduce((n, i) => n + i.grams, 0);
        const kept: Meal = f.ask.changed ? { ...base, id, savedAt: now, draft: undefined } : { ...base, id, savedAt: now, draft: undefined, items, portion: makes ? Math.round(weight / makes.n) : weight, ...(makes ? { makes } : {}) };
        p.setState((s0) => ({ ...s0, meals: [kept, ...s0.meals.filter((m) => !(m.draft && m.title === kept.title))], feedback: s0.feedback.map((x) => (x.id === f.id ? { ...x, recipeId: id } : x)) }));
        p.notify(w("app.savedInMyRecipes"));
      } else {
        // DT364 B (0.3.219): a meal cooked from a draft (the plate's recipe not saved yet): Yes, save it takes Draft off that
        // recipe, so it is kept once
        const dr = f.recipeId ? p.state.meals.find((m) => m.id === f.recipeId && m.draft) : undefined;
        // what the cooked meal knows and the draft does not (Chef Mealan's kitchen, who made it, the herbs) joins the recipe
        const extra = !dr ? {} : Object.fromEntries((["kitchen", "byChef", "cooking", "stepsKitchen", "stepMarks", "moves", "stepParts", "way", "kind", "goodFor"] as const).filter((k) => f.meal[k] !== undefined && dr[k] === undefined).map((k) => [k, structuredClone(f.meal[k])]));
        if (dr) { p.setState((s0) => ({ ...s0, meals: s0.meals.map((m) => (m.id === dr.id ? { ...m, ...extra, draft: undefined, ...(makes ? { makes } : {}) } : m)), ...(s0.draftId === dr.id ? { draftId: undefined } : {}) })); p.notify(w("app.savedInMyRecipes")); }
        else {
          p.saveCardAsRecipe(f.id);
          // DT371 (0.4.5): a dish that makes several keeps the whole of it, as it was logged, even when I ate a portion of it
          const whole = structuredClone(f.meal.items.filter((i) => !i.optional)), wholeG = whole.reduce((n, i) => n + i.grams, 0);
          if (makes) p.setState((s0) => { const rid = s0.feedback.find((x) => x.id === f.id)?.recipeId; return rid ? { ...s0, meals: s0.meals.map((m) => (m.id === rid ? { ...m, makes, items: whole, portion: Math.round(wholeG / makes.n) } : m)) } : s0; });
        }
        // the plate's draft of the same dish has done its job once I kept it: it leaves My recipes, so the dish is there once
        p.setState((s0) => ({ ...s0, meals: s0.meals.filter((m) => !(m.draft && m.title === f.meal.title)), ...(s0.draftId && s0.meals.some((m) => m.id === s0.draftId && m.draft && m.title === f.meal.title) ? { draftId: undefined } : {}) }));
      }
    }
    if (after?.tried && f.ask?.tried) { const t = { kind: f.ask.tried.kind, what: f.ask.tried.what, result: after.tried }, rid = f.ask.tried.recipeId;
      p.setState((s0) => ({ ...s0, meals: s0.meals.map((m) => (m.id === rid ? { ...m, tried: [...(m.tried ?? []).filter((x) => !(x.kind === t.kind && x.what === t.what)), { ...t, at: now }] } : m)), feedback: s0.feedback.map((x) => (x.id === f.id ? { ...x, tried: t } : x)) })); }
    if (after?.made) { const md = after.made;
      p.setState((s0) => ({ ...s0, meals: s0.meals.map((m) => m.id !== md.recipeId || !m.makes ? m
        : md.always ? { ...m, makes: { ...m.makes, n: md.n }, portion: Math.round(m.items.reduce((k, i) => k + i.grams, 0) / md.n), batch: undefined }
        : { ...m, batch: { cooked: md.cooked, made: md.n, at: m.batch?.at ?? now } }) })); }
    // asked once: the meal lets go of what the questions needed
    if (f.ask) p.setState((s0) => ({ ...s0, feedback: s0.feedback.map((x) => { if (x.id !== f.id || !x.ask) return x; const { ask: _a, ...rest } = x; return rest; }) }));
  };
  if (bare && p && onChange) return (
    <section className="card past-meal pm-bare">
      <ChefAsks p={p} f={f} />
      <ChangeMeal f={f} noKeep r={f.ask?.recipe && !f.recipeId ? null : r} dayKcal={p.todayKcal ?? p.state.goals.calories ?? null} taken={p.state.meals.map((m) => m.title)} cancel={back}
        save={(ch, after) => { onChange(ch); afterSave(ch, after); back(); }} />
    </section>);
  return (
    <section className="card plan-day past-meal">
      <button type="button" className="link pm-back" onClick={back}>‹ {day}</button>
      <h3>{f.meal.title}</h3>
      <small className="pm-when">{when ?? <>{slot ? `${mealName(slot)}, ` : ""}{new Date(f.createdAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}</>}</small>
      {/* DT346.8b and DT346.8c (0.3.211): a meal in its day points at its recipe, or at the meal I saved; the meal is untouched */}
      {!recipe && p && r && <button type="button" className="link pm-recipe-link" onClick={() => p.openRecipePage(r.id)}>{hasSteps(r) ? w("pastmeal.hasRecipe", { title: r.title }) : w("pastmeal.savedAsMeal")}</button>}
      {big ? <PhotoShown className="pm-photo-wrap" imgClass="pm-photo" src={big} alt={w("plan.photoOf", { title: f.meal.title })} /> : <div className="pm-nophoto"><Picture src={null} /><small>{w("plan.noPhoto")}</small></div>}
      {all.length > 1 && <div className="pm-more">{all.map((src, i) => (
        <button type="button" key={i} className={`pm-thumb${i === at ? " on" : ""}`} aria-label={w("plan.photoN", { n: i + 1 })} aria-pressed={i === at} onClick={() => setAt(i)}><img src={src} alt="" /></button>
      ))}</div>}
      <div className="pm-nums">
        <span><b>{Math.round(a.calories ?? 0).toLocaleString()}</b> kcal</span>
        <span><b>{Math.round(a.protein ?? 0)} g</b> {w("plan.protein")}</span>
        <span><b>{pdText(density(a.protein ?? 0, a.calories ?? 0))}</b></span>
      </div>
      {mode === "change" && onChange ? <ChangeMeal f={f} r={f.ask?.recipe && !f.recipeId ? null /* a dish that is no recipe yet, whatever recipe shares its name */ : r} dayKcal={p ? p.todayKcal ?? p.state.goals.calories ?? null : null} taken={p ? p.state.meals.map((m) => m.title) : []} cancel={() => (start ? back() : setMode("view"))} save={(ch, after) => {
          onChange(ch); afterSave(ch, after);
          setMode("view"); back(); }} /> : <>
      <div className="pm-foods">{f.meal.items.map((it) => <div key={it.id} className="pm-food"><span>{it.food.name}</span>{!f.gave && <b>{Math.round(it.grams)} g</b>}</div>)}</div>
      {p && !actions && <ChefAsks p={p} f={f} />}
      {words && f.notes?.trim() && <p className="pm-words"><b>{w("yourcooks.yourWords")}</b> {f.notes.trim()}</p>}
      {actions ? actions(all[at] ?? null) : <div className="button-row pm-actions">
        <button type="button" className="pill pill-small pill-primary pm-again" onClick={again}>{/* DT346.8 (0.3.210; Coach Milan 14:58): Prepare it when the recipe has steps, else the Plate again */}{r && hasSteps(r) ? w("plan.cookAgain") : w("plan.onThePlateAgain")}</button>
        {!r && <button type="button" className="pill pill-small pm-save" onClick={() => { p?.saveCardAsRecipe(f.id); }}>{w("today.saveInMyRecipes")}</button>}
      </div>}
      {!actions && !r && mode !== "replace" && <small className="muted pm-copy-line">{w("pastmeal.copyLine")}</small>}
      {!actions && mode === "replace" && <div className="warn-box pm-replace" role="alertdialog" aria-label={w("plan.onThePlateAgain")}>
        <b>{wn("pastmeal.replaceAsk", held.length, { foods: held.map((i) => i.food.name).join(", "), title: f.meal.title })}</b>
        <div className="button-row"><button type="button" className="pill pill-small pm-replace-no" onClick={() => setMode("view")}>{w("pastmeal.keepMyPlate")}</button>
          <button type="button" className="pill pill-small pill-primary pm-replace-yes" onClick={put}>{wn("pastmeal.replaceThem", held.length)}</button></div>
      </div>}
      {(onChange || onDelete) && <div className="pm-edit">
        {onChange && <button type="button" className="pill pill-primary pill-wide pm-change" onClick={() => setMode("change")}>{w("pastmeal.changeIt")}</button>}
        {onDelete && (mode === "sure"
          ? <><button type="button" className="pill pill-wide pill-danger pm-sure" onClick={onDelete}>{w("pastmeal.sureDelete")}</button>
              <button type="button" className="link pm-keep" onClick={() => setMode("view")}>{w("pastmeal.keepIt")}</button>
              <small className="muted">{w("pastmeal.deleteWhy", { date: dateText(new Date(f.createdAt), { weekday: "long", day: "numeric", month: "long" }) })}</small></>
          : <button type="button" className="pill pill-wide pill-danger-line pm-delete" onClick={() => setMode("sure")}>{w("pastmeal.deleteThisMeal")}</button>)}
      </div>}
      </>}
    </section>
  );
}

// DT284 v5 (0.3.140): after Save changes, back where you came from; no Change it again on the same screen
// DT284: Change this meal. How much, how it was, your words, the photo; saved into the same meal at its own time
const TASTES = ["DaaM good", "Good", "Not really"];
// DT312.14 (Coach Milan 27 November 2026, 19:17): what the Eat page asked moves here as it was: how many portions of the batch,
// the recipe question for a changed copy of a recipe for one plate, and Save in My recipes with It makes more than one
export type MealAfter = { recipe?: { choice: "update" | "new" | "only"; name: string }; keep?: { makes: number | null; unit: string; drinkIn: boolean }; tried?: "yes" | "ok" | "no"; made?: { recipeId: string; cooked: number; n: number; always: boolean } };
const BIG_MEAL = 2000;
function ChangeMeal({ f, r, save, cancel, taken = [], dayKcal = null, noKeep = false }: { noKeep?: boolean; f: Feedback; r: Meal | null; save: (ch: CardChange, after?: MealAfter) => void; cancel: () => void; taken?: string[]; dayKcal?: number | null }) {
  // the batch this meal came from, when the cooking made the whole recipe (R25): cooked for 6 of the recipe's 8 makes 6, and
  // counting them can say 7 (DT81). Otherwise the recipe's own number. One piece is then its share of the recipe's foods.
  const mk = f.ask?.made && r?.makes && r.id === f.ask.made.recipeId ? f.ask.made : null;
  const [madeN, setMadeN] = useState(mk?.n ?? 0), [always, setAlways] = useState(false);
  const recipeN = r?.makes?.n && r.makes.n >= 2 ? r.makes.n : 0;
  // DT386 (0.4.21): a meal I changed for myself is not counted in pieces: that would put the recipe's foods in the place of mine
  const batchN = recipeN && !f.own ? (mk ? madeN : recipeN) : 0;
  const onePiece = recipeN && batchN ? (mk ? mk.cooked / recipeN : 1) / batchN : 0;
  // DT243: a recipe's own unit (sarmas) stays as written; portions are the app's words
  const ownUnit = r?.makes?.unit && r.makes.unit !== "portions" ? r.makes.unit : null;
  const wholeG = r ? r.items.reduce((a, i) => a + (i.grams || 0), 0) : 0, loggedG = f.meal.items.reduce((a, i) => a + (i.grams || 0), 0);
  const [ateN, setAteN] = useState(() => (batchN && wholeG > 0 ? Math.max(1, Math.min(batchN, Math.round(loggedG / (wholeG * onePiece)))) : 1));
  const ateItems = batchN && r ? r.items.map((i) => ({ ...i, id: uid(), grams: i.grams * ateN * onePiece })) : null;
  const ateT = ateItems ? aggregate(ateItems) : null;
  const changedFrom = r && !batchN && (!f.recipeId || (f.own && !recipeN)) && r.items.some((b) => f.meal.items.some((i) => i.food.id === b.food.id)) && !sameFoods(r.items, f.meal.items) ? r : null;
  const [choice, setChoice] = useState<"update" | "new" | "only">("only");
  const [newName, setNewName] = useState(() => (changedFrom ? newNameFor(changedFrom.title, changedFrom.items, f.meal.items, taken) : ""));
  const [keepIt, setKeepIt] = useState(false), [makesOpen, setMakesOpen] = useState(false), [makesN, setMakesN] = useState("2"), [makesUnit, setMakesUnit] = useState(""), [drinkIn, setDrinkIn] = useState(false);
  const [tried, setTried] = useState<"yes" | "ok" | "no" | null>(null);
  // DT81: a dish from scratch that makes several: you ate all of it, or one of what it makes
  const [ateOne, setAteOne] = useState(false);
  // R25: several pieces of a batch that come to over 2,000 kcal, or over the whole day, are asked about once; nothing is blocked
  const [bigAsk, setBigAsk] = useState(false);
  // B176: the count of what the recipe made opens on Change
  const [madeOpen, setMadeOpen] = useState(false);
  // Save in My recipes: a dish that is no recipe yet. A dish Chef Mealan changed is kept as the whole recipe it is now.
  const keepAsk = f.ask?.recipe && !f.recipeId ? f.ask.recipe : null, changedDish = keepAsk && f.ask?.changed ? keepAsk : null;
  // DT401 (0.4.28): a meal opened from Recipes is there already, so nothing asks to save it
  const canKeep = !!keepAsk || (!r && !noKeep);
  // DT371 (0.4.5): a plate eaten with the pencil has no cook, so nothing set ask.recipe. The meal as logged is the whole dish,
  // so All of it or A portion is still asked when it makes more than one, as after a cook.
  const wholeDish = keepAsk ?? (!r && !f.recipeId ? f.meal : null);
  const choices = amountChoices(f, r);
  const [amount, setAmount] = useState<string>("logged");
  const [taste, setTaste] = useState(f.taste || "");
  const [notes, setNotes] = useState(f.notes || "");
  const [photo, setPhoto] = useState<string | undefined>(f.photo);
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const label = (c: (typeof choices)[number]) => c.key === "half" ? w("yourcooks.halfAPortion", { g: c.grams }) : c.key === "one" ? w("yourcooks.onePortion", { g: c.grams })
    : c.key === "halfOf" ? w("pastmeal.halfOfIt", { g: c.grams }) : w("pastmeal.asLogged", { g: c.grams });
  const pick = async (x: File | undefined) => {
    if (!x) return; setBusy(true);
    try { const raw = await new Promise<string>((res, rej) => { const rd = new FileReader(); rd.onload = () => res(String(rd.result)); rd.onerror = () => rej(rd.error); rd.readAsDataURL(x); });
      setPhoto(await resizeImageBase64(raw, 1080, 1080).catch(() => raw)); } finally { setBusy(false); }
  };
  const pieceWord = (n: number) => (ownUnit ? `${n} ${n === 1 ? ownUnit.replace(/s$/, "") : ownUnit}` : wn("plate.portionsN", n));
  const done = (bigOk = false) => {
    const c = choices.find((x) => x.key === amount);
    const ateKcal = ateT?.calories ?? 0;
    if (!bigOk && ateItems && ateN > 1 && (ateKcal > BIG_MEAL || (dayKcal !== null && ateKcal > dayKcal))) { setBigAsk(true); return; }
    const nMakes = canKeep && keepIt && makesOpen && !changedDish ? Math.max(2, Math.min(100, Math.round(Number(makesN) || 2))) : 0;
    const amt = nMakes && ateOne && wholeDish ? { items: wholeDish.items.map((i) => ({ ...i, id: uid(), grams: i.grams / nMakes })) } : ateItems ? (Math.abs(ateItems.reduce((a, i) => a + i.grams, 0) - loggedG) >= 1 ? { items: ateItems } : {}) : c && c.key !== "logged" ? { items: c.items } : {};
    save({ ...amt, taste, notes: notes.trim(), ...(photo !== f.photo && photo ? { photo } : {}) },
      { ...(changedFrom ? { recipe: { choice, name: newName.trim() || `${changedFrom.title}, changed` } } : {}),
        ...(canKeep && keepIt ? { keep: { makes: makesOpen && !changedDish ? Math.max(2, Math.min(100, Math.round(Number(makesN) || 2))) : null, unit: makesUnit, drinkIn } } : {}),
        ...(tried ? { tried } : {}), ...(mk && (madeN !== mk.n || always) ? { made: { recipeId: mk.recipeId, cooked: mk.cooked, n: madeN, always } } : {}) });
  };
  return (
    <div className="pm-form">
      <b className="pm-form-title">{f.taste ? w("pastmeal.changeThisMeal") : w("make.howWasIt")}</b>
      <small className="muted">{w("pastmeal.sameMealSameTime")}</small>
      <b>{w("pastmeal.howMuch")}</b>
      {batchN && r ? (<div className="pm-portions" role="group" aria-label={w("make.howManyDidYouEat")}>
        {/* B176 (0.3.209, board B176.2c and 2d; Coach Milan 30 November 09:01 and 09:03): the page asks once, in its heading.
            One counter, labelled I ate; under it what the recipe made, as a line with Change. Change opens the second counter
            in that line's place, labelled The recipe made. Chef Mealan's sentence, which asked again, is not on this page. */}
        <div className="pm-count pm-ate"><span className="pm-count-label">{w("pastmeal.iAte")}</span><button type="button" className="pill pill-small" aria-label={w("make.oneLess")} disabled={ateN <= 1} onClick={() => { setAteN((k) => Math.max(1, k - 1)); setBigAsk(false); }}>−</button>
          <b>{ateN}</b><span>{ownUnit ? (ateN === 1 ? ownUnit.replace(/s$/, "") : ownUnit) : ateN === 1 ? w("plate.portionWord") : w("plate.portionsWord")}</span>
          <button type="button" className="pill pill-small" aria-label={w("make.oneMore")} disabled={ateN >= batchN} onClick={() => { setAteN((k) => Math.min(batchN, k + 1)); setBigAsk(false); }}>+</button>
          </div>
        {mk && madeOpen
          ? <div className="pm-count pm-made" role="group" aria-label={w("make.howManyItMade")}>
              <span className="pm-count-label pm-made-label">{w("pastmeal.recipeMade")}</span>
              <button type="button" className="pill pill-small" aria-label={w("make.itMadeOneLess")} disabled={madeN <= 2} onClick={() => { setMadeN(madeN - 1); setAteN((k) => Math.min(k, madeN - 1)); }}>−</button>
              <b aria-live="polite">{madeN}</b><span>{ownUnit ?? w("plate.portionsWord")}</span>
              <button type="button" className="pill pill-small" aria-label={w("make.itMadeOneMore")} onClick={() => setMadeN(madeN + 1)}>+</button>
            </div>
          : <div className="pm-made-line"><span>{w("pastmeal.ofMade", { count: pieceWord(batchN) })}</span>{mk && <>{" · "}<button type="button" className="link pm-made-open" onClick={() => setMadeOpen(true)}>{w("pastmeal.changeMade")}</button></>}</div>}
        {mk && madeN !== mk.cooked && mk.cooked === recipeN && <button type="button" className={`choice ${always ? "on" : ""}`} aria-pressed={always} onClick={() => setAlways(!always)}>{w("make.alwaysMakes", { n: madeN })}</button>}
        {ateT && <small className="pm-ate-kcal">{w("today.kcalProtein", { kcal: fmt(ateT.calories ?? 0, 0), protein: fmt(ateT.protein ?? 0, 0) })} · {pdText(density(ateT.protein, ateT.calories))}</small>}
        {batchN - ateN > 0 && <small className="eat-left">{wn("make.leftToEat", batchN - ateN, { count: pieceWord(batchN - ateN) })}</small>}
        {bigAsk && ateT && (
          <section className="card big-ask" role="alertdialog" aria-label={w("make.aBigMeal")}>
            <b>{w("make.kcalInOneMeal", { kcal: fmt(ateT.calories ?? 0, 0) })}</b>
            <small>{dayKcal && (ateT.calories ?? 0) > dayKcal ? w("make.moreThanDay", { kcal: fmt(dayKcal, 0) }) : w("make.thatIsALotFor")} {w("make.ifYouAteN", { what: ateN === batchN ? w("make.allNLow", { n: batchN }) : pieceWord(ateN) })}</small>
            <div className="button-row">
              <button type="button" className="pill pill-small" onClick={() => { setBigAsk(false); done(true); }}>{ateN === batchN ? w("make.yesAllN", { n: batchN }) : w("make.yesIAteIt")}</button>
              <button type="button" className="pill pill-small pill-primary" onClick={() => setBigAsk(false)}>{w("make.howManyIAte")}</button>
            </div>
          </section>)}
      </div>)
      : <div className="pm-chips">{choices.map((c) => <button key={c.key} type="button" className={`choice${amount === c.key ? " on" : ""}`} aria-pressed={amount === c.key} onClick={() => setAmount(c.key)}>{label(c)}</button>)}</div>}
      <b>{w("pastmeal.howWasIt")}</b>
      <div className="pm-chips">{TASTES.map((t) => <button key={t} type="button" className={`choice${taste === t ? " on" : ""}`} aria-pressed={taste === t} onClick={() => setTaste(taste === t ? "" : t)}>{tasteWord(t)}</button>)}</div>
      <label className="pm-notes"><b>{w("pastmeal.yourWords")}</b><textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} /></label>
      <b>{w("pastmeal.photo")}</b>
      <div className="pm-photo-row">
        {photo && <img src={photo} alt="" />}
        <button type="button" className="pill pill-small" disabled={busy} onClick={() => file.current?.click()}>{photo ? w("pastmeal.changeThePhoto") : w("pastmeal.addAPhoto")}</button>
        <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const x = e.target.files?.[0]; e.target.value = ""; void pick(x); }} />
      </div>
      {changedFrom && (<section className="card save-recipe changed-ask pm-recipe" aria-label={w("make.changedFromYourRecipe")}>
        <div className="card-top"><span>{w("plate.changedFromRecipe", { title: changedFrom.title })}</span></div>
        <small>{diffLine(changedFrom.items, f.meal.items)}.</small>
        <div className="reasons">
          <button type="button" className={`choice ${choice === "update" ? "on" : ""}`} aria-pressed={choice === "update"} onClick={() => setChoice("update")}>{w("make.updateMyRecipe")}</button>
          <button type="button" className={`choice ${choice === "new" ? "on" : ""}`} aria-pressed={choice === "new"} onClick={() => setChoice("new")}>{w("make.saveAsANewRecipe")}</button>
          <button type="button" className={`choice ${choice === "only" ? "on" : ""}`} aria-pressed={choice === "only"} onClick={() => setChoice("only")}>{w("make.onlyThisTime")}</button>
        </div>
        {choice === "new" && <label className="field"><span>{w("make.itsName")}</span><input value={newName} onChange={(e) => setNewName(e.target.value)} /></label>}
        <small>{w(choice === "update" ? "make.changesDaysFollow" : choice === "new" ? "make.staysAsItWas" : "make.staysCardKeeps", { title: changedFrom.title })}</small>
      </section>)}
      {f.ask?.tried && (<section className="card save-recipe pm-recipe pm-tried">
        <ChefLine text={say("didTryWork", f.ask.tried.kind === "change" ? "change" : "side")} />
        <small>{w("make.tryWhat", { what: f.ask.tried.what })}</small>
        <div className="reasons">
          {([["yes", w("make.itWorked")], ["ok", w("make.itWasOk")], ["no", w("make.itDidnTWork")]] as const).map(([k, l]) => <button key={k} type="button" className={`choice ${tried === k ? "on" : ""}`} aria-pressed={tried === k} onClick={() => setTried(tried === k ? null : k)}>{l}</button>)}
        </div>
      </section>)}
      {canKeep && (<section className="card save-recipe pm-recipe pm-keep" aria-label={changedDish ? w("make.saveYourChangedDish") : w("make.saveInMyRecipes")}>
        <div className="card-top"><span>{changedDish ? w("make.saveYourChangedDish") : w("make.saveInMyRecipes")}</span></div>
        {changedDish
          ? <small>{wx(changedDish.makes ? (changedDish.source?.steps?.length ? "make.changedSaveNOrig" : "make.changedSaveN") : changedDish.source?.steps?.length ? "make.changedSaveOrig" : "make.changedSave", { name: <b>{changedDish.title}</b>, count: changedDish.makes ? (changedDish.makes.unit !== "portions" ? countOf(changedDish.makes.n, changedDish.makes.unit) : wn("plate.portionsN", changedDish.makes.n)) : "", what: w(changedDish.steps?.length ? "make.stepsForChange" : "make.itsFoodsGrams"), from: `${changedDish.basedOn?.title ?? ""}${changedDish.source?.name ? `, ${changedDish.source.name}` : ""}` })}</small>
          : <small>{w("make.keepsTheFoodsTheGrams")}</small>}
        <div className="reasons">
          <button type="button" className={`choice ${keepIt ? "on" : ""}`} aria-pressed={keepIt} onClick={() => setKeepIt(true)}>{w("make.yesSaveIt")}</button>
          <button type="button" className={`choice ${!keepIt ? "on" : ""}`} aria-pressed={!keepIt} onClick={() => setKeepIt(false)}>{w("make.notThisOne")}</button>
        </div>
        {/* DT206 (0.3.48): a drink on the plate is asked about before it goes into the recipe */}
        {keepIt && !changedDish && !!f.ask?.drinks?.length && (
          <div className="rq-drink" role="group" aria-label={w("make.theDrinkAndTheRecipe")}>
            <small>{w("make.isADrink", { drink: f.ask.drinks.reduce((a, b) => (a ? w("gates.and", { a, b }) : b), "") })}</small>
            <div className="reasons">
              <button type="button" className={`choice ${!drinkIn ? "on" : ""}`} aria-pressed={!drinkIn} onClick={() => setDrinkIn(false)}>{w("make.leaveItOut")}</button>
              <button type="button" className={`choice ${drinkIn ? "on" : ""}`} aria-pressed={drinkIn} onClick={() => setDrinkIn(true)}>{w("make.keepItIn")}</button>
            </div>
          </div>)}
        {/* DT81: a recipe made from scratch gets its number here: It makes 10 sarmas */}
        {keepIt && !changedDish && (makesOpen
          ? <div className="rq-makes pm-makes" role="group" aria-label={w("make.whatItMakes")}>
              <small>{w("make.itMakes")}</small>
              <input inputMode="numeric" aria-label={w("make.howManyItMakes")} value={makesN} onChange={(e) => setMakesN(e.target.value.replace(/[^0-9]/g, "").slice(0, 3))} />
              <input aria-label={w("make.ofWhat")} placeholder={w("plate.portionsWord")} value={makesUnit} maxLength={24} onChange={(e) => setMakesUnit(e.target.value)} />
              {wholeDish && <div className="reasons">
                <button type="button" className={`choice ${!ateOne ? "on" : ""}`} aria-pressed={!ateOne} onClick={() => setAteOne(false)}>{w("make.allOfIt")}</button>
                <button type="button" className={`choice ${ateOne ? "on" : ""}`} aria-pressed={ateOne} onClick={() => setAteOne(true)}>{w("make.aPortion")}</button>
              </div>}
            </div>
          : <button type="button" className="link" onClick={() => setMakesOpen(true)}>{w("make.itMakesMoreThanOne")}</button>)}
      </section>)}
      <button type="button" className="pill pill-primary pill-wide pm-save-changes" disabled={busy} onClick={() => done()}>{f.taste ? w("pastmeal.saveChanges") : w("make.save")}</button>
      <button type="button" className="link pm-cancel" onClick={cancel}>{w("pastmeal.cancel")}</button>
    </div>
  );
}

// DT373 (0.4.7, board Stories325, DT373.3c; AC6; finding F16): the Chef's question after a meal stands on the meal it is
// about, with Answer, from 30 minutes after it was eaten (or at once, when Go on asked for it). The words are F16's: How do
// you feel after it? The answer and its time are kept as before (setCarry), with the meal's moment. Answered, the meal says
// You felt, with Change. Moved here from Today with it: the photo ask of a drawn cover, and Share with my coach.
// which meal a meal was, as Today said it: its slot, the meal it was logged as, else the meal nearest its time within two
// hours, else a snack (R20: the moment is kept with the answer)
function whichMeal(p: AppApi, f: Feedback): string {
  if (f.slot?.name) return f.slot.name;
  if (f.which) return f.which;
  const d = new Date(f.createdAt), t = d.getHours() * 60 + d.getMinutes();
  const slots = slotsOn(lifestyleOf(p.personal), p.personal.timesOn, ymd(d));
  return slots.filter((x) => 120 >= Math.abs(t - toMin(x.time))).sort((x, y) => Math.abs(t - toMin(x.time)) - Math.abs(t - toMin(y.time)))[0]?.name ?? "Snack";
}
function ChefAsks({ p, f }: { p: AppApi; f: Feedback }) {
  const [open, setOpen] = useState(false), [changing, setChanging] = useState(false), [shareOpen, setShareOpen] = useState(false);
  const r = recipeOfEaten(f, p.state.meals);
  const due = Date.now() - new Date(f.createdAt).getTime() >= 30 * 60_000 || (p.carryNow?.id === f.id);
  const moment = () => { const d = new Date(f.createdAt), dp = dayFor(p.personal, d)?.day ?? getDay(p.personal, d).plan ?? null, tw = trainingWhen(dp);
    return momentOf(whichMeal(p, f), d, dp ? { kind: dp.kind, time: tw && tw.sort !== "23:59" ? tw.sort : null } : null); };
  const answer = (k: CarryHow) => { p.setCarry(f.id, k, moment()); setOpen(false); setChanging(false); };
  const ask = f.status === "eaten" && ((!f.carry && due) || changing);
  return (<>
    {ask && <div className="pm-chef-ask carry-in" data-carry={f.id} role="group" aria-label={w("today.howCarry", { title: f.meal.title })}>
      <div className="pm-chef-row">
        <span className="pm-chef-mark" aria-hidden="true"><Mark size={26} /></span>
        <span className="pm-chef-text"><small>{w("pastmeal.chefAsks")}</small><b>{w("pastmeal.howFeel")}</b></span>
        {!(open || changing) && <button type="button" className="pill pill-primary pm-answer" onClick={() => setOpen(true)}>{w("cardanswer.answer")} ›</button>}
      </div>
      {(open || changing) && <div className="carry-acts">{(["light", "fine", "heavy"] as const).map((k) => (
        <button key={k} type="button" className={`choice${f.carry?.how === k ? " on" : ""}`} onClick={() => answer(k)}>{CARRY_WORDS[k]}</button>))}</div>}
      {p.state.cook?.cardId === f.id && <small className="muted carry-closes">{w("today.yourAnswerClosesTheCook")}</small>}
    </div>}
    {!ask && f.carry && <small className="carry-in carry-done">{w("today.carriedYou")} <b>{CARRY_WORDS[f.carry.how]}</b> · <button type="button" className="link in-inline" onClick={() => setChanging(true)}>{w("today.change")}</button></small>}
    <CoverAsk f={f} recipe={r} p={p} />
    {p.profile.coachId && <div className="button-row log-actions pm-share">
      {f.shared ? <span className="pill pill-small pill-done"><Check size={14} /> {w("today.shared")}</span>
        : shareOpen ? <>{([["look", w("today.lookAtThis")], ["ok", w("today.wasThisOk")], ["help", w("today.helpMeNextTime")]] as const).map(([k, l]) => (
            <button key={k} type="button" className="pill pill-small" onClick={() => { p.shareCard(f.id, k); setShareOpen(false); }}>{l}</button>))}<button type="button" className="link" onClick={() => setShareOpen(false)}>{w("today.cancel")}</button></>
        : <button type="button" className="pill pill-small" onClick={() => setShareOpen(true)}>{w("today.shareWith", { coach: p.coachLabel })}</button>}
    </div>}
  </>);
}

// The photo ask (0.2.11, canvas board CO, CO1b and CO1c): you eat a recipe whose cover is drawn, and the card asks once, while
// the plate is in front of you. Not now ends it for this meal. With a photo: Use as cover, or Keep it just for me; a plate
// photo becomes the cover only when you say so.
function CoverAsk({ f, recipe, p }: { f: Feedback; recipe: Meal | null; p: AppApi }) {
  const [busy, setBusy] = useState(false);
  if (!recipe || f.status !== "eaten" || f.coverAsk || !coverIsDrawn(recipe) || ownPhotosOf(recipe).length) return null;
  if (f.photo) return (
    <div className="cover-ask">
      <small className="cover-ask-q">{w("today.useAsCoverOf", { title: recipe.title })}</small>
      <div className="button-row">
        <button className="pill pill-small pill-primary" onClick={() => p.useCardAsCover(f.id, recipe.id)}>{w("today.useAsCover")}</button>
        <button className="pill pill-small" onClick={() => p.setCoverAsk(f.id, "kept")}>{w("today.keepItJustForMe")}</button>
      </div>
      <small className="muted">{w("today.justForYouItStays")}</small>
    </div>
  );
  const take = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      const raw = await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(r.error); r.readAsDataURL(file); });
      p.setCardPhoto(f.id, await resizeImageBase64(raw, 1080, 1080).catch(() => raw));
    } finally { setBusy(false); }
  };
  return (
    <div className="cover-ask">
      <div className="cover-ask-row"><img src={recipePhotosOf(recipe)[0]} alt="" /><small className="cover-ask-q">{w("today.coverByChef")}</small></div>
      <div className="button-row">
        <label className={`pill pill-small pill-primary${busy ? " disabled" : ""}`}>{w("today.takeAPhoto")}<input type="file" accept="image/*" capture="environment" hidden onChange={(e) => { const x = e.target.files?.[0]; e.target.value = ""; void take(x); }} /></label>
        <button className="link" onClick={() => p.setCoverAsk(f.id, "later")}>{w("today.notNow")}</button>
      </div>
    </div>
  );
}

