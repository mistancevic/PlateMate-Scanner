# DT376 (build chat, 13 December 2026): the Plate's Makes names what the recipe makes. Pictures from shotDT376.cjs: the real
# app, main 0.4.11, and the word field drawn into it. Run: python3 genDT376.py <out.dc.html>
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.11")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT376", json.load(open(f"{HERE}/assetsDT376.json")), json.load(open(f"{HERE}/sizesDT376.json")))
tk = json.load(open(f"{HERE}/ticketDT376.json"))
model = table(["The Plate", "Text"], [
  ["Now (3.2)", "... Steps written: it is a recipe (R1, R3), and Makes [ ] portions comes with the steps, with each portion's numbers; ..."],
  ["Proposed (3.3)", "... Steps written: it is a recipe (R1, R3), and Makes [ ] × [ ] comes with the steps: how many, and the word for one, servings or my own word (sarma), kept as I typed it in every language; with each portion's numbers; ..."]])
lines = table(["Line", "English", "Srpski (confirmed by Claude)", "German (Beta)"], [
  ["plate.oneOf (new, in place of Each serving)", "1 {one}: {kcal} kcal · {protein} g protein", "1 {one}: {kcal} kcal · {protein} g proteina", "1 {one}: {kcal} kcal · {protein} g Protein"],
  ["recipe.wholeMakesX (new, my own word)", "The whole recipe makes {n} × {one} · 1 {one} {kcal} kcal", "Ceo recept daje {n} × {one} · 1 {one} {kcal} kcal", "Das ganze Rezept ergibt {n} × {one} · 1 {one} {kcal} kcal"],
  ["recipe.servingsX (new, my own word)", "{n} × {one}", "{n} × {one}", "{n} × {one}"]])
