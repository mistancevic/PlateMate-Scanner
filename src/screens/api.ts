import type { Dispatch, SetStateAction, ReactNode, RefObject } from "react";
import type { Food, Ingredient, Meal, PilotState, Feedback } from "../pilot";
import type { ScannerMode } from "../types";

export type Tab = "home" | "journey" | "plan" | "me" | "clients" | "meal" | "chef" | "foods" | "recipes" | "notes" | "more" | "explorer" | "builder";
// DT285 (0.3.139): the same photo already a meal of that day: Update that meal, or Keep both
// B167 (0.3.191): kind slot asks about a meal of the day already eaten, not about the same photo
export type SameAsk = { earlier: import("../pilot").Feedback; update: () => void; both: () => void; kind?: "slot" };
// B146 (0.3.152): holds is what a photo read, as a list in words; with it the question shows as a screen of its own
// DT379 (0.4.14): only a photo whose foods are on the plate already asks (B152); everything else starts a plate of its own or
// joins mine, with no question (src/onePlate.ts)
export type PlateAsk = { kind: "photo"; dish?: string; image?: string; holds?: string; apply: (how: "add" | "new" | "photo") => void;
  // B152 (0.3.216, board Stories318): the photo's foods that are on the plate already. all: every one; fresh: the new ones in
  // words (mixed salad), freshN how many; sameN: how many are the same; kcal against of: the photo against the plate, n portions
  same?: { all: boolean; fresh: string; freshN: number; sameN: number; kcal: number; of: number; n: number | null };
  // 0.3.157 (DT308.12f): Back returns to where the question came from (the photo screen), with nothing changed
  back?: () => void };
export type MenuSection = "list" | "me" | "profile" | "goal" | "life" | "week" | "shop" | "coach" | "summary" | "account" | "support" | "about" | "evals" | "metrics" | "costs" | "share" | "explorer" | "calendar" | "admin" | "settings" | "voice" | "dev" | "language" | "delete" | "howto" | "bin" | "owner" | "deploy" | "health" | "translations";
// the slot a plate is made for (0.2.2): the date, the slot and its name and time, for the line on the Plate
// mode: "plan" fills the slot on Put it in; "eat" (from Today) records the meal for the slot on Save
// by "line" (0.3.157): the meal was set with the Plate's pencil, not opened from Plan; the plate then ends with What do you do with it?
export type Filling = { date: string; slotId: string; name: string; time: string; dayName: string; mealId?: string; mode?: "plan" | "eat"; by?: "line" };
export type Step = "in" | "recipe" | "make" | "made" | "after";

