// B171 (0.3.215, board Stories317; Coach Milan, Go 2 December 2026, 07:45). No tester's first name in the repo: every text
// file git tracks, line by line, and every path (AC1, AC2, AC5). The names are fingerprints only (AC4): see src/testerNames.ts.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import { findNames, printOf, wordsOf, TESTER_PRINTS } from "./testerNames";

test("B171 AC5: the check finds a listed name in a line, in a path, glued to a number or a capital, with an accent", () => {
  const prints = [printOf("zebrafinch")];
  assert.deepEqual(findNames("a.txt", "one\nZebrafinch's plate\nthree", prints), [{ file: "a.txt", line: 2 }]);
  assert.deepEqual(findNames("x/zebrafinch-first-run/a.jpg", "", prints), [{ file: "x/zebrafinch-first-run/a.jpg", line: 0 }]);
  assert.equal(findNames("a", "Zebrafinch1 ZebrafinchYour ZEBRAFINCH zébrafinch", prints).length, 1);
  assert.equal(findNames("a", "zebrafinches zebra finch", prints).length, 0);
  assert.equal(findNames("a", "id 4c7c633c-1c9a-477b-8fa4-1521aced7b", [printOf("aced")]).length, 0);
  assert.deepEqual(wordsOf("markOpen DavisYour x".repeat(1)), ["mark", "open", "davis", "your", "x"]);
});

test("B171 AC4: the list holds fingerprints, no names", () => {
  for (const p of TESTER_PRINTS) assert.match(p, /^[0-9a-f]{24}$/);
});

test("B171 AC1, AC2: no tester's first name in any file or path git tracks", () => {
  const files = execFileSync("git", ["ls-files", "-z"], { maxBuffer: 1 << 26 }).toString().split("\0").filter((f) => f && f !== "node_modules" && !f.startsWith("node_modules/"));
  assert.ok(files.length > 1000, "git ls-files gave too few files");
  const hits: string[] = [];
  for (const f of files) {
    hits.push(...findNames(f, "").map((h) => `${h.file} (path)`));
    let st; try { st = statSync(f); } catch { continue; }
    if (!st.isFile() || st.size > 40 << 20) continue;
    const buf = readFileSync(f);
    if (buf.subarray(0, 8000).includes(0)) continue; // a picture or other binary: read for words by OCR in the B171 checks
    hits.push(...findNames(f, buf.toString("utf8")).filter((h) => h.line > 0).map((h) => `${h.file}:${h.line}`));
  }
  assert.deepEqual(hits, [], `A tester's first name is in the repo. Put an invented name in its place:\n${hits.join("\n")}`);
});
