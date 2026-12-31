// Sign in with Google and keep each person's data under their own account. Off entirely when not configured.
import { fixMoves } from "./pilot";
import { w } from "./words";
import { notesOf, checkinOf } from "./coachNotes";
import { initializeApp, type FirebaseApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, EmailAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult, onAuthStateChanged, signOut, deleteUser, reauthenticateWithPopup, reauthenticateWithCredential, linkWithPopup, sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink, type User } from "firebase/auth";
import { getLang } from "./lang";
import { getFirestore, initializeFirestore, doc, getDoc, setDoc, deleteDoc, updateDoc, collection, query, where, getDocs, getDocsFromServer, serverTimestamp, Timestamp, FieldPath, writeBatch, deleteField, type Firestore } from "firebase/firestore";
import { splitSave, mergeLoad, coachFieldsOf } from "./privateSplit";
import { clientIdentity, joinedNames, keepName, type Via } from "./clientName";
import { activityOf } from "./activity";
import { getStorage, ref as fileRef, uploadString, getBytes, deleteObject, listAll } from "firebase/storage";
import { looseOut, photoSigsOf, sig, stripStepPics } from "./photos";

// outside the browser build (the tests) there is no env: the cloud is simply off
const env: Record<string, string | undefined> = (import.meta as any).env ?? {};
const cfg = {
  apiKey: env.VITE_FIREBASE_API_KEY,
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: env.VITE_FIREBASE_PROJECT_ID,
  appId: env.VITE_FIREBASE_APP_ID,
  // photos as files (storage release 1): the project's default bucket, in Frankfurt (europe-west3), unless told otherwise; the database is in Belgium (europe-west1)
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || (env.VITE_FIREBASE_PROJECT_ID ? `${env.VITE_FIREBASE_PROJECT_ID}.firebasestorage.app` : undefined),
};
export const cloudEnabled = Boolean(cfg.apiKey && cfg.projectId && cfg.appId && cfg.authDomain);
let app: FirebaseApp | null = null;
const getApp = () => (app ??= initializeApp(cfg));
const auth = () => getAuth(getApp());
// A project can hold several Firestore databases; the client reaches "(default)" unless told which one.
const dbId = env.VITE_FIREBASE_DB_ID;
// Fields a label read leaves as undefined must not break a save: the client drops them on the way out.
let dbInstance: Firestore | null = null;
const db = () => {
  if (dbInstance) return dbInstance;
  try {
    dbInstance = dbId && dbId !== "(default)" ? initializeFirestore(getApp(), { ignoreUndefinedProperties: true }, dbId) : initializeFirestore(getApp(), { ignoreUndefinedProperties: true });
  } catch {
    dbInstance = dbId && dbId !== "(default)" ? getFirestore(getApp(), dbId) : getFirestore(getApp());
  }
  return dbInstance;
};

export type CloudUser = { uid: string; name: string; email: string; photo: string };
const asUser = (u: User): CloudUser => ({ uid: u.uid, name: u.displayName ?? "", email: u.email ?? "", photo: u.photoURL ?? "" });

export function watchUser(cb: (u: CloudUser | null) => void) {
  if (!cloudEnabled) { cb(null); return () => {}; }
  getRedirectResult(auth()).catch(() => {});
  return onAuthStateChanged(auth(), (u) => cb(u ? asUser(u) : null));
}
export async function signIn() {
  const provider = new GoogleAuthProvider();
  try { await signInWithPopup(auth(), provider); }
  catch (e: any) {
    if (String(e?.code).includes("popup")) await signInWithRedirect(auth(), provider); else throw e;
  }
}
export const signOutCloud = () => signOut(auth());

