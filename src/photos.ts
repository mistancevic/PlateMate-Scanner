// Storage release 1 (7 October 2026, canvas boards P0 to P2): photos are files.
// On the phone they live in their own photo store (IndexedDB), never inside the saved data, which browsers cap at about 5 MB.
// In the account they live as image files in Firebase Storage, Frankfurt, under users/{uid}/photos/.
// Keys, as before: food:<foodId> is the small preview, food:<foodId>:<n> the larger copies, fb:<cardId> a plate photo.
// meal:<recipeId> is a recipe's cover and meal:<recipeId>:<n> its other photos (0.2.5+r10, board S3, R4 to R6).

type Photoish = { photo?: string; photos?: string[] };
const isData = (x: unknown): x is string => typeof x === "string" && x.startsWith("data:");

// A cheap fingerprint: enough to see that the picture under a key changed, without comparing whole photos.
export const sig = (data: string) => `${data.length}:${data.slice(-32)}`;

// Copies of a food: inside the plate being built (items), saved meals, and the plates on cards (feedback[].meal.items).
const copiesOf = (state: any): any[] => [
  ...(state?.items ?? []).map((i: any) => i?.food),
  ...(state?.meals ?? []).flatMap((m: any) => (m?.items ?? []).map((i: any) => i?.food)),
  ...(state?.feedback ?? []).flatMap((fb: any) => (fb?.meal?.items ?? []).map((i: any) => i?.food)),
].filter(Boolean);
const libraryIds = (state: any) => new Set<string>((state?.foods ?? []).map((f: any) => f?.id).filter(Boolean));

// Every photo the state holds, by key. The library is the one source for a food's photos: a copy of a library food
// inside a plate, a meal or a card never speaks for it (a copy can be older). Only a food that left the library is
// kept through its copies.
export function photosOf(state: any): Map<string, string> {
  const out = new Map<string, string>();
  const rec = (pre: string) => (f: (Photoish & { id?: string }) | undefined) => {
    if (!f || !f.id) return;
    if (isData(f.photo) && !out.has(`${pre}:${f.id}`)) out.set(`${pre}:${f.id}`, f.photo);
    (f.photos ?? []).forEach((x, n) => { if (isData(x) && !out.has(`${pre}:${f.id}:${n + 1}`)) out.set(`${pre}:${f.id}:${n + 1}`, x); });
  };
  const food = rec("food");
  (state?.foods ?? []).forEach(food);
  // a card's photos (10 October 2026): the plate photo as the preview, the meal's photos as the copies, like a food
  (state?.feedback ?? []).forEach(rec("fb"));
  // a recipe's own photos: the cover as the first, the others as the copies
  (state?.meals ?? []).forEach(rec("meal"));
  // a recipe's screenshots (0.2.16, board IM, IM6): the cook's own reference, src:<recipeId>:<n>, never a cover
  (state?.meals ?? []).forEach((m: any) => { if (m?.id && Array.isArray(m.shots)) m.shots.forEach((x: unknown, n: number) => { if (isData(x)) out.set(`src:${m.id}:${n + 1}`, x); }); });
  // DT175a (0.3.18): a recipe's step pictures, step:<recipeId>:<n>, n the step's place + 1
  (state?.meals ?? []).forEach((m: any) => { if (m?.id && Array.isArray(m.stepPics)) m.stepPics.forEach((x: unknown, n: number) => { if (isData(x)) out.set(`step:${m.id}:${n + 1}`, x); }); });
  const lib = libraryIds(state);
  copiesOf(state).filter((f) => !lib.has(f.id)).forEach(food);
  // 0.3.67: the plate's photos, the cook's and the plates saved for later, loose:<id>
  for (const [k, v] of loosePhotosOf(state)) out.set(k, v);
  return out;
}

// What a food or a card says about its photos, for the other phones: the fingerprint of the preview first, then of each
// larger copy, "" where there is none. Only from photos that are here; undefined when they have not loaded.
export function photoSigsOf(x: any): string[] | undefined {
  if (!x || typeof x !== "object") return undefined;
  if (Array.isArray(x.photos)) return [isData(x.photo) ? sig(x.photo) : "", ...x.photos.map((p: unknown) => (isData(p) ? sig(p) : ""))];
  if (isData(x.photo)) return [sig(x.photo)];
  return undefined;
}
const loaded = (f: any) => Array.isArray(f?.photos) || isData(f?.photo);
const same = (a?: string[], b?: string[]) => Boolean(a && b && a.join() === b.join());

