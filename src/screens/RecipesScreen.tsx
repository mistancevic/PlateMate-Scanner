import { plateWhenOf, atMeal } from "../plateMode";
import { ServedGroup, ServedOne, ServedMenu } from "../components/Served";
import { w, wn, mealV, dateV, type Val } from "../words";
import type { Lang } from "../lang";
import { hasSteps, kindWord, kitchenMark, markWord } from "../recipeMark";
import { recipeName } from "../recipeDiff";
import { portionOf, uid } from "../pilot";
import { newNameFor } from "../recipeDiff";
import { RecipeBar } from "../components/RecipeBar";
import { EMPTY, ME, COACH, MEMBERS, isIdle, applyFilters, sortRows, kitchenLines, madeByLines, groupRows, type Filters, type Sort, type Context, type RecipeRow } from "../recipeFilter";
import { membersFor } from "../members";
import { needsCooking } from "../cookWords";
import { tasteForReq } from "../tasteChips";
import { Utensils, ChevronRight, Check } from "lucide-react";
import { draftSteps } from "../draftSteps";
import { canDrawCover } from "../covers";
import { equipmentOf } from "../personal";
import type { StepMark } from "../pilot";
import type { Meal } from "../pilot";
import { fmt, pdText } from "../ui";
import { batchUse, oneWord } from "../planned";
import type { Planned } from "../planned";

// DT79 (Milan 23 October 11:15): a recipe that makes pieces says what the plan takes of it, from today on
// a slot's own name as a value: English as written; another language says the meal in its words
const slotV = (name: string): Val => (l: Lang) => (l === "en" ? name : (mealV(name) as (l: Lang) => string | null)(l));
// DT81: how many pieces the plan takes from today, for Cook it's suggestion
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
function plannedCountOf(m: Meal, planned: Planned): number { return m.makes && m.makes.n >= 2 ? batchUse(planned, m.id, todayKey()).reduce((a, u) => a + u.n, 0) : 0; }
function batchLine(m: Meal, planned: Planned): string | null {
  if (!m.makes || m.makes.n < 2) return null;
  const d = new Date(), today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const use = batchUse(planned, m.id, today);
  if (!use.length) return null;
  const n = m.makes.n, unit = m.makes.unit, total = use.reduce((a, u) => a + u.n, 0);
  // DT81: a batch set in Cook it covers the plan when it is big enough
  const cook = m.cook && m.cook.n >= total ? m.cook.n : 0;
  const batches = cook ? 1 : Math.ceil(total / n - 1e-9), left = cook ? cook - total : batches * n - total;
  const day = (s: string) => dateV(new Date(`${s}T12:00:00`), { weekday: "long" }, "en");
  const leftText = left === 0 ? w("recipes.noneLeft") : w("recipes.nLeft", { n: left, unit: left === 1 ? oneWord(unit) : unit });
  const uses = use.map((u) => w("recipes.nOnDay", { n: u.n, day: day(u.date), slot: u.slot })).join(", ");
  return cook ? w("recipes.batchCooking", { makes: n, unit, uses, cook, left: leftText }) : batches > 1 ? wn("recipes.batchBatches", batches, { makes: n, unit, uses, left: leftText }) : w("recipes.batchLine", { makes: n, unit, uses, left: leftText });
}
import type { AppApi, MealFrom } from "./api";
import { showPlanOn } from "./PlanScreen";
import { ymd } from "../plan";
import { useEffect, useMemo, useRef, useState } from "react";
import { useKept } from "../kept";
import { PublishSheet, unpublishedOf, type Published } from "../components/PublishSheet";
import { localAs, isPreviewHost } from "../recipes";
import { useMetricsOwner } from "./MenuScreen";
import { resizeImageBase64 } from "../utils/image";
import { type PubState } from "../components/RecipePage";
import { planFor } from "../components/PlanIt";
import { LangRecipePage } from "../components/RecipeLang";
import { fromDraft } from "../steps";
import { recipePhotosOf, recipeHasPhotos, sig, allStepPics, stepPicOf } from "../photos";
import { coverIsDrawn, isDrawnPhoto } from "../covers";
import { MemberPage, MemberTile, SharePanel, aheadOf, membersLead, rowOfShared, MEMBERS_CACHE, forgetMembers } from "../components/Members";
import { sharedOf, contentSig, type SharedRecipe } from "../members";
import { DeleteRecipe, type DeleteChoice } from "../components/DeleteRecipe";
import { deletePlan, deletedLine, forgetRecipe } from "../recipeDelete";
import { foodNames, originalFoodsOf, diffFoods } from "../stepsState";
import { useRecipeIn, RecipeInFlow, mealFromRead } from "../components/RecipeInBlock";
import { RecipeAddTiles, type RecipeStart } from "../components/RecipeAddMenu";
import { log } from "../log";
import type { InFlow } from "../components/RecipeIn";
import { whenWords, stepsTicked, dayIn, dayWord } from "../cooking";
import { dishesOf, draftOfDish, type MealDish } from "../myMeals";
import { DishPage } from "../components/DishPage";
import { RecipePage } from "../components/RecipePage";