// DT259 (0.3.113, board Stories194; Coach Milan Go 8 November 09:12): sign in with any email, by a link Firebase sends. No
// password. The email is kept on this phone until the link comes back, so the same phone signs in with one tap; another
// phone asks for it once more. A link also confirms Delete my account for an email account (purpose "delete").
// Without the cloud (local runs and the walkthroughs) window.__authStub stands in for Firebase; the live app never has one.
export type LinkPurpose = "signin" | "delete";
const LINK_EMAIL = "chefmealan-link-email", LINK_AT = "chefmealan-link-at";
const stub = (): any => (typeof window !== "undefined" ? (window as any).__authStub : null);
const langCode = () => { const l = getLang(); return l === "sr-Latn" ? "sr" : l; };
export const WAIT_AGAIN_S = 60;
// how many seconds until Send it again works: 0 when it may go now
export const waitLeft = (sentAt: number | null, now: number) => (sentAt === null ? 0 : Math.max(0, Math.ceil(WAIT_AGAIN_S - (now - sentAt) / 1000)));
// 0.3.115 (Coach Milan's test 8 November 12:13): the address the link comes back to. Its marker is "for", never "link":
// Firebase reads a "link" in the address as a link of its own, and then did not see the sign-in (the home page showed)
export const LINK_MARK = "for";
export const continueUrl = (origin: string, purpose: LinkPurpose) => `${origin}/?${LINK_MARK}=${purpose}`;
export async function sendSignInLink(email: string, purpose: LinkPurpose): Promise<void> {
  const e = email.trim().toLowerCase();
  if (!cloudEnabled) { if (stub()?.sendLink) await stub().sendLink(e, purpose); else throw new Error(w("signin.liveOnly")); }
  else {
    const a = auth(); a.languageCode = langCode();
    await sendSignInLinkToEmail(a, e, { url: continueUrl(location.origin, purpose), handleCodeInApp: true });
  }
  try { localStorage.setItem(LINK_EMAIL, e); localStorage.setItem(LINK_AT, String(Date.now())); } catch { /* the other phone's way: asked once more */ }
}
// the page was opened from a sign-in link: which kind, or null
export function linkInUrl(): LinkPurpose | null {
  if (typeof location === "undefined") return null;
  const ok = cloudEnabled ? isSignInWithEmailLink(auth(), location.href) : Boolean(stub()?.isLink?.(location.href));
  if (!ok) return null;
  return new URLSearchParams(location.search).get(LINK_MARK) === "delete" ? "delete" : "signin";
}
export const linkEmail = (): string | null => { try { return localStorage.getItem(LINK_EMAIL); } catch { return null; } };
const dropLink = () => { try { localStorage.removeItem(LINK_EMAIL); localStorage.removeItem(LINK_AT); } catch { /* none kept */ } history.replaceState(null, "", location.pathname); };
// sign in with the link, or for a delete confirm it is you with it; the address bar loses the link either way
export async function finishLink(email: string): Promise<LinkPurpose> {
  const purpose = linkInUrl() ?? "signin", e = email.trim().toLowerCase(), href = location.href;
  if (!cloudEnabled) { await stub()?.finishLink?.(e, purpose); dropLink(); return purpose; }
  const u = auth().currentUser;
  if (purpose === "delete" && u) { await reauthenticateWithCredential(u, EmailAuthProvider.credentialWithLink(e, href)); await u.getIdToken(true); }
  else await signInWithEmailLink(auth(), e, href);
  dropLink();
  return purpose;
}
// how this account signs in: Google, or an email link
export function signInKind(): "google" | "email" | null {
  if (!cloudEnabled) return stub()?.kind ?? null;
  const u = auth().currentUser;
  if (!u) return null;
  return u.providerData.some((x) => x.providerId === "google.com") ? "google" : "email";
}
// Delete my account, for a Google account: Google asks once more, then a fresh token carries the new sign-in time
export async function confirmWithGoogle(): Promise<void> {
  if (!cloudEnabled) { await stub()?.google?.(); return; }
  const u = auth().currentUser; if (!u) throw new Error(w("app.signInFirst"));
  const provider = new GoogleAuthProvider();
  if (u.email) provider.setCustomParameters({ login_hint: u.email });
  await reauthenticateWithPopup(u, provider);
  await u.getIdToken(true);
}
// DT178 (0.3.21): a Google token for one right, the Chef Mealan calendar (calendar.app.created). Asked for with a tap, in
// Google's own window; Google gives it for about an hour. Nothing of it is sent to our server.
export async function calendarToken(scopes: string[]): Promise<{ token: string; until: number; scopes: string[] } | null> {
  if (!cloudEnabled) return null;
  const u = auth().currentUser;
  if (!u) return null;
  const provider = new GoogleAuthProvider();
  for (const s of scopes) provider.addScope(s);
  if (u.email) provider.setCustomParameters({ login_hint: u.email });
  // DT259: an email account has no Google yet: Connect Google links one, for the calendar
  const google = u.providerData.some((x) => x.providerId === "google.com");
  const r = google ? await reauthenticateWithPopup(u, provider) : await linkWithPopup(u, provider);
  const token = GoogleAuthProvider.credentialFromResult(r)?.accessToken;
  return token ? { token, until: Date.now() + 55 * 60 * 1000, scopes } : null;
}