// Photos another phone added or changed: a food from the account says which photos it has (photoSigs); where this phone
// doesn't hold them yet, these are the keys to fetch, with the fingerprint each should have.
export function photosWanted(state: any): Map<string, string> {
  const out = new Map<string, string>();
  for (const f of state?.foods ?? []) {
    const want: string[] | undefined = Array.isArray(f?.photoSigs) ? f.photoSigs : undefined;
    if (!f?.id || !want || loaded(f)) continue;
    want.forEach((s, n) => { if (s) out.set(n === 0 ? `food:${f.id}` : `food:${f.id}:${n}`, s); });
  }
  for (const fb of state?.feedback ?? []) {
    const want: string[] | undefined = Array.isArray(fb?.photoSigs) ? fb.photoSigs : undefined;
    if (!fb?.id || !want || loaded(fb)) continue;
    want.forEach((s, n) => { if (s) out.set(n === 0 ? `fb:${fb.id}` : `fb:${fb.id}:${n}`, s); });
  }
  for (const m of state?.meals ?? []) {
    const want: string[] | undefined = Array.isArray(m?.photoSigs) ? m.photoSigs : undefined;
    if (!m?.id || !want || loaded(m)) continue;
    want.forEach((s, n) => { if (s) out.set(n === 0 ? `meal:${m.id}` : `meal:${m.id}:${n}`, s); });
  }
  for (const m of state?.meals ?? []) {
    const want: string[] | undefined = Array.isArray(m?.source?.shotSigs) ? m.source.shotSigs : undefined;
    if (!m?.id || !want || Array.isArray(m.shots)) continue;
    want.forEach((s, n) => { if (s) out.set(`src:${m.id}:${n + 1}`, s); });
  }
  for (const m of state?.meals ?? []) {
    const want: string[] | undefined = Array.isArray(m?.stepPicSigs) ? m.stepPicSigs : undefined;
    if (!m?.id || !want || Array.isArray(m.stepPics)) continue;
    want.forEach((s, n) => { if (s) out.set(`step:${m.id}:${n + 1}`, s); });
  }
  // 0.3.67: a loose photo's key names the photo itself, so any copy under it is the right one ("#")
  for (const k of looseWanted(state)) out.set(k, "#");
  return out;
}

// Puts photos back where they belong, only where the state has none: what the state already holds is never replaced.
// A food whose list of photos is empty on purpose ([]) stays empty. A food that says which photos it has (photoSigs) gets
// them only as a whole set, each one the right one: from the phone's store when its fingerprint matches, or as fetched
// from the account (accept). Never half a set, so this phone can't send back fewer photos than the food has.
export function withPhotos<T>(state: T, photos: Map<string, string>, accept?: Set<string>): T {
  if (!photos.size) return state;
  const s: any = state;
  let changed = false;
  const rec = (pre: string) => (f: any) => {
    if (!f || !f.id) return f;
    if (Array.isArray(f.photos) && f.photos.length === 0 && !f.photo) return f;
    const want: string[] | undefined = Array.isArray(f.photoSigs) ? f.photoSigs : undefined;
    if (want) {
      if (loaded(f) || !want.some(Boolean)) return f;
      const pick = (k: string, n: number) => { const x = photos.get(k); return x && (accept?.has(k) || sig(x) === want[n]) ? x : undefined; };
      const thumb = want[0] ? pick(`${pre}:${f.id}`, 0) : undefined;
      if (want[0] && !thumb) return f;
      const more: string[] = [];
      for (let n = 1; n < want.length; n++) { const x = want[n] ? pick(`${pre}:${f.id}:${n}`, n) : undefined; if (!x) return f; more.push(x); }
      changed = true;
      return { ...f, photo: thumb, photos: want.length > 1 ? more : undefined };
    }
    const thumb = f.photo ?? photos.get(`${pre}:${f.id}`);
    let more = f.photos as string[] | undefined;
    if (!more) {
      const found: string[] = [];
      for (let n = 1; n <= 12; n++) { const x = photos.get(`${pre}:${f.id}:${n}`); if (!x) break; found.push(x); }
      if (found.length) more = found;
    }
    if (thumb === f.photo && more === f.photos) return f;
    changed = true;
    return { ...f, photo: thumb, photos: more };
  };
  const food = rec("food"), card = rec("fb"), recipe0 = rec("meal");
  // screenshots come back only as a whole set, each the right one
  const recipe1 = (m: any) => {
    const r = recipe0(m);
    const want: string[] | undefined = Array.isArray(m?.source?.shotSigs) ? m.source.shotSigs : undefined;
    if (!m?.id || !want || !want.length || Array.isArray(m.shots)) return r;
    const got: string[] = [];
    for (let n = 0; n < want.length; n++) { const x = photos.get(`src:${m.id}:${n + 1}`); if (!x || !(accept?.has(`src:${m.id}:${n + 1}`) || sig(x) === want[n])) return r; got.push(x); }
    changed = true;
    return { ...r, shots: got };
  };
  // DT175a: step pictures come back only as a whole set too; a place without a picture ("") stays empty
  const recipe = (m: any) => {
    const r = recipe1(m);
    const want: string[] | undefined = Array.isArray(m?.stepPicSigs) ? m.stepPicSigs : undefined;
    if (!m?.id || !want || !want.some(Boolean) || Array.isArray(m.stepPics)) return r;
    const got: (string | null)[] = [];
    for (let n = 0; n < want.length; n++) {
      if (!want[n]) { got.push(null); continue; }
      const k = `step:${m.id}:${n + 1}`, x = photos.get(k);
      if (!x || !(accept?.has(k) || sig(x) === want[n])) return r;
      got.push(x);
    }
    changed = true;
    return { ...r, stepPics: got };
  };
  const inItems = (items: any[] | undefined) => (items ?? []).map((i: any) => (i?.food ? { ...i, food: food(i.food) } : i));
  const next = {
    ...s,
    foods: (s.foods ?? []).map(food),
    feedback: (s.feedback ?? []).map((fb: any) => {
      const withOwn = card(fb);
      return { ...withOwn, meal: fb.meal ? { ...fb.meal, items: inItems(fb.meal.items) } : fb.meal };
    }),
    items: inItems(s.items),
    meals: (s.meals ?? []).map((m: any) => ({ ...recipe(m), items: inItems(m.items) })),
  };
  // 0.3.67: loose photos come back where the state names them
  return looseIn(changed ? next : state, photos);
}
// Whether this phone's photos of a food or card are the ones the account's copy names (or the account names none)
export const samePhotos = (local: any, remote: any) => !Array.isArray(remote?.photoSigs) || !loaded(local) || same(photoSigsOf(local), remote.photoSigs);

