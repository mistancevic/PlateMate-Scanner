// Storage release 2 (canvas boards S0 to S2, approved 7 October 2026): one record per food, recipe and card, each with
// its own "changed at" time. A phone sends only the records that changed; when it reads the account it takes the newest
// of each record, one by one, so two changes on two phones are both kept. A deleted record leaves a "deleted" note, so
// the other phone deletes it too instead of bringing it back. Pure functions here; the account calls are in cloud.ts.
import { photoSigsOf, samePhotos, sig, stripStepPics } from "./photos";
import { cleanMealNames, cleanCardNames, cleanFoodNames } from "./entities";
import { fixMoves } from "./pilot";
// R1 (0.2.29): a record from the account with the page's codes in its names reads as letters; the clean copy goes back up
const cleanNames = (kind: Kind, d: any) => (kind === "foods" ? cleanFoodNames(d) : kind === "recipes" ? cleanMealNames(d) : cleanCardNames(d));
export type Kind = "foods" | "recipes" | "cards";
export const KINDS: Kind[] = ["foods", "recipes", "cards"];
// what this phone last sent or took, per record: the fingerprint of its content and its "changed at"; "-" is a deleted note
export type Known = Record<string, { sig: string; at: string }>;
// DT359: a deleted note may keep the record's content for 30 days (`bin`); `purged` says it was removed for good
export type RemoteRec = { id: string; data: any | null; at: string; deletedAt?: string | null; bin?: any; purged?: boolean };
export type Remote = Record<Kind, RemoteRec[]>;
export type Up = { kind: Kind; id: string; data: any; at: string };
export type Del = { kind: Kind; id: string; at: string; bin?: any; deletedAt?: string; purged?: boolean };

const keyOf = (kind: Kind, id: string) => `${kind}/${id}`;
const listOf = (s: any, kind: Kind): any[] => (kind === "foods" ? s.foods : kind === "recipes" ? s.meals : s.feedback) ?? [];
const withList = (s: any, kind: Kind, list: any[]) => (kind === "foods" ? { ...s, foods: list } : kind === "recipes" ? { ...s, meals: list } : { ...s, feedback: list });

// A record as the account keeps it: no photos (they are files since release 1), nothing undefined.
const stripFood = (f: any) => { if (f && typeof f === "object") { if (Array.isArray(f.photos)) f.photoCount = f.photos.length; else if (f.photo) f.photoCount = 0; delete f.photo; delete f.photos; } };
export function clean(kind: Kind, x: any): any {
  const c = JSON.parse(JSON.stringify(x ?? null));
  if (!c) return c;
  fixMoves(c); // 0.3.57: never a list inside a list in the account
  // which photos it has travels with it (the photos themselves are files), so another phone fetches the right ones
  if (kind === "foods") { const ps = photoSigsOf(c); if (ps) c.photoSigs = ps; stripFood(c); }
  if (kind === "recipes") { const ps = photoSigsOf(c); if (ps) c.photoSigs = ps; stripFood(c); (c.items ?? []).forEach((i: any) => stripFood(i?.food));
    // the screenshots are files too (0.2.16, board IM): the record names them by fingerprint
    stripStepPics(c); // DT175a (0.3.18): step pictures are files too
    if (Array.isArray(c.shots)) { if (c.source) c.source.shotSigs = c.shots.map((x: unknown) => (typeof x === "string" && x.startsWith("data:") ? sig(x) : "")); delete c.shots; } }
  if (kind === "cards") { const ps = photoSigsOf({ photo: c.photo }); if (ps) c.photoSigs = ps; delete c.photo; if (c.meal) delete c.meal.before; /* DT397: a recipe's own, not a meal's */ (c.meal?.items ?? []).forEach((i: any) => stripFood(i?.food)); }
  return c;
}
// a short fingerprint of a record's content, enough to see that it changed
export function sigOf(kind: Kind, x: any): string {
  const s = JSON.stringify(clean(kind, x));
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return `${s.length}:${(h >>> 0).toString(36)}`;
}

// What to send: every record whose content changed since it was last sent or taken, and a deleted note for every record
// this phone knew that is no longer there. Deleted notes are only sent once the account has been read in this session,
// so a phone that opened on an old or empty copy can never delete what it simply doesn't have yet.
// DT358 (0.3.204, board DT358): byHand names the records a person deleted on this phone (kind/id). With it, a deleted note
// goes out only for those: a record that is merely missing from the phone is never deleted in the account. Without it (null),
// the rule of before applies: missing means deleted. The safety valve stays as a second line in both.
export function changes(state: any, known: Known, now: string, mayDelete: boolean, byHand: ReadonlySet<string> | null = null): { ups: Up[]; dels: Del[]; next: Known } {
  const next: Known = { ...known };
  const ups: Up[] = [], dels: Del[] = [];
  for (const kind of KINDS) {
    const ids = new Set<string>();
    for (const x of listOf(state, kind)) {
      if (!x?.id) continue;
      ids.add(x.id);
      const k = keyOf(kind, x.id), sig = sigOf(kind, x);
      if (known[k]?.sig === sig) continue;
      ups.push({ kind, id: x.id, data: clean(kind, x), at: now });
      next[k] = { sig, at: now };
    }
    if (!mayDelete) continue;
    const gone = Object.keys(known).filter((k) => k.startsWith(`${kind}/`) && known[k].sig !== "-" && !ids.has(k.slice(kind.length + 1)));
    const alive = Object.keys(known).filter((k) => k.startsWith(`${kind}/`) && known[k].sig !== "-").length;
    // a safety valve: more than half of a kind gone at once, and more than five, is a copy that went wrong, not a person deleting
    if (gone.length > 5 && gone.length > alive / 2) continue;
    for (const k of gone) {
      if (byHand && !byHand.has(k)) continue; // missing, not deleted by hand: merge takes it from the account again
      dels.push({ kind, id: k.slice(kind.length + 1), at: now });
      next[k] = { sig: "-", at: now };
    }
  }
  return { ups, dels, next };
}