// One document per person: the pilot state plus goal and name, and who coaches them.
// role is set by hand in the Firebase console ("coach"); nobody can sign up as a coach.
export type CloudDoc = { region?: string | null; days?: unknown; measured?: unknown; activity?: unknown; coachNotes?: unknown; checkinDay?: number; coachGoal?: unknown; photosMovedAt?: string; photosOldGoneAt?: string; recordsMovedAt?: string; recordsOnly?: boolean; foodsCount?: number; state: unknown; goal: unknown; clientName: string; updatedAt: string; goneFoods?: string[]; personal?: unknown; safety?: unknown; aiConfirmedAt?: string; aiConfirmedBy?: string; goalLog?: unknown[]; formula?: import("./personal").Formula | null; role?: "coach" | "superadmin"; coachId?: string; coachName?: string; coachEmail?: string | null; coachPhoto?: string | null; joinedAt?: string | null; coachSetAt?: string };
// DT168 (0.3.10): the record in two parts (src/privateSplit.ts); the private part only the person reads
const privateRef = (uid: string) => doc(db(), "users", uid, "private", "main");
export async function loadCloud(uid: string): Promise<CloudDoc | null> {
  const snap = await getDoc(doc(db(), "users", uid));
  // a part that isn't there yet reads as null; a read that fails throws, so the app stays on the phone's copy instead of
  // taking a record without its private part for an empty account
  const p = await getDoc(privateRef(uid));
  const priv: Record<string, any> | null = p.exists() ? (p.data() as any) : null;
  return mergeLoad(snap.exists() ? (snap.data() as any) : null, priv) as CloudDoc | null;
}
// 0.3.68 (Coach Milan 3 November 10:32, Go): the main record alone, for the checks while the app is open (the coach's notes,
// goal and role). A goal the coach set travels as coachGoals; it reads as the state's goals, as a full load gives it.
export async function loadMain(uid: string): Promise<CloudDoc | null> {
  const snap = await getDoc(doc(db(), "users", uid));
  if (!snap.exists()) return null;
  const m = snap.data() as any, cg = m.coachGoals;
  const goals = { ...(m.state?.goals ?? {}), ...(cg && typeof cg.calories === "number" ? { calories: cg.calories } : {}), ...(cg && typeof cg.protein === "number" ? { protein: cg.protein } : {}) };
  return { ...m, state: { goals } } as CloudDoc;
}
// While an account is being deleted, this phone writes nothing to it: no save, no card, no photo file. An open app could
// otherwise put its old copy back after the record is gone (7 October 2026). A paused write fails, so nothing counts as saved.
let paused = false;
export const pauseAccountWrites = (on: boolean) => { paused = on; };
const notPaused = () => { if (paused) throw new Error(w("cloud.savingPaused")); };
export async function saveCloud(uid: string, data: CloudDoc, opts?: { onlyChanged?: boolean }) {
  notPaused();
  // merge, so fields the coach or the console own (role, coach link, coachSetAt) are never wiped by the client's save
  // DT168: the private fields go to the private part and leave the main record in the same write (kept there on the preview,
  // where the live app still reads them until it is promoted)
  // 0.3.68 (Coach Milan 3 November 10:15): the private fields leave the main record everywhere. The preview kept a second copy
  // there while the live app could not read the private part (before 0.3.10); the live app reads it since, so the copy only
  // doubled every save
  const keepOld = false;
  // B141: an empty Profile name never replaces the name the invite wrote
  const { priv, main, drop } = splitSave(keepName(data as any), keepOld);
  // 0.3.67 (Coach Milan 3 November 07:55): the autosave writes only the part that changed since this phone last wrote it,
  // and nothing when neither did. Every other save (the phone's newer copy, signing out) writes both.
  const sigMain = partSig({ ...main, drop }), sigPriv = priv ? partSig(priv) : "";
  const last = saved.get(uid);
  const doMain = !opts?.onlyChanged || last?.main !== sigMain, doPriv = Boolean(priv) && (!opts?.onlyChanged || last?.priv !== sigPriv);
  if (!doMain && !doPriv) { noteSave(0, true); return; }
  const b = writeBatch(db());
  // 0.3.136 (Coach Milan 11 November 23:28, Go; a dropped photo and an ended cook came back after every reload): each field of
  // the private part is written whole. A merge kept every key the phone had removed (a plate's photo, a cook), and the next
  // opening took them back from the account. Fields this save does not carry stay as they are.
  if (priv && doPriv) b.set(privateRef(uid), priv, { mergeFields: wholeFields(priv) });
  // a part not written keeps its older time, so the part written is the newer copy and loads first (mergeLoad)
  if (doMain) b.set(doc(db(), "users", uid), { ...main, ...Object.fromEntries(drop.map((k) => [k, deleteField()])) }, { merge: true });
  await b.commit();
  saved.set(uid, { main: sigMain, priv: sigPriv });
  noteSave((doMain ? bytesOf(main) : 0) + (priv && doPriv ? bytesOf(priv) : 0), false);
}
// the fields a save writes whole: every field it carries a value for
export const wholeFields = (x: Record<string, unknown>) => Object.keys(x).filter((k) => x[k] !== undefined);
// what this phone last wrote to each account, as text without the time of the save
const saved = new Map<string, { main: string; priv: string }>();
export const forgetSaved = (uid?: string) => { if (uid) saved.delete(uid); else saved.clear(); };
const partSig = (x: Record<string, unknown>) => { const { updatedAt: _u, coachView, ...rest } = x as any; const { weightAt: _w, ...cv } = coachView ?? {}; return JSON.stringify(coachView ? { ...rest, cv } : rest); };
export const bytesOf = (x: unknown) => new TextEncoder().encode(JSON.stringify(x) ?? "").length;
// Settings, Dev data (DT231, for the admin): the size of the last save and today's saves on this phone, so the account's writes can be seen
const SAVE_STATS = "chefmealan-save-stats";
type SaveStats = { day: string; saves: number; kb: number; skipped: number; lastKb: number | null; lastAt: string | null };
export function saveStats(): SaveStats {
  const day = new Date().toISOString().slice(0, 10);
  try { const x = JSON.parse(localStorage.getItem(SAVE_STATS) ?? "null"); if (x && x.day === day) return x; } catch { /* none yet */ }
  return { day, saves: 0, kb: 0, skipped: 0, lastKb: null, lastAt: null };
}
function noteSave(bytes: number, skipped: boolean) {
  try {
    const x = saveStats();
    if (skipped) x.skipped++; else { x.saves++; x.kb = Math.round((x.kb + bytes / 1024) * 10) / 10; x.lastKb = Math.round(bytes / 102.4) / 10; x.lastAt = new Date().toISOString(); }
    localStorage.setItem(SAVE_STATS, JSON.stringify(x));
  } catch { /* the line is a help, nothing more */ }
}
// ---- coach and clients ----
// A short code from the coach's uid; the coach publishes it once under coaches/{code}.
export const codeFor = (uid: string) => { let h = 0; for (const ch of uid) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h.toString(36).toUpperCase().padStart(6, "0").slice(-6); };
export async function publishCoachCode(uid: string, name: string) {
  const code = codeFor(uid);
  await setDoc(doc(db(), "coaches", code), { uid, name, updatedAt: new Date().toISOString() });
  return code;
}
export async function joinCoach(_uid: string, code: string) {
  // the server checks the invite: right code, right email, not used, not expired
  const r = await fetch("/api/join", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || w("cloud.joinFailed"));
  return { clientName: typeof d.clientName === "string" ? d.clientName : "", coachId: d.coachId as string, coachName: (d.coachName as string) || "your coach", coachEmail: (d.coachEmail as string | null) ?? undefined, coachPhoto: (d.coachPhoto as string | null) ?? undefined, joinedAt: (d.joinedAt as string) ?? undefined };
}
export async function leaveCoach(uid: string) {
  await updateDoc(doc(db(), "users", uid), { coachId: null, coachName: null, coachEmail: null, coachPhoto: null, joinedAt: null });
  // DT167: leaving the coach ends what the coach sees of the profile
  try { await deleteDoc(doc(db(), "users", uid, "shared", "profile")); } catch { /* none yet */ }
}
// DT167 (0.3.9, board Stories119 version 2): what the coach sees of the profile, the shared parts only, kept up to date by the
// person's own phone with what changed; the coach reads it, the person writes it (firestore.rules, shared)
export async function loadSharedProfile(uid: string): Promise<import("./summary").SharedProfile | null> {
  const d = await getDoc(doc(db(), "users", uid, "shared", "profile"));
  return d.exists() ? (d.data() as any) : null;
}
export async function saveSharedProfile(uid: string, sp: import("./summary").SharedProfile) { notPaused(); await setDoc(doc(db(), "users", uid, "shared", "profile"), sp); }
export type ClientRow = { days: Record<string, import("./dayLines").DayLine>; notes: import("./coachNotes").CoachNote[]; checkinDay: number; nextGoal: import("./personal").NextGoal | null; coachGoal: any; goalsNow: { calories?: number | null; protein?: number | null } | null; uid: string; name: string; email?: string; named?: boolean; via?: Via | null; review: NumbersReview | null; goal: any; feedback: any[]; foods: number; updatedAt: string; goalLog: any[]; formula: import("./personal").Formula | null; pdUnit: "pd" | "pct"; flags: { situation: string; at: string }[]; birthYear: number | null; aiConfirmedAt: string | null; consentBy: string | null; weightKg?: number; trainingAge?: any; weighIns?: any[]; weightTrend?: import("./weight").Trend | null; weighDates?: string[]; weightAt?: string | null; profileShare?: import("./summary").SharedProfile | null; measured?: (import("./measured").Measured & { formulaKcal: number | null }) | null; activity?: import("./activity").Activity };
export async function pinFormula(clientUid: string, formula: import("./personal").Formula | null) { await updateDoc(doc(db(), "users", clientUid), { formula }); }
// B141: the coach's own note on a client ("Met at the High Performers meetup, Friday 13 November"). Kept in the coach's
// private part, which only the coach reads; never in the client's account.
export type ClientNotes = Record<string, { text: string; at: string }>;
const clientNotesRef = (uid: string) => doc(db(), "users", uid, "private", "clientNotes");
export async function loadClientNotes(coachUid: string): Promise<ClientNotes> {
  const snap = await getDoc(clientNotesRef(coachUid)); const x = snap.exists() ? (snap.data() as any) : {};
  return Object.fromEntries(Object.entries(x).filter(([, v]: any) => v && typeof v.text === "string" && v.text.trim()).map(([k, v]: any) => [k, { text: String(v.text), at: String(v.at ?? "") }]));
}
export async function saveClientNote(coachUid: string, clientUid: string, text: string) {
  notPaused();
  await setDoc(clientNotesRef(coachUid), { [clientUid]: text.trim() ? { text: text.trim().slice(0, 600), at: new Date().toISOString() } : deleteField() }, { merge: true });
}
export async function listClients(coachUid: string, onLate?: (list: import("./clientName").Joined[]) => void, known?: import("./clientName").Joined[]): Promise<ClientRow[]> {
  const q = query(collection(db(), "users"), where("coachId", "==", coachUid));
  const snap = await getDocs(q);
  // B141: who joined with which invite: the name and email on it, and where they came from. B156 (0.3.181): when the invites
  // do not load, the last good answer kept on this phone; asked once more a moment later (onLate)
  const { joined } = await joinedNames(coachUid, onLate, undefined, known);
  const rows = await Promise.all(snap.docs.map(async (d) => {
    const x = d.data() as any;
    let feedback: any[] = [];
    try { feedback = await loadSharedCards(d.id); } catch { /* none shared or not allowed */ }
    let profileShare: import("./summary").SharedProfile | null = null;
    try { profileShare = await loadSharedProfile(d.id); } catch { /* none shared yet */ }
    // the coach sees situation and date only, never the person's words (coachView; DT168)
    const cf = coachFieldsOf(x);
    return { days: x.days && typeof x.days === "object" ? x.days : {}, notes: notesOf(x.coachNotes), checkinDay: checkinOf(x.checkinDay), nextGoal: cf.nextGoal as any, coachGoal: x.coachGoal ?? null, goalsNow: cf.goalsNow, uid: d.id, ...clientIdentity(x.clientName, joined.get(d.id)), review: x.numbersReview ?? null, goal: x.goal ?? null, feedback, foods: cf.foods, updatedAt: x.updatedAt ?? "", goalLog: x.goalLog ?? [], formula: x.formula ?? null, pdUnit: cf.pdUnit, flags: cf.flags, birthYear: null, aiConfirmedAt: x.aiConfirmedAt ?? null, consentBy: cf.consentBy, weightKg: cf.weightKg, trainingAge: cf.trainingAge, weighIns: cf.weighIns, weightTrend: cf.weightTrend, weighDates: cf.weighDates, weightAt: cf.weightAt, profileShare, measured: x.measured && typeof x.measured === "object" ? x.measured : null, activity: activityOf(x.activity) };
  }));
  return rows.sort((a, b) => (b.updatedAt > a.updatedAt ? 1 : -1));
}
// Target analysis and Coach Milan: what the person kept on purpose goes to the coach to approve or ask to change.
export type ReviewFinding = { id: string; title: string; body: string; source: string; day: string | null };
export type NumbersReview = { status: "waiting" | "approved" | "change" | "closed"; kept?: ReviewFinding[]; summary?: string; note?: string; reply?: string; at: string; by?: string };
export async function askReview(uid: string, kept: ReviewFinding[], summary: string, reply?: string) {
  await setDoc(doc(db(), "users", uid), { numbersReview: { status: "waiting", kept, summary, ...(reply ? { reply } : {}), at: new Date().toISOString() } }, { merge: true });
}
export async function closeReview(uid: string) { await setDoc(doc(db(), "users", uid), { numbersReview: { status: "closed", at: new Date().toISOString() } }, { merge: true }); }
export async function answerReview(clientUid: string, status: "approved" | "change", note: string, coachName: string, prev: NumbersReview) {
  await updateDoc(doc(db(), "users", clientUid), { numbersReview: { ...prev, status, note: note.trim() || null, by: coachName, at: new Date().toISOString() } });
}
// 0.2.6 (canvas board CW): the coach's note, the check-in day, and a goal from a later date, written on the client's account
export async function sendCoachNote(clientUid: string, notes: import("./coachNotes").CoachNote[]) { return writeNotes(clientUid, notes); }
// 0.2.121: the thread is merged with the account's copy before it is written, so neither side's note is lost
async function writeNotes(uid: string, notes: import("./coachNotes").CoachNote[]) {
  const { mergeNotes, notesOf } = await import("./coachNotes");
  let remote: import("./coachNotes").CoachNote[] = [];
  try { const d = await getDoc(doc(db(), "users", uid)); remote = notesOf((d.data() as any)?.coachNotes); } catch { /* not readable: write ours */ }
  const merged = mergeNotes(remote, notes);
  await updateDoc(doc(db(), "users", uid), { coachNotes: merged });
  return merged;
}
export async function setCheckinDay(clientUid: string, day: number) { await updateDoc(doc(db(), "users", clientUid), { checkinDay: day }); }
export async function setClientGoalFrom(clientUid: string, coachGoal: { band: string; kcal: number; protein: number; from: string; by: string }) {
  // a goal from a later date replaces numbers waiting from an earlier one (DT168)
  await updateDoc(doc(db(), "users", clientUid), { coachGoal: { ...coachGoal, at: new Date().toISOString() }, coachSetAt: new Date().toISOString(), coachGoals: null });
}
// the client's own answer on the thread: Got it and Reply
export async function saveOwnNotes(uid: string, notes: import("./coachNotes").CoachNote[]) { return writeNotes(uid, notes); }
export async function setClientGoal(clientUid: string, goal: any, goals: { calories: number; protein: number }, coachName: string) {
  await updateDoc(doc(db(), "users", clientUid), {
    goal: { ...goal, setBy: "coach", coachName, setAt: new Date().toISOString(), source: "coach" },
    // DT168: the numbers go in coachGoals, the person's phone takes them; state.goals only while live apps still read it there
    coachGoals: { calories: goals.calories, protein: goals.protein, at: new Date().toISOString() },
    "state.goals.calories": goals.calories, "state.goals.protein": goals.protein,
    coachSetAt: new Date().toISOString(),
    // a goal from today replaces one waiting for a later date (0.2.6)
    coachGoal: null,
  });
}
// Plain words for the two failures people will actually hit.
export function explainCloudError(e: any): string {
  const code = String(e?.code ?? ""), msg = String(e?.message ?? "");
  if (code.includes("permission-denied")) return w("cloud.notAllowed");
  if (/exceeds the maximum size|too large|1048487|INVALID_ARGUMENT/i.test(msg)) return w("cloud.tooMuch");
  if (code.includes("unavailable") || /network|offline/i.test(msg)) return w("cloud.noConnection");
  return msg || w("cloud.unknownError");
}
// Photos stay on the phone for now; everything else goes to the account. Keeps the document small.
export function stripPhotos<T>(state: T, fileUp?: (key: string) => boolean): T {
  const s: any = structuredClone(state);
  fixMoves(s); // 0.3.57: the account's database refuses a list inside a list
  const strip = (f: any) => { if (f && typeof f === "object") { if (Array.isArray(f.photos)) f.photoCount = f.photos.length; else if (f.photo) f.photoCount = 0; delete f.photo; delete f.photos; } return f; };
  (s.foods ?? []).forEach(strip);
  (s.items ?? []).forEach((i: any) => strip(i.food));
  // DT214 (0.3.53): the cook's plate and the plates saved for later carry their foods without the foods' photos, like the plate
  // 0.3.157: the plate kept for Undo after Start a new plate, the same way
  const snaps = [s.cook?.plate, s.cook?.free, s.oldPlate?.back, s.oldPlate?.join ? { items: s.oldPlate.join } : null, s.aside?.plate, s.rb?.plate, s.rbBack?.snap, ...(s.later ?? []).flatMap((x: any) => [x.plate, x.cook?.plate])];
  snaps.forEach((p: any) => (p?.items ?? []).forEach((i: any) => strip(i.food)));
  // a recipe's own photos are files too (0.2.5+r10), so they never ride in the account's block either; until 0.2.14 they did,
  // and drawn covers (0.2.11) took a block past Firestore's 1 MB (Milan, 16 October 2026, 19:05). The recipe's record names them.
  (s.meals ?? []).forEach((m: any) => { const ps = photoSigsOf(m); if (ps) m.photoSigs = ps; strip(m); (m.items ?? []).forEach((i: any) => strip(i.food)); });
  // screenshots are files too (0.2.16, board IM): the record names them by fingerprint
  // DT175a (0.3.18): step pictures are files too
  (s.meals ?? []).forEach((m: any) => stripStepPics(m));
  (s.meals ?? []).forEach((m: any) => { if (Array.isArray(m.shots)) { if (m.source) m.source.shotSigs = m.shots.map((x: string) => (typeof x === "string" && x.startsWith("data:") ? sig(x) : "")); delete m.shots; } });
  s.feedback = []; // cards live as their own documents, see saveCards
  // 0.3.67 (Coach Milan 3 November 07:55): the plate's photos, the cook's and the plates saved for later are files too;
  // the copy names each one (pf:<id>), see photos.ts
  return looseOut(s, fileUp);
}
// ---- records (storage release 2, 7 October 2026) ----
// Each food and recipe is its own document under users/{uid}/foods and users/{uid}/recipes: { data, at } or, once
// deleted, { data: null, at, deletedAt }. Cards keep their own shape under users/{uid}/cards, with "at" and "deletedAt"
// added, so the coach's reading of shared cards is unchanged. Only the owner reads foods and recipes.
const cardOf = (x: any) => { const { shared, reason, sharedAt, at: _at, deletedAt: _d, ...rest } = x; return { ...rest, shared: shared ? { reason, at: sharedAt } : undefined }; };
export async function loadRecords(uid: string): Promise<import("./records").Remote & { cached: boolean }> {
  // B189 (0.4.24): without a connection getDocs may answer from the phone's memory, with an empty list. `cached` says so: such an
  // answer is no count of what the account holds
  let cached = false;
  const read = async (sub: string) => { const snap = await getDocs(collection(db(), "users", uid, sub)); if (snap.metadata.fromCache) cached = true; return snap.docs.map((d) => ({ id: d.id, x: d.data() as any })); };
  const [foods, recipes, cards] = await Promise.all([read("foods"), read("recipes"), read("cards")]);
  // DT359: a deleted note carries the content it keeps for 30 days (bin), or that it was removed for good (purged)
  const kept = (x: any) => (x.deletedAt ? { bin: x.bin ?? null, purged: x.purged === true } : {});
  const plain = (r: { id: string; x: any }) => ({ id: r.id, data: r.x.deletedAt ? null : r.x.data ?? null, at: String(r.x.at ?? ""), deletedAt: r.x.deletedAt ?? null, ...kept(r.x) });
  return {
    cached,
    foods: foods.map(plain), recipes: recipes.map(plain),
    cards: cards.map((r) => ({ id: r.id, data: r.x.deletedAt ? null : cardOf(r.x), at: String(r.x.at ?? r.x.createdAt ?? ""), deletedAt: r.x.deletedAt ?? null, ...kept(r.x) })),
  };
}
export async function saveRecords(uid: string, ups: import("./records").Up[], dels: import("./records").Del[]) {
  notPaused();
  const all = [...ups.map((u) => ({ u })), ...dels.map((d) => ({ d }))];
  for (let i = 0; i < all.length; i += 400) {
    const b = writeBatch(db());
    for (const w of all.slice(i, i + 400)) {
      if ("u" in w && w.u) {
        const { kind, id, data, at } = w.u;
        if (kind === "cards") b.set(doc(db(), "users", uid, "cards", id), { ...data, shared: data.shared ? true : false, reason: data.shared?.reason ?? null, sharedAt: data.shared?.at ?? null, at, deletedAt: null });
        else b.set(doc(db(), "users", uid, kind, id), { data, at });
      } else if ("d" in w && w.d) {
        // DT359 (0.3.205): the note of a record in the bin keeps its content for 30 days, under `bin`, with the day it was
        // deleted; a record deleted for good, or past its 30 days, is written without content and marked purged. A card's
        // note is never shared: its content sits under `bin`, not in the fields a coach reads.
        const { kind, id, at } = w.d;
        const keep = w.d.bin !== undefined && w.d.bin !== null && !w.d.purged ? { bin: w.d.bin } : w.d.purged ? { purged: true } : {};
        const when = w.d.deletedAt ?? at;
        b.set(doc(db(), "users", uid, kind, id), kind === "cards" ? { deletedAt: when, at, shared: false, ...keep } : { data: null, at, deletedAt: when, ...keep });
      }
    }
    await b.commit();
  }
}
// DT387 (0.4.42): the plan, one document per day in the private part of the account (private/plan-2027-01-04), so only the person
// reads it and it can grow. Each slot is written on its own: { at, app, m }, with the meal as text. `on` is the account's own time of
// the change, so a phone reads only what changed since it last looked. Always from the account itself: without a connection this
// throws, and the plan on the phone stays as it is. private/plan-meta holds the day the clock counts from (AC15)
export type PlanRead = { rows: import("./planSync").SlotRow[]; from?: string; last: number };
export async function loadPlan(uid: string, since: number): Promise<PlanRead> {
  const snap = await getDocsFromServer(query(collection(db(), "users", uid, "private"), where("on", ">", Timestamp.fromMillis(since))));
  const out: PlanRead = { rows: [], last: since };
  for (const d of snap.docs) {
    if (!d.id.startsWith("plan-")) continue;
    const x = d.data() as any; if (x.on?.toMillis) out.last = Math.max(out.last, x.on.toMillis());
    if (d.id === "plan-meta") { if (typeof x.from === "string") out.from = x.from; continue; }
    for (const [slot, v] of Object.entries((x.slots ?? {}) as Record<string, any>)) {
      let m = null; if (v.m) { try { m = JSON.parse(v.m); } catch { continue; } } // one slot that can't be read is left as it is
      out.rows.push({ date: String(x.date), slot, at: String(v.at ?? ""), ...(v.app ? { app: String(v.app) } : {}), m });
    }
  }
  return out;
}
export async function savePlan(uid: string, ups: import("./planSync").SlotRow[], from?: string) {
  notPaused();
  const days = new Map<string, typeof ups>(); for (const u of ups) days.set(u.date, [...(days.get(u.date) ?? []), u]);
  const all = [...days];
  if (from) await setDoc(doc(db(), "users", uid, "private", "plan-meta"), { from, on: serverTimestamp() });
  for (let i = 0; i < all.length; i += 100) {
    const b = writeBatch(db());
    for (const [date, rows] of all.slice(i, i + 100)) b.set(doc(db(), "users", uid, "private", `plan-${date}`), { date, on: serverTimestamp(), slots: Object.fromEntries(rows.map((r) => [r.slot, { at: r.at, ...(r.app ? { app: r.app } : {}), m: r.m ? JSON.stringify(r.m) : null }])) }, { mergeFields: ["date", "on", ...rows.map((r) => new FieldPath("slots", r.slot))] });
    await b.commit();
  }
}
export async function markRecordsMoved(uid: string) { notPaused(); await setDoc(doc(db(), "users", uid), { recordsMovedAt: new Date().toISOString() }, { merge: true }); }