// The saved data without the photos that are safely in the photo store. A food or a card keeps its photos in the saved
// data until every one of them is confirmed in the store, so nothing is ever only in memory. Copies of a library food
// carry no photos in the saved data at all: they come back from the library's.
export function withoutStored<T>(state: T, stored: Set<string>): T {
  const s: any = structuredClone(state);
  const lib = libraryIds(s);
  const food = (f: any, copy = false) => {
    if (!f || !f.id) return;
    if (copy && lib.has(f.id)) { delete f.photo; delete f.photos; return; }
    const keys = [...(isData(f.photo) ? [`food:${f.id}`] : []), ...((f.photos ?? []) as string[]).map((_, n) => `food:${f.id}:${n + 1}`)];
    if (!keys.length || !keys.every((k) => stored.has(k))) return;
    f.photoCount = Array.isArray(f.photos) ? f.photos.length : 0;
    if (!copy) f.photoSigs = photoSigsOf(f);
    delete f.photo; delete f.photos;
  };
  (s.foods ?? []).forEach((f: any) => food(f));
  copiesOf(s).forEach((f) => food(f, true));
  (s.feedback ?? []).forEach((fb: any) => {
    if (!fb || !fb.id) return;
    const keys = [...(isData(fb.photo) ? [`fb:${fb.id}`] : []), ...((fb.photos ?? []) as string[]).map((_, n) => `fb:${fb.id}:${n + 1}`)];
    if (!keys.length || !keys.every((k) => stored.has(k))) return;
    fb.photoCount = Array.isArray(fb.photos) ? fb.photos.length : 0;
    fb.photoSigs = photoSigsOf(fb); fb.hasPhoto = isData(fb.photo);
    delete fb.photo; delete fb.photos;
  });
  (s.meals ?? []).forEach((m: any) => {
    if (!m || !m.id) return;
    const keys = [...(isData(m.photo) ? [`meal:${m.id}`] : []), ...((m.photos ?? []) as string[]).map((_, n) => `meal:${m.id}:${n + 1}`)];
    if (!keys.length || !keys.every((k) => stored.has(k))) return;
    m.photoCount = Array.isArray(m.photos) ? m.photos.length : 0;
    m.photoSigs = photoSigsOf(m);
    delete m.photo; delete m.photos;
  });
  (s.meals ?? []).forEach((m: any) => {
    if (!m || !m.id || !Array.isArray(m.shots) || !m.source) return;
    const keys = (m.shots as string[]).map((_, n) => `src:${m.id}:${n + 1}`);
    if (!keys.every((k) => stored.has(k))) return;
    m.source.shotSigs = (m.shots as string[]).map((x) => (isData(x) ? sig(x) : ""));
    delete m.shots;
  });
  (s.meals ?? []).forEach((m: any) => {
    if (!m || !m.id || !Array.isArray(m.stepPics)) return;
    const keys = (m.stepPics as (string | null)[]).map((x, n) => (isData(x) ? `step:${m.id}:${n + 1}` : null)).filter(Boolean) as string[];
    if (!keys.every((k) => stored.has(k))) return;
    m.stepPicSigs = stepPicSigsOf(m);
    delete m.stepPics;
  });
  return s;
}

// A key as a file name in the account: food:abc:2 becomes food~abc~2.jpg
export const fileOf = (key: string) => `${key.replace(/:/g, "~")}.jpg`;
export const keyOf = (file: string) => file.replace(/\.jpg$/, "").replace(/~/g, ":");

