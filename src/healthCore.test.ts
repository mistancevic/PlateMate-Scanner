// DT357, release 2 (0.3.207): the rules of Health, against an account kept in memory: what it reported last, the open
// alarms, the log. The server (server.ts) uses the same functions with its own store.
import test from "node:test";
import assert from "node:assert/strict";
import { cleanSignal, takeSignal, missingWhat, closeAlarm, keepLog, forgetAccount, healthLines, asideWhat, type Alarm, type CountsDoc, type LogLine, type Signal } from "./healthCore";

// an account in memory: the server's three stores, and the same steps the server takes for one signal
function account() {
  let n = 0; const st = { counts: new Map<string, CountsDoc>(), alarms: [] as Alarm[], log: [] as LogLine[] };
  const send = (body: unknown, uid = "u1", at = "2026-11-29T11:08:00.000Z") => {
    const s = cleanSignal(body, uid, at); if (!s) return null;
    const r = takeSignal(s, st.counts.get(uid) ?? null, st.alarms.filter((a) => a.state === "open"), () => `id${++n}`);
    if (r.counts) st.counts.set(uid, r.counts);
    if (r.alarm) { const i = st.alarms.findIndex((a) => a.id === r.alarm!.id); if (i >= 0) st.alarms[i] = r.alarm; else st.alarms.push(r.alarm); }
    if (r.log) st.log.push(r.log);
    return r;
  };
  return { st, send };
}
const counts = (recipes: number, foods: number, meals: number, del = { recipes: 0, foods: 0, meals: 0 }, v = "0.3.207", dev = "d1") => ({ kind: "counts", v, dev, counts: { recipes, foods, meals }, del });

test("DT357 AC5: a phone that set one meal aside sends the version, the kind and meals: 1, and nothing else gets in", () => {
  const s = cleanSignal({ kind: "aside", v: "0.3.207", dev: "abc123", aside: { meals: 1 }, title: "Lazy Burek", data: { secret: true }, counts: { recipes: 9 } }, "u1", "2026-11-29T11:08:00.000Z") as Signal;
  assert.deepEqual(s, { kind: "aside", v: "0.3.207", uid: "u1", dev: "abc123", at: "2026-11-29T11:08:00.000Z", aside: { recipes: 0, foods: 0, meals: 1 } });
  assert.equal(JSON.stringify(s).includes("Lazy"), false);
  assert.equal(cleanSignal({ kind: "aside", aside: {} }, "u1", "x"), null, "an empty report is no signal");
  assert.equal(cleanSignal({ kind: "other" }, "u1", "x"), null);
  assert.equal(cleanSignal({ kind: "counts", v: "<script>alert(1)</script>", dev: "a b/c", counts: { recipes: "12", foods: -3, meals: 1e9 } }, "u1", "x")?.v, "scriptalert1script");
  assert.deepEqual(cleanSignal({ kind: "counts", counts: { recipes: "12", foods: -3, meals: 1e9 } }, "u1", "x")?.counts, { recipes: 12, foods: 0, meals: 100000 });
});

test("DT357 AC5: the report opens an alarm Records set aside and writes one log line", () => {
  const a = account(); const r = a.send({ kind: "aside", v: "0.3.207", dev: "d1", aside: { meals: 1 } })!;
  assert.equal(a.st.alarms.length, 1); assert.equal(a.st.alarms[0].kind, "aside"); assert.equal(a.st.alarms[0].state, "open"); assert.equal(a.st.alarms[0].what, "meals: 1");
  assert.equal(a.st.log.length, 1); assert.equal(a.st.log[0].alarm, a.st.alarms[0].id); assert.equal(r.log!.id, a.st.log[0].id);
  assert.equal(asideWhat({ recipes: 2, foods: 0, meals: 1, whole: true }), "the whole copy, recipes: 2, meals: 1");
});

test("DT357 AC6: 44 recipes yesterday and 0 today, none deleted by hand, opens Records missing", () => {
  const a = account();
  assert.equal(a.send(counts(44, 31, 97), "u1", "2026-11-28T08:00:00.000Z")!.alarm, undefined, "the first report opens nothing");
  a.send(counts(0, 0, 97), "u1", "2026-11-29T10:16:00.000Z");
  assert.equal(a.st.alarms.length, 1); assert.equal(a.st.alarms[0].kind, "missing"); assert.equal(a.st.alarms[0].what, "recipes: 44 to 0, foods: 31 to 0");
  assert.deepEqual(a.st.counts.get("u1")!.counts, { recipes: 0, foods: 0, meals: 97 }, "the new counts are kept for the next day");
});

