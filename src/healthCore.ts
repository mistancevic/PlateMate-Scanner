// DT357, release 2 (0.3.207, board DT357.2c; Coach Milan 29 November 2026, Go 23:55): Health. What a phone reports and what
// the server concludes from it, as plain functions, so the server (server.ts) and the tests use the same rules.
// A signal holds the version, the kind, counts, the account and a random number for the phone. Never a food, a recipe or a
// photo. Two kinds of alarm:
//   aside    a phone could not read stored records and set them aside (DT358)
//   missing  an account has far fewer recipes, foods or meals than the last time it reported, and deleted fewer by hand
// An alarm stays open until the owner closes it. The same kind on the same version joins the open alarm (AC9).
export type Kinds = { recipes: number; foods: number; meals: number };
// B189 (0.4.24): how the phone started: its own stored copy was there, or it was gone and everything came from the account
export type Copy = "there" | "gone";
export type Signal = {
  kind: "aside" | "counts"; v: string; uid: string; dev: string; at: string;
  aside?: Kinds & { whole?: boolean }; counts?: Kinds; del?: Kinds; copy?: Copy;
};
export type CountsDoc = { uid: string; at: string; counts: Kinds };
export type Alarm = { id: string; kind: "aside" | "missing"; v: string; what: string; first: string; last: string; uids: string[]; devs: string[]; state: "open" | "closed"; closedAt?: string; copy?: Copy };
export type LogLine = { id: string; at: string; kind: "aside" | "missing"; v: string; what: string; uid: string; dev: string; alarm: string; copy?: Copy };
export const HEALTH_DAYS = 90;
const KINDS = ["recipes", "foods", "meals"] as const;
const num = (x: unknown) => { const n = Number(x); return Number.isFinite(n) && n >= 0 ? Math.min(100000, Math.floor(n)) : 0; };
const kinds = (x: any): Kinds => ({ recipes: num(x?.recipes), foods: num(x?.foods), meals: num(x?.meals) });
const short = (x: unknown, n: number) => String(x ?? "").replace(/[^\w.+-]/g, "").slice(0, n);

// what the server accepts from a phone: numbers and two short words, nothing else
export function cleanSignal(body: any, uid: string, at: string): Signal | null {
  const kind = body?.kind === "aside" ? "aside" : body?.kind === "counts" ? "counts" : null;
  if (!kind) return null;
  const s: Signal = { kind, v: short(body?.v, 24), uid, dev: short(body?.dev, 24) || "phone", at };
  if (kind === "aside") { s.aside = { ...kinds(body?.aside), ...(body?.aside?.whole === true ? { whole: true } : {}) }; if (!s.aside.recipes && !s.aside.foods && !s.aside.meals && !s.aside.whole) return null; }
  else { s.counts = kinds(body?.counts); s.del = kinds(body?.del); if (body?.copy === "there" || body?.copy === "gone") s.copy = body.copy; }
  return s;
}
export const asideWhat = (a: Kinds & { whole?: boolean }) => [a.whole ? "the whole copy" : "", ...KINDS.filter((k) => a[k] > 0).map((k) => `${k}: ${a[k]}`)].filter(Boolean).join(", ");
// B179's rule: more than five and more than half of a kind gone, and fewer deleted by hand than went missing
export function missingWhat(prev: Kinds, now: Kinds, del: Kinds): string {
  return KINDS.filter((k) => { const drop = prev[k] - now[k]; return drop > 5 && drop > prev[k] / 2 && del[k] < drop; }).map((k) => `${k}: ${prev[k]} to ${now[k]}`).join(", ");
}
// one signal: the counts to keep, and the log line and the alarm it leads to, if any
export function takeSignal(s: Signal, prev: CountsDoc | null, open: Alarm[], newId: () => string): { counts?: CountsDoc; log?: LogLine; alarm?: Alarm } {
  const out: { counts?: CountsDoc; log?: LogLine; alarm?: Alarm } = {};
  let kind: "aside" | "missing" | null = null, what = "";
  if (s.kind === "aside" && s.aside) { kind = "aside"; what = asideWhat(s.aside); }
  if (s.kind === "counts" && s.counts) {
    out.counts = { uid: s.uid, at: s.at, counts: s.counts };
    const w = prev ? missingWhat(prev.counts, s.counts, s.del ?? { recipes: 0, foods: 0, meals: 0 }) : "";
    if (w) { kind = "missing"; what = w; }
  }
  if (!kind) return out;
  // B189: on the alarm the last report's answer, on each log line its own; a phone from before 0.4.24 says nothing
  const copy = kind === "missing" && s.copy ? { copy: s.copy } : {};
  const old = open.find((a) => a.state === "open" && a.kind === kind && a.v === s.v);
  const alarm: Alarm = old
    ? { ...old, last: s.at, uids: [...new Set([...old.uids, s.uid])], devs: [...new Set([...old.devs, s.dev])], ...copy }
    : { id: newId(), kind, v: s.v, what, first: s.at, last: s.at, uids: [s.uid], devs: [s.dev], state: "open", ...copy };
  out.alarm = alarm;
  out.log = { id: newId(), at: s.at, kind, v: s.v, what, uid: s.uid, dev: s.dev, alarm: alarm.id, ...copy };
  return out;
}
export const closeAlarm = (a: Alarm, at: string): Alarm => (a.state === "closed" ? a : { ...a, state: "closed", closedAt: at });
export const keepLog = (log: LogLine[], now: number): LogLine[] => log.filter((l) => now - new Date(l.at).getTime() < HEALTH_DAYS * 86400000);
// an account that is deleted leaves no trace here: its lines go, and its id leaves the alarms
export const forgetAccount = (a: Alarm, uid: string): Alarm => ({ ...a, uids: a.uids.filter((u) => u !== uid) });
export const alarmTitle = (k: "aside" | "missing") => (k === "aside" ? "Records set aside" : "Records missing");
const when = (at: string) => new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Berlin", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(at)).replace(",", "");
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
// what Promote prints, and the one line on the Owner page: kind, how many, version, time. No account in it.
export const alarmLine = (a: Alarm) => `${alarmTitle(a.kind)} · ${a.kind === "aside" ? plural(a.devs.length, "phone") : plural(Math.max(1, a.uids.length), "account")} · ${a.v || "no version"} · ${when(a.last)}`;
export function healthLines(open: Alarm[]): string[] {
  const o = open.filter((a) => a.state === "open");
  return o.length ? [`Open alarms: ${o.length}`, ...o.map((a) => `  ${alarmLine(a)}`)] : ["Health: no open alarms."];
}