// A photo that left the state is removed from the phone and the account only when what it belonged to is gone.
// For a library food, the library decides: the food is gone, or its list of photos is shorter than the key's number,
// or it has no photos left at all ([] and no preview). A food whose photos have not loaded yet never loses them.
// A food that left the library keeps its photos while a plate, a meal or a card still shows it.
export function isOrphan(key: string, state: any): boolean {
  const [kind, id, n] = key.split(":");
  // 0.3.67: a loose photo goes when nothing in the state names it any more
  if (kind === "loose") return !looseIdsOf(state).has(id);
  // a recipe's photo: gone with the recipe, with a cover removed, or past the end of its list
  if (kind === "meal") {
    const m = (state?.meals ?? []).find((x: any) => x?.id === id);
    if (!m) return true;
    if (!Array.isArray(m.photos)) return false;
    return n ? m.photos.length < Number(n) : !isData(m.photo);
  }
  // a recipe's screenshot: gone with the recipe, or past the end of its list
  if (kind === "src") {
    const m = (state?.meals ?? []).find((x: any) => x?.id === id);
    if (!m) return true;
    if (!Array.isArray(m.shots)) return !Array.isArray(m.source?.shotSigs);
    return m.shots.length < Number(n);
  }
  // DT175a: a step picture: gone with the recipe, or its place emptied, or past the end of the list
  if (kind === "step") {
    const m = (state?.meals ?? []).find((x: any) => x?.id === id);
    if (!m) return true;
    const k = Number(n) - 1;
    if (Array.isArray(m.stepPics)) return k >= m.stepPics.length || !isData(m.stepPics[k]);
    if (Array.isArray(m.stepPicSigs)) return k >= m.stepPicSigs.length || !m.stepPicSigs[k];
    return true;
  }
  if (kind === "fb") {
    const fb = (state?.feedback ?? []).find((f: any) => f?.id === id);
    if (!fb) return true;
    if (!n) return false;
    return Array.isArray(fb.photos) ? fb.photos.length < Number(n) : false;
  }
  const lib = (state?.foods ?? []).find((f: any) => f?.id === id);
  if (lib) {
    if (!Array.isArray(lib.photos)) return false;
    return n ? lib.photos.length < Number(n) : lib.photos.length === 0 && !lib.photo;
  }
  const copies = copiesOf(state).filter((f) => f.id === id);
  if (!copies.length) return true;
  if (!n) return false;
  const lists = copies.filter((f: any) => Array.isArray(f.photos));
  return lists.length > 0 && lists.every((f: any) => f.photos.length < Number(n));
}
// B179 (0.3.203, board B179): which photos may be deleted, in the account and in the phone's store. A photo whose record is
// still on the phone follows isOrphan, as before: the person removed a cover or shortened a list. A photo whose record is
// NOT on the phone goes only when the list of records holds that record's deleted note ("-"): the person deleted it. While
// the list says the phone still has the record, or never knew it, the photo stays: on 29 November 2026 a phone that had lost
// its recipes and foods deleted every one of their photos. `known` is the records list of a signed-in phone; a phone with no
// account has no list (null), and isOrphan decides alone.
const recordOf = (key: string): { kind: "recipes" | "cards" | "foods"; id: string } | null => {
  const [kind, id] = key.split(":");
  if (kind === "loose" || !id) return null;
  return { kind: kind === "meal" || kind === "src" || kind === "step" ? "recipes" : kind === "fb" ? "cards" : "foods", id };
};
// DT359 (0.3.205): `kept` names the records in the bin (kind/id): their photos stay for the bin's 30 days.
export function mayDropPhoto(key: string, state: any, known: Record<string, { sig: string }> | null, kept: ReadonlySet<string> | null = null): boolean {
  if (!isOrphan(key, state)) return false;
  const r = recordOf(key);
  if (r && kept?.has(`${r.kind}/${r.id}`)) return false;
  if (!r || !known) return true;
  const list = r.kind === "recipes" ? state?.meals : r.kind === "cards" ? state?.feedback : state?.foods;
  if ((list ?? []).some((x: any) => x?.id === r.id)) return true;
  return known[`${r.kind}/${r.id}`]?.sig === "-";
}
// previews first: a key without a copy number
export const isPreview = (key: string) => key.split(":").length === 2;

// ---- the phone's photo store ----
const DB_NAME = "chefmealan-photos", OS = "photos";
let dbp: Promise<IDBDatabase> | null = null;
function open(): Promise<IDBDatabase> {
  if (!dbp) dbp = new Promise((res, rej) => {
    try {
      const r = indexedDB.open(DB_NAME, 1);
      r.onupgradeneeded = () => { r.result.createObjectStore(OS); };
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
      r.onblocked = () => rej(new Error("photo store blocked"));
    } catch (e) { rej(e); }
  });
  return dbp;
}
const tx = async <R,>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<R> | void): Promise<R | undefined> => {
  const db = await open();
  return new Promise((res, rej) => {
    const t = db.transaction(OS, mode);
    const req = fn(t.objectStore(OS));
    t.oncomplete = () => res(req ? (req as IDBRequest<R>).result : undefined);
    t.onerror = () => rej(t.error);
    t.onabort = () => rej(t.error ?? new Error("aborted"));
  });
};
// true when this browser gives us a photo store; private windows and old browsers may not
export async function storeOk(): Promise<boolean> {
  try { await tx("readwrite", (s) => s.put("ok", "__probe")); return true; } catch { return false; }
}
export async function storeAll(): Promise<Map<string, string>> {
  const db = await open();
  return new Promise((res, rej) => {
    const out = new Map<string, string>();
    const t = db.transaction(OS, "readonly");
    const c = t.objectStore(OS).openCursor();
    c.onsuccess = () => { const cur = c.result; if (cur) { if (String(cur.key) !== "__probe" && isData(cur.value)) out.set(String(cur.key), cur.value as string); cur.continue(); } };
    t.oncomplete = () => res(out);
    t.onerror = () => rej(t.error);
  });
}
export async function storePut(entries: [string, string][]) {
  if (!entries.length) return;
  await tx("readwrite", (s) => { for (const [k, v] of entries) s.put(v, k); });
}
export async function storeDel(keys: string[]) {
  if (!keys.length) return;
  await tx("readwrite", (s) => { for (const k of keys) s.delete(k); });
}
export async function storeClear() {
  try { await tx("readwrite", (s) => s.clear()); } catch { /* nothing to clear */ }
}

