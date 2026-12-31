// B189 (0.4.24): the account in memory, in the place of src/cloud.ts, for a walkthrough that opens the built app signed in. The
// walkthrough holds the account (tests/account/start.cjs) and answers __acct(op, argument), so every phone it opens reads and
// writes the same one, as with the real account. Everything the account does not need stays the app's own code.
export * from "../../src/cloud";
import type { Del, Remote, Up } from "../../src/records";
const ask = (op: string, a: unknown = null): Promise<any> => (window as any).__acct(op, a);
const OUT = "acct-signed-out";
export const cloudEnabled = true;
export function watchUser(cb: (u: any) => void) {
  setTimeout(() => cb(sessionStorage.getItem(OUT) ? null : { uid: "u1", name: "Test", email: "test@example.com", photo: "" }), 30);
  return () => {};
}
export async function signOutCloud() { sessionStorage.setItem(OUT, "1"); }
export const loadCloud = () => ask("main");
export const loadMain = loadCloud;
export const saveCloud = (_uid: string, d: unknown) => ask("saveMain", JSON.parse(JSON.stringify(d)));
export const loadRecords = (): Promise<Remote & { cached: boolean }> => ask("records");
export const saveRecords = (_uid: string, ups: Up[], dels: Del[]) => ask("saveRecords", JSON.parse(JSON.stringify({ ups, dels })));
export const loadPlan = (_uid: string, since: number) => ask("plan", { since });
export const savePlan = (_uid: string, ups: unknown, from?: string) => ask("savePlan", JSON.parse(JSON.stringify({ ups, from: from ?? null })));
const nothing = async () => {}, noList = async (): Promise<any[]> => [];
export const markRecordsMoved = nothing, markPhotosMoved = nothing, dropOldPhotoCopies = nothing, uploadPhoto = nothing, deletePhotoFile = nothing, saveCards = nothing, saveSharedProfile = nothing, clearInboxItem = nothing, publishCoachCode = nothing;
export const loadCards = noList, listPhotoFiles = noList, listClients = noList, loadInbox = noList, loadSharedCards = noList;
export const loadPhotos = async () => new Map<string, string>(), downloadPhoto = async () => "", loadSharedProfile = async () => null, loadClientNotes = async () => ({});
export function installAuthFetch() {}