// ---- cards ----
// Each meal card is its own document under users/{uid}/cards. Private by default; the coach may read only shared ones.
export async function saveCards(uid: string, cards: any[]) {
  notPaused();
  for (let i = 0; i < cards.length; i += 20) {
    const b = writeBatch(db());
    for (const fb of cards.slice(i, i + 20)) {
      const copy = structuredClone(fb); delete copy.photo;
      (copy.meal?.items ?? []).forEach((it: any) => { if (it.food) { delete it.food.photo; delete it.food.photos; } });
      b.set(doc(db(), "users", uid, "cards", fb.id), { ...copy, shared: fb.shared ? true : false, reason: fb.shared?.reason ?? null, sharedAt: fb.shared?.at ?? null });
    }
    await b.commit();
  }
}
export async function loadCards(uid: string): Promise<any[]> {
  const snap = await getDocs(collection(db(), "users", uid, "cards"));
  return snap.docs.filter((d) => !(d.data() as any).deletedAt).map((d) => cardOf(d.data()))
    .sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
}
export async function loadSharedCards(clientUid: string): Promise<any[]> {
  const q = query(collection(db(), "users", clientUid, "cards"), where("shared", "==", true));
  const snap = await getDocs(q);
  return snap.docs.filter((d) => !(d.data() as any).deletedAt).map((d) => cardOf(d.data()))
    .sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
}
export async function deleteCard(uid: string, id: string) { await deleteDoc(doc(db(), "users", uid, "cards", id)); }
export const isEmptyState = (st: any) => !st || ((st.foods?.length ?? 0) === 0 && (st.feedback?.length ?? 0) === 0 && (st.meals?.length ?? 0) === 0);
// Delete everything: the photos, the cards and the recipes under the account, then the account document, then the sign-in.
// Each step reports; a step that fails stops the rest so nothing is half gone with the sign-in already removed.
export async function deleteAccount(onStep?: (s: string) => void) {
  const u = auth().currentUser; if (!u) return;
  for (const sub of ["photos", "cards", "inbox", "shared", "private"]) {
    onStep?.(`Removing ${sub}`);
    const snap = await getDocs(collection(db(), "users", u.uid, sub));
    let batch = writeBatch(db()), n = 0;
    for (const d of snap.docs) { batch.delete(d.ref); if (++n % 400 === 0) { await batch.commit(); batch = writeBatch(db()); } }
    await batch.commit();
  }
  onStep?.("Removing the account record");
  await deleteDoc(doc(db(), "users", u.uid));
  onStep?.("Removing the sign-in");
  try { await deleteUser(u); }
  catch (e: any) {
    // Firebase wants a fresh sign-in before it removes the sign-in itself: ask for one, then try again
    if (e?.code !== "auth/requires-recent-login") throw e;
    onStep?.("Sign in once more to finish");
    await reauthenticateWithPopup(u, new GoogleAuthProvider());
    await deleteUser(u);
  }
}
// The coach confirms Mealan's chat for a client: two fields on the client's document, situation flags stay the client's
export async function confirmClientAi(clientUid: string, coachUid: string) { await updateDoc(doc(db(), "users", clientUid), { aiConfirmedAt: new Date().toISOString(), aiConfirmedBy: coachUid }); }
export async function clearClientAi(clientUid: string) { await updateDoc(doc(db(), "users", clientUid), { aiConfirmedAt: null, aiConfirmedBy: null }); }
// Everything under the account, for export: the record, the photos, the cards, the recipes
export async function exportAccount(uid: string) {
  const main = await loadCloud(uid);
  const read = async (sub: string) => (await getDocs(collection(db(), "users", uid, sub))).docs.map((d) => ({ id: d.id, ...d.data() }));
  return { account: main, foods: await read("foods"), recipes: await read("recipes"), photos: await read("photos"), cards: await read("cards"), inbox: await read("inbox"), shared: await read("shared"), private: await read("private") };
}