// A food's real photos (board C9, Milan, 8 October 2026): a drawn picture (an SVG icon) is never one of them, so it never
// shows as a photo, and the first real photo added takes its place as the food's picture. The main photo is the first.
export const isDrawn = (x: string | null | undefined) => typeof x === "string" && x.startsWith("data:image/svg");
export function realPhotosOf(f: { photos?: string[]; photo?: string } | null | undefined): string[] {
  if (!f) return [];
  return (f.photos?.length ? f.photos : f.photo ? [f.photo] : []).filter((x) => x && !isDrawn(x));
}

// A recipe's photos in order (0.2.5+r10, board S3, R4 to R6): the cover first, then the others. Kept on the recipe as the
// cover (photo) and the others (photos), the same shape as a food, so the photo store and the account treat them alike.
export const recipePhotosOf = (m: { photo?: string; photos?: string[] } | null | undefined): string[] =>
  m ? [m.photo, ...(m.photos ?? [])].filter(isData) : [];
export const withRecipePhotos = (list: string[]) => ({ photo: list[0], photos: list.slice(1) });
// whether a recipe has photos of its own, here or on another phone still to be fetched
export const recipeHasPhotos = (m: any) => recipePhotosOf(m).length > 0 || (Array.isArray(m?.photoSigs) && m.photoSigs.some(Boolean));

// DT175a (0.3.18, board Stories123): a picture per step, Beta. A picture belongs to the step's words: a step rewritten loses it
export const stepPicSigsOf = (m: any): string[] | undefined => (Array.isArray(m?.stepPics) ? m.stepPics.map((x: unknown) => (isData(x) ? sig(x) : "")) : undefined);
export function stripStepPics(m: any) { if (m && Array.isArray(m.stepPics)) { m.stepPicSigs = stepPicSigsOf(m); delete m.stepPics; } }
export type StepPic = { src: string; by: "me" | "ai" };
export function stepPicOf(m: { stepPics?: (string | null)[]; stepPicMeta?: ({ by: "me" | "ai"; step: string } | null)[] } | null | undefined, step: string): StepPic | null {
  if (!m || !Array.isArray(m.stepPics) || !Array.isArray(m.stepPicMeta)) return null;
  const n = m.stepPicMeta.findIndex((x) => x?.step === step);
  const src = n >= 0 ? m.stepPics[n] : null;
  return src && isData(src) ? { src, by: m.stepPicMeta[n]!.by } : null;
}
// DT276 step 2 (0.3.129, board Stories205; Coach Milan 10 November 22:37, Go): a step can have two or more pictures. The
// store is the same list: a place k below the number of steps holds step k's first picture, as before; the places after
// the steps hold the other pictures, each named by its step's words. So the files, the fingerprints and the other phones
// treat them as they always did.
type Pics = { stepPics?: (string | null)[]; stepPicMeta?: ({ by: "me" | "ai"; step: string } | null)[]; steps?: string[] };
// every picture of the step with these words, the first one first
export function stepPicsOf(m: Pics | null | undefined, step: string): StepPic[] {
  if (!m || !Array.isArray(m.stepPics) || !Array.isArray(m.stepPicMeta)) return [];
  const out: StepPic[] = [];
  m.stepPicMeta.forEach((x, n) => { const src = m.stepPics![n]; if (x?.step === step && src && isData(src)) out.push({ src, by: x.by }); });
  return out;
}
const lists = (m: Pics, len: number) => { const n = Math.max(len, m.stepPics?.length ?? 0, m.stepPicMeta?.length ?? 0);
  return { pics: Array.from({ length: n }, (_, i) => m.stepPics?.[i] ?? null), meta: Array.from({ length: n }, (_, i) => m.stepPicMeta?.[i] ?? null) }; };
