// DT177 (0.3.20, board Stories125; Coach Milan 30 October 22:16 Go): a second phone on the counter. On the cooking phone, Use
// another screen opens a session with a 4-letter code and a QR code; the other phone or tablet joins at chefmealan.com/cook,
// with no sign-in. Both screens move together: a step or a tick on either shows on both, read every 2 seconds. The kitchen
// screen gets the recipe's name, steps and amounts only. Chef, look on the kitchen screen: one photo with the step.
import { w } from "../words";
import { useEffect, useRef, useState } from "react";
import type { Ingredient } from "../pilot";
import { CookMode, type CookLink } from "./CookMode";
import { QrCode } from "./QrCode";

type Pub = { code: string; title: string; steps: string[]; items: Ingredient[]; step: number; by: "owner" | "kitchen"; ticks: number[]; joined: boolean; ended: boolean; rev: number };
// what the kitchen screen gets of a food: its name and amount, how it is counted, a frying pot; no numbers
export const slimItems = (items: Ingredient[]) => items.filter((i) => i.grams > 0).map((i) => ({ id: i.id, grams: i.grams, ...(i.count ? { count: i.count } : {}), ...((i as any).fry ? { fry: (i as any).fry } : {}), food: { name: i.food.name, ...(i.food.brand ? { brand: i.food.brand } : {}) } }));
const post = async (url: string, body: unknown) => { const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); const d = await r.json().catch(() => ({})); if (!r.ok) throw new Error(d.error || w("cookpair.thatDidnTWorkTry")); return d; };
const POLL_MS = 2000;

// the cooking phone: cook mode, with Use another screen
export function PairedCookMode(x: Parameters<typeof CookMode>[0] & { notify: (m: string) => void }) {
  const { notify, ...cook } = x;
  const [code, setCode] = useState<string | null>(null);
  const [joined, setJoined] = useState(false);
  const [opening, setOpening] = useState(false);
  const [err, setErr] = useState("");
  const [remote, setRemote] = useState<{ k: number; rev: number } | null>(null);
  const [remoteTicks, setRemoteTicks] = useState<number[]>([]);
  const [at, setAt] = useState(0);
  const seen = useRef(0), codeRef = useRef<string | null>(null);
  codeRef.current = code;
  const open = async () => {
    setOpening(true); setErr("");
    try { const d = await post("/api/cook/session", { title: cook.title, steps: cook.steps, items: slimItems(cook.items), step: at, ticks: [...cook.ticks] }); setCode(d.code); setJoined(false); seen.current = d.session.rev; }
    catch (e: any) { setErr(e?.message || w("cookpair.thatDidnTWorkTry")); } finally { setOpening(false); }
  };
  const end = (say = true) => { const c = codeRef.current; if (c) void post("/api/cook/update", { code: c, end: true }).catch(() => {}); setCode(null); setJoined(false); if (say) notify(w("cookpair.kitchenClosed")); };
  useEffect(() => {
    if (!code) return;
    let stop = false;
    const tick = async () => {
      try {
        const r = await fetch(`/api/cook/state?code=${encodeURIComponent(code)}`); const d = await r.json().catch(() => ({}));
        if (stop) return;
        if (!r.ok || d.session?.ended) { setCode(null); setJoined(false); if (joined) notify(w("cookpair.kitchenLeft")); return; }
        const s: Pub = d.session;
        if (s.joined && !joined) { setJoined(true); notify(w("cookpair.kitchenOn")); }
        if (s.rev > seen.current) { seen.current = s.rev; if (s.by === "kitchen") setRemote({ k: s.step, rev: s.rev }); setRemoteTicks(s.ticks); }
      } catch { /* offline for a moment: the next read catches up */ }
    };
    const id = setInterval(tick, POLL_MS); void tick();
    return () => { stop = true; clearInterval(id); };
  }, [code, joined]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { const c = codeRef.current; if (c) void post("/api/cook/update", { code: c, end: true }).catch(() => {}); }, []);
  // DT394 (0.4.22): another count changes the amounts, so the other screen gets them too
  const slim = JSON.stringify(slimItems(cook.items)), sent = useRef(slim);
  useEffect(() => { if (sent.current === slim) return; sent.current = slim; const c = codeRef.current; if (c) void post("/api/cook/update", { code: c, items: JSON.parse(slim) }).then((d) => { seen.current = Math.max(seen.current, d.session.rev); }).catch(() => {}); }, [slim]);
  // DT222, DT223 (0.3.60): what the screen that opened cook mode passes (Eat, the photos) stays with it
  const link: CookLink = {
    ...cook.link,
    remoteStep: remote,
    onStep: (k) => { setAt(k); const c = codeRef.current; if (c && joined) void post("/api/cook/update", { code: c, step: k }).then((d) => { seen.current = Math.max(seen.current, d.session.rev); }).catch(() => {}); },
    top: code && joined ? <div className="cook-link" role="status"><small>{w("cookpair.alsoOnKitchen", { k: at + 1, n: cook.steps.length })}</small><button className="pill pill-small" onClick={() => end()}>{w("cookpair.end")}</button></div> : null,
    pair: code && !joined ? (
      <section className="cook-card cook-pair" aria-label={w("cookpair.useAnotherScreen")}>
        <b style={{ fontSize: 17 }}>{w("cookpair.useAnotherScreen")}</b>
        <small>{w("cookpair.onTheOtherPhoneOr")} <b>chefmealan.com/cook</b> {w("cookpair.andTypeTheCodeOr")}</small>
        <span className="pair-code" aria-label={w("cookpair.codeAria", { code: code.split("").join(" ") })}>{code}</span>
        <QrCode text={`${location.origin}/cook?c=${code}`} size={168} label={w("cookpair.qrLabel", { code })} />
        <small className="muted">{w("cookpair.theCodeWorksOnceAnd")}</small>
        <button className="pill" onClick={() => end(false)}>{w("cookpair.cancel")}</button>
      </section>
    ) : !code ? <>
      <button className="pill pill-wide cook-pair-open" disabled={opening} onClick={() => void open()}>📱 {w("cookpair.useAnotherScreen")}</button>
      {err ? <small className="error">{err}</small> : <small className="muted cook-under">{w("cookpair.aSecondPhoneOrTablet")}</small>}
    </> : null,
  };
  const ticks = new Set([...cook.ticks, ...remoteTicks]);
  return <CookMode {...cook} ticks={ticks} link={link}
    onTick={(k) => { cook.onTick(k); const c = codeRef.current; if (c && joined) void post("/api/cook/update", { code: c, tick: k }).catch(() => {}); }}
    onClose={() => { end(false); cook.onClose(); }} />;
}