export function RecipesScreen(p: AppApi) {
  const { state, setState, setTab } = p;
  // DT227 (0.3.61, board Stories167): a draft of this recipe saved for later on the Plate; Continue opens it there
  const savedOf = (id: string) => {
    const x = (state.later ?? []).find((l) => (l.kind === "cook" ? l.cook?.recipeId === id : l.plate?.fromRecipe === id));
    if (!x) return null;
    const at = new Date(x.kind === "cook" ? x.cook!.startedAt : x.plate?.plateAt ?? x.at), n = x.kind === "cook" ? x.cook!.steps ?? 0 : 0;
    const sub = x.kind === "cook" ? (n ? w("recipes.savedCookingTicked", { when: whenWords(at), ticked: stepsTicked(x.cook!), n }) : w("recipes.savedCooking", { when: whenWords(at) })) : w("recipes.savedPlate", { when: whenWords(at) });
    return { sub, go: () => { p.continueLater(x.id); setTab("journey"); } };
  };
  // R6 (0.2.43, Milan 19:45 to 19:58, board RS14): add a recipe here, the same block as the Plate; it saves to My recipes
  const recipeIn = useRecipeIn({ kitchens: p.personal.kitchens ?? [], region: p.region, onError: (m) => p.notify(m), pdRef: p.pdRef, fitPd: p.fitPd });
  async function saveRead(f: Extract<InFlow, { kind: "read" }>) {
    const { meal, fresh } = await mealFromRead(f, state.foods);
    setState((s) => ({ ...s, foods: [...s.foods, ...fresh], meals: [meal, ...s.meals] }));
    recipeIn.setInFlow(null);
    log("recipe_in", { how: f.url ? "link" : "shot", result: "saved" });
    p.landOnRecipe(meal.id, w("recipes.makeItPutsItOn"), w("recipes.savedInMyRecipes"), "recipes");
  }
  // coaches publish recipes (canvas board R5); what is published already, by the recipe it came from
  // Cook (boards RG0 to RG5): a coach is a cook and publishes; a client is a cook when their coach switched it on, and sends
  // the recipe to their coach. Without accounts, coach mode on this phone is the coach and otherwise their client.
  const client = !p.user && !p.coach;
  // kept on the phone from the last visit, so the buttons are there when the screen opens (Milan, 11 October 2026)
  const keptKey = p.user?.uid ?? (client ? "client" : "local");
  const [cook, setCook] = useKept<{ cook: boolean; direct: boolean }>(`cook-${keptKey}`, { cook: false, direct: false });
  const isCoach = cook.cook;
  const approver = String(p.profile?.coachName ?? "").trim().split(/\s+/)[0] || w("recipes.yourCoach");
  // the cook's own recipes on the site, where each one is, by the recipe they came from (board RG3)
  const [published, setPublished] = useKept<Record<string, Published>>(`published-${keptKey}`, {});
  const [publishing, setPublishing] = useState<string | null>(null);
  // the recipe's own page (0.2.5+r11, board S3, R8 to R11): which recipe is open
  const [openId, setOpenId] = useState<string | null>(null);
  // DT268 (0.3.118, board Stories201): Served plates: the chip shows them alone; one of them open
  const [servedOn, setServedOn] = useState(false), [servedOpen, setServedOpen] = useState<string | null>(null), [menuOpen, setMenuOpen] = useState<string | null>(null);
  // DT278 (0.3.145): a plate opened from its day; before any return, so the hooks keep their order
  useEffect(() => { if (p.servedGo) { setServedOpen(p.servedGo); p.servedGone(); } }, [p.servedGo]); // eslint-disable-line react-hooks/exhaustive-deps
  const servedN = (p.state.served ?? []).length;
  const patchMeal = (id: string, patch: Partial<Meal>) => setState((s) => ({ ...s, meals: s.meals.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  // R4: a live recipe whose page has a photo and the app has none takes the page's photo once, as its cover
  useEffect(() => {
    for (const m of state.meals) {
      const pub = published[m.id];
      if (!pub?.hasPhoto || !pub.slug || m.pagePhotoTaken || recipeHasPhotos(m) || (pub.status && pub.status !== "live")) continue;
      fetch(`/r/${pub.slug}/photo.jpg`).then((r) => (r.ok ? r.blob() : null)).then((b) => new Promise<string | null>((res) => {
        if (!b || !b.type.startsWith("image/")) return res(null);
        const fr = new FileReader(); fr.onload = () => res(String(fr.result)); fr.onerror = () => res(null); fr.readAsDataURL(b);
      })).then((data) => {
        if (!data) return;
        // the page's photo is the live photo, so the live page has not changed (R12)
        setState((s) => ({ ...s, meals: s.meals.map((x) => (x.id === m.id && !recipeHasPhotos(x) && !x.pagePhotoTaken ? { ...x, photo: data, photos: [], pagePhotoTaken: true, ...(x.publish?.sent ? { publish: { ...x.publish, sent: { ...x.publish.sent, photo: `own:${sig(data)}` } } } : {}) } : x)) }));
      }).catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [published, state.meals.length]);
  useEffect(() => {
    fetch("/api/my-recipes", { headers: localAs(client) }).then((r) => (r.ok ? r.json() : { recipes: [] })).then((d) => {
      setCook({ cook: Boolean(d.cook), direct: Boolean(d.direct) });
      setPublished(Object.fromEntries((d.recipes ?? []).filter((r: Published) => r.mealId).map((r: Published) => [r.mealId!, r])));
    }).catch(() => {});
  }, [p.user?.uid, client]);
  const first = (n?: string | null) => String(n ?? "").trim().split(/\s+/)[0] || "";
  // the byline: From Milan's kitchen (RF4 Q9)
  const author = first(p.user?.name);
  const pubState = (id: string, draft: boolean): PubState => { const x = published[id]; return x ? (x.status === "waiting" || x.waiting ? "waiting" : x.status === "down" ? "down" : x.status === "back" ? "back" : "live") : draft ? "draft" : null; };
  const pubMeal = state.meals.find((m) => m.id === publishing);
  // the Recipes tab (X0 and Y1, 10 October 2026): My recipes and Coach's recipes; Members as a third tab (0.2.11, CO2);
  // DT126c (0.2.106, board Stories74; Milan 25 October 15:08): the tabs are gone. One list under one bar, and who made a recipe
  // is a filter, Made by. The address keeps it: ?made=me|coach|members|<name>|none; the old view= and member= still read.
  const q = () => { try { return new URLSearchParams(location.search); } catch { return new URLSearchParams(); } };
  const madeFromUrl = (): string | null => { const u = q(); const made = u.get("made"); if (made) return made; const m = u.get("member") ?? u.get("cook"); if (m) return m; const v = u.get("view"); return v === "members" ? MEMBERS : v === "coach" ? COACH : null; };
  // DT346 (0.3.210, board Stories313; Coach Milan 30 November 2026, 17:06 and the Go at 17:59): two lists on top, My recipes and
  // Others (the coach's and the members'), in place of Made by. Made by stays inside, for a member's name from their page. The
  // address keeps the list: ?list=others, or a made= that names someone else.
  // DT346 release 2 (0.3.211): a third list, My meals, ?list=meals
  type List = "mine" | "others" | "meals";
  const listFromUrl = (): List => { const u = q(); if (u.get("list") === "others") return "others"; if (u.get("list") === "meals") return "meals"; const m = madeFromUrl(); return m && m !== ME ? "others" : "mine"; };
  const toUrl = (made: string | null, lst: List = "mine") => { try { if (/^\/my-recipes\/?$/.test(location.pathname)) { const qs = made ? `?made=${encodeURIComponent(made)}` : lst !== "mine" ? `?list=${lst}` : ""; history.replaceState(history.state, "", `${location.pathname}${qs}`); } } catch { /* the address stays */ } };
  const [memberList, setMemberList] = useState<SharedRecipe[] | null>(null);
  const [owner, setOwner] = useState(false), [loadingMembers, setLoadingMembers] = useState(false), [membersErr, setMembersErr] = useState("");
  const [memberOpen, setMemberOpen] = useState<string | null>(null);
  // the members' list, kept for a minute in the tab (DT126c: Recipes loads it on every open, and the server allows 30 calls a
  // minute from one address); a share, a take back or a take down asks again at once (force)
  const loadMembers = (force = false) => {
    const KEY = MEMBERS_CACHE;
    if (!force) { try { const c = JSON.parse(sessionStorage.getItem(KEY) ?? "null"); if (c && c.uid === (p.user?.uid ?? "") && Date.now() - c.at < 60_000) { setMemberList(c.recipes); setOwner(Boolean(c.owner)); return; } } catch { /* no cache */ } }
    setLoadingMembers(true); setMembersErr("");
    fetch("/api/members").then(async (r) => { const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || w("recipes.membersDidnTLoadTry")); setMemberList(d.recipes ?? []); setOwner(Boolean(d.owner)); try { sessionStorage.setItem(KEY, JSON.stringify({ at: Date.now(), uid: p.user?.uid ?? "", recipes: d.recipes ?? [], owner: Boolean(d.owner) })); } catch { /* no room */ } })
      .catch((e) => setMembersErr(e.message)).finally(() => setLoadingMembers(false));
  };
  // loaded when Recipes opens (from the minute's cache when there is one) and fresh when the tab is tapped again
  useEffect(() => { loadMembers(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [p.user?.uid]);
  // the Recipes tab tapped again: the list fresh, past the minute's cache (a member's new share shows); a tap in the first
  // seconds after the page loaded only closes an open recipe
  const tapped = useRef(p.recipesHome);
  useEffect(() => { if (p.recipesHome === tapped.current) return; tapped.current = p.recipesHome; if (performance.now() > 3000) loadMembers(true); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [p.recipesHome]);
  // a share or a take back of yours: the list again at once
  const sharedIds = state.meals.filter((m) => m.members).map((m) => m.members!.id).sort().join(",");
  const firstShared = useRef(true);
  useEffect(() => { if (firstShared.current) { firstShared.current = false; return; } forgetMembers(); loadMembers(true); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [sharedIds]);
  // MB4 (0.2.66, Milan 21:14): Chef Mealan's picture of a shared recipe reaches members when they see no cover or an older
  // picture; your own photos never go without your pick (Change the cover on the recipe)
  const coverSent = useRef(new Set<string>());
  useEffect(() => {
    for (const m of state.meals) {
      if (!m.members) continue;
      const photos = recipePhotosOf(m), drawn = photos.find((x) => isDrawnPhoto(m, x));
      if (!drawn || sig(drawn) === m.members.coverSig || coverSent.current.has(m.id + sig(drawn))) continue;
      if (m.members.coverSig && photos.some((x) => sig(x) === m.members!.coverSig && !isDrawnPhoto(m, x))) continue;
      coverSent.current.add(m.id + sig(drawn));
      const sh = m.members, recipe = sharedOf(m, sh.kitchen), want = sig(drawn);
      void resizeImageBase64(drawn, 640, 480).catch(() => null).then((cover) => cover && fetch("/api/members", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id: sh.id, recipe, cover, coverKind: "drawn", named: sh.named, name: p.user?.name ?? "" }) })
        .then((r) => { if (r.ok) { setState((s) => ({ ...s, meals: s.meals.map((x) => (x.id === m.id && x.members ? { ...x, members: { ...x.members, coverSig: want, sent: contentSig(recipe) } } : x)) })); loadMembers(true); } }).catch(() => {}));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.meals]);
  // a change to a shared recipe reaches members (CO4b): the name, the foods, the amounts, the steps; the cover stays
  useEffect(() => {
    for (const m of state.meals) {
      if (!m.members) continue;
      const recipe = sharedOf(m, m.members.kitchen), now = contentSig(recipe);
      if (now === m.members.sent) continue;
      const id = m.members.id, named = m.members.named;
      fetch("/api/members", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, recipe, named, name: p.user?.name ?? "" }) })
        .then((r) => { if (r.ok) setState((s) => ({ ...s, meals: s.meals.map((x) => (x.id === m.id && x.members ? { ...x, members: { ...x.members, sent: now } } : x)) })); })
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.meals]);
  const ahead = aheadOf(p);
  // the realistic photo test (0.2.13): the owner only, on the preview (and here, on this computer, for the walkthroughs)
  const isOwner = useMetricsOwner(true);
  const testOn = isOwner && p.ai.on && (isPreviewHost(location.host) || (["localhost", "127.0.0.1"].includes(location.hostname) && (() => { try { return localStorage.getItem("chefmealan-try-photo") === "1"; } catch { return false; } })()));
  // R17 (0.2.45): Chef Mealan's ideas wait at the top of Mine until made once or removed
  const mine = [...state.meals.filter((m) => m.from !== "coach" && m.idea), ...state.meals.filter((m) => m.from !== "coach" && !m.idea)], fromCoach = state.meals.filter((m) => m.from === "coach");
  const photoOf = (m: Meal) => state.feedback.find((f) => f.meal.id === m.id && f.photo)?.photo ?? state.feedback.find((f) => f.meal.title === m.title && f.photo)?.photo ?? null;
  const madeTimes = (m: Meal) => state.feedback.filter((f) => (f.meal.id === m.id || f.meal.title === m.title) && f.status === "eaten").length;
  const lastRating = (m: Meal) => state.feedback.find((f) => (f.meal.id === m.id || f.meal.title === m.title) && f.taste)?.taste ?? "";
  // DT126 and DT126c: the one filter set, the rows of every source, the groups
  const [bar, setBarState] = useState<Filters>(() => ({ ...EMPTY, madeBy: madeFromUrl() }));
  const [list, setListState] = useState<List>(listFromUrl);
  // DT346 release 2: the dishes of My meals, made from the meals in my days each time; nothing of it is stored
  const dishes = useMemo(() => { return dishesOf(state.feedback, state.meals); }, [state.feedback, state.meals]);
  const [dishOpen, setDishOpen] = useState<string | null>(null);
  const [dishQ, setDishQ] = useState("");
  // Recipe builder for a dish: a draft that lives here until Save; Cancel leaves it and nothing is written
  const [builder, setBuilder] = useState<Meal | null>(null);
  const othersOf = (made: string | null) => Boolean(made && made !== ME);
  const setBar = (f: Filters) => { setBarState(f); const lst = f.madeBy === ME ? "mine" : othersOf(f.madeBy) ? "others" : list; if (lst !== list) setListState(lst); if (f.madeBy !== bar.madeBy || lst !== list) toUrl(f.madeBy, lst); };
  const setList = (lst: List) => { setDishOpen(null); setListState(lst); setBarState((f) => ({ ...f, madeBy: null })); toUrl(null, lst); };
  const [sort, setSort] = useState<Sort>("new"); // DT347 (0.3.199, Coach Milan 26 November 10:43): Newest is the default; For your day keeps each source's own order
  const rowOfMeal = (m: Meal): RecipeRow => { const o = portionOf(m); return { id: m.id, title: m.title, foods: m.items.map((i) => i.food.name), steps: m.steps ?? [], kitchen: m.kitchen ?? null, source: m.from === "coach" ? "coach" : "me", cook: "", unnamed: Boolean(m.members && !m.members.named), at: m.savedAt, made: madeTimes(m), kcal: o ? Math.round(o.kcal) : null, pd: o?.pd ?? null }; };
  // the members' rows: the allergy filter and the rank for your day first (membersFor); a recipe of yours shared with members is one row, under me
  const safeMembers = memberList ? membersFor(memberList.filter((r) => !r.mine), { target: ahead?.target ?? null, kitchens: p.personal.kitchens ?? [], allergies: p.safety.allergies ?? [], kitchen: null }) : [];
  const rows: RecipeRow[] = [...mine.map(rowOfMeal), ...fromCoach.map(rowOfMeal), ...safeMembers.map(rowOfShared)];
  const ctx: Context = { target: ahead?.target ?? null, dayKcal: p.numbersFor(new Date())?.kcal ?? null, myFoods: state.foods.map((x) => x.name), needsCooking };
  const inList = (r: RecipeRow) => (list === "mine" ? r.source === "me" : r.source !== "me");
  const listRows = rows.filter(inList), nMine = rows.filter((r) => r.source === "me").length, nOthers = rows.length - nMine;
  const kept = sortRows(applyFilters(listRows, bar, ctx), sort);
  const groups = groupRows(kept, p.coachLabel);
  const idle = isIdle(bar);
  const mealOf = new Map(state.meals.map((m) => [m.id, m])), sharedOfId = new Map(safeMembers.map((r) => [r.id, r]));
  const mealTile = (m: Meal) => {
    // R7: one tap per recipe: the cover (or the newest plate photo), the name, the foods, where the recipe is
    const own = recipePhotosOf(m), photo = own[0] ?? photoOf(m), n = madeTimes(m), rating = lastRating(m);
    const vid = (m.steps?.length ?? 0) > 0 && allStepPics(m, m.steps!) ? stepPicOf(m, m.steps![m.steps!.length - 1])!.src : null;
    const st = isCoach ? pubState(m.id, Boolean(m.publish)) : null;
    return (
      <button type="button" className="card recipe-tile" key={m.id} onClick={() => setOpenId(m.id)} aria-label={w("recipes.open", { title: m.title })}>
        {/* DT254 (0.3.105, board Stories187; Coach Milan 13:06): a recipe with a steps video has ▶ in the middle of its cover */}
        {vid
          ? <span className="recipe-tile-cover"><img src={photo ?? vid} alt="" />{coverIsDrawn(m) && own[0] === photo && <span className="tile-drawn">{w("recipes.drawnByChef")}</span>}<span className="tile-play" aria-hidden="true">▶</span></span>
          : photo
          ? (coverIsDrawn(m) && own[0] === photo ? <span className="recipe-tile-cover"><img src={photo} alt="" /><span className="tile-drawn">{w("recipes.drawnByChef")}</span></span> : <img src={photo} alt="" />)
          : <div className="recipe-tile-blank"><span><Utensils size={28} />{m.cover?.state === "tomorrow" && <small>{w("recipes.pictureTomorrow")}</small>}</span></div>}
        <div className="recipe-tile-body">
          <div className="card-top"><b className="tile-name">{recipeName(m, p.state.meals)}</b><ChevronRight size={20} className="tile-go" /></div>
          {/* R21 (0.2.49, board RS20): a tile says what one portion is; the foods are on the recipe's page */}
          <small>{(() => { const o = portionOf(m); return o ? w(o.n > 1 ? "recipes.tileOneMakes" : "recipes.tileOne", { word: o.word, kcal: fmt(o.kcal, 0), protein: fmt(o.protein, 0), pd: pdText(o.pd), n: o.n }) : wn("recipes.nFoods", m.items.length); })()}{rating ? ` · ${rating}` : ""}{n ? ` · ${wn("recipes.madeTimes", n)}` : ""}</small>
          {/* DT202 (0.3.75): From the kitchen, or On paper */}
          {/* DT346 (0.3.210): Meal or Recipe first, then From the kitchen or On paper, side by side */}
          {(() => { const k = kitchenMark(m, state.feedback), rec = hasSteps(m); return <span className="tile-marks"><small className={`tile-kind ${rec ? "recipe" : "meal"}`}>{kindWord(rec)}</small><small className={`tile-mark ${k.cooked ? "cooked" : "paper"}`}>{markWord(k)}</small></span>; })()}
          {m.idea && <small className="tile-state">{m.idea.from === "photo" ? w("recipes.anIdeaFromAPhoto") : w("recipes.chefSIdea")}</small>}
          {m.members && <small className="tile-state live">{m.members.named ? w("recipes.sharedWithMembers") : w("recipes.sharedWithMembersNoName")}</small>}
          {st && <small className={`tile-state ${st}`}>{st === "live" ? w("recipes.liveOnChefmealanCom") : st === "down" ? w("recipes.takenDown") : st === "waiting" ? w("recipes.waitingFor", { who: approver }) : st === "back" ? w("recipes.sentBackBy", { who: approver }) : w("recipes.draft")}</small>}
        </div>
      </button>
    );
  };
  const opened = openId ? state.meals.find((m) => m.id === openId) ?? null : null;
  // IM23c (0.2.23): after How was it, the recipe the meal made or changed opens here, with one line for today
  const [landed, setLanded] = useState<{ id: string; line: string; title?: string; back?: "recipes" } | null>(null);
  // DT84 (Milan 23 October 20:58, 24 October 00:46 to 09:44): after a meal is made, the Made today card sits under the photos
  // and its line ends with Share with Coach Milan; a tap asks what the coach should do with it, as on Today
  const [askShare, setAskShare] = useState(false);
  // R19 (0.2.47, board RS18): a meal opened from Today or Plan: the way back, and the slot it is planned for with its buttons
  const [cameFrom, setCameFrom] = useState<{ id: string; from: MealFrom } | null>(null);
  // DT149 (0.2.130): the day of the meal the recipe was opened from: the moment, planning, or a day gone by
  const slotWhen = () => { const sl = cameFrom && openId && cameFrom.id === openId ? cameFrom.from.slot : null; return sl ? plateWhenOf({ date: sl.date, time: sl.time, ...(cameFrom!.from.tab === "home" ? { mode: "eat" as const } : {}) }) : null; };
  useEffect(() => {
    const l = p.landing; if (!l) return;
    if (state.meals.some((m) => m.id === l.id)) { setOpenId(l.id); if (!l.quiet) setLanded(l); setCameFrom(l.from ? { id: l.id, from: l.from } : null); }
    p.clearLanding();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.landing]);
  // DT363 (0.3.217, board Stories319): New recipe opens Recipe builder as an empty template; Screenshot and Link take a recipe
  // in, as before. The long press menu on Recipes hands its start here, and it is carried out once.
  const startRecipe = (st: RecipeStart) => {
    if (st.kind === "new") { setBuilder({ id: uid(), title: "", items: [], steps: [], savedAt: new Date().toISOString() } as unknown as Meal); return; }
    if (st.kind === "link") { recipeIn.setInFlow({ kind: "link", url: "" }); return; }
    void recipeIn.addShots(st.files, []);
  };
  const started = useRef(0);
  useEffect(() => {
    const st = p.recipeStart; if (!st || st.n === started.current) return;
    started.current = st.n; p.takeRecipeStart(); setOpenId(null); setLanded(null); setDishOpen(null); setList("mine"); startRecipe(st);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.recipeStart]);
  // R8, choice A (Milan 02:38): the Recipes tab tapped on an open recipe goes to the list, as a tab does in most apps
  const homeTaps = useRef(p.recipesHome);
  useEffect(() => {
    if (p.recipesHome === homeTaps.current) return;
    homeTaps.current = p.recipesHome; setOpenId(null); setLanded(null); p.clearOpenFromPath();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.recipesHome]);
  // R8 (0.2.31): the address names a recipe (a reload, Back, a saved link): it opens once it is here; the account may bring it a moment later
  useEffect(() => {
    const id = p.openFromPath; if (!id) return;
    const m = state.meals.find((x) => x.id === id); if (!m) return;
    setOpenId(id); p.clearOpenFromPath();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.openFromPath, state.meals]);
  // IM22c (0.2.22): after Delete recipe, a line on Recipes says what was done
  const [deleted, setDeleted] = useState<{ title: string; line: string } | null>(null);
  // IM22 (0.2.22): what others see goes first; if that fails, nothing is deleted. The recipe then leaves the state, and its
  // photos and screenshots leave the phone and the account with the next save (isOrphan). Meals, portions left and foods stay.
  const deleteRecipe = async (m: Meal, c: DeleteChoice) => {
    const pub = published[m.id] ?? null, plan = deletePlan(m, state, pub);
    const did = { members: false, page: false };
    if (m.members && c.members) {
      const r = await fetch(`/api/members/${encodeURIComponent(m.members.id)}`, { method: "DELETE" }).catch(() => null);
      if (!r?.ok) throw new Error(w("recipes.couldntTakeBackFromMembers"));
      did.members = true;
    }
    // a page that is live or waiting goes when ticked; one already down or sent back loses its content without a tick
    const pageTick = plan.page === "live" || plan.page === "live+waiting" || plan.page === "waiting";
    if (pub?.slug && (pageTick ? c.page : true)) {
      const r = await fetch(`/api/recipes/${encodeURIComponent(pub.slug)}?forget=1`, { method: "DELETE", headers: localAs(client) }).catch(() => null);
      if (!r?.ok) throw new Error(did.members ? w("recipes.takenBackButPageNotDown") : w("recipes.pageNotDown"));
      did.page = pageTick;
    }
    // the record that a picture was drawn for it (the day's count stays)
    if (m.cover?.state === "drawn" || m.coverSig) void fetch(`/api/cover/${encodeURIComponent(m.id)}`, { method: "DELETE" }).catch(() => {});
    // DT359 (0.3.205, board DT359): the recipe goes to the bin for 30 days, as it is, with its photos and screenshots. What was
    // taken back from Members or taken down is not in the copy: Restore does not share it again.
    { const took = Boolean(pub?.slug && (pageTick ? c.page : true)); const { members: _mb, publish: _pb, ...rest } = m;
      p.binIt("recipes", { ...rest, ...(did.members ? {} : m.members ? { members: m.members } : {}), ...(took ? {} : m.publish ? { publish: m.publish } : {}) }); }
    setOpenId(null);
    setPublished((x) => { const y = { ...x }; delete y[m.id]; return y; });
    setState((s) => forgetRecipe(s, m));
    setDeleted({ title: m.title, line: deletedLine(plan, did, approver) });
    if (memberList && did.members) { forgetMembers(); setMemberList(memberList.filter((r) => r.id !== m.members!.id)); }
  };

  // R12c (0.2.5+r13, board S4): closing the sheet after a publish says so once
  const [justLive, setJustLive] = useState<string | null>(null);
  // Publish the changes on the recipe's page publishes at once; the sheet opens to show it worked (0.2.5+r14)
  const [publishNow, setPublishNow] = useState(false);
  const closeSheet = () => { if (justLive && pubMeal) p.notify(w("recipes.publishedIsLive", { title: justLive })); setJustLive(null); setPublishNow(false); setPublishing(null); };
  const sheet = pubMeal && <PublishSheet meal={pubMeal} cards={state.feedback} author={author} published={published[pubMeal.id] ?? null} close={closeSheet}
    onDone={(r) => { if (r?.status === "live" && !r.waiting) setJustLive(r.title); setPublished((x) => { const y = { ...x }; if (r) y[pubMeal.id] = r; else delete y[pubMeal.id]; return y; }); }}
    onMeal={(patch) => setState((s) => ({ ...s, meals: s.meals.map((x) => (x.id === pubMeal.id ? { ...x, ...patch } : x)) }))}
    direct={cook.direct} approver={approver} client={client} publishNow={publishNow} />;
  // CO3: a member's recipe
  const member = memberOpen ? memberList?.find((r) => r.id === memberOpen) ?? null : null;
  if (member) return <MemberPage r={member} ahead={ahead} p={p} owner={owner} close={() => setMemberOpen(null)} toCook={(n) => { setMemberOpen(null); setListState("others"); setBarState((f) => ({ ...f, madeBy: n }));
      // closing the recipe steps the browser back; the cook goes into the address once that step has landed
      let done = false; const put = () => { if (done) return; done = true; window.removeEventListener("popstate", put); toUrl(n); };
      window.addEventListener("popstate", put); window.setTimeout(put, 900); }}
    takeDown={() => { fetch(`/api/members/${encodeURIComponent(member.id)}`, { method: "DELETE" }).then(() => { setMemberOpen(null); loadMembers(true); p.notify(w("recipes.takenDownForEveryMember")); }).catch(() => {}); }} />;
  if (servedOpen && !opened) return <ServedOne p={p} id={servedOpen} back={() => setServedOpen(null)} />;
  if (menuOpen && !opened && (p.state.servedMenus ?? []).some((m) => m.visit === menuOpen)) return <ServedMenu p={p} visit={menuOpen} back={() => setMenuOpen(null)} />;
  // DT346.6b (0.3.211): Recipe builder for a dish of My meals. Save to My recipes writes one recipe, with the dish's key; the
  // meals I ate are not touched. Cancel goes back to the dish.
  if (builder) {
    const d = dishes.find((x) => { return x.key === builder.fromMeal?.key; });
    return <RecipePage key={builder.id} meal={builder} cards={[]} foods={state.foods} cook={false} state={null} pub={null} approver={approver} direct={cook.direct}
      builder={{ line: !builder.fromMeal ? w("recipes.builderNew") : d ? wn("recipes.builderFromMeal", d.n) : w("recipes.builderFromMealOnce"), save: w("recipes.saveToMyRecipes") }}
      onPatch={(patch) => { const m = { ...builder, ...patch, id: builder.id, savedAt: new Date().toISOString() } as Meal; setState((s) => ({ ...s, meals: [m, ...s.meals] })); setBuilder(null); setDishOpen(null); setOpenId(m.id); }}
      onRename={(t) => setBuilder((b) => (b ? { ...b, title: t } : b))} onMakeIt={() => {}} onPublish={() => {}} onDelete={null} close={() => setBuilder(null)} />;
  }
  const dishShown = dishOpen && !opened ? dishes.find((x) => { return x.key === dishOpen; }) ?? null : null;
  if (dishShown) return <DishPage p={p} d={dishShown} back={() => setDishOpen(null)} prep={() => setBuilder(draftOfDish(dishShown, uid(), new Date().toISOString()))} />;
  // DT346.6c: a recipe made from a dish of My meals says so, and leads back to the dish
  const fromDishOf = (m: Meal) => { const k = m.fromMeal?.key; const d = k ? dishes.find((x) => x.key === k) : null;
    return d ? { label: wn("recipe.fromMyMeal", d.n, { title: d.title }), open: () => { setOpenId(null); setListState("meals"); toUrl(null, "meals"); setDishOpen(d.key); } } : null; };
  // R8 to R11: the recipe's page; publishing opens the Publish sheet over it
  if (opened) return (
    <>
      <LangRecipePage onSaveNew={(x) => { const m = { ...x, id: uid(), title: newNameFor(opened.title, opened.items, x.items, state.meals.map((y) => y.title)), savedAt: new Date().toISOString(), basedOn: { id: opened.id, title: opened.title } } as Meal; setState((s) => ({ ...s, meals: [m, ...s.meals] })); setOpenId(m.id); }} onCardChange={(id, ch) => p.changeCard(id, ch)} onCardDelete={(id) => p.deleteCard(id, true)} aiOn={p.ai.on} translate={(id) => p.translateRecipe(id)} key={opened.id} meal={opened} saved={savedOf(opened.id)} plannedLine={batchLine(opened, p.planned)} plannedCount={plannedCountOf(opened, p.planned)} cards={state.feedback} foods={state.foods} cook={isCoach} state={isCoach ? pubState(opened.id, Boolean(opened.publish)) : null}
        pub={published[opened.id] ?? null} approver={approver} direct={cook.direct} unpublished={isCoach ? unpublishedOf(opened, published[opened.id] ?? null, state.feedback) : []}
        onPatch={(patch) => patchMeal(opened.id, patch)} onRename={(t) => p.renameMeal(opened.id, t)} fromDish={fromDishOf(opened)}
        landing={landed && landed.id === opened.id ? (() => {
          const card = landed.title === "✓ Made today" ? state.feedback.find((f) => f.status === "eaten" && (f.recipeId === opened.id || f.meal?.id === opened.id)) : undefined;
          const canShare = Boolean(card && p.profile.coachId);
          return (
          <section className="card dl-done rq-landed" role="status">
            <div className="card-top"><b>{landed.title ?? w("recipes.savedInMine")}</b>{/* R6: saved from Recipes, the way back is the Recipes list */}{landed.back === "recipes" ? <button className="link" onClick={() => { setLanded(null); setOpenId(null); }}>{w("recipes.recipes")}</button> : <button className="link" onClick={() => { setLanded(null); setOpenId(null); setTab("home"); }}>{w("recipes.today")}</button>}</div>
            {(landed.line || canShare) && <small className="muted">{landed.line}{canShare && <> {card!.shared ? <span className="rq-shared">{w("recipes.sharedWithCoach", { coach: p.coachLabel })}</span> : <button className="link rq-share-link" onClick={() => setAskShare((x) => !x)}>{w("recipes.shareWithCoach", { coach: p.coachLabel })}</button>}</>}</small>}
            {canShare && !card!.shared && askShare && (
              <div className="rq-share-ask">
                <small className="muted">{w("recipes.whatShouldCoachDo", { coach: p.coachLabel })}</small>
                <div className="button-row">{([["look", w("recipes.lookAtThis")], ["ok", w("recipes.wasThisOk")], ["help", w("recipes.helpMeNextTime")]] as const).map(([k, l]) => (
                  <button key={k} className="pill pill-small" onClick={() => { p.shareCard(card!.id, k); setAskShare(false); }}>{l}</button>
                ))}<button className="link" onClick={() => setAskShare(false)}>{w("recipes.cancel")}</button></div>
              </div>
            )}
          </section>); })() : null}
        coverToday={Boolean((() => { /* DT312 (0.3.201): a cook ends on Today, not on this page, so the line shows for the day the meal was eaten, however the page is opened */ const c = state.feedback.find((f) => f.status === "eaten" && (f.recipeId === opened.id || f.meal?.id === opened.id)); return c?.coverAsk === "used" && c.photo && recipePhotosOf(opened)[0] === c.photo && new Date(c.createdAt).toDateString() === new Date().toDateString(); })())}
        top={cameFrom && cameFrom.id === opened.id && cameFrom.from.slot ? <SlotBar p={p} from={cameFrom.from} back={() => { const tab = cameFrom.from.tab; setCameFrom(null); setOpenId(null); p.setTab(tab); }} /> : null}
        backLabel={cameFrom && cameFrom.id === opened.id ? (cameFrom.from.tab === "home" ? w("recipes.today") : cameFrom.from.tab === "journey" ? w("tab.plate") : w("recipes.plan")) : undefined}
        openOriginal={opened.basedOn && state.meals.some((m) => m.id === opened.basedOn!.id) ? () => { setLanded(null); setOpenId(opened.basedOn!.id); } : null}
        onMakeIt={() => { const w = slotWhen(); const sl = cameFrom?.from.slot; const m = sl ? p.planned[sl.date]?.[sl.slotId] : undefined;
          // DT149 (0.2.130): a meal of another day opens on the Plate as that meal: planning, or adding what you ate
          if (w && w !== "now" && sl) { setOpenId(null); p.fillOnPlate({ date: sl.date, slotId: sl.slotId, name: sl.name, time: sl.time, dayName: new Date(`${sl.date}T12:00:00`).toLocaleDateString("en-GB", { weekday: "long" }), mealId: m?.mealId ?? opened.id }, m?.items ? { id: m.mealId ?? opened.id, title: m.title, items: m.items, portion: m.portion ?? 0, savedAt: "" } : opened, m?.title ?? opened.title, cameFrom.from.tab === "plan" ? "plan" : undefined); return; }
          setOpenId(null); p.openOnPlate(opened, cameFrom && cameFrom.id === opened.id && cameFrom.from.tab === "plan" ? { from: "plan" } : undefined); }}
        onCookIt={(m?: Meal) => { setOpenId(null); setLanded(null); p.openOnPlate(m ?? opened, { cook: true }); }}
        makeAs={(() => { const sw = slotWhen(), sl = cameFrom?.from.slot; if (!sw || sw === "now" || !sl) return null; const d = dateV(new Date(`${sl.date}T12:00:00`), { weekday: "long" });
          return sw === "plan" ? { label: w("recipes.changeItOnThePlate"), hint: w("recipes.plannedForHint", { day: d, meal: mealV(sl.name, true) }) }
            : { label: w("recipes.changeItOnThePlate"), hint: w("recipes.goneByHint", { day: d, meal: mealV(sl.name, true), time: sl.time }) }; })()} onPublish={(now) => { setPublishNow(Boolean(now)); setPublishing(opened.id); }}
        onDelete={<DeleteRecipe key={`del-${opened.id}`} plan={deletePlan(opened, state, published[opened.id] ?? null)} slug={published[opened.id]?.slug ?? null} approver={approver} run={(c) => deleteRecipe(opened, c)} />}
        close={() => { const back = cameFrom && cameFrom.id === opened.id ? cameFrom.from.tab : null; setOpenId(null); setLanded(null); setCameFrom(null); if (back) p.setTab(back); }}
        tryPhoto={testOn ? async (model: string) => {
          const r = await fetch("/api/cover", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ test: true, style: "photo", model, recipeId: opened.id, title: opened.title, items: opened.items.filter((i) => i.grams > 0).map((i) => ({ name: i.food.name, grams: i.grams })) }), signal: AbortSignal.timeout(90000) });
          const d = await r.json().catch(() => ({}));
          if (!r.ok || typeof d.image !== "string") throw new Error(d.error || (d.tomorrow ? w("recipes.twentyTestsTodayMoreTomorrow") : w("recipes.noPictureCameBackTry")));
          return await resizeImageBase64(d.image, 960, 720).catch(() => d.image);
        } : null}
        membersPanel={opened.from === "coach" || opened.from === "members" ? null
          : <SharePanel key={opened.id} meal={opened} p={p} made={opened.members ? memberList?.find((r) => r.id === opened.members!.id)?.made ?? null : null} onPatch={(patch) => patchMeal(opened.id, patch)} />}
        picture={p.ai.on && !opened.from && canDrawCover(opened) ? { count: p.cover.count, drawing: p.cover.drawing === opened.id, draw: () => p.cover.draw(opened), refresh: p.cover.refresh } : null}
        originalFoods={originalFoodsOf(opened, state.meals)} pdRef={p.pdRef} fitPd={p.fitPd} rates={p.rates} plan={planFor(p, opened.title, opened.items, opened.id)}
        draft={p.ai.on ? () => { const d = diffFoods(foodNames(opened.items), originalFoodsOf(opened, state.meals)); return draftSteps(opened, { library: state.foods.map((f) => f.name), equipment: equipmentOf(p.personal), kitchens: p.personal.kitchens ?? [], tastes: tasteForReq(p.personal.tasteChips, state.preferences), ...(d ? { changed: [...d.added.map((x) => `${x}: new`), ...d.gone.map((x) => `${x}: not in it any more`)] } : {}) }); } : null} />
      {sheet}
    </>
  );
  return (
    <>
      {/* 0.3.59 (Coach Milan 2 November 19:00): no cook strip on Recipes; it stays on Today and the Plate */}
      {deleted && (
        <section className="card dl-done" role="status">
          <div className="card-top"><b>{w("recipes.isDeleted", { title: deleted.title })}</b><button className="link" onClick={() => setDeleted(null)}>{w("recipes.ok")}</button></div>
          <small className="muted">{deleted.line ? `${deleted.line} ` : ""}{w("bin.inTheBin")} <button className="link bin-open" onClick={() => { setDeleted(null); p.openMenu("bin"); }}>{w("bin.openTheBin")}</button></small>
        </section>
      )}
      {/* DT359.2f: after Restore in the bin, Recipes says it is back */}
      {p.binBack && (
        <p className="small bin-back" role="status">{w(p.binBack.shots === 1 && !p.binBack.photos ? "bin.isBackShot" : p.binBack.photos === 1 && !p.binBack.shots ? "bin.isBackPhoto" : p.binBack.shots + p.binBack.photos > 0 ? "bin.isBackPics" : "bin.isBack", { title: p.binBack.title })} <button className="link" onClick={p.clearBinBack}>{w("recipes.ok")}</button></p>
      )}
      {recipeIn.inFlow
        ? <RecipeInFlow flow={recipeIn} put={(f) => void saveRead(f)} putLabel={w("recipes.saveInMyRecipes")} />
        : (<>
          {/* DT346.5a (0.3.210): the lists, each with its number; the open one is lit */}
          {(rows.length > 0 || dishes.length > 0) && <div className="rb-chips rc-lists" role="group" aria-label={w("recipes.lists")}>
            {([["mine", "recipes.listMine", nMine], ["others", "recipes.listOthers", nOthers], ["meals", "recipes.listMeals", dishes.length]] as const).map(([k, key, n]) =>
              <button type="button" key={k} className={`choice rc-list ${list === k ? "on" : ""}`} aria-pressed={list === k} onClick={() => setList(k)}>{w(key)} · {n}</button>)}
          </div>}
          {list === "meals" ? <MyMeals dishes={dishes} q={dishQ} setQ={setDishQ} open={(d) => { if (d.recipe) setOpenId(d.recipe.id); else setDishOpen(d.key); }} /> : (<>
          {(rows.length > 0 || bar.madeBy) && <RecipeBar f={bar} set={setBar} sort={sort} setSort={setSort} kitchens={kitchenLines(applyFilters(listRows, { ...bar, kitchen: null }, ctx))} madeBy={madeByLines(applyFilters(listRows, { ...bar, madeBy: null }, ctx), p.coachLabel)} shown={kept.length} total={listRows.length} coachLabel={p.coachLabel} target={ctx.target} served={{ n: servedN, on: servedOn, toggle: () => setServedOn((x) => !x) }} />}
          {list === "mine" && <section className="card plate-card recipe-add" aria-label={w("recipes.addARecipe")}>
            <div className="card-top"><span>{w("recipes.addARecipe")}</span></div>
            <RecipeAddTiles pick={startRecipe} />
          </section>}
          {list === "mine" && nMine === 0 && bar.madeBy !== MEMBERS && (
            <section className="card recipes-empty">
              <small>{w("recipes.nothingHereYetAddOne")}</small>
              <button className="pill pill-wide pill-primary" onClick={() => { p.setKind("meal"); p.setStep("in"); setTab("journey"); }}>{w("recipes.makeMyFirstRecipe")}</button>
            </section>
          )}
          {kept.length === 0 && list === "others" && isIdle({ ...bar, madeBy: null }) && <section className="card recipes-empty"><small className="rc-lead">{membersLead(ahead)}</small><small>{w("recipes.nothingSharedYetARecipe")}</small></section>}
          {listRows.length > 0 && kept.length === 0 && !(list === "others" && isIdle({ ...bar, madeBy: null })) && <section className="card recipes-empty"><small>{w("recipes.nothingMatchesClearAFilter")}</small></section>}
          {membersErr && <small className="muted">{membersErr}</small>}
          {list === "mine" && kept.length > 0 && <small className="muted rc-lead rc-list-line">{w("recipes.listMineLine")}</small>}
          {list === "mine" && (servedOn || idle) && <ServedGroup p={p} open={setServedOpen} openMenu={setMenuOpen} />}
          {!servedOn && groups.map((g) => {
            // idle: two rows per group and a line for the rest (a lone group, or one of three rows or fewer, shows whole); a search or a filter: every hit
            const cut = idle && groups.length > 1 && g.rows.length > 3 ? 2 : g.rows.length, shownRows = g.rows.slice(0, cut), more = g.rows.length - shownRows.length;
            return (
              <section key={g.key} className="rc-group" aria-label={g.title}>
                {list === "others" && <p className="label rc-group-title">{g.title} · {g.rows.length}</p>}
                {g.key === "member" && <small className="muted rc-lead">{membersLead(ahead)}</small>}
                {shownRows.map((r) => (g.key === "member" ? <MemberTile key={r.id} r={sharedOfId.get(r.id)!} ahead={ahead} open={setMemberOpen} /> : mealTile(mealOf.get(r.id)!)))}
                {/* B164 (0.3.198): an action, so a button (D9), 44 px (D10), the same space as between the recipes (D15) */}
                {more > 0 && <button type="button" className="pill pill-action rc-more" onClick={() => setBar({ ...bar, madeBy: g.key === "me" ? ME : g.key === "coach" ? COACH : MEMBERS })}>{g.key === "me" ? w("recipes.allOfMine", { n: g.rows.length }) : g.key === "coach" ? w("recipes.allFromCoach", { n: g.rows.length, coach: p.coachLabel }) : w("recipes.allFromMembers", { n: g.rows.length })}</button>}
              </section>
            );
          })}
          {loadingMembers && !memberList && <small className="muted">{w("recipes.loadingWhatMembersShared")}</small>}
          </>)}
        </>)}
      {sheet}
    </>
  );
}

// R19 (0.2.47, board RS18): a meal opened from a slot says which slot, with that slot's buttons on top. From today's plan:
// I ate it, Change it on the Plate, and Swap it, Skip it today for when you don't swipe. From Plan or tomorrow: Swap it,
// Empty the slot. Each goes back where you came from.
function SlotBar({ p, from, back }: { p: AppApi; from: MealFrom; back: () => void }) {
  const sl = from.slot;
  const m = sl ? p.planned[sl.date]?.[sl.slotId] : undefined;
  if (!sl || !m || m.skipped) return null;
  const swap = () => { showPlanOn(sl.date, sl.slotId); p.setTab("plan"); };
  if (from.tab === "home" && sl.date === ymd(new Date())) return (
    <section className="card rq-slot" aria-label={w("recipes.inTodaySPlan")}>
      <small className="rq-slot-line">{w("recipes.slotByThePlanToday", { meal: slotV(sl.name), time: sl.time })}</small>
      <div className="button-row">
        {m.items?.length ? <button type="button" className="pill pill-small pill-primary" onClick={() => { p.logPlanned(m, sl); back(); }}>{w("recipes.iAteIt")}</button> : null}
        <button type="button" className="pill pill-small" onClick={() => p.fillOnPlate({ date: sl.date, slotId: sl.slotId, name: sl.name, time: sl.time, dayName: "today", mealId: m.mealId, mode: "eat" }, m.items ? { id: m.mealId ?? "", title: m.title, items: m.items, portion: m.portion ?? 0, savedAt: "" } : null, m.title)}>{w("recipes.changeItOnThePlate")}</button>
      </div>
      <small><button type="button" className="link in-inline" onClick={swap}>{w("recipes.swapIt")}</button> · <button type="button" className="link in-inline" onClick={() => { p.fill(sl.date, sl.slotId, { ...m, skipped: true }); back(); }}>{w("recipes.skipItToday")}</button></small>
    </section>
  );
  const day = dateV(new Date(`${sl.date}T12:00:00`), { weekday: "long" }, "en");
  // DT149 (0.2.130): a meal of a day gone by is what you ate: I ate it adds it at its time
  if (plateWhenOf({ date: sl.date, time: sl.time }) === "past") return (
    <section className="card rq-slot" aria-label={w("recipes.aMealGoneBy")}>
      <small className="rq-slot-line">{w("recipes.slotPlannedNotAdded", { day, meal: mealV(sl.name, true), time: sl.time })}</small>
      <div className="button-row">
        {m.items?.length ? <button type="button" className="pill pill-small pill-primary" onClick={() => { p.logPlanned(m, sl, atMeal(sl.date, sl.time)); back(); }}>{w("recipes.iAteIt")}</button> : null}
        <button type="button" className="pill pill-small" onClick={() => { p.fill(sl.date, sl.slotId, { ...m, skipped: true }); back(); }}>{w("recipes.iSkippedIt")}</button>
      </div>
    </section>
  );
  return (
    <section className="card rq-slot" aria-label={w("recipes.inThePlan")}>
      <small className="rq-slot-line">{w("recipes.slotInThePlan", { day, meal: mealV(sl.name, true), time: sl.time })}</small>
      <div className="button-row">
        <button type="button" className="pill pill-small" onClick={swap}>{w("recipes.swapIt")}</button>
        <button type="button" className="pill pill-small" onClick={() => { p.fill(sl.date, sl.slotId, null); back(); }}>{w("recipes.emptyTheSlot")}</button>
      </div>
    </section>
  );
}

// DT346.5c (0.3.211, board Stories313): My meals. One line per dish, the most eaten first, with how often and when last. A dish
// with a recipe says so and opens it; one without opens its own page, with Prep steps. A search over the name and the foods.
function MyMeals({ dishes, q, setQ, open }: { dishes: MealDish[]; q: string; setQ: (q: string) => void; open: (d: MealDish) => void }) {
  const f = (x: string) => x.toLowerCase();
  const shown = q.trim() ? dishes.filter((d) => f(d.title).includes(f(q.trim())) || d.last.meal.items.some((i) => f(i.food.name).includes(f(q.trim())))) : dishes;
  return (<>
    <section className="card rb" aria-label={w("recipebar.findARecipe")}>
      <input className="search rb-search" aria-label={w("recipebar.searchRecipes")} placeholder={w("recipebar.searchRecipesTheFoodsIn")} value={q} onChange={(e) => setQ(e.target.value)} />
      <small className="muted rb-count">{q.trim() ? w("recipes.dishesOf", { n: shown.length, all: dishes.length }) : wn("recipes.dishesN", dishes.length)}</small>
    </section>
    {dishes.length > 0 ? <small className="muted rc-lead rc-list-line">{w("recipes.listMealsLine")}</small>
      : <section className="card recipes-empty"><small>{w("recipes.noMealsYet")}</small></section>}
    <section className="rc-group my-meals" aria-label={w("recipes.listMeals")}>
      {shown.map((d) => { const o = portionOf(d.last.meal), at = new Date(d.last.createdAt), photo = d.cards.find((c) => { return Boolean(c.photo); })?.photo;
        return (
          <button type="button" className="card recipe-tile dish-tile" key={d.key} onClick={() => open(d)} aria-label={w("recipes.open", { title: d.title })}>
            {photo ? <img src={photo} alt="" /> : <div className="recipe-tile-blank"><span><Utensils size={28} /></span></div>}
            <div className="recipe-tile-body">
              <div className="card-top"><b className="tile-name">{d.title}</b><ChevronRight size={20} className="tile-go" /></div>
              <small className="dish-eaten"><b>{wn("recipes.dishEaten", d.n, { day: (l) => dayIn(l, at) ?? dayWord(at) })}</b></small>
              {o && <small>{w(o.n > 1 ? "recipes.tileOneMakes" : "recipes.tileOne", { word: o.word, kcal: fmt(o.kcal, 0), protein: fmt(o.protein, 0), pd: pdText(o.pd), n: o.n })}</small>}
              {d.recipe && <span className="tile-marks"><small className="tile-mark cooked dish-has">{d.hasRecipe ? w("recipes.hasRecipe") : w("recipes.savedInMyRecipesLink")}</small></span>}
            </div>
          </button>);
      })}
    </section>
  </>);
}