card = [
  ("What this is", "A ticket opened at the build of DT366, at Coach Milan's word, 13 December 2026. Release 0.4.12."),
  ("1. The request", ""),
  ("Opportunity", "<b>Where it comes from:</b> Coach Milan, 13 December 2026, at the build of DT366: merge as drawn, and a ticket for the unit. <b>The job:</b> write down what a dish makes in the cook's own word. <b>What stood in the way:</b> could not do it, the feature is missing: the recipe page's edit had Of what (DT80); DT366 retired that edit, and the Plate's Makes takes the number only. <b>Why now:</b> every recipe written in Recipe builder since DT364 makes servings."),
  ("Problem", "A sarma recipe says it makes 8 servings. Nothing on the Plate lets me say sarmas."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "13 December, at DT366's build: merge as drawn; naming the unit is a ticket of its own. 18:52: brainstorm DT376, and suggest your idea. 18:54: Yes, draw it. 14 December, 08:52: if I type 1 after 8, there is only the manual word, which may mislead plural with singular. 08:55: Draw it. I don't want to spend much time here. This should be somehow universal."),
  ("2. The solution and the decision", ""),
  ("Now, main 0.4.11", "Makes [8] servings on the Steps card: the number is a field, the word is fixed. A recipe keeps the word it has (DT376.1b). A new recipe makes servings (DT376.2b)."),
  ("Proposed", "Makes [8] × [sarma]: the number, ×, and a field for the word for one. Empty, it says serving in light grey. A typed word is the cook's own and stays as typed in every language (DT243). With ×, no number makes the word wrong: 1 × sarma, 8 × sarma, 12 × sarma. The line under it: 1 sarma: 216 kcal · 14 g protein, the same line for every recipe (1 serving). The page: The whole recipe makes 8 × sarma (DT376.3)."),
  ("Looked at, not chosen", "Makes [8] [sarmas] with 1 of 8 sarmas (drawn 13 December, DT376.6): the word must agree with the number, and the app cannot change a word I typed; 8 to 1 leaves 1 sarmas (Coach Milan, 14 December 08:52). A choice of Servings, Pieces and My own word: one more tap. Adding an s, as Of what did: wrong in Srpski and German."),
  ("Decision", "Waiting for Coach Milan's Go."),
  ("3. Product model: proposed change", ""),
  ("The word The Plate", model),
  ("4. Words", ""),
  ("Three new lines", lines),
]
t.card("The Plate's Makes names what the recipe makes", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.11: Makes takes the number; the word is fixed", 4)
y = t.row(y, 1, "Edit recipe", "a sarma that makes 8 servings", [
  ("a", "a-1a", "The sarma's page", "now", "The whole recipe makes 8 servings. Edit recipe opens the Plate as Recipe builder (DT366)."),
  ("b", "a-1b", "The Plate, Steps", "now", "Makes [8] servings (grey outline): the number is a field; servings is not. No place to say sarmas.")],
  ["Edit recipe"])
y = t.row(y, 2, "New recipe", "from the hold on Recipes", [
  ("a", "a-2a", "Add a recipe", "now", "A hold on Recipes: New recipe, Screenshot, Link."),
  ("b", "a-2b", "The Plate, empty", "now", "Makes [ ] servings: the word is fixed.")],
  ["New recipe"])
y = t.band(y, "New: Makes [8] × [sarma], the word for one", 4)
y = t.row(y, 3, "Edit recipe", "the sarma gets its own word", [
  ("a", "a-1a", "The sarma's page", "same", "As it is: The whole recipe makes 8 servings."),
  ("b", "x-3b", "The Plate, Steps", "new", "<b>New:</b> Makes [8] × [ ]: a field for the word for one. Empty, it says serving in light grey. The line: 1 serving."),
  ("c", "x-3c", "sarma typed", "new", "<b>New:</b> sarma, as I typed it. The line: 1 sarma: 216 kcal · 14 g protein. Update my recipe and Save as a new one show (R4)."),
  ("d", "x-3d", "The page after", "new", "<b>New:</b> The whole recipe makes 8 × sarma · 1 sarma 216 kcal; Servings, 8 × sarma.")],
  ["Edit recipe", "the word field", "Update my recipe"])
y = t.row(y, 4, "New recipe", "nothing typed", [
  ("a", "a-2a", "Add a recipe", "same", "As it is."),
  ("b", "x-4b", "The Plate, empty", "new", "<b>New:</b> Makes [ ] × [ ], serving in light grey. Nothing typed: the recipe makes servings, as today.")],
  ["New recipe"])
y = t.row(y, 5, "German and Srpski, 360 px", "the word as typed; the row fits", [
  ("a", "x-5a", "German", "new", "Ergibt [8] × [Sarma]. 1 Sarma: 216 kcal · 14 g Protein. The row fits at 360 px."),
  ("b", "x-5b", "Srpski", "new", "Daje [8] × [sarma]. 1 sarma: 216 kcal · 14 g proteina. The row fits at 360 px.")],
  [])
y = t.band(y, "Looked at, not chosen (drawn 13 December): Makes [8] [sarmas], 1 of 8 sarmas. The word must agree with the number", 4)
y = t.row(y, 6, "The first drawing", "kept, not chosen", [
  ("a", "n-3c", "sarmas typed", "now", "Makes [8] [sarmas], 1 of 8 sarmas. Change 8 to 1 and it reads 1 sarmas (Coach Milan, 14 December 08:52)."),
  ("b", "n-5b", "Srpski", "now", "Daje [8] [sarmi]. The plural fits only this number.")],
  [])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "2300")); agreeH = int(os.environ.get("AGREE_H", "1300"))
W = t.X(4) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.12. Waiting for Coach Milan\'s Go.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT376 The Plate's Makes names what the recipe makes: Makes 8 × sarma",
  "Drawn 13 December 2026, redrawn 14 December 2026 by the build chat. Pictures from the real app, main 0.4.11; the word field and × drawn into it. Kanban: Next.",
  W, end + 40, legend("Left: the request, the decision, the product model, the words. Right: the app as it is, then the new flow. Bottom: the agreement."))
