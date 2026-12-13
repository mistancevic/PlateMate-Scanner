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
  ["Proposed (3.3)", "... Steps written: it is a recipe (R1, R3), and Makes [ ] and what it makes come with the steps: servings, or my own word (sarmas), kept as I typed it in every language; with each portion's numbers; ..."]])
lines = table(["Line", "English", "Srpski (confirmed by Claude)", "German (Beta)"], [
  ["plate.eachOf (new)", "1 of {n} {unit}: {kcal} kcal · {protein} g protein", "1 od {n} {unit}: {kcal} kcal · {protein} g proteina", "1 von {n} {unit}: {kcal} kcal · {protein} g Protein"]])
card = [
  ("What this is", "A ticket opened at the build of DT366, at Coach Milan's word, 13 December 2026. Release 0.4.12."),
  ("1. The request", ""),
  ("Opportunity", "<b>Where it comes from:</b> Coach Milan, 13 December 2026, at the build of DT366: merge as drawn, and a ticket for the unit. <b>The job:</b> write down what a dish makes in the cook's own word. <b>What stood in the way:</b> could not do it, the feature is missing: the recipe page's edit had Of what (DT80); DT366 retired that edit, and the Plate's Makes takes the number only. <b>Why now:</b> every recipe written in Recipe builder since DT364 makes servings."),
  ("Problem", "A sarma recipe says it makes 8 servings. Nothing on the Plate lets me say 8 sarmas."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "13 December, at DT366's build: merge as drawn; naming the unit is a ticket of its own. 18:52: brainstorm DT376, and suggest your idea. 18:54: Yes, draw it."),
  ("2. The solution and the decision", ""),
  ("Now, main 0.4.11", "Makes [8] servings on the Steps card: the number is a field, the word is fixed. A recipe keeps the word it has (DT376.1b). A new recipe makes servings (DT376.2b)."),
  ("Proposed", "Makes [8] [sarmas]: a field for the word after the number, as Publish has (Makes, and what one is called). Empty, it says servings in light grey. A typed word is the cook's own and stays as typed in every language, as DT243 keeps a recipe's own word. The line under it: 1 of 8 sarmas: 216 kcal · 14 g protein (DT376.3c)."),
  ("Why 1 of 8 sarmas", "The app makes a one-form by taking off a final s: sarmas, sarma. In Srpski that fails (sarmi, sarme). 1 of 8 sarmas uses the word as typed, in every language, and needs no he or she."),
  ("Looked at, not chosen", "A choice of Servings, Pieces and My own word: one more tap for the one case that matters. Adding an s to what is typed, as Of what did: wrong in Srpski and German."),
  ("Still to decide", "With servings, the line stays Each serving (drawn). It could also say 1 of 8 servings, one line for all."),
  ("Decision", "Waiting for Coach Milan's Go."),
  ("3. Product model: proposed change", ""),
  ("The word The Plate", model),
  ("4. Words", ""),
  ("One new line", lines),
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
y = t.band(y, "New: a field for the word after the number", 4)
y = t.row(y, 3, "Edit recipe", "the sarma gets its own word", [
  ("a", "a-1a", "The sarma's page", "same", "As it is: The whole recipe makes 8 servings."),
  ("b", "n-3b", "The Plate, Steps", "new", "<b>New:</b> Makes [8] [ ]: a field for the word. Empty, it says servings in light grey."),
  ("c", "n-3c", "sarmas typed", "new", "<b>New:</b> sarmas, as I typed it. The line: 1 of 8 sarmas: 216 kcal · 14 g protein. Update my recipe and Save as a new one show (R4)."),
  ("d", "n-3d", "The page after", "new", "The real page with the sarma saved as 8 sarmas: The whole recipe makes 8 sarmas; Servings, 8 sarmas.")],
  ["Edit recipe", "the word field", "Update my recipe"])
y = t.row(y, 4, "New recipe", "nothing typed", [
  ("a", "a-2a", "Add a recipe", "same", "As it is."),
  ("b", "n-4b", "The Plate, empty", "new", "<b>New:</b> the word field, empty, servings in light grey. Nothing typed: the recipe makes servings, as today.")],
  ["New recipe"])
y = t.row(y, 5, "Srpski and German, 360 px", "the word as typed; the row fits", [
  ("a", "n-5a", "German", "new", "Ergibt [8] [Sarmas]. 1 von 8 Sarmas: 216 kcal · 14 g Protein. The row fits at 360 px."),
  ("b", "n-5b", "Srpski", "new", "Daje [8] [sarmi]. 1 od 8 sarmi: 216 kcal · 14 g proteina. The row fits at 360 px.")],
  [])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "2300")); agreeH = int(os.environ.get("AGREE_H", "1300"))
W = t.X(4) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.12. Waiting for Coach Milan\'s Go.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT376 The Plate's Makes names what the recipe makes: Makes 8 sarmas",
  "Drawn 13 December 2026 by the build chat. Pictures from the real app, main 0.4.11; the word field drawn into it. Kanban: Next.",
  W, end + 40, legend("Left: the request, the decision, the product model, the words. Right: the app as it is, then the new flow. Bottom: the agreement."))