test("DT357 AC6: a small drop, a drop of half or less, and a drop I made by hand open nothing", () => {
  const no = { recipes: 0, foods: 0, meals: 0 };
  assert.equal(missingWhat({ recipes: 44, foods: 31, meals: 97 }, { recipes: 39, foods: 31, meals: 97 }, no), "", "five fewer");
  assert.equal(missingWhat({ recipes: 44, foods: 31, meals: 97 }, { recipes: 22, foods: 31, meals: 97 }, no), "", "exactly half");
  assert.equal(missingWhat({ recipes: 44, foods: 31, meals: 97 }, { recipes: 21, foods: 31, meals: 97 }, no), "recipes: 44 to 21", "more than half and more than five");
  assert.equal(missingWhat({ recipes: 44, foods: 31, meals: 97 }, { recipes: 4, foods: 31, meals: 97 }, { recipes: 40, foods: 0, meals: 0 }), "", "I emptied the bin: 40 deleted by hand");
  assert.equal(missingWhat({ recipes: 44, foods: 31, meals: 97 }, { recipes: 4, foods: 31, meals: 97 }, { recipes: 3, foods: 0, meals: 0 }), "recipes: 44 to 4", "3 by hand do not explain 40");
  assert.equal(missingWhat({ recipes: 8, foods: 3, meals: 0 }, { recipes: 9, foods: 30, meals: 12 }, no), "", "more records is no alarm");
  const a = account(); a.send(counts(44, 31, 97)); a.send(counts(43, 31, 98), "u1", "2026-11-30T08:00:00.000Z");
  assert.equal(a.st.alarms.length, 0); assert.equal(a.st.log.length, 0, "a normal day writes no log line");
});

test("DT357 AC6: each account is compared with itself only", () => {
  const a = account(); a.send(counts(44, 31, 97), "u1"); a.send(counts(0, 0, 0), "u2");
  assert.equal(a.st.alarms.length, 0, "a new account with nothing is not u1 losing everything");
});

test("DT357 AC7 and AC8: an alarm stays open until it is closed; closing keeps its line", () => {
  const a = account(); a.send({ kind: "aside", v: "0.3.207", dev: "d1", aside: { meals: 1 } });
  a.send(counts(10, 10, 10), "u1", "2026-12-05T08:00:00.000Z"); a.send(counts(10, 10, 11), "u1", "2026-12-06T08:00:00.000Z");
  assert.equal(a.st.alarms.filter((x) => x.state === "open").length, 1, "days pass and other signals come: still open");
  a.st.alarms[0] = closeAlarm(a.st.alarms[0], "2026-12-06T09:00:00.000Z");
  assert.equal(a.st.alarms[0].state, "closed"); assert.equal(a.st.alarms[0].closedAt, "2026-12-06T09:00:00.000Z");
  assert.equal(a.st.log.length, 1, "the log keeps the line");
  assert.equal(closeAlarm(a.st.alarms[0], "2027-01-01T00:00:00.000Z").closedAt, "2026-12-06T09:00:00.000Z", "closing twice keeps the first time");
});

test("DT357 AC9: the same kind on the same version joins the open alarm; another version, or after closing, is a new one", () => {
  const a = account();
  a.send({ kind: "aside", v: "0.3.207", dev: "d1", aside: { meals: 1 } }, "u1", "2026-11-29T11:08:00.000Z");
  a.send({ kind: "aside", v: "0.3.207", dev: "d2", aside: { recipes: 2 } }, "u2", "2026-11-29T12:30:00.000Z");
  assert.equal(a.st.alarms.length, 1); assert.deepEqual(a.st.alarms[0].devs, ["d1", "d2"]); assert.deepEqual(a.st.alarms[0].uids, ["u1", "u2"]);
  assert.equal(a.st.alarms[0].first, "2026-11-29T11:08:00.000Z"); assert.equal(a.st.alarms[0].last, "2026-11-29T12:30:00.000Z");
  assert.equal(a.st.log.length, 2, "each report has its own log line");
  a.send({ kind: "aside", v: "0.3.208", dev: "d1", aside: { meals: 1 } });
  assert.equal(a.st.alarms.length, 2, "another version is another alarm");
  a.st.alarms[0] = closeAlarm(a.st.alarms[0], "2026-11-29T13:00:00.000Z");
  a.send({ kind: "aside", v: "0.3.207", dev: "d3", aside: { meals: 1 } }, "u3", "2026-11-29T14:00:00.000Z");
  assert.equal(a.st.alarms.length, 3, "it came back after I closed it: a new alarm");
  assert.equal(a.st.alarms.filter((x) => x.state === "open").length, 2);
});

test("DT357 AC10: the log keeps 90 days", () => {
  const line = (at: string): LogLine => ({ id: at, at, kind: "aside", v: "0.3.207", what: "meals: 1", uid: "u1", dev: "d1", alarm: "a" });
  const now = Date.parse("2026-11-29T12:00:00.000Z");
  assert.deepEqual(keepLog([line("2026-11-29T11:00:00.000Z"), line("2026-09-02T11:00:00.000Z"), line("2026-08-30T11:00:00.000Z")], now).map((l) => l.at), ["2026-11-29T11:00:00.000Z", "2026-09-02T11:00:00.000Z"]);
});

