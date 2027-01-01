import { numLocale } from "./words";
import { changeCard as changeCardIn, deleteCard as deleteCardIn, samePhotoMeal, updateWith, type CardChange } from "./pastMeal";
import { w, wn, dateText } from "./words";
import { openOf } from "./applications";
import { weekdayName } from "./weekdayWords";
import { eatsForReq, installEats, type Eats } from "./eats";
import { useLang, getLang, locOf } from "./lang";
import { TravelBanner } from "./components/Travel";
import { CalendarSync } from "./components/Calendar";
import { askToken, dropCalendar } from "./calendarSync";
import { KitchenScreen } from "./screens/KitchenScreen";
import { endTravel, daysAway, sinceWords, placeName as travelPlace, kitchenName, type Travel } from "./travel";
import { idleOut, lastOpen, markOpen, setIdleOut } from "./idle";
import { servingsOf } from "./pilot";
import * as cooking from "./cooking";
import { cookOut, dishesIn } from "./cookSays";
import { byTheClock, CLOCK_FROM, clockFrom, cookedInSlot, keepCook, outWaiting, settlePlan, settleState, slotOfCook, touched } from "./clock";
import { takeOut as takeOutIn } from "./slotState";
import { recordOf, followed, secondDish, stillSame, dishesOf } from "./dishes";
import { recipeLangOf, trProblems, offerFrom, TR_V } from "./recipeLang";
// DT242 (0.3.96): an answer lost on the way, not one the server gave: no signal, or the browser stopped it while away
const connectionLost = (e: unknown) => { const m = String((e as any)?.message ?? ""), n = String((e as any)?.name ?? ""); return e instanceof TypeError || n === "AbortError" || n === "TimeoutError" || /failed to fetch|load failed|networkerror|network request failed|the internet connection/i.test(m); };
// wait until the app is in front and online again, at most two minutes
const backInFront = (): Promise<void> => new Promise((done) => {
  const ok = () => document.visibilityState === "visible" && navigator.onLine;
  if (ok()) { done(); return; }
  const t = window.setInterval(() => { if (ok()) { window.clearInterval(t); done(); } }, 500);
  window.setTimeout(() => { window.clearInterval(t); done(); }, 120000);
});
import { draftWaits } from "./plateStatus";
import { HoldMenu } from "./components/HoldMenu";
import { CookStrip } from "./components/CookStrip";
import { startMark, startWait } from "./startTimes";
import { wholeOnPlate } from "./counted";
import { placeSlot, plateOfSlot, syncSlot } from "./slotPlate";
import { drainedOf, libraryId } from "./canned";
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, useMemo } from "react";
import { optAt } from "./parts";
import {
  Camera,
  Plus,
  ChefHat, BookOpen,
  Utensils,
  SlidersHorizontal,
  LockKeyhole,
  Unlock,
  Trash2,
  Download,
  Upload,
  X,
  Sparkles,
  ArrowRight,
  ScanBarcode,
  Leaf,
  Microscope,
} from "lucide-react";
import { CameraView } from "./components/CameraView";
import { PlateCamMenu, PlateIcon, CAM_ICON, type CamMode } from "./components/PlateCamMenu";
import { Modal } from "./components/Modal";
import { Mealan } from "./components/Mealan";
import { LabelCheck } from "./components/LabelCheck";
import { GoalsEditor } from "./components/GoalsEditor";
import { resizeImageBase64, thumbnailBase64 } from "./utils/image";
import { mergeFoods, repoint } from "./dedupe";
import { withPackLines, rowsFromRaw } from "./labeltable";
import { iconFor } from "./icons";
import type { ScannerMode } from "./types";
import { fmt, pdText, pdVal, pdTag, pdRange, setPdUnit } from "./ui";
import { setUnits } from "./units";
import { WhereSheet } from "./components/WhereSheet";
import { Mark, APP_NAME, COACH_NAME } from "./components/Mark";
import { flush as flushMetrics, autoFlush } from "./metrics";
import { log, isCoach, setCoach, getClientName, setClientName as storeClientName } from "./log";
import { MealScreen } from "./screens/MealScreen";
import { ChefScreen } from "./screens/ChefScreen";
import { FoodsScreen } from "./screens/FoodsScreen";
import { RecipesScreen } from "./screens/RecipesScreen";
import { PlanScreen } from "./screens/PlanScreen";
import type { AppApi, Tab, Step, MenuSection } from "./screens/api";
import { HomeScreen } from "./screens/HomeScreen";
import { GoalScreen } from "./screens/GoalScreen";
import { OutScreen, type Turn } from "./screens/OutScreen";
import { LandingScreen } from "./screens/LandingScreen";
import { Starting } from "./components/Starting";
import { Welcome, AdultOnly } from "./components/Welcome";
import { openStats } from "./openStats";
import { merge as mergeRecords, changes as recordChanges, forgetLost, type Known } from "./records";
import { addAside, asideCount, currentAside, saveAside, unseenAside, type AsideEntry } from "./aside";
import { reportAside, reportCounts, noteDeleted } from "./health";
import { apart, withAdded } from "./keptMeal";
import { addBin, binDels, binFromRemote, binKeys, currentBin, getPurge, idOf as binId, kindOf as binKind, photoRecord, pruneBin, restoreIn, saveBin, setPurge, type BinEntry } from "./bin";
import { recipeSig } from "./carry";
import { bothPartOf, dishTaste, presetOf } from "./dishTaste";
import { installBack, pushTab, startTab, tabOfPath, useBack, pathOfTab, MENU_PATH, menuTrailOf, recipeIdOfPath } from "./back";
import { clearKept } from "./kept";
// DT168: which account this phone's data belongs to
const PHONE_OWNER = "chefmealan-phone-owner";
const minuteNow = () => { return Math.floor(Date.now() / 60_000); };
import { RecipePage, RecipesPage, type MemberTools } from "./screens/RecipePages";
import { logPhoto, photosOf, withPhotos, withoutStored, looseIn, loosePhotosOf, sig, fileOf, keyOf, isPreview, isOrphan, mayDropPhoto, storeOk, storeAll, storePut, storeDel, storeClear, photosWanted, realPhotosOf, isDrawn, recipePhotosOf, withRecipePhotos, recipeHasPhotos } from "./photos";
import { coversFromCooks, needsCover, cardHasPhoto } from "./covers";
import { itemsOf as itemsOfShared, foodMatcher, type SharedRecipe } from "./members";
import { LegalScreen, legalPageFromPath } from "./screens/LegalScreen";
import { BuiltScreen } from "./screens/BuiltScreen";
import { BookScreen } from "./screens/BookScreen";
import { bookOfPath } from "./bookPages";
import { PilotGate } from "./screens/PilotGate";
import { takeCodeFromUrl } from "./pendingCode";
takeCodeFromUrl();  // SH73: chefmealan.com/?code=AB12CD from a coach's QR code
import { linkInUrl, cloudEnabled, watchUser, loadCloud, saveCloud, loadPlan, savePlan, signOutCloud, confirmClientAi, askReview, closeReview, answerReview, type NumbersReview, type ReviewFinding, clearClientAi, exportAccount, explainCloudError, stripPhotos, isEmptyState, forgetSaved, loadMain, joinCoach, leaveCoach, loadPhotos, uploadPhoto, deletePhotoFile, listPhotoFiles, downloadPhoto, markPhotosMoved, dropOldPhotoCopies, pauseAccountWrites, saveOwnNotes, saveCards, loadRecords, saveRecords, markRecordsMoved, loadCards, listClients, loadInbox, clearInboxItem, type CloudUser, type InboxItem } from "./cloud";
import { getGoal, clearGoal, saveGoal, bandOf, goalName, goalsForBand, fit as fitPd, getGoalLog, setGoalLog, type GoalEntry, type GoalSource } from "./goal";
import { setTodayChange, dayOfLoad, ymd, isoWeek, planLine as planLineOf, type PlanDay } from "./plan";
import { todayIndex } from "./screens/ClientWeek";
import { slotsOf, slotsOn } from "./slots";
import { fullMealKcal } from "./makeMeal";
import { dayLog } from "./today";
import { dayLineOf, type DayLine } from "./dayLines";
import { measure, startOf, daysFromLines, type Measured } from "./measured";
import { weighInsOff } from "./weight";
import { activityOut, markActive, markOpened } from "./activity";
import { fixedOf } from "./components/FormulaCard";
import { coachDemoOn } from "./coachDemo";
// DT188 (0.3.30): the console may say "superadmin"; in the app that is a coach with Admin in the menu
const roleOf = (r: unknown): "coach" | undefined => (r === "coach" || r === "superadmin" ? "coach" : undefined);
const isAdminRole = (r: unknown) => r === "superadmin";
import { getCoachLocal, setCoachLocal, notesOf, checkinOf, type CoachLocal, type CoachNote } from "./coachNotes";
import { changedSlots, doneStamps, getPlanKnown, getStamps, loseMeals, mergePlan, planSent, planUps, stampPlan, storePlanKnown, storeStamps, takePlan } from "./planSync";
import { getPlanned, refreshPlanned, storePlanned, withPlanned, joinSlot, plannedPortion, fromMeal, dishTitle, type Planned, type PlannedMeal } from "./planned";
import type { Filling } from "./screens/api";
import { getPersonal, setPersonal as storePersonal, calculate, canCalculate, getDay, withDated, DAY_TYPES, macroSplit, dayModeOf, ownDayNumbers, dayName as dayNameOf, withTarget, lifestyleOf, dayFor, type Personal, type DayType, type Day, type NextGoal } from "./personal";
import { MenuScreen } from "./screens/MenuScreen";
import { ClientsScreen } from "./screens/ClientsScreen";
import { useViewAs, shownProfile, setViewAs, viewWord } from "./viewAs";
import { ExplorerScreen } from "./screens/ExplorerScreen";
import { setExplorerTarget } from "./explorerTarget";
import { SharePublisher } from "./screens/SummaryPanel";
import { STARTER_FOODS, STARTER_REGION } from "./starter";
import { mixTip, mixLabel, catOf, plateOk, isIngredient, type Mix, type MixTip } from "./mixtip";
import { ratesOf } from "./letters";
import { asMine, travels, toShare } from "./memberFoods";
import { cleanRead, cookingNamed, itemsOfRead, toldAgain, settled, holdsMore, type Vessel } from "./mealPhoto";
import { photoSame, r10, listWords } from "./photoMatch";
import { sameKind } from "./swap";
import { dishOf, visitFor, upsertServed, withNote, mealItems, mealTitle, cleanMenu, applyMenu, withMenuLine, withoutMenuLine, type Served, type OnPlate, type VisitMenu, type Dish } from "./served";
import { identityTwins } from "./foodId";
import { referenceFood, marketFoods, foodV, foodName } from "./reference";
import { startGrams, jobOf, PORTION, minPortionOf } from "./foodjob";
import { fitnessFor, SOURCES, dayName } from "./fitness";
import { getSafety, setSafety as storeSafety, aiState, addFlag, goalSignals, recordDeclaration, FIXED, EMPTY_SAFETY, type Safety, type SituationId } from "./safety";
import { momentTarget, momentOf, momentKcalShare, getUsual, setUsual, getRegion, setRegion, getTravelTo, setTravelTo, REGIONS, type MomentId, type RhythmId, type RegionId } from "./moments";
import { JourneyScreen } from "./screens/JourneyScreen";
import { MeScreen } from "./screens/MeScreen";
import { plateWhenOf, mealAt } from "./plateMode";
// DT305 (0.3.151): the line after a meal is logged at its photo's time; a past day is named
const loggedLine = (d: Date): string => { const now = new Date(), y = new Date(now); y.setDate(y.getDate() - 1); const time = d.toTimeString().slice(0, 5);
  return d.toDateString() === now.toDateString() ? w("app.loggedAt", { time }) : d.toDateString() === y.toDateString() ? w("app.loggedForYesterday", { time }) : w("app.loggedForDay", { day: dateText(d, { weekday: "long", day: "numeric", month: "long" }), time }); };
import { unseenFromCoach } from "./coachNotes";
import { bringMealsHome, emptiedAway, opensOnPlate, placeDish, placeEaten, placeOwn, slotAhead, type MineMeal } from "./mealsOfMine";
import { forOne, portionsOn } from "./forMany";
import { startNew, together, undoNew, canTogether, setAside as plateAside, bringBack, endNotes, isDishAsIs, nameOfFoods, type Did, type InMeal, type KeptPlate } from "./onePlate";
import { autoTitleOf, newPlateParts, plateOfRecipe, syncDraft, type Builder } from "./plateRecipe";
import { foodsChanged, getRecipeAsk, mealsOf, setRecipeAsk } from "./recipeChange";
import { hasSteps } from "./recipeMark";
import { askTap, partsFollow } from "./homeVersion";
import { closeRb, doneRbState, foodsWere, leftNew, openRb, openRbFromPlate, plateOffSteps, reopenRb, saveRb } from "./recipeBuilder";
import { RecipeAddMenu, type RecipeStart } from "./components/RecipeAddMenu";
import { waitingFor, seenWaiting, markWaitingSeen } from "./coachNotes";
import { activePlaces, inPlace, inferPlaces, placesOfNew, renameForPlace, usedIds, tripOn, tripOver, getPlacesOn, setPlacesOn, getTrip, setTrip, getStarted, setStarted, MIGRATED, type Trip } from "./places";
import { Home, CircleUser, Menu, CalendarDays, PieChart, Lightbulb } from "lucide-react";
import {
  aggregate,
  candidateFood,
  category,
  density,
  EMPTY,
  Feedback,
  Food,
  freshState,
  Ingredient,
  LABELS,
  Meal,
  numberInput,

  parseState,
  openState,
  takeRecord,
  PilotState,
  portionTotals,
  solveIngredient,
  uid,
  type PlateKind,
  asDish, joinAsDish,
  portionsIn,
} from "./pilot";
const STORE = "platemate-pilot-v1";