export interface AppApi {
  state: PilotState;
  setState: Dispatch<SetStateAction<PilotState>>;
  setTab: (t: Tab) => void;
  // DT207e (0.3.48): a tab opened by a link on a page of Me; Back from it comes back to that page
  tabFromPage: (t: Tab) => void;
  foodsView: "foods" | "recipes";
  setFoodsView: (v: "foods" | "recipes") => void;
  setCamera: (v: boolean) => void;
  setMode: (m: ScannerMode) => void;
  blank: (name?: string, brand?: string, from?: string, barcode?: string) => void;
  setEditFrom: (from: string) => void;
  review: import("../cloud").NumbersReview | null;
  coachLabel: string;
  sendReview: (kept: import("../cloud").ReviewFinding[], summary: string, reply?: string) => Promise<void>;
  answerClientReview: (clientUid: string, status: "approved" | "change", note: string, prev: import("../cloud").NumbersReview) => Promise<void>;
  addFromDatabase: (code: string) => void;
  searchDatabase: (q: string) => Promise<DbProduct[]>;
  peekBarcode: (code: string) => Promise<DbProduct | null>;
  // DT115 (0.2.97): the members' catalogue
  lookAtPhoto: (image: string) => Promise<{ vessel: import("../mealPhoto").Vessel; course: import("../served").Dish } | null>;
  // DT307.1 (0.3.163, board DT307): Back to the camera from the photo screen (the photo is not kept); Back to the photo from
  // the read (the photo screen again, with the photos and the words, and the read's foods leave the Plate)
  backToCamera: () => void;
  backToPhoto: () => void;
  readMealPhoto: (image: string, x?: { at?: string; who?: "ate" | "now" | "idea"; replace?: boolean; more?: string[]; note?: string; served?: { mine: boolean; visit?: string }; share?: "whole" | "portion"; eat?: number; dish?: import("../served").Dish; title?: string; told?: boolean }) => Promise<boolean>;
  // DT268 (0.3.118): Served plates
  keepServed: (next: import("../served").Served) => void;
  servedPatch: (id: string, patch: Partial<Pick<import("../served").Served, "name" | "dish" | "mine">>) => void;
  servedRemove: (id: string) => void;
  servedNote: (visit: string, note: string) => void;
  servedAte: (ids: string[], slot: { date: string; slotId: string; name: string; time: string }, at: string, same?: "both" | Feedback) => boolean | void;
  servedToPlate: (id: string) => void;
  // DT268 step 3 (0.3.120): the menu of a visit
  readMenu: (visit: string, image: string) => Promise<boolean>;
  pickMenuLine: (plate: string, line: number | null) => void;
  dropMenuLine: (plate: string) => void;
  ateNow: (meal: Meal, slot: Feedback["slot"] | null, x: { photo?: string | null; half?: boolean; at?: string; portions?: number; stay?: boolean; same?: "both" | Feedback; part?: number; back?: boolean; line?: string; quiet?: boolean }) => boolean | void;
  // 0.3.157 (DT308.11, board Stories242, frame j): a plate logged with Ate it has Undo on its card on Today, while you are
  // still on Today: the meal leaves Today and the plate is back on the Plate, with no meal set
  ateBack: { cardId: string } | null; undoAte: () => void;
  // DT130 (0.2.110): Photo of my meal opens the meal camera; a photo from Your photos waits on the Plate for whose and when
  mealCamera: () => void;
  // DT175 (0.3.17): the foods you said you have, landed on the Plate as estimates; false when nothing came of it
  plateFromWords: (text: string) => Promise<boolean>;
  saidRead: (text: string, x?: { orCraving?: boolean }) => Promise<SaidRead | null>;
  saidLand: (r: SaidRead) => void;
  // 0.3.159 (DT313 AC7): Chef Mealan's idea from the chat onto the Plate; a plate that has foods is asked first
  chatLand: (items: Ingredient[]) => void;
  // DT131 (0.2.113): foods waiting to land on a plate that has foods; null when nothing waits
  plateAsk: PlateAsk | null;
  // DT379 (0.4.14): what Chef Mealan sees in the photo, to check before it joins my plate; a new plate that starts at once; Put them together
  photoCheck: { items: Ingredient[]; add: (items: Ingredient[]) => void } | null;
  startNewPlate: (x: { did: import("../onePlate").Did; dish?: string; join?: Ingredient[]; kind?: import("../onePlate").KeptPlate["kind"] }) => void;
  putTogether: () => void;
  answerPlateAsk: (how: "add" | "new" | "photo" | null) => void;
  photoAsk: { image: string; at: string; taken?: boolean; more?: string[]; saved?: boolean; note?: string } | null;
  dropPhotoAsk: () => void;
  // DT219 (0.3.58, board Stories164): a read that found no foods; the Plate stays as it was and Chef Mealan says so
  photoNoFoods: boolean;
  // 0.3.62: the meal an Exploring photo left (Sunday's dinner), or null
  exploreLeft: string | null;
  dropNoFoods: () => void;
  // DT242 (0.3.96): a photo whose answer was lost twice, kept for Try again
  photoLost: { image: string } | null;
  dropPhotoLost: () => void;
  retryPhoto: () => void;
  // DT250 (0.3.99): Chef Mealan translates a recipe into the app's language, once; false when it did not work
  translateRecipe: (id: string, auto?: boolean) => Promise<boolean>;
  // DT246 (0.3.96): the meal this plate is recorded in, while it follows the Plate
  // DT393: counts the taps on the tag beside Plate, which opens Plan it
  recordNow: { cardId: string; at: string; slot: { date: string; slotId: string; name: string; time: string } | null; live?: boolean } | null;
  // B151 (0.3.171): the plate logged where the pencil set it, at that meal's time; the Plate stays on it and its changes follow
  liveLog: (meal: Meal, slot: Feedback["slot"] | null, at: string, kept?: Feedback) => void;
  // DT240 (0.3.96): a new plate came in while a cook is open
  cookOpenAsk: boolean;
  answerCookOpen: (how: "go" | "end") => void;
  // DT247 (0.3.96): a second photo soon after a meal, and a dish of the meal onto the Plate
  dishAsk: DishAsk | null;
  answerDishAsk: (how: "dessert" | "snack" | "notCounted" | null) => void;
  // DT278 (0.3.145): Don't count it, and the plates kept that way, opened from their day
  notCounted: () => void; servedGo: string | null; servedGone: () => void; openServed: (id: string) => void;
  openDish: (cardId: string) => void;
  // DT218 (0.3.58): the meal card whose last question Go on opened
  carryNow: { id: string; at: number } | null;
  // DT130: An idea kept: in Mine with the photo as its picture, at the top until made once; a slot in the plan when given
  saveIdea: (meal: Meal, photo: string | null, slot?: { date: string; slotId: string } | null) => void;
  // DT305 (0.3.151): Save in My recipes on the read: the plate as a recipe from your photo; the plate stays
  saveRead: (meal: Meal, photo: string | null) => void;
  memberFoods: (q: string) => Promise<import("../memberFoods").MemberFood[]>;
  addMemberFood: (m: import("../memberFoods").MemberFood, to?: "foods" | "plate") => void;
  add: (f: Food) => void;
  updateItem: (id: string, patch: Partial<Ingredient>) => void;
  saveMeal: () => void;
  mix: (id?: string) => boolean;
  mixWith: (items: Ingredient[], id: string) => boolean;
  step: Step;
  setStep: (s: Step) => void;
  personalize: () => Promise<void>;
  lookup: (code?: string) => Promise<void>;
  exportData: () => void;
  // DT358: what the app could not read and keeps aside on the phone; null when there is nothing to say
  // DT359 (0.3.205): the bin: what was deleted in the last 30 days, kind/id with the record
  bin: { k: string; at: string; data: any }[];
  binIt: (kind: "foods" | "recipes" | "cards", x: unknown) => void;
  binRestore: (k: string) => void;
  binPurge: (k: string) => void;
  binEmpty: () => void;
  binBack: { title: string; shots: number; photos: number } | null;
  clearBinBack: () => void;
  aside: { meals: number; recipes: number; foods: number; whole: boolean; n: number; account: boolean } | null;
  exportAside: () => void;
  okAside: () => void;
  notify: (s: string) => void;
  setError: (s: string) => void;
  setBusy: (s: string) => void;
  api: (url: string, body?: unknown) => Promise<any>;
  setImage: (s: string) => void;
  setEdit: (f: Food | null) => void;
  setGoalsOpen: (v: boolean) => void;
  setAccessOpen: (v: boolean) => void;
  setReviewMeal: (m: Meal | null) => void;
  setFeedback: (f: { status: Feedback["status"]; taste: string; notes: string }) => void;
  setAdjustId: (s: string) => void;
  adjustId: string;
  limits: { maxWeight: string; minProtein: string; maxKcal: string };
  setLimits: (l: { maxWeight: string; minProtein: string; maxKcal: string }) => void;
  options: { food: Food; items: Ingredient[]; grams: number; explanation?: string }[];
  pending: { name: string; brand: string; values?: any }[];
  setPending: Dispatch<SetStateAction<{ name: string; brand: string }[]>>;
  barcode: string;
  setBarcode: (s: string) => void;
  query: string;
  setQuery: (s: string) => void;
  busy: string;
  services: { ai: boolean; airtable: boolean } | null;
  totals: ReturnType<typeof import("../pilot").aggregate>;
  pdRef: number | null;
  dayPd: number | null;
  // the kind of plate, from Today's What's cooking? or the Plate's own row; a saved recipe keeps it
  kind: import("../pilot").PlateKind;
  setKind: (k: import("../pilot").PlateKind) => void;
  // R22 (0.2.50, board RS21): What is it? Savoury, Sweet as a DaaM (Dessert as a Meal), or Both; null: not picked, all offered
  plateTaste: import("../dishTaste").PlateTaste | null;
  setPlateTaste: (t: import("../dishTaste").PlateTaste | null) => void;
  moment: import("../moments").MomentId;
  setMoment: (m: import("../moments").MomentId) => void;
  // R11 (0.2.37): what the plate is for: null (the meal by the clock), "exploring", "snack" or "meal:<slot id>"
  pick: string | null;
  // DT137 (0.2.122): the recipe the plate was opened from, if any
  plateRecipeId: string | null;
  setPlateRecipeId: (id: string | null) => void;
  setPick: (v: string | null) => void;
  usual: import("../moments").RhythmId[];
  setUsual: (ids: import("../moments").RhythmId[]) => void;
  region: import("../moments").RegionId | null;
  setRegion: (r: import("../moments").RegionId) => void;
  travelTo: import("../moments").RegionId | null;
  inbox: import("../cloud").InboxItem[];
  takeRecipe: (item: import("../cloud").InboxItem, how: "make" | "keep") => Promise<void>;
  dismissRecipe: (item: import("../cloud").InboxItem) => Promise<void>;
  personal: import("../personal").Personal;
  setPersonal: (p: import("../personal").Personal) => void;
  // DT176 (0.3.19): Travel mode
  travel: import("../travel").Travel | null;
  setTravel: (t: import("../travel").Travel | null) => void;
  applyNumbers: (bandId: string, kcal: number, protein: number, method?: string, fats?: number, carbs?: number) => void;
  todayMacros: { kcal: number; protein: number; fats: number; carbs: number } | null;
  // the numbers of any day, for Plan (0.2.1)
  // DT135 (0.2.116): the open meal's size, in meals of three a day (1 to 3); Add's normal portion grows with it
  setMealScale?: (x: number) => void;
  // DT136 (0.2.120): foods by place (src/places.ts)
  placesActive: Set<string>;
  inPlace: (f: Food) => boolean;
  placesOn: string[];
  trip: import("../places").Trip | null;
  herePlace: string | null;
  setPlaceOn: (place: string, on: boolean, starter?: boolean) => void;
  makeHome: (place: string) => void;
  unusedOf: (place: string) => Food[];
  deleteUnused: (place: string) => void;
  setTrip: (t: import("../places").Trip | null) => void;
  setFoodPlaces: (id: string, places: string[]) => void;
  numbersFor: (date: Date) => { kcal: number; protein: number; fats: number; carbs: number } | null;
  // DT376 (0.4.12): a full meal of my day today, in kcal; null with no goal
  goalMealKcal: number | null;
  proteinRange: { min: number; max: number } | null;   // DT75: the person's protein range for a day, in g
  // 0.2.5+r20 (canvas board FX, G1b and G2): apply a goal from a date; today applies now, a later date waits on Goal
  applyGoal: (x: Omit<import("../personal").NextGoal, "from" | "at">, from: string) => void;
  // 0.2.7 (board FT): the first two weeks and the measured burn; null for anyone who sees no weigh-ins
  measured: import("../measured").Measured | null;
  formulaKcal: number | null;            // what the formula says to stay the same, the week's average
  measuredSeen: boolean;                 // the day-14 card on Today was taken away
  seeMeasured: () => void;
  useMyData: () => void;                 // opens the calculator with From your data picked
  calcFormula: import("../personal").Formula | null;
  cancelNextGoal: () => void;
  // 0.2.6 (canvas board CW, CW5 and CW6): the coach's notes, the check-in day, Got it and Reply
  coachNotes: import("../coachNotes").CoachNote[];
  checkinDay: number;
  gotNote: (at: string) => void;
  // DT188 (0.3.30): the client answers a suggestion; the coach's two views and the client chosen in My clients
  answerSuggest: (at: string, choice: "accept" | "later", reason?: string) => void;
  coachView: "day" | "clients";
  setCoachView: (v: "day" | "clients") => void;
  coachClient: string | null;
  setCoachClient: (uid: string | null) => void;
  isCoach: boolean;
  goExplorer: (t: import("../explorerTarget").ExplorerTarget) => void;
  replyToCoach: (text: string, read?: string) => void;
  // the slots' meals (0.2.2)
  planned: import("../planned").Planned;
  planRead: boolean; // DT387: the account's plan was read (or there is no account): the calendar waits for it
  renameMeal: (id: string, title: string) => void;
  renamePlate: (title: string) => void;
  // Recipes, Open (0.2.3): the recipe on the Plate with its name as the title, nothing decided yet
  openOnPlate: (meal: Meal, opts?: { cook?: boolean; from?: "plan"; slot?: Filling }) => void;
  // DT174 (0.3.16): Cook it as written: the Plate takes the recipe as it is and goes straight to Make
  cookNow: boolean;
  // DT214 (0.3.53, board Stories162): the cook. startCook makes the plate as it is the cook's; goOnCook brings you back to where
  // you left it; the rest end it one way or another. See cooking.ts.
  startCook: (x: { title: string; recipeId?: string; stage?: "make" | "eat"; steps?: number }) => void;
  // B177: a meal given on Today (Which meal was it?) goes with it: meal:<slot> or snack
  goOnCook: (pick?: string) => void;
  saveCookForLater: () => void;
  cookEaten: (cardId: string) => void;
  cookLater: () => void;
  endCook: () => void;
  cookAsked: () => void;
  setCookSteps: (n: number) => void;
  // DT212 v4 (board Stories159): Save for later, Continue, swipe to remove; Keep working on it; Clear it
  savePlate: () => void;
  continueLater: (id: string) => void;
  removeLater: (id: string) => void;
  // DT212 v4: a food scanned while cooking asks (pendingFood)
  pendingFood: Food | null;
  answerPendingFood: (how: "use" | "plate" | "keep") => void;
  useInCook: Food | null;
  doneUseInCook: () => void;
  clearCookNow: () => void;
  // after How was it (0.2.23, IM23c): open a recipe on Recipes with one line for today
  landing: { id: string; line: string; title?: string; quiet?: boolean; back?: "recipes"; from?: MealFrom; member?: true } | null;
  // R19 (0.2.47): a meal opened from Today or Plan, with the slot it is planned for
  openMeal: (id: string, from: MealFrom, member?: boolean) => void;
  clearLanding: () => void;
  // R8 (0.2.31): the recipe named by the address, /my-recipes/<id>
  openFromPath: string | null;
  clearOpenFromPath: () => void;
  // R8, choice A: counts taps on the Recipes tab while it shows; each one goes to the list
  recipesHome: number;
  landOnRecipe: (id: string, line: string, title?: string, back?: "recipes") => void;
  // R5 (0.2.42): Today opens the recipe a meal came from, with no line
  openRecipePage: (id: string) => void;
  // DT364 B (0.3.219): Edit recipe, Prep steps and a draft's card open the Plate as Recipe builder
  openBuilder: (m: import("../pilot").Meal, b: import("../plateRecipe").Builder) => void;
  // DT385 (0.4.20): Make a recipe › on the Plate (a copy of my plate in Recipe builder); Done in Recipe builder; Recipe builder is
  // what the screen shows
  makeRecipe: (name: string, chef?: Pick<Meal, "kitchen" | "byChef">, home?: { ate: boolean }) => void; doneRb: () => void; rbOn: boolean;
  prepareFromRb: () => void; deleteFromRb: () => void; rbDelete: string | null; takeRbDelete: () => void;
  // DT363 (0.4.0): a start from Add a recipe (New recipe, Screenshot, Link); Screenshot and Link wait here for Recipes, once
  startRecipe: (st: import("../components/RecipeAddMenu").RecipeStart) => void;
  recipeStart: (import("../components/RecipeAddMenu").RecipeStart & { n: number }) | null; takeRecipeStart: () => void;
  // Chef Mealan's pictures (0.2.18, board IM, IM11): the day's count, the recipe being drawn, Draw a picture
  cover: { count: { used: number; limit: number } | null; drawing: string | null; draw: (meal: Meal) => void; refresh: () => void };
  fill: (date: string, slotId: string, meal: import("../planned").PlannedMeal | null) => void;
  // B187 (0.4.19): the cross on a meal, eaten (cardId) or planned (k: which dish of it), and the end of a cook in a slot
  takeOut: (x: { date: string; slotId: string; cardId?: string | null; k?: number | null }) => void;
  cookedInSlot: (card: Feedback, slot: { date: string; slotId: string; name: string; time: string } | null, live: string | null, mine: boolean) => string;
  filling: Filling | null;
  setFilling: (f: Filling | null) => void;
  openInSlot: (date: string, slotId: string) => boolean;
  // DT401 (0.4.28): + New and its Undo; a meal of Recipes, or one I ate, on the Plate; the meal on the Plate emptied
  newPlate: () => void;
  undoNewPlate: () => void;
  openMine: (x: { meal: Meal } | { dish: import("../mealsOfMine").MineMeal }) => void;
  openEaten: (cardId: string) => void;
  mealEmptied: () => void;
  photoStays: () => void; // B191: the last food was taken out by hand: the photo on the plate stays
  mealGone: () => void;
  fillOnPlate: (f: Filling, meal?: Meal | null, title?: string, from?: "plan") => void;
  goalLog: import("../goal").GoalEntry[];
  addFoodPhoto: (foodId: string, dataUrl: string) => Promise<void>;
  saveFood: (f: import("../pilot").Food) => void;
  openFoodId: string | null;
  openFood: (id: string) => void;
  clearOpenFood: () => void;
  toggleFavorite: (foodId: string) => void;
  keepForLater: (meal: Meal, extra?: { photos?: string[]; prep?: Feedback["prep"]; status?: "prepared" | "not-used"; left?: number; leftOf?: string; recipeId?: string }) => void;
  settleCard: (id: string, how: "eaten" | "not-used", as?: { slot?: Feedback["slot"]; which?: string }) => void;
  setFoodJob: (foodId: string, job: string | null) => void;
  eatenTodayKcal: number;
  dayName: string;
  tipGoalKey: string;
  requestTip: (foodId: string) => Promise<void>;
  removeFoodPhoto: (foodId: string, index: number) => void;
  setMainPhoto: (foodId: string, index: number) => void;
  mergeInLibrary: (keepId: string, otherId: string, name: string) => void;
  todayKcal: number | null;
  dayType: import("../personal").DayType;
  day: import("../personal").Day;
  setTodayPlan: (d: import("../plan").PlanDay | null) => void;
  setDated: (date: Date, d: import("../plan").PlanDay | null) => void;
  setDayType: (d: import("../personal").DayType) => void;
  formula: import("../personal").Formula | null;
  openMenu: (s?: MenuSection, from?: MenuSection) => void;
  // DT329: How to's Scan a pack from any screen opens what holding Plate opens, the camera's modes
  openCamMenu: () => void;
  newShared: number;
  markSharedSeen: () => void;
  // DT189 (0.3.31): Waiting for you, the coach's list; the badge on Clients is its count
  waiting: import("../coachNotes").Waiting[];
  // DT330: How to feedback that needs Coach Milan, and the testers it comes from
  howWaiting: import("../howTo").HowWaiting[];
  howTesters: { uid: string; name: string; email: string; items: import("../howTo").HowMarks }[] | null;
  waitingSeen: (key: string) => void;
  // DT279: beta tester applications from the home page (the owner's only; null for everyone else)
  requests: any[] | null;
  recountWaiting: () => void;
  focusCard: string | null;
  setFocusCard: (id: string | null) => void;
  setTravelTo: (r: import("../moments").RegionId | null) => void;
  matched: boolean;
  mealanCard: ReactNode;
  importRef: RefObject<HTMLInputElement | null>;
  goal: import("../goal").Goal | null;
  // DT139: "formula" opens the calculator with How we calculate open (from the formula line on Me, Goal)
  openGoal: (focus?: unknown) => void;
  goalFocus: "formula" | null;
  // the chat knows the screen (0.2.4); "fill" opens it with the day filled
  openOut: (ask?: "fill" | "plate" | "around" | { q: string }) => void;
  // 0.3.26: set by the Explorer screen while it is open, so its pages can open one another
  openExplorer?: (part: "nutrients" | "body" | "situations", id?: string) => void;
  // Where does this go (0.2.5): Scan from Today, then the sheet with the saved food
  scanFromToday: () => void;
  openScan: () => void; // DT106: Scan it from a chat row
  where: Food | null;
  setWhere: (f: Food | null) => void;
  closeOut: () => void;
  mealanAsk: number;
  mealanAsked: () => void;
  // the mix tip on a food card: code decides, the plate takes it, the helper hears what was wrong
  mixFor: (food: import("../pilot").Food) => import("../mixtip").MixTip;
  takeMix: (food: import("../pilot").Food, mix: import("../mixtip").Mix) => void;
  askAboutMix: (food: import("../pilot").Food, tip: import("../mixtip").MixTip) => void;
  mixQuestion: string | null;
  mixQuestionTaken: () => void;
  recordTalk: (q: string, reply: string, plate: string[]) => void;
  shareCard: (id: string, reason: "look" | "ok" | "help") => void;
  saveCardAsRecipe: (id: string) => void;
  // DT284 (0.3.138): a past meal changed in place, or deleted
  changeCard: (id: string, ch: import("../pastMeal").CardChange) => void;
  deleteCard: (id: string, toBin?: boolean) => void;
  sameAsk: SameAsk | null;
  askSamePhoto: (x: SameAsk) => void;
  answerSameAsk: (how: "update" | "both" | null) => void;
  // the photo ask on a meal card when the recipe's cover is drawn (0.2.11, board CO, CO1b, CO1c)
  setCardPhoto: (id: string, data: string) => void;
  setCoverAsk: (id: string, v: "later" | "kept" | "used") => void;
  useCardAsCover: (cardId: string, recipeId: string) => void;
  // Members (0.2.11, board CO, CO2 to CO4b): a member's recipe on the plate at your portion, or kept in Mine
  takeMember: (r: import("../members").SharedRecipe, how: "make" | "keep", portion?: import("../pilot").Ingredient[]) => void;
  setCarry: (id: string, how: "light" | "fine" | "heavy", moment?: import("../carry").CarryMoment) => void;
  user: import("../cloud").CloudUser | null;
  cloudEnabled: boolean;
  cloudStatus: { ok: boolean; text: string; at?: string };
  profile: { role?: "coach"; admin?: boolean; coachId?: string; coachName?: string; coachEmail?: string; coachPhoto?: string; joinedAt?: string; coachSetAt?: string; formula?: import("../personal").Formula | null };
  joinCoach: (code: string) => Promise<void>;
  leaveCoach: () => Promise<void>;
  signOut: (force?: boolean) => Promise<boolean>;
  deleteAccount: () => Promise<void>;
  // safety rules: the person's declarations, the AI switch, what the coach can confirm
  safety: import("../safety").Safety;
  ai: import("../safety").AiState;
  declareSafety: (patch: Partial<import("../safety").Safety>, record?: boolean) => void;
  flagFromModel: (situation: import("../safety").SituationId) => void;
  exportMyData: () => Promise<void>;
  deleteSteps: string;
  confirmClientAi: (clientUid: string, on: boolean) => Promise<void>;
  addStarter: () => void;
  resetGoal: () => void;
  fitPd: (pd: number | null) => import("../goal").PdBand;
  rates: import("../letters").Rates | null; // DT108: the day's rates for the four letters, F C Fi P
  // R16 (0.2.44): I ate it on Today, for the next slot's planned meal
  logPlanned: (m: import("../planned").PlannedMeal, slot: NonNullable<import("../pilot").Feedback["slot"]>, at?: string) => string | null;
  logEaten: (items: import("../pilot").Ingredient[], title: string, slot: NonNullable<import("../pilot").Feedback["slot"]>, at: string, recipeId?: string) => void;
  fitDay: (pd: number | null) => import("../goal").PdBand;
  clientName: string;
  setClientName: (v: string) => void;
  coach: boolean;
  setCoach: (v: boolean) => void;
  filter: "all" | import("../goal").PdBand;
  setFilter: (f: "all" | import("../goal").PdBand) => void;
}

export type DbProduct = { code: string; name: string; brand: string; quantity: string; kcal: number | null; protein: number | null };
// R19 (0.2.47, board RS18): where a meal's page was opened from, and the slot it is planned for
// builder: from Chef Mealan's offer in Recipe builder, whose recipe opens again on the way back (DT402, 0.4.33)
export type MealFrom = { tab: "home" | "plan" | "journey" | "builder"; slot?: { date: string; slotId: string; name: string; time: string } };
// DT247 (0.3.96): the question a second photo asks: its dish, the meal before it and how long ago
export type DishAsk = { dish: string; prev: string; minutes: number; dessertFirst: boolean; slotId: string; meal: string };

// DT308.3b: the foods you named, read and not landed yet
export type SaidRead = { items: import("../pilot").Ingredient[]; fresh: import("../pilot").Food[]; dish: string };
