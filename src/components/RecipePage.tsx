import { PhotoAdd, PhotoShown } from "./Photo";
import { PastMeal } from "./PastMeal";
import { tasteWord } from "./YourCooks";
import { StepPicWide, StepPicSheet, StepPhotosPlace, StepPlayer, CoverVideo } from "./StepPics";
import { w, wn, dec, wordV, dateText, mealV, mealName } from "../words";
import { fromMeal, getPlanned } from "../planned";
import { suitsOf, MEAL_KINDS, type MealKind } from "../mealFit";
import { hasSteps, kindWord, kitchenMark, markWord, markLine } from "../recipeMark";
import { YourCooks, EatLog, cookPhotosFor } from "./YourCooks";
import { followed as followMeal, whenAll, getRecipeAsk, setRecipeAsk } from "../recipeChange";
import { stepPicOf, stepPicsOf, setStepPic, addStepPic, removeStepPic, firstStepPic, allStepPics, galleryOf, placePhoto, makeCover, deletePhoto, setPhotoBy, MAX_GALLERY } from "../photos";
import { ThinkingCard } from "./ThinkingCard";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { cookName, weighLine, aroundV } from "../cookWords";
import { tempsIn } from "../units";
import { Camera, ChevronLeft } from "lucide-react";
import type { Feedback, Food, Ingredient, Meal, StepMark } from "../pilot";
import { aggregate, density, sizedFor } from "../pilot";
import { fmt, pdText, pdVal } from "../ui";
import { PlanIt } from "./PlanIt";
import { servingChips, stepping } from "../servings";
import { recipePhotosOf, withRecipePhotos } from "../photos";
import { resizeImageBase64 } from "../utils/image";
import { useBack, recipePath } from "../back";
import { countedLine } from "../frying";
import { log } from "../log";
import { ConfirmButton } from "./Confirm";
import { cardPhotosOf, MAX_RECIPE_PHOTOS } from "./RecipePhotos";
import type { Published } from "./PublishSheet";
import { CountAmount, isCounted } from "./CountAmount";
import { countOf, countWord, howMany, KINDS } from "../counted";
import { OriginalSteps, StepsHint } from "./StepsView";
import { foodNames, diffFoods, diffLine } from "../stepsState";
// DT256: the recipe's own steps are the original's, word for word
const sameSteps = (a: string[], b: string[]) => a.length === b.length && a.every((x, k) => x === b[k]);
import { stepParts } from "../steps";
import { coverIsDrawn, isDrawnPhoto, TEST_MODELS } from "../covers";
import { sig } from "../photos";
import { CHEF_NAME } from "./Mark";
import { partsOf, byParts } from "../parts";
import { NutritionCard } from "./NutritionCard";
import { iconFor } from "../icons";
import { CarryBlock } from "./CarryBlock";
import { portionsIn } from "../pilot";
import { forGoal } from "../portions";
import { chefCount } from "../recipeBuilder";
import { unitWord, unitV, partName, partLowV, ONE } from "../recipeWords";

// The recipe's own page in the app (0.2.5+r11, canvas board S3, R8 to R11, approved 12 October 2026). Photos first: the
// cover large, every photo with × to delete, ‹ › to move the picked one (first place is the cover), Add. Then the name
// (tap to rename), the numbers, the foods, the steps. Make it cooks it now: the recipe goes on the Plate and stays as it
// is. Edit recipe changes the recipe itself, on this page. On chefmealan.com: where the recipe is, See live page and
// Change live page. Delete recipe at the end.
export type PubState = "draft" | "live" | "waiting" | "back" | "down" | null;
// DT276 step 3: how many photos one pick takes
const MAX_STEP_PICK = 12;
const read = (f: File) => new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(r.error); r.readAsDataURL(f); });
// a line of its own as a value in another line, in that line's language (or null, and the whole line stays English)

