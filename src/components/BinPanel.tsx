// DT359 (0.3.205, board DT359.2e; Coach Milan, Go 29 November 2026): the Bin, a page in the Menu. Every recipe, food and meal
// deleted in the last 30 days, each with Restore and Delete for good, and Empty the bin under the list, which asks once.
import { useState } from "react";
import { BookOpen, Soup, Utensils } from "lucide-react";
import { w, wn, numLocale } from "../words";
import { daysLeft } from "../bin";
import { ConfirmButton } from "./Confirm";
import type { AppApi } from "../screens/api";

type Entry = AppApi["bin"][number];
const kindOf = (e: Entry) => e.k.slice(0, e.k.indexOf("/"));
const titleOf = (e: Entry) => String(kindOf(e) === "foods" ? e.data?.name ?? "" : kindOf(e) === "recipes" ? e.data?.title ?? "" : e.data?.meal?.title ?? e.data?.name ?? "");
const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
const dayOf = (x: string) => new Date(x).toLocaleDateString(numLocale(), { day: "numeric", month: "long" });
export const binCounts = (list: Entry[]) => {
  const n = (k: string) => list.filter((e) => kindOf(e) === k).length;
  return [n("recipes") ? wn("bin.nRecipes", n("recipes")) : "", n("cards") ? wn("bin.nMeals", n("cards")) : "", n("foods") ? wn("bin.nFoods", n("foods")) : ""].filter(Boolean).join(", ");
};

export function BinPanel({ p }: { p: AppApi }) {
  const [back, setBack] = useState("");
  const now = new Date(), nowIso = now.toISOString();
  const recipes = p.bin.filter((e) => kindOf(e) === "recipes"), rest = p.bin.filter((e) => kindOf(e) !== "recipes");
  const whatOf = (e: Entry) => {
    const d = e.data ?? {}, k = kindOf(e);
    const shots = Array.isArray(d.shots) ? d.shots.length : d.source?.shotSigs?.length ?? 0;
    const photos = Array.isArray(d.photoSigs) ? d.photoSigs.filter(Boolean).length : Array.isArray(d.photos) ? d.photos.length : d.photo ? 1 : 0;
    if (k === "recipes") return [d.items?.length ? wn("bin.nFoods", d.items.length) : "", d.steps?.length ? wn("bin.nSteps", d.steps.length) : "", shots ? wn("bin.nShots", shots) : "", photos ? wn("bin.nPhotos", photos) : ""].filter(Boolean).join(", ");
    if (k === "cards") return [w("bin.aMeal", { date: dayOf(d.eatenAt ?? d.createdAt ?? e.at) }), photos ? wn("bin.nPhotos", photos) : ""].filter(Boolean).join(", ");
    return [w("bin.aFood"), photos ? wn("bin.nPhotos", photos) : ""].filter(Boolean).join(", ");
  };
  const row = (e: Entry) => (
    <section key={e.k} className="card bin-item" data-k={e.k}>
      <div className="bin-top">
        <span className="bin-tile" aria-hidden="true">{kindOf(e) === "recipes" ? <Soup size={22} /> : kindOf(e) === "cards" ? <Utensils size={22} /> : <BookOpen size={22} />}</span>
        <span className="bin-text"><b>{titleOf(e)}</b>
          <small>{[sameDay(new Date(e.at), now) ? w("bin.deletedToday") : w("bin.deletedOn", { date: dayOf(e.at) }), wn("bin.daysLeft", daysLeft(e.at, nowIso)), whatOf(e)].filter(Boolean).join(" · ")}</small></span>
      </div>
      <div className="button-row bin-buttons">
        <ConfirmButton className="pill pill-small bin-purge" label={w("bin.deleteForGood")} confirmLabel={w("bin.tapAgainForGood")} onConfirm={() => { setBack(""); p.binPurge(e.k); }} />
        <button className="pill pill-small pill-primary bin-restore" onClick={() => { const t = titleOf(e), k = kindOf(e); p.binRestore(e.k); if (k !== "recipes") setBack(k === "foods" ? w("bin.foodBack", { title: t }) : w("bin.mealBack", { title: t })); }}>{w("bin.restore")}</button>
      </div>
    </section>
  );
  const none = <section className="card"><small className="muted">{w("bin.nothing")}</small></section>;
  return (
    <div className="bin-page">
      <p className="small muted bin-intro">{p.user ? w("bin.intro") : w("bin.introPhone")}</p>
      {back && <p className="small bin-back" role="status">{back}</p>}
      <p className="label">{w("bin.recipes")}</p>
      {recipes.length ? recipes.map(row) : none}
      <p className="label">{w("bin.mealsAndFoods")}</p>
      {rest.length ? rest.map(row) : none}
      {p.bin.length > 0 && <>
        <ConfirmButton className="pill pill-wide bin-empty" label={w("bin.empty")} confirmLabel={w("bin.emptyAsk")} onConfirm={() => { setBack(""); p.binEmpty(); }} />
        <small className="muted bin-empty-hint">{w("bin.emptyHint")}</small>
      </>}
    </div>
  );
}