// the list without empty places at its end, never shorter than the steps
const trimmed = (pics: (string | null)[], meta: ({ by: "me" | "ai"; step: string } | null)[], steps: number) => {
  let n = pics.length; while (n > steps && !pics[n - 1]) n--;
  return { stepPics: pics.slice(0, n), stepPicMeta: meta.slice(0, n) };
};
// the patch that sets (or, with null, removes) the first picture of the step at place k with these words; its other
// pictures stay
export function setStepPic(m: Pics, k: number, pic: StepPic | null) {
  const steps = m.steps?.length ?? 0, len = Math.max(steps, k + 1);
  const { pics, meta } = lists(m, len);
  const step = m.steps?.[k] ?? "";
  // the same words at another step's place: that picture moves here
  for (let i = 0; i < len; i++) if (i !== k && meta[i]?.step === step) { pics[i] = null; meta[i] = null; }
  pics[k] = pic ? pic.src : null; meta[k] = pic ? { by: pic.by, step } : null;
  // the first picture removed: the next one of the step takes its place
  if (!pic) { const n = meta.findIndex((x, i) => i >= len && x?.step === step && !!pics[i]); if (n >= 0) { pics[k] = pics[n]; meta[k] = meta[n]; pics[n] = null; meta[n] = null; } }
  return trimmed(pics, meta, steps);
}
// one more picture for the step at place k: its first when it has none, else after the ones it has. The same picture twice is once
export function addStepPic(m: Pics, k: number, pic: StepPic) {
  const step = m.steps?.[k] ?? "";
  const has = stepPicsOf(m, step);
  if (!has.length) return setStepPic(m, k, pic);
  if (has.some((x) => x.src === pic.src)) return {};
  const { pics, meta } = lists(m, m.steps?.length ?? 0);
  const free = pics.findIndex((x, i) => i >= (m.steps?.length ?? 0) && !x);
  if (free >= 0) { pics[free] = pic.src; meta[free] = { by: pic.by, step }; } else { pics.push(pic.src); meta.push({ by: pic.by, step }); }
  return { stepPics: pics, stepPicMeta: meta };
}
// this picture off the step at place k; the others stay, and the next one is the first
export function removeStepPic(m: Pics, k: number, src: string) {
  const step = m.steps?.[k] ?? "", steps = m.steps?.length ?? 0;
  if (stepPicOf(m, step)?.src === src) return setStepPic(m, k, null);
  const { pics, meta } = lists(m, steps);
  const n = meta.findIndex((x, i) => x?.step === step && pics[i] === src);
  if (n < 0) return {};
  pics[n] = null; meta[n] = null;
  return trimmed(pics, meta, steps);
}
// this picture becomes the step's first: the one the recipe page and Watch the steps show
export function firstStepPic(m: Pics, k: number, src: string) {
  const step = m.steps?.[k] ?? "";
  const { pics, meta } = lists(m, Math.max(m.steps?.length ?? 0, k + 1));
  const n = meta.findIndex((x, i) => x?.step === step && pics[i] === src);
  if (n < 0 || n === k) return {};
  [pics[k], pics[n]] = [pics[n], pics[k]]; [meta[k], meta[n]] = [meta[n], meta[k]];
  if (!pics[n]) meta[n] = null;
  return { stepPics: pics, stepPicMeta: meta };
}
// after the steps changed: each picture follows its words to the step's new place; a step rewritten loses its pictures
export function alignStepPics(m: { stepPics?: (string | null)[]; stepPicMeta?: ({ by: "me" | "ai"; step: string } | null)[]; stepPicSigs?: string[] }, steps: string[]) {
  if (!Array.isArray(m.stepPicMeta) || !m.stepPicMeta.some(Boolean)) return {};
  if (!Array.isArray(m.stepPics)) return {}; // not on this phone yet: left as they are
  const all = steps.map((t) => stepPicsOf(m, t));
  const pics: (string | null)[] = all.map((x) => x[0]?.src ?? null);
  const meta: ({ by: "me" | "ai"; step: string } | null)[] = all.map((x, k) => (x[0] ? { by: x[0].by, step: steps[k] } : null));
  // the other pictures after the steps, a step written twice only once
  const seen = new Set<string>();
  all.forEach((x, k) => { if (seen.has(steps[k])) return; seen.add(steps[k]); x.slice(1).forEach((p) => { pics.push(p.src); meta.push({ by: p.by, step: steps[k] }); }); });
  steps.forEach((t, k) => { if (steps.indexOf(t) !== k) { pics[k] = null; meta[k] = null; } });
  return { stepPics: pics, stepPicMeta: meta };
}
// DT280 (0.3.132, board Stories207; Coach Milan 11 November 07:46 to 18:12, Go): one gallery for the recipe. Every photo of
// the recipe in one row: its own photos first (the first is the cover), then the photos that sit only on steps. A photo on
// a step carries the step's number. The two lists stay as they are stored; the gallery is how they are shown and changed,
// so old recipes need nothing carried over. 12 photos per recipe (Coach Milan 17:59), steps included.
export const MAX_GALLERY = 12;
export type GalleryPhoto = { src: string; steps: number[]; own: boolean; by: "me" | "ai" };
type WithPhotos = Pics & { photo?: string; photos?: string[]; photoAi?: string[] };
// DT283 (0.3.137, board Stories210; Coach Milan 12 November 07:44, Go): who made each of the recipe's own photos. A step
// picture says so in stepPicMeta; an own photo drawn by AI is named in photoAi by its fingerprint, so the mark survives the
// account, where the photos themselves are files
const ownBy = (m: WithPhotos, src: string): "me" | "ai" => (Array.isArray(m.photoAi) && m.photoAi.includes(sig(src)) ? "ai" : "me");
const withAi = (m: WithPhotos, src: string, ai: boolean) => { const s = sig(src), cur = (m.photoAi ?? []).filter((x) => x !== s); return ai ? [...cur, s] : cur; };
export function galleryOf(m: WithPhotos | null | undefined): GalleryPhoto[] {
  if (!m) return [];
  const out: GalleryPhoto[] = recipePhotosOf(m).map((src) => ({ src, steps: [], own: true, by: ownBy(m, src) }));
  const steps = m.steps ?? [];
  steps.forEach((t, k) => {
    if (steps.indexOf(t) !== k) return;
    for (const p of stepPicsOf(m, t)) { let g = out.find((x) => x.src === p.src); if (!g) { g = { src: p.src, steps: [], own: false, by: p.by }; out.push(g); } else if (p.by === "ai") g.by = "ai"; if (!g.steps.includes(k)) g.steps.push(k); }
  });
  return out;
}
// the photo on step k, or on no step (null). It leaves every step it was on. On a step it leaves the recipe's own photos,
// unless it is the cover; on no step it is one of the recipe's own photos
export function placePhoto(m: WithPhotos, src: string, k: number | null) {
  const g = galleryOf(m).find((x) => x.src === src); if (!g) return {};
  let x: WithPhotos = { ...m };
  for (const j of g.steps) x = { ...x, ...removeStepPic(x, j, src) };
  if (k !== null) x = { ...x, ...addStepPic(x, k, { src, by: g.by }) };
  const own = recipePhotosOf(m), at = own.indexOf(src);
  const next = k !== null ? (at > 0 ? own.filter((y) => y !== src) : own) : at >= 0 ? own : [...own, src];
  // DT283: who made it goes with the photo
  const ai = next.includes(src) ? withAi(m, src, g.by === "ai") : withAi(m, src, false);
  return { stepPics: x.stepPics ?? [], stepPicMeta: x.stepPicMeta ?? [], ...(next.join("|") !== own.join("|") ? withRecipePhotos(next) : {}), ...(ai.join("|") !== (m.photoAi ?? []).join("|") ? { photoAi: ai } : {}) };
}
// the photo first among the recipe's own photos: the cover. A photo that was only on a step stays on it too
export function makeCover(m: WithPhotos, src: string) {
  const own = recipePhotosOf(m), by = galleryOf(m).find((x) => x.src === src)?.by;
  // DT283: a step picture drawn by AI stays marked as the cover
  return { ...withRecipePhotos([src, ...own.filter((y) => y !== src)]), ...(by === "ai" && !own.includes(src) ? { photoAi: withAi(m, src, true) } : {}) };
}
// the photo out of the recipe: off every step and out of its own photos
export function deletePhoto(m: WithPhotos, src: string) {
  const g = galleryOf(m).find((x) => x.src === src); if (!g) return {};
  let x: WithPhotos = { ...m };
  for (const j of g.steps) x = { ...x, ...removeStepPic(x, j, src) };
  const own = recipePhotosOf(m);
  return { ...(g.steps.length ? { stepPics: x.stepPics ?? [], stepPicMeta: x.stepPicMeta ?? [] } : {}), ...(own.includes(src) ? withRecipePhotos(own.filter((y) => y !== src)) : {}),
    ...(m.photoAi?.includes(sig(src)) ? { photoAi: withAi(m, src, false) } : {}) };
}
// DT283: who made this photo, My photo or Drawn by AI; on every step it is on, and as one of the recipe's own photos
export function setPhotoBy(m: WithPhotos, src: string, by: "me" | "ai") {
  const out: { photoAi?: string[]; stepPicMeta?: ({ by: "me" | "ai"; step: string } | null)[] } = {};
  if (recipePhotosOf(m).includes(src)) out.photoAi = withAi(m, src, by === "ai");
  if (Array.isArray(m.stepPics) && Array.isArray(m.stepPicMeta) && m.stepPics.includes(src)) out.stepPicMeta = m.stepPicMeta.map((x, i) => (x && m.stepPics![i] === src ? { ...x, by } : x));
  return out;
}
// every step has its picture: Watch the steps can play
export const allStepPics = (m: any, steps: string[]) => steps.length > 0 && steps.every((t) => !!stepPicOf(m, t));