export function RecipePage({ slotChange = null, mealKcal = null, onEdit = null, fromDish = null, onSaveNew, onCardChange, onCardDelete, meal, cards, foods, cook, state, pub, approver, direct, unpublished = [], onPatch, onRename, onMakeIt, onCookIt = null, beforeSteps = null, atStart = null, makeAs = null, onPublish, onDelete, close, draft, membersPanel, tryPhoto, picture, top, landing, coverToday, openOriginal, originalFoods, pdRef, fitPd, rates, backLabel, plannedLine, plannedCount, saved = null, plan = null, planBlock = null, onBuilder = null }: {
  plan?: import("./PlanIt").PlanApi | null;
  // DT385 (0.4.20, board Stories340; AC10, AC17, AC18): the Plate's own Plan block over the PD card; Recipe builder opened from the
  // page: Add steps › (the first step open) and Add a photo (the small box open). A recipe's page only shows and uses the recipe
  planBlock?: ReactNode;
  // DT386 (0.4.21, AC8): opened from a slot: this meal onto the Plate, for that meal only
  slotChange?: { label: string; hint: string; go: () => void } | null;
  onBuilder?: ((o: { step?: boolean; box?: boolean }) => void) | null;
  // DT227 (0.3.61, board Stories167): a draft of this recipe saved for later on the Plate
  saved?: { sub: string; go: () => void } | null;
  // B160 (0.3.187): Save as a new recipe from Edit recipe: the changes become a new recipe, this one stays as it is
  onSaveNew?: (m: Pick<Meal, "items" | "makes" | "portion" | "steps" | "optional">) => void;
  // DT366 (0.4.10, board Stories328): Edit recipe and Write my own open the Plate as Recipe builder, by its edit door
  onEdit?: (() => void) | null;
  // DT284 (0.3.138): a past meal of this recipe changed in place, or deleted
  onCardChange?: (id: string, ch: import("../pastMeal").CardChange) => void; onCardDelete?: (id: string) => void;
  // DT81: how many of its pieces the plan takes from today, for Cook it's suggestion
  plannedCount?: number;
  // DT79: what the plan takes of this batch, 8 sarmas: 3 on Monday lunch, 1 left
  plannedLine?: string | null;
  // R19 (0.2.47): opened from Today or Plan, the way back says so
  backLabel?: string;
  // 0.2.18 (canvas board IM, IM11, IM11b): Draw a picture, with the day's count; none without the AI
  picture?: { count: { used: number; limit: number } | null; drawing: boolean; draw: () => void; refresh: () => void } | null;
  // 0.2.11 (canvas board CO, CO4, CO4b): For members, on a recipe of yours
  membersPanel?: React.ReactNode;
  // 0.2.13: a realistic photo to try against the drawing; the owner only, on the preview
  tryPhoto?: ((model: string) => Promise<string>) | null;
  // 0.2.10 (canvas board CH, CH5): Chef Mealan drafts the steps; none without the AI
  draft?: (() => Promise<{ ok: true; steps: string[]; marks?: StepMark[]; kitchen?: string; parts?: string[]; moves?: import("../pilot").StepMoves } | { ok: false; why: string; cannot?: boolean }>) | null;
  meal: Meal; cards: Feedback[]; foods: Food[]; cook: boolean; state: PubState; pub: Published | null; approver: string; direct: boolean; unpublished?: string[];
  onPatch: (patch: Partial<Meal>) => void; onRename: (title: string) => void; onMakeIt: () => void; onCookIt?: ((m?: Meal) => void) | null;
  // DT149 (0.2.130): opened from a meal of another day on Plan, Make it is Change it on the Plate, with its own line
  makeAs?: { label: string; hint: string } | null; onPublish: (now?: boolean) => void; onDelete: ReactNode; close: () => void;
  // IM23c (0.2.23): one line for today after How was it; the recipe a changed dish was adapted from
  top?: ReactNode; openOriginal?: (() => void) | null;
  // DT250 (0.3.99): the recipe's language, over its steps; and Start cooking's question, which takes the button's place
  beforeSteps?: ReactNode; atStart?: ReactNode;
  // DT84 and DT85: the Made today card, under the photos; and whether the cover is the photo from the meal just made
  landing?: ReactNode; coverToday?: boolean;
  // RP1b (0.2.25): the foods the original steps were written for, so the page can say what differs
  originalFoods?: string[] | null;
  // RP2 (0.2.25): the readout above the Nutrition table, against your target
  pdRef?: number | null; fitPd?: (pd: number | null) => string; rates?: import("../letters").Rates | null;
  // DT376 (0.4.12): a full meal of my day, in kcal, for the line For your goal
  mealKcal?: number | null;
  // DT346.6c: the line of origin of a recipe made from a dish of My meals; a tap opens the dish
  fromDish?: { label: string; open: () => void } | null;
}) {
  // R8 (0.2.31): the page has its own address while it is open; Back goes to the list
  useBack(true, close, recipePath(meal.id));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { picture?.refresh(); }, [meal.id]);
  useEffect(() => { try { window.scrollTo(0, 0); document.querySelector("main")?.scrollTo?.(0, 0); } catch { /* nothing to scroll */ } }, [meal.id]);
  // ---- photos (R8, R9) ----
  const list = recipePhotosOf(meal);
  // DT280 (0.3.132, board Stories207; Coach Milan 11 November 18:12, Go): one gallery, every photo of the recipe; the cover is
  // chosen in it and nowhere else. A tap picks a photo; under the row: Make it the cover, On step, Delete this photo
  const gal = galleryOf(meal);
  const [picked, setPicked] = useState<string | null>(null);
  const [cookAtId, setCookAt] = useState<Feedback | null>(null);
  // DT284 v5: the meal just changed, marked in Every time you ate it
  const [changedId, setChangedId] = useState<string | null>(null);
  // B160 (0.3.187, board Stories287): the recipe's foods changed after meals were logged from it today or yesterday: asked once
  // for all of them; a change from the Plate's Update my recipe waits here (patch null: the recipe is already changed)
  const [ask, setAsk] = useState<{ patch: Partial<Meal> | null; meals: Feedback[]; before: Ingredient[]; after: Ingredient[] } | null>(() => {
    const a = getRecipeAsk(); if (!a || a.recipeId !== meal.id) return null;
    const ms = cards.filter((f) => a.ids.includes(f.id)); if (!ms.length) { setRecipeAsk(null); return null; }
    return { patch: null, meals: ms, before: a.before, after: meal.items };
  });
  const [savedLine, setSavedLine] = useState<string | null>(null);
  // DT346.7c (0.3.210): a meal saved with its first steps is a recipe now, and the page says so once
  const [became, setBecame] = useState(false);
  // DT284: the cook as it is now, so a change shows at once; gone when deleted
  const cookAt = cookAtId ? cards.find((c) => c.id === cookAtId.id) ?? null : null;
  useEffect(() => { if (cookAtId) try { window.scrollTo(0, 0); } catch { /* nothing to scroll */ } }, [cookAtId?.id]);
  const pk = picked && gal.some((g) => g.src === picked) ? picked : null;
  const shown = pk ?? list[0] ?? null;
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const setPhotos = (next: string[]) => onPatch(withRecipePhotos(next.slice(0, MAX_GALLERY)));
  // a drawn cover (0.2.11, board CO, CO1): your own photo goes first; the drawn picture stays behind it, for members
  const drawn = coverIsDrawn(meal);
  // DT85: Change the cover: the next photo added goes first
  const coverNext = useRef(false);
  const add = (data: string) => {
    if (gal.some((g) => g.src === data) || gal.length >= MAX_GALLERY) return;
    if (coverNext.current) { coverNext.current = false; setPhotos([data, ...list]); setPicked(null); log("cover", { how: "real" }); return; }
    if (drawn) { setPhotos([data, ...list]); setPicked(null); log("cover", { how: "real" }); return; }
    setPhotos([...list, data]); setPicked(data);
  };
  const fromFile = async (f: File | undefined) => {
    if (!f) return;
    setBusy(true);
    try { const raw = await read(f); add(await resizeImageBase64(raw, 1080, 1080).catch(() => raw)); } finally { setBusy(false); }
  };
  const full = gal.length >= MAX_GALLERY;
  // ---- the name (rename on the page) ----
  const [naming, setNaming] = useState<string | null>(null);
  const saveName = () => { if (naming !== null) { const t = naming.trim(); if (t && t !== meal.title) onRename(t); setNaming(null); } };
  // DT81: how many to cook next time; the foods below follow it, eggs and bananas whole
  const makesN = meal.makes && meal.makes.n >= 2 ? meal.makes.n : 0;
  const cookN = makesN ? meal.cook?.n ?? makesN : 0;
  const [cookOther, setCookOther] = useState(false);
  const shownItems = !cookN || cookN === makesN ? meal.items : sizedFor(meal, cookN);
  const setCook = (n: number) => { if (!makesN) return; const c = Math.max(1, Math.min(200, n)); onPatch({ cook: c === makesN ? undefined : { n: c } }); };
  const items = meal.items;
  const sum = aggregate(items.filter((i) => i.grams > 0));
  // how many servings the numbers are for (IM21): the recipe's own count, or the portions the plate divides it into
  const serves = meal.makes?.n ?? portionsIn(meal);
  // DT243 part two: a unit the app saved (portions) shows through its count line; the cook's own unit as before
  const oneWord = meal.makes ? unitWord(meal.makes.unit, 1, ONE.s) : w("recipe.portion");
  const allWord = meal.makes ? unitWord(meal.makes.unit, 2) : w("recipe.portions");
  const pd = density(sum.protein, sum.calories);
  // DT175a (0.3.18): the step whose picture is being added or changed, and Watch the steps
  const [picAt, setPicAt] = useState<number | null>(null);
  // DT276 step 3 (0.3.130): the photos picked at once, oldest first, waiting to be placed on the steps
  const manyRef = useRef<HTMLInputElement>(null);
  const [placing, setPlacing] = useState<string[] | null>(null);
  const pickMany = async (files: File[]) => {
    const fs = files.filter((f) => f.type.startsWith("image/")).sort((x, y) => x.lastModified - y.lastModified).slice(0, Math.min(MAX_STEP_PICK, MAX_GALLERY - gal.length));
    if (!fs.length) return;
    setBusy(true);
    try {
      const out: string[] = [];
      for (const f of fs) { try { const raw = await read(f); const d = await resizeImageBase64(raw, 960, 960).catch(() => raw); if (!out.includes(d)) out.push(d); } catch { /* a photo that does not open is left out */ } }
      if (out.length) setPlacing(out);
    } finally { setBusy(false); }
  };
  const savePlaced = (place: (number | null)[]) => {
    if (!placing) return;
    let m: Meal = meal;
    place.forEach((k, i) => { if (k !== null) m = { ...m, ...addStepPic(m, k, { src: placing[i], by: "me" }) }; });
    const loose = placing.filter((_, i) => place[i] === null), mine = recipePhotosOf(meal);
    // a drawn cover stays behind your own photos, as with Add
    const fresh = loose.filter((x) => !mine.includes(x)), next = (drawn ? [...fresh, ...mine] : [...mine, ...fresh]).slice(0, MAX_GALLERY);
    onPatch({ ...(m.stepPics ? { stepPics: m.stepPics, stepPicMeta: m.stepPicMeta } : {}), ...(next.length > mine.length ? withRecipePhotos(next) : {}) });
    setPlacing(null);
  };
  const [watching, setWatching] = useState(false);
  // DT366 (0.4.10, board Stories328): the page has no edit of its own; Edit recipe and Write my own open the Plate
  const startEdit = () => onEdit?.();
  // DT254: the step pictures as the cover's video, when every step has one (not while editing)
  const video = (meal.steps?.length ?? 0) > 0 && allStepPics(meal, meal.steps!) ? meal.steps!.map((x) => stepPicOf(meal, x)!) : null;
  // B160: the answer, for all the meals asked about at once
  const answer = (update: boolean) => {
    if (!ask) return;
    const when = whenAll(ask.meals, w("recipechange.and")), n = ask.meals.length;
    if (update && onCardChange) for (const f of ask.meals) onCardChange(f.id, { items: followMeal(f, ask.before, ask.after) });
    if (ask.patch) onPatch(ask.patch);
    setRecipeAsk(null); setSavedLine(wn(update ? "recipechange.followed" : "recipechange.kept", n, { when }));
    setAsk(null);
  };
  const askBlock = ask ? (
    <section className="warn-box recipe-ask" role="group" aria-label={wn("recipechange.ask", ask.meals.length, { when: whenAll(ask.meals, w("recipechange.and")) })}>
      <b>{wn("recipechange.ask", ask.meals.length, { when: whenAll(ask.meals, w("recipechange.and")) })}</b>
      <small>{wn("recipechange.hint", ask.meals.length)}</small>
      <div className="button-row"><button type="button" className="pill pill-small recipe-ask-keep" onClick={() => answer(false)}>{wn("recipechange.keep", ask.meals.length)}</button><button type="button" className="pill pill-small pill-primary recipe-ask-update" onClick={() => answer(true)}>{wn("recipechange.update", ask.meals.length)}</button></div>
    </section>
  ) : null;
  const live = state === "live" && pub;
  // ---- the steps, drafted by Chef Mealan (CH5): shown to read, kept only with Keep these steps ----
  const [drafted, setDrafted] = useState<{ steps: string[]; marks?: StepMark[]; kitchen?: string; parts?: string[]; moves?: import("../pilot").StepMoves } | null>(null);
  const [drafting, setDrafting] = useState<"" | "working" | string>("");
  // RP1c (0.2.25): Chef Mealan's steps or the original, when both are there
  const [stepView, setStepView] = useState<"own" | "orig">("own");
  const askDraft = async () => {
    if (!draft) return;
    setDrafting("working");
    try { const d = await draft(); if (d.ok) { setDrafted({ steps: d.steps, marks: d.marks, kitchen: d.kitchen, parts: d.parts, moves: d.moves }); setDrafting(""); } else if ((d as { cannot?: boolean }).cannot) setDrafting((d as { why: string }).why); else setDrafting(w("recipe.draftFailedChecks", { why: (d as { why: string }).why })); }
    catch (e: any) { setDrafting(e?.message || w("recipe.chefMealanCouldNotAnswer")); }
  };
  // DT282 (0.3.135, board Stories209; Coach Milan 11 November 21:40, Go): a cook opened from Your cooks, in place of the page
  if (cookAt) {
    const at = new Date(cookAt.createdAt), cookWhen = `${dateText(at, { weekday: "long", day: "numeric", month: "long" })}, ${at.toTimeString().slice(0, 5)}${cookAt.taste ? ` · ${tasteWord(cookAt.taste)}` : ""}`;
    return (
      <div className="rq rq-cook">
        <PastMeal f={cookAt} day={meal.title} recipe={meal} when={cookWhen} words back={() => setCookAt(null)}
          onChange={onCardChange ? (ch) => { onCardChange(cookAt.id, ch); setChangedId(cookAt.id); } : undefined} onDelete={onCardDelete ? () => { onCardDelete(cookAt.id); setCookAt(null); } : undefined} actions={(shown) => {
          if (!shown) return null;
          const inGal = gal.some((g) => g.src === shown);
          return <div className="pm-actions rq-cook-add">
            {inGal ? <small className="muted">✓ {w("recipe.inRecipePhotos")}</small>
              : full ? <small className="muted">{w("recipe.galleryFull", { max: MAX_GALLERY })}</small>
              : <><button type="button" className="pill pill-primary pill-wide" onClick={() => { setPhotos([...list, shown]); log("cover", { how: "real" }); }}>{w("recipe.addToRecipePhotos")}</button>
                <small className="muted">{w("recipe.addToRecipePhotosWhy")}</small></>}
          </div>;
        }} />
      </div>
    );
  }
  return (
    <div className="rq">
      <button className="link rq-back" onClick={close}><ChevronLeft size={18} /> {backLabel ?? w("recipe.recipes")}</button>
      {/* 0.2.56 (board DS4, G, Milan 08:49): the page's title comes first, under Back; then the photo */}
      {/* the name: tap to rename (the dashed field, as on the Plate) */}
      {naming !== null
        ? <input className="title-input rq-name-input" aria-label={w("recipe.nameOfTheRecipe")} autoFocus value={naming} onChange={(e) => setNaming(e.target.value)} onBlur={saveName} onKeyDown={(e) => { if (e.key === "Enter") (e.target as HTMLInputElement).blur(); }} enterKeyHint="done" maxLength={80} />
        : <button type="button" className="rq-name" aria-label={w("recipe.rename", { title: meal.title })} onClick={() => setNaming(meal.title)}>{meal.title}</button>}
      {/* DT202 (0.3.75, board Stories174): From the kitchen, or On paper, and what it means */}
      {/* DT346 (0.3.210): Meal or Recipe, then the kitchen's mark */}
      {(() => { const k = kitchenMark(meal, cards), rec = hasSteps(meal); return <div className={`rq-mark ${k.cooked ? "cooked" : "paper"}`}><span className="rq-marks"><span className={`tile-kind ${rec ? "recipe" : "meal"}`}>{rec ? kindWord(true) : w("rbuild.noStepsYet")}</span><span className="tile-mark-chip">{markWord(k)}</span></span><small>{markLine(k)}</small></div>; })()}
      {became && <p className="insight rq-became" role="status">{w("recipe.becameRecipe", { title: meal.title })}</p>}
      {fromDish && <button type="button" className="link rq-from-meal" onClick={fromDish.open}>{fromDish.label}</button>}
      {/* DT90 (0.2.87, board Stories58): Chef Mealan's dinner says who made it, around which food, and when */}
      {meal.byChef && <small className="rq-label rq-bychef">{w("recipe.byChef", { kitchen: meal.byChef.kitchen, meal: mealV(meal.byChef.meal, true), around: aroundV(meal.byChef.around), date: dateText(new Date(meal.byChef.at), { day: "numeric", month: "long" }) })}</small>}
      {/* DT385 (AC17, board Stories340): how many it makes and For your goal stand as the last lines of Foods; a page opened from a
          slot keeps them under the name (AC6) */}
      {/* DT81 (Milan 23 October 12:48 to 15:11): what the whole recipe makes is its label, under the name */}
      {planBlock ? null : makesN ? <small className="rq-label">{w("recipe.wholeMakes", { n: makesN, unit: unitV(meal.makes!.unit, makesN), one: unitV(meal.makes!.unit, 1, ONE.ies), kcal: fmt((aggregate(meal.items).calories ?? 0) / makesN, 0) })}</small>
        : serves > 1 ? <small className="rq-label muted">{w("recipe.wholeByWeight", { n: serves })}</small> : null}
      {/* DT376 (0.4.12, board Stories330; model 3.3): what the whole recipe gives me for my goal, calculated, never stored */}
      {(() => { const t = aggregate(meal.items), g = forGoal(t.calories, t.weight, mealKcal); return g && !planBlock ? <small className="rq-label rq-goal">{wn("recipe.forYourGoal", g.n, { grams: fmt(g.grams, 0) })}</small> : null; })()}
      {top}
      {/* R8: the photos first; Recipe builder for a dish of My meals has none yet (DT346.6b) */}
      {(<>
      {/* DT254 (0.3.105, board Stories187): a recipe whose every step has a picture: the cover is its video */}
      {video && (drawn || !pk || pk === list[0] || list.length === 0)
        ? <CoverVideo title={meal.title} pics={video} cover={list[0] ?? video[video.length - 1].src} coverAlt={w("recipe.coverOf", { title: meal.title })} onWords={() => setWatching(true)}
            marks={<>{list.length > 0 && !drawn && <span className="rph-cover">{w("recipe.cover")}</span>}{(drawn || (list[0] && isDrawnPhoto(meal, list[0]))) ? <span className="rq-drawn">{w("recipe.drawnByChef")}</span> : list[0] && gal[0]?.by === "ai" && <span className="rq-drawn">{w("steppics.aiBeta")}</span>}</>} />
        : drawn
        ? <PhotoShown className="rq-hero" src={list[0]} alt={w("recipe.pictureOfBy", { title: meal.title })}><span className="rq-drawn">{w("recipe.drawnByChef")}</span></PhotoShown>
        : shown
        ? <PhotoShown className="rq-hero" src={shown} alt={shown === list[0] ? w("recipe.coverOf", { title: meal.title }) : w("recipe.photoOf", { n: gal.findIndex((g) => g.src === shown) + 1, title: meal.title })}>{shown === list[0] && <span className="rph-cover">{w("recipe.cover")}</span>}{isDrawnPhoto(meal, shown) ? <span className="rq-drawn">{w("recipe.drawnByChef")}</span> : gal.find((g) => g.src === shown)?.by === "ai" && <span className="rq-drawn">{w("steppics.aiBeta")}</span>}</PhotoShown>
        // DT385 (AC17): with no photo, the Add a photo row; it opens Recipe builder with the small box Add a photo
        : onBuilder ? <div className="plate-own-photo rq-own-photo"><PhotoAdd className="plate-photo-add" onClick={() => onBuilder({ box: true })} /></div>
        // 0.3.134: with no photo at all, the card below (Chef Mealan draws one, Add my photo) is the one place to add it
        : picture && gal.length === 0 ? null
        : <PhotoAdd className="rq-hero-empty" onClick={() => fileRef.current?.click()} />}
      {drawn && (<>
        <small className="muted rq-hint">{w("recipe.chefDrewIt")}</small>
        {!onBuilder && <div className="button-row rq-drawn-row"><button className="pill pill-small" disabled={busy} onClick={() => fileRef.current?.click()}>{w("recipe.addMyPhoto")}</button></div>}
      </>)}
      {/* a drawn cover hides the row, unless the recipe has step photos: they are changed here too */}
      <div className="rq-thumbs" hidden={(drawn && gal.length <= list.length) || gal.length === 0}>
        {gal.map((g, i) => (
          <div key={g.src.slice(-24) + i} className="rq-thumb">
            <button className={`publish-photo ${pk === g.src ? "on" : ""}`} aria-pressed={pk === g.src} onClick={() => setPicked(pk === g.src ? null : g.src)} aria-label={w("recipe.photoAria", { n: i + 1, cover: g.src === list[0] ? wordV("recipe.photoAriaCover") : "", picked: pk === g.src ? wordV("recipe.photoAriaPicked") : "" })}><img src={g.src} alt="" /></button>
            {g.src === list[0] && <span className="rq-cover-tag">{w("recipe.cover")}</span>}
            {g.steps.length > 0 && <span className="rq-step-tag" aria-hidden="true">{g.steps[0] + 1}</span>}
            {g.by === "ai" && <span className="rq-ai-tag" aria-hidden="true">{w("recipe.aiTag")}</span>}
          </div>
        ))}
        {!full && !onBuilder && <button className="publish-photo add rph-add" disabled={busy} onClick={() => fileRef.current?.click()}><Camera size={18} /><span>{w("recipe.add")}</span></button>}
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; void fromFile(f); }} />
      </div>
      {/* DT280: the picked photo's choices, right under the row */}
      {pk && (() => { const g = gal.find((x) => x.src === pk)!, cover = pk === list[0]; const steps = meal.steps ?? []; return (
        <div className="rq-gal-pick" role="group" aria-label={w("recipe.thisPhoto")}>
          {cover ? <small className="muted">{w("recipe.thisIsTheCover")}</small>
            : <button type="button" className="pill pill-primary" onClick={() => { onPatch(makeCover(meal, pk)); setPicked(null); log("cover", { how: "real" }); }}>{w("recipe.makeItTheCover")}</button>}
          {steps.length > 0 && <div>
            <b>{w("recipe.onStep")}</b>
            <div className="rq-gal-steps">{steps.map((_, k) => <button key={k} type="button" className={`pill pill-small${g.steps[0] === k ? " pill-primary" : ""}`} aria-pressed={g.steps[0] === k} aria-label={w("steppics.stepN", { n: k + 1 })} onClick={() => onPatch(placePhoto(meal, pk, k))}>{k + 1}</button>)}
              <button type="button" className={`pill pill-small${g.steps.length ? "" : " pill-primary"}`} aria-pressed={!g.steps.length} onClick={() => onPatch(placePhoto(meal, pk, null))}>{w("steppics.noStep")}</button></div>
          </div>}
          {/* DT283 (0.3.137, board Stories210): who made it; a photo drawn by AI says so wherever it shows */}
          <div className="rq-gal-who">
            <b>{w("recipe.whoMadeIt")}</b>
            <div className="sp-grid">
              <button type="button" className={`choice ${g.by === "me" ? "on" : ""}`} aria-pressed={g.by === "me"} onClick={() => onPatch(setPhotoBy(meal, pk, "me"))}>{w("steppics.myPhoto")}</button>
              <button type="button" className={`choice ${g.by === "ai" ? "on" : ""}`} aria-pressed={g.by === "ai"} onClick={() => onPatch(setPhotoBy(meal, pk, "ai"))}>{w("steppics.drawnByAi")}</button>
            </div>
            <small className="muted">{w("steppics.drawnByAiSaysSo")}</small>
          </div>
          <ConfirmButton className="pill pill-small pill-danger-line rq-gal-del" label={w("recipe.deleteThisPhoto")} confirmLabel={w("recipe.sure")} onConfirm={() => { onPatch(deletePhoto(meal, pk)); setPicked(null); }} />
        </div>); })()}
      {picture && list.length === 0 && !drawn && !onBuilder && (() => {
        const c = picture.count, out = c ? c.used >= c.limit : false;
        return (
          // DT349: no photo yet is a placeholder picture of a meal in the photo's place (one drawn plate, never a real dish),
          // with its words and buttons on it
          <section className="card rq-nopic rq-nopic-ph" aria-label={w("recipe.noPhotoYet2")}>
            <svg className="rq-ph-art" viewBox="0 0 400 300" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><rect width="400" height="300" fill="#eaf1fb" /><ellipse cx="200" cy="128" rx="128" ry="74" fill="#ffffff" stroke="#c9d8ee" strokeWidth="4" /><ellipse cx="200" cy="124" rx="84" ry="46" fill="#f6f9fe" stroke="#dbe6f5" strokeWidth="3" /><circle cx="176" cy="116" r="18" fill="#f3c98b" /><circle cx="214" cy="126" r="14" fill="#9cc98a" /><circle cx="232" cy="108" r="11" fill="#e98f7a" /><path d="M58 80v70M50 80v26a8 8 0 0 0 16 0V80" stroke="#c9d8ee" strokeWidth="5" fill="none" strokeLinecap="round" /><path d="M342 80c10 0 14 18 14 34s-6 22-14 22v14" stroke="#c9d8ee" strokeWidth="5" fill="none" strokeLinecap="round" /></svg>
            <b>{w("recipe.noPhotoYet")}</b>
            <div className="button-row">
              <button className="pill pill-small" disabled={out || picture.drawing} onClick={picture.draw}>{picture.drawing ? w("recipe.chefIsDrawing") : w("recipe.letChefDraw")}</button>
              <button className={`pill pill-small ${out ? "pill-primary" : ""}`} disabled={busy} onClick={() => fileRef.current?.click()}>{w("recipe.addMyPhoto")}</button>
            </div>
            <small className="muted">{c ? w("recipe.drawingsToday", { used: c.used, limit: c.limit, rest: wordV(out ? "recipe.drawOneTomorrowOrAdd" : "recipe.yourOwnPhotoIsAlways") }) : w("recipe.yourOwnPhotoIsAlways")}</small>
          </section>
        );
      })()}
      {coverToday && list.length > 0 && !drawn && (<>
        <small className="muted rq-hint">{w("recipe.yourPhotoFromTodayIs")}</small>
        <div className="button-row rq-drawn-row">
          <button className="pill pill-small" disabled={busy} onClick={() => { coverNext.current = true; fileRef.current?.click(); }}>{w("recipe.changeTheCover")}</button>
          <ConfirmButton className="pill pill-small pill-danger-line" ariaLabel={w("recipe.removeTheCover")} label={w("recipe.removeIt")} confirmLabel={w("recipe.sureRemoveIt")} onConfirm={() => { setPhotos(list.slice(1)); setPicked(null); }} />
        </div>
      </>)}
      {/* D15 (DT365): with no photo, the Add a photo row says it all; the count shows once there are photos */}
      {!coverToday && !drawn && gal.length > 0 && <small className="muted rq-hint">{full ? w("recipe.galleryFull", { max: MAX_GALLERY }) : w("recipe.galleryCount", { n: gal.length, max: MAX_GALLERY })}</small>}
      {/* DT282 (0.3.135): the row of photos offered from the cooks went; a cook opened from Your cooks adds its photo */}
      {tryPhoto && <TryPhoto meal={meal} tryPhoto={tryPhoto} use={(img) => { const list = recipePhotosOf(meal).filter((x) => x !== img); onPatch({ ...withRecipePhotos([img, ...list].slice(0, MAX_RECIPE_PHOTOS)), coverSig: sig(img) }); }} />}
      </>)}
      {landing}
      {/* DT175a (0.3.18, board Stories123 v2): Watch the steps, when every step has its picture */}
      {/* DT254: the cover is the video now; the card stays only where the cover cannot be (a photo other than the cover shown) */}
      {!video && (meal.steps?.length ?? 0) > 0 && allStepPics(meal, meal.steps!) && (() => {
        const pics = meal.steps!.map((t) => stepPicOf(meal, t)!), ai = pics.some((p) => p.by === "ai");
        return (
          <section className="card watch-card" aria-label={w("recipe.watchTheSteps")}>
            <button type="button" className="watch-poster" onClick={() => setWatching(true)} aria-label={w("recipe.watchTheSteps")}><img src={pics[pics.length - 1].src} alt="" /><span className="watch-play" aria-hidden="true">▶</span></button>
            <div className="watch-text"><b style={{ fontSize: 17 }}>{w("recipe.watchTheSteps")}</b><small className="muted">{w("recipe.watchStepsLength", { n: meal.steps!.length, seconds: meal.steps!.length * 5, ai: ai ? wordV("recipe.watchStepsAi") : "" })}</small></div>
          </section>
        );
      })()}
      {meal.source && <SourceBox meal={meal} onPatch={onPatch} openOriginal={openOriginal ?? null} />}
      {/* R16 (0.2.44, board RS15): PD on top, under Where it came from, as on the Plate; it follows the grams while editing */}
      {plannedLine && <small className="muted rq-planned">{plannedLine}</small>}
      {planBlock}
      <NutritionCard readoutOnly rates={rates} items={items} serves={serves} one={oneWord} all={allWord} stated={null} pdRef={pdRef ?? null} fitPd={fitPd} />
      {/* IM21: one serving first, when the recipe makes more than one */}
      {/* RP2 (0.2.25): the three tiles gave way to the PD readout above the Nutrition table */}
      {/* DT349 (board B168 and DT349, canvas Page 6; Coach Milan 25 November 07:54 to 08:42): the top is the recipe as written
          and never moves. Servings is the one choice on the page: chips 1 to 5, and − and + for an exact number; saved with
          the recipe, as the Cook it card's count was. One line gives the numbers for the choice, and Foods below follows. */}
      {makesN > 0 && (() => {
        // 25 November 13:06: a chip is one tap. The − and + row is always under the chips, grey until it is used; no Other chip
        const chips = servingChips(makesN, plannedCount), inUse = stepping(cookN, chips, cookOther);
        const t = aggregate(shownItems.filter((i) => i.grams > 0));
        return (
          <section className="card rq-howmuch rq-portion-chips rq-count" role="group" aria-label={w("recipe.servingsLabel")}>
            <b>{w("recipe.servingsLabel")}</b>
            <div className="rq-chips">
              {chips.map((c) => <button key={c} type="button" className={`choice ${!inUse && cookN === c ? "on" : ""}`} aria-pressed={!inUse && cookN === c} onClick={() => { setCookOther(false); setCook(c); }}>{c}</button>)}
            </div>
            <div className={`rq-cook-row${inUse ? "" : " idle"}`}>
              <button type="button" className="icon" aria-label={w("recipe.oneLess", { unit: unitV(meal.makes!.unit, 1, ONE.notSs) })} disabled={cookN <= 1} onClick={() => { setCookOther(true); setCook(cookN - 1); }}>−</button>
              <b>{cookN} {unitWord(meal.makes!.unit, cookN, ONE.s)}</b>
              <button type="button" className="icon" aria-label={w("recipe.oneMore", { unit: unitV(meal.makes!.unit, 1, ONE.notSs) })} onClick={() => { setCookOther(true); setCook(cookN + 1); }}>+</button>
            </div>
            <p className="rq-choice-line"><b>{w("recipe.servingsLine", { n: cookN, unit: unitV(meal.makes!.unit, cookN, ONE.s), kcal: fmt(t.calories ?? 0, 0), grams: fmt(t.weight ?? 0, 0), protein: fmt(t.protein ?? 0, 0), pd: pdVal(density(t.protein, t.calories)) })}</b></p>
          </section>
        );
      })()}
      <section className={`card rq-foods `}>
        <b>{!makesN || cookN === makesN ? w("recipe.foods") : w("recipe.foodsFor", { what: `${cookN} ${unitWord(meal.makes!.unit, cookN, ONE.s)}` })}</b>
        {/* DT91 (0.2.88): what the dish uses for cooking, not counted */}
        {meal.cooking?.length ? <small className="muted rq-cook-line"><b>{w("recipe.forCookingNotCounted")}</b> {meal.cooking.join(", ")}.</small> : null}
        {/* B162 (0.3.188, board Stories288): each part once; foods with no part last, under Other; nothing stored changes */}
        {byParts(shownItems).map((it, k, arr) => {
          const head = (k === 0 || (arr[k - 1].part ?? "") !== (it.part ?? "")) && (it.part || partsOf(arr).length > 0) ? <div className="rq-part" key={`h${k}`}>{it.part ? partName(it.part) : w("recipe.otherPart")}</div> : null;
          return [head, (
          <div className="sheet-row rq-food" key={it.id}>
            {/* DT385 (AC17): each food with its picture, read-only */}
            {onBuilder && <span className="thumb thumb-sm rq-food-pic">{(() => { const f = foods.find((x) => x.id === it.food.id) as (Food & { photo?: string }) | undefined; return f?.photo ? <img src={f.photo} alt="" /> : (it.food as Food & { icon?: string }).icon || iconFor(it.food.name); })()}</span>}
            {/* DT346 (0.3.210; Coach Milan 17:06: Swap was off from the block): Swap is a round button beside the X */}
            {<small>{cookName(it.food.name).short}{weighLine(it.food.name) && <span className="rq-weigh"> · {weighLine(it.food.name)}</span>}{it.fry && <span className="rq-fry">{it.fry.written ? w("recipe.writtenForFrying", { written: it.fry.written }) : w("recipe.forFrying")}. {countedLine(`${fmt(it.grams, 0)} g`)}.</span>}</small>}            {
              isCounted(it) ? <CountAmount item={it} editable={false} whole onGrams={() => {}} /> : <b>{fmt(it.fry ? it.fry.pot : it.grams, 0)} g</b>}
          </div>)];
        })}
        {/* DT77 (Milan 23 October 09:52): the whole recipe is cooked with whole eggs, bananas and apples; a portion keeps its
            share for the numbers, and this says so once */}
        {serves > 1 && (() => {
          const it = items.find((x) => !x.optional && countOf(x));
          if (!it) return null;
          const c = countOf(it)!, k = KINDS[c.kind], share = howMany(c, it.grams) / serves;
          return <small className="muted rq-count-note">{w("recipe.countedWholeHere", { pieces: k.many.charAt(0).toUpperCase() + k.many.slice(1), one: oneWord, share: countWord(share), piece: share > 1 ? k.many : k.one })}</small>;
        })()}
        {/* DT385 (AC17; model 3.10): Makes as the last line of the foods: Chef Mealan's count or Your count, and For your goal */}
        {planBlock && items.length > 0 && (() => { const n = meal.makes?.n ?? chefCount(items, meal.kind), mine = !!meal.makes && meal.makes.by !== "chef", g = forGoal(sum.calories, sum.weight, mealKcal); return (
          <div className="rq-makes-line"><b>{w("rbuild.makesN", { n, unit: unitWord(meal.makes?.unit ?? "portions", n, ONE.s) })}</b><small className="muted">{mine ? w("rbuild.yourCount") : w("rbuild.chefCount")}</small>
            {g && <small className="muted rq-goal">{wn("recipe.forYourGoal", g.n, { grams: fmt(g.grams, 0) })}</small>}</div>); })()}
      </section>
      {/* IM8, IM14: optional foods stay with the recipe, out of the numbers; the plate adds them */}
      {(meal.optional?.length ?? 0) > 0 && (
        <section className="card rq-optional" aria-label={w("recipe.optionalNotInTheNumbers")}>
          <b>{w("recipe.optionalNotInTheNumbers")}</b>
          {meal.optional!.map((o, k) => (
            <div className="rq-opt-row" key={k}>
              <span className="rq-opt-name"><span>{o.name}</span><small>{[o.part ? partName(o.part) : o.part, o.note || (o.written ? w("recipe.writtenOnTheRecipe", { written: o.written }) : "")].filter(Boolean).join(" · ") || w("recipe.optionalLower")}</small></span>
              <b>{fmt(o.grams, 0)} g</b>
            </div>
          ))}
          <small className="muted">{w("recipe.theRecipeSNumbersLeave")}</small>
        </section>
      )}
      {<NutritionCard tableOnly items={items} serves={serves} one={oneWord} all={allWord} stated={meal.stated ?? null} pdRef={pdRef ?? null} fitPd={fitPd} />}
      {<CarryBlock meal={meal} cards={cards} />}
      {/* DT214 v2 (0.3.53, board Stories162): a recipe collects its cooks */}
      {ask && !ask.patch && askBlock}
      {savedLine && <p className="insight recipe-saved-line" role="status">{savedLine}</p>}
      {<YourCooks meal={meal} cards={cards} onOpen={(f) => { setChangedId(null); setCookAt(f); }} />}
      {/* DT227 (0.3.61, board Stories167): the recipe points to its draft; the draft stays on the Plate */}
      {saved && (
        <section className="card rq-saved" aria-label={w("recipe.savedForLaterOnThe")}>
          <span><b>{w("recipe.savedForLaterOnThe")}</b><small className="muted">{saved.sub}</small></span>
          <button type="button" className="pill" onClick={saved.go}>{w("recipe.continue")}</button>
        </section>
      )}
      {beforeSteps}
      <section className={`card rq-steps `}>
        <b>{w("recipe.steps")}</b>
        {drafted ? (<>
              <small className="rq-drafted">{drafted.marks ? (drafted.kitchen || w("recipe.chefStepsFromOriginal")) : w("recipe.draftedByChefMealanFrom")}</small>
              {drafted.marks && drafted.kitchen && <small className="muted">{w("recipe.eachStepSaysHowIt")}</small>}
              <ol className="rp-steps">{drafted.steps.map((x, k) => [partHead(drafted.parts, k), <li key={k}><span>{k + 1}</span><div className="rp-step-text">{stepParts(tempsIn(x), meal.items).map((p, j) => ("text" in p ? p.text : <b key={j} className="st-amt">{p.label}</b>))}<Mark m={drafted.marks?.[k]} /></div></li>])}</ol>
              <div className="button-row"><button className="pill pill-small pill-primary" onClick={() => { onPatch({ steps: drafted.steps, stepMarks: drafted.marks, stepsKitchen: drafted.kitchen, stepParts: drafted.parts, moves: drafted.moves, stepsFor: foodNames(meal.items) }); setDrafted(null); }}>{w("recipe.keepTheseSteps")}</button><button className="pill pill-small" onClick={askDraft}>{w("recipe.draftAgain")}</button><button className="pill pill-small pill-action" onClick={() => { setDrafted(null); startEdit(); }}>{w("recipe.writeMyOwn")}</button></div>
            </>)
          : (() => {
            // RP1 to RP1c (0.2.25): the original is the steps; Chef Mealan's on demand, with a line for the case
            const orig = meal.source?.steps ?? [], own = meal.steps ?? [];
            const now = foodNames(meal.items);
            const diff = diffFoods(now, originalFoods ?? null), stale = own.length ? diffFoods(now, meal.stepsFor) : null;
            const status = drafting === "working" ? <ThinkingCard className="rq-drafting" title={w("recipe.chefMealanIsWritingThe")} /> : drafting ? <small className="rq-drafting">{drafting}</small> : null;
            const by = meal.source?.name ? w("recipe.asNameWritesThem", { name: meal.source.name }) : w("recipe.asTheOriginalWritesThem");
            const ownList = (<>
              {stale && <StepsHint tone="warn">{w("recipe.stepsForEarlierFoods", { diff: diffLine(stale) })}</StepsHint>}
              {stale && draft && <div className="button-row"><button className="pill pill-small pill-primary" disabled={drafting === "working"} onClick={askDraft}>{w("recipe.writeThemAgain")}</button></div>}
              {meal.stepMarks && <small className="muted">{meal.stepsKitchen || w("recipe.chefStepsFromOriginal")}</small>}
              <ol className="rp-steps">{own.map((x, k) => [partHead(meal.stepParts, k), <li key={k}><span>{k + 1}</span>
                {/* DT281 (0.3.131, board Stories208): the number at the top left; to its right the step's photo, wide, then its words */}
                <div className="rp-step-col"><StepPicWide pics={stepPicsOf(meal, x)} k={k} onOpen={(src) => { setPicked(src); requestAnimationFrame(() => document.querySelector(".rq-thumbs")?.scrollIntoView({ block: "center" })); }} />
                <div className="rp-step-text">{stepParts(tempsIn(x), meal.items).map((p, j) => ("text" in p ? p.text : <b key={j} className={`st-amt${p.gone ? " gone" : ""}`}>{p.label}</b>))}<Mark m={meal.stepMarks?.[k]} /></div></div></li>])}</ol>
              {/* DT385 (AC11, AC17): the steps' photos are added in Recipe builder, + Photo under each step; the notes go */}
              {!onBuilder && <><small className="muted">{w("recipe.photosForTheSteps")}</small>
              {/* DT276 step 3 (0.3.130, board Stories205): several photos at once, then each on its step */}
              <button type="button" className="pill pill-wide rq-add-many" disabled={busy || full} onClick={() => manyRef.current?.click()}>{w("recipe.addPhotosToTheSteps")}</button>
              <input ref={manyRef} type="file" accept="image/*" multiple hidden onChange={(e) => { const fs = [...(e.target.files ?? [])]; e.target.value = ""; void pickMany(fs); }} />
              <small className="muted">{w("recipe.addPhotosToTheStepsWhy")}</small></>}
            </>);
            // DT256: steps made the recipe's own from the original, word for word: one list, with the original's line
            if (own.length && orig.length && sameSteps(own, orig)) return <><small className="muted">{by}</small>{status}{ownList}</>;
            if (own.length && orig.length) return (<>
              <div className="segments rq-steps-seg" role="tablist" aria-label={w("recipe.whichSteps")}>
                <button role="tab" aria-selected={stepView === "own"} className={`seg ${stepView === "own" ? "on" : ""}`} onClick={() => setStepView("own")}>{meal.stepMarks ? w("recipe.chefS") : w("recipe.yours")}</button>
                <button role="tab" aria-selected={stepView === "orig"} className={`seg ${stepView === "orig" ? "on" : ""}`} onClick={() => setStepView("orig")}>{w("recipe.original")}</button>
              </div>
              {status}
              {stepView === "own" ? ownList : <><small className="muted">{by}</small><OriginalSteps steps={orig} /></>}
            </>);
            if (own.length) return <>{status}{ownList}</>;
            if (orig.length) return diff ? (<>
              <StepsHint tone="warn">{diffLine(diff)}</StepsHint>
              {status}
              {draft && <div className="button-row"><button className="pill pill-small pill-primary" disabled={drafting === "working"} onClick={askDraft}>{w("recipe.writeTheStepsForMy")}</button></div>}
              <small className="muted">{w("recipe.theOriginalForTheOriginal")}</small>
              <OriginalSteps steps={orig} />
            </>) : (<>
              <small className="muted">{by}</small>
              <OriginalSteps steps={orig} />
              <StepsHint tone="ok">{w("recipe.theOriginalWorksWithYour")}</StepsHint>
              {status}
              {draft && <><div className="button-row"><button className="pill pill-small" disabled={drafting === "working"} onClick={askDraft}>{w("recipe.chefSWay")}</button></div>
                <small className="muted">{w("recipe.chefWritesTheSteps")}</small></>}
            </>);
            // DT385 (AC17, AC18): no steps: the one empty Steps block, Your steps go here over two empty step rows and Add steps ›,
            // which opens Recipe builder with the first step open (Draft the steps with Chef Mealan is there, under it)
            if (onBuilder) return (
              <div className="rb-steps-ph">
                <small className="muted">{w("rbuild.addStepsMoveLine")}</small>
                <span className="rb-ph-say">{w("rbuild.stepsGoHere")}</span>
                {[0.7, 0.5].map((k, n) => <span key={k} className="rb-ph-row rb-ph-step" aria-hidden="true"><i className="rb-ph-n">{n + 1}</i><i className="rb-ph-lines"><i style={{ width: `${k * 100}%` }} /><i style={{ width: `${k * 60}%` }} /></i></span>)}
                <div className="rb-ph-go"><button type="button" className="pill rb-add-steps" onClick={() => onBuilder({ step: true })}>{w("rbuild.addStepsMove")}</button></div>
              </div>);
            return draft ? (<>
              <small className="muted">{w("recipe.noStepsYetMeal")}</small>
              {status}
              <div className="button-row"><button className="pill pill-small" disabled={drafting === "working"} onClick={askDraft}>{w("recipe.draftTheStepsWithChef")}</button><button className="pill pill-small" onClick={startEdit}>{w("recipe.writeMyOwn")}</button></div>
              <small className="muted rq-both-builder">{w("recipe.bothOpenBuilder")}</small>
            </>) : (<>
              {/* DT346 (0.3.210): with no Chef Mealan to draft, Write my own is the one door into Recipe builder */}
              <small className="muted">{w("recipe.noStepsYetMeal")}</small>
              <div className="button-row"><button className="pill pill-small" onClick={startEdit}>{w("recipe.writeMyOwn")}</button></div>
              <small className="muted rq-both-builder">{w("recipe.opensBuilder")}</small>
            </>);
          })()}
        {/* DT211 v8 (0.3.53, board Stories158): one Start cooking, at the end of the Steps block, after you have read them; grey,
            with why, while there are no steps */}
        {/* DT256 (0.3.111, board Stories191; Coach Milan 8 November 00:06, Go): the original's steps work with your foods as they
            are: Start cooking cooks them as written, and the first cook makes them the recipe's own (pictures and the cover video) */}
        {!drafted && !makeAs && onCookIt && (() => {
          const orig = meal.source?.steps ?? [], useOrig = !(meal.steps?.length) && orig.length > 0 && !diffFoods(foodNames(meal.items), originalFoods ?? null);
          const n = meal.steps?.length || (useOrig ? orig.length : 0);
          const go = () => { if (!useOrig) return onCookIt(); const pt = { steps: orig, stepsFor: foodNames(meal.items) }; onPatch(pt); onCookIt({ ...meal, ...pt }); };
          // DT385 (AC17): with no steps, no grey Prepare it: the empty Steps block leads to Recipe builder
          if (!n && onBuilder) return null;
          return (
          <div className="rq-start">
            {atStart ?? <button className={`pill pill-wide${n ? " pill-primary" : ""}`} disabled={!n} onClick={go}>{w("recipe.startCooking")}</button>}
            <small className="muted">{n ? (useOrig ? wn("recipe.stepsReadAloudOrig", n) : wn("recipe.stepsReadAloud", n)) : w("recipe.startCookingReadsThe")}</small>
          </div>); })()}
      </section>
      {(
        <>
          {/* R10: two intentions, two buttons */}
          {/* DT174 (0.3.16, board Stories121; Milan 30 October 16:21 to 16:31): the recipe is for reading and deciding, the Plate
              is the editor. Two doors into the Plate's Make step: as written, or through the Plate's changes first */}
          {/* DT211 v8 (0.3.53): Cook it as written gave way to Start cooking, in the Steps block */}
          {/* DT385 (AC10): the Plan block over the PD card takes the place of What do you do with it? and Put it on the Plate */}
          {slotChange && planBlock ? (<>
            <button className="pill pill-wide rq-slot-change" onClick={slotChange.go}>{slotChange.label}</button>
            <small className="muted rq-under">{slotChange.hint}</small>
          </>) : null}
          {!makeAs && onCookIt && planBlock ? null : !makeAs && onCookIt ? (
            /* DT349: What do you do with it? Plan it (new) and Put it on the Plate (it was Change it first). My portion is
               calculated where a day and a meal exist: here once a meal is picked, or on the Plate. */
            <section className="card rq-actions" aria-label={w("recipe.whatDo")}>
              <b>{w("recipe.whatDo")}</b>
              {plan && <PlanIt items={meal.items} plan={plan} />}
              <button className="pill pill-wide" onClick={() => onMakeIt()}>{w("recipe.putOnPlate")}</button>
              <small className="muted rq-under">{w("recipe.onThePlateChangeFoods")}</small>
            </section>
          ) : (<>
            <button className={`pill pill-wide${makeAs ? "" : " pill-primary"}`} onClick={() => onMakeIt()}>{makeAs ? makeAs.label : w("recipe.makeIt")}</button>
            <small className="muted rq-under">{makeAs ? makeAs.hint : w("recipe.cookItNowTheRecipe")}</small>
          </>)}
          {/* DT290 (0.3.144, board Stories217): the meals it suits; Chef Mealan's guess lit, a tap changes it, yours wins */}
          {/* DT385 (AC12): Good for goes from the screen; what was set stays stored and the Plan still reads it */}
          {!onBuilder && <GoodFor meal={meal} cards={cards} onPatch={onPatch} />}
          <button className="pill pill-wide" onClick={startEdit}>{w("recipe.editRecipe")}</button>
          <small className="muted rq-under">{w("recipe.changeTheRecipeItselfThe")}</small>
          {/* DT225 v2 (0.3.61, board Stories166): the log of every time you ate it, under the buttons: a log, not an action */}
          {<EatLog meal={meal} cards={cards} onOpen={(f) => { setChangedId(null); setCookAt(f); }} changedId={changedId} />}
          {cook && (
            <section className="card rq-pub">
              <div className="card-top"><b>{w("recipe.onChefmealanCom")}</b>{state && <small className={`pub-state ${state}`}>{state === "live" ? w("recipe.live") : state === "down" ? w("recipe.takenDown") : state === "waiting" ? w("recipe.waitingFor", { who: approver }) : state === "back" ? w("recipe.sentBack") : w("recipe.draft")}</small>}</div>
              {live && unpublished.length > 0 && <small className="pub-pending" title={w("recipe.changedTitle", { list: unpublished.join(", ") })}>{w("recipe.changesNotPublishedYet")}</small>}
              <small className="muted">{
                live ? w("recipe.liveAnyoneWithTheLink", { slug: pub!.slug })
                : state === "waiting" ? w("recipe.approverSeesThePage", { who: approver.charAt(0).toUpperCase() + approver.slice(1) })
                : state === "back" ? (pub?.note ? w("recipe.approverSentItBackNote", { who: approver.charAt(0).toUpperCase() + approver.slice(1), note: pub.note }) : w("recipe.approverSentItBack", { who: approver.charAt(0).toUpperCase() + approver.slice(1) }))
                : state === "down" ? w("recipe.theLinkSaysThisRecipe")
                : state === "draft" ? w("recipe.aDraftOnlyHere")
                : w("recipe.notOnTheSiteYet")}</small>
              <div className="button-row">
                {live && <a className="pill pill-small" href={`/r/${pub!.slug}`} target="_blank" rel="noreferrer">{w("recipe.seeLivePage")}</a>}
                <button className={`pill pill-small${live && unpublished.length && direct ? " pill-primary" : ""}`} onClick={() => onPublish(Boolean(live && unpublished.length && direct))}>{
                  live ? (unpublished.length && direct ? w("recipe.publishTheChanges") : w("recipe.changeLivePage")) : state === "waiting" ? w("recipe.seeWhatYouSent") : state === "down" ? (direct ? w("recipe.publishAgain") : w("recipe.sendToAgain", { who: approver })) : state === "draft" || state === "back" ? w("recipe.continuePlain") : w("recipe.publish")}</button>
              </div>
            </section>
          )}
          {membersPanel}
          {/* DT385 (AC11, AC13): Delete recipe is in Recipe builder, on Done's row */}
          {!onBuilder && onDelete}
        </>
      )}
      {placing && meal.steps?.length && <StepPhotosPlace title={meal.title} steps={meal.steps} items={meal.items} has={meal.steps.map((t) => stepPicsOf(meal, t))} photos={placing}
        room={placing.length} onSave={savePlaced} onClose={() => setPlacing(null)} />}
      {picAt !== null && meal.steps?.[picAt] !== undefined && <StepPicSheet k={picAt} step={meal.steps[picAt]} items={meal.items} pic={stepPicOf(meal, meal.steps[picAt])} fromCooks={cookPhotosFor(meal, cards, picAt)}
        all={stepPicsOf(meal, meal.steps[picAt])} onFirst={(src) => { onPatch(firstStepPic(meal, picAt, src)); setPicAt(null); }}
        // DT276 step 2 (0.3.129): a new picture is added to the step; the one it has stays. The first one kept again only says who made it
        onKeep={(pic) => { const first = stepPicOf(meal, meal.steps![picAt]); onPatch(!first || first.src === pic.src ? setStepPic(meal, picAt, pic) : addStepPic(meal, picAt, pic)); setPicAt(null); }}
        onRemove={(src) => { onPatch(src ? removeStepPic(meal, picAt, src) : setStepPic(meal, picAt, null)); setPicAt(null); }} onClose={() => setPicAt(null)} />}
      {watching && meal.steps && allStepPics(meal, meal.steps) && <StepPlayer title={meal.title} steps={meal.steps} items={meal.items} pics={meal.steps.map((t) => stepPicOf(meal, t)!)} onClose={() => setWatching(false)} onCook={onCookIt ? () => { setWatching(false); onCookIt(); } : null} />}
    </div>
  );
}

