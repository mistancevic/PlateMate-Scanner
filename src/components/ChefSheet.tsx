// DT370 (0.4.3, board Stories322; Coach Milan, Go 11 December 2026, 17:09; product model 3.0, R8 and R9): Chef in the
// bottom menu opens this sheet over the screen I am on. Five starts, Ask Chef Mealan and Show me how; nothing else, so it
// never grows and never scrolls. A plate left open shows as the tag Draft on the tile A meal, with the plate's name (no
// line Go on, 10:26). The line about the Plate shows once, to an account that used 0.4.2 (AC11).
import { useState } from "react";
import { X, SendHorizontal } from "lucide-react";
import { Mark } from "./Mark";
import { useBack } from "../back";
import { w } from "../words";

export type ChefStart = "meal" | "camera" | "recipe" | "plan" | "now" | "howto";

export function ChefSheet({ draft, once, pick, ask, close }: {
  draft: string | null; once: boolean; pick: (s: ChefStart) => void; ask: (q: string) => void; close: () => void;
}) {
  useBack(true, close);
  const [q, setQ] = useState("");
  const send = () => { const t = q.trim(); if (t) ask(t); };
  const tile = (s: ChefStart, title: string, sub: string, cls = "") => (
    <button type="button" className={`chef-tile ${cls}`} data-start={s} onClick={() => pick(s)}>
      <b>{title}</b>{s === "meal" && draft !== null && <span className="plate-status draft">{w("plate.statusDraft")}</span>}
      <small>{sub}</small>
    </button>
  );
  return (
    <div className="chef-back" onClick={close} onContextMenu={(e) => e.preventDefault()}>
      <div className="chef-sheet" role="dialog" aria-label={w("app.chefMealan")} onClick={(e) => e.stopPropagation()}>
        <div className="chef-top">
          <span className="chef-name"><Mark size={22} color="var(--brand-text)" /><b>{w("app.chefMealan")}</b></span>
          <button type="button" className="icon chef-x" aria-label={w("plate.close")} onClick={close}><X size={22} /></button>
        </div>
        <p className="chef-q">{w("chef.whatDoYouWant")}</p>
        {once && <p className="chef-once">{w("chef.plateIsHere")}</p>}
        <div className="chef-tiles">
          {tile("meal", w("chef.aMeal"), draft ?? w("chef.aMealSub"), draft !== null ? "has-draft" : "")}
          {tile("camera", w("chef.camera"), w("chef.cameraSub"))}
          {tile("recipe", w("chef.aRecipe"), w("chef.aRecipeSub"))}
          {tile("plan", w("tab.plan"), w("chef.planSub"))}
          {tile("now", w("chef.whatNow"), w("chef.whatNowSub"), "wide")}
        </div>
        <form className="chef-askbar" onSubmit={(e) => { e.preventDefault(); send(); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={w("chef.ask")} aria-label={w("chef.ask")} enterKeyHint="send" />
          <button type="submit" className="icon" aria-label={w("out.send")} disabled={!q.trim()}><SendHorizontal size={20} /></button>
        </form>
        <button type="button" className="link chef-how" onClick={() => pick("howto")}>{w("chef.showMeHow")}</button>
      </div>
    </div>
  );
}