test("DT357 AC13: what Promote prints: each open alarm with kind, how many, version and time, and no account", () => {
  const a = account();
  assert.deepEqual(healthLines(a.st.alarms), ["Health: no open alarms."]);
  a.send({ kind: "aside", v: "0.3.205", dev: "d1", aside: { meals: 1 } }, "u1", "2026-11-29T11:08:00.000Z");
  a.send(counts(44, 31, 97, undefined, "0.3.201"), "u1", "2026-11-28T08:00:00.000Z"); a.send(counts(0, 0, 97, undefined, "0.3.201"), "u1", "2026-11-29T10:16:00.000Z");
  const lines = healthLines(a.st.alarms);
  assert.deepEqual(lines, ["Open alarms: 2", "  Records set aside · 1 phone · 0.3.205 · 29 Nov 12:08", "  Records missing · 1 account · 0.3.201 · 29 Nov 11:16"]);
  assert.equal(lines.join("\n").includes("u1"), false);
  a.st.alarms = a.st.alarms.map((x) => closeAlarm(x, "2026-11-29T12:20:00.000Z"));
  assert.deepEqual(healthLines(a.st.alarms), ["Health: no open alarms."]);
});

test("DT357: Delete my account takes the account out of the alarms", () => {
  const al: Alarm = { id: "a", kind: "aside", v: "0.3.207", what: "meals: 1", first: "x", last: "x", uids: ["u1", "u2"], devs: ["d1"], state: "open" };
  assert.deepEqual(forgetAccount(al, "u1").uids, ["u2"]);
});

// ---- the phone's side (src/health.ts) ----
import { asideToReport, addDeleted } from "./health";
test("DT357 AC5: the phone reports each set-aside record once, counted by kind", () => {
  const list = [{ k: "cards/c1", at: "2026-11-29T11:00:00Z" }, { k: "recipes/r1", at: "2026-11-29T11:00:00Z" }, { k: "plate/p", at: "2026-11-29T11:00:00Z" }];
  const r = asideToReport(list, [])!;
  assert.deepEqual(r.aside, { meals: 1, recipes: 1, foods: 1 }); assert.equal(r.keys.length, 3);
  assert.equal(asideToReport(list, r.keys), null, "the same event is not sent twice");
  assert.deepEqual(asideToReport([...list, { k: "whole", at: "2026-11-30T08:00:00Z", raw: "x" }], r.keys)!.aside, { meals: 0, recipes: 0, foods: 0, whole: true });
  assert.equal(JSON.stringify(asideToReport([{ k: "cards/c9", at: "t", data: { title: "Lazy Burek" } }], [])).includes("Lazy"), false, "no content leaves the phone");
});
test("DT357 AC6: deletes by hand are counted by kind as they happen", () => {
  const t = addDeleted({ recipes: 0, foods: 0, meals: 0 }, ["recipes/a", "recipes/b", "cards/c"]);
  assert.deepEqual(t, { recipes: 2, foods: 0, meals: 1 });
  assert.deepEqual(addDeleted(t, ["foods/f"]), { recipes: 2, foods: 1, meals: 1 });
});

test("B189 AC5 to AC7: the alarm has the last report's answer about the phone's copy, each log line its own, an old report none", () => {
  const a = account(), c = (foods: number, copy?: string, dev = "d1", v = "0.4.24") => ({ ...counts(8, foods, 9, undefined, v, dev), ...(copy ? { copy } : {}) });
  a.send(c(20, "there")); assert.equal(a.st.alarms.length, 0);
  a.send(c(0, "gone")); assert.equal(a.st.alarms[0].copy, "gone"); assert.equal(a.st.log[0].copy, "gone");
  a.send(c(20, "there", "d2")); a.send(c(0, "there", "d2"));
  assert.equal(a.st.alarms.length, 1); assert.equal(a.st.alarms[0].copy, "there"); assert.deepEqual(a.st.log.map((l) => l.copy), ["gone", "there"]);
  a.st.alarms = [closeAlarm(a.st.alarms[0], "2026-12-24T17:00:00.000Z")]; assert.equal(a.st.log[1].copy, "there");
  a.send(c(20, undefined, "d3", "0.4.20")); a.send(c(0, undefined, "d3", "0.4.20"));
  assert.equal("copy" in a.st.alarms[1], false, "nothing undefined goes to the account's store"); assert.equal("copy" in a.st.log[2], false);
  assert.equal("copy" in cleanSignal(c(3, "<b>secret</b>"), "u1", "x")!, false, "only the two words get in");
});