// A realistic photo to try against the drawing (0.2.13, Milan 16 October 2026, 18:43). The owner only, on the preview: each
// tap asks one model for one picture, at Google's price; nothing is kept unless Use as cover.
function TryPhoto({ meal, tryPhoto, use }: { meal: Meal; tryPhoto: (model: string) => Promise<string>; use: (img: string) => void }) {
  const [shots, setShots] = useState<{ model: string; img: string }[]>([]);
  const [busy, setBusy] = useState(""), [err, setErr] = useState("");
  const go = async (model: string) => {
    setBusy(model); setErr("");
    try { const img = await tryPhoto(model); setShots((x) => [{ model, img }, ...x]); } catch (e: any) { setErr(e.message); } finally { setBusy(""); }
  };
  return (
    <section className="card try-photo">
      <b>{w("recipe.tryARealisticPhoto")}</b>
      <small className="muted">{w("recipe.forYouOnThePreview", { title: meal.title })}</small>
      <div className="button-row">{TEST_MODELS.map((m) => <button key={m.id} className="pill pill-small" disabled={Boolean(busy)} onClick={() => go(m.id)}>{busy === m.id ? w("recipe.drawing") : `${m.name}, $${m.usd}`}</button>)}</div>
      {err && <small className="muted" style={{ color: "var(--low)" }}>{err}</small>}
      {shots.map((s, k) => (
        <figure key={k} className="try-shot"><img src={s.img} alt={w("recipe.realisticTestBy", { model: s.model })} /><figcaption><small>{TEST_MODELS.find((m) => m.id === s.model)?.name}</small>
          <span className="button-row"><button className="pill pill-small pill-primary" onClick={() => { use(s.img); setShots((x) => x.filter((_, j) => j !== k)); }}>{w("recipe.useAsCover")}</button><button className="pill pill-small pill-danger-line" onClick={() => setShots((x) => x.filter((_, j) => j !== k))}>{w("recipe.discard")}</button></span></figcaption></figure>
      ))}
    </section>
  );
}

