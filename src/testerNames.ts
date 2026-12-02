// B171 (0.3.215, board Stories317; Coach Milan, Go 2 December 2026, 07:45). Testers are never named in the public repo.
// This file holds no name: only a fingerprint of each, salted and cut short. It hides a name from a reader; it does not stop
// someone who tries a list of first names one by one. A new tester's fingerprint goes on the list the day they join:
//   node -e "console.log(require('crypto').createHash('sha256').update('chefmealan-b171:'+'name in small letters').digest('hex').slice(0,24))"
import { createHash } from "node:crypto";

export const TESTER_PRINTS = [
  "1d07faa74f9b41766766c60c", // Tester 1
  "1d35b82c97a6963e35fd6bd8", // Tester 2
  "85a1124642d2ce158d1e7ebd", // Tester 3
  "5e204454fd9fb4ff9a2d0f98", // a fourth tester
  "758ca901aff66642dbde5de3", // the fourth tester's short name
  "ec24020546af5c28d99f57cd", // a fifth tester
  "70bc07d2c0c0b3529758cc27", // a surname
];

const seen = new Map<string, string>();
export const printOf = (word: string) => {
  let p = seen.get(word);
  if (p === undefined) { p = createHash("sha256").update("chefmealan-b171:" + word).digest("hex").slice(0, 24); if (seen.size > 200000) seen.clear(); seen.set(word, p); }
  return p;
};

// Words of a line: letters only, accents dropped, split where a small letter meets a capital (DavisYour -> Davis, Your).
// Long runs that look like base64 (pictures inside a board), and ids and hashes in hex with a digit in them, are skipped:
// their letters are not words.
export function wordsOf(line: string): string[] {
  const plain = line.replace(/[A-Za-z0-9+/]{60,}={0,2}/g, " ").replace(/[0-9a-fA-F]{8,}/g, (m) => (/\d/.test(m) ? " " : m)).normalize("NFD").replace(/\p{M}+/gu, "");
  const out: string[] = [];
  for (const run of plain.split(/[^\p{L}]+/u)) {
    if (!run) continue;
    for (const w of run.split(/(?<=\p{Ll})(?=\p{Lu})/u)) out.push(w.toLowerCase());
  }
  return out;
}

export type Hit = { file: string; line: number };

export function findNames(file: string, text: string, prints: readonly string[] = TESTER_PRINTS): Hit[] {
  const set = new Set(prints); const hits: Hit[] = [];
  if (wordsOf(file).some((w) => set.has(printOf(w)))) hits.push({ file, line: 0 });
  text.split("\n").forEach((l, i) => { if (wordsOf(l).some((w) => set.has(printOf(w)))) hits.push({ file, line: i + 1 }); });
  return hits;
}
