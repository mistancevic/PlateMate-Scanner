// B184 (0.4.15, board Stories333; Coach Milan 15 December 2026, Go 21:02): the PD card's number never covers Energy, Weight and
// Protein, and the three are exactly as high as its digits. The number keeps its size, --fs-hero, where there is room beside
// them, and takes the biggest size that fits where there is not. A change of what is shown only: nothing here is stored.
export const PD_GAP = 12; // px between the number and the three

/** The number's size: hero where it fits, else the biggest whole size that does. `wide` is its width at hero. */
export function pdSize(hero: number, wide: number, room: number): number {
  if (!(wide > 0) || !(room > 0)) return hero;
  return Math.min(hero, Math.floor((hero * room) / wide));
}
/** From one row's foot to the next, so that three rows are as high as the number's digits. */
export const pdPitch = (digits: number, rowDigits: number): number => Math.max(0, (digits - rowDigits) / 2);
// DT356 (0.4.38): with the columns 1 and All 6 the number has less room and can get small on a narrow phone; the rows never come
// closer than this, and the number then stands in their middle
export const MANY_PITCH = 17;

let pen: CanvasRenderingContext2D | null = null;
// how high a digit stands above its foot, in the font the element is drawn with (the 1: flat at the top and at the foot)
function digitHeight(el: HTMLElement): number {
  pen ??= document.createElement("canvas").getContext("2d");
  if (!pen) return 0;
  const s = getComputedStyle(el); pen.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  return pen.measureText("1").actualBoundingBoxAscent;
}

/** Sets the sizes and the heights of one card's columns. The feet are the empty marks .pd-foot that PdCard draws. */
export function levelPdCard(cols: HTMLElement): void {
  const num = cols.querySelector<HTMLElement>(".pd-num > b"), rows = cols.querySelector<HTMLElement>(".rd-rows"), val = rows?.querySelector<HTMLElement>("b");
  const feet = cols.querySelectorAll<HTMLElement>(".pd-foot");
  if (!num || !rows || !val || feet.length !== 3 || !cols.clientWidth) return;
  num.style.fontSize = num.style.top = rows.style.top = rows.style.lineHeight = rows.style.gridAutoRows = rows.style.rowGap = "";
  const foot = (i: number) => feet[i].getBoundingClientRect().bottom; // 0 the number, 1 Energy, 2 Protein
  const valH = digitHeight(val), middle = (foot(1) - valH + foot(2)) / 2;
  const text = document.createRange(); text.selectNodeContents(num);
  const hero = parseFloat(getComputedStyle(num).fontSize);
  const size = pdSize(hero, text.getBoundingClientRect().width, cols.clientWidth - rows.getBoundingClientRect().width - PD_GAP);
  if (size < hero) num.style.fontSize = `${size}px`;
  const numH = digitHeight(num);
  if (!numH || !valH) return;
  const fits = pdPitch(numH, valH), tight = rows.classList.contains("rd-many") && fits < MANY_PITCH, pitch = `${tight ? MANY_PITCH : fits}px`;
  rows.style.rowGap = "0px"; rows.style.lineHeight = pitch; rows.style.gridAutoRows = pitch;
  // one foot for both, on a whole pixel of the page: on half a pixel the two could be drawn one pixel apart
  const end = Math.round(middle + numH / 2 + window.scrollY) - window.scrollY;
  if (tight) { const mid = (foot(1) - valH + foot(2)) / 2; num.style.top = `${Math.round(mid + numH / 2 - foot(0))}px`; return; }
  rows.style.top = `${end - foot(2)}px`; num.style.top = `${end - foot(0)}px`;
}