// ---- photos as files (storage release 1) ----
// Each photo is an image file under users/{uid}/photos/ in Firebase Storage. Only the owner reads and writes (storage.rules);
// a coach sees a shared plate's photo through our server, which checks the link and the share first.
const files = () => getStorage(getApp());
const photoFile = (uid: string, name: string) => fileRef(files(), `users/${uid}/photos/${name}`);
export async function uploadPhoto(uid: string, name: string, dataUrl: string) {
  notPaused();
  // the type comes from the photo itself (most are JPEG; the starter foods' pictures are SVG)
  await uploadString(photoFile(uid, name), dataUrl, "data_url", { cacheControl: "private, max-age=31536000" });
}
export async function deletePhotoFile(uid: string, name: string) {
  notPaused();
  try { await deleteObject(photoFile(uid, name)); } catch (e: any) { if (e?.code !== "storage/object-not-found") throw e; }
}
export async function listPhotoFiles(uid: string): Promise<string[]> {
  const r = await listAll(fileRef(files(), `users/${uid}/photos`));
  return r.items.map((i) => i.name);
}
export async function downloadPhoto(uid: string, name: string): Promise<string> {
  const bytes = await getBytes(photoFile(uid, name));
  const head = new Uint8Array(bytes.slice(0, 64));
  const text = new TextDecoder().decode(head).trimStart();
  const type = text.startsWith("<svg") || text.startsWith("<?xml") ? "image/svg+xml" : head[0] === 0x89 && head[1] === 0x50 ? "image/png" : head[0] === 0x52 && head[1] === 0x49 ? "image/webp" : "image/jpeg";
  const blob = new Blob([bytes], { type });
  return await new Promise<string>((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result)); r.onerror = () => rej(r.error); r.readAsDataURL(blob); });
}
// The photos moved out of the database once; the old copies stay 30 days as a backup, then go.
export async function markPhotosMoved(uid: string) { notPaused(); await setDoc(doc(db(), "users", uid), { photosMovedAt: new Date().toISOString() }, { merge: true }); }
export async function dropOldPhotoCopies(uid: string) {
  notPaused();
  const snap = await getDocs(collection(db(), "users", uid, "photos"));
  let batch = writeBatch(db()), n = 0;
  for (const d of snap.docs) { batch.delete(d.ref); if (++n % 400 === 0) { await batch.commit(); batch = writeBatch(db()); } }
  await batch.commit();
  await setDoc(doc(db(), "users", uid), { photosOldGoneAt: new Date().toISOString() }, { merge: true });
}

