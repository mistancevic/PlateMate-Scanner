import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { w, wn } from "../words";
import type { Ingredient } from "../pilot";
import { amountOf } from "../recipes";
import { amountFor, chipKeep, missingFoods, stepParts, tokenOf, usedIds } from "../steps";
import { countOf } from "../counted";
import { namedInWords } from "../dishRead";

// The steps, one field each, and the foods as chips (0.2.5+r16, canvas board S4, R13a and R13b). A tap on a food puts
// the food and its amount into the step where the cursor is, as a blue chip; the amount is read from the recipe, so a
// changed weight changes the step by itself. Enter starts the next step. A food that no step names is said, once any
// step names a food. Steps written before this release stay plain text.
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// B165 (0.3.192, board Stories293; Go Coach Milan 24 November 2026, 00:13): the chip's words, the first three kept together
const chipInner = (label: string) => { const [keep, rest] = chipKeep(label); return `<span class="st-keep">${esc(keep)}</span>${esc(rest)}`; };
const chipHtml = (id: string, name: string, label: string, gone: boolean) =>
  `<span class="st-food${gone ? " gone" : ""}" contenteditable="false" data-item="${esc(id)}" data-name="${esc(name)}">${chipInner(label)}</span>`;
// a chip wider than its field's line is marked long, and goes on to the next line like text; one that fits moves down whole
function markLong(el: HTMLElement) {
  const cs = getComputedStyle(el), room = el.clientWidth - parseFloat(cs.paddingLeft || "0") - parseFloat(cs.paddingRight || "0");
  el.querySelectorAll<HTMLElement>(".st-food").forEach((c) => { c.classList.remove("st-long"); if (room > 0 && c.getBoundingClientRect().width > room) c.classList.add("st-long"); });
}
const toHtml = (step: string, items: Ingredient[]) =>
  stepParts(step, items).map((p) => ("text" in p ? esc(p.text) : chipHtml(p.id, p.name, p.label, p.gone))).join("");
// the field back to a step: words as typed, chips as tokens
function serialize(el: HTMLElement): string {
  let out = "";
  el.childNodes.forEach((n) => {
    if (n.nodeType === Node.TEXT_NODE) out += n.textContent ?? "";
    else if (n instanceof HTMLElement && n.dataset.item) out += `[[i:${n.dataset.item}|${n.dataset.name ?? ""}]]`;
    else if (n instanceof HTMLElement && n.tagName !== "BR") out += serialize(n);
  });
  return out.replace(/ /g, " ");
}
let rowSeq = 0;
const newRow = () => `r${++rowSeq}`;