// Where it came from (0.2.16, canvas board IM, IM6): the account or site, which you can change; the link, added any time; and
// your screenshots, for you only. Members and public pages get the text line only, never the screenshots.
function SourceBox({ meal, onPatch, openOriginal }: { meal: Meal; onPatch: (patch: Partial<Meal>) => void; openOriginal: (() => void) | null }) {
  const src = meal.source!;
  const [name, setName] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [big, setBig] = useState<number | null>(null);
  const shots = Array.isArray(meal.shots) ? meal.shots : [];
  const saveName = () => { if (name !== null) { onPatch({ source: { ...src, name: name.trim().slice(0, 80) } }); setName(null); } };
  const saveLink = () => { if (link !== null) { const u = link.trim(); onPatch({ source: { ...src, ...(/^https:\/\/\S+\.\S+/i.test(u) ? { url: u.slice(0, 2000) } : {}) } }); setLink(null); } };
  return (
    <section className="card rq-source">
      <b>{w("recipe.whereItCameFrom")}</b>
      {meal.basedOn && name === null
        ? <small>{w("recipe.adaptedFrom")} <b>{meal.basedOn.title}</b>{src.name ? `, ${src.name}` : ""}{openOriginal && <> · <button className="link in-inline" onClick={openOriginal}>{w("recipe.openTheOriginal")}</button></>}</small>
        : name !== null
        ? <input className="search" aria-label={w("recipe.whereItCameFrom")} autoFocus value={name} placeholder={w("recipe.accountPlaceholder")} onChange={(e) => setName(e.target.value)} onBlur={saveName} onKeyDown={(e) => { if (e.key === "Enter") saveName(); }} />
        : <small>{src.name ? <>{w("recipe.adaptedFrom")} <b>{src.name}</b></> : w("recipe.whereItCameFromIsn")} · <button className="link in-inline" onClick={() => setName(src.name)}>{src.name ? w("recipe.change") : w("recipe.addIt")}</button></small>}
      {src.url
        ? <small><a href={src.url} target="_blank" rel="noopener noreferrer nofollow">{src.url.replace(/^https:\/\/(www\.)?/, "").slice(0, 60)}</a></small>
        : link !== null
          ? <input className="search" type="url" aria-label={w("recipe.linkToTheOriginal")} autoFocus value={link} placeholder="https://…" onChange={(e) => setLink(e.target.value)} onBlur={saveLink} onKeyDown={(e) => { if (e.key === "Enter") saveLink(); }} />
          : <button className="link in-inline" style={{ alignSelf: "flex-start" }} onClick={() => setLink("")}>{w("recipe.addTheLink")}</button>}
      {meal.makes && <small className="muted">{w("recipe.makesAsTheRecipeSays", { n: meal.makes.n, unit: unitV(meal.makes.unit, meal.makes.n, ONE.s) })}</small>}
      {shots.length > 0 && (<>
        <div className="in-thumbs">{shots.map((x, n) => <button key={n} className={`in-thumb ${big === n ? "big" : ""}`} onClick={() => setBig(big === n ? null : n)} aria-label={w("recipe.screenshotN", { n: n + 1 })}><img src={x} alt="" /></button>)}</div>
        <small className="muted">{w("recipe.yourScreenshotsForYouOnly")}</small>
      </>)}
      {!shots.length && Array.isArray(src.shotSigs) && src.shotSigs.length > 0 && <small className="muted">{w("recipe.yourScreenshotsAreLoading")}</small>}
      {/* IM9b: the original method, read from the screenshot or the page, for the person only */}
    </section>
  );
}