// B179 (0.3.203, board B179; Coach Milan, Go 29 November 2026, 13:37): a phone whose copy went wrong. When more than half of
// a kind, and more than five, are on the list and not on the phone, a person did not delete them: the phone's copy was lost
// (in 0.3.201 a stored copy that could not be read made the app start from empty, and the list stayed). `changes` already
// sends no deleted notes then; here those entries leave the list, so `merge` takes the records from the account again
// instead of reading them as "deleted here, not sent yet". The same measure as the safety valve, so the two never disagree.
export const lostOf = (state: any, known: Known, kind: Kind): string[] => {
  const ids = new Set(listOf(state, kind).map((x: any) => x?.id));
  const mine = Object.keys(known).filter((k) => k.startsWith(`${kind}/`) && known[k].sig !== "-");
  const gone = mine.filter((k) => !ids.has(k.slice(kind.length + 1)));
  return gone.length > 5 && gone.length > mine.length / 2 ? gone : [];
};
export function forgetLost(state: any, known: Known): { known: Known; lost: number } {
  const next: Known = { ...known }; let lost = 0;
  for (const kind of KINDS) for (const k of lostOf(state, known, kind)) { delete next[k]; lost++; }
  return { known: lost ? next : known, lost };
}

// Take the account's records into the phone's copy: for each record the newest wins. A record changed on this phone and
// not sent yet counts as changed at `localAt` (the phone's last change). Photos stay with the phone's copy of a record.
// DT358: opts.byHand as in `changes`: a record the phone knew and no longer has is taken from the account again unless the
// person deleted it by hand (then its deleted note is on its way). opts.take repairs and checks a record as the app's open
// does; a record it refuses (null) is not taken into the phone's copy and is listed in `refused`; it stays in the account.
export type MergeOpts = { byHand?: ReadonlySet<string> | null; take?: (kind: Kind, data: any) => any | null };
export function merge(state: any, remote: Remote, known: Known, localAt: string, opts: MergeOpts = {}): { state: any; known: Known; changed: boolean; refused: { kind: Kind; id: string; data: any }[] } {
  const refused: { kind: Kind; id: string; data: any }[] = [];
  let s = state, changed = false;
  const next: Known = { ...known };
  for (const kind of KINDS) {
    const list = [...listOf(s, kind)];
    const at = new Map(list.map((x, i) => [x.id, i]));
    let touched = false;
    const drop = new Set<string>();
    for (const r of remote[kind] ?? []) {
      const k = keyOf(kind, r.id), kn = next[k];
      const i = at.get(r.id), local = i === undefined ? undefined : list[i];
      const localSig = local ? sigOf(kind, local) : null;
      const localWhen = local ? (kn && kn.sig === localSig ? kn.at : localAt) : kn?.sig === "-" ? kn.at : "";
      if (r.deletedAt) {
        if (local && r.deletedAt >= localWhen) { drop.add(r.id); next[k] = { sig: "-", at: r.deletedAt }; touched = true; }
        else if (!local) next[k] = { sig: "-", at: r.deletedAt };
        continue;
      }
      if (!r.data) continue;
      const taken = opts.take ? opts.take(kind, r.data) : r.data;
      if (taken === null || taken === undefined) { refused.push({ kind, id: r.id, data: r.data }); continue; }
      const data = cleanNames(kind, taken), rawSig = sigOf(kind, r.data);
      const remoteSig = sigOf(kind, data);
      // when the names were cleaned, this phone knows the account's copy as it is, so the clean one is sent up
      const knownSig = rawSig;
      if (local && localSig === remoteSig) { next[k] = { sig: knownSig, at: r.at > localWhen ? r.at : localWhen }; continue; }
      if (!local) {
        if (kn?.sig === "-" && kn.at >= r.at) continue; // deleted here after the account's change
        // deleted here and not sent yet: the account still has the version this phone knew. DT358: only what was deleted by hand
        if (opts.byHand ? opts.byHand.has(k) : kn && kn.sig !== "-" && r.at <= kn.at) continue;
        list.push(data); at.set(r.id, list.length - 1); next[k] = { sig: knownSig, at: r.at }; touched = true;
        continue;
      }
      if (r.at > localWhen) {
        // this phone's photos stay only when they are the ones the newer copy names; otherwise they are fetched again
        const mine = samePhotos(kind === "cards" ? { photo: local.photo } : local, data);
        const keep = !mine ? {} : kind === "foods" || kind === "recipes" ? { photo: local.photo, photos: local.photos } : kind === "cards" ? { photo: local.photo } : {};
        list[i!] = { ...data, ...Object.fromEntries(Object.entries(keep).filter(([, v]) => v !== undefined)) };
        next[k] = { sig: knownSig, at: r.at }; touched = true;
      }
    }
    if (touched) {
      let out = list.filter((x) => !drop.has(x.id));
      if (kind === "cards") out = out.sort((a, b) => (b.createdAt > a.createdAt ? 1 : -1));
      s = withList(s, kind, out); changed = true;
    }
  }
  return { state: s, known: next, changed, refused };
}