// ---- loose photos (0.3.67, Coach Milan 3 November 07:55, Go; the account's free daily writes were passed) ----
// Photos that live outside the foods, recipes and cards: the plate's photo and its other photos (photo.image, photo.more),
// the cook's step and meal photos, and the plates and cooks saved for later. They used to ride as text in the account's copy,
// so every save wrote them again. Now each is a file, loose:<id> (the id from the photo itself), and the account's copy holds
// pf:<id> in its place. The phone that took it keeps the photo; another phone fetches the file.
export const LOOSE_MIN = 2048, LOOSE_REF = "pf:";
const HANDLED = new Set(["foods", "items", "meals", "feedback"]);
const idCache = new Map<string, string>();
export function looseId(data: string): string {
  const hit = idCache.get(data);
  if (hit) return hit;
  let a = 0x811c9dc5, b = 5381;
  for (let i = 0; i < data.length; i++) { const c = data.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = (Math.imul(b, 33) + c) | 0; }
  const id = `${data.length.toString(36)}${(a >>> 0).toString(36)}${(b >>> 0).toString(36)}`;
  if (idCache.size > 64) idCache.clear();
  idCache.set(data, id);
  return id;
}
export const isLoose = (x: unknown): x is string => isData(x) && x.startsWith("data:image") && x.length >= LOOSE_MIN;
export const isLooseRef = (x: unknown): x is string => typeof x === "string" && x.startsWith(LOOSE_REF) && x.length < 64;
// Every loose photo or reference in the state, outside the foods, recipes and cards (which have their own keys) and outside
// any food (a food's photos come from the library). f returns what takes the value's place; the state is never changed:
// the result shares every branch that did not change, and is the state itself when nothing did.
export function mapLoose<T>(state: T, f: (v: string) => string): T {
  const walk = (v: any, key: string, top: boolean): any => {
    if (typeof v === "string") return isLoose(v) || isLooseRef(v) ? f(v) : v;
    if (!v || typeof v !== "object" || key === "food") return v;
    if (Array.isArray(v)) { let ch = false; const out = v.map((x) => { const y = walk(x, "", false); if (y !== x) ch = true; return y; }); return ch ? out : v; }
    let ch = false; const out: any = {};
    for (const k of Object.keys(v)) { const x = v[k]; const y = top && HANDLED.has(k) ? x : walk(x, k, false); if (y !== x) ch = true; out[k] = y; }
    return ch ? out : v;
  };
  return walk(state, "", true);
}
export function eachLoose(state: unknown, f: (v: string) => void) { mapLoose(state, (v) => { f(v); return v; }); }
// the ids a state holds, as photos or as references; one walk per state
const idsOf = new WeakMap<object, Set<string>>();
export function looseIdsOf(state: any): Set<string> {
  if (!state || typeof state !== "object") return new Set();
  let s = idsOf.get(state);
  if (!s) { const out = new Set<string>(); eachLoose(state, (v) => out.add(isLooseRef(v) ? v.slice(LOOSE_REF.length) : looseId(v))); idsOf.set(state, (s = out)); }
  return s;
}
// the account's copy: each loose photo as its reference
// 0.3.71 (Coach Milan 3 November 15:52: a photo read on 2 November was named in the account, its file never sent): with has, only
// a photo whose file the account confirmed is named; the others stay in the copy as they are until their file is up
export const looseOut = <T,>(state: T, has?: (key: string) => boolean): T => mapLoose(state, (v) => (isLooseRef(v) ? v : has && !has(`loose:${looseId(v)}`) ? v : LOOSE_REF + looseId(v)));
// back from the account: each reference this phone holds the photo for (by key loose:<id>) becomes the photo again
export const looseIn = <T,>(state: T, photos: Map<string, string>): T => (photos.size ? mapLoose(state, (v) => (isLooseRef(v) ? photos.get(`loose:${v.slice(LOOSE_REF.length)}`) ?? v : v)) : state);
// the photos a state holds, by key
export function loosePhotosOf(state: unknown): Map<string, string> { const out = new Map<string, string>(); eachLoose(state, (v) => { if (!isLooseRef(v)) out.set(`loose:${looseId(v)}`, v); }); return out; }
// the references a state holds without the photo
export function looseWanted(state: unknown): string[] { const out: string[] = []; eachLoose(state, (v) => { if (isLooseRef(v)) out.push(`loose:${v.slice(LOOSE_REF.length)}`); }); return out; }