// IM9: how a step relates to the original
function Mark({ m }: { m?: StepMark }) {
  if (!m) return null;
  return <small className={`st-mark ${m.kind}`}>{m.kind === "same" ? w("recipe.asTheOriginal") : m.why ? w("recipe.markWhy", { mark: wordV(m.kind === "adapted" ? "recipe.markAdapted" : "recipe.markAdded"), why: m.why }) : w(m.kind === "adapted" ? "recipe.markAdapted" : "recipe.markAdded")}</small>;
}

// IM17: a heading where the steps move to another part: The base, The filling
function partHead(parts: string[] | undefined, k: number) {
  const pt = parts?.[k];
  if (!pt || (k > 0 && parts![k - 1] === pt)) return null;
  return <li key={`p${k}`} className="rp-step-part">{w("recipe.partHead", { part: partLowV(pt) })}</li>;
}


function GoodFor({ meal, cards, onPatch }: { meal: Meal; cards: Feedback[]; onPatch: (patch: Partial<Meal>) => void }) {
  const s = suitsOf(fromMeal(meal, "mine"), meal, cards, getPlanned());
  const on = new Set<MealKind>(s?.kinds ?? []);
  const toggle = (k: MealKind) => { const next = new Set(on); if (next.has(k)) next.delete(k); else next.add(k); onPatch({ goodFor: MEAL_KINDS.filter((x) => next.has(x)) }); };
  return (
    <section className="card rq-goodfor" aria-label={w("recipe.goodFor")}>
      <b>{w("recipe.goodFor")}</b>
      <div className="rq-goodfor-chips">{MEAL_KINDS.map((k) => <button key={k} type="button" className={`choice${on.has(k) ? " on" : ""}`} aria-pressed={on.has(k)} onClick={() => toggle(k)}>{mealName(k.charAt(0).toUpperCase() + k.slice(1))}</button>)}</div>
      <small className="muted">{w(s?.from === "yours" ? "recipe.goodForYours" : "recipe.goodForGuess")}</small>
    </section>
  );
}