// ---- photos before storage release 1 ----
// One per document under users/{uid}/photos: read once to move them into files, kept 30 days as a backup.
export async function loadPhotos(uid: string): Promise<Map<string, string>> {
  const snap = await getDocs(collection(db(), "users", uid, "photos"));
  return new Map(snap.docs.map((d) => [d.id, (d.data() as any).data as string]));
}

// ---- inbox: recipes a coach sends to a client ----
export type InboxItem = { id: string; from: string; note: string; meal: any; sentAt: string };
export async function sendRecipe(clientUid: string, item: InboxItem) {
  const copy = structuredClone(item);
  (copy.meal?.items ?? []).forEach((it: any) => { if (it.food) { delete it.food.photo; delete it.food.photos; } });
  await setDoc(doc(db(), "users", clientUid, "inbox", item.id), copy);
}
export async function loadInbox(uid: string): Promise<InboxItem[]> {
  const snap = await getDocs(collection(db(), "users", uid, "inbox"));
  return snap.docs.map((d) => d.data() as InboxItem).sort((a, b) => (b.sentAt > a.sentAt ? 1 : -1));
}
export async function clearInboxItem(uid: string, id: string) { await deleteDoc(doc(db(), "users", uid, "inbox", id)); }

// Every call to our own server carries the signed-in person's token; the server refuses AI calls without one.
let fetchPatched = false;
export function installAuthFetch() {
  if (!cloudEnabled || fetchPatched || typeof window === "undefined") return;
  fetchPatched = true;
  const plain = window.fetch.bind(window);
  window.fetch = async (input: RequestInfo | URL, init: RequestInit = {}) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.pathname : input.url;
    const own = url.startsWith("/api/") || url.startsWith(`${location.origin}/api/`);
    const u = own ? auth().currentUser : null;
    if (u) {
      const send = async (fresh: boolean) => {
        const headers = new Headers(init.headers || (input instanceof Request ? input.headers : undefined));
        headers.set("Authorization", `Bearer ${await u.getIdToken(fresh)}`);
        return plain(input, { ...init, headers });
      };
      const res = await send(false);
      // a stale token gets one fresh retry, silently
      return res.status === 401 ? send(true) : res;
    }
    return plain(input, init);
  };
}
installAuthFetch();