// ---- 0.3.133 (Coach Milan 11 November 20:29, Go): photos named on this phone that are not saved ----
// Five photos were named in Coach Milan's data with no copy on the phone and none in the account. Where each one sits, and a
// log of what happened to photos here (a failed save, a photo taken off the phone or the account), so the cause shows.
export type MissingPhoto = { key: string; where: string; at?: string };
export function looseMissing(state: any): MissingPhoto[] {
  const out: MissingPhoto[] = [];
  const walk = (v: any, where: string, at: string | undefined, top: boolean) => {
    if (typeof v === "string") { if (isLooseRef(v)) out.push({ key: `loose:${v.slice(LOOSE_REF.length)}`, where, at }); return; }
    if (!v || typeof v !== "object") return;
    const here = typeof v.at === "string" ? v.at : typeof v.startedAt === "string" ? v.startedAt : typeof v.createdAt === "string" ? v.createdAt : at;
    if (Array.isArray(v)) { v.forEach((x) => walk(x, where, here, false)); return; }
    for (const k of Object.keys(v)) { if ((top && HANDLED.has(k)) || k === "food") continue; walk(v[k], top ? k : where, here, false); }
  };
  walk(state, "", undefined, true);
  return out;
}
export type PhotoLogEntry = { at: string; key: string; what: "phone-failed" | "phone-deleted" | "account-failed" | "account-deleted" | "not-in-account"; why?: string };
const PHOTO_LOG = "chefmealan-photo-log";
export function photoLog(): PhotoLogEntry[] { try { const x = JSON.parse(localStorage.getItem(PHOTO_LOG) || "[]"); return Array.isArray(x) ? x : []; } catch { return []; } }
export function logPhoto(e: Omit<PhotoLogEntry, "at">) {
  try { localStorage.setItem(PHOTO_LOG, JSON.stringify([{ at: new Date().toISOString(), ...e }, ...photoLog()].slice(0, 40))); } catch { /* the log is a help, never a need */ }
}