// DT385 (0.4.20, AC11): in Recipe builder each step has, under it, + Add a step and + Photo side by side, so the step keeps its
// width; + Photo opens the small box Add a photo for that step (onPhoto), and a step with a photo shows it small (pics)
export function StepsEditor({ steps, items, onChange, onPhoto, pics, heads, groups }: { /* DT402 (0.4.33): the name and the time of a part over its first step, and the foods to tap grouped by part */ heads?: ({ part: string; line: string } | null)[]; groups?: { part: string; line: string }[]; steps: string[]; items: Ingredient[]; onChange: (steps: string[]) => void; onPhoto?: (k: number) => void; pics?: (string | null)[] }) {
  const [rows, setRows] = useState<string[]>(() => (steps.length ? steps : [""]).map(newRow));
  const values = useRef<string[]>(steps.length ? [...steps] : [""]);
  const els = useRef(new Map<string, HTMLDivElement>());
  const lastFocus = useRef<string | null>(null);
  const [, bump] = useState(0);
  const shown = items.filter((i) => i.grams > 0);
  // B161 (0.3.190, board Stories291; Coach Milan 23 November 2026, 21:39): with Samsung Keyboard a space at the end of a step
  // dropped the cursor. The keyboard builds each word in a draft (composition) and the page was drawn again on every key while
  // the draft was open. Now nothing is read while a word is being built; the steps go up to the page a quarter second after the last
  // key, or at once when the field is left, a step is added or the editor closes. Only the food buttons' ticks follow at once.
  const composing = useRef(false), later = useRef<number | null>(null), sent = useRef(true);
  const flush = () => { if (later.current !== null) { window.clearTimeout(later.current); later.current = null; } if (!sent.current) { sent.current = true; onChange([...values.current]); } };
  const emit = (now = false) => { sent.current = false; bump((n) => n + 1); if (now) { flush(); return; } if (later.current !== null) window.clearTimeout(later.current); later.current = window.setTimeout(flush, 250); };
  // a new field gets its text once; after that the field is the person's
  // (React calls the ref again on every render; only a field that has never been filled is filled)
  const fill = (key: string, el: HTMLDivElement | null) => {
    if (!el) return;
    els.current.set(key, el);
    if (el.dataset.filled) return;
    el.dataset.filled = "1";
    el.innerHTML = toHtml(values.current[rows.indexOf(key)] ?? "", items);
    markLong(el);
  };
  // the amounts follow the foods: a weight changed in Foods shows in every chip at once
  const sig = items.map((i) => `${i.id}:${i.grams}`).join(",");
  useLayoutEffect(() => {
    els.current.forEach((el) => el.querySelectorAll<HTMLElement>("[data-item]").forEach((c) => {
      const it = items.find((i) => i.id === c.dataset.item && i.grams > 0);
      c.innerHTML = chipInner(it ? amountFor(it.id, c.dataset.name ?? "", [it]) : (c.dataset.name ?? ""));
      c.classList.toggle("gone", !it);
    }));
    els.current.forEach((el) => markLong(el));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);
  const read = (key: string) => { const el = els.current.get(key); const k = rows.indexOf(key); if (el && k >= 0) { values.current[k] = serialize(el); emit(); } };
  const focusEnd = (key: string) => requestAnimationFrame(() => {
    const el = els.current.get(key); if (!el) return;
    el.focus(); const r = document.createRange(); r.selectNodeContents(el); r.collapse(false);
    const s = window.getSelection(); s?.removeAllRanges(); s?.addRange(r);
  });
  const addRow = (after: number) => {
    const key = newRow();
    values.current.splice(after + 1, 0, "");
    setRows((rs) => { const n = [...rs]; n.splice(after + 1, 0, key); return n; });
    emit(true); lastFocus.current = key; focusEnd(key);
  };
  // a tap on a food: into the step where the cursor is, else at the end of the last step used
  const put = (item: Ingredient) => {
    const sel = window.getSelection();
    let key = lastFocus.current && rows.includes(lastFocus.current) ? lastFocus.current : rows[rows.length - 1];
    let el = els.current.get(key)!;
    let range: Range | null = null;
    if (sel && sel.rangeCount) {
      const r = sel.getRangeAt(0);
      const host = [...els.current.entries()].find(([, e]) => e.contains(r.startContainer));
      if (host) { key = host[0]; el = host[1]; range = r; }
    }
    if (!range) { range = document.createRange(); range.selectNodeContents(el); range.collapse(false); }
    const holder = document.createElement("span");
    const parts = stepParts(tokenOf(item), items)[0] as { id: string; name: string; label: string; gone: boolean };
    holder.innerHTML = chipHtml(parts.id, parts.name, parts.label, parts.gone);
    const chip = holder.firstChild!;
    range.deleteContents();
    const before = range.startContainer.nodeType === Node.TEXT_NODE ? (range.startContainer.textContent ?? "").slice(0, range.startOffset) : "";
    if (before && !/\s$/.test(before)) range.insertNode(document.createTextNode(" "));
    range.collapse(false);
    range.insertNode(chip);
    const space = document.createTextNode(" ");
    chip.parentNode!.insertBefore(space, chip.nextSibling);
    const after = document.createRange(); after.setStartAfter(space); after.collapse(true);
    sel?.removeAllRanges(); sel?.addRange(after);
    el.focus();
    markLong(el);
    lastFocus.current = key;
    read(key); flush(); // a food in or out goes up at once
  };
  // 0.3.134 (Coach Milan 11 November 20:55; a tester put bread in a step by mistake and the phone's keyboard could not take
  // it out): a tap on a food that is in a step takes it out again, from the step where the cursor is, else the last one with it
  const takeOut = (item: Ingredient) => {
    const has = (key: string) => !!els.current.get(key)?.querySelector(`[data-item="${CSS.escape(item.id)}"]`);
    const key = lastFocus.current && rows.includes(lastFocus.current) && has(lastFocus.current) ? lastFocus.current : [...rows].reverse().find(has);
    const el = key ? els.current.get(key) : null; if (!key || !el) return;
    const chips = el.querySelectorAll(`[data-item="${CSS.escape(item.id)}"]`), chip = chips[chips.length - 1] as HTMLElement;
    const next = chip.nextSibling; if (next && next.nodeType === Node.TEXT_NODE && /^ /.test(next.textContent ?? "")) next.textContent = (next.textContent ?? "").slice(1);
    chip.remove();
    lastFocus.current = key;
    read(key); flush(); // a food in or out goes up at once
  };
  // B165: the chips are measured again when the width changes (a phone turned, a sheet opened)
  useEffect(() => {
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver((es) => es.forEach((e) => markLong(e.target as HTMLElement)));
    els.current.forEach((el) => ro.observe(el));
    return () => ro.disconnect();
  }, [rows]);
  const flushRef = useRef(flush); flushRef.current = flush;
  useEffect(() => () => { flushRef.current(); els.current.clear(); }, []);
  const used = usedIds(values.current);
  const missing = missingFoods(values.current, items).filter((i) => !namedInWords(values.current, i));
  // DT83 fix (Milan 21:56): a food taken out of the recipe and still named in a step is said, so the steps don't keep it
  const gone = [...new Set(values.current.flatMap((x) => stepParts(x, items).filter((p): p is Extract<typeof p, { gone: boolean }> => "gone" in p && p.gone).map((p) => p.name)))];
  const chip = (i: Ingredient) => (
              <button type="button" key={i.id} className={`st-chip${used.has(i.id) ? " used" : ""}`} onMouseDown={(e) => e.preventDefault()} onClick={() => (used.has(i.id) ? takeOut(i) : put(i))}
                aria-label={used.has(i.id) ? w("steps.takeOutAria", { food: i.food.name }) : w("steps.putAria", { amount: amountOf(i.grams), food: i.food.name })}>{used.has(i.id) ? "✓" : "+"} {/* 0.3.134 (Coach Milan 11 November 20:53): counted foods as the step writes them */}{countOf(i) ? amountFor(i.id, i.food.name, [i]) : `${amountOf(i.grams)} ${i.food.name}`}</button>);
  return (
    <div className="st">
      {rows.map((key, k) => (<div key={key}>
        {heads?.length === rows.length && heads[k] && <div className="st-part"><b>{heads[k]!.part}</b>{heads[k]!.line && <small> · {heads[k]!.line}</small>}</div>}
        {/* DT345 (0.3.188, board Stories289; Go 23 November 2026, 20:36): a step can go between two steps */}
        {/* DT348 (0.3.197): one button to add a step, + Add a step, the round outlined button, between steps and after the last */}
        {k > 0 && !onPhoto && <button type="button" className="pill pill-small pill-action st-step st-between" aria-label={w("steps.addBetween", { a: k, b: k + 1 })} onMouseDown={(e) => e.preventDefault()} onClick={() => addRow(k - 1)}>{w("steps.addAStep")}</button>}
        <div className="st-row">
          <span className="st-n">{k + 1}</span>
          <div className="st-field" role="textbox" aria-label={w("steps.stepN", { n: k + 1 })} aria-multiline="false" contentEditable suppressContentEditableWarning
            ref={(el) => fill(key, el)} onFocus={() => { lastFocus.current = key; }} onBlur={() => { if (!composing.current) { read(key); flush(); } }}
            onCompositionStart={() => { composing.current = true; }} onCompositionEnd={() => { composing.current = false; read(key); }}
            onInput={(e) => { if (composing.current || (e.nativeEvent as InputEvent).isComposing) return; read(key); }}
            onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addRow(k); } }}
            onPaste={(e) => { e.preventDefault(); document.execCommand("insertText", false, e.clipboardData.getData("text/plain").replace(/\s*\n\s*/g, " ")); }}
            data-placeholder={k === 0 ? w("steps.writeTheFirstStep") : ""} />
          {onPhoto && pics?.[k] && <img className="st-pic" src={pics[k]!} alt="" />}
        </div>
        {onPhoto && <div className="st-under">
          <button type="button" className="pill pill-small pill-action st-step st-add" aria-label={w("steps.addAfter", { n: k + 1 })} onMouseDown={(e) => e.preventDefault()} onClick={() => addRow(k)}>{w("steps.addAStep")}</button>
          <button type="button" className="pill pill-small pill-action st-step st-photo" aria-label={w("rbuild.photoForStep", { n: k + 1 })} onMouseDown={(e) => e.preventDefault()} onClick={() => { flush(); onPhoto(k); }}>{w("rbuild.photoStep")}</button>
        </div>}
      </div>))}
      {!onPhoto && <button type="button" className="pill pill-small pill-action st-step st-add" aria-label={w("steps.addAfter", { n: rows.length })} onMouseDown={(e) => e.preventDefault()} onClick={() => addRow(rows.length - 1)}>{w("steps.addAStep")}</button>}
      {shown.length > 0 && (
        <div className="st-foods">
          <small>{w("steps.tapAFoodToPut")}</small>
          {(groups?.length ? [...groups.map((g) => ({ ...g, its: shown.filter((i) => i.part === g.part) })), { part: "", line: "", its: shown.filter((i) => !groups.some((g) => g.part === i.part)) }] : [{ part: "", line: "", its: shown }]).filter((g) => g.its.length > 0).map((g) => (
            <div key={g.part} className={groups?.length ? "st-group" : undefined}>
              {g.part && <div className="st-part"><b>{g.part}</b>{g.line && <small> · {g.line}</small>}</div>}
              <div className="st-chips">{g.its.map(chip)}</div>
            </div>))}
        </div>
      )}
      {gone.length > 0 && <p className="st-note warn">{wn("steps.goneInStep", gone.length, { foods: gone.join(", ") })}</p>}
      {missing.length > 0
        ? <p className="st-note warn">{wn("steps.notInAnyStep", missing.length, { foods: missing.map((i) => i.food.name).join(", ") })}</p>
        : used.size > 0 && gone.length === 0 && <p className="st-note ok">{w("steps.everyFoodInStep")}</p>}
    </div>
  );
}
