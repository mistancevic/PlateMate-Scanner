// DT356 (0.4.38, board Stories358, 2a and 3b; Coach Milan, Go 30 December 2026, 23:16): how many portions the food is for. One
// selector, at the top right of the PD block, the same on the Plate and in Recipe builder; there is no second place to set it, and
// the app writes no other number beside it (Coach Milan, 30 December, 20:48 and 20:54)
import { w, wn } from "../words";
import { MOST_PORTIONS } from "../forMany";

export function Portions({ n, words, set }: { n: number; words: string; set: (n: number) => void }) {
  return (
    <div className="portions" role="group" aria-label={w("plate.howManyPortions")}>
      <button type="button" className="portions-less" aria-label={w("plate.onePortionLess")} disabled={n <= 1} onClick={() => set(n - 1)}>−</button>
      <b aria-live="polite">{words}</b>
      <button type="button" className="portions-more" aria-label={w("plate.onePortionMore")} disabled={n >= MOST_PORTIONS} onClick={() => set(n + 1)}>+</button>
    </div>
  );
}
export const portionsWords = (n: number) => wn("plate.portionsN", n);