// B179 (0.3.203): the state started from empty (no stored copy, or one that could not be read): this phone's list of
// records is not about this copy, so it starts empty too and the account's records all come in, as on a new phone
let startedEmpty = false;
// B189 (0.4.24), only for the report to Health: the phone opened with no records of its own; also after a sign-out, when the
// sign-in page has stored an empty copy since
let startedBare = true;
// a request that does not answer in time ends with "timeout" instead of waiting forever
// 0.3.62: a meal of the plan by its day: today's lunch, Sunday's dinner
const fillingName = (f: { dayName: string; name: string }) => `${f.dayName === "today" ? "today's" : `${f.dayName}'s`} ${f.name.toLowerCase()}`;
const withTimeout = <T,>(p: Promise<T>, ms: number) => new Promise<T>((res, rej) => { const t = setTimeout(() => rej(new Error("timeout")), ms); p.then((v) => { clearTimeout(t); res(v); }, (e) => { clearTimeout(t); rej(e); }); });
// names say who is who: Coach Milan, Chef Mealan, Client Tester 1
// B160 (0.3.187), moved by DT385 to leaving Recipe builder: a recipe of mine whose foods or amounts changed there: the meals
// logged from it today or yesterday are asked about once, on the recipe's page. A question not answered yet keeps the foods it
// was first asked with; back to those foods, there is nothing to ask
const askMeals = (s: PilotState) => {
  const f = foodsWere(s); if (!f) return;
  const had = getRecipeAsk(), before = had?.recipeId === f.meal.id ? had.before : f.before;
  if (!foodsChanged(before, f.meal.items)) { if (had?.recipeId === f.meal.id) setRecipeAsk(null); return; }
  if (!f.changed) return;
  const { recent } = mealsOf(f.meal, s.feedback);
  if (recent.length) setRecipeAsk({ recipeId: f.meal.id, before, ids: recent.map((x) => x.id) });
};
const firstName = (n?: string | null) => (n ?? "").trim().split(/\s+/)[0] || "";
const coachLabel = (n?: string | null) => (firstName(n) ? w("sheet.coachName", { name: firstName(n) }) : w("app.yourCoach"));
// when the phone's copy last changed by a person's hand, and which foods left the library (merged away, removed)
const STATE_AT = "chefmealan-state-at", GONE = "chefmealan-gone-foods";
// Storage release 2: what this phone last sent or took, per record (see records.ts)
const recKey = (uid: string) => `chefmealan-records-${uid}`;
const loadKnown = (uid: string): Known => { try { const v = JSON.parse(localStorage.getItem(recKey(uid)) || "{}"); return v && typeof v === "object" ? v : {}; } catch { return {}; } };
const saveKnown = (uid: string, k: Known) => { try { localStorage.setItem(recKey(uid), JSON.stringify(k)); } catch {} };
const getGone = (): string[] => { try { const v = JSON.parse(localStorage.getItem(GONE) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; } };
const setGone = (ids: string[]) => { try { localStorage.setItem(GONE, JSON.stringify([...new Set(ids)].slice(-500))); } catch {} };
// DT358 (0.3.204, board DT358): the app opens record by record (openState). What it cannot read is set aside on the phone
// for 30 days (aside.ts) and everything else loads; a copy that is no Chef Mealan data at all is set aside whole.
// B179: when the state started from empty, this phone's list of records is not about this copy and starts empty too.
const idsOf = (st: PilotState) => ({ foods: st.foods.map((x) => x.id), recipes: st.meals.map((x) => x.id), cards: st.feedback.map((x) => x.id) });
const leftByHand = (prev: ReturnType<typeof idsOf>, st: PilotState): string[] => { const now = idsOf(st); return (["foods", "recipes", "cards"] as const).flatMap((k) => { const have = new Set(now[k]); return prev[k].filter((id) => !have.has(id)).map((id) => `${k}/${id}`); }); };
const BY_HAND = "chefmealan-by-hand";
const getByHand = (): Record<string, string> => { try { const v = JSON.parse(localStorage.getItem(BY_HAND) || "{}"); return v && typeof v === "object" ? v : {}; } catch { return {}; } };
const setByHand = (v: Record<string, string>) => { try { localStorage.setItem(BY_HAND, JSON.stringify(v)); } catch {} };
const load = () => {
  try {
    const raw = localStorage.getItem(STORE);
    if (!raw) { startedEmpty = true; return freshState(); }
    const o = openState(raw);
    if (!o.state) { saveAside(addAside(currentAside(), [], raw, new Date().toISOString())); startedEmpty = true; return freshState(); }
    if (o.aside.length) saveAside(addAside(currentAside(), o.aside, null, new Date().toISOString()));
    startedBare = isEmptyState(o.state);
    return o.state;
  } catch {
    startedEmpty = true;
    return freshState();
  }
};
// the main screen showed: how long the app took to open, from the page starting to load (storage release 1)
function Opened() { useEffect(() => { if (openStats.ms === null) openStats.ms = Math.round(performance.now()); }, []); return null; }
// the pages that belong to Me (M4): the top bar says Me on them, Menu on the rest
const ME_PAGES: MenuSection[] = ["me", "profile", "goal", "life", "week", "shop", "coach", "summary", "account"];
function MenuBack({ open, close, path }: { open: boolean; close: () => void; path?: string }) { useBack(open, close, path); return null; }
// The app's own address and Back (canvas board C5): mounted only while the app itself shows, never on the home page
function BackKeeper({ tab, setTab, onReady }: { tab: Tab; setTab: (t: Tab) => void; onReady: () => void }) {
  const tabRef = useRef(tab), fromBack = useRef(false), first = useRef(true);
  tabRef.current = tab;
  useEffect(() => {
    installBack((t) => { const next = (t ?? "home") as Tab; if (next !== tabRef.current) { fromBack.current = true; setTab(next); } });
    startTab(tabRef.current);
    onReady();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    if (fromBack.current) { fromBack.current = false; return; }
    pushTab(tab);
  }, [tab]);
  return null;
}
// DT387: every change of the plan is stored on the phone with its time, and with who made it: me, or the app by itself (a recipe
// changed, the clock counted a meal), which never wins over a change of mine on another phone
function keepPlan(prev: Planned, next: Planned, how: "me" | "app") {
  storePlanned(next);
  const keys = changedSlots(prev, next); if (keys.length) storeStamps(stampPlan(getStamps(), getPlanKnown(), keys, how, new Date().toISOString()));
}
const storedFrom = () => { try { return localStorage.getItem(CLOCK_FROM); } catch { return null; } };
export default function App() {
  // DT203 (0.3.76): a new language shows at once; Chef Mealan's lines are read while drawing
  useLang();
  // DT214 v2 (0.3.53): the app opened again in the middle of a cook starts on the free Plate; the strip says where the cook
  // stands and Go on brings Chef Mealan's question
  // DT307.1: the photo screen the last read came from (its photo at full size, the other photos, the words)
  const readFrom = useRef<{ image: string; at: string; taken?: boolean; more?: string[]; saved?: boolean; note?: string } | null>(null);
  const [state, setState] = useState<PilotState>(() => cooking.swapOut(bringBack(load()))),
    // DT188 (0.3.30, board Stories137): the coach's two views, My day and My clients, switched at the top of Today; the chosen client
    [coachView, setCoachViewState] = useState<"day" | "clients">(() => { try { return localStorage.getItem("chefmealan-coach-view") === "clients" ? "clients" : "day"; } catch { return "day"; } }),
    [coachClient, setCoachClient] = useState<string | null>(null),
    [tab, setTab] = useState<Tab>(() => {
      // a reload keeps the screen; Clients only for a coach (Milan, 11 October 2026: a reload on Clients opened Today)
      const tabs = ["home", "journey", "plan", "meal", "chef", "recipes", "foods", "clients", "explorer"] as Tab[];
      // DT385 (0.4.20): Recipe builder open when the app closed opens again, with my plate waiting. The app's own start is Today;
      // an address of another page (a link to a recipe, the Plan) is what I asked for, and the recipe is saved
      if (state.rb && (typeof location === "undefined" || ["home", null].includes(tabOfPath(location.pathname, tabs)))) return "builder";
      if (typeof location !== "undefined" && menuTrailOf(location.pathname).length) return "home";
      const fromPath = typeof location !== "undefined" ? tabOfPath(location.pathname, tabs) : null;
      const h = (typeof location !== "undefined" ? location.hash : "").replace("#", "");
      return (fromPath as Tab | null) ?? (tabs.includes(h as Tab) ? (h as Tab) : "home");
    }),
    [filter, setFilter] = useState<"all" | import("./goal").PdBand>("all"),
    [pagePath, setPagePath] = useState<string>(() => (typeof location !== "undefined" ? location.pathname : "/")),
    [coach, setCoachState] = useState<boolean>(isCoach),
    [step, setStep] = useState<Step>("in"),
    [clientName, setClientNameState] = useState<string>(getClientName),
    [goal, setGoalState] = useState(getGoal),
    [goalOpen, setGoalOpen] = useState<boolean>(() => !getGoal()),
    [user, setUser] = useState<CloudUser | null>(null),
    [authReady, setAuthReady] = useState(!cloudEnabled),
    [localOnly, setLocalOnly] = useState<boolean>(() => localStorage.getItem("chefmealan-local-only") === "1"),
    cloudLoaded = useRef(false),
    [cloudStatus, setCloudStatus] = useState<{ ok: boolean; text: string; at?: string }>({ ok: true, text: "" }),
    [profile, setProfile] = useState<{ role?: "coach"; admin?: boolean; coachId?: string; coachName?: string; coachEmail?: string; coachPhoto?: string; joinedAt?: string; coachSetAt?: string; formula?: import("./personal").Formula | null }>(() => (coachDemoOn() ? { role: "coach", admin: true } : {})),
    // the log is kept collapsed from 0.2.5+r20 (board FX, G3): the first open cleans the old one
    [goalLog, setGoalLogState] = useState<GoalEntry[]>(() => { setGoalLog(getGoalLog()); return getGoalLog(); }),
    nextSource = useRef<GoalSource | null>(null),
    [moment, setMomentState] = useState<MomentId>("regular"),
    // R11 (0.2.37, board RS8): what the plate is for. null: the meal the clock is in, a guess, off the plan; "exploring" sizes
    // nothing; "snack" is off the plan, unsized; "meal:<slot>" is that meal of today, sized for it and counted by the plan
    // 0.2.121 (Tester 2, Milan 28 October 15:30): the meal you pick for the plate is kept with the plate, so a reload or the phone
    // dropping the tab in the background never turns your breakfast back into the meal of the clock
    [pickSet, setPickState] = useState<string | null>(() => state.pick ?? null),
    [kind, setKind] = useState<PlateKind>("meal"),
    [plateTaste, setPlateTaste] = useState<import("./dishTaste").PlateTaste | null>(null),
    [usual, setUsualState] = useState<RhythmId[]>(getUsual),
    [region, setRegionState] = useState<RegionId | null>(getRegion),
    [travelTo, setTravelToState] = useState<RegionId | null>(getTravelTo),
    // DT136 (0.2.120): the places switched on besides home, and a trip
    [placesOn, setPlacesOnState] = useState<string[]>(getPlacesOn),
    [trip, setTripState] = useState<Trip | null>(getTrip),
    [newShared, setNewShared] = useState(0),
    [inbox, setInbox] = useState<InboxItem[]>([]),
    [personal, setPersonalState] = useState<Personal>(getPersonal),
    [safety, setSafetyState] = useState<Safety>(getSafety),
    [deleteSteps, setDeleteSteps] = useState(""),
    [day, setDayState] = useState<Day>(() => getDay()),
    // the coach's notes and the check-in day (0.2.6, board CW), kept on the phone and read from the account
    [coachThread, setCoachThread] = useState<CoachLocal>(getCoachLocal),
    // the pages of the top menu walked so far, each a step Back goes back over (M6); a reload on /me/profile opens Me, then Profile
    [menuTrail, setMenuTrail] = useState<MenuSection[]>(() => (typeof location !== "undefined" ? (menuTrailOf(location.pathname) as MenuSection[]) : [])),
    [backReady, setBackReady] = useState(false),
    [foodsView, setFoodsView] = useState<"foods" | "recipes">("foods"),
    [editFrom, setEditFrom] = useState<string>(""),
    [dbPhotos, setDbPhotos] = useState<string[]>([]),
    [editTitle, setEditTitle] = useState<string>(""),
    [review, setReview] = useState<NumbersReview | null>(null),
    [menuFrom, setMenuFrom] = useState<MenuSection | null>(null),
    [talkOpen, setTalkOpen] = useState(false),
    // Where does this go (0.2.5): a scan from Today keeps the tab and asks after the save
    [scanFrom, setScanFrom] = useState<"today" | null>(null),
    [where, setWhere] = useState<Food | null>(null),
    // what the chat opened for (0.2.4): "fill" shows the day filled at once
    [talkAsk, setTalkAsk] = useState<"fill" | "plate" | "around" | { q: string } | null>(null),
    // B187 (0.4.19): the minute the clock shows, and whether the account's records were read (src/clock.ts)
    [clockTick, setClockTick] = useState(minuteNow),
    [recordsRead, setRecordsRead] = useState(false),
    // the slots' meals (0.2.2) and the slot a plate is being made for
    [planned, setPlannedState] = useState<Planned>(() => { const a = getPlanned(), b = refreshPlanned(a, state.meals); if (a !== b) keepPlan(a, b, "app"); return b; }),
    [planRead, setPlanRead] = useState(false),
    [fillingSet, setFilling] = useState<Filling | null>(null),
    // the recipe the plate came from (a slot or Recipes, Open), so a new name on the Plate renames it at once
    [plateRecipeSet, setPlateRecipeId] = useState<string | null>(null),
    // DT174 (0.3.16): Cook it as written, on its way to the Plate's Make step
    [cookNow, setCookNow] = useState(false),
    [goalFocus, setGoalFocus] = useState<"formula" | null>(null),
    // after How was it (0.2.23, IM23c): the recipe the meal made or changed opens on Recipes, with one line for today
    [landing, setLanding] = useState<{ id: string; line: string; title?: string; quiet?: boolean; back?: "recipes"; from?: import("./screens/api").MealFrom; member?: true } | null>(null),
    // R8 (0.2.31): a reload or a saved link on /my-recipes/<id> opens that recipe, once Back is ready
    // R8, choice A (Milan 02:38): the Recipes tab, tapped while a recipe is open, goes to the list
    [recipesHome, setRecipesHome] = useState(0),
    // DT363 (0.4.0): the long press menu on Recipes, and a start picked there (Screenshot or Link) for Recipes to carry out once
    [recipeMenu, setRecipeMenu] = useState(false), [recipeStart, setRecipeStart] = useState<(RecipeStart & { n: number }) | null>(null),
    [recipeFromPath, setRecipeFromPath] = useState<string | null>(() => (typeof location !== "undefined" ? recipeIdOfPath(location.pathname) : null)),
    [profileReady, setProfileReady] = useState(false),
    [loadTry, setLoadTry] = useState(0),
    [talkTurns, setTalkTurns] = useState<Turn[]>([]),
    [mealanAsk, setMealanAsk] = useState(0),
    // DT278: a served plate to open in Recipes, from its day
    [servedGo, setServedGo] = useState<string | null>(null),
    [mixQuestion, setMixQuestion] = useState<string | null>(null),
    [camera, setCamera] = useState(false),
    // DT309 (0.3.153): the small menu of the camera; DT370 (0.4.3): opened by Camera in the Chef's sheet
    [camMenu, setCamMenu] = useState(false),
    // DT370 (0.4.3, board Stories322): the Chef's sheet over the screen I am on, and its once line (AC11)
    // DT377 (0.4.11): the two hold menus of the bottom menu, on Plate and on Chef
    [holdMenu, setHoldMenu] = useState<"plate" | "chef" | null>(null),
    // DT130 (0.2.110): a photo picked from Your photos in the meal camera, waiting on the Plate for whose plate and when
    [photoAsk, setPhotoAsk] = useState<{ image: string; at: string; taken?: boolean; more?: string[]; saved?: boolean; note?: string } | null>(null),
    // DT219 (0.3.58): the last photo read found no foods; nothing landed on the Plate
    [photoNoFoods, setPhotoNoFoods] = useState(false),
    // DT242 (0.3.96, board Stories182): a photo whose answer was lost twice is kept, with Try again
    [photoLost, setPhotoLost] = useState<null | { image: string; x?: { at?: string; who?: "ate" | "now" | "idea"; replace?: boolean; more?: string[]; note?: string } }>(null),
    // DT240 (0.3.96): a new plate came in while a cook was open: Chef Mealan asks once
    [cookOpenAsk, setCookOpenAsk] = useState(false),
    // DT247 (0.3.96, board Stories183): a second photo soon after a meal: Dessert to that meal, or its own snack
    [dishAsk, setDishAsk] = useState<null | import("./screens/api").DishAsk>(null),
    // 0.3.62: the meal an Exploring photo left, for Chef Mealan's line (Sunday's dinner stays as it was)
    [exploreLeft, setExploreLeft] = useState<string | null>(null),
    // DT218 (0.3.58): Go on after eating opens the last question on this meal's card, before the 30 minutes are up
    [carryNow, setCarryNow] = useState<{ id: string; at: number } | null>(null),
    // DT131 (0.2.113, board Stories87; Milan 27 October 13:52): foods about to land on a plate that has foods wait for one answer
    [plateAsk, setPlateAsk] = useState<import("./screens/api").PlateAsk | null>(null),
    // DT379 (0.4.14): what Chef Mealan saw in a photo taken with a plate there, checked on the photo screen before it joins
    [photoCheck, setPhotoCheck] = useState<{ items: Ingredient[]; land: (items: Ingredient[]) => void } | null>(null),
    // 0.3.157 (DT308.11): the plate as it was when Ate it logged it, for Undo on Today
    [ateBack, setAteBack] = useState<{ cardId: string; plate: Pick<PilotState, "items" | "title" | "portion" | "photo" | "course" | "savedPlate" | "plateFor" | "plateAt"> } | null>(null),
    // DT285 (0.3.139): the same photo already a meal of that day asks first
    [sameAsk, setSameAsk] = useState<import("./screens/api").SameAsk | null>(null),
    // DT212 v4 and DT214 v2 (0.3.53): Start cooking on a plate with foods asks first; a food scanned while cooking asks where it goes
    [pendingFood, setPendingFood] = useState<Food | null>(null),
    [useInCook, setUseInCook] = useState<Food | null>(null),
    // the Plate opens fresh when you go into a cook or come out of one: what Make and Eat show comes from the cook
    [plateKey, setPlateKey] = useState(0), [rbKey, setRbKey] = useState(0),
    [mode, setMode] = useState<ScannerMode>("label"),
    [busy, setBusy] = useState(""),
    [message, setMessage] = useState(""),
    [error, setError] = useState(""),
    // B182 (0.4.8): a barcode Open Food Facts does not know, or answered busy: its message offers Photograph the label, which
    // opens the camera on Label with the code kept for the food the label gives
    [labelAsk, setLabelAsk] = useState<{ said: string; code: string } | null>(null),
    [keptCode, setKeptCode] = useState<string | null>(null),
    // DT358: what was set aside at the open or at a read of the account; the card on Today shows what is not seen yet
    [asideList, setAsideState] = useState<AsideEntry[]>(currentAside),
    [binList, setBinState] = useState<BinEntry[]>(currentBin), [binBack, setBinBack] = useState<{ title: string; shots: number; photos: number } | null>(null),
    [edit, setEdit] = useState<Food | null>(null),
    [image, setImage] = useState(""),
    [imageSet, setImageSet] = useState<string[]>([]),
    [openFoodId, setOpenFoodId] = useState<string | null>(null),
    [goalsOpen, setGoalsOpen] = useState(false),
    [pending, setPending] = useState<{ name: string; brand: string; values?: any }[]>([]),
    [barcode, setBarcode] = useState(""),
    [query, setQuery] = useState(""),
    [accessOpen, setAccessOpen] = useState(false),
    [access, setAccess] = useState(
      () => sessionStorage.getItem("platemate-access") || "",
    ),
    [limits, setLimits] = useState({
      maxWeight: "",
      minProtein: "",
      maxKcal: "",
    }),
    [adjustId, setAdjustId] = useState(""),
    [options, setOptions] = useState<
      { food: Food; items: Ingredient[]; grams: number; explanation?: string }[]
    >([]),
    [reviewMeal, setReviewMeal] = useState<Meal | null>(null),
    [feedback, setFeedback] = useState({
      status: "prepared" as Feedback["status"],
      taste: "",
      notes: "",
    }),
    [services, setServices] = useState<{
      ai: boolean;
      airtable: boolean;
    } | null>(null);
  // the menu page on top, and moving between pages (M6): a page already walked goes back to it; up from a page opened
  // straight (the goal from Today) swaps it for its parent; anything else is one step further
  const menuSection: MenuSection | null = menuTrail.length ? menuTrail[menuTrail.length - 1] : null;
  // DT309: a press of half a second opens a menu; the tap that ends such a press does nothing more. DT377 (0.4.11, board
  // Stories329; model 3.2, R8): a hold on Plate opens Barcode, Label, New recipe; a hold on Chef opens his quick starts
  const holdRef = useRef<{ t: ReturnType<typeof setTimeout> | null; fired: boolean }>({ t: null, fired: false });
  const camBack = useRef<Tab | null>(null);
  const holdEnd = () => { if (holdRef.current.t) { clearTimeout(holdRef.current.t); holdRef.current.t = null; } };
  const holdOn = (open: () => void) => ({
    onPointerDown: () => { holdEnd(); holdRef.current.fired = false; holdRef.current.t = setTimeout(() => { holdRef.current.t = null; holdRef.current.fired = true; open(); }, 500); },
    onPointerUp: holdEnd, onPointerLeave: holdEnd, onPointerCancel: holdEnd,
    onContextMenu: (e: { preventDefault: () => void }) => e.preventDefault(),
  });
  const plateHold = holdOn(() => setHoldMenu("plate"));
  const chefHold = holdOn(() => setHoldMenu("chef"));
  // DT363 (0.4.0, board Stories319): the same half second on Recipes opens Add a recipe above it
  const recipesHold = holdOn(() => setRecipeMenu(true));
  const setMenuSection = (s: MenuSection | null, up = false) => setMenuTrail((t) => {
    if (!s) return [];
    const i = t.indexOf(s);
    if (i >= 0) return t.slice(0, i + 1);
    return up && t.length ? [...t.slice(0, -1), s] : [...t, s];
  });
  // DT259: back from a link. Delete my account goes on in its screen; a sign-in link once signed in has nothing left to do
  useEffect(() => {
    if (!user) return;
    const k = linkInUrl();
    if (k === "delete") setMenuSection("delete");
    else if (k === "signin") history.replaceState(null, "", location.pathname);
  }, [user?.uid]);
  const importRef = useRef<HTMLInputElement>(null),
    runRef = useRef(0),
    fromCloud = useRef(false),
    // opened with the phone's copy while the account was still loading (slow network): edits made then count as newer
    localMode = useRef(false),
    idleRef = useRef(false),
    prevFoodIds = useRef<string[]>(state.foods.map((f) => f.id)),
    prevIds = useRef(idsOf(state));
  // ---- photos as files (storage release 1, canvas P0 to P2) ----
  // The phone keeps photos in its own photo store; the saved data carries none once they are safely there.
  // The account keeps them as image files. Keys: food:<id>, food:<id>:<n>, fb:<cardId>.
  const stateRef = useRef(state); stateRef.current = state;
  // The big block in the account: foods, recipes and the plate, as before. Since storage release 2 the foods and recipes
  // also live as records; the block keeps them 30 days after the move, so a rollback loses nothing, then holds only the
  // plate and settings ("recordsOnly"). The coach reads the number of foods from foodsCount.
  const blockOf = (st: PilotState) => {
    // 0.3.68 (Coach Milan 3 November 10:15): the 30 days' backup ended early. It was most of every save (457 KB in About),
    // and nothing can roll back that far; once the records moved, the block holds only the plate and settings
    const moved = remoteMeta.current.recordsMovedAt;
    const slim = Boolean(moved);
    // 0.3.71: a loose photo is named only once its file is in the account (filesRef: what this phone sent or fetched)
    const b = stripPhotos(st, (k) => filesRef.current.up.has(k));
    return { state: slim ? { ...b, foods: [], meals: [] } : b, recordsOnly: slim, foodsCount: st.foods.length };
  };
  // Storage release 2: read the account's records, take the newest of each, then send what changed here.
  const recRef = useRef({ uid: "", known: {} as Known, pulled: false, counted: false, running: false, again: false, againPull: false });
  // DT357, release 2 (0.3.207): this phone's report to Health: what it set aside, each record once, and once a day how many
  // recipes, foods and meals it holds. With an account only after the account was read, so a phone that is still filling
  // up never reports an empty copy as a loss.
  // B189 (0.4.24): "after the account was read" is after the app holds what came: the state is set first and drawn after, so the
  // count waits for that (healthDue). Until 0.4.23 a phone that started without its copy counted 0 foods while they were coming
  const [healthDue, setHealthDue] = useState(0);
  const healthTick = () => {
    const st = stateRef.current;
    void reportAside(currentAside()).then(() => reportCounts({ recipes: st.meals.filter((m) => !m.draft).length, foods: st.foods.length, meals: st.feedback.length }, ymd(new Date()), startedBare ? "gone" : "there"));
  };
  useEffect(() => { if (healthDue && recRef.current.uid) healthTick(); }, [healthDue]);
  useEffect(() => { if (!cloudEnabled) healthTick(); }, []);
  const syncRecords = async (pull: boolean) => {
    const r = recRef.current, uid = r.uid;
    if (!uid || !cloudEnabled) return;
    if (r.running) { r.again = true; r.againPull = r.againPull || pull; return; }
    r.running = true;
    try {
      let cur = stateRef.current;
      if (pull) {
        const remote = await loadRecords(uid);
        if (recRef.current.uid !== uid) return;
        // B179: a phone whose copy went wrong takes its records from the account again
        r.known = forgetLost(stateRef.current, r.known).known;
        // DT358: only what was deleted by hand stays away; what the app cannot read is not taken, and is kept aside
        const m = mergeRecords(stateRef.current, remote, r.known, localStorage.getItem(STATE_AT) || new Date().toISOString(), { byHand: new Set(Object.keys(getByHand())), take: takeRecord });
        r.known = m.known;
        if (m.refused.length) setAside(addAside(currentAside(), m.refused.map((x) => ({ kind: x.kind, id: x.id, data: x.data })), null, new Date().toISOString()));
        // DT359: the bin follows the account: what another phone deleted is listed here, what it restored or deleted for good is not
        { const b = binFromRemote(currentBin(), remote, m.state, new Set(getPurge()), new Date().toISOString());
          if (b.list !== currentBin()) setBin(b.list);
          if (b.expired.length) setPurge([...getPurge(), ...b.expired]); }
        if (m.changed) {
          cur = m.state; fromCloud.current = true; setState(m.state);
          // photos of foods that came from the account: from the photo store, and from the account's files
          void photoRef.current.busy.then(() => storeAll()).then((m) => mergePhotos(m)).catch(() => {});
          void pullFiles();
        }
        r.pulled = true;
        r.counted = !remote.cached; // B189: an answer that did not come from the account itself is not counted
      }
      const hand = getByHand();
      const c = recordChanges(cur, r.known, new Date().toISOString(), r.pulled, new Set(Object.keys(hand)));
      // DT359: a deleted note for a record in the bin keeps its content for 30 days; one deleted for good, or past its 30
      // days, is written without content. A record that is on the phone is never purged.
      const here = new Set((["foods", "recipes", "cards"] as const).flatMap((k) => idsOf(cur)[k].map((id) => `${k}/${id}`)));
      const purge = getPurge().filter((k) => !here.has(k));
      const dels = binDels(c.dels, currentBin(), purge, new Date().toISOString());
      if (c.ups.length || dels.length) await saveRecords(uid, c.ups, dels);
      for (const d of dels) if (d.purged) c.next[`${d.kind}/${d.id}`] = { sig: "-", at: d.at };
      r.known = c.next; saveKnown(uid, r.known);
      if (purge.length) {
        const sent = new Set(purge); setPurge(getPurge().filter((k) => !sent.has(k)));
        // their photo files leave the account now, also from a phone that never fetched them
        try { if (remoteMeta.current.photosMovedAt) { const fr = filesRef.current; for (const n of await listPhotoFiles(uid)) { const k = keyOf(n), rk = photoRecord(k); if (!rk || !sent.has(rk) || binKeys().has(rk) || !isOrphan(k, stateRef.current)) continue; await deletePhotoFile(uid, n); fr.up.delete(k); } saveUp(); } } catch { /* the phone that holds them removes them at its next save */ }
        syncPhotoStore();
      }
      // DT358: a deleted note that went out is done; an entry older than 60 days is dropped
      { const sent = new Set(c.dels.map((d) => `${d.kind}/${d.id}`)), old = Date.now() - 60 * 86400000, h = getByHand(); let ch = false;
        for (const k of Object.keys(h)) if (sent.has(k) || new Date(h[k]).getTime() < old) { delete h[k]; ch = true; }
        if (ch) setByHand(h); }
      if (r.pulled && !remoteMeta.current.recordsMovedAt) { await markRecordsMoved(uid); remoteMeta.current = { ...remoteMeta.current, recordsMovedAt: new Date().toISOString() }; }
      if (r.pulled && r.counted) setHealthDue((n) => n + 1);
    } catch (e) {
      setCloudStatus({ ok: true, text: w("app.savedRecords", { why: explainCloudError(e) }), at: new Date().toISOString() });
    } finally {
      r.running = false;
      if (pull) setRecordsRead(true); // B187: read, or not reachable: the clock counts from what is here
      if (r.again) { const p = r.againPull; r.again = false; r.againPull = false; void syncRecords(p); }
    }
  };
  const putPlan = (f: (prev: Planned) => Planned, how: "me" | "app" = "me") => setPlannedState((prev) => { const next = f(prev); if (next !== prev) keepPlan(prev, next, how); return next; });
  // DT387 (0.4.42, board Stories361): the plan and the account (src/planSync.ts). What changed there is read first, then what changed
  // here goes up. The account's plan is read before its records, and written after them: a phone that reads "counted" finds the meal
  const planRef = useRef({ running: false, again: false, againPull: false, now: planned }); planRef.current.now = planned;
  const planLeft = () => { const k = getPlanKnown(); return !k.full || planUps(planRef.current.now, k, getStamps(), "").length > 0; };
  const recordsIdle = async () => { for (let n = 0; n < 300 && recRef.current.running; n++) await new Promise((r) => setTimeout(r, 50)); };
  const syncPlan = async (pull: boolean) => {
    const r = planRef.current, uid = recRef.current.uid;
    if (!uid || !cloudEnabled) { if (pull) setPlanRead(true); return; }
    if (r.running) { r.again = true; r.againPull = r.againPull || pull; if (pull) void syncRecords(true); return; }
    r.running = true; if (pull) setPlanRead(false);
    try {
      const k0 = getPlanKnown(), st0 = getStamps(), have = r.now;
      // a slot the account has and this phone lost without a change (its stored plan could not be read): the whole plan again
      const gone = Object.entries(k0.slots).some(([k, v]) => { const i = k.indexOf("/"); return v.sig !== "-" && !st0[k] && !have[k.slice(0, i)]?.[k.slice(i + 1)]; });
      // two minutes back: a write that was on its way when this phone last looked
      const got = await withTimeout(loadPlan(uid, k0.full && !gone && k0.since ? k0.since - 120000 : 0), 10000).catch(() => null);
      if (recRef.current.uid !== uid) return;
      if (pull || got?.rows.some((x) => k0.slots[`${x.date}/${x.slot}`]?.at !== x.at || k0.slots[`${x.date}/${x.slot}`]?.app !== x.app)) await syncRecords(true);
      await recordsIdle();
      if (!got || recRef.current.uid !== uid) return; // not reachable: the plan here stays as it is, and goes up later
      const known = getPlanKnown(), before = getStamps(), x = mergePlan(r.now, got.rows, known, before);
      if (x.takes.length) { const seen = r.now; r.now = takePlan(seen, x.takes); setPlannedState((prev) => { const next = takePlan(prev, x.takes); if (next !== prev) storePlanned(next); return next; }); }
      const old = new Date(Date.now() - 14 * 86400000).toISOString(), outs = (known.outs ?? []).filter((o) => o.at > old), now = new Date().toISOString();
      const lost = [...x.lost, ...outs.map((o) => ({ ...o, keep: false, out: true }))], waiting = lost.length ? loseMeals(stateRef.current, lost, now).waiting.map((o) => ({ ...o, at: outs.find((y) => y.date === o.date && y.slot === o.slot && y.loser.settled === o.loser.settled)?.at ?? o.at })) : [];
      if (lost.length) setState((s) => loseMeals(s, lost, now).state);
      // AC15: the day the clock counts from is the account's, for a phone that has none of its own yet
      if (!known.full && got.from && !storedFrom()) try { localStorage.setItem(CLOCK_FROM, got.from); } catch { /* no storage */ }
      storeStamps(doneStamps(getStamps(), before, x.stamps));
      storePlanKnown({ ...x.known, full: true, since: got.last, outs: waiting });
      const st = getStamps(), ups = planUps(r.now, getPlanKnown(), st, now), from = !known.full && !got.from ? clockFrom() : undefined;
      if (ups.length || from) {
        await savePlan(uid, ups, from);
        const done = planSent(getPlanKnown(), getStamps(), st, ups); storePlanKnown(done.known); storeStamps(done.stamps);
      }
    } catch (e) {
      setCloudStatus({ ok: true, text: w("app.savedRecords", { why: explainCloudError(e) }), at: new Date().toISOString() });
    } finally {
      r.running = false;
      if (!r.againPull) setPlanRead(true); // read once is enough for the clock and the calendar; what waits only sends
      if (r.again) { const p = r.againPull; r.again = false; r.againPull = false; void syncPlan(p); }
    }
  };
  const photoRef = useRef({ ok: false, ready: false, known: new Map<string, string>(), stored: new Set<string>(), busy: Promise.resolve() as Promise<unknown> });
  const filesRef = useRef({ uid: "", ready: false, running: false, again: false, up: new Map<string, string>() });
  const [, setPhotoCountState] = useState(0);
  const setPhotoCount = (n: number) => { openStats.photos = n; setPhotoCountState(n); };
  // 0.3.134: a recipe with no photo of its own takes its latest cook's photo as its cover
  useEffect(() => { const x = coversFromCooks(state.meals, state.feedback); if (x) setState((s) => { const y = coversFromCooks(s.meals, s.feedback); return y ? { ...s, meals: y.meals, feedback: y.cards } : s; }); }, [state.meals, state.feedback]);
  const writeLocal = () => {
    const ph = photoRef.current, st = stateRef.current;
    localStorage.setItem(STORE, JSON.stringify(ph.ok && ph.ready ? withoutStored(st, ph.stored) : st));
  };
  // photos the account already has, by key and fingerprint, so each one goes up once
  const upKey = (uid: string) => `chefmealan-files-up-${uid}`;
  const saveUp = () => { const fr = filesRef.current; try { localStorage.setItem(upKey(fr.uid), JSON.stringify(Object.fromEntries(fr.up))); } catch {} };
  const syncFiles = async () => {
    const fr = filesRef.current;
    if (!cloudEnabled || !fr.uid || !fr.ready) return;
    if (fr.running) { fr.again = true; return; }
    fr.running = true;
    let sent = 0, looseSent = 0, cur = "";
    try {
      do {
        fr.again = false;
        const st = stateRef.current, now = photosOf(st);
        for (const [k, v] of now) {
          if (fr.up.get(k) === sig(v)) continue;
          cur = k;
          await uploadPhoto(fr.uid, fileOf(k), v); fr.up.set(k, sig(v)); saveUp(); sent++; cur = "";
          if (k.startsWith("loose:")) looseSent++;
        }
        for (const k of [...fr.up.keys()]) {
          if (now.has(k) || !mayDropPhoto(k, st, recRef.current.uid === fr.uid ? recRef.current.known : {}, binKeys())) continue; // B179: until the list is loaded, no photo of a missing record goes
          await deletePhotoFile(fr.uid, fileOf(k)); fr.up.delete(k); saveUp();
          if (k.startsWith("loose:")) logPhoto({ key: k, what: "account-deleted" });
        }
      } while (fr.again);
      if (sent) setCloudStatus({ ok: true, text: wn("app.savedWithPhotos", sent), at: new Date().toISOString() });
      // 0.3.71: a loose photo's file is up: the next save names it in the account's copy in place of the photo
      if (looseSent) setFilesTick((t) => t + 1);
    } catch (e) {
      if (cur) logPhoto({ key: cur, what: "account-failed", why: explainCloudError(e) });
      setCloudStatus({ ok: true, text: w("app.savedPhotosWhy", { why: explainCloudError(e) }), at: new Date().toISOString() });
    } finally { fr.running = false; }
  };
  // B179: who is signed in, for the photo store (a phone with no account has no list of records)
  const userRef179 = useRef<string | null>(null); userRef179.current = user?.uid ?? null;
  const syncPhotoStore = () => {
    const ph = photoRef.current;
    if (!ph.ok || !ph.ready) return;
    const st = stateRef.current, now = photosOf(st);
    const put: [string, string][] = [];
    for (const [k, v] of now) if (ph.known.get(k) !== sig(v)) { put.push([k, v]); ph.known.set(k, sig(v)); ph.stored.delete(k); }
    const del = [...ph.known.keys()].filter((k) => !now.has(k) && mayDropPhoto(k, st, cloudEnabled && userRef179.current ? (recRef.current.uid === userRef179.current ? recRef.current.known : {}) : null, binKeys())); // B179; DT359: not while its record is in the bin
    del.forEach((k) => { ph.known.delete(k); ph.stored.delete(k); if (k.startsWith("loose:")) logPhoto({ key: k, what: "phone-deleted" }); });
    if (put.length || del.length) {
      ph.busy = ph.busy.then(async () => {
        await storePut(put); await storeDel(del);
        put.forEach(([k]) => ph.stored.add(k));
        setPhotoCount(ph.known.size);
        try { writeLocal(); } catch { /* the next save tries again */ }
      }).catch((e) => { console.warn("photo store:", e); put.forEach(([k]) => { if (k.startsWith("loose:")) logPhoto({ key: k, what: "phone-failed", why: String((e as Error)?.message ?? e).slice(0, 120) }); }); /* not confirmed: the photos stay in the saved data */ });
    }
    void syncFiles();
  };
  // photos that arrive from the store or the account: added where the state has none, never stamped as a change made here
  const mergePhotos = (photos: Map<string, string>, accept?: Set<string>) => {
    if (!photos.size) return;
    setState((st) => { const next = withPhotos(st, photos, accept); if (next !== st) fromCloud.current = true; return next; });
  };
  // Photos from the account: the ones a food or card names that this phone doesn't hold (added or changed on another
  // phone), and on opening, any file the state has no photo for. Fetched a few at a time, previews first; a file that isn't
  // there yet (the other phone is still sending it) is looked for again in 20 seconds, twice at most per photo.
  const pullRef = useRef({ running: false, again: false, list: false, tries: new Map<string, number>(), timer: 0 });
  const pullFiles = async (list = false) => {
    const fr = filesRef.current, uid = fr.uid, pr = pullRef.current;
    if (!cloudEnabled || !uid || !remoteMeta.current.photosMovedAt) return;
    if (pr.running) { pr.again = true; pr.list = pr.list || list; return; }
    pr.running = true;
    let waiting = false;
    try {
      do {
        const listNow = list || pr.list;
        pr.again = false; pr.list = false; list = false;
        await photoRef.current.busy.catch(() => {});
        const st = stateRef.current, known = photoRef.current.known;
        const want = photosWanted(st);
        const need = new Map<string, string>();
        for (const [k, s] of want) if (s === "#" ? !known.has(k) : known.get(k) !== s) need.set(k, s);
        if (listNow) {
          const names = await listPhotoFiles(uid);
          if (filesRef.current.uid !== uid) return;
          const have = photosOf(stateRef.current);
          for (const k of names.map(keyOf)) if (!have.has(k) && !known.has(k) && !want.has(k) && !isOrphan(k, stateRef.current)) need.set(k, "");
        }
        const keys = [...need.keys()].filter((k) => (pr.tries.get(k + need.get(k)) ?? 0) < 3).sort((a, b) => Number(isPreview(b)) - Number(isPreview(a)));
        const store = want.size ? await storeAll().catch(() => new Map<string, string>()) : new Map<string, string>();
        const got = new Map(store), accept = new Set<string>();
        for (let i = 0; i < keys.length; i += 6) {
          for (const k of keys.slice(i, i + 6)) {
            const t = k + need.get(k); pr.tries.set(t, (pr.tries.get(t) ?? 0) + 1);
            try { const d = await downloadPhoto(uid, fileOf(k)); got.set(k, d); accept.add(k); fr.up.set(k, sig(d)); } catch { waiting = true; if (k.startsWith("loose:") && (pr.tries.get(t) ?? 0) >= 3) logPhoto({ key: k, what: "not-in-account" }); }
            if (filesRef.current.uid !== uid) return;
          }
          saveUp(); mergePhotos(got, accept);
        }
        if (!keys.length && got.size) mergePhotos(got, accept);
        if ([...need.keys()].some((k) => (pr.tries.get(k + need.get(k)) ?? 0) < 3 && !got.has(k))) waiting = true;
      } while (pr.again);
    } catch { waiting = true; } finally { pr.running = false; }
    if (waiting && !pr.timer) pr.timer = window.setTimeout(() => { pr.timer = 0; void pullFiles(); }, 20_000);
  };
  // on open: the photo store fills the state; on the first open after the release, the photos in the saved data move into the store
  useEffect(() => {
    (async () => {
      const ph = photoRef.current;
      ph.ok = await storeOk();
      let map = new Map<string, string>();
      if (ph.ok) { try { map = await storeAll(); } catch { /* an empty store */ } }
      for (const [k, v] of map) { ph.known.set(k, sig(v)); ph.stored.add(k); }
      ph.ready = true;
      setPhotoCount(map.size);
      if (map.size) mergePhotos(map);
      syncPhotoStore();
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // DT125 (0.2.104): two foods of yours with the same identity (the same barcode, or the same basic food) fold into one, once,
  // the older kept; the plate's items point at the one that stays. A line says so. Look-alikes stay a question to you.
  const twinsDone = useRef(false);
  useEffect(() => {
    if (twinsDone.current || !state.foods.length) return;
    const twins = identityTwins(state.foods);
    if (!twins.length) { twinsDone.current = true; return; }
    twinsDone.current = true;
    setState((s) => {
      let foods = s.foods, items = s.items;
      for (const [keep0, other] of twins) {
        const keep = foods.find((x) => x.id === keep0.id); if (!keep || !foods.some((x) => x.id === other.id)) continue;
        const merged = mergeFoods(keep, other);
        foods = foods.filter((x) => x.id !== other.id).map((x) => (x.id === keep.id ? merged : x));
        items = repoint(repoint(items, other.id, merged), keep.id, merged);
      }
      return { ...s, foods, items };
    });
    notify(twins.length === 1 ? `${w("app.twoEntriesOfTheSame")} ${w("app.foldedIntoOne")}` : w("app.entriesFolded", { n: twins.length + 1 }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.foods.length]);
  // DT115 (0.2.97): every reviewed food of yours goes to the members' catalogue once (no photo, no name); a food changed after
  // a new review goes again. Kept in a small list of what was sent, so nothing is sent twice.
  // DT232 (0.3.72): what this phone shows the account as (View the app as, in Dev data); the account's own role drives the rest
  const view = useViewAs();
  const shownProf = shownProfile(profile, view);
  const shareOn = cloudEnabled ? Boolean(user && profileReady && (profile.role === "coach" || profile.coachId)) : true;
  useEffect(() => {
    if (!shareOn) return;
    const t = window.setTimeout(async () => {
      let sent: Record<string, string> = {}; try { sent = JSON.parse(localStorage.getItem("chefmealan-shared-foods") || "{}"); } catch {}
      // 0.2.102: the market is part of what was sent, so a food goes again when Where I shop is set or changed
      const mark = `${region ?? ""}|v2`; // v2 (0.2.103): every food goes once more, so the catalogue gains the pack photos and the markets
      const due = state.foods.filter((f) => travels(f) && sent[f.id] !== `${f.reviewedAt}|${mark}`).slice(0, 60);
      if (!due.length) return;
      try { await api("/api/members/foods", { foods: due.map(toShare), region: region ?? null }); for (const f of due) sent[f.id] = `${f.reviewedAt}|${mark}`; localStorage.setItem("chefmealan-shared-foods", JSON.stringify(sent)); } catch {}
    }, 4000);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.foods, shareOn, region]);
  // today's day follows the Training week: when the plan changes, here or from the account, today is read again
  useEffect(() => { setDayState(getDay(personal)); }, [personal]);
  useEffect(() => {
    if (!message && !error) return;
    const t = setTimeout(() => { setMessage(""); setError(""); }, 4000);
    return () => clearTimeout(t);
  }, [message, error]);
  useEffect(() => {
    try {
      writeLocal();
      syncPhotoStore();
      // a change made here, not one that came down from the account: stamp it, and remember any food that left the library
      // (merged away or removed), so an older copy can never bring it back
      if (fromCloud.current) { fromCloud.current = false; }
      else {
        // only a change made after the account was read counts as newer; start-up effects on a stale phone must never win
        if (cloudLoaded.current || localMode.current) localStorage.setItem(STATE_AT, new Date().toISOString());
        const now = new Set(state.foods.map((f) => f.id));
        const left = prevFoodIds.current.filter((id) => !now.has(id));
        if (left.length) setGone([...getGone(), ...left]);
        // DT358: a record that left the copy in a change made here was deleted by hand (a Delete or Remove button, two
        // entries of one food folded into one, a backup restored). Only these get a deleted note in the account; a record
        // that is missing for any other reason is taken from the account again (records.ts).
        const gone = leftByHand(prevIds.current, state);
        if (gone.length) { const at = new Date().toISOString(), h = getByHand(); for (const k of gone) h[k] = at; setByHand(h); noteDeleted(gone); /* DT357: counted for Health's daily report */ }
        // a record that is here again (an undo, a backup restored) is no longer deleted
        else { const h = getByHand(), ks = Object.keys(h); if (ks.length) { const now2 = idsOf(state), have = new Set((["foods", "recipes", "cards"] as const).flatMap((k) => now2[k].map((id) => `${k}/${id}`))); const back = ks.filter((k) => have.has(k)); if (back.length) { for (const k of back) delete h[k]; setByHand(h); } } }
      }
      prevFoodIds.current = state.foods.map((f) => f.id);
      prevIds.current = idsOf(state);
    } catch {
      setError(
        w("app.browserCouldNotSave"),
      );
    }
  }, [state]);
  useEffect(() => {
    setOptions([]);
  }, [state.items, state.goals, limits]);
  // DT386 (0.4.21, model 3.11): a plate that stands in the plan is that slot's meal wherever I went in between, another tab or the
  // app closed. Until 0.4.20 a plate planned for another day lost its slot there, and opening the meal again made a second one
  const slotLink: Filling | null = (() => {
    // DT401 (0.4.28): a meal I ate, opened from Recipes, stands in the slot and on the day it was eaten
    const ate = state.ofMeal?.eaten && state.recorded && !fillingSet && !pickSet && !state.rb ? state.feedback.find((f) => f.id === state.recorded!.cardId)?.slot : null;
    if (ate) return { date: ate.date, slotId: ate.slotId, name: ate.name, time: ate.time, dayName: ate.date === ymd(new Date()) ? "today" : new Date(`${ate.date}T12:00:00`).toLocaleDateString("en-GB", { weekday: "long" }), by: "line" };
    const at = state.plannedAt; if (!at || fillingSet || pickSet || state.rb) return null;
    const sl = planned[at.date]?.[at.slotId] ? slotsOn(lifestyleOf(personal), personal.timesOn, at.date).find((x) => x.id === at.slotId) : undefined;
    return sl ? { date: at.date, slotId: sl.id, name: sl.name, time: sl.time, dayName: at.date === ymd(new Date()) ? "today" : new Date(`${at.date}T12:00:00`).toLocaleDateString("en-GB", { weekday: "long" }), by: "line" } : null;
  })();
  const pick = pickSet ?? (slotLink?.dayName === "today" ? `meal:${slotLink.slotId}` : null);
  const filling = fillingSet ?? (slotLink && slotLink.dayName !== "today" ? slotLink : null);
  const plateRecipeId = plateRecipeSet ?? (state.plannedAt?.open && !state.plannedAt.add && !state.cook?.inView ? state.plannedAt.open.held.mealId ?? null : null);
  // the plan changed under the plate: the Plate shows the meal as the plan has it (src/slotPlate.ts)
  useEffect(() => {
    const n = syncSlot(state, planned, uid); if (n === state) return;
    if (!n.plannedAt) { setPickState(null); setFilling(null); }
    setState((s) => { const x = syncSlot(s, planned, uid); return x === s || x.plannedAt ? x : { ...x, pick: null }; });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planned, state.plannedAt, state.cook?.inView, state.rb, state.aside]);
  // DT80: when a recipe changes what it makes, the meals planned from it follow
  // DT356 (0.4.38): once, when I leave Recipe builder: + from 3 to 8 is one change of the recipe, and a meal in the plan that followed
  // each tap was rounded at each of them (628 kcal became 942)
  const inBuilder = !!state.rb;
  useEffect(() => {
    if (inBuilder) return;
    putPlan((prev) => refreshPlanned(prev, state.meals), "app");
  }, [state.meals, inBuilder]);
  // DT78: eggs, bananas and apples on the Plate are whole ones, however they arrived (a recipe, a scan, grams typed)
  // A share of a batch recipe on the Plate (one slice, or sized for a meal) keeps its share, for the numbers; the whole recipe
  // and any meal of your own land on whole ones
  useEffect(() => {
    const rec = state.fromRecipe ? state.meals.find((m) => m.id === state.fromRecipe) : null;
    const weight = (xs: { grams: number }[]) => xs.reduce((n, i) => n + (i.grams > 0 ? i.grams : 0), 0);
    if (rec && servingsOf(rec) > 1 && weight(state.items) < weight(rec.items) * 0.95) return;
    // DT364 B (0.3.219): a recipe opened as Recipe builder keeps its amounts as written; the Plate does not round them
    if (state.builder) return;
    // DT401: a meal of mine opened from Recipes, or one I ate, stands with its own amounts; only looking changes nothing
    if (state.ofMeal) return;
    const next = wholeOnPlate(state.items);
    if (next) setState((s) => ({ ...s, items: wholeOnPlate(s.items) ?? s.items }));
  }, [state.items, state.fromRecipe, state.meals, state.builder, state.ofMeal]);
  // the counter (0.2.5+r17, board M): what may leave the phone is sent while signed in, every minute and when the app hides
  useEffect(() => {
    // signed in on the live app; without accounts (local, walkthroughs) the local server counts
    if (cloudEnabled && !user) return;
    const v = String(import.meta.env.VITE_VERSION ?? "");
    const go = () => { void flushMetrics(v); };
    autoFlush(v); go();
    const t = setInterval(go, 60_000);
    const hide = () => { if (document.visibilityState === "hidden") go(); };
    document.addEventListener("visibilitychange", hide);
    return () => { autoFlush(null); clearInterval(t); document.removeEventListener("visibilitychange", hide); };
  }, [user?.uid]);
  useEffect(() => watchUser((u) => { startMark(u ? "Signed in" : "Not signed in"); setUser(u); setAuthReady(true); if (!u) { cloudLoaded.current = false; recRef.current.uid = ""; setProfileReady(false); filesRef.current.uid = ""; filesRef.current.ready = false; setFilesFor(""); } }), []);
  useEffect(() => {
    if (!user || cloudLoaded.current) return;
    let stale = false;
    (async () => {
      // DT168 (0.3.10): the phone's data belongs to the account that put it there. Another account signing in on this phone
      // starts from a cleared phone, so nothing of the last person is saved into theirs
      try {
        const owner = localStorage.getItem(PHONE_OWNER);
        if (owner && owner !== user.uid) { localStorage.clear(); sessionStorage.clear(); await storeClear(); localStorage.setItem(PHONE_OWNER, user.uid); location.reload(); return; }
        if (!owner) localStorage.setItem(PHONE_OWNER, user.uid);
      } catch { /* no storage: nothing to carry over either */ }
      try {
        startWait("account");
        const remote = await withTimeout(loadCloud(user.uid), 20000);
        forgetSaved(user.uid); // 0.3.67: what this phone wrote before no longer says what the account holds
        startMark("account");
        if (stale) return;
        if (remote) setReview(((remote as any).numbersReview as NumbersReview | undefined) ?? null);
        remoteMeta.current = { photosMovedAt: remote?.photosMovedAt, photosOldGoneAt: remote?.photosOldGoneAt, recordsMovedAt: remote?.recordsMovedAt };
        if (remote) setProfile({ role: roleOf(remote.role), admin: isAdminRole(remote.role), coachId: remote.coachId, coachName: remote.coachName, coachEmail: remote.coachEmail ?? undefined, coachPhoto: remote.coachPhoto ?? undefined, joinedAt: remote.joinedAt ?? undefined, coachSetAt: remote.coachSetAt, formula: remote.formula ?? null });
        if (remote) takeCoach(remote);
        if (remote && Array.isArray(remote.goalLog)) { const merged = [...new Map([...(remote.goalLog as GoalEntry[]), ...getGoalLog()].map((e) => [e.at, e])).values()].sort((x, y) => (x.at > y.at ? 1 : -1)); setGoalLog(merged); setGoalLogState(merged); }
        // foods that left the library on any device stay gone
        const gone = new Set([...getGone(), ...(Array.isArray(remote?.goneFoods) ? (remote!.goneFoods as string[]) : [])]);
        setGone([...gone]);
        // the newer copy wins: a change made on this phone after the account's last save is kept and sent up, not overwritten
        const localAt = localStorage.getItem(STATE_AT) ?? "";
        // DT358 AC7: a phone that started from empty is never the newer one
        const phoneIsNewer = Boolean(remote) && !startedEmpty && !isEmptyState(state) && localAt > String(remote!.updatedAt ?? "");
        if (phoneIsNewer) {
          const kept = { ...state, foods: state.foods.filter((f) => !gone.has(f.id)) };
          if (kept.foods.length !== state.foods.length) setState(kept);
          // 0.3.61 (Coach Milan 20:24): the app opens once the account is read; the phone's newer copy goes up in the background
          // (it used to wait for the account to confirm the save, with no time limit, and the first opening after a release hung)
          const up = () => saveCloud(user.uid, { ...blockOf(kept), goal: getGoal(), clientName, personal: getPersonal(), region: getRegion(), goalLog: getGoalLog(), safety: getSafety(), goneFoods: [...gone], days: daysOut(), measured: measuredOut(), activity: activityOut(), updatedAt: new Date().toISOString() });
          setCloudStatus({ ok: true, text: w("app.thisPhoneHasNewerChanges"), at: new Date().toISOString() });
          void up().then(() => setCloudStatus({ ok: true, text: w("app.thisPhoneHadNewerChanges"), at: new Date().toISOString() }))
            .catch(() => window.setTimeout(() => void up().then(() => setCloudStatus({ ok: true, text: w("app.thisPhoneHadNewerChanges"), at: new Date().toISOString() }))
              .catch((e) => setCloudStatus({ ok: false, text: w("app.notSavedYetWhy", { why: explainCloudError(e) }) })), 30000));
        } else if (remote && !(isEmptyState(remote.state) && !remote.recordsOnly && !isEmptyState(state))) {
          // (0.3.68) a block that holds only the plate and settings (recordsOnly) is a real account copy, never an empty one
          // a real account copy replaces the phone; photos are merged back from the phone by id
          try {
            // DT358: the account's block is opened record by record too; what cannot be read is kept aside, the rest is taken
            const ob = openState(JSON.stringify(remote.state));
            if (!ob.state) throw new Error();
            if (ob.aside.length) setAside(addAside(currentAside(), ob.aside, null, new Date().toISOString()));
            const incoming = ob.state;
            if (remote.recordsOnly) { incoming.foods = state.foods; incoming.meals = state.meals; }
            incoming.foods = incoming.foods.filter((f) => !gone.has(f.id));
            const localPhoto = new Map(state.foods.map((f) => [f.id, f.photo]));
            const localFb = new Map(state.feedback.map((f) => [f.id, f.photo]));
            const localFbMore = new Map(state.feedback.map((f) => [f.id, f.photos]));
            // the app opens on the phone's photos; the account's photos and plate cards follow in the background (they can be large)
            const localMore = new Map(state.foods.map((f) => [f.id, f.photos]));
            incoming.foods = incoming.foods.map((f) => ({ ...f, photo: f.photo ?? localPhoto.get(f.id), photos: f.photos ?? localMore.get(f.id) }));
            const byId = new Map<string, any>();
            for (const fb of [...incoming.feedback, ...state.feedback]) if (!byId.has(fb.id)) byId.set(fb.id, fb);
            incoming.feedback = [...byId.values()].sort((x, y) => (y.createdAt > x.createdAt ? 1 : -1)).map((f) => ({ ...f, photo: f.photo ?? localFb.get(f.id), photos: f.photos ?? localFbMore.get(f.id) }));
            void fillFromAccount(user.uid);
            fromCloud.current = true;
            // 0.3.67: the plate's and the cook's photos this phone holds come back in place of the account's names for them
            setState(looseIn(incoming, loosePhotosOf(state)));
            // the photo store fills any photo the account copy left out
            void photoRef.current.busy.then(() => storeAll()).then(mergePhotos).catch(() => {});
          } catch { /* keep local if the cloud copy is unreadable */ }
          if (remote.goal) { try { localStorage.setItem("chefmealan-goal", JSON.stringify(remote.goal)); } catch {} setGoalState(getGoal()); setGoalOpen(!remote.goal); }
          if (remote.clientName) { storeClientName(remote.clientName); setClientNameState(remote.clientName); }
          if (remote.personal && typeof remote.personal === "object") { storePersonal(remote.personal as Personal); setPersonalState(remote.personal as Personal); }
          // 0.2.102 (Milan 12:36: Tester 3 has Limassol, the catalogue said elsewhere): Where I shop lives in the account too, not only on the phone that set it
          if (typeof remote.region === "string" && REGIONS.some((r) => r.id === remote.region) && !getRegion()) { setRegion(remote.region as RegionId); setRegionState(remote.region as RegionId); }
          {
            // the newer answer wins: a door answered on this phone after the account's last save is not overwritten by the account's older copy
            const local = getSafety();
            const remoteS = remote.safety && typeof remote.safety === "object" ? { ...EMPTY_SAFETY, ...(remote.safety as Safety) } : null;
            const newer = (a?: string, b?: string) => (a ?? "") > (b ?? "");
            const base: Safety = !remoteS ? local : newer(local.declaredAt, remoteS.declaredAt) || newer(local.consentBodyAt, remoteS.consentBodyAt) ? { ...remoteS, ...local, flags: [...remoteS.flags, ...local.flags.filter((f) => !remoteS.flags.some((g) => g.situation === f.situation && g.at === f.at))] } : remoteS;
            // the 18+ tap is kept once given, whichever copy has it
            const merged: Safety = { ...base, adultAt: base.adultAt ?? local.adultAt ?? remoteS?.adultAt, aiConfirmedAt: remote.aiConfirmedAt ?? undefined, aiConfirmedBy: remote.aiConfirmedBy ?? undefined };
            storeSafety(merged); setSafetyState(merged);
          }
          setCloudStatus({ ok: true, text: w("app.loadedFromYourAccount"), at: new Date().toISOString() });
        } else {
          // 0.3.61: a new account gets this phone's copy in the background too; the app does not wait for it
          setCloudStatus({ ok: true, text: w("app.savingToYourAccount"), at: new Date().toISOString() });
          void saveCloud(user.uid, { ...blockOf(state), goal: getGoal(), clientName, personal: getPersonal(), region: getRegion(), goalLog: getGoalLog(), safety: getSafety(), goneFoods: getGone(), days: daysOut(), measured: measuredOut(), activity: activityOut(), updatedAt: new Date().toISOString() })
            .then(() => setCloudStatus({ ok: true, text: w("app.savedToYourAccount"), at: new Date().toISOString() }))
            .catch((e) => setCloudStatus({ ok: false, text: w("app.notSavedYetWhy", { why: explainCloudError(e) }) }));
        }
      } catch (e: any) {
        if (stale) return;
        const why = e?.message === "timeout" ? w("app.tooSlow") : explainCloudError(e);
        setCloudStatus({ ok: false, text: w("app.notConnected", { why }) });
        // never send this phone's copy over the account before the account was read: open on the phone's copy,
        // keep what is changed here, and try the account again in half a minute
        localMode.current = true;
        setRecordsRead(true); setPlanRead(true);
        setError(w("app.couldNotReach", { why }));
        setProfileReady(true);
        setTimeout(() => setLoadTry((n) => n + 1), 30000);
        return;
      }
      cloudLoaded.current = true;
      setProfileReady(true);
      setFilesFor(user.uid);
      recRef.current = { uid: user.uid, known: startedEmpty ? {} : loadKnown(user.uid), pulled: false, counted: false, running: false, again: false, againPull: false };
      void syncPlan(true);
    })();
    return () => { stale = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, loadTry]);
  // the account's photos and plate cards, after the app is open: merged in by id, never replacing what the phone has
  async function fillFromAccount(uid: string) {
    try {
      const cards = await loadCards(uid);
      if (cards.length) setState((st) => {
        const have = new Set(st.feedback.map((f) => f.id));
        const add = cards.filter((c) => !have.has(c.id));
        return add.length ? { ...st, feedback: [...st.feedback, ...add].sort((x, y) => (y.createdAt > x.createdAt ? 1 : -1)) } : st;
      });
    } catch { /* none yet */ }
  }
  // the account's photo files, once the account is read: the first time, the photos move out of the database into files
  // (the old copies stay 30 days); after that, photos missing on this phone come down, previews first
  const remoteMeta = useRef<{ photosMovedAt?: string; photosOldGoneAt?: string; recordsMovedAt?: string }>({});
  const [filesFor, setFilesFor] = useState("");
  useEffect(() => {
    if (!filesFor || !cloudEnabled) return;
    let stale = false;
    (async () => {
      const fr = filesRef.current;
      fr.uid = filesFor; fr.ready = false;
      try { fr.up = new Map(Object.entries(JSON.parse(localStorage.getItem(upKey(filesFor)) || "{}"))); } catch { fr.up = new Map(); }
      while (!photoRef.current.ready) await new Promise((r) => setTimeout(r, 100));
      await photoRef.current.busy.catch(() => {});
      const meta = remoteMeta.current;
      try {
        if (!meta.photosMovedAt) {
          const old = await loadPhotos(filesFor);
          if (stale) return;
          mergePhotos(old);
          for (const [k, v] of old) { if (fr.up.get(k) === sig(v)) continue; await uploadPhoto(filesFor, fileOf(k), v); fr.up.set(k, sig(v)); saveUp(); }
          await markPhotosMoved(filesFor);
          remoteMeta.current = { ...meta, photosMovedAt: new Date().toISOString() };
        } else {
          if (!meta.photosOldGoneAt && Date.now() - Date.parse(meta.photosMovedAt) > 30 * 86_400_000) await dropOldPhotoCopies(filesFor).catch(() => {});
          await pullFiles(true);
        }
      } catch (e) { setCloudStatus({ ok: true, text: w("app.loadedPhotos", { why: explainCloudError(e) }), at: new Date().toISOString() }); }
      if (stale) return;
      fr.ready = true;
      void syncFiles();
    })();
    return () => { stale = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filesFor]);
  // client: recipes the coach sent
  const fetchInbox = async () => { if (!user) return; try { setInbox(await loadInbox(user.uid)); } catch { /* offline */ } };
  useEffect(() => { fetchInbox(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [user?.uid]);
  useEffect(() => {
    const onShow = () => { if (document.visibilityState === "visible") fetchInbox(); };
    document.addEventListener("visibilitychange", onShow);
    return () => document.removeEventListener("visibilitychange", onShow);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid]);
  // 0.2.121 (Tester 2, Milan 28 October 15:24): messages arrive while the app is open. Every minute, while it is in front: the
  // coach's badge is counted again; a client reads the coach's notes, the numbers review and the inbox, and a new note says so
  const coachSeen = useRef(-1);
  useEffect(() => {
    if (!user) return;
    const tick = async () => {
      if (document.visibilityState !== "visible") return;
      if (profile.role === "coach") { void countNewShared(); return; }
      if (!profile.coachId) return;
      try {
        // 0.3.68: the coach's notes and goal live in the main record; the private part is not read each minute
        const remote = await loadMain(user.uid); if (!remote) return;
        takeCoach(remote);
        setReview(((remote as any).numbersReview as NumbersReview | undefined) ?? null);
        void fetchInbox();
      } catch { /* offline */ }
    };
    const t = window.setInterval(tick, 60000);
    return () => window.clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, profile.role, profile.coachId]);
  const fromCoach = unseenFromCoach(coachThread.notes) + inbox.length;
  useEffect(() => { if (coachSeen.current >= 0 && fromCoach > coachSeen.current) notify(w("app.coachSentSomething", { coach: profile.coachName ? profile.coachName.split(" ")[0] : w("app.yourCoach") })); coachSeen.current = fromCoach; /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [fromCoach]);
  // coach: how many cards were shared since I last looked
  // DT189 (0.3.31, board Stories138, Milan 17:42): the badge used to clear the moment Clients opened, so the count vanished
  // before anything was reached. Now the badge is the Waiting for you list's count, and a row leaves it only when handled.
  const [waiting, setWaiting] = useState<import("./coachNotes").Waiting[]>([]);
  const [focusCard, setFocusCard] = useState<string | null>(null);
  // DT279 (0.3.140, board Stories213): beta tester applications wait at the top of Clients and count in its badge
  const [requests, setRequests] = useState<any[] | null>(null);
  // DT330 (0.3.167, board DT330; Coach Milan, Go 19 November 20:41): How to feedback that needs Coach Milan. Only the owner's account
  // reads /api/howto; any other coach gets no answer, so the list stays empty and nothing counts
  const [howTesters, setHowTesters] = useState<{ uid: string; name: string; email: string; items: import("./howTo").HowMarks }[] | null>(null);
  const [howWaiting, setHowWaiting] = useState<import("./howTo").HowWaiting[]>([]);
  const loadHowto = async (): Promise<number> => {
    if (!coachDemoOn() && !(user && profile.role === "coach")) { setHowTesters(null); setHowWaiting([]); return 0; }
    try { const r = await fetch("/api/howto"); const d = r.ok ? await r.json() : null; const list = d ? d.testers ?? [] : null; setHowTesters(list);
      const hw = list ? (await import("./howTo")).howtoWaiting(list, seenWaiting(user?.uid ?? "local")) : []; setHowWaiting(hw); return hw.length; }
    catch { setHowTesters(null); setHowWaiting([]); return 0; }
  };
  const loadRequests = async (): Promise<number> => {
    if (!coachDemoOn() && !(user && profile.role === "coach")) { setRequests(null); return 0; }
    try { const r = await fetch("/api/access-requests"); const d = r.ok ? await r.json() : {}; const list = Array.isArray(d.requests) ? d.requests : []; setRequests(list); return openOf(list).length; }
    catch { setRequests([]); return 0; }
  };
  const recountWaiting = async () => {
    const apps = (await loadRequests()) + (await loadHowto());
    const rows = coachDemoOn() ? (await import("./coachDemo")).demoRows() : user && profile.role === "coach" ? await listClients(user.uid).catch(() => null) : null;
    if (!rows) { setWaiting([]); setNewShared(apps); return; }
    const seen = seenWaiting(user?.uid ?? "local");
    const list = waitingFor(rows.map((r) => ({ uid: r.uid, name: r.name, notes: r.notes ?? [], feedback: r.feedback ?? [], review: (r as any).review ?? null, checkinDay: r.checkinDay, activity: r.activity })), seen, todayIndex(), ymd(isoWeek(new Date()).monday));
    setWaiting(list); setNewShared(list.length + apps);
  };
  const countNewShared = async () => {
    // the count is the waiting list's (DT189). 0.3.68 (Coach Milan 3 November 10:32, Go): the second reading of every client,
    // their cards and profile, each minute, is gone; nothing used it
    void recountWaiting();
  };
  useEffect(() => { countNewShared(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [user?.uid, profile.role]);
  useEffect(() => {
    const onShow = () => { if (document.visibilityState === "visible") countNewShared(); };
    document.addEventListener("visibilitychange", onShow);
    return () => document.removeEventListener("visibilitychange", onShow);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, profile.role]);
  // when the app comes back to the front, pick up what another phone changed meanwhile (storage release 2)
  useEffect(() => {
    const onShow = () => { if (document.visibilityState === "visible" && cloudLoaded.current) { void syncPlan(true); void pullFiles(); } };
    document.addEventListener("visibilitychange", onShow); window.addEventListener("online", onShow);
    return () => { document.removeEventListener("visibilitychange", onShow); window.removeEventListener("online", onShow); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // when the app comes back to the front, pick up a goal the coach set meanwhile
  useEffect(() => {
    if (!user) return;
    const onShow = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const remote = await loadMain(user.uid); // 0.3.68: the main record is all this needs
        if (!remote) return;
        setProfile({ role: roleOf(remote.role), admin: isAdminRole(remote.role), coachId: remote.coachId, coachName: remote.coachName, coachEmail: remote.coachEmail ?? undefined, coachPhoto: remote.coachPhoto ?? undefined, joinedAt: remote.joinedAt ?? undefined, coachSetAt: remote.coachSetAt, formula: remote.formula ?? null });
        takeCoach(remote);
        if (remote.coachSetAt && remote.coachSetAt !== profile.coachSetAt && remote.goal && !remote.coachGoal) {
          try { localStorage.setItem("chefmealan-goal", JSON.stringify(remote.goal)); } catch {}
          setGoalState(getGoal());
          const g = (remote.state as any)?.goals;
          if (g) setState((s) => ({ ...s, goals: { ...s.goals, calories: g.calories ?? s.goals.calories, protein: g.protein ?? s.goals.protein } }));
          notify(w("app.coachSetGoal", { coach: remote.coachName || w("app.yourCoach") }));
        }
      } catch { /* offline, ignore */ }
    };
    document.addEventListener("visibilitychange", onShow);
    return () => document.removeEventListener("visibilitychange", onShow);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, profile.coachSetAt]);
  // every change of the daily target lands in the goal log, a moment after it settles
  useEffect(() => {
    const kcal = state.goals.calories ?? null, protein = state.goals.protein ?? null;
    if (kcal === null && protein === null) return;
    const t = setTimeout(() => {
      const log = getGoalLog();
      const last = log[log.length - 1];
      const source: GoalSource = nextSource.current ?? goal?.source ?? (goal?.setBy === "coach" ? "coach" : "exact");
      if (last && last.kcal === kcal && last.protein === protein && last.band === goal?.band && last.source === source) return;
      const entry: GoalEntry = { at: new Date().toISOString(), band: goal?.band, kcal, protein, source, method: goal?.method, weightKg: personal.weightKg };
      const next = [...log, entry];
      setGoalLog(next); setGoalLogState(next); nextSource.current = null;
    }, 1500);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.goals.calories, state.goals.protein, goal?.band, goal?.source]);
  // The coach's week (0.2.6, board CW): the day lines that go to the account with each save, five weeks back and one ahead.
  // Planned against eaten, against each day's own target. Days with nothing planned or eaten stay out.
  function daysOut(): Record<string, DayLine> {
    const out: Record<string, DayLine> = {}, today = ymd(new Date());
    for (let i = -35; i <= 7; i++) {
      const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + i);
      const key = ymd(d), held = planned[key], slots = slotsOn(lifestyleOf(personal), personal.timesOn, key);
      const logged = i > 0 ? [] : dayLog(state.feedback, d).logged;
      if (!(held && Object.keys(held).length) && !logged.length) continue;
      const t = numbersOfDate(d), pd = dayFor(personal, d)?.day;
      const training = pd && pd.kind !== "rest" ? `${planLineOf({ ...pd, when: undefined, pe: false }).toLowerCase()}${pd.minutes ? `, ${pd.minutes} min` : ""}` : null;
      out[key] = dayLineOf({ date: key, today, slots, held, logged, target: t ? { kcal: t.kcal, protein: t.protein } : null, training, out: state.feedback.filter((f) => f.outOf?.date === key) });
    }
    return out;
  }
  // From the account (0.2.6, board CW): the coach's notes and check-in day, and a goal the coach set from a later date.
  // A goal from a date waits on Goal (CW9); one from today applies now. Each is taken once.
  function takeCoach(remote: any) {
    const c: CoachLocal = { notes: notesOf(remote.coachNotes), checkinDay: checkinOf(remote.checkinDay) };
    setCoachLocal(c); setCoachThread(c);
    const cg = remote.coachGoal;
    if (!cg || typeof cg.at !== "string" || !cg.band) return;
    let seen = ""; try { seen = localStorage.getItem("chefmealan-coachgoal-at") ?? ""; } catch {}
    if (seen === cg.at) return;
    try { localStorage.setItem("chefmealan-coachgoal-at", cg.at); } catch {}
    const m = macroSplit(cg.kcal, cg.protein);
    const x = { band: cg.band, source: "coach" as const, setBy: "coach" as const, kcal: cg.kcal, protein: cg.protein, fats: m.fats, carbs: m.carbs };
    if (cg.from > ymd(new Date())) { const next: Personal = { ...getPersonal(), nextGoal: { ...x, from: cg.from, at: cg.at } }; storePersonal(next); setPersonalState(next); notify(w("app.coachSetNextGoal", { coach: remote.coachName || w("app.yourCoach"), date: dateText(new Date(`${cg.from}T12:00:00`), { weekday: "long", day: "numeric", month: "long" }, "en-GB").replace(",", "") })); }
    else { applyGoalNow(x); notify(w("app.coachSetGoal", { coach: remote.coachName || w("app.yourCoach") })); }
  }
  // Got it and Reply on the coach's note (CW5): on this phone at once, then in the account
  function saveNotes(notes: CoachNote[]) {
    const c = { ...coachThread, notes }; setCoachLocal(c); setCoachThread(c);
    if (user && cloudEnabled) void saveOwnNotes(user.uid, notes).catch(() => notify(w("app.notSavedStays")));
  }
  // the goal and profile as they are now, for numbersOfDay when it is given another goal (board FX)
  const goalNow = goal, personalNow = personal;
  // DT161 (0.3.3): how the person eats goes with every request that asks Chef Mealan for food (src/eats.ts)
  const eatsRef = useRef<Eats | null>(null);
  eatsRef.current = eatsForReq(personalNow, goalNow?.band ?? "maintain");
  useEffect(() => installEats(() => eatsRef.current), []);
  // each day keeps its own target (board FX): today's is written with the day, so a later goal never changes it
  const todayTarget = todayNumbers();
  useEffect(() => {
    if (!todayTarget) return;
    const next = withTarget(personal, ymd(new Date()), todayTarget);
    if (next !== personal) { storePersonal(next); setPersonalState(next); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [todayTarget?.kcal, todayTarget?.protein, todayTarget?.fats, todayTarget?.carbs]);
  // a goal applied from a later date starts on its day by itself (board FX, G2)
  const [dayTick, setDayTick] = useState(() => ymd(new Date()));
  useEffect(() => {
    const t = setInterval(() => setDayTick(ymd(new Date())), 60_000);
    const vis = () => { if (document.visibilityState === "visible") setDayTick(ymd(new Date())); };
    document.addEventListener("visibilitychange", vis);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", vis); };
  }, []);
  useEffect(() => {
    const ng = personal.nextGoal;
    if (ng && ng.from <= dayTick) applyGoalNow(ng);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [personal.nextGoal?.from, dayTick]);
  // The first two weeks and the measured burn (0.2.7, board FT): from the day lines and the weigh-ins, never for anyone who
  // sees no weigh-ins. What the formula says to stay the same sits next to it. The coach gets the same result with each save.
  const measured: Measured | null = useMemo(() => {
    if (!safety.consentBodyAt || weighInsOff(safety) || !canCalculate(personal)) return null;
    return measure({ days: daysFromLines(daysOut()), weighIns: personal.weighIns, today: dayTick, start: startOf(goal, goalLog) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.feedback, planned, personal, safety, goal?.setAt, goalLog, dayTick]);
  const formulaKcal = useMemo(() => {
    const { formula, measuredUse, ...rest } = personal; void measuredUse;
    const pin = profile.formula === "data" ? null : profile.formula ?? null;
    return calculate(formula === "data" ? rest : { ...rest, ...(formula ? { formula } : {}) }, "maintain", pin)?.kcal ?? null;
  }, [personal, profile.formula]);
  function measuredOut() { return measured ? { ...measured, formulaKcal } : null; }
  const [measuredSeen, setMeasuredSeen] = useState(() => { try { return localStorage.getItem("chefmealan-measured-seen") ?? ""; } catch { return ""; } });
  const [calcFormula, setCalcFormula] = useState<import("./personal").Formula | null>(null);
  useEffect(() => { if (!goalOpen) setCalcFormula(null); }, [goalOpen]);
  // the coach pinned From your data: the measured burn of that day is the one in use, until the coach picks again (FT7)
  useEffect(() => {
    if (profile.formula !== "data" || personal.measuredUse) return;
    const fx = fixedOf(measured);
    if (fx) { const next = { ...getPersonal(), measuredUse: fx }; storePersonal(next); setPersonalState(next); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.formula, measured?.ready]);
  // apply a goal now: the goal, its numbers and the formula picked in the calculator; a waiting goal that starts now goes
  function applyGoalNow(x: Omit<NextGoal, "from" | "at">) {
    nextSource.current = x.source;
    saveGoal({ band: x.band, setBy: x.setBy, setAt: new Date().toISOString(), source: x.source, method: x.method, ...(x.setBy === "coach" ? { coachName: profile.coachName } : {}) });
    setGoalState(getGoal());
    setState((s) => ({ ...s, goals: { ...s.goals, calories: x.kcal, protein: x.protein, fats: x.fats, carbs: x.carbs } }));
    const cur = getPersonal();
    const { nextGoal, formula, ...rest } = cur;
    const starts = nextGoal && nextGoal.from <= ymd(new Date());
    const next: Personal = { ...rest, ...(starts ? {} : nextGoal ? { nextGoal } : {}), ...(x.formula === undefined ? (formula ? { formula } : {}) : x.formula ? { formula: x.formula } : {}) };
    // From your data (0.2.7, board FT, FT5): the measured burn applied with the goal stays fixed until applied again
    if (x.formula === "data" && x.measured) next.measuredUse = x.measured;
    else if (x.formula !== undefined && x.formula !== "data") delete next.measuredUse;
    storePersonal(next); setPersonalState(next);
  }
  // a reload on Clients stays there; once the account is known and is not a coach's, Today instead
  useEffect(() => { if ((profileReady || (authReady && !user)) && tab === "clients" && shownProf.role !== "coach" && !(coachDemoOn() && view !== "user")) setTab("home"); }, [profileReady, authReady, user, profile.role, view, tab]);
  // DT210 (0.3.50): Clients is a tab of its own; no view to switch
  // numbers calculated from the profile follow the profile; before the first paint, so Today never shows ? and then jumps (T5)
  useLayoutEffect(() => {
    if (goal?.source !== "profile" || !goal.band) return;
    const r = calculate(personal, goal.band, profile.formula ?? null);
    if (!r || (r.kcal === state.goals.calories && r.protein === state.goals.protein)) return;
    nextSource.current = "profile";
    saveGoal({ ...goal, method: r.method, setAt: new Date().toISOString() }); setGoalState(getGoal());
    setState((s) => ({ ...s, goals: { ...s.goals, calories: r.kcal, protein: r.protein } }));
    notify(w("app.numbersChanged", { kcal: r.kcal.toLocaleString(numLocale()), protein: r.protein }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [personal, profile.formula]);
  // a goal band with missing numbers heals itself from the band, before the first paint (T5)
  useLayoutEffect(() => {
    const b = goal?.band ? bandOf(goal.band) : null;
    if (b && (state.goals.calories == null || state.goals.protein == null)) {
      const g = goalsForBand(b);
      setState((s) => ({ ...s, goals: { ...s.goals, calories: s.goals.calories ?? g.calories, protein: s.goals.protein ?? g.protein } }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goal, state.goals.calories, state.goals.protein]);
  // every change goes to the account, three seconds after it settles (0.3.67: was one; Coach Milan 3 November 07:55), and
  // straight away when the app goes to the back, so nothing waits. Only the part that changed is written (saveCloud).
  const pendingSave = useRef<(() => void) | null>(null);
  const [filesTick, setFilesTick] = useState(0);
  const [activityTick, setActivityTick] = useState(0);
  useEffect(() => {
    // DT387: planned and locked the phone at once: the plan goes on its own, not after the rest
    const flush = () => { if (document.visibilityState === "hidden") { const f = pendingSave.current; pendingSave.current = null; f?.(); if (cloudLoaded.current && planLeft()) void syncPlan(false); } };
    const onHide = () => { const f = pendingSave.current; pendingSave.current = null; f?.(); };
    document.addEventListener("visibilitychange", flush);
    window.addEventListener("pagehide", onHide);
    return () => { document.removeEventListener("visibilitychange", flush); window.removeEventListener("pagehide", onHide); };
  }, []);
  useEffect(() => {
    if (!user || !cloudLoaded.current) return;
    const run = () => {
      window.clearTimeout(t); pendingSave.current = null;
      saveCloud(user.uid, { ...blockOf(stateRef.current), goal: getGoal(), clientName, personal: getPersonal(), region: getRegion(), goalLog: getGoalLog(), safety: getSafety(), goneFoods: getGone(), days: daysOut(), measured: measuredOut(), activity: activityOut(), updatedAt: new Date().toISOString() }, { onlyChanged: true })
        .then(async () => {
          setCloudStatus({ ok: true, text: w("app.savedToYourAccount"), at: new Date().toISOString() });
          // foods, recipes and cards: only the records that changed (storage release 2)
          // DT387: then the plan, so a meal the clock counted has its record in the account before the plan says so
          void syncRecords(false).then(() => syncPlan(false));
          // photos go up as files, by the photo sync: see syncFiles
          void syncFiles();
        })
        .catch((e) => setCloudStatus({ ok: false, text: w("app.notSavedWhy", { why: explainCloudError(e) }) }));
    };
    const t = window.setTimeout(run, 3000);
    pendingSave.current = run;
    return () => { window.clearTimeout(t); if (pendingSave.current === run) pendingSave.current = null; };
  }, [state, goal, clientName, personal, goalLog, safety, user, planned, filesTick, activityTick]);
  // DT340 (0.3.182, board Stories282): the day's activity for the coach's card. Opening the app marks the day opened (once a
  // day, and again when the phone comes back to it on a new day); a meal logged, the plan changed or a weigh-in marks it active.
  // The account's copy carries it (activityOut), so the save above runs when it changes.
  useEffect(() => {
    const open = () => { if (document.visibilityState !== "hidden" && markOpened()) setActivityTick((n) => n + 1); };
    open(); document.addEventListener("visibilitychange", open);
    return () => document.removeEventListener("visibilitychange", open);
  }, []);
  // B187: what the clock counted is not me doing something
  const mineOnly = state.feedback.filter((f) => !f.asPlanned);
  const activitySig = `${mineOnly.length}|${mineOnly.map((f) => f.createdAt).join(",").length}|${JSON.stringify(planned, (k, v) => (k === "settled" ? undefined : v)).length}|${(personal.weighIns ?? []).length}`;
  const activitySeen = useRef<string | null>(null);
  useEffect(() => {
    if (activitySeen.current === null) { activitySeen.current = activitySig; return; }
    if (activitySeen.current === activitySig) return;
    activitySeen.current = activitySig;
    if (markActive()) setActivityTick((n) => n + 1);
  }, [activitySig]);
  // B187 (0.4.19, board Stories342; product model 3.9, R9): the clock decides (src/clock.ts). A meal whose slot's time has passed
  // gets its record and counts. With an account this waits until the account's records were read, so a meal another phone logged
  // in that slot is seen first.
  useEffect(() => {
    const look = () => setClockTick(minuteNow());
    const t = setInterval(look, 10_000), vis = () => { if (document.visibilityState === "visible") look(); };
    document.addEventListener("visibilitychange", vis); window.addEventListener("focus", look);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", vis); window.removeEventListener("focus", look); };
  }, []);
  const slotsFor = (date: string) => slotsOn(lifestyleOf(personal), personal.timesOn, date);
  // DT387 (AC13): and until the account's plan was read, so a meal I replaced on another phone is not counted here
  const clockReady = !cloudEnabled || (authReady && (!user || (recordsRead && planRead)));
  useEffect(() => {
    if (!clockReady) return;
    const x = byTheClock(state.feedback, planned, { from: clockFrom(undefined, !cloudEnabled || !!getPlanKnown().full), keepSettled: cloudEnabled && !recRef.current.pulled, now: new Date(), slotOf: (date, id) => slotsFor(date).find((s) => s.id === id) ?? null, dayType: dayModeOf(personal) === "each" && day.type ? day.type : undefined });
    if (!x) return;
    setState((s) => settleState(s, x));
    if (x.plan.length) putPlan((prev) => settlePlan(prev, x), "app");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clockReady, clockTick, state.feedback, planned, personal]);
  // a cook that waits for I ate it and has its meal (from before 0.4.19, from Saved for later, or given its meal in the Plan):
  // it ends by itself into that meal, as Cooked does now. Tried once per cook
  const cookClosed = useRef("");
  useEffect(() => {
    const c = state.cook;
    if (!clockReady || !c || c.inView || c.stage !== "eat" || menuTrail.length || (tab !== "home" && tab !== "plan")) return;
    const key = `${c.id}|${c.plate?.pick ?? ""}`; if (cookClosed.current === key || !slotOfCook(c, slotsFor)) return;
    cookClosed.current = key; cooking.backAfterCook(tab); screenProps.goOnCook();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clockReady, state.cook, tab, menuTrail.length]);
  // DT246 (0.3.96, board Stories182; Coach Milan 6 November 10:30 and 10:31, a): a plate already recorded follows into its
  // meal: the foods, the amounts and the name the Plate shows are what that meal shows
  const recordNow = recordOf(state.feedback, state);
  useEffect(() => {
    if (!recordNow) return;
    // B187: read against the meal as it stands at the write, so a cook that ends in the same moment keeps its photos on it
    // DT356 (0.4.38, AC3): the meal is one portion of the plate
    const n = portionsOn(state), one = forOne(state.items, n);
    if (followed(recordNow, one, state.title, n)) setState((s) => ({ ...s, feedback: s.feedback.map((f) => (f.id === recordNow.id ? followed(f, one, state.title, n) ?? f : f)) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recordNow?.id, state.items, state.title, state.plateFor, state.plateAt]);
  async function api(url: string, body?: unknown) {
    const res = await fetch(url, {
      method: body === undefined ? "GET" : "POST",
      headers: { "Content-Type": "application/json" },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      signal: AbortSignal.timeout(65000),
    });
    const data = await res
      .json()
      .catch(() => ({ error: w("app.theServerReturnedAnUnreadable") }));
    // B182 (0.4.8): the server names what went wrong (kind); the app says it in its own words
    if (!res.ok) { const e = new Error(data.error || w("app.requestFailed")) as Error & { kind?: string }; e.kind = data.kind; throw e; }
    return data;
  }
  useEffect(() => {
    api("/api/status")
      .then(setServices)
      .catch(() => {});
  }, [access]);
  // from a recipe page into the app, at a tab's address; the address bar decides what shows (canvas R2, C5)
  const goApp = (t: Tab) => { history.pushState({ tab: t }, "", pathOfTab(t)); setPagePath(location.pathname); setTab(t); };
  useEffect(() => { const f = () => setPagePath(location.pathname); window.addEventListener("popstate", f); return () => window.removeEventListener("popstate", f); }, []);
  // every tab and every Plate step opens at the top, before the first paint, as the Menu pages already do (0.2.5+r9)
  const firstScroll = useRef(true);
  useLayoutEffect(() => { if (firstScroll.current) { firstScroll.current = false; return; } try { window.scrollTo(0, 0); document.querySelector("main")?.scrollTo?.(0, 0); } catch {} }, [tab, step]);
  const notify = (s: string) => {
    setMessage(s);
    setError("");
  };
  function blank(name = "", brand = "", from = "", barcode = "") {
    setEditTitle(""); setDbPhotos([]);
    setImage("");
    setImageSet([]);
    setEditFrom(from);
    setEdit(candidateFood({ product_name: name, brand, ...(barcode ? { barcode } : {}) }, "Manual entry"));
  }
  function saveFood(f0: Food, opts?: { open?: boolean; plate?: boolean }) {
    const existed = state.foods.some((x) => x.id === f0.id);
    // an AI label read, saved: kept when the four numbers are the ones the AI read (0.2.5+r17, board M, label reads kept)
    if (edit && !existed && /photo/i.test(String(edit.source ?? ""))) {
      const same = (["calories", "protein", "fats", "carbs"] as const).every((k) => (edit as any)[k] === (f0 as any)[k]);
      log("label_read", { kept: same });
    }
    // a food new to the library says when it came, so the list can mark it New for the rest of the day (canvas C5)
    const f = existed || (f0 as any).addedAt ? f0 : ({ ...f0, addedAt: new Date().toISOString() } as Food);
    setImage(""); setImageSet([]); setDbPhotos([]);
    setState((s) => ({
      ...s,
      foods: s.foods.some((x) => x.id === f.id)
        ? s.foods.map((x) => (x.id === f.id ? f : x))
        : [f, ...s.foods],
      items: repoint(s.items, f.id, f),
    }));
    // Where does this go (0.2.5): a scan from Today asks after the save, new food or updated
    if (scanFrom === "today") { setScanFrom(null); setCamera(false); setEdit(null); setImageSet([]); setPending((p) => p.filter((x) => x.name !== f.name || x.brand !== f.brand)); setWhere(f); return; }
    // DT82 (Tester 3, 23 October 2026): Scan or Manual on the Plate puts the food on the plate and keeps it in My foods, as
    // decided in 0.2.25 (RP5); a food already on the plate is only updated there
    if (opts?.plate) { setEdit(null); setImageSet([]); setPending((p) => p.filter((x) => x.name !== f.name || x.brand !== f.brand)); if (!state.items.some((i) => libraryId(i.food.id) === f.id)) add(f); else notify(w("app.updatedFood", { name: f.name })); return; }
    if (existed && f.reviewedAt) { setEdit(null); setImageSet([]); notify(w("app.updatedFood", { name: f.name })); return; }
    setEdit(null);
    setPending((p) =>
      p.filter((x) => x.name !== f.name || x.brand !== f.brand),
    );
    // journey invariant (Milan, 7 October 2026): a new food added on Foods opens its card, so you see what was saved
    if (opts?.open) { setOpenFoodId(f.id); setTab("foods"); notify(w("app.inYourFoods", { name: f.name })); return; }
    notify(w("app.inYourFoods", { name: f.name }));
  }
  // 0.2.121 (Tester 2, Milan 28 October 15:28): a number field kept the focus, and few keyboards have an Enter key. Every field
  // shows a Done key (enterkeyhint), Enter finishes it, and a tap outside any field finishes it too; the value counts then.
  useEffect(() => {
    const onFocus = (e: FocusEvent) => { const t = e.target; if (t instanceof HTMLInputElement && !t.hasAttribute("enterkeyhint")) t.setAttribute("enterkeyhint", /search/.test(t.className) || t.type === "search" ? "search" : "done"); };
    const onKey = (e: KeyboardEvent) => { const t = e.target; if (e.key === "Enter" && t instanceof HTMLInputElement && !["button", "submit", "checkbox", "radio"].includes(t.type)) setTimeout(() => { if (document.activeElement === t) t.blur(); }, 0); };
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => { down = { x: e.clientX, y: e.clientY }; };
    const onUp = (e: PointerEvent) => {
      const a = document.activeElement, d = down; down = null;
      if (!(a instanceof HTMLInputElement || a instanceof HTMLTextAreaElement) || !d || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10) return;
      if ((e.target as Element | null)?.closest?.("input, textarea, select, label, button, a, [contenteditable], [role=option]")) return;
      a.blur();
    };
    document.addEventListener("focusin", onFocus); document.addEventListener("keydown", onKey); document.addEventListener("pointerdown", onDown, true); document.addEventListener("pointerup", onUp, true);
    return () => { document.removeEventListener("focusin", onFocus); document.removeEventListener("keydown", onKey); document.removeEventListener("pointerdown", onDown, true); document.removeEventListener("pointerup", onUp, true); };
  }, []);
  // DT137 (0.2.122): the recipe a plate came from is forgotten when the plate is emptied
  useEffect(() => { if (!state.items.length && plateRecipeId && !state.rb) setPlateRecipeId(null); }, [state.items.length, plateRecipeId, state.rb]);
  // DT274 (0.3.122, board Stories203; Coach Milan 10 November 08:52 to 10:40, Yes): one Exploring, and the pencil decides.
  // A plate with a photo set to Exploring is an Exploring plate: kept as Served, with an Exploring plate's buttons. Set to a
  // meal, it is your meal again and leaves Served. Only a choice you make does this: emptying the Plate (null) changes nothing
  // of it, and nothing here touches a day.
  // DT278 (0.3.145, board Stories218): Don't count it is Exploring with mine false: kept with its day, never in your day
  // 0.3.157: Undo for a plate logged with Ate it lasts while you are still on Today, as Today's own Undo does
  useEffect(() => { if (tab !== "home") setAteBack(null); }, [tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const setPick = (x: string | null, opt?: { mine?: boolean }) => { setPickState(x); setState((s) => {
    let n = s.pick === x ? s : { ...s, pick: x };
    const ph = n.photo;
    if (!ph || !n.items.length || !x) return n;
    if (x === "exploring" && ph.who !== "idea") {
      const { keep: _k, ...rest } = ph;
      n = { ...n, photo: { ...rest, who: "idea", served: ph.served ? { ...ph.served, ...(opt?.mine !== undefined ? { mine: opt.mine } : {}) } : { id: uid(), mine: opt?.mine ?? true, visit: visitFor(n.served ?? [], ph.at) ?? uid(), dish: "main", byHand: true } } };
    } else if (x === "exploring" && ph.who === "idea" && ph.served && opt?.mine !== undefined && ph.served.mine !== opt.mine) {
      n = { ...n, photo: { ...ph, served: { ...ph.served, mine: opt.mine } }, served: (n.served ?? []).map((y) => (y.id === ph.served!.id ? { ...y, mine: opt.mine! } : y)) };
    } else if (x !== "exploring" && ph.who === "idea") {
      const { served, keep: _k, who: _w, ...rest } = ph;
      n = { ...n, photo: rest, ...(served ? { served: (n.served ?? []).filter((y) => y.id !== served.id) } : {}) };
    }
    return n;
  }); };
  // DT136 (0.2.120, board Stories93): foods by place. today's places that are on; a food shows when sold everywhere or there
  const todayKeyP = ymd(new Date());
  // DT176 (0.3.19, board Stories124): Travel mode on: the place you are in is where the app serves you, until you switch it off
  const travelNow: Travel | null = personal.travel ?? null;
  const placesActive = (() => { const s = activePlaces(region, placesOn, trip, todayKeyP); if (travelNow) s.add(travelNow.place); return s; })();
  const herePlace: string | null = travelNow ? travelNow.place : tripOn(trip, todayKeyP) ? trip!.place : region;
  const shopRegion: RegionId | null = travelNow ? travelNow.place : region;
  function addStarterFor(place: string) {
    setState((s) => {
      const have = new Set(s.foods.map((f) => (f.name + "|" + f.brand).toLowerCase()));
      const tags = new Set(REGIONS.find((r) => r.id === place)?.tags ?? ["*"]);
      const now = new Date().toISOString();
      const add = STARTER_FOODS
        .filter((f) => (STARTER_REGION[f.id] ?? ["*"]).some((t) => tags.has(t)))
        .filter((f) => !have.has((f.name + "|" + f.brand).toLowerCase())).map((f) => ({ ...f, id: uid(), reviewedAt: now, places: STARTER_REGION[f.id] ? [place] : [] }));
      const named = new Set(s.foods.flatMap((f) => [f.name, ...(f.aliases ?? [])]).map((n) => n.toLowerCase()));
      const local = marketFoods(tags).filter((r) => ![r.en, r.de, r.sr, r.cyr, r.el ?? ""].some((n) => n && named.has(n.toLowerCase()))).map((r) => ({ ...referenceFood(r, place, uid), places: [place] }));
      notify(add.length + local.length ? (local.length ? w("app.starterAddedLocal", { n: add.length + local.length, local: local.length }) : w("app.starterAdded", { n: add.length + local.length })) : w("app.starterFoodsAreAlreadyIn"));
      return { ...s, foods: [...s.foods, ...add, ...local] };
    });
    const st = getStarted(); if (!st.includes(place)) setStarted([...st, place]);
  }
  // every food gets its places once: a food from before by its name, a new food by where you are; a basic food takes the
  // name of where you are now
  useEffect(() => {
    const first = (() => { try { return !localStorage.getItem(MIGRATED); } catch { return false; } })();
    // DT204 (0.3.47): the foods on the plate and in your recipes take the same name as in your foods
    const renamed = (its: Ingredient[]) => its.map((i) => { const f = renameForPlace(i.food, region); return f === i.food ? i : { ...i, food: f }; });
    const itemsDue = (its: Ingredient[] | undefined) => (its ?? []).some((i) => renameForPlace(i.food, region) !== i.food);
    if (!state.foods.some((f) => f.places === undefined) && !state.foods.some((f) => renameForPlace(f, region) !== f) && !itemsDue(state.items) && !state.meals.some((m) => itemsDue(m.items))) { if (first) { try { localStorage.setItem(MIGRATED, "1"); } catch {} } return; }
    // the place is read from the name the food came with, before it takes the name of where you are
    setState((s) => ({ ...s, foods: s.foods.map((f) => { const placed = f.places === undefined ? { ...f, places: first ? inferPlaces(f) : placesOfNew(f, herePlace) } : f; return renameForPlace(placed, region); }),
      items: itemsDue(s.items) ? renamed(s.items) : s.items, meals: s.meals.some((m) => itemsDue(m.items)) ? s.meals.map((m) => (itemsDue(m.items) ? { ...m, items: renamed(m.items) } : m)) : s.meals }));
    if (first) { try { localStorage.setItem(MIGRATED, "1"); } catch {} }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.foods, region]);
  // DT214 v2 (0.3.53): leaving the Plate tab in the middle of a cook takes the cook's plate with it; the Plate is free again
  useEffect(() => {
    if (tab !== "journey" && state.cook?.inView) { setState((s) => cooking.swapOut(s)); setStep("in"); setPlateKey((k) => k + 1); }
    // DT379 (0.4.14): a recipe opened to prepare that never began: my plate, set aside for it, is back
    else if (tab !== "journey" && state.aside) { setPickState(state.aside.plate.pick ?? null); setPlateRecipeId(state.aside.recipeId ?? null); setState(bringBack); setCookNow(false); setStep("in"); setPlateKey((k) => k + 1); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);
  // DT385 (0.4.20, board Stories340): Recipe builder is open while its screen is in view. Another tab, Chef Mealan or the menu
  // over it: the recipe is saved and my plate is back, in one write; what it held waits in rbBack and opens again when its screen
  // is in view once more (an overlay closed, a reload). Its screen with nothing to open leads to Recipes.
  useEffect(() => {
    const over = talkOpen || !!menuSection, now = () => new Date().toISOString();
    if (state.rb && (tab !== "builder" || over)) { askMeals(saveRb(state, now(), uid)); setState((s) => closeRb(s, now(), uid)); }
    else if (!state.rb && tab === "builder" && !over) { if (state.rbBack) { setState((s) => reopenRb(s, { now: now(), newId: uid })); setRbKey((k) => k + 1); } else setTab("recipes"); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, talkOpen, menuSection, !!state.rb]);
  // DT385, data first: a plate stored by 0.4.19 with steps, or as Recipe builder, from this phone, the account or a backup. One in
  // a meal stays my plate and its steps go to its recipe; one in no meal opens in Recipe builder as it was (src/recipeBuilder.ts)
  useEffect(() => {
    if (state.rb || state.cook?.inView) return;
    const r = plateOffSteps(state, new Date().toISOString(), uid);
    if (r.state === state) return;
    setState((s) => plateOffSteps(s, new Date().toISOString(), uid).state);
    if (r.open) { setRbKey((k) => k + 1); setTab("builder"); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.builder, state.steps, state.makes, state.draftId, !!state.rb, state.cook?.inView]);
  // DT379 (0.4.14): when a cook goes out of view my own plate is on the Plate again, with its own meal and its own recipe: the
  // meal and the recipe of the cook never stay on it
  const cookFree = useRef<{ recipe: string | null } | null>(null);
  useEffect(() => {
    if (state.cook?.inView) { cookFree.current = { recipe: state.cook.freeRecipe ?? null }; return; }
    if (!cookFree.current) return;
    const f = cookFree.current; cookFree.current = null;
    setPickState(state.pick ?? null); setPlateRecipeId(f.recipe);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.cook]);
  // saved plates and cooks go after 7 days; a cook eaten on an earlier day closes, its card keeps everything
  useEffect(() => { setState((s) => cooking.tidyCooks(s)); }, [todayKeyP]); // eslint-disable-line react-hooks/exhaustive-deps
  // DT401 (0.4.28, AC10, AC11), data first: plates kept in Saved for later by 0.4.27, on this phone, in the account or in a backup, are
  // meals in Recipes, each with all it had. It waits until the account's records have arrived, so nothing is made twice
  useEffect(() => { if (clockReady) setState((s) => bringMealsHome(s)); }, [clockReady, state.later, state.meals.length]); // eslint-disable-line react-hooks/exhaustive-deps
  // a meal I ate, opened from Recipes to look at it, leaves the Plate with me: it stands in its day, and the next food I add belongs
  // to a meal of today
  useEffect(() => { if (tab !== "journey") setState((s) => (s.ofMeal?.eaten && !s.rb && !s.cook?.inView && !s.aside ? { ...cooking.withSnap(s, cooking.EMPTY_PLATE), oldPlate: undefined } : s)); }, [tab, !!state.rb]); // eslint-disable-line react-hooks/exhaustive-deps
  // DT206: the plate's start, kept with it; a plate from before 0.3.48 takes its photo's time, else now
  useEffect(() => {
    if (state.items.length && !state.plateAt) setState((s) => ({ ...s, plateAt: s.photo?.at ?? new Date().toISOString() }));
    else if (!state.items.length && state.plateAt) setState((s) => ({ ...s, plateAt: undefined, plateFor: undefined }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.items.length]);
  // a trip is over the day after its last day: its place goes off, its foods wait with it
  useEffect(() => { if (tripOver(trip, todayKeyP)) { setTrip(null); setTripState(null); notify(w("app.backFromTrip", { place: REGIONS.find((r) => r.id === trip!.place)?.name ?? w("app.yourTrip") })); } }, [trip, todayKeyP]);
  // DT135 (0.2.116): set by the Plate from the open meal; Add puts a food on at that meal's normal portion
  const mealScaleRef = useRef(1);
  // DT379 (0.4.14, AC16): a food always joins the plate that is there, of now or from earlier; nothing is asked
  // DT385 (0.4.20): a food or a photo's foods added in Recipe builder go into the recipe there; Recipe builder stays
  const plateTab = (t: Tab): Tab => (t === "builder" ? "builder" : "journey");
  function add(food0: Food, asked = false, notForCook = false) {
    // DT214 v2 (0.3.53, board Stories162): while a cook runs, the Plate is free; a food that would go on it asks first: use it in
    // the dish you are cooking, or keep it in your foods
    if (!asked && !notForCook && !state.rb && state.cook?.stage === "make" && !state.cook.inView) {
      setPendingFood(food0); setStep("in"); setMenuSection(null); setTalkOpen(false); setTab(plateTab);
      return;
    }
    // DT82 (Milan 20:51): a can whose values are per 100 g drained goes on as the drained food, under the can's name; My
    // foods keeps the label as printed
    const food1 = drainedOf(food0) ?? food0;
    // DT136: a food from another place, put on a plate at home, is sold at home too
    const food = food1.places?.length && herePlace && !food1.places.includes(herePlace) && !tripOn(trip, todayKeyP) ? { ...food1, places: [...food1.places, herePlace] } : food1;
    if (food !== food1) setState((s) => ({ ...s, foods: s.foods.map((f) => (f.id === food.id ? { ...f, places: food.places } : f)) }));
    log("food_in", { way: food.barcode ? "barcode" : food.source === "label" ? "label" : food.source === "manual" ? "manual" : "saved", source: food.source });
    setState((s) => ({
      ...s,
      items: [
        ...s.items,
        // R22 (0.2.50): with Both picked, a food goes into the main or the sweet finish
        // DT82 (Tester 3's tuna, 0.9 cans): a food the pack sells as one piece goes on as one, 1 can, 1 bar, 1 pot
        // DT96 (0.2.89): at its normal portion: 1 bar, 1 can, 1 egg, else the middle of its range (yeast 7 g, peanut butter 25 g, chicken 190 g)
        { id: uid(), food: { ...food }, grams: startGrams(food, mealScaleRef.current), locked: false, ...(plateTaste === "both" ? { part: bothPartOf(food.name) } : {}) },
      ],
      portion: null,
    }));
    setStep("in");
    setTab(plateTab);
    notify(food.serving ? w("app.addedServing", { name: food.serving.name, g: fmt(food.serving.grams, 0) }) : w("app.addedSetTheAmountYou"));
  }
  // the photo that shows the front goes first: it becomes the main photo and the card's picture
  const frontFirst = (images: string[], front: number) => { const i = Number(front) - 1; return i > 0 && i < images.length ? [images[i], ...images.filter((_, j) => j !== i)] : images; };
  async function scan(raw: string | string[], group = false, barcode?: string) {
    const run = ++runRef.current;
    setDbPhotos([]);
    setBusy(group ? w("app.identifyingProducts") : w("app.readingLabel"));
    setError("");
    setCamera(false);
    try {
      const images = await Promise.all(
        (Array.isArray(raw) ? raw : [raw])
          .slice(0, 6)
          .map((x) => resizeImageBase64(x, 1800, 1800)),
      );
      const data = await api("/api/scan", {
        images,
        mode: group ? "group" : "label",
        ...(barcode ? { barcode } : {}),
      });
      if (run !== runRef.current) return;
      if (group) {
        const entities = Array.isArray(data?.entities) ? data.entities : [];
        log("food_in", { way: "group", products: entities.length });
        const read = (x: any) => x && x.calories !== null && x.protein !== null;
        if (entities.length === 1 && read(entities[0])) {
          // one product from several sides: read it again as a label, which transcribes every printed line; the group read keeps name, brand and the front
          let one = entities[0];
          try {
            const lab = await api("/api/scan", { images, mode: "label" });
            if (run !== runRef.current) return;
            if (lab?.success && (lab.table?.length ?? 0) > (one.table?.length ?? 0)) one = { ...one, table: lab.table, calories: one.calories ?? lab.calories, protein: one.protein ?? lab.protein, fats: one.fats ?? lab.fats, carbs: one.carbs ?? lab.carbs, fiber: one.fiber ?? lab.fiber, front_image: one.front_image || lab.front_image };
          } catch { /* the group read stands */ }
          const ordered = frontFirst(images, one.front_image);
          setImage(ordered[0]);
          setImageSet(ordered);
          setEdit(candidateFood(one, "Photos · review required"));
        } else {
          setPending(entities.map((x: any) => ({ name: x.product_name || w("app.unknownItem"), brand: x.brand || "", values: read(x) ? x : undefined })));
          setTab("foods");
          notify(entities.some(read) ? w("app.productsFoundReviewTheOnes") : w("app.productsFoundEnterEachLabel"));
        }
      } else {
        if (!data.success)
          throw new Error(
            data.error_reason ||
              w("app.labelUnreadable"),
          );
        const ordered = frontFirst(images, data.front_image);
        setImage(ordered[0]);
        setImageSet(ordered);
        setEdit(candidateFood(barcode ? { ...data, barcode } : data, barcode ? "Barcode and photos · review required" : "Label photo · review required"));
      }
    } catch (e: any) {
      if (run === runRef.current)
        setError(
          e.message || w("app.scanFailedYourSavedFoods"),
        );
    } finally {
      if (run === runRef.current) setBusy("");
    }
  }
  // Canvas board C8 (8 October 2026): after a barcode, the database's photos of the pack (front, nutrition table) come
  // through our server; the nutrition photo is read to add the lines the database lacks, never to change its own values.
  async function dbPhotosOf(d: any): Promise<{ front?: string; nutrition?: string }> {
    const out: { front?: string; nutrition?: string } = {};
    await Promise.all((Array.isArray(d?.photos) ? d.photos : []).slice(0, 2).map(async (x: any) => {
      try { const r = await api(`/api/offphoto?u=${encodeURIComponent(x.url)}`); if (r?.data && (x.kind === "front" || x.kind === "nutrition")) out[x.kind as "front" | "nutrition"] = r.data; } catch { /* no photo: fine */ }
    }));
    return out;
  }
  async function withPhotoLines(d: any, nutrition: string | undefined, code: string) {
    if (!nutrition) return d;
    try {
      const img = await resizeImageBase64(nutrition, 1800, 1800);
      const r = await api("/api/scan", { images: [img], mode: "label", barcode: code });
      if (r?.success && Array.isArray(r.table) && r.table.length) return { ...d, table: withPackLines(rowsFromRaw(d.table ?? [], "database"), rowsFromRaw(r.table, "photo")) };
    } catch { /* the database's lines stand */ }
    return d;
  }
  async function lookup(code = barcode) {
    if (!/^\d{8,14}$/.test(code.trim())) {
      setError(w("app.barcodeNumeric"));
      return;
    }
    const run = ++runRef.current;
    setBusy(w("app.lookingUp"));
    setCamera(false);
    setError("");
    setImage("");
    setImageSet([]);
    setDbPhotos([]);
    try {
      const local = state.foods.find((f) => f.barcode === code.trim());
      // DT82: a code scanned on the Plate for a food you have puts it on the plate (decided in 0.2.25, RP5)
      if (local && (tab === "journey" || tab === "builder")) { setCamera(false); add(local); }
      else if (local) {
        setOpenFoodId(local.id);
        setTab("foods");
        notify(w("app.alreadyInFoods"));
      } else {
        const d0 = await api(`/api/product/${code.trim()}`);
        if (run !== runRef.current) return;
        const ph = await dbPhotosOf(d0);
        if (run !== runRef.current) return;
        if (ph.nutrition) setBusy(w("app.readingNutrition"));
        const d = await withPhotoLines(d0, ph.nutrition, code.trim());
        if (run !== runRef.current) return;
        setDbPhotos([ph.front, ph.nutrition].filter(Boolean) as string[]);
        setEdit(
          candidateFood(d, d.source || "Product database · review required"),
        );
      }
    } catch (e: any) {
      if (run === runRef.current) {
        // B182 (0.4.8, board Stories326): Open Food Facts' answer in our words; missing and busy offer Photograph the label
        const k = e?.kind as string | undefined, said = k === "missing" ? w("barcode.notInDatabase") : k === "busy" ? w("barcode.databaseBusy") : k === "down" ? w("barcode.databaseDown") : e.message;
        setError(said); setEditTitle("");
        setLabelAsk(k === "missing" || k === "busy" ? { said, code: code.trim() } : null);
      }
    } finally {
      if (run === runRef.current) setBusy("");
    }
  }
  // A barcode plus the pack's photos: the database answers by code, the photos fill what it lacks (name, front, table lines).
  // No database row: the photos are read as a label scan and the code travels with the food.
  async function lookupWithPhotos(code: string, images: string[]) {
    const c = code.trim();
    const local = state.foods.find((f) => f.barcode === c);
    if (local && (tab === "journey" || tab === "builder")) { setCamera(false); add(local); return; }
    if (local) { setCamera(false); setOpenFoodId(local.id); setTab("foods"); notify(w("app.alreadyInFoods")); return; }
    const run = ++runRef.current;
    setBusy(w("app.lookingUp")); setError(""); setCamera(false);
    let db: any = null;
    try { db = await api(`/api/product/${c}`); } catch { db = null; }
    if (run !== runRef.current) return;
    if (!db) { setBusy(""); await scan(images, false, c); return; }
    const ph = await dbPhotosOf(db);
    if (run !== runRef.current) return;
    let read: any = null, resized: string[] = [];
    try { resized = await Promise.all(images.slice(0, 6).map((x) => resizeImageBase64(x, 1800, 1800))); } catch { resized = []; }
    if (resized.length) {
      try { const d = await api("/api/scan", { images: resized, mode: "label", barcode: c }); if (d?.success) read = d; } catch { read = null; }
      if (run !== runRef.current) return;
    }
    const merged = { ...db };
    if (read) {
      for (const k of ["product_name", "brand", "calories", "protein", "fats", "carbs", "fiber", "notes"]) if (merged[k] === null || merged[k] === undefined || merged[k] === "") merged[k] = read[k];
      // the pack's printed lines win over the database's where the database has fewer
      if ((read.table?.length ?? 0) > (merged.table?.length ?? 0)) merged.table = read.table;
      // the pack's lines the database lacks (sugar alcohols, often) are added to the database's (Milan, 8 October 2026)
      else if (read.table?.length) merged.table = withPackLines(rowsFromRaw(merged.table ?? [], "database"), rowsFromRaw(read.table, "label"));
    }
    const withLines = read ? merged : await withPhotoLines(merged, ph.nutrition, c);
    if (run !== runRef.current) return;
    const ordered = frontFirst(resized, read?.front_image ?? 0);
    setImage(ordered[0] ?? ""); setImageSet(ordered);
    setDbPhotos([ph.front, ph.nutrition].filter(Boolean) as string[]);
    setEdit(candidateFood({ ...withLines, barcode: c }, db.source || "Product database and photos · review required"));
    setBusy("");
  }
  function updateItem(id: string, patch: Partial<Ingredient>) {
    setState((s) => ({
      ...s,
      items: s.items.map((x) => (x.id === id ? { ...x, ...patch } : x)),
      portion: null,
    }));
  }
  function saveMeal() {
    log("meal_saved", { items: state.items.length });
    const t = aggregate(state.items),
      p = state.portion ?? t.weight;
    if (!p || p > t.weight) {
      setError(w("app.validPortion"));
      return;
    }
    const meal: Meal = {
      id: uid(),
      title: state.title || w("app.myMeal"),
      items: structuredClone(state.items),
      portion: p,
      savedAt: new Date().toISOString(),
    };
    setState((s) => ({ ...s, meals: [meal, ...s.meals] }));
    notify(w("app.recipeSavedNotEaten"));
  }
  // Today's four numbers: the week's average, unless each day has its own and today's day is picked; then that day's row,
  // calculated from the profile, or the coach's or the person's own numbers for that day.
  // The same for any day (0.2.1): Plan shows the numbers of the day it looks at.
  function todayNumbers(): { kcal: number; protein: number; fats: number; carbs: number } | null { return numbersOfDay(day); }
  // any date (board FX): a day gone by keeps its own target; a date from a waiting goal's start uses that goal
  function numbersOfDate(date: Date): { kcal: number; protein: number; fats: number; carbs: number } | null {
    const k = ymd(date), today = ymd(new Date());
    const kept = personal.targets?.[k];
    if (k < today && kept) return kept;
    const ng = personal.nextGoal;
    if (ng && k >= ng.from) {
      const per: Personal = ng.formula === undefined ? personal : (() => { const { formula, ...r } = personal; void formula; return ng.formula ? { ...r, formula: ng.formula, ...(ng.formula === "data" && ng.measured ? { measuredUse: ng.measured } : {}) } : r; })();
      return numbersOfDay(getDay(per, date), { calories: ng.kcal, protein: ng.protein, fats: ng.fats, carbs: ng.carbs }, { band: ng.band, source: ng.source, setBy: ng.setBy, setAt: ng.at }, per);
    }
    return numbersOfDay(getDay(personal, date));
  }
  function numbersOfDay(day: Day, gIn?: { calories: number | null; protein: number | null; fats?: number | null; carbs?: number | null }, goalIn?: typeof goal, personalIn?: Personal): { kcal: number; protein: number; fats: number; carbs: number } | null {
    const g = gIn ?? state.goals, goal = goalIn ?? goalNow, personal = personalIn ?? personalNow;
    if (g.calories == null || g.protein == null) return null;
    const fats = g.fats ?? macroSplit(g.calories, g.protein).fats;
    const avg = { kcal: g.calories, protein: g.protein, fats, carbs: g.carbs ?? macroSplit(g.calories, g.protein, fats).carbs };
    if (dayModeOf(personal) !== "each" || !day.type) return avg;
    const bandId = goal?.band ?? "maintain";
    // own numbers: the row of today's load; calculated: today's planned day itself, its activity, intensity and minutes
    if (goal?.source === "exact" || goal?.source === "coach") {
      const o = ownDayNumbers(personal, bandId, profile.formula ?? null);
      if (!o) return avg;
      const d = o.days[day.type]; return { kcal: d.kcal, protein: d.protein, fats: d.fats, carbs: d.carbs };
    }
    const c = calculate(personal, bandId, profile.formula ?? null);
    if (!c) return avg;
    const d = day.plan ? c.numbersOf(day.plan) : c.days[day.type];
    // a goal not calculated from the profile (a quick goal) keeps its own numbers: protein and fat as set, the day's energy
    // moves with the training as the profile says, the carbs take the difference (0.2.5+r18: Today said 180 g protein, Me 105 g)
    if (goal?.source !== "profile") {
      const kcal = Math.round((avg.kcal * d.kcal) / (c.kcal || d.kcal));
      return { kcal, protein: avg.protein, fats: avg.fats, carbs: macroSplit(kcal, avg.protein, avg.fats).carbs };
    }
    return { kcal: d.kcal, protein: d.protein, fats: d.fats, carbs: d.carbs };
  }
  function todayKcalOf(): number | null { return todayNumbers()?.kcal ?? state.goals.calories ?? null; }
  function mix(id: string = adjustId): boolean { return mixWith(state.items, id); }
  // the dessert's share of the day: a tenth of today's energy, no more than what is left, never under 100 kcal
  function dessertKcal(): number {
    const day = todayKcalOf(); if (!day) return 300;
    const todayStr = new Date().toDateString();
    const eaten = state.feedback.filter((f) => f.status !== "not-used" && !f.waits && new Date(f.createdAt).toDateString() === todayStr)
      .reduce((a, f) => a + f.meal.items.reduce((t, i) => t + ((i.food.calories ?? 0) * i.grams) / 100, 0), 0);
    return Math.max(100, Math.min(Math.round(day * 0.1), Math.max(100, day - eaten)));
  }
  function mixWith(itemsIn: Ingredient[], id: string): boolean {
    setError("");
    // the target the Plate shows (pdRef): a slot's day when filling one, else the moment's (12 October 2026: Fit aimed at
    // its own number, the time of day and the average protein, so a slot's plate fell short of the slot's target)
    const target = pdRef;
    if (target === null || target <= 0) {
      setError(w("app.setTargetsFirst"));
      return false;
    }
    const selected = itemsIn.find((x) => x.id === id);
    if (!selected || selected.locked) {
      setError(w("app.moveOneProduct"));
      return false;
    }
    if (
      !selected.food.readyToEat ||
      itemsIn.some((x) => !x.food.readyToEat)
    ) {
      setError(w("app.mixesReadyFoods"));
      return false;
    }
    if (
      Object.values(limits).some(
        (x) => x.trim() !== "" && numberInput(x) === null,
      )
    ) {
      setError(w("app.mealLimits"));
      return false;
    }
    const max = numberInput(limits.maxWeight),
      minP = numberInput(limits.minProtein),
      maxE = numberInput(limits.maxKcal);
    // a dessert (Y1, 10 October 2026) takes about a tenth of the day, from what is left of it; never under 100 kcal so a real portion fits
    const dessertCap = kind === "dessert" ? dessertKcal() : null;
    let reason = w("app.noCandidate");
    // the person's food first and always; a swap is only offered when it goes with the rest of the plate, and a drink never is
    const others = itemsIn.filter((x) => x.id !== id).map((x) => x.food);
    const foods = [
      selected.food,
      ...state.foods.filter((f) => f.id !== selected.food.id && f.readyToEat && catOf(f) !== "drink" && !isIngredient(f) && plateOk([...others, f])),
    ];
    const results = [];
    for (const food of foods) {
      const candidate = itemsIn.map((x) =>
          x.id === id ? { ...x, food } : x,
        ),
        s = solveIngredient(candidate, id, target, max);
      if (s.ok === false) {
        if (food.id === selected.food.id) {
          // already on plan: the plate as it stands is on or above the target, so nothing moves and nothing is swapped
          const as = aggregate(itemsIn), pdNow = density(as.protein, as.calories);
          if (pdNow !== null && pdNow >= target) { results.push({ food, items: itemsIn, grams: selected.grams }); continue; }
          reason = s.reason;
        }
        continue;
      }
      // a real portion: if the target is met with less than the food's minimum portion, the minimum stands and the plate lands above the target
      const floor = minPortionOf(food);
      let grams = Math.max(s.grams, floor);
      let solved = grams === s.grams ? s.items : s.items.map((x) => (x.id === id ? { ...x, grams } : x));
      if (dessertCap !== null) {
        // over the dessert's share: the mover comes down to the cap, the dessert lands under the protein target and says so
        const over = (aggregate(solved).calories ?? 0) - dessertCap, perG = (food.calories ?? 0) / 100;
        if (over > 0 && perG > 0) { grams = Math.max(floor, Math.round(grams - over / perG)); solved = solved.map((x) => (x.id === id ? { ...x, grams } : x)); }
      }
      if (max !== null && solved.reduce((a, x) => a + x.grams, 0) > max) continue;
      const t = aggregate(solved);
      if (
        (minP !== null && (t.protein === null || t.protein < minP)) ||
        (maxE !== null && (t.calories === null || t.calories > maxE))
      )
        continue;
      results.push({ food, items: solved, grams });
    }
    setOptions(results.slice(0, 8));
    if (!results.length)
      setError(`${reason} ${w("app.changeALimit")}`);
    return results.length > 0;
  }
  async function personalize() {
    setBusy(w("app.consideringTaste"));
    try {
      const data = await api("/api/chef", {
        preferences: state.preferences,
        feedback: state.feedback
          .slice(0, 5)
          .map((f) => ({ meal: f.meal.title, taste: f.taste, notes: f.notes })),
        candidates: options.map((o) => ({
          id: o.food.id,
          name: o.food.name,
          brand: o.food.brand,
          grams: o.grams,
          ingredients: o.items.map((i) => ({
            name: i.food.name,
            grams: i.grams,
          })),
        })),
      });
      const suggestions = Array.isArray(data?.suggestions) ? data.suggestions : [];
      setOptions((current) =>
        suggestions
          .map((r: any) => {
            const o = current.find((c) => c.food.id === r.id);
            return o ? { ...o, explanation: r.reason } : null;
          })
          .filter(Boolean),
      );
      notify(
        w("app.suggestionsRanked"),
      );
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  }
  // DT358 (board DT358.2a): what was set aside, as one file; OK marks it seen, so the card does not come again for it
  const setAside = (l: AsideEntry[]) => { saveAside(l); setAsideState(l); };
  function exportAside() {
    const url = URL.createObjectURL(new Blob([JSON.stringify({ app: "chefmealan", kind: "set-aside", version: String(import.meta.env.VITE_VERSION ?? ""), at: new Date().toISOString(), parts: currentAside() }, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = `chefmealan-set-aside-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url);
  }
  const okAside = () => setAside(currentAside().map((e) => ({ ...e, seen: true })));
  // DT359 (0.3.205, board DT359): the bin. A recipe, a food or a meal deleted with its button goes in before it leaves the
  // copy; Restore puts it back; Delete for good, Empty the bin and the 30 days remove it, here and in the account.
  const setBin = (l: BinEntry[]) => { saveBin(l); setBinState(l); };
  const binIt = (kind: "foods" | "recipes" | "cards", x: unknown) => {
    const ph = photoRef.current, at = new Date().toISOString();
    // with no photo store on this phone the photos stay inside the entry; if that does not fit, the entry goes in without them
    if (!saveBin(addBin(currentBin(), kind, x, at, !(ph.ok && ph.ready)))) saveBin(addBin(currentBin(), kind, x, at));
    setBinState(currentBin());
  };
  const binGone = (ks: string[]) => {
    const gone = new Set(ks);
    setBin(currentBin().filter((e) => !gone.has(e.k)));
    if (cloudEnabled && user) { setPurge([...getPurge(), ...ks]); void syncRecords(false); }
    syncPhotoStore();
  };
  // out of the bin, because the record is alive again; says whether it was there
  const outOfBin = (k: string): boolean => {
    if (!currentBin().some((x) => x.k === k)) return false;
    setPurge(getPurge().filter((x) => x !== k));
    setBin(currentBin().filter((x) => x.k !== k));
    return true;
  };
  // its photos: from the photo store, and from the account's files
  const photosBack = () => {
    void photoRef.current.busy.then(() => storeAll()).then((m) => mergePhotos(m)).catch(() => {});
    void pullFiles();
  };
  const binRestore = (k: string) => {
    const e = currentBin().find((x) => x.k === k); if (!e) return;
    outOfBin(k);
    setState((s) => restoreIn(s, e));
    photosBack();
    const d = e.data ?? {}, shots = Array.isArray(d.shots) ? d.shots.length : d.source?.shotSigs?.length ?? 0, photos = Array.isArray(d.photoSigs) ? d.photoSigs.filter(Boolean).length : 0;
    if (binKind(k) === "recipes") { setBinBack({ title: String(d.title ?? ""), shots, photos }); setMenuSection(null); setTab("recipes"); }
  };
  // what is past its 30 days leaves when the app opens
  useEffect(() => { const p = pruneBin(currentBin(), new Date().toISOString()); if (p.expired.length) binGone(p.expired); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [user?.uid]);
  function exportData() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(state, null, 2)], {
        type: "application/json",
      }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = `chefmealan-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  setPdUnit(personal.pdUnit);
  setUnits(personal.units);
  const ai = aiState(safety, personal.birthYear, Boolean(profile.coachId) || profile.role === "coach");
  // DT250 (0.3.99, board Stories185; Coach Milan 7 November, Go 08:05): Chef Mealan translates a recipe into the app's language,
  // once; the translation is kept with it. A step's food tokens and every number must come back as they were.
  const translateRecipe = async (id: string, auto = false): Promise<boolean> => {
    const m = state.meals.find((x) => x.id === id); const lang = getLang();
    if (!m || !m.steps?.length) return false;
    try {
      const d = await api("/api/recipe/translate", { to: lang, title: m.title, steps: m.steps, foods: m.items.filter((i) => !i.food.refId).map((i) => ({ id: i.id, name: i.food.name })) });
      const steps: string[] = Array.isArray(d?.steps) ? d.steps : [];
      if (trProblems(m.steps, steps).length) throw new Error("check");
      const tr = { lang, from: recipeLangOf(m), title: String(d.title || m.title), steps, foods: Object.fromEntries((d.foods ?? []).map((f: { id: string; name: string }) => [f.id, f.name])), at: new Date().toISOString(), v: TR_V, ...(auto ? { auto: true } : {}) };
      setState((s) => ({ ...s, meals: s.meals.map((x) => (x.id === id ? { ...x, tr, trShow: "tr" as const } : x)) }));
      log("recipe_translate", { auto, from: tr.from, to: lang });
      return true;
    } catch { if (!auto) setError(w("recipe.trFailed")); log("recipe_translate", { auto, failed: true }); return false; }
  };
  // c): a recipe that just came in from a link or a screenshot, in another language, is read into yours; the original is kept
  const trTried = useRef(new Set<string>());
  useEffect(() => {
    if (!ai.on) return;
    const lang = getLang(), now = Date.now();
    for (const m of state.meals) {
      if (!m.source || trTried.current.has(m.id) || now - new Date(m.source.at).getTime() > 10 * 60000 || !offerFrom(m, lang)) continue;
      trTried.current.add(m.id); void translateRecipe(m.id, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.meals, ai.on]);
  const updateSafety = (fn: (s: Safety) => Safety) => { const next = fn(getSafety()); storeSafety(next); setSafetyState(next); };
  // A cover drawn by Chef Mealan (0.2.11, board CO, CO1; 0.2.18, board IM, IM11): a recipe kept without a photo gets one
  // try, right away, one recipe at a time. A try that doesn't draw waits for Draw a picture on the recipe page, with the
  // day's count in sight: nothing runs later on its own. The server keeps the counts: one per recipe, ten a day per member.
  const coverBusy = useRef(false);
  const [coverDrawing, setCoverDrawing] = useState<string | null>(null);
  const [coverCount, setCoverCount] = useState<{ used: number; limit: number } | null>(null);
  const refreshCoverCount = () => { if (!ai.on || (cloudEnabled && !user)) return; void fetch("/api/cover/today").then((r) => (r.ok ? r.json() : null)).then((d) => { if (d && typeof d.used === "number") setCoverCount({ used: d.used, limit: d.limit }); }).catch(() => { /* the count shows when it comes */ }); };
  const drawCover = async (m: Meal) => {
    if (coverBusy.current) return;
    coverBusy.current = true; setCoverDrawing(m.id);
    const today = ymd(new Date());
    let cover: NonNullable<Meal["cover"]> = { state: "failed", day: today }, photo: string | undefined;
    try {
      const r = await fetch("/api/cover", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ recipeId: m.id, title: m.title, items: m.items.filter((i) => i.grams > 0).map((i) => ({ name: i.food.name, grams: i.grams })) }), signal: AbortSignal.timeout(90000) });
      const d = await r.json().catch(() => ({}));
      if (r.ok && typeof d.used === "number") setCoverCount({ used: d.used, limit: d.limit });
      if (r.ok && typeof d.image === "string") { photo = await resizeImageBase64(d.image, 960, 720).catch(() => d.image); cover = { state: "drawn", day: today }; }
      else if (r.ok && d.tomorrow) cover = { state: "tomorrow", day: today };
      else if (r.ok && d.already) cover = { state: "drawn", day: today };
    } catch { /* not drawn; Draw a picture tries again */ }
    setState((s) => ({ ...s, meals: s.meals.map((x) => (x.id !== m.id ? x : recipeHasPhotos(x) || !photo ? { ...x, cover } : { ...x, cover, photo, photos: [], coverSig: sig(photo) })) }));
    if (photo) log("cover", { how: "drawn" });
    coverBusy.current = false; setCoverDrawing(null);
  };
  useEffect(() => {
    if (!ai.on || coverBusy.current || (cloudEnabled && !user)) return;
    // a recipe whose cards already hold a real plate photo shows that photo, so it never gets a drawing
    // DT385 (0.4.20): nothing is drawn by itself while the recipe is open in Recipe builder; Draw one there draws it
    const m = state.meals.find((x) => needsCover(x) && !cardHasPhoto(x, state.feedback) && !(state.rb && state.builder?.recipeId === x.id));
    if (m) void drawCover(m);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.meals, ai.on, user]);
  // code signal: a custom goal under the body's resting burn, or a loss faster than 1 percent a week, raises a flag
  useEffect(() => {
    if (!goal || goal.source !== "exact" || state.goals.calories === null || !canCalculate(personal)) return;
    const c = calculate(personal, goal.band ?? "recomp", profile.formula ?? null);
    if (!c) return;
    const sig = goalSignals(true, state.goals.calories, c.bmr, c.tdee, personal.weightKg ?? null);
    if (sig.flag) { updateSafety((x) => addFlag(x, "eating", "code")); log("safety_flag", { situation: "eating", source: "code", reasons: sig.reasons }); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [goal?.setAt, state.goals.calories]);
  const totals = aggregate(state.items),
    todayKcal = todayKcalOf(),
    dayPd = density(todayNumbers()?.protein ?? state.goals.protein, todayKcal),
    // a plate for a slot aims at that slot's day, the target Plan judges it by; otherwise the moment's (12 October 2026:
    // filling breakfast after midnight fitted to the late-night target, and Plan then showed the meal under)
    slotDay = filling ? (() => { const [y, m, d] = filling.date.split("-").map(Number); return numbersOfDay(getDay(personal, new Date(y, m - 1, d, 12))); })() : null,
    pdRef = filling ? (slotDay ? density(slotDay.protein, slotDay.kcal) : dayPd) : momentTarget(moment, dayPd);
  // DT108 (0.2.92): the day's rates for the four letters, from the plan; protein from the PD target
  const rates = ratesOf(slotDay ?? todayNumbers(), pdRef);
  const selected = portionTotals(state.items, state.portion);
  const matched =
    selected.calories !== null &&
    selected.protein !== null &&
    pdRef !== null &&
    Math.abs(density(selected.protein, selected.calories)! - pdRef) <= 0.05;
  // a recipe onto the Plate as it always opened; DT131 asks before this when the plate has foods
  const openOnPlateNow = (meal: Meal, cook = false) => {
    setFilling(null); setPlateRecipeId(meal.id); setCookNow(cook);
      // R22 fix (0.2.51): a recipe presets What is it? from its foods, a one-portion recipe too (the quark pudding: a DaaM)
    setPlateTaste(presetOf(dishTaste(meal.items.map((i) => i.food.name))));
    // a recipe that came in from a screenshot or a link opens as it did the first time (0.2.19, IM13): the Plate does it
    // DT385: Chef Mealan's count of one says the recipe is one plate: it opens as it did with no count, with Fit to my target
    if (meal.makes && !(meal.makes.by === "chef" && meal.makes.n < 2)) setState((s) => ({ ...s, title: meal.title, items: [], portion: null, photo: undefined, optional: undefined, leftOut: undefined, emptyParts: undefined, openRecipe: meal.id }));
    // 0.3.126 (blind run 10 November, finding 1): a new plate lets go of the Served plate it was exploring. Its photo stayed,
    // so the Served plate kept saving and took the recipe's foods under a friend's cake.
    else setState((s) => ({ ...s, title: meal.title, items: asDish(meal), portion: null, fromRecipe: undefined, leftOut: undefined, emptyParts: undefined, optional: optAt(meal.optional, 1 / portionsIn(meal), uid), ...(s.photo?.served ? { photo: undefined } : {}) }));
    setKind(meal.kind ?? "meal"); setStep("in"); setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab("journey");
  };
  // a slot's meal onto the Plate as it always opened
  // DT313 AC3 (0.3.159): Add to my plate puts a recipe or a planned meal next to my foods as one dish, a portion of it,
  const fillOnPlateNow = (f: Filling, meal?: Meal | null, title?: string) => {
    setFilling(f);
    setPlateRecipeId(meal?.id || f.mealId || null);
    setState((s) => ({ ...s, title: meal?.title ?? title ?? "", items: meal ? asDish(meal) : [], portion: null, fromRecipe: undefined, leftOut: undefined, emptyParts: undefined, optional: meal ? optAt(meal.optional, 1 / portionsIn(meal), uid) : undefined, ...(s.photo?.served ? { photo: undefined } : {}) }));
    setKind("meal"); setStep("in"); setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab("journey");
  };
  // DT379 (0.4.14, board Stories332; product model 3.4, R11): what comes from elsewhere starts a plate of its own at once. The
  // plate that was there is kept in My recipes as a Draft, in the same write that starts the new one, and Chef Mealan's message
  // on the new plate says so (src/onePlate.ts). With nothing on the Plate nothing is said
  const inMealNow = (s: PilotState): InMeal | null => {
    const at = s.plannedAt;
    if (at) { const sl = slotsOn(lifestyleOf(personal), personal.timesOn, at.date).find((x) => x.id === at.slotId); if (sl && planned[at.date]?.[at.slotId]) return { name: sl.name, date: at.date, how: "planned" }; }
    const c = recordOf(s.feedback, s);
    return c ? { name: c.slot?.name ?? "Snack", date: c.slot?.date ?? ymd(new Date(c.createdAt)), how: "eaten" } : null;
  };
  const startNewPlate = (x: { did: Did; dish?: string; join?: Ingredient[]; kind?: KeptPlate["kind"]; quiet?: boolean }) => {
    const now = new Date().toISOString(), id = uid(), had = state.cook?.inView ? (state.cook.free?.items?.length ?? 0) > 0 : state.items.length > 0;
    setState((s0) => { const s = s0.cook?.inView ? cooking.swapOut(s0) : s0; return startNew(s, { ...x, meal: s.items.length ? inMealNow(s) : null, recipeId: plateRecipeId, now, newId: () => id }); });
    setPlateAsk(null);
    // the new plate starts with no meal set; on an empty Plate the meal I chose first stays for what comes
    if (had || state.cook?.inView) { setPickState(null); setFilling(null); setPlateRecipeId(null); setMomentState("regular"); }
    // the Plate in view draws itself new: nothing of the plate before stays on the screen
    if (tab === "journey" && (state.items.length || state.cook?.inView)) { setStep("in"); setPlateKey((k) => k + 1); }
  };
  // DT401 (0.4.28, board Stories351): + New in the top bar and New plate under a long press on Plate; its Undo
  const newPlate = () => { setCookNow(false); startNewPlate({ did: "new" }); setKind("meal"); setStep("in"); setPlateKey((k) => k + 1); setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab("journey"); };
  const undoNewPlate = () => { const back = state.oldPlate?.back; setState(undoNew); setPickState(back?.pick ?? null); setPlateRecipeId(back?.recipeId ?? null); setFilling(null); setPlateKey((k) => k + 1); setStep("in"); };
  // a tap on a meal in Recipes opens it on the Plate (AC6): one with a slot still to come in its slot; my own as I left it; one I ate
  // with its foods, in no slot. The meal that was on the Plate stays in Recipes, and the line says so
  const toPlate = (recipe: string | null = null) => { setFilling(null); setPickState(null); setPlateRecipeId(recipe); setMomentState("regular"); setPlateKey((k) => k + 1); setKind("meal"); setStep("in"); setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab("journey"); };
  const openMine = (x: { meal: Meal } | { dish: MineMeal }) => {
    const s = stateRef.current, today = ymd(new Date());
    if ("meal" in x) {
      const m = x.meal, at = slotAhead(m, planned, today);
      if (at && screenProps.openInSlot(at.date, at.slotId)) return;
      if (s.ofMeal?.id === m.id && s.items.length && !s.rb && !s.cook?.inView) { toPlate(); return; }
      startNewPlate({ did: "dish", dish: m.title, join: m.items.map((i) => ({ ...structuredClone(i), id: uid() })) }); setState((n) => placeOwn(n, n.meals.find((y) => y.id === m.id) ?? m)); toPlate(); return;
    }
    const d = x.dish, f = d.from;
    if (f.is === "plate") { if (state.cook?.inView) setState((n) => cooking.swapOut(n)); setStep("in"); setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab("journey"); return; }
    if (f.is === "slot" && screenProps.openInSlot(f.date, f.slotId)) return;
    if (f.is === "later") { startNewPlate({ did: "dish", dish: d.title }); setState((n) => cooking.continueLater(n, f.id)); toPlate(); return; }
    startNewPlate({ did: "dish", dish: d.title, join: d.items.map((i) => ({ ...structuredClone(i), id: uid() })) }); setState((n) => placeDish(n, d, uid)); toPlate();
  };
  // a day under Every time you ate it: that meal, on the Plate, in its slot (AC8)
  const openEaten = (cardId: string) => { startNewPlate({ did: "dish" }); setState((n) => placeEaten(n, cardId, (iso) => ymd(new Date(iso)))); toPlate(); };
  // Empty plate, or the last food taken out: a meal with no date goes from Recipes too, into the bin (AC12)
  const mealEmptied = () => {
    const s = stateRef.current, r = emptiedAway(s, s.ofMeal, planned, ymd(new Date()));
    if (r.meal) binIt("recipes", r.meal); for (const c of r.cards) binIt("cards", c);
    const gone = new Set(r.cards.map((c) => c.id));
    if (s.ofMeal) setState((n) => ({ ...n, ofMeal: undefined, meals: r.meal ? n.meals.filter((m) => m.id !== r.meal!.id) : n.meals, feedback: gone.size ? n.feedback.filter((f) => !gone.has(f.id)) : n.feedback }));
  };
  // the same dish onto the plate that already is it, as it stands: nothing new starts
  const isItNow = (meal: Meal) => (state.fromRecipe === meal.id || plateRecipeId === meal.id) && !!meal.id && isDishAsIs(state.items, meal.items);
  // DT131 (0.2.113): foods about to land on a plate that has foods wait for one answer; on an empty plate they land at once.
  // Since DT379 only a photo whose foods are on the plate already asks (B152)
  const askPlate = (x: import("./screens/api").PlateAsk) => { if (!state.items.length) { x.apply("new"); return; } setPlateAsk(x); };
  // DT364 B (0.3.219, board Stories320): a new plate lets go of the recipe's parts of the plate (steps, Makes, its photo, the
  // door); a plate with steps keeps its draft in My recipes, made and followed here (src/plateRecipe.ts)
  const prevPlate = useRef(state), lastFoodOut = useRef(false); // B191: I took out the last food myself, so my photo stays
  useEffect(() => {
    const prev = prevPlate.current; prevPlate.current = state;
    // DT385 (0.4.20, model 3.10): the Plate has no steps; Recipe builder saves its recipe by itself. A swap between the two (Recipe
    // builder opened or left) is no change of mine: nothing ends and nothing is cleared
    const byHand = lastFoodOut.current; lastFoodOut.current = false;
    setState((s) => (!!prev.rb !== !!s.rb ? s : s.rb ? saveRb(partsFollow(prev, s), new Date().toISOString(), uid) : endNotes(prev, newPlateParts(prev, s, byHand))));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.items, state.title, state.steps, state.makes, state.platePhoto, state.builder, state.photo, state.pick, state.recorded, state.plannedAt, state.stepPics, state.home, state.stepParts]);
  // DT364 B: a door opens the Plate as Recipe builder, with the Steps card open. DT379 (0.4.14, AC7): at once, with no
  // question; the plate before is kept in My recipes as a Draft and the message says so
  // DT385 (0.4.20, board Stories340; model 3.10): every door opens Recipe builder, a screen of its own in Recipes; my plate waits
  // in its own place and does not move, so nothing is asked and nothing is said
  const openBuilderNow = (m: Meal, b: Builder) => {
    setCookNow(false);
    setState((s) => openRb(s, m, b, { now: new Date().toISOString(), newId: uid }));
    setRbKey((k) => k + 1); setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab("builder");
  };
  // Make a recipe ›, the Recipe row at the end of the Plate: a copy of my plate in Recipe builder; the plate stays
  const makeRecipe = (name: string, chef?: Pick<Meal, "kitchen" | "byChef">, home?: { ate: boolean }) => {
    if (home) askTap.mine = true;
    setCookNow(false);
    setState((s) => openRbFromPlate(s, { now: new Date().toISOString(), newId: uid, name, chef, home }));
    setRbKey((k) => k + 1); setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab("builder");
  };
  // DT363 (0.4.0): a start from Add a recipe. New recipe opens the empty Recipe builder on the Plate; Screenshot and Link go to
  // Recipes, which reads them as before
  const startRecipe = (st: RecipeStart) => {
    // DT385: a new recipe that has no food yet opens again as it was left, so nothing typed is lost
    if (st.kind === "new") { if (leftNew(stateRef.current)) { setState((s) => reopenRb(s, { now: new Date().toISOString(), newId: uid })); setRbKey((k) => k + 1); setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab("builder"); return; }
      openBuilder({ id: "", title: "", items: [], portion: 0, savedAt: "", steps: [] } as Meal, { door: "new" }); return; }
    setTalkOpen(false); setMenuSection(null); setMenuFrom(null); setFilling(null); setTab("recipes"); setRecipeStart({ ...st, n: Date.now() });
  };
  const openBuilder = (m: Meal, b: Builder) => {
    // the recipe open in Recipe builder already: it stays as it is, with what was typed
    const here = !!state.rb && !!m.id && state.builder?.recipeId === m.id;
    if (here) { setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab("builder"); return; }
    openBuilderNow(m, b);
  };
  // Prepare it in Recipe builder: the recipe is saved, Recipe builder is left and the cook opens on the recipe, as from its page
  const prepareFromRb = () => {
    const s = saveRb(stateRef.current, new Date().toISOString(), uid), id = s.builder?.recipeId, m = id ? s.meals.find((x) => x.id === id) : undefined;
    askMeals(s); setState((x) => closeRb(x, new Date().toISOString(), uid));
    if (m) screenProps.openOnPlate(m, { cook: true });
  };
  // Delete it in Recipe builder: Recipe builder is left and Recipes deletes the recipe the way its page does (to the bin)
  const [rbDelete, setRbDelete] = useState<string | null>(null);
  const deleteFromRb = () => {
    const id = stateRef.current.builder?.recipeId; if (!id) return;
    setState((x) => ({ ...closeRb(x, new Date().toISOString(), uid), rbBack: undefined }));
    setRbDelete(id); setMenuSection(null); setTalkOpen(false); setTab("recipes");
  };
  // Done: Recipe builder only leaves, to the recipe's page; with no food yet, to Recipes
  const doneRb = () => {
    const s = stateRef.current, id = s.builder?.recipeId, now = saveRb(s, new Date().toISOString(), uid);
    askMeals(now); setState((x) => doneRbState(x, new Date().toISOString(), uid));
    const kept = id ? now.meals.some((m) => m.id === id) : false;
    if (kept && id) { setLanding({ id, line: "", quiet: true }); setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab("recipes"); }
    else { setTab("recipes"); setRecipesHome((k) => k + 1); }
  };
  // DT196 (0.3.37): a phone that has not opened the app for 30 days signs out, the usual way (saves first, clears the phone);
  // when the save cannot finish (offline) it stays signed in and tries at the next start. Every start marks the day.
  const idleRef2 = useRef(false);
  useEffect(() => {
    if (!cloudEnabled || !user || !profileReady || !cloudLoaded.current || localMode.current || idleRef2.current) return;
    idleRef2.current = true;
    if (idleOut(lastOpen(), new Date())) { idleRef.current = true; void screenProps.signOut().then((out) => { if (!out) idleRef.current = false; }); }
    else markOpen();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, profileReady]);
  const backToPage = useRef<{ section: MenuSection; from: MenuSection | null; tab: Tab } | null>(null);
  // a tab tapped in the bar, or any other move, forgets the page to come back to
  useEffect(() => { if (backToPage.current && tab !== backToPage.current.tab) backToPage.current = null; }, [tab]);
  const screenProps: AppApi = {
    state, setState, setCamera, setMode, blank, add, updateItem,
    saveMeal, mix, personalize, lookup, exportData, notify, setError, setBusy,
    aside: unseenAside(asideList).length ? { ...asideCount(asideList), account: Boolean(user) } : null, exportAside, okAside,
    // DT359: the bin
    bin: binList, binIt, binRestore, binPurge: (k: string) => { binGone([k]); }, binEmpty: () => { binGone(currentBin().map((e) => e.k)); },
    binBack, clearBinBack: () => setBinBack(null),
    api, setImage, setEdit, setGoalsOpen, setAccessOpen, setReviewMeal,
    setFeedback, setAdjustId, adjustId, limits, setLimits, options, pending,
    setPending, barcode, setBarcode, query, setQuery, busy, services, totals,
    pdRef, rates, dayPd, kind, setKind, plateTaste, setPlateTaste, moment, setMoment: (m: MomentId) => setMomentState(m), pick, setPick, plateRecipeId, setPlateRecipeId, usual, setUsual: (ids: RhythmId[]) => { setUsual(ids); setUsualState(ids); },
    region, setRegion: (r: RegionId) => { setRegion(r); setRegionState(r); },
    travelTo, setTravelTo: (r: RegionId | null) => { setTravelTo(r); setTravelToState(r); },
    personal, setPersonal: (x: Personal) => { storePersonal(x); setPersonalState(x); },
    // DT176 (0.3.19): Travel mode on, or off: off keeps the trip and says welcome back once, on Me
    travel: travelNow,
    setTravel: (t: Travel | null) => { const cur = getPersonal(); const next: Personal = t ? { ...cur, travel: t, travelBack: null } : cur.travel ? { ...cur, travel: null, trips: endTravel(cur.travel, cur.trips), travelBack: { place: cur.travel.place, days: daysAway(cur.travel.since) } } : cur; storePersonal(next); setPersonalState(next); log(t ? "travel_on" : "travel_off", t ? { place: t.place, kitchen: t.kitchen } : {}); },
    addFoodPhoto: async (foodId: string, dataUrl: string) => {
      // photos taken on another phone that haven't arrived yet: adding now would take the place of one of them
      const f0 = stateRef.current.foods.find((f) => f.id === foodId) as any;
      if (f0 && !f0.photos?.length && !f0.photo && ((f0.photoSigs ?? []).some(Boolean) || (f0.photoCount ?? 0) > 0)) {
        void pullFiles(); setError(w("app.photosStillComing")); return;
      }
      const [thumb, big] = await Promise.all([thumbnailBase64(dataUrl).catch(() => ""), resizeImageBase64(dataUrl, 900, 900).catch(() => "")]);
      if (!big) { setError(w("app.photoUnreadable")); return; }
      // a food's picture stays its first photo (journey invariant, 5 October 2026: the picture plus the added photos); a
      // drawn picture is not a photo, so the first real photo added becomes the main one and the picture (board C9)
      setState((s) => ({ ...s, foods: s.foods.map((f) => {
        if (f.id !== foodId) return f;
        const had = realPhotosOf(f);
        return { ...f, photo: (had.length && f.photo && !isDrawn(f.photo) ? f.photo : thumb) || undefined, photos: [...had, big].slice(0, 6) };
      }) }));
      notify(w("app.photoAdded"));
    },
    openFoodId, clearOpenFood: () => setOpenFoodId(null),
    // 0.2.56 (board DS4, F): open one food in Foods, from the note under Today's numbers
    openFood: (id: string) => { setMenuSection(null); setOpenFoodId(id); setTab("foods"); },
    setFoodJob: (foodId: string, job: string | null) => {
      setState((s) => ({ ...s, foods: s.foods.map((x) => (x.id === foodId ? { ...x, job: job || undefined } : x)) }));
      notify(job ? w("app.labelled", { job: job.toLowerCase() }) : w("app.backToChefMealanS"));
    },
    eatenTodayKcal: (() => {
      const today = new Date().toDateString();
      return state.feedback.filter((f) => f.status !== "not-used" && !f.waits && new Date(f.createdAt).toDateString() === today)
        .reduce((s, f) => s + f.meal.items.reduce((t, i) => t + ((i.food.calories ?? 0) * i.grams) / 100, 0), 0);
    })(),
    dayName: dayModeOf(personal) === "each" && day.type ? dayNameOf(day.type) : w("tab.today"),
    tipGoalKey: `${goal?.band ?? "none"}|${pdRef ?? "none"}|pb1`,
    requestTip: async (foodId: string) => {
      if (!ai.on) { notify(ai.why || FIXED.off); return; }
      const f = state.foods.find((x) => x.id === foodId); if (!f) return;
      const key = `${goal?.band ?? "none"}|${pdRef ?? "none"}|pb1`;
      const { jobOf } = await import("./foodjob");
      const band = bandOf(goal?.band);
      const res = await api("/api/tip", {
        food: f, job: jobOf(f).job,
        goal: { name: band?.name ?? "no goal set", pdTarget: pdRef, kcalToday: todayKcalOf(), dayType: dayModeOf(personal) === "each" ? (day.type ?? "average") : "same every day" },
        moments: getUsual(), region,
        library: state.foods.filter((x) => x.id !== f.id).map((x) => ({ name: x.name, job: jobOf(x).job, pd: density(x.protein, x.calories) })),
      });
      setState((s) => ({ ...s, foods: s.foods.map((x) => (x.id === foodId ? { ...x, tip: { text: res.tip, pairs: res.pairs ?? [], goalKey: key, at: new Date().toISOString() } } : x)) }));
    },
    keepForLater: (meal: Meal, extra?: { photos?: string[]; prep?: Feedback["prep"]; status?: "prepared" | "not-used"; left?: number; leftOf?: string; recipeId?: string }) => {
      // a prepared card: it shows on Today until it's eaten or dropped; not eaten after all is a note, not counted
      const status = extra?.status ?? "prepared";
      setState((s) => ({ ...s, feedback: [{ id: uid(), meal, status, ...(extra?.left ? { left: extra.left } : {}), ...(extra?.recipeId ? { recipeId: extra.recipeId } : {}), ...(extra?.leftOf ? { leftOf: extra.leftOf } : {}), taste: "", notes: "", photos: extra?.photos?.length ? extra.photos : undefined, photo: extra?.photos?.length ? extra.photos[extra.photos.length - 1] : undefined, prep: extra?.prep, createdAt: new Date().toISOString(), dayType: dayModeOf(personal) === "each" && day.type ? day.type : undefined } as any, ...s.feedback] }));
      notify(status === "prepared" ? w("app.keptForLaterItS") : w("app.notedNotCounted"));
    },
    // DT149 (0.2.130): at, a meal of a day gone by, counted at its time
    // B139 (0.3.141): returns the new meal's id, so Today can offer Undo on it
    logPlanned: (m: PlannedMeal, slot: NonNullable<Feedback["slot"]>, at?: string) => {
      const now = at ?? new Date().toISOString(), meal = plannedPortion(m, m.mealId ?? uid(), now);
      if (!meal) return null;
      const id = uid();
      setState((s) => ({ ...s, feedback: [{ id, meal, status: "eaten", slot, ...(m.mealId ? { recipeId: m.mealId } : {}), taste: "", notes: "", createdAt: now, dayType: !at && dayModeOf(personal) === "each" && day.type ? day.type : undefined } as Feedback, ...s.feedback] }));
      notify(w("app.loggedAsPlanned"));
      return id;
    },
    // DT149 (0.2.130): what you ate at a meal of a day gone by, from the Plate: counted at that meal's time, nothing to rate
    logEaten: (items: Ingredient[], title: string, slot: NonNullable<Feedback["slot"]>, at: string, recipeId?: string) => {
      const meal: Meal = { id: uid(), title: title || "Meal", items: structuredClone(items), portion: items.reduce((n, i) => n + i.grams, 0), savedAt: at };
      setState((s) => ({ ...s, feedback: [{ id: uid(), meal, status: "eaten", slot, ...(recipeId ? { recipeId } : {}), taste: "", notes: "", createdAt: at } as Feedback, ...s.feedback] }));
    },
    settleCard: (id: string, how: "eaten" | "not-used", as?: { slot?: Feedback["slot"]; which?: string }) => {
      // R5 (0.2.42): I ate one says which meal it was: a meal of the day keeps its slot, a snack says so
      const asMeal = how === "eaten" && as ? { ...(as.slot ? { slot: as.slot } : {}), ...(as.which ? { which: as.which } : {}) } : {};
      // portions left (0.2.20, IM19): eating one logs one and keeps the rest; Remove drops them all
      const card = state.feedback.find((f) => f.id === id);
      if (card && how === "eaten" && (card.left ?? 0) > 1) {
        const now = new Date().toISOString();
        setState((s) => ({ ...s, feedback: [{ ...structuredClone(card), id: uid(), status: "eaten", left: undefined, createdAt: now, taste: card.taste || "Good", ...asMeal }, ...s.feedback.map((f) => (f.id === id ? { ...f, left: (f.left ?? 1) - 1 } : f))] }));
        notify(w("app.loggedLeft", { n: (card.left ?? 1) - 1 })); return;
      }
      setState((s) => ({ ...s, feedback: s.feedback.map((f) => (f.id === id ? { ...f, status: how, left: undefined, createdAt: how === "eaten" ? new Date().toISOString() : f.createdAt, taste: how === "eaten" ? f.taste || "Good" : f.taste, ...asMeal } : f)) }));
      notify(how === "eaten" ? w("app.logged") : w("app.droppedForToday"));
    },
    toggleFavorite: (foodId: string) => {
      const f = state.foods.find((x) => x.id === foodId);
      setState((s) => ({ ...s, foods: s.foods.map((x) => (x.id === foodId ? { ...x, favorite: !x.favorite } : x)) }));
      notify(f?.favorite ? w("app.removedFromFavourites") : w("app.addedToFavouritesItShows"));
    },
    removeFoodPhoto: (foodId: string, index: number) => {
      const f0 = state.foods.find((f) => f.id === foodId);
      const gallery = realPhotosOf(f0);
      const rest = gallery.filter((_, i) => i !== index);
      // the preview follows the first remaining photo (made small again), or goes back to the icon; an empty list stays
      // empty on purpose ([]), so its old photos leave the phone and the account too
      setState((s) => ({ ...s, foods: s.foods.map((f) => (f.id !== foodId ? f : { ...f, photos: rest, photo: index === 0 || !rest.length ? (rest[0] || undefined) : f.photo })) }));
      if (index === 0 && rest[0]) {
        const first = rest[0];
        thumbnailBase64(first).then((t) => { if (t) setState((s) => ({ ...s, foods: s.foods.map((f) => (f.id === foodId && f.photos?.[0] === first ? { ...f, photo: t } : f)) })); }).catch(() => {});
      }
      notify(w("app.photoRemoved"));
    },
    // Make it the main photo (board C9): it moves to the front, and becomes the food's picture everywhere
    setMainPhoto: (foodId: string, index: number) => {
      const f0 = stateRef.current.foods.find((f) => f.id === foodId);
      const list = realPhotosOf(f0), chosen = list[index];
      if (!chosen || index === 0) return;
      setState((s) => ({ ...s, foods: s.foods.map((f) => (f.id !== foodId ? f : { ...f, photos: [chosen, ...list.filter((_, i) => i !== index)] })) }));
      thumbnailBase64(chosen).then((t) => { if (t) setState((s) => ({ ...s, foods: s.foods.map((f) => (f.id === foodId && f.photos?.[0] === chosen ? { ...f, photo: t } : f)) })); }).catch(() => {});
      notify(w("app.mainPhotoNow"));
    },
    mergeInLibrary: (keepId: string, otherId: string, name: string) => {
      setState((s) => {
        const keep = s.foods.find((x) => x.id === keepId), other = s.foods.find((x) => x.id === otherId);
        if (!keep || !other) return s;
        const merged = mergeFoods(keep, other, name);
        return { ...s, foods: s.foods.filter((x) => x.id !== otherId).map((x) => (x.id === keepId ? merged : x)), items: repoint(repoint(s.items, otherId, merged), keepId, merged) };
      });
      notify(w("app.mergedOne"));
    },
    goalLog, formula: profile.formula ?? null, todayKcal, dayType: day.type, day, setDayType: (d: DayType | null) => { const next = withDated(personal, new Date(), d ? dayOfLoad(d) : null); storePersonal(next); setPersonalState(next); setDayState(getDay(next)); },
    // today's plan, for this date only; the Training week stays
    setTodayPlan: (d: PlanDay | null) => { setTodayChange(null); const next = withDated(personal, new Date(), d); storePersonal(next); setPersonalState(next); setDayState(getDay(next)); },
    // a change for any date, from the Training week's dated weeks; null puts the date back on the usual week
    setDated: (date: Date, d: PlanDay | null) => { const next = withDated(personal, date, d); storePersonal(next); setPersonalState(next); setDayState(getDay(next)); },
    applyNumbers: (bandId: string, kcal: number, protein: number, method?: string, fatsIn?: number, carbsIn?: number) => {
      nextSource.current = "profile";
      saveGoal({ band: bandId, setBy: "you", setAt: new Date().toISOString(), source: "profile", method });
      setGoalState(getGoal());
      setState((s) => ({ ...s, goals: { ...s.goals, calories: kcal, protein, ...(fatsIn != null && carbsIn != null ? { fats: fatsIn, carbs: carbsIn } : macroSplit(kcal, protein)) } }));
    },
    // today's four: protein and fat stay, the carbs take the day's difference
    todayMacros: todayNumbers(),
    setMealScale: (x: number) => { mealScaleRef.current = x; },
    // DT136: foods by place
    placesActive, inPlace: (f: Food) => inPlace(f, placesActive), placesOn, trip, herePlace,
    setPlaceOn: (place: string, on: boolean, starter = true) => {
      const next = on ? [...new Set([...placesOn, place])] : placesOn.filter((x) => x !== place);
      setPlacesOn(next); setPlacesOnState(next);
      if (on && starter && !getStarted().includes(place)) addStarterFor(place);
    },
    makeHome: (place: string) => {
      const next = placesOn.filter((x) => x !== place); setPlacesOn(next); setPlacesOnState(next);
      setRegion(place as RegionId); setRegionState(place as RegionId);
      if (!getStarted().includes(place)) addStarterFor(place);
    },
    unusedOf: (place: string) => { const used = usedIds(state, getPlanned()); return state.foods.filter((f) => (f.places ?? []).includes(place) && !used.has(f.id)); },
    deleteUnused: (place: string) => { const used = usedIds(state, getPlanned()); let n = 0; setState((s) => ({ ...s, foods: s.foods.filter((f) => { const out = (f.places ?? []).includes(place) && (f.places ?? []).length === 1 && !used.has(f.id); if (out) n++; return !out; }) })); notify(wn("app.unusedDeleted", n)); },
    setTrip: (t: Trip | null) => { setTrip(t); setTripState(t); },
    setFoodPlaces: (id: string, places: string[]) => setState((s) => ({ ...s, foods: s.foods.map((f) => (f.id === id ? { ...f, places } : f)) })),
    numbersFor: (date: Date) => numbersOfDate(date),
    goalMealKcal: fullMealKcal(slotsOn(lifestyleOf(personal), personal.timesOn, ymd(new Date())), numbersOfDate(new Date())),
    // DT75: the person's protein range, g per kg times weight, the same every day; null without a profile to calculate it
    proteinRange: (() => { const c = calculate(personalNow, goalNow?.band ?? "maintain", profile.formula ?? null); return c ? { min: c.proteinMin, max: c.proteinMax } : null; })(),
    coachNotes: coachThread.notes, checkinDay: coachThread.checkinDay,
    gotNote: (at: string) => saveNotes(coachThread.notes.map((n) => (n.at === at ? { ...n, readAt: new Date().toISOString() } : n))),
    answerSuggest: (at, choice, reason) => saveNotes(coachThread.notes.map((n) => (n.at === at ? { ...n, readAt: new Date().toISOString(), answer: { at: new Date().toISOString(), choice, ...(reason ? { reason } : {}) } } : n))),
    coachView, setCoachView: (v) => { setCoachViewState(v); try { localStorage.setItem("chefmealan-coach-view", v); } catch {} if (v === "day" && tab === "clients") setTab("home"); },
    coachClient, setCoachClient,
    isCoach: shownProf.role === "coach" || (coachDemoOn() && view !== "user"),
    goExplorer: (t) => { setExplorerTarget(t); setMenuSection(null); setTalkOpen(false); setTab("explorer"); },
    replyToCoach: (text: string, read?: string) => { if (markActive()) setActivityTick((n) => n + 1); return saveNotes([...coachThread.notes.map((n) => (n.at === read ? { ...n, readAt: new Date().toISOString() } : n)), { at: new Date().toISOString(), by: "client", text }]); },
    measured, formulaKcal, calcFormula,
    measuredSeen: !!measured?.start && measuredSeen === measured.start,
    seeMeasured: () => { const k = measured?.start ?? ""; try { localStorage.setItem("chefmealan-measured-seen", k); } catch {} setMeasuredSeen(k); },
    useMyData: () => { setCalcFormula("data"); setGoalOpen(true); },
    applyGoal: (x: Omit<NextGoal, "from" | "at">, from: string) => {
      if (from <= ymd(new Date())) { applyGoalNow(x); return; }
      const next: Personal = { ...getPersonal(), nextGoal: { ...x, from, at: new Date().toISOString() } };
      storePersonal(next); setPersonalState(next);
    },
    cancelNextGoal: () => { const { nextGoal, ...rest } = getPersonal(); void nextGoal; storePersonal(rest); setPersonalState(rest); },
    openCamMenu: () => setCamMenu(true),
    openMenu: (s?: MenuSection, from?: MenuSection) => { if (s === "explorer") { setMenuSection(null); setTalkOpen(false); setTab("explorer"); return; } setMenuFrom(from ?? null); setMenuSection(s ?? "list"); },
    foodsView, setFoodsView, saveFood, setEditFrom,
    // a product picked from the search opens the sheet titled by the button that picked it
    addFromDatabase: (code: string) => { setEditTitle(w("app.addToMyFoods")); lookup(code); },
    searchDatabase: async (q: string) => { try { const tags = REGIONS.find((r) => r.id === (shopRegion ?? ""))?.tags ?? []; const cc = ["rs", "de", "at", "ch", "hr", "ba", "si", "hu", "it", "fr", "es", "cy", "gb", "us"].find((c) => tags.includes(c)) ?? ""; const d = await api(`/api/search?q=${encodeURIComponent(q)}&cc=${cc}`); return Array.isArray(d?.products) ? d.products : []; } catch { return []; } },
    // DT127 (0.2.108, board Stories75): a photo of the meal in front of you, read onto the Plate as estimates
    // B144 (0.3.150, board Stories225): a first look at a photo, for the form: what the food is in, which dish it looks like
    lookAtPhoto: async (image: string) => {
      try { const d: any = await api("/api/plate-look", { image: await resizeImageBase64(image, 640, 640) }); return d && typeof d.vessel === "string" ? { vessel: d.vessel as Vessel, course: dishOf(d.course) } : null; } catch { return null; }
    },
    // DT307.1 (0.3.163, board DT307; Coach Milan 16 November, Go 18 November 19:13): a way back from the photo screen and the read
    backToCamera: () => { setPhotoAsk(null); setPhotoCheck(null); setTalkOpen(false); setMode("meal"); setCamera(true); },
    backToPhoto: () => {
      const ph = state.photo; if (!ph) return;
      const from = readFrom.current && readFrom.current.at === ph.at ? readFrom.current : { image: ph.image, at: ph.at, ...(ph.who === "ate" ? {} : { taken: true }), ...(ph.more?.length ? { more: ph.more } : {}) };
      setState((s) => ({ ...s, items: [], portion: null, title: "", photo: undefined, cooking: undefined, cookingFor: undefined, course: undefined, savedPlate: undefined }));
      setPhotoAsk({ ...from, ...(ph.note ? { note: ph.note } : {}) }); setStep("in");
    },
    readMealPhoto: async (image: string, x?: { at?: string; who?: "ate" | "now" | "idea"; replace?: boolean; more?: string[]; note?: string; served?: { mine: boolean; visit?: string }; share?: "whole" | "portion"; eat?: number; dish?: Dish; title?: string; told?: boolean }) => {
      const more0 = (x?.more ?? []).slice(0, 3), note = (x?.note ?? "").replace(/\s+/g, " ").trim().slice(0, 300);
      setBusy(more0.length ? w("app.readingPhotos", { n: more0.length + 1 }) : w("app.readingYourPlate"));
      try {
        // DT228 v2 (0.3.63, board Stories168): the other photos of the meal and the person's words go with the photo, in one read
        const [sent, thumb, moreSent, moreThumbs] = await Promise.all([resizeImageBase64(image, 1280, 1280), thumbnailBase64(image, 640),
          Promise.all(more0.map((m) => resizeImageBase64(m, 1280, 1280))), Promise.all(more0.map((m) => thumbnailBase64(m, 480)))]);
        const ask = () => api("/api/plate-photo", { image: sent, ...(moreSent.length ? { more: moreSent } : {}), ...(note ? { note } : {}), ...(x?.share ? { share: x.share } : {}), ...(x?.dish ? { course: x.dish } : {}), region: shopRegion ?? null, library: state.foods.slice(0, 60).map((f) => f.name),
          // DT318 (0.3.160): what the person set before goes along, so the read keeps it and does not ask about it again
          ...(x?.told ? { keep: state.items.filter(settled).slice(0, 12).map((i) => ({ name: i.food.name, grams: Math.round(i.grams) })) } : {}) });
        // DT242 (0.3.96, board Stories182; Coach Milan 6 November 10:16 and 10:35): the answer lost on the way (another app, no
        // signal) is asked for again once, by itself, when the app is back in front and online; only then the card, never the
        // browser's own words
        let d: any;
        try { d = await ask(); }
        catch (e) {
          if (!connectionLost(e)) throw e;
          await backInFront();
          try { d = await ask(); }
          catch (e2) { if (!connectionLost(e2)) throw e2; setPhotoLost({ image, x }); setPhotoAsk(null); setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab(plateTab); log("meal_photo_lost", {}); return false; }
        }
        setPhotoLost(null);
        const read = cleanRead(d);
        // B145 (0.3.161, board B145): cooking foods only as the person's own words named them; never a way of cooking
        if (read) { const named = cookingNamed(read.cooking, note); if (named.length) read.cooking = named; else delete read.cooking; }
        const got = read ? itemsOfRead(read, state.foods, shopRegion, uid) : { items: [], fresh: [] };
        const fresh = got.fresh;
        // DT318: asked again with the person's words: what they set stays; one line says what Chef Mealan did
        const told = x?.told && x.replace && read ? toldAgain(state.items, got.items, sameKind) : null;
        // DT307.5 (0.3.163, board DT307): a pot or a tray is read alone, as a plate. A part of it with grams: the whole pot's foods
        // cut down to those grams in all. What the plate needs to become the whole pot again stays with the photo, for My recipes.
        const potShare = read && holdsMore(read.vessel) ? x?.share : undefined, potEat = potShare === "whole" && x?.eat && x.eat > 0 ? x.eat : undefined;
        const readTotal = got.items.reduce((n, i) => n + i.grams, 0);
        const potK = potEat && readTotal > 0 && !told ? potEat / readTotal : 1;
        const readItems = potK === 1 ? got.items : got.items.map((i) => ({ ...i, grams: Math.max(1, Math.round(i.grams * potK)), ...(i.est ? { est: { ...i.est, low: Math.max(1, Math.round(i.est.low * potK)), high: Math.max(1, Math.round(i.est.high * potK)) } } : {}) }));
        const items = told ? told.items : readItems;
        const did = told ? (() => { const list = (xs: string[]) => { try { return new (Intl as any).ListFormat(locOf(getLang()), { style: "long", type: "conjunction" }).format(xs); } catch { return xs.join(", "); } };
          const nm = (i: { food: Food }) => { const n = foodName(i.food).split(",")[0]; return getLang() === "en" ? n.toLowerCase() : n; };
          const parts = [...told.changed.map((c) => w("plate.didChanged", { from: nm(c.from), to: foodName(c.to.food) })), ...(told.fresh.length ? [w("plate.didAdded", { foods: list(told.fresh.map(nm)) })] : []), ...(told.gone.length ? [w("plate.didRemoved", { foods: list(told.gone.map(nm)) })] : [])];
          return { line: [...(parts.length ? parts : [w("plate.didSame")]), ...(told.kept.length ? [w("plate.didKept")] : [])].join(" "), fresh: told.fresh.map((i) => i.id), changed: told.changed.map((c) => c.to.id) }; })() : null;
        const keptName = (n: string | undefined) => !!told && !!n && told.kept.some((k) => k.food.name.toLowerCase() === n.toLowerCase() || (k.readAs ?? "").toLowerCase() === n.toLowerCase());
        // DT219 (0.3.58, board Stories164; Coach Milan 2 November 17:53): a read with no foods leaves the Plate as it was, the photo
        // not kept; Chef Mealan says so on the Plate, with Take it again and Add the foods myself
        if (!read || !items.length) {
          setPhotoAsk(null); setPhotoNoFoods(true); setKind("meal"); setStep("in");
          setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab(plateTab);
          log("meal_photo", { foods: 0, again: Boolean(x?.replace) });
          return true;
        }
        setPhotoNoFoods(false);
        // DT212 v4 (0.3.53): Read the photo again keeps the photo's time and replaces the foods, after it asked
        const at = (x?.who === "ate" || x?.replace) && x.at ? x.at : new Date().toISOString();
        // 0.3.62 (Coach Milan 20:21 to 20:55): Exploring in the pencil block makes a camera photo Exploring too
        // B150 (0.3.160, board B150): Just looking and no meal set are one state, No meal selected. A new photo is never an
        // idea because of the plate before it; only Don't count it, or Scan another plate, makes one.
        const who = x?.who;
        // DT268 (0.3.118, board Stories201): an Exploring plate is kept as Served. Read again keeps its place there; another
        // plate (x.served) or a first one gets a new one: whose it is, its visit (the sitting it was scanned at), the dish as read
        // 0.3.121 (Coach Milan 10 November 07:50 to 08:09, Go): reading the same photo again (Help Chef Mealan read it, a photo
        // more) is no new plate. It keeps what the plate was: kept as Served, or not kept after Don't keep it, or never kept at
        // all, as a plate that was on the Plate before Served came (a home pancake of 28 October became a visit).
        const again = Boolean(x?.replace && !x?.served);
        const kept = again ? state.photo?.served : undefined;
        const served: OnPlate | undefined = who !== "idea" ? undefined : kept ? { ...kept, dish: kept.dish ?? dishOf(read.course) }
          : again ? undefined
          : { id: uid(), mine: x?.served?.mine ?? true, visit: x?.served?.visit ?? visitFor(state.served ?? [], at) ?? uid(), dish: dishOf(read.course) };
        // B144: your answers stay with the photo. DT307.5 (0.3.163): a pot is no longer a recipe on the Plate by itself; it becomes
        // one only with Save in My recipes ticked on the read (potWhole says how the plate grows back to the whole pot)
        const share = potShare;
        const serves = Math.max(2, read.serves ?? Math.round(((potShare === "portion" ? readTotal * 2 : readTotal) || 700) / 350));
        const potWhole = share ? (x?.replace && state.photo?.potWhole ? state.photo.potWhole : { scale: share === "portion" ? serves : potEat ? 1 / potK : 1, serves }) : undefined;
        const potNow = false, potId: string | undefined = undefined;
        const course = x?.dish && x.dish !== "main" && who !== "idea" ? x.dish : undefined;
        const photo: NonNullable<PilotState["photo"]> = { image: thumb, at, unsure: potNow || keptName(read.unsure?.name) ? null : read.unsure, ...(did ? { did } : {}), ...(read.vessel ? { vessel: read.vessel } : {}), ...(share ? { share } : {}), ...(potEat ? { eat: potEat } : {}), ...(potWhole ? { potWhole } : {}), ...(x?.dish ? { dish: x.dish } : {}), ...(potId ? { pot: potId } : {}), ...(who && who !== "now" ? { who } : {}), ...(moreThumbs.length ? { more: moreThumbs } : {}), ...(note ? { note } : {}), which: keptName(read.which?.name) ? null : read.which ?? null, ...(served ? { served } : {}), ...(again && state.photo?.keep === false ? { keep: false as const } : {}),
          // B150 (0.3.160): the photo's time is only the time its file was saved; and the name Chef Mealan gave the plate
          ...((photoAsk?.saved && who === "ate") || (again && state.photo?.atSaved) ? { atSaved: true as const } : {}), ...(!(x?.title ?? "").trim() && (read.dishLocal || read.dish) ? { namedAs: read.dishLocal || read.dish } : again && state.photo?.namedAs ? { namedAs: state.photo.namedAs } : {}) };
        // B146 (0.3.152): a name typed on the photo screen is kept for a new plate
        const named = (x?.title ?? "").trim();
        // B152 (0.3.216, board Stories318): the photo's foods that are on the plate already, and how much of it the photo is
        const ps = !x?.replace && state.items.length ? photoSame(state.items, items) : null;
        const freshOf = (idx: number[]) => listWords(idx.map((i) => items[i].food.name.split(",")[0].toLowerCase()));
        const part = ps?.n ? { n: ps.n, kcal: r10(ps.readKcal), of: r10(ps.plateKcal) } : undefined;
        const land = (how: "add" | "new" | "photo", checked?: Ingredient[]) => {
          // B152: Use the photo for my plate: the foods stay as they are; the photo goes with the plate
          if (how === "photo") { setState((s) => ({ ...s, photo: { ...photo, joined: true as const, ...(part ? { part } : {}) } })); setKind("meal"); setStep("in"); return; }
          // 0.3.62: an Exploring photo is no meal of yours: the plate leaves the meal it was for (a past dinner, a planned lunch,
          // the clock's guess) and the pencil block says Exploring; that meal stays as it was, and Chef Mealan says so
          if (who === "idea") { if (filling) { setExploreLeft(fillingName(filling)); setFilling(null); } else setExploreLeft(null); setPick("exploring"); } else { setExploreLeft(null); if (pick === "exploring" && how === "new") setPick(null); }
          // DT240 (0.3.96, board Stories182; Coach Milan 10:14 and 10:32, b): a cook still open asks once
          // 0.3.121: only when a plate comes in; the same photo read again brings nothing new, so it does not ask
          if (!again && state.cook && !state.cook.inView && (state.cook.stage === "make" || state.cook.stage === "eat")) setCookOpenAsk(true);
          // DT247 (0.3.96, board Stories183): a second photo soon after a meal of today asks once
          const second = who !== "idea" && how === "new" && !filling ? secondDish(state.feedback, new Date(at)) : null;
          setDishAsk(second && second.prev.slot && second.prev.slot.date === ymd(new Date()) ? { dish: read.dish || "", prev: second.prev.meal.title, minutes: second.minutes, dessertFirst: second.dessertFirst, slotId: second.prev.slot.slotId, meal: second.prev.slot.name } : null);
          // DT305: a new plate from a photo of your meal shows as the read alone first. Not a pot kept whole (it opens as a
          // recipe), not Just looking (kept as Served), not the same photo read again, not a planned meal you eat by the plan
          // DT318: words sent from the read keep the read in view
          const readView = how === "new" && (!again || !!x?.told) && !potId && who !== "idea" && !(filling && plateWhenOf(filling) === "now");
          if (readView) photo.view = "read";
          // 0.3.157 (DT308.12, board Stories244): the photo's foods join; the plate keeps its own time and its own meal line
          // B152: with foods on the plate already, Add to my plate brings only the new ones
          if (how === "add" && ps) { const add = ps.fresh.map((i) => items[i]), addFoods = fresh.filter((f) => add.some((i) => i.food.id === f.id));
            setState((s) => ({ ...s, foods: addFoods.length ? [...s.foods, ...addFoods] : s.foods, items: [...s.items, ...add], portion: null, photo: { ...photo, joined: true as const, ...(part ? { part: { ...part, added: freshOf(ps.fresh) } } : {}) } })); }
          else if (how === "add") setState((s) => ({ ...s, foods: fresh.length ? [...s.foods, ...fresh] : s.foods, items: [...s.items, ...(checked ?? items)], portion: null, photo: { ...photo, joined: true as const } }));
          else if (potId) {
            const whole = items.map((i) => ({ ...i, locked: true, est: undefined })), total = whole.reduce((n, i) => n + i.grams, 0), n = Math.max(2, read.serves ?? Math.round(total / 350));
            const title = read.dishLocal || read.dish || w("app.aPot");
            const pot: Meal = { id: potId, title, items: whole, portion: Math.round(total / n), savedAt: new Date().toISOString(), steps: [], makes: { n, unit: "portions" }, ...(read.cooking?.length ? { cooking: read.cooking } : {}) };
            setState((s) => ({ ...s, foods: fresh.length ? [...s.foods, ...fresh] : s.foods, meals: s.meals.some((m) => m.id === potId) ? s.meals.map((m) => (m.id === potId ? { ...m, ...pot, savedAt: m.savedAt } : m)) : [pot, ...s.meals],
              items: [], portion: null, title, fromRecipe: undefined, recipeFoods: undefined, optional: undefined, leftOut: undefined, emptyParts: undefined, cooking: undefined, cookingFor: undefined, photo, recorded: undefined, course, openRecipe: potId }));
          }
          else setState((s) => ({ ...s, foods: fresh.length ? [...s.foods, ...fresh] : s.foods, items, portion: null, title: named || read.dishLocal || read.dish || s.title, fromRecipe: undefined, recipeFoods: undefined, optional: undefined, leftOut: undefined, emptyParts: undefined, cooking: read.cooking?.length ? read.cooking : undefined, cookingFor: read.cooking?.length ? items.map((i) => i.food.id) : undefined, photo, recorded: undefined, course }));
          setKind("meal"); setStep("in");
        };
        const asked = photoAsk;
        // DT307.1: the photo screen a read came from, for Back to the photo
        if (asked) readFrom.current = { ...asked, ...(note ? { note } : {}) };
        // DT379 (0.4.14, AC13): with a plate there, the photo screen shows what Chef Mealan sees, each food with its amount, and one
        // button, Add to my plate. A photo of foods that are on the plate already still asks (B152)
        if (!x?.replace && state.items.length && !ps) {
          if (!asked) setPhotoAsk({ image, at, ...(who === "ate" ? {} : { taken: true }) });
          setPhotoCheck({ items, land: (its) => { setPhotoAsk(null); setPhotoCheck(null); land("add", its); } });
          setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setStep("in"); setTab(plateTab);
          log("meal_photo", { foods: items.length, unsure: Boolean(read.unsure), who: x?.who ?? "camera" });
          return true;
        }
        setPhotoAsk(null);
        if (x?.replace) { land("new"); setTab(plateTab); log("meal_photo", { foods: items.length, again: true }); return true; }
        { const parts = items.map((i) => `${i.food.name.split(",")[0].toLowerCase()} ~${Math.round(i.grams)} g`);
          // B146: what the photo holds, as a list in words (pancakes ~180 g and raspberries ~30 g), for the decision screen
          let holds = parts.join(", "); try { holds = new (Intl as any).ListFormat(locOf(getLang()), { style: "long", type: "conjunction" }).format(parts); } catch { /* an old phone: the commas */ }
          askPlate({ kind: "photo", dish: named || read.dishLocal || read.dish || undefined, image: thumb, holds, apply: land,
            ...(ps ? { same: { all: !ps.fresh.length, fresh: freshOf(ps.fresh), freshN: ps.fresh.length, sameN: ps.same.length, kcal: r10(ps.readKcal), of: r10(ps.plateKcal), n: ps.n } } : {}), back: asked ? () => { setPlateAsk(null); setPhotoAsk(asked); } : undefined }); }
        setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab(plateTab);
        log("meal_photo", { foods: items.length, unsure: Boolean(read.unsure), who: x?.who ?? "camera" });
        return true;
      } catch (e: any) { setError(e?.message || w("app.theReadDidnTWork")); return false; } finally { setBusy(""); }
    },
    translateRecipe,
    retryPhoto: () => { const l = photoLost; if (!l) return; setPhotoLost(null); void screenProps.readMealPhoto(l.image, l.x); },
    // DT175 (0.3.17, board Stories122): Say what you have: the foods named, by voice or typed, land on the Plate as estimates
    plateFromWords: async (text: string) => {
      setBusy(w("app.listingFoods"));
      try {
        const got = await screenProps.saidRead(text);
        if (!got) { setError(w("app.noFoodCaught")); return false; }
        screenProps.saidLand(got);
        return true;
      } catch (e: any) { setError(e?.message || w("app.thatDidnTWorkTry")); return false; } finally { setBusy(""); }
    },
    // DT308.3b (0.3.154, board Stories236): the foods you named, read first and landed on your tap. orCraving: words that are a
    // wish for something to eat, and not foods you have, come back as no foods
    saidRead: async (text: string, x?: { orCraving?: boolean }) => {
      const d = await api("/api/plate-said", { text, region: shopRegion ?? null, library: state.foods.slice(0, 60).map((f) => f.name), meal: moment, ...(x?.orCraving ? { orCraving: true } : {}) });
      const read = cleanRead(d);
      if (!read) return null;
      const { items, fresh } = itemsOfRead(read, state.foods, shopRegion, uid);
      return items.length ? { items, fresh, dish: read.dish || "" } : null;
    },
    saidLand: ({ items, fresh, dish }: import("./screens/api").SaidRead) => {
      const land = (how: "add" | "new") => {
        if (state.cook && !state.cook.inView && (state.cook.stage === "make" || state.cook.stage === "eat")) setCookOpenAsk(true);
        if (how === "add") setState((s) => ({ ...s, foods: fresh.length ? [...s.foods, ...fresh] : s.foods, items: [...s.items, ...items], portion: null }));
        else setState((s) => ({ ...s, foods: fresh.length ? [...s.foods, ...fresh] : s.foods, items, portion: null, title: dish || s.title, fromRecipe: undefined, recipeFoods: undefined, optional: undefined, leftOut: undefined, emptyParts: undefined, cooking: undefined, cookingFor: undefined, photo: undefined }));
        setKind("meal"); setStep("in");
        notify(w("app.fromWhatYouSaid", { list: items.map((i) => i.food.name.split(",")[0].toLowerCase()).join(", ") }));
      };
      // DT379 (0.4.14, AC16): foods said in words are foods: they join the plate that is there
      land(state.items.length ? "add" : "new");
      log("plate_said", { foods: items.length });
    },
    // 0.3.159 (DT313 AC7, board Stories250): the idea from the chat
    chatLand: (items: Ingredient[]) => {
      const go = () => { setTalkOpen(false); setMenuSection(null); setStep("in"); setTab("journey"); };
      // DT379 (0.4.14, AC10): the idea starts a plate of its own at once; with nothing on the Plate it lands as it always did
      if (state.items.length) startNewPlate({ did: "dish", dish: nameOfFoods(items), join: items, kind: "new" });
      setState((s) => ({ ...s, items, portion: null }));
      go();
    },
    // the plate eaten now, at the table: whole, or half with the other half kept on Today
    // DT133 (0.2.113): one portion of a plate of several, the rest kept on Today
    ateNow: (meal: Meal, slot: Feedback["slot"] | null, x: { photo?: string | null; half?: boolean; at?: string; portions?: number; stay?: boolean; same?: "both" | Feedback; part?: number; back?: boolean; line?: string; quiet?: boolean }) => {
      // B150 (0.3.160): one day per record: a time of another day than the meal's day gives way to the meal's own time
      // DT379 (0.4.14): with no time given, a meal of another day is logged on its day too, never on today
      const now = slot && ymd(x.at ? new Date(x.at) : new Date()) !== slot.date ? mealAt(slot.date, slot.time) : x.at ?? new Date().toISOString();
      // DT285: the same photo already a meal of that day: Update that meal, or Keep both
      const earlier = !x.same && x.photo ? samePhotoMeal(state.feedback, [x.photo], now) : null;
      if (earlier) { setSameAsk({ earlier, update: () => screenProps.ateNow(meal, slot, { ...x, same: earlier }), both: () => screenProps.ateNow(meal, slot, { ...x, same: "both" }) }); return false; }
      const into = x.same && x.same !== "both" ? x.same : null;
      const n = x.portions && x.portions >= 2 ? x.portions : x.half ? 2 : 1;
      const part = (m: Meal, k: number): Meal => ({ ...m, before: undefined, for: undefined, id: uid(), items: m.items.map((i) => ({ ...i, grams: Math.round((i.grams * k) / n), est: undefined })), portion: Math.round(((m.portion ?? 0) * k) / n) });
      // DT305: Half or Part of it on the read: the grams you ate of the whole, as one eaten meal
      const frac = x.part && x.part > 0 && x.part < 1 ? x.part : 1;
      const cardId = uid();
      if (x.back && !into) setAteBack({ cardId, plate: structuredClone({ items: state.items, title: state.title, portion: state.portion, photo: state.photo, course: state.course, savedPlate: state.savedPlate, plateFor: state.plateFor, plateAt: state.plateAt }) });
      const eaten = n > 1 ? part(meal, 1) : { ...meal, ...(frac < 1 ? { for: undefined } : {}), items: meal.items.map((i) => ({ ...i, grams: frac < 1 ? Math.max(1, Math.round(i.grams * frac)) : i.grams, est: undefined })), portion: frac < 1 ? Math.round((meal.portion ?? 0) * frac) : meal.portion };
      setState((s) => ({ ...s,
        feedback: [...(into ? [] : [{ id: cardId, meal: structuredClone(eaten), status: "eaten" as const, taste: "", notes: "", createdAt: now, ...(slot ? { slot } : {}), ...(s.course ? { course: s.course } : {}), ...(x.photo ? { photo: x.photo, photos: [x.photo] } : {}), dayType: dayModeOf(personal) === "each" && day.type ? day.type : undefined, moment } as Feedback]),
          ...(n > 1 ? [{ id: uid(), meal: structuredClone({ ...part(meal, n - 1), title: x.portions ? (n - 1 === 1 ? w("app.otherPortion", { title: meal.title }) : w("app.otherPortions", { title: meal.title, n: n - 1 })) : w("app.otherHalf", { title: meal.title }) }), status: "prepared" as const, taste: "", notes: "", createdAt: now, ...(x.photo ? { photo: x.photo } : {}) } as Feedback] : []),
          ...(into ? s.feedback.map((f) => (f.id === into.id ? updateWith(f, { meal: structuredClone(eaten) }) : f)) : s.feedback)],
        items: [], portion: null, title: "", photo: undefined, course: undefined, savedPlate: undefined }));
      // 0.3.157 (DT308.1): the plate is logged and gone; a new plate starts with no meal set
      setPick(null);
      if (x.quiet) return;
      if (x.stay) { notify(w("app.loggedAt", { time: new Date(now).toTimeString().slice(0, 5) })); return; }
      setStep("in"); setTab("home");
      notify(x.line ? x.line : x.portions ? (n - 1 === 1 ? w("app.onePortionLogged") : w("app.onePortionLoggedN", { n: n - 1 })) : x.half ? w("app.halfLoggedTheOtherHalf") : x.at ? loggedLine(new Date(x.at)) : w("app.loggedItSOnToday"));
    },
    ateBack: ateBack ? { cardId: ateBack.cardId } : null,
    undoAte: () => { const b = ateBack; if (!b) return; setAteBack(null);
      const title = state.feedback.find((f) => f.id === b.cardId)?.meal.title ?? "";
      setState((s0) => { const s = deleteCardIn(s0, b.cardId); return s.items.length ? s : { ...s, ...b.plate }; });
      setPick(null); setFilling(null); notify(w("today.undonePlate", { title })); },
    // DT305 (0.3.151): Save in My recipes on the read: the plate as a recipe with its foods, amounts and photo, from your
    // photo; the plate stays, and the button says Saved in My recipes
    saveRead: (meal: Meal, photo: string | null) => {
      const m: Meal = { ...meal, items: meal.items.map((i) => ({ ...i, est: undefined })), steps: meal.steps ?? [], idea: { at: new Date().toISOString(), from: "photo" }, ...(photo ? withRecipePhotos([photo]) : {}) };
      setState((s) => (s.photo ? { ...s, meals: [m, ...s.meals], photo: { ...s.photo, saved: m.id } } : s));
      log("meal_photo_saved", {});
    },
    // DT130 (0.2.110, board Stories78, A): Photo of my meal opens the same camera as Scan, in Meal mode
    mealCamera: () => { setTalkOpen(false); setMode("meal"); setCamera(true); },
    photoAsk, dropPhotoAsk: () => { setPhotoAsk(null); setPhotoCheck(null); },
    photoNoFoods, dropNoFoods: () => setPhotoNoFoods(false), exploreLeft,
    photoLost, dropPhotoLost: () => setPhotoLost(null),
    recordNow: recordNow ? { cardId: recordNow.id, at: recordNow.createdAt, slot: recordNow.slot ?? null, live: state.recorded?.cardId === recordNow.id && !!state.recorded.live } : null,
    // B151 (0.3.171, board B151): the pencil set a meal whose time is now or earlier, so the plate counts there. The same
    // record as Ate it made, at the meal's time; the plate stays on the Plate and follows into it (DT246)
    // DT383 (0.4.17, AC8): kept: the same meal, moved to this slot or back from the bin: it keeps its id and what was added to it
    liveLog: (meal: Meal, slot: Feedback["slot"] | null, at: string, kept?: Feedback) => {
      const cardId = kept?.id ?? uid(), today = ymd(new Date(at)) === ymd(new Date());
      const back = !!kept && outOfBin(`cards/${cardId}`);
      setState((s) => ({ ...s,
        feedback: [withAdded(kept, { id: cardId, meal: structuredClone({ ...meal, items: meal.items.map((i) => ({ ...i, est: undefined })) }), status: "eaten" as const, taste: "", notes: "", createdAt: at, ...(slot ? { slot } : {}), ...(s.course ? { course: s.course } : {}),
          ...(today && dayModeOf(personal) === "each" && day.type ? { dayType: day.type } : {}), moment } as Feedback), ...s.feedback.filter((f) => f.id !== cardId)],
        recorded: { cardId, date: slot?.date ?? ymd(new Date(at)), slot: slot?.name ?? null, at, live: true } }));
      if (back) photosBack();
    },
    cookOpenAsk: cookOpenAsk && !!state.cook && !state.cook.inView && (state.cook.stage === "make" || state.cook.stage === "eat"),
    answerCookOpen: (how: "go" | "end") => { setCookOpenAsk(false); if (how === "end") { setState((s) => cooking.closeCook(s)); setCarryNow(null); } else screenProps.goOnCook(); },
    dishAsk, answerDishAsk: (how: "dessert" | "snack" | "notCounted" | null) => {
      const a = dishAsk; setDishAsk(null); if (!a || !how) return;
      if (how === "notCounted") { setPick("exploring", { mine: false }); log("not_counted", { from: "second_photo" }); return; }
      if (how === "dessert") { setPick(`meal:${a.slotId}`); setState((s) => ({ ...s, course: "dessert" })); }
      else { setPick("snack"); setState((s) => ({ ...s, course: undefined })); }
    },
    // DT247: a dish of this meal onto the Plate, to work on it; a plate not recorded yet waits in Saved for later
    openDish: (cardId: string) => {
      const c = state.feedback.find((f) => f.id === cardId); if (!c) return;
      const keep = state.items.length > 0 && !recordNow;
      if (keep) startNewPlate({ did: "dish", dish: c.meal.title });
      setState((s) => {
        return { ...s, items: structuredClone(c.meal.items), title: c.meal.title, portion: null, fromRecipe: undefined, recipeFoods: undefined, optional: undefined, leftOut: undefined, emptyParts: undefined, cooking: undefined, cookingFor: undefined,
          photo: c.photo ? { image: c.photo, at: c.createdAt, who: "ate" } : undefined, plateAt: c.createdAt, plateAsked: c.createdAt,
          recorded: { cardId: c.id, date: c.slot?.date ?? ymd(new Date(c.createdAt)), slot: c.slot?.name ?? null, at: c.createdAt }, course: c.course, pick: c.slot ? `meal:${c.slot.slotId}` : s.pick }; });
      if (c.slot) setPickState(`meal:${c.slot.slotId}`);
      setPlateKey((k) => k + 1); setKind("meal"); setStep("in"); setTab("journey");
    },
    carryNow,
    photoCheck: photoCheck ? { items: photoCheck.items, add: photoCheck.land } : null,
    startNewPlate, newPlate, undoNewPlate, openMine, openEaten, mealEmptied, photoStays: () => { lastFoodOut.current = true; }, mealGone: () => { setState((s) => ({ ...cooking.withSnap(s, cooking.EMPTY_PLATE), oldPlate: undefined })); setTab("recipes"); }, putTogether: () => {
      const o = state.oldPlate; if (!canTogether(o)) return;
      const inSlot = !!state.plannedAt?.open; // DT386: my foods join the meal of that slot
      setState(together); if (!inSlot) { if (!filling) setPickState(o!.back.pick ?? null); setPlateRecipeId(o!.back.recipeId ?? null); } setPlateKey((k) => k + 1); setStep("in");
    },
    plateAsk, answerPlateAsk: (how: "add" | "new" | "photo" | null) => { const x = plateAsk; setPlateAsk(null); if (x && how) x.apply(how); },
    saveIdea: (meal: Meal, photo: string | null, slot?: { date: string; slotId: string } | null) => {
      const m: Meal = { ...meal, items: meal.items.map((i) => ({ ...i, est: undefined })), steps: meal.steps ?? [], idea: { at: new Date().toISOString(), from: "photo" }, ...(photo ? { ...withRecipePhotos([photo]), foreignPhotos: [sig(photo)] } : {}) };
      setState((s) => ({ ...s, meals: [m, ...s.meals], items: [], portion: null, title: "", photo: undefined }));
      if (slot) putPlan((prev) => withPlanned(prev, slot.date, slot.slotId, joinSlot(prev[slot.date]?.[slot.slotId], fromMeal(m, "mine")))); // B190: next to a meal planned there
      log("meal_photo_idea", { plan: Boolean(slot) });
      setStep("in");
      setLanding({ id: m.id, line: slot ? w("app.anIdeaFromAPhoto") : w("app.anIdeaFromAPhoto2"), quiet: false }); setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab("recipes");
    },
    // DT268 (0.3.118, board Stories201): Served plates. The Plate keeps the one it is exploring in step (keepServed); the rest
    // is what Recipes does with them
    notCounted: () => { setPick("exploring", { mine: false }); log("not_counted", { from: "plate" }); },
    servedGo, servedGone: () => setServedGo(null), openServed: (id: string) => { setServedGo(id); setMenuSection(null); setTalkOpen(false); setTab("recipes"); },
    keepServed: (next: Served) => setState((s) => { const list = upsertServed(s.served ?? [], next); return list === (s.served ?? []) && s.served ? s : { ...s, served: list }; }),
    servedPatch: (id: string, patch: Partial<Pick<Served, "name" | "dish" | "mine">>) => setState((s) => ({ ...s, served: (s.served ?? []).map((x) => (x.id === id ? { ...x, ...patch } : x)),
      ...(s.photo?.served?.id === id ? { photo: { ...s.photo, served: { ...s.photo.served, ...patch } } } : {}) })),
    servedRemove: (id: string) => setState((s) => { const served = (s.served ?? []).filter((x) => x.id !== id), visits = new Set(served.map((x) => x.visit));
      return { ...s, served, ...(s.servedMenus ? { servedMenus: s.servedMenus.filter((m) => visits.has(m.visit)).map((m) => ({ ...m, asks: m.asks.filter((a) => a.plate !== id) })) } : {}), ...(s.photo?.served?.id === id ? { photo: { ...s.photo, keep: false as const } } : {}) }; }),
    servedNote: (visit: string, note: string) => setState((s) => ({ ...s, served: withNote(s.served ?? [], visit, note) })),
    // I ate this: your dishes of the visit go to the day as one meal, with their photos; the plates stay in Served
    servedAte: (ids: string[], slot: NonNullable<Feedback["slot"]>, at: string, same?: "both" | Feedback) => {
      const plates = (state.served ?? []).filter((x) => ids.includes(x.id));
      if (!plates.length) return;
      // DT285: the same photo already a meal of that day
      const earlier = !same ? samePhotoMeal(state.feedback, plates.flatMap((x) => [x.photo, ...(x.more ?? [])]), at) : null;
      if (earlier) { setSameAsk({ earlier, update: () => screenProps.servedAte(ids, slot, at, earlier), both: () => screenProps.servedAte(ids, slot, at, "both") }); return false; }
      const into = same && same !== "both" ? same : null;
      const items = mealItems(plates), photos = plates.flatMap((x) => [x.photo, ...(x.more ?? [])]).filter(Boolean);
      const main = plates.find((x) => x.dish === "main") ?? plates[0];
      const meal: Meal = { id: uid(), title: mealTitle(plates) || "Meal", items: structuredClone(items), portion: items.reduce((n, i) => n + i.grams, 0), savedAt: at };
      setState((s) => ({ ...s, feedback: into ? s.feedback.map((f) => (f.id === into.id ? updateWith(f, { meal }) : f)) : [{ id: uid(), meal, status: "eaten", slot, taste: "", notes: "", createdAt: at, photo: main.photo, photos } as Feedback, ...s.feedback],
        served: (s.served ?? []).map((x) => (ids.includes(x.id) ? { ...x, eatenAt: at } : x)) }));
      notify(w("app.loggedAt", { time: new Date(at).toTimeString().slice(0, 5) }));
    },
    // DT268 step 3 (0.3.120, board Stories201, DT268g): the menu of a visit, read from its photo. The plates go as names and
    // foods; each is matched to a line, or asked about when two lines fit
    readMenu: async (visit: string, image: string) => {
      const plates = (state.served ?? []).filter((x) => x.visit === visit);
      if (!plates.length) return false;
      setBusy(w("served.readingMenu"));
      try {
        // the whole menu is kept to look at, not a square cut of it
        const [sent, thumb] = await Promise.all([resizeImageBase64(image, 1600, 1600), resizeImageBase64(image, 1000, 1000)]);
        const d = await api("/api/menu-read", { image: sent, plates: plates.map((x) => ({ id: x.id, name: x.name, foods: (x.menu?.was ?? x.items).map((i) => i.food.name), grams: Math.round((x.menu?.was ?? x.items).reduce((n, i) => n + i.grams, 0)) })) });
        const read = cleanMenu(d, plates.map((x) => x.id));
        if (!read) { setError(w("served.menuNotRead")); return false; }
        const menu: VisitMenu = { visit, photo: thumb, at: new Date().toISOString(), lines: read.lines, asks: read.asks };
        setState((s) => ({ ...s, served: applyMenu((s.served ?? []).map((x) => (x.visit === visit ? withoutMenuLine(x) : x)), visit, read), servedMenus: [menu, ...(s.servedMenus ?? []).filter((m) => m.visit !== visit)] }));
        return true;
      } catch (e: any) { setError(e?.message || w("served.menuNotRead")); return false; } finally { setBusy(""); }
    },
    // the one question for a plate, answered: that line, or none of them
    pickMenuLine: (plate: string, line: number | null) => setState((s) => {
      const x = (s.served ?? []).find((y) => y.id === plate), m = x ? (s.servedMenus ?? []).find((y) => y.visit === x.visit) : undefined;
      if (!x || !m) return s;
      const l = line === null ? null : m.lines[line];
      return { ...s, served: (s.served ?? []).map((y) => (y.id === plate && l ? withMenuLine(withoutMenuLine(y), l) : y)), servedMenus: (s.servedMenus ?? []).map((y) => (y.visit === m.visit ? { ...y, asks: y.asks.filter((a) => a.plate !== plate) } : y)) };
    }),
    // Not this: the match comes off
    dropMenuLine: (plate: string) => setState((s) => ({ ...s, served: (s.served ?? []).map((y) => (y.id === plate ? withoutMenuLine(y) : y)) })),
    servedToPlate: (id: string) => { const x = (state.served ?? []).find((y) => y.id === id); if (!x) return; const its = x.items.map((i) => ({ ...structuredClone(i), id: uid(), est: undefined }));
      // DT379 (0.4.14): my plate is kept, as with a recipe (until 0.4.13 it was replaced with no word)
      if (state.items.length) startNewPlate({ did: "dish", dish: x.name, join: its });
      setState((s) => ({ ...s, items: its, portion: null, title: x.name, photo: undefined })); setKind("meal"); setStep("in"); setMenuSection(null); setTab("journey"); },
    // DT115 (0.2.97): the members' catalogue, searched by words; a member's food becomes a copy in your library
    memberFoods: async (q: string) => { try { const d = await api(`/api/members/foods?q=${encodeURIComponent(q)}&region=${encodeURIComponent(shopRegion ?? "")}`); return Array.isArray(d?.foods) ? d.foods : []; } catch { return []; } },
    addMemberFood: (m, to = "foods") => {
      const have = state.foods.find((f) => (m.barcode && f.barcode === m.barcode) || (f.name.toLowerCase() === m.name.toLowerCase() && (f.brand ?? "").toLowerCase() === m.brand.toLowerCase()));
      const food = have ?? asMine(m, uid);
      if (!have) setState((s) => ({ ...s, foods: [food, ...s.foods] }));
      if (to === "plate") add(food); else notify(w("app.inYourFoods", { name: food.name }));
    },
    peekBarcode: async (code: string) => { try { const d = await api(`/api/product/${code}`); return d?.product_name ? { code, name: d.product_name, brand: d.brand || "", quantity: "", kcal: d.calories, protein: d.protein } : null; } catch { return null; } },
    // Plan (0.2.2): the meals in the slots, by date and slot; a plate made for a slot lands in it when saved
    planned, planRead: !cloudEnabled || !user || planRead, filling, setFilling,
    cover: { count: coverCount, drawing: coverDrawing, draw: (m: Meal) => { void drawCover(m); }, refresh: refreshCoverCount },
    landing, clearLanding: () => setLanding(null),
    openFromPath: backReady ? recipeFromPath : null, clearOpenFromPath: () => setRecipeFromPath(null), recipesHome,
    landOnRecipe: (id: string, line: string, title?: string, back?: "recipes") => { setLanding({ id, line, title, ...(back ? { back } : {}) }); setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab("recipes"); },
    openMeal: (id: string, from: import("./screens/api").MealFrom, member?: boolean) => { setLanding({ id, line: "", quiet: true, from, ...(member ? { member: true as const } : {}) }); setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab("recipes"); },
    openRecipePage: (id: string) => { const own = stateRef.current.meals.find((m) => m.id === id); if (own && opensOnPlate(own)) { openMine({ meal: own }); return; } /* DT401: a meal has no page of its own */ setLanding({ id, line: "", quiet: true }); setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab("recipes"); },
    openBuilder, startRecipe, recipeStart, takeRecipeStart: () => setRecipeStart(null), makeRecipe, doneRb, rbOn: tab === "builder" && !!state.rb, prepareFromRb, deleteFromRb, rbDelete, takeRbDelete: () => setRbDelete(null),
    // DT379 (0.4.14, AC8 to AC12): a recipe onto the Plate: a plate of its own at once, the plate before kept, and Put them
    // together in the message. Prepare it never touches my plate: it is set aside and is back when preparing closes
    openOnPlate: (meal: Meal, opts?: { cook?: boolean; from?: "plan"; slot?: Filling }) => {
      if (opts?.cook) {
        const back = state.meals.some((m) => m.id === meal.id) ? meal.id : undefined;
        setState((s) => plateAside(s, { recipeId: plateRecipeId, back })); if (state.items.length) setPickState(null); setPlateAsk(null);
        openOnPlateNow(meal, true); if (opts.slot) setFilling(opts.slot); /* B187 (AC6): prepared from its slot, it is that meal */ return;
      }
      if (!isItNow(meal)) startNewPlate({ did: "dish", dish: meal.title, join: joinAsDish(meal, uid) });
      openOnPlateNow(meal);
    },
    cookNow, clearCookNow: () => setCookNow(false),
    // DT214 v2 (0.3.53, board Stories162): the cook
    startCook: (x) => {
      const old = state.cook && !state.cook.inView && (state.cook.stage === "make" || state.cook.stage === "eat") ? state.cook.title : null;
      setState((s) => cooking.startCook(s, x));
      if (old) notify(w("app.oldSavedForLater", { name: old }));
    },
    goOnCook: (pick?: string) => {
      const c = state.cook; if (!c) return;
      setMenuSection(null); setMenuFrom(null); setTalkOpen(false);
      // after eating, the cook waits on Today for its last question
      // DT218 (0.3.58, board Stories164): Go on opens the question on the meal's card and scrolls to it
      if (c.stage === "carry" || c.stage === "later") { if (c.stage === "carry" && c.cardId) setCarryNow({ id: c.cardId, at: Date.now() }); setTab("home"); return; }
      // DT312 AC17 (0.3.201): the meal set on the Plate comes back with the cook's plate. After the app was closed and opened
      // the app's own pick was the free Plate's, so a cooked dish with lunch set asked Which meal was it?
      setState((s) => cooking.swapIn(s, plateRecipeId)); setPlateKey((k) => k + 1); setPickState(pick ?? c.plate.pick ?? null); if (c.filling && !pick) setFilling(c.filling); if (c.plateRecipeId) setPlateRecipeId(c.plateRecipeId);
      setStep(c.ui.step ?? (c.stage === "eat" ? "after" : "made")); setTab("journey");
    },
    saveCookForLater: () => { setState((s) => cooking.saveCookForLater(s)); setPlateKey((k) => k + 1); setStep("in"); notify(w("app.savedForLaterTop")); },
    cookEaten: (cardId: string) => {
      const now = new Date().toISOString();
      setState((s) => { const c = s.cook; if (!c) return s; const base = c.inView ? cooking.withSnap(s, c.free) : s; return { ...base, cook: { ...c, stage: "carry", cardId, eatenAt: now, inView: false, plate: {}, free: undefined } }; });
      setPlateKey((k) => k + 1);
    },
    cookLater: () => {
      setState((s) => { const c = s.cook; if (!c) return s; const base = c.inView ? cooking.withSnap(s, c.free) : s; return { ...base, cook: { ...c, stage: "later", eatenAt: new Date().toISOString(), inView: false, plate: {}, free: undefined } }; });
      setPlateKey((k) => k + 1);
    },
    endCook: () => { setState((s) => cooking.closeCook(s)); setPlateKey((k) => k + 1); setCarryNow(null); },
    // DT273 (0.3.123): a cook left open was asked about; it is not asked again
    cookAsked: () => setState((s) => (s.cook && !s.cook.staleAsked ? { ...s, cook: { ...s.cook, staleAsked: true } } : s)),
    setCookSteps: (n: number) => setState((s) => (s.cook && s.cook.steps !== n ? { ...s, cook: { ...s.cook, steps: n } } : s)),
    // DT212 v4: Save for later, Continue, swipe to remove; Keep working on it
    // DT401: the meal is in Recipes, and the line on the empty Plate says so, with Undo
    savePlate: () => { startNewPlate({ did: "new" }); setPlateKey((k) => k + 1); },
    continueLater: (id: string) => {
      const it = (state.later ?? []).find((x) => x.id === id); if (!it) return;
      // a plate on the Plate already waits in its place, so nothing is lost
      if (it.kind === "plate" && state.items.length > 0 && !state.cook?.inView) startNewPlate({ did: "dish" });
      setState((s) => cooking.continueLater(s, id));
      setPlateKey((k) => k + 1);
      if (it.kind === "cook") setStep(it.cook!.ui.step ?? (it.cook!.stage === "eat" ? "after" : "made")); else setStep("in");
    },
    removeLater: (id: string) => setState((s) => cooking.removeLater(s, id)),
    pendingFood, answerPendingFood: (how) => {
      const f = pendingFood; setPendingFood(null);
      if (!f) return;
      if (!state.foods.some((x) => x.id === f.id)) setState((s) => ({ ...s, foods: [f, ...s.foods] }));
      if (how === "keep") { notify(w("app.inYourFoods", { name: f.name })); return; }
      // 0.3.69 (Coach Milan 3 November 13:31, Go 13:34): the Plate is free while a cook runs; the food joins it, asked about an old plate as ever
      if (how === "plate") { add(f, false, true); return; }
      setUseInCook(f); screenProps.goOnCook(); setStep("made");
    },
    useInCook, doneUseInCook: () => setUseInCook(null),
    // a name typed on the Plate (Milan, 11 October 2026): the recipe it came from and the slot it is for take it at once
    renamePlate: (title: string) => {
      const t = title.trim(); if (!t) return;
      // DT385: in Recipe builder the name is the recipe's; my plate's recipe and slot are not touched
      if (stateRef.current.rb) { const id = stateRef.current.builder?.recipeId; if (id && stateRef.current.meals.some((m) => m.id === id && m.title !== t)) screenProps.renameMeal(id, t); return; }
      // DT386 (model 3.11): in a slot a change is for that meal only, its name too; the recipe keeps its own
      if (stateRef.current.plannedAt?.open) return;
      // DT400 (0.4.34, model 3.15): nor in no slot: a recipe changes its name only in Edit recipe (R4). Until 0.4.33 a new name on the Plate
      // went into the recipe, while the Plate said that it stays
      if (plateRecipeId && state.meals.some((m) => m.id === plateRecipeId && m.title !== t && !hasSteps(m))) screenProps.renameMeal(plateRecipeId, t);
      if (filling) putPlan((prev) => { const m = prev[filling.date]?.[filling.slotId]; return !m || m.title === t ? prev : withPlanned(prev, filling.date, filling.slotId, { ...m, title: t }); });
    },
    // rename a recipe (canvas S, Recipes keeps, 11 October 2026): the recipe, and every slot that holds it
    renameMeal: (id: string, title: string) => {
      const t = title.trim(); if (!t) return;
      setState((s) => ({ ...s, meals: s.meals.map((m) => (m.id === id ? { ...m, title: t } : m)) }));
      // DT386: a meal I named myself in its slot keeps my name
      const old = stateRef.current.meals.find((m) => m.id === id)?.title, its = (m: { mealId?: string; title: string }) => m.mealId === id && m.title !== t && (!old || m.title === old);
      let next = planned, changed = false;
      for (const [date, day] of Object.entries(planned)) for (const [slot, m] of Object.entries(day)) if (its(m)) { next = withPlanned(next, date, slot, { ...m, title: t }); changed = true; }
        // 0.3.157: a dish of a meal that holds more than one takes the new name too
        else if (m.dishes?.some(its)) { const ds = m.dishes.map((d) => (its(d) ? { ...d, title: t } : d)); next = withPlanned(next, date, slot, { ...m, dishes: ds, title: dishTitle(ds) }); changed = true; }
      if (changed) putPlan(() => next, "app");
    },
    // from the latest state, so several fills in one go (Put them in the plan, 0.2.4) all land
    // B187: a meal put in a slot of a day before the clock counted is me saying it now, so it counts (late)
    fill: (date: string, slotId: string, given: PlannedMeal | null) => {
      const meal0 = keepCook(stateRef.current.feedback, date, slotId, given);
      const meal = meal0 && date < clockFrom(undefined, false) && !meal0.late ? { ...meal0, late: true as const } : meal0;
      putPlan((prev) => withPlanned(prev, date, slotId, meal));
      // DT375 (AC6): the meal I am cooking left this slot: its cook goes on, in no slot
      const was = planned[date]?.[slotId];
      setState((s) => cookOut(outWaiting(s, date, slotId, meal), { date, slotId }, dishesIn(was), dishesIn(meal), slotsFor));
    },
    // B187 (AC3): the cross on Today and in the Plan
    takeOut: (x: { date: string; slotId: string; cardId?: string | null; k?: number | null }) => {
      const entry = planned[x.date]?.[x.slotId] ?? null, ids = { card: uid(), meal: uid() }, at = new Date().toISOString(), st = stateRef.current;
      const mine = (!!x.cardId && st.recorded?.cardId === x.cardId) || (!x.cardId && !!st.plannedAt && st.plannedAt.date === x.date && st.plannedAt.slotId === x.slotId);
      const r = takeOutIn(st, entry, x, ids, at);
      setState((s) => { const n = takeOutIn(s, entry, x, ids, at).state; return n.recorded && n.recorded.cardId === x.cardId ? { ...n, recorded: undefined } : n; });
      if (r.entry !== undefined) screenProps.fill(x.date, x.slotId, r.entry);
      // DT375 (AC6): taken out after its time, while I still cook it
      const ate = x.cardId ? st.feedback.find((f) => f.id === x.cardId) : undefined;
      if (ate) setState((s) => cookOut(s, x, [{ title: ate.meal.title, mealId: ate.recipeId }], [], slotsFor));
      // the plate on the Plate was this meal: it keeps its foods, and no meal is set
      if (mine && !r.state.plannedAt) { setPick(null); setFilling(null); }
      log("took_out", { how: x.cardId ? (st.feedback.find((f) => f.id === x.cardId)?.asPlanned ? "as_planned" : "eaten") : "ahead" });
    },
    // B187 (AC6): Cooked, for a meal in a slot: the cook's photos and answers go into that meal
    cookedInSlot: (card: Feedback, slot: { date: string; slotId: string; name: string; time: string } | null, live: string | null, mine: boolean) => {
      const entry = slot ? planned[slot.date]?.[slot.slotId] ?? null : null, now = new Date();
      const r = cookedInSlot(stateRef.current, entry, card, { slot, live, mine, now });
      setState((s) => cookedInSlot(s, entry, card, { slot, live, mine, now }).state);
      if (slot && r.entry) screenProps.fill(slot.date, slot.slotId, r.entry);
      return r.cardId;
    },
    // DT386 (0.4.21, board Stories346; model 3.11, R11): a tap on a meal of my day opens that meal on the Plate, not a copy of it. It is
    // there already: the same plate, and nothing is said. Another plate is there: it is kept as ever, and Chef Mealan says where
    openInSlot: (date: string, slotId: string): boolean => {
      const held = planned[date]?.[slotId]; if (!held || held.skipped || held.settled || !(held.items?.length)) return false;
      const s = stateRef.current, at = s.plannedAt, own = !s.cook?.inView && !s.rb && !s.aside && !!at && at.date === date && at.slotId === slotId && s.items.length > 0;
      if (!own || (at!.add && !s.photo)) {
        if (!own) startNewPlate({ did: "dish", dish: held.title, join: plateOfSlot(held, s.meals, uid).map((i) => ({ ...i, id: uid() })), quiet: true });
        const had = dishesOf(s.feedback, date, slotId, null).length;
        setState((x) => placeSlot(x, { date, slotId }, held, had, uid));
        // taken out of its slot again, it is still that recipe on the Plate
        setPlateRecipeId(held.mealId && s.meals.some((m) => m.id === held.mealId) ? held.mealId : null); setPlateKey((k) => k + 1); setKind("meal");
      }
      const today = date === ymd(new Date());
      setFilling(null); setPickState(today ? `meal:${slotId}` : null); setState((x) => ({ ...x, pick: today ? `meal:${slotId}` : null }));
      setMomentState("regular"); setStep("in"); setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab("journey");
      return true;
    },
    // DT379 (0.4.14, AC10): a meal from Plan onto the Plate: a plate of its own at once, the plate before kept. A slot with no
    // meal yet (Add what you ate) keeps it too; until 0.4.13 that emptied the plate with no word
    fillOnPlate: (f0: Filling, meal?: Meal | null, title?: string, from?: "plan") => {
      // DT149 (0.2.130): a meal around its time today is the moment, what you eat now, wherever it was opened from
      const f: Filling = !f0.mode && plateWhenOf(f0) === "now" ? { ...f0, mode: "eat" } : f0;
      // the plate already is this meal (the same recipe, the same slot): nothing to ask
      const same = (plateRecipeId && plateRecipeId === meal?.id) || (filling && filling.date === f.date && filling.slotId === f.slotId);
      if (state.items.length && !(same && (!meal || isDishAsIs(state.items, meal.items)))) startNewPlate(meal ? { did: "dish", dish: meal.title, join: joinAsDish(meal, uid) } : { did: "slot" });
      fillOnPlateNow(f, meal, title);
    },
    // a link that changes the tab leaves any open panel or chat behind, or it would land under them and look dead
    setTab: (t: Tab) => { setMenuSection(null); setMenuFrom(null); setTalkOpen(false); if (t !== "journey") setFilling(null); setTab(t); },
    // DT207e (0.3.48; Coach Milan 1 November 19:42: Your summary, Plan your week, then Back lands somewhere else): the page is
    // remembered, and Back from the tab opens it again
    tabFromPage: (t: Tab) => { backToPage.current = menuSection ? { section: menuSection, from: menuFrom, tab: t } : null; setMenuSection(null); setMenuFrom(null); setTalkOpen(false); if (t !== "journey") setFilling(null); setTab(t); },
    inbox,
    takeRecipe: async (item: InboxItem, how: "make" | "keep") => {
      // foods she doesn't have come along; then the recipe goes to the plate or to her recipes
      setState((s) => {
        const have = new Set(s.foods.map((f) => (f.name + "|" + f.brand).toLowerCase()));
        const newFoods = (item.meal.items as Ingredient[]).map((i) => i.food).filter((f) => !have.has((f.name + "|" + f.brand).toLowerCase())).map((f) => ({ ...f, id: uid(), icon: f.icon || iconFor(f.name), reviewedAt: new Date().toISOString() }));
        const foods = [...s.foods, ...newFoods];
        const items = (item.meal.items as Ingredient[]).map((i) => { const lib = foods.find((f) => (f.name + "|" + f.brand).toLowerCase() === (i.food.name + "|" + i.food.brand).toLowerCase()); return { id: uid(), food: lib ?? i.food, grams: i.grams, locked: true }; });
        const meal = { id: uid(), title: item.meal.title || w("app.fromYourCoach"), items, portion: items.reduce((n, i) => n + i.grams, 0), savedAt: new Date().toISOString(), from: "coach" as const };
        return how === "make"
          ? { ...s, foods, items, portion: null, title: meal.title }
          : { ...s, foods, meals: [meal, ...s.meals], feedback: [{ id: uid(), meal, status: "prepared" as const, taste: "", notes: "", createdAt: new Date().toISOString() } as any, ...s.feedback] };
      });
      if (how === "make") { setStep("recipe"); setTab("journey"); }
      notify(how === "make" ? w("app.onYourPlateFitTo") : w("app.keptInYourRecipes"));
      if (user) { try { await clearInboxItem(user.uid, item.id); } catch {} }
      setInbox((x) => x.filter((i) => i.id !== item.id));
    },
    dismissRecipe: async (item: InboxItem) => { if (user) { try { await clearInboxItem(user.uid, item.id); } catch {} } setInbox((x) => x.filter((i) => i.id !== item.id)); },
    newShared, markSharedSeen: () => { if (user) { try { localStorage.setItem(`chefmealan-coach-seen-${user.uid}`, new Date().toISOString()); } catch {} } },
    waiting, howWaiting, howTesters, waitingSeen: (key) => { markWaitingSeen(user?.uid ?? "local", key); void recountWaiting(); }, recountWaiting: () => { void recountWaiting(); }, requests, focusCard, setFocusCard,
    matched, importRef, filter, setFilter,
    coach, setCoach: (v: boolean) => { setCoach(v); setCoachState(v); },
    step, setStep, mixWith,
    clientName, setClientName: (v: string) => { storeClientName(v); setClientNameState(v); },
    goal, openGoal: (focus?: unknown) => { setGoalFocus(focus === "formula" ? "formula" : null); setGoalOpen(true); }, goalFocus, fitPd: (pd: number | null) => fitPd(pd, pdRef),
    // Foods measure every food against the day's target, not the plate's moment (a snack before training aims at PD 3)
    fitDay: (pd: number | null) => fitPd(pd, dayPd),
    // DT136: a place's starter foods come with its switch, the first time. The common ones are sold everywhere; a place's own
    // (fifty in Limassol) and its own brands are that place's
    addStarter: () => addStarterFor(region ?? "elsewhere"),
    openOut: (ask?: "fill" | "plate" | "around" | { q: string }) => { setTalkAsk(ask ?? null); setTalkOpen(true); },
    scanFromToday: () => { setScanFrom("today"); setMode("label"); setCamera(true); },
    openScan: () => { setTalkOpen(false); setMode("label"); setCamera(true); },
    where, setWhere,
    closeOut: () => setTalkOpen(false),
    mealanAsk, mealanAsked: () => setMealanAsk(0),
    mixFor: (food: Food) => {
      const tags = new Set(REGIONS.find((r) => r.id === (region ?? "elsewhere"))?.tags ?? ["*"]);
      const starter = STARTER_FOODS.filter((f) => (STARTER_REGION[f.id] ?? ["*"]).some((t) => tags.has(t)));
      const share = todayKcal === null ? null : Math.round(todayKcal * momentKcalShare(moment));
      return mixTip(food, moment, pdRef, state.foods, starter, share, { weightKg: personal.weightKg ?? null, dayType: day.type ?? undefined, allergies: safety.allergies });
    },
    takeMix: (food: Food, mix: Mix) => {
      // the partners enter the library if they came from the starter set; the plate becomes the mix, amounts as solved
      log("mix_taken", { food: food.name, moment, partners: mix.partners.map((p) => p.name), kind: mix.kind, pd: Math.round(mix.pd * 10) / 10, kcal: mix.kcal, fromStarter: mix.fromStarter });
      setState((s) => {
        const have = new Set(s.foods.map((f) => f.name.trim().toLowerCase()));
        const added = mix.partners.filter((p) => !have.has(p.name.trim().toLowerCase())).map((p) => ({ ...p, id: uid(), reviewedAt: new Date().toISOString() }));
        const foods = [...s.foods, ...added];
        const byName = (n: string) => foods.find((f) => f.name.trim().toLowerCase() === n.trim().toLowerCase());
        const items = mix.items.map((i) => ({ ...i, food: byName(i.food.name) ?? i.food }));
        return { ...s, foods, items, portion: null };
      });
      setStep("in"); setTab(plateTab);
      notify(w("app.mixSet", { mix: mixLabel(mix), kind: mix.kind, kcal: mix.kcal }));
    },
    askAboutMix: (food: Food, tip: MixTip) => {
      log("mix_ask", { food: food.name, moment, case: tip.case, offered: tip.mixes.map(mixLabel) });
      // B137 (0.3.140; Coach Milan 12 November 13:30, Go 13:33): the question written into the field speaks the app's language
      const offered = tip.mixes.length ? ` ${w("app.askYouSuggested", { mixes: tip.mixes.map(mixLabel).join("; ") })}` : "";
      setMixQuestion(`${w("app.askScanned", { food: foodV(food), meal: (l) => (l === "de" ? momentOf(moment).name : momentOf(moment).name.toLowerCase()) })}${offered} ${w("app.askWhatIdChange")} `);
      setState((s) => (s.items.some((i) => i.food.id === food.id) ? s : { ...s, items: [...s.items, { id: uid(), food, grams: PORTION[jobOf(food).job], locked: true } as Ingredient], portion: null }));
      setStep("in"); setTab(plateTab);
    },
    mixQuestion, mixQuestionTaken: () => setMixQuestion(null),
    recordTalk: (q: string, reply: string, plate: string[]) => setTalkTurns((t) => [...t, { role: "you", text: q, plate }, { role: "mealan", text: reply }]),
    // a card becomes a recipe: the foods, the grams, the steps and the photo (gap C, 10 October 2026)
    // DT284 (0.3.138, board Stories211): a past meal changed in place (one record, its own time), or deleted
    changeCard: (id: string, ch: CardChange) => { setState((s) => changeCardIn(s, id, ch)); log("past_meal", { did: "change" }); },
    sameAsk, askSamePhoto: (x: import("./screens/api").SameAsk) => setSameAsk(x),
    answerSameAsk: (how: "update" | "both" | null) => { const x = sameAsk; setSameAsk(null); if (!x || !how) return; log("same_photo", { how }); (how === "update" ? x.update : x.both)(); },
    deleteCard: (id: string, toBin = false) => { const fb = stateRef.current.feedback.find((f) => f.id === id); if (fb && toBin) binIt("cards", state.recorded?.cardId === id || stillSame(state.items, fb) ? apart(fb) : fb); // DT359: only the meal page's Delete goes to the bin; an undo or a replace does not
      setState((s) => deleteCardIn(s, id)); log("past_meal", { did: "delete" }); },
    setCardPhoto: (id: string, data: string) => {
      setState((s) => ({ ...s, feedback: s.feedback.map((f) => (f.id === id ? { ...touched(f), photo: data, photos: [...(f.photos ?? []), data] } : f)) }));
    },
    setCoverAsk: (id: string, v: "later" | "kept" | "used") => {
      setState((s) => ({ ...s, feedback: s.feedback.map((f) => (f.id === id ? { ...f, coverAsk: v } : f)) }));
    },
    // the plate photo becomes the cover: first in the recipe's photos; the drawn picture stays behind it, for members
    useCardAsCover: (cardId: string, recipeId: string) => {
      setState((s) => {
        const f = s.feedback.find((x) => x.id === cardId), photo = f?.photo;
        if (!f || !photo) return s;
        return { ...s, feedback: s.feedback.map((x) => (x.id === cardId ? { ...x, coverAsk: "used" as const } : x)),
          meals: s.meals.map((m) => { if (m.id !== recipeId) return m; const list = recipePhotosOf(m).filter((x) => x !== photo); return { ...m, ...withRecipePhotos([photo, ...list].slice(0, 6)) }; }) };
      });
      log("cover", { how: "real" });
      notify(w("app.photoIsCover"));
    },
    takeMember: (r: SharedRecipe, how: "make" | "keep", portion?: Ingredient[]) => {
      // DT379 (0.4.14): onto the Plate: my plate is kept, as with any recipe (until 0.4.13 it was replaced with no word)
      if (how === "make" && state.items.length) startNewPlate({ did: "dish", dish: r.title, join: structuredClone(portion ?? itemsOfShared(r)).map((i) => ({ ...i, id: uid(), locked: true })) });
      // foods she doesn't have come along with their values, as from a coach's recipe
      setState((s) => {
        const fresh: Food[] = [];
        // B170 (0.3.196): the same pack by its barcode, then the same basic food, then the name and brand (foodMatcher)
        const lib = foodMatcher(s.foods);
        const libOf = (i: Ingredient) => { let f = lib.find(i.food); if (!f) { f = { ...i.food, id: uid(), icon: i.food.icon || iconFor(i.food.name) }; lib.add(f); fresh.push(f); } return f; };
        const src = how === "make" && portion ? portion : itemsOfShared(r);
        const items = src.map((i) => ({ ...i, food: libOf(i), locked: how === "make" }));
        const foods = [...s.foods, ...fresh];
        if (how === "make") return { ...s, foods, items, portion: null, title: r.title };
        const today = ymd(new Date());
        const meal: Meal = { id: uid(), title: r.title, items, portion: items.reduce((n, i) => n + i.grams, 0), savedAt: new Date().toISOString(), steps: r.steps, from: "members", memberOf: r.id,
          ...(r.kitchen ? { kitchen: r.kitchen } : {}),
          ...(r.cover ? { photo: r.cover, photos: [], cover: { state: "drawn" as const, day: today }, ...(r.coverKind === "drawn" ? { coverSig: sig(r.cover) } : {}) } : {}) };
        return { ...s, foods, meals: [meal, ...s.meals] };
      });
      log("members", { how });
      if (how === "make") { void fetch(`/api/members/${encodeURIComponent(r.id)}/made`, { method: "POST" }).catch(() => {}); setStep("recipe"); setTab("journey"); notify(w("app.onPlateYourPortion")); }
      else notify(w("app.inMine", { title: r.title }));
    },
    saveCardAsRecipe: (id: string) => {
      setState((s) => {
        const f = s.feedback.find((x) => x.id === id); if (!f || f.recipeId) return s;
        // DT312.14 (0.3.201): a dish saved from its meal's page is the recipe the Eat page kept: the foods that are in it, with
        // their parts; a food marked optional stays in the recipe's optional list (the card's meal carries that list)
        // DT364 B: a meal cooked from a draft carries no Draft into the recipe it is saved as
        const meal: Meal = f.ask?.recipe ? { ...structuredClone(f.ask.recipe), id: uid(), savedAt: new Date().toISOString(), draft: undefined } : { ...structuredClone(f.meal), items: structuredClone(f.meal.items.filter((i) => !i.optional)), id: uid(), savedAt: new Date().toISOString(), from: undefined, draft: undefined };
        return { ...s, meals: [meal, ...s.meals], feedback: s.feedback.map((x) => (x.id === id ? { ...x, recipeId: meal.id } : x)) };
      });
      notify(w("app.savedInMyRecipes"));
    },
    // R20 (0.2.48): the answer keeps its moment and the recipe's foods as they were; a change of answer (Change) is not counted again
    setCarry: (id: string, how: "light" | "fine" | "heavy", moment?: import("./carry").CarryMoment) => {
      const f = state.feedback.find((x) => x.id === id);
      if (!f?.carry) log("carry", { how });
      const r = f ? state.meals.find((m) => m.id === f.recipeId) ?? state.meals.find((m) => m.id === f.meal?.id || m.title === f.meal?.title) : null;
      const sig = r ? recipeSig(r) : undefined;
      // DT214 v2 (0.3.53): the answer closes the cook: the strip goes, the card keeps it all
      setState((s) => ({ ...s, ...(s.cook?.cardId === id ? { cook: undefined } : {}), feedback: s.feedback.map((x) => (x.id === id ? { ...touched(x), carry: { how, at: new Date().toISOString(), ...(moment ? { moment } : {}), ...(sig ? { sig } : {}) } } : x)) }));
    },
    shareCard: (id: string, reason: "look" | "ok" | "help") => {
      setState((s) => ({ ...s, feedback: s.feedback.map((f) => (f.id === id ? { ...touched(f), shared: { reason, at: new Date().toISOString() } } : f)) }));
      notify(w("app.sharedWith", { coach: coachLabel(profile.coachName) }));
    },
    user, cloudEnabled, cloudStatus, profile: shownProf,
    joinCoach: async (code: string) => { if (!user) return; try { const { clientName: given, ...r } = await joinCoach(user.uid, code); setProfile((p) => ({ ...p, ...r })); /* B141: the name from the invite, when this phone has none */ if (given && !clientName.trim()) { storeClientName(given); setClientNameState(given); } notify(w("app.youreWith", { coach: r.coachName })); } catch (e: any) { setError(e.message); } },
    leaveCoach: async () => { if (!user) return; try { await leaveCoach(user.uid); setProfile((p) => ({ ...p, coachId: undefined, coachName: undefined, coachEmail: undefined, coachPhoto: undefined, joinedAt: undefined })); } catch (e: any) { setError(e.message); } },
    // DT168 (0.3.10): sign-out clears the phone, so nothing of this person stays for the next one to sign in. First everything
    // is saved: the record, the foods, recipes and cards, the photos. If anything isn't, the phone is not cleared unless the
    // person says so (force), knowing what isn't saved goes with it.
    signOut: async (force?: boolean) => {
      if (!force) {
        const saved = await (async () => {
          if (!user || !cloudLoaded.current || localMode.current) return false;
          try { await withTimeout(saveCloud(user.uid, { ...blockOf(stateRef.current), goal: getGoal(), clientName, personal: getPersonal(), region: getRegion(), goalLog: getGoalLog(), safety: getSafety(), goneFoods: getGone(), days: daysOut(), measured: measuredOut(), activity: activityOut(), updatedAt: new Date().toISOString() }), 10000); } catch { return false; }
          const wait = async (busy: () => boolean) => { for (let n = 0; n < 150 && busy(); n++) await new Promise((r) => setTimeout(r, 100)); return !busy(); };
          if (!(await wait(() => recRef.current.running))) return false;
          await syncRecords(false);
          if (!(await wait(() => recRef.current.running))) return false;
          const r = recRef.current;
          if (r.pulled) { const c = recordChanges(stateRef.current, r.known, new Date().toISOString(), r.pulled); if (c.ups.length || c.dels.length) return false; }
          // DT387 (AC8): the plan too
          if (!(await wait(() => planRef.current.running))) return false;
          await syncPlan(false);
          if (planLeft()) return false;
          await syncFiles();
          if (!(await wait(() => filesRef.current.running))) return false;
          const fr = filesRef.current;
          if (fr.ready) for (const [k, v] of photosOf(stateRef.current)) if (fr.up.get(k) !== sig(v)) return false;
          return true;
        })();
        if (!saved) return false;
      }
      recRef.current.uid = ""; // B189: no report from a phone that is being cleared
      clearKept(); try { localStorage.clear(); sessionStorage.clear(); await storeClear(); } catch { /* cleared what could be */ }
      if (idleRef.current) setIdleOut();   // DT196: the sign-in page says why, once
      await signOutCloud(); cloudLoaded.current = false; location.reload();
      return true;
    },
    safety, ai,
    declareSafety: (patch, record = false) => { updateSafety((x) => { let next = { ...x, ...patch }; const now = new Date().toISOString(); for (const sid of next.situations) if (!x.situations.includes(sid)) next.flags = [...next.flags, { situation: sid, at: now, source: "door" as const }]; if (record) next = recordDeclaration(next, next.situations, next.allergies, new Date(), Boolean(next.none)); return next; }); },
    flagFromModel: (situation) => { updateSafety((x) => addFlag(x, situation, "model")); log("safety_flag", { situation, source: "model" }); },
    exportMyData: async () => {
      // everything: the profile, the goal and its history, the foods with their photos, the cards, the recipes, and what the account holds
      let cloud: any = null, server: any = null;
      if (user) { try { cloud = await exportAccount(user.uid); } catch (e: any) { cloud = { error: explainCloudError(e) }; } }
      // DT169 (0.3.11): what only the server reads: shared and published recipes, requests, counted events, the photo files
      if (user) { try { server = (await api("/api/export", {})).server; } catch (e: any) { server = { error: e?.message ?? "not reached" }; } }
      // the photo files themselves, downloaded by this phone, up to about 40 MB; past that, their names
      let photoFiles: Record<string, string> = {}, notIncluded: string[] = [];
      if (user) { try { let size = 0; for (const n of await listPhotoFiles(user.uid)) { if (size > 40e6) { notIncluded.push(n); continue; } const d = await downloadPhoto(user.uid, n); size += d.length; photoFiles[n] = d; } } catch (e: any) { notIncluded = [`not reached: ${e?.message ?? "error"}`]; } }
      const data = { exportedAt: new Date().toISOString(), name: clientName, personal: getPersonal(), region: getRegion(), safety: getSafety(), goal: getGoal(), goalLog: getGoalLog(), foods: state.foods, cards: state.feedback, items: state.items, myRecipes: state.meals, recipes: inbox, preferences: state.preferences, account: cloud, fromServer: server, photoFiles, photoFilesNotIncluded: notIncluded };
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
      const a = document.createElement("a"); a.href = url; a.download = `chef-mealan-my-data-${new Date().toISOString().slice(0, 10)}.json`; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      log("data_export", {});
    },
    deleteSteps,
    review,
    coachLabel: coachLabel(profile.coachName),
    // what was kept on purpose goes to Coach Milan; with nothing kept, an open request closes
    sendReview: async (kept: ReviewFinding[], summary: string, reply?: string) => {
      if (!user || !profile.coachId) return;
      try {
        if (kept.length || reply) { await askReview(user.uid, kept, summary, reply); setReview({ status: "waiting", kept, summary, reply, at: new Date().toISOString() }); }
        else if (review && review.status !== "closed") { await closeReview(user.uid); setReview({ status: "closed", at: new Date().toISOString() }); }
      } catch (e: any) { setError(explainCloudError(e)); }
    },
    answerClientReview: async (clientUid: string, status: "approved" | "change", note: string, prev: NumbersReview) => {
      try { await answerReview(clientUid, status, note, coachLabel(user?.name), prev); notify(status === "approved" ? w("app.approved") : w("app.sentWithYourNote")); } catch (e: any) { setError(explainCloudError(e)); }
    },
    confirmClientAi: async (clientUid: string, on: boolean) => {
      if (!user) return;
      if (on) await confirmClientAi(clientUid, user.uid); else await clearClientAi(clientUid);
      notify(on ? w("app.chefMealanSChatIs") : w("app.chefMealanSChatIs2"));
    },
    // Delete my account (7 October 2026): the server runs the steps in a safe order and says which were done. From the
    // first tap this phone writes nothing to the account. Once the record is gone the phone is cleared and signed out,
    // whatever happened to the last step; if nothing was deleted, the phone keeps everything and saving goes on.
    deleteAccount: async () => {
      const clearPhone = async () => { localStorage.clear(); sessionStorage.clear(); await storeClear(); try { await signOutCloud(); } catch {} };
      // DT178 (0.3.21): the Chef Mealan calendar goes first, while this tap still counts as a tap for Google's window
      const cal = personal.calendar;
      if (cal?.id) { try { const t = await askToken(); if (t) await dropCalendar(t, cal.id); } catch { /* the account still goes; the calendar stays in Google */ } }
      pauseAccountWrites(true);
      setDeleteSteps(w("app.removingAll"));
      let r: { ok?: boolean; dataGone?: boolean; message?: string; error?: string } | null = null;
      try {
        const res = await fetch("/api/account/delete", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}", signal: AbortSignal.timeout(65000) });
        r = await res.json().catch(() => null);
        // DT259e: the server wants a fresh check that it is you; nothing was deleted
        if (res.status === 403 && (r as any)?.code === "recent") { setDeleteSteps(""); pauseAccountWrites(false); throw new Error(w("delete.again")); }
      } catch (e) { if ((e as Error)?.message === w("delete.again")) throw e; r = null; }
      setDeleteSteps("");
      if (!r || (r.ok === undefined && r.dataGone === undefined)) {
        // no answer: the delete may or may not have run; the phone's copy goes, so it can't come back, and the account decides
        log("account_delete", { result: "unknown" });
        await clearPhone();
        setError(r?.error ? `${r.error} ${w("app.nothingKeptSignIn")}` : w("app.theDeleteDidnTAnswer"));
        setTimeout(() => location.reload(), 5000);
        return;
      }
      log("account_delete", { result: r.ok ? "done" : r.dataGone ? "data gone" : "stopped" });
      if (r.ok) { await clearPhone(); location.reload(); return; }
      if (r.dataGone) {
        await clearPhone();
        setError(r.message || w("app.yourDataIsDeleted"));
        setTimeout(() => location.reload(), 6000);
        return;
      }
      pauseAccountWrites(false);
      setError(r.message || w("app.nothingWasDeletedTryAgain"));
    },
    // 0.2.119 (Tester 2): Reset left fat and carbs, your own days and a waiting goal, so the old numbers came back. All of it goes
    resetGoal: () => {
      clearGoal();
      setState((s) => ({ ...s, goals: { ...s.goals, calories: null, protein: null, fats: null, carbs: null } }));
      const { ownDays, nextGoal, kept, ...rest } = getPersonal(); void ownDays; void nextGoal; void kept;
      storePersonal(rest); setPersonalState(rest);
      setGoalState(null); setGoalOpen(true);
    },
    mealanCard: (
      <Mealan
        items={state.items}
        portion={state.portion}
        goals={state.goals}
        title={state.title}
      />
    ),
  };
  // DT377 (0.4.11): the dot for a plate with foods in no meal stands on Plate (AC10)
  const plateDot = draftWaits(state.rb ? { items: state.rb.plate.items ?? [], plannedAt: state.rb.plate.plannedAt } : state, !!recordNow && !state.rb);
  // DT377 AC3, AC4: a tap on Chef is the round button's rule of 0.4.2: on the Plate with foods (or the Plate open to build),
  // his suggestions for this plate; anywhere else the conversation over the page, with that page's suggestions. A second tap
  // closes the conversation where it opened.
  const tapChef = () => {
    if (talkOpen) { setTalkOpen(false); return; }
    if (!menuSection && tab === "journey" && (step === "in" || step === "recipe") && (state.items.length > 0 || step === "in")) { setMealanAsk((n) => n + 1); return; }
    setTalkAsk(null); setTalkOpen(true);
  };
  // DT377 AC7, AC9: what each tile of the two hold menus opens
  const camAt = (m: CamMode) => {
    // DT309: the camera opens in the chosen mode, as the Plate's camera: what it reads lands on the plate. Closing it without
    // a photo or a scan brings you back to where you held the button.
    camBack.current = tab === "journey" && !menuSection ? null : tab;
    setTalkOpen(false); setMenuSection(null); setTab("journey"); setMode(m); setCamera(true);
  };
  // DT378 (0.4.13, board Stories331): the installed app's icon offers Plate (/plate), Barcode (/today?camera=barcode) and Chef
  // (/today?chef). Read at the first render, before the app rewrites its address; acted on once; the address is cleaned so
  // Back and a reload do not open them again.
  const shortcut = useRef<"barcode" | "chef" | null | undefined>(undefined);
  if (shortcut.current === undefined) {
    const q = typeof location !== "undefined" ? new URLSearchParams(location.search) : new URLSearchParams();
    shortcut.current = q.get("camera") === "barcode" ? "barcode" : q.has("chef") ? "chef" : null;
  }
  useEffect(() => {
    const sc = shortcut.current; if (!sc) return;
    shortcut.current = null;
    const q = new URLSearchParams(location.search); q.delete("camera"); q.delete("chef");
    history.replaceState(history.state, "", location.pathname + (q.toString() ? "?" + q : ""));
    if (sc === "barcode") camAt("barcode");
    else { setTalkAsk(null); setTalkOpen(true); }
  });
  const plateTiles = [
    { id: "barcode", icon: CAM_ICON.barcode, label: w("camera.modeBarcode"), pick: () => { setHoldMenu(null); camAt("barcode"); } },
    { id: "label", icon: CAM_ICON.label, label: w("camera.modeLabel"), pick: () => { setHoldMenu(null); camAt("label"); } },
    { id: "new", icon: <Plus size={24} aria-hidden="true" />, label: w("plate.newPlate"), pick: () => { setHoldMenu(null); newPlate(); } },
  ];
  const chefTiles = [
    { id: "now", icon: <Utensils size={24} aria-hidden="true" />, label: w("chef.whatNow"), pick: () => { setHoldMenu(null); setMenuSection(null); setTalkOpen(false); setTab("journey"); setMealanAsk((n) => n + 1); } },
    { id: "left", icon: <PieChart size={24} aria-hidden="true" />, label: w("out.whatSLeftToday"), pick: () => { setHoldMenu(null); setTalkAsk({ q: w("out.whatSLeftToday") }); setTalkOpen(true); } },
    // the line ends with › where it is a link (the Chef's sheet of 0.4.3); a tile shows the words without it
    { id: "howto", icon: <Lightbulb size={24} aria-hidden="true" />, label: w("chef.showMeHow").replace(/\s*›\s*$/, ""), pick: () => { setHoldMenu(null); setTalkOpen(false); setMenuSection("howto"); } },
  ];
  const NAV: { id: Tab; label: string; icon: ReactNode }[] = [
    // the bar (0.2.0, canvas X0 and H, 11 October 2026): Today eats and counts, Plan decides, Plate makes, Recipes keeps; Me and Foods in the top menu
    // 0.2.121: a client sees how many things from the coach wait on Today (notes without Got it, recipes sent)
    { id: "home", label: w("tab.today"), icon: <span className="nav-icon"><Home size={20} />{shownProf.role !== "coach" && fromCoach > 0 && <span className="badge">{fromCoach}</span>}</span> },
    { id: "plan", label: w("tab.plan"), icon: <CalendarDays size={20} /> },
    // DT377 (0.4.11, board Stories329; model 3.2, R8): Plate in the middle again, one tap, with its icon of 0.4.2 and the dot
    // of a plate that waits; Chef is the sixth item, on the right, with the hat. The same six for everyone.
    { id: "journey" as Tab, label: w("tab.plate"), icon: <span className="nav-icon plate-nav"><PlateIcon />{plateDot && <span className="chef-dot" aria-label={w("chef.draftWaits")} />}</span> },
    { id: "recipes", label: w("tab.recipes"), icon: <ChefHat size={20} /> },
    // DT188: Explorer is the fifth tab, for everyone; Foods and Me stay in the menu
    { id: "explorer", label: w("tab.explorer"), icon: <Microscope size={20} /> },
    // DT377: a coach's Clients (DT210) left the bottom menu: it is the first row of the menu ☰, and the ☰ button carries the count
  ];
  // DT210: no more My day and My clients; a client is seen on their page in Clients
  const clientsView = false;
  const TITLES: Record<Tab, string> = {
    // 0.3.85 (Coach Milan 4 November 15:04, Go): the header says what the bar says, in the chosen language
    home: w("tab.today"),
    journey: w("tab.plate"),
    plan: w("tab.plan"),
    recipes: w("tab.recipes"),
    me: w("menu.me"),
    clients: w("tab.clients"),
    meal: w("meal.meal"),
    chef: w("cookmode.cmdChef"),
    foods: w("menu.foods"),
    notes: w("tab.recipes"),
    more: w("app.more"),
    explorer: w("tab.explorer"),
    builder: w("rbuild.title"),
  };
  if (!authReady) return <Starting onLocal={null} />;
  // the legal pages are public: /impressum, /privacy, /disclaimer, /about, signed in or not
  // the recipe pages (canvas R1, R2, R6): open to everyone; a signed-in member also gets their amounts
  if (pagePath === "/recipes" || /^\/r\/[a-z0-9-]+\/?$/.test(pagePath)) {
    const isMember = Boolean(user && profileReady && (profile.role === "coach" || profile.coachId) && safety.adultAt);
    const tools: MemberTools | null = isMember ? {
      mixFor: screenProps.mixFor,
      takeMix: (f, m) => { screenProps.takeMix(f, m); goApp("journey"); },
      putAlone: (f, g) => { setState((s) => ({ ...s, items: [...s.items, { id: uid(), food: f, grams: g, locked: false }], portion: null })); setStep("in"); goApp("journey"); notify(w("app.onYourPlate", { name: f.name })); },
      addRecipe: (m) => { setState((s) => ({ ...s, meals: [m, ...s.meals] })); goApp("recipes"); notify(w("app.inYourRecipes", { title: m.title })); },
      momentName: momentOf(moment).name, goalName: goal ? goalName(goal.band) : w("app.yourGoal"),
      mealKcal: todayKcal === null ? null : Math.round(todayKcal * momentKcalShare(moment)),
    } : null;
    return pagePath === "/recipes" ? <RecipesPage member={isMember} /> : <RecipePage slug={pagePath.split("/")[2]} member={tools} />;
  }
  // DT177 (0.3.20, board Stories125): the kitchen screen, chefmealan.com/cook: no sign-in, a code joins it to a cooking phone
  if (/^\/cook\/?$/.test(window.location.pathname)) return <KitchenScreen />;
  // /built, How Chef Mealan is built (board B): public, signed in or not
  if (/^\/built\/?$/.test(window.location.pathname)) return <BuiltScreen />;
  // BP70: a book's page, chefmealan.com/worthy-numbers: public, signed in or not
  { const book = bookOfPath(window.location.pathname); if (book) return <BookScreen slug={book} signedIn={!cloudEnabled || Boolean(user)} />; }
  { const legal = legalPageFromPath(window.location.pathname); if (legal) return <LegalScreen page={legal} back={() => { window.history.replaceState(null, "", "/"); window.location.reload(); }} />; }
  if (cloudEnabled && !user) return <LandingScreen />;
  // HP3 (0.3.42): local runs have no sign-in; ?home shows the home page there, so a walkthrough can check it (never on the site)
  if (!cloudEnabled && new URLSearchParams(window.location.search).has("home")) return <LandingScreen />;
  if (cloudEnabled && user && !profileReady) return <Starting onLocal={() => { localMode.current = true; setProfileReady(true); }} />;
  // Release A: Chef Mealan is for adults. Nothing opens, and nothing reaches the AI, before the welcome tap (canvas R1).
  if (!safety.adultAt) {
    const first = String((user as any)?.displayName || clientName || "").trim().split(/\s+/)[0] || "";
    return <Welcome name={first} onConfirm={() => { updateSafety((x) => ({ ...x, adultAt: new Date().toISOString() })); log("adult_confirmed", {}); }} onSignOut={cloudEnabled && user ? screenProps.signOut : null} />;
  }
  if (cloudEnabled && user && profile.role !== "coach" && !profile.coachId)
    return <div className="app-shell"><main><PilotGate {...screenProps} /></main></div>;
  // a birth year under 18, at setup or later: the reason is the AI; correct the year or delete the account (canvas R2)
  if (ai.blocked)
    return (
      <div className="app-shell">
        {menuSection
          ? <main><MenuScreen {...screenProps} section={menuSection} from={menuFrom} setSection={(s, up) => { setMenuFrom(null); setMenuSection(s, up); }} under={menuTrail.length > 1 ? menuTrail[menuTrail.length - 2] : null} close={() => { setMenuFrom(null); setMenuSection(null); }} /></main>
          : <AdultOnly onCorrect={() => screenProps.openMenu("profile")} onDelete={cloudEnabled && user ? screenProps.deleteAccount : null} email={user?.email} />}
      </div>
    );
  if (goalOpen)
    return (
      <div className="app-shell"><main><GoalScreen {...screenProps} fromMe={Boolean(getGoal())} onDone={() => { setGoalState(getGoal()); setGoalOpen(false); }} onLater={() => { setGoalOpen(false); if (getGoal()) { setTab("me"); setMenuSection("goal"); } }} /></main></div>
    );
  return (
    <div className="app-shell">
      {/* the layers before the tab keeper: a menu row that changes the tab (Foods, 0.2.0) drops its layer first, and the tab's address is pushed once that step back has settled */}
      {backReady && menuTrail.map((m, i) => <MenuBack key={`${i}-${m}`} open path={MENU_PATH[m]} close={() => { setMenuFrom(null); setMenuTrail((t) => t.slice(0, i)); }} />)}
      <MenuBack open={talkOpen} close={() => setTalkOpen(false)} />
      <BackKeeper tab={tab} setTab={(t) => { const r = backToPage.current; backToPage.current = null; setTab(t); if (r) screenProps.openMenu(r.section, r.from ?? undefined); }} onReady={() => setBackReady(true)} />
      <Opened />
      {/* DT167 (0.3.9): what the coach sees of the profile, kept up to date from this phone */}
      {user && profile.coachId && <SharePublisher {...screenProps} />}
      <header className="topbar">
        <button className="brand" onClick={() => { setMenuSection(null); setTalkOpen(false); setFilling(null); setTab("home"); }} aria-label={w("app.brandToday")}>
          <Mark size={28} color="var(--brand)" />
        </button>
        <h1>{menuSection ? (ME_PAGES.includes(menuSection) ? w("menu.me") : w("app.menu")) : TITLES[tab]}</h1>
        {/* DT232 (0.3.72): while the app is viewed as Coach or User, the header says so and leads back, on every page */}
        {/* DT364 A (0.3.218, board Stories320.8, Coach Milan 4 December 2026): the title line holds where you are, Draft or Saved, and the menu; Your daily reference moved into the menu, under Me */}
        {view !== "me" && <button className="ref view-as" onClick={() => setViewAs("me")}>{w("app.viewAsBack", { who: viewWord(view) })}</button>}
        {/* DT377 AC11: for a coach the ☰ button carries the count of what waits on Clients, which is the menu's first row */}
        {/* DT401 (0.4.28, product model 3.14): + New, left of the menu: an empty Plate; the meal I left is in Recipes */}
        {!menuSection && tab === "journey" && view === "me" && !state.cook?.inView && !state.aside && <button type="button" className="pill pill-small plate-new" aria-label={w("plate.newPlate")} onClick={newPlate}>{w("plate.newShort")}</button>}
        <button className="icon menu-button" style={{ marginLeft: "auto" }} aria-label={w("app.menu")} onClick={() => setMenuSection(menuSection ? null : "list")}><span className="nav-icon"><Menu size={22} />{screenProps.isCoach && newShared > 0 && <span className="badge menu-badge">{newShared}</span>}</span></button>
      </header>
      <main>
        {/* B182 (0.4.8, board Stories326): the words and the ✕ on the first row, the ✕ in the top right corner; a next step
            alone on its own row, on the right */}
        {error && (
          <div className="notice toast" role="alert">
            <span className="toast-words">{error}</span>
            <button
              className="icon toast-x"
              aria-label={w("app.dismissError")}
              onClick={() => { setError(""); setLabelAsk(null); }}
            >
              <X size={16} />
            </button>
            {labelAsk && labelAsk.said === error && (
              <button type="button" className="pill pill-small pill-primary toast-act" onClick={() => { const c = labelAsk.code; setError(""); setLabelAsk(null); setKeptCode(c); setMode("label"); setCamera(true); }}>{w("barcode.photographLabel")}</button>
            )}
          </div>
        )}
        {message && (
          <div className="success toast" role="status">
            {message}
            <button
              className="icon"
              aria-label={w("app.dismissMessage")}
              onClick={() => setMessage("")}
            >
              <X size={16} />
            </button>
          </div>
        )}
        {/* DT176 (0.3.19): while Travel mode is on, the banner on every tab, with Turn off */}
        {!talkOpen && !(menuSection === "me" || (!menuSection && tab === "me")) && <TravelBanner p={screenProps} />}
        {/* DT178 (0.3.21, board Stories126): the plan goes across to the Chef Mealan calendar while a token is held */}
        <CalendarSync p={screenProps} />
        {/* Chef Mealan opens over a menu page too, and closing it comes back to the page (0.2.7+r2: the button vanished there) */}
        {menuSection && <div style={{ display: talkOpen ? "none" : "contents" }}><MenuScreen {...screenProps} section={menuSection} from={menuFrom} setSection={(s, up) => { setMenuFrom(null); setMenuSection(s, up); }} under={menuTrail.length > 1 ? menuTrail[menuTrail.length - 2] : null} close={() => { setMenuFrom(null); setMenuSection(null); }} /></div>}
        {!menuSection && !talkOpen && !clientsView && tab === "home" && <HomeScreen {...screenProps} />}
        {!menuSection && !talkOpen && tab === "journey" && !state.rb && <JourneyScreen key={plateKey} {...screenProps} />}
        {/* DT385 (0.4.20, board Stories340): Recipe builder, a screen of its own in Recipes. The Plate's parts on the recipe's own
            plate; nothing of my plate's meal, slot or plan reaches it */}
        {!menuSection && !talkOpen && tab === "builder" && !!state.rb && <JourneyScreen key={`rb${rbKey}`} {...screenProps} pick={null} filling={null} plateRecipeId={null} recordNow={null} />}
        {!menuSection && !talkOpen && tab === "explorer" && <div className="explorer-tab">{/* 0.3.58 (Coach Milan 2 November 18:30): no cook strip on Explorer */}<ExplorerScreen {...screenProps} /></div>}
        {talkOpen && <div className="talk-overlay"><OutScreen {...screenProps} tab={tab} ask={talkAsk} clearAsk={() => setTalkAsk(null)} turns={talkTurns} setTurns={(f) => setTalkTurns(f)} close={() => setTalkOpen(false)} toPlate={() => { setTalkOpen(false); setMenuSection(null); setStep("in"); setTab("journey"); }} /></div>}
        {/* DT370 (0.4.3): no round button; Chef in the bottom menu opens every start (What should I eat now?, Ask Chef Mealan) */}
        {!menuSection && !talkOpen && tab === "me" && <MeScreen {...screenProps} />}
        {!menuSection && !talkOpen && tab === "clients" && <ClientsScreen {...screenProps} />}
        {!menuSection && !talkOpen && tab === "meal" && <MealScreen {...screenProps} />}
        {!menuSection && !talkOpen && tab === "chef" && <ChefScreen {...screenProps} />}
        {!menuSection && !talkOpen && tab === "foods" && <FoodsScreen {...screenProps} />}
        {!menuSection && !talkOpen && !clientsView && tab === "recipes" && <RecipesScreen {...screenProps} />}
        {!menuSection && !talkOpen && !clientsView && tab === "plan" && <PlanScreen {...screenProps} />}
        <input
          ref={importRef}
          type="file"
          accept="application/json"
          hidden
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            try {
              if (f.size > 5_000_000) throw new Error(w("app.backupTooLarge"));
              const data = parseState(await f.text());
              setState(data);
              notify(w("app.backupImported"));
            } catch (err: any) {
              setError(err.message);
            }
            e.target.value = "";
          }}
        />
      </main>
      <nav className="bottom-nav six" aria-label={w("app.screens")}>
        {NAV.map((n) => (
          <button
            key={n.id}
            className={!talkOpen && !menuSection && (tab === n.id || (n.id === "journey" && (tab === "meal" || tab === "chef")) || (n.id === "recipes" && tab === "builder")) ? "active" : ""}
            aria-current={!talkOpen && !menuSection && tab === n.id ? "page" : undefined}
            data-nav={n.id === "journey" ? "plate" : n.id}
            {...(n.id === "journey" ? plateHold : n.id === "recipes" ? recipesHold : {})}
            onClick={() => { if ((n.id === "journey" || n.id === "recipes") && holdRef.current.fired) { holdRef.current.fired = false; return; }
              if (n.id === "recipes" && tab === "recipes") setRecipesHome((k) => k + 1); setMenuSection(null); setTalkOpen(false); if (n.id !== "journey") setFilling(null); setTab(n.id); }}
          >
            {n.icon}
            <span>{n.label}</span>
          </button>
        ))}
        <button
          className={talkOpen ? "active" : ""}
          data-nav="chef"
          aria-label={w("app.chefMealan")}
          {...chefHold}
          onClick={() => { if (holdRef.current.fired) { holdRef.current.fired = false; return; } tapChef(); }}
        >
          <span className="nav-icon chef-icon"><Mark size={18} /></span>
          <span>{w("tab.chef")}</span>
        </button>
      </nav>
      {holdMenu === "plate" && <HoldMenu nav="plate" title={w("tab.plate")} tiles={plateTiles} close={() => setHoldMenu(null)} />}
      {holdMenu === "chef" && <HoldMenu nav="chef" title={w("app.chefMealan")} tiles={chefTiles} close={() => setHoldMenu(null)} />}
      {recipeMenu && <RecipeAddMenu close={() => setRecipeMenu(false)} pick={(st) => { setRecipeMenu(false); startRecipe(st); }} />}
      {camMenu && <PlateCamMenu meal={screenProps.ai.on} close={() => setCamMenu(false)} pick={(m) => { setCamMenu(false); camAt(m); }} />}
      {camera && (
        <div className="camera-modal">
          <CameraView
            scannerMode={mode}
            onModeChange={setMode}
            onCapture={(x) => { const c = mode === "label" ? keptCode : null; setKeptCode(null); scan(x, false, c ?? undefined); }}
            keptCode={keptCode}
            meal={screenProps.ai.on}
            onMeal={(image, at, more, saved) => {
              setCamera(false);
              // DT305 (0.3.151, board Stories230): every photo of a meal waits on the photo screen before the read, a photo you
              // take now too: the box for what Chef Mealan should know is there, and Read the plate reads
              setPhotoAsk(at ? { image, at, ...(saved ? { saved: true } : {}) } : { image, at: new Date().toISOString(), taken: true, ...(more?.length ? { more } : {}) }); setStep("in"); setMenuSection(null); setMenuFrom(null); setTalkOpen(false); setTab("journey");
            }}
            processGroupScan={(x) => scan(x, true)}
            onBarcode={(x) => lookup(x)}
            onBarcodeWithPhotos={(c, x) => lookupWithPhotos(c, x)}
            addTo={tab === "journey" ? "plate" : "foods"}
            knownCodes={state.foods.map((f) => f.barcode).filter((x): x is string => Boolean(x))}
            onCancel={() => { setCamera(false); setKeptCode(null); const b = camBack.current; camBack.current = null; if (b) setTab(b); }}
            onOpenCart={() => {
              camBack.current = null;
              setCamera(false);
              setStep("in");
              setTab("journey");
            }}
            cartCount={state.items.length}
          />
        </div>
      )}
      {where && !edit && <WhereSheet {...screenProps} food={where} close={() => setWhere(null)} />}
      {edit && (
        <LabelCheck
          key={edit.id}
          food={edit}
          image={image}
          images={imageSet}
          dbPhotos={dbPhotos}
          library={state.foods}
          close={() => { setEdit(null); setImageSet([]); setDbPhotos([]); setEditFrom(""); setEditTitle(""); }}
          save={saveFood}
          mixFor={screenProps.mixFor}
          onMix={screenProps.takeMix}
          onAsk={screenProps.askAboutMix}
          target={pdRef}
          day={{ kcal: todayKcal, eaten: screenProps.eatenTodayKcal, name: screenProps.dayName, type: day.type ?? "passive", weightKg: personal.weightKg ?? null }}
          allergies={safety.allergies}
          region={region}
          addTo={tab === "journey" ? "plate" : "foods"}
          fromSearch={editFrom}
          onLookup={(c) => { setBarcode(c); setEdit(null); lookup(c); }}
          titleAs={editTitle || undefined}
          momentName={momentOf(moment).name}
        />
      )}{" "}
      {goalsOpen && (
        <GoalsEditor
          goals={state.goals}
          close={() => setGoalsOpen(false)}
          save={(g) => {
            nextSource.current = "exact";
            { const cur = getGoal(); if (cur) { saveGoal({ ...cur, source: "exact", method: undefined, setAt: new Date().toISOString() }); setGoalState(getGoal()); } }
            setState((s) => ({ ...s, goals: g }));
            setGoalsOpen(false);
            notify(w("app.referenceSaved"));
          }}
        />
      )}
      {accessOpen && (
        <Modal title={w("app.pilotServerAccess")} close={() => setAccessOpen(false)}>
          <p>
            {w("app.accessKeyWhy")}
          </p>
          <label>
            {w("app.accessKey")}
            <input
              type="password"
              value={access}
              onChange={(e) => setAccess(e.target.value)}
            />
          </label>
          <button
            className="primary"
            onClick={() => {
              sessionStorage.setItem("platemate-access", access);
              setAccessOpen(false);
              notify(w("app.accessKeySaved"));
            }}
          >
            {w("app.saveAccessKey")}
          </button>
        </Modal>
      )}
      {reviewMeal && (
        <Modal
          title={w("app.feedbackTitle", { title: reviewMeal.title })}
          close={() => setReviewMeal(null)}
        >
          <label>
            {w("app.whatHappened")}
            <select
              value={feedback.status}
              onChange={(e) =>
                setFeedback({
                  ...feedback,
                  status: e.target.value as Feedback["status"],
                })
              }
            >
              <option value="prepared">{w("app.prepared")}</option>
              <option value="eaten">{w("app.eaten")}</option>
              <option value="not-used">{w("app.notUsed")}</option>
            </select>
          </label>
          <label>
            {w("app.taste")}
            <textarea
              value={feedback.taste}
              onChange={(e) =>
                setFeedback({ ...feedback, taste: e.target.value })
              }
              placeholder={w("app.tooSourJustRightWhat")}
            />
          </label>
          <label>
            {w("app.portionPracticalNotes")}
            <textarea
              value={feedback.notes}
              onChange={(e) =>
                setFeedback({ ...feedback, notes: e.target.value })
              }
            />
          </label>
          <button
            className="primary"
            onClick={() => {
              setState((s) => ({
                ...s,
                feedback: [
                  {
                    id: uid(),
                    meal: structuredClone(reviewMeal),
                    ...feedback,
                    createdAt: new Date().toISOString(),
                  },
                  ...s.feedback,
                ],
              }));
              log("feedback", { status: feedback.status });
              setReviewMeal(null);
              notify(w("app.feedbackSaved"));
            }}
          >
            {w("app.saveFeedback")}
          </button>
        </Modal>
      )}
      {busy && (
        <div className="busy" role="status">
          <div className="spinner" />
          <h3>{busy}</h3>
          <button
            className="subtle"
            onClick={() => {
              runRef.current++;
              setBusy("");
            }}
          >
            {w("app.dismiss")}
          </button>
        </div>
      )}
    </div>
  );
}
