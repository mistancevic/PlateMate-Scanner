# DT366 (build chat, 13 December 2026): DT83's swap on the Plate, then Edit recipe and Write my own open the Plate.
# Pictures from shotDT366.cjs: the real app, main 0.4.9, and the real Plate opened by the edit door with DT83's parts
# (the recipe page's own) drawn into it.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.9")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT366", json.load(open(f"{HERE}/assetsDT366.json")), json.load(open(f"{HERE}/sizesDT366.json")))
tk = json.load(open(f"{HERE}/ticketDT366.json"))
N = "<b>New:</b> "
model = table(["Line", "Now (3.0)", "Proposed"], [
  ["Recipe builder", "... New recipe (DT363), Prep steps, Edit recipe and a draft's card open the Plate with the Steps card open. (Before DT364: the page of a recipe in My recipes in edit.) For now Edit recipe and Write my own on a recipe's page keep that page's own edit, until DT83's swap (the same energy or the same weight, the change line, Undo) is on the Plate.",
   "... New recipe (DT363), Prep steps, Edit recipe, Write my own and a draft's card open the Plate with the Steps card open. (Before DT366: the page of a recipe in My recipes in edit.) In Recipe builder a food swapped takes the old one's place by the same energy or the same weight, one line says what changed for one portion, with Undo, and Add right after a Remove asks about the removed food's place (DT83)."]])
card = [
  ("What this is", "A ticket from the backlog: DT364 B left it on 4 December. Release 0.4.10."),
  ("1. The request", ""),
  ("Opportunity", "<b>Where it comes from:</b> Coach Milan, 4 December 2026, 18:16, on DT364 B: keep the recipe page's edit for now; its swap is the journey invariant of DT83. <b>The job:</b> change a recipe of mine in one place, and keep its numbers honest when a food changes. <b>What stood in the way:</b> two editors for one recipe, and the Plate's swap cannot swap a recipe's foods. <b>Why now:</b> the next ticket after B183; Coach Milan chose it, 13 December, 00:20."),
  ("Problem", "A recipe of mine has two editors. Edit recipe and Write my own open the page's own edit, which has DT83's swap. The Plate opens as Recipe builder from Prep steps, a draft or New recipe; its swap lists foods for the plan, sold where you shop, and leaves ingredients out: for the rice in a sarma it lists nothing (DT366.3d). It has no search, no change line and no Undo."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "4 December, 18:16: keep the recipe page's edit for now (DT364 B). 6 December, 16:09 to 16:11: take the Navigator findings into account: F1, F12 and F9. 13 December, 00:20: Go, read as: draw it; DT366 chosen to draw first."),
  ("2. The solution and the decision", ""),
  ("Now, main 0.4.9", "The recipe page: Edit recipe turns the page into its own Recipe builder (DT366.1, DT366.2), Write my own into its steps editor (DT366.4). The Plate as Recipe builder: its swap is the plan's list (DT366.3)."),
  ("Proposed", "Edit recipe and Write my own open the Plate as Recipe builder, by the edit door already in the code. On the Plate, while it is Recipe builder, DT83 as it is: Swap searches every food; the same energy or the same weight, both with grams; one line over the foods says what changed for one portion, with the Plate's PD and Undo; the steps follow. Add right after a Remove asks under the added food, never before it lands. The page's own edit goes."),
  ("Looked at, not chosen", "Both editors kept (DT364 B, for now). The question after a Remove as a stop before the food lands: it breaks F1's one tap. The plan's list kept in Recipe builder with a search under it: the list leaves ingredients out, so it is empty for most recipes."),
  ("F1, F12, F9", "<b>F1</b> (built in 0.4.1, 0.4.2): + Add stays one tap, the hold selection stays; a take-off with ✓ On plate counts as a Remove, and the next Add asks under the food (DT366.6d). <b>F12</b> (open): the dish's sheet with Swap is not touched. <b>F9</b> (open): the change line uses the Plate's own PD, one number per side."),
  ("Decision", "Open: drawn for Coach Milan's Go, 13 December 2026."),
  ("3. Product model: proposed change", ""),
  ("The line", model),
  ("How it gets written", "With the Go on this board the build chat writes the line into docs/product-model.md (3.1), and code starts after that."),
  ("Not shown by the pictures", "Undo (AC6), amber past a fifth (AC8), No, a food of its own (AC10), the take-off from the list (AC11), Srpski (AC15): each is the recipe page's behaviour as DT366.1 and DT366.2 show it, moved."),
]
t.card("DT83's swap on the Plate; Edit recipe and Write my own open it", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.9: the recipe page's own edit (DT83)", 5)
y = t.row(y, 1, "Swap a food on the recipe's page", "the same energy or the same weight", [
  ("a", "a-1a", "Sarma, its page", "now", "My recipe Sarma, 8 sarmas, written with cooked rice. Edit recipe, at the bottom, turns this page into Recipe builder."),
  ("b", "a-1b", "The page in edit", "now", "Recipe builder on the page: each food with its grams, Swap and Remove; the steps editor under it."),
  ("c", "a-1c", "Swap Rice, cooked for:", "now", "A search of my foods and the basic foods, raw ones too: raw rice finds Rice, white, raw."),
  ("d", "a-1d", "In place of Rice, cooked", "now", "The same energy: 105 g, or the same weight: 300 g. The same food raw or cooked leads with the same energy."),
  ("e", "a-1e", "The change line", "now", "Out and In, what changed for one sarma (kcal, protein, PD), Undo. The steps follow: step 2 says 105 g rice.")],
  ["Edit recipe", "Swap", "Rice, white, raw", "The same energy"])
y = t.row(y, 2, "Remove, then Add, on the page", "the removed food's place", [
  ("a", "a-2a", "Remove Onion", "now", "The ✕ removes a food. The step that names the onion says it is no longer in the recipe."),
  ("b", "a-2b", "Add a food", "now", "Add a food, right after the Remove."),
  ("c", "a-2c", "Oats", "now", "The same search; oats found."),
  ("d", "a-2d", "In place of Onion?", "now", "Does it take the onion's place? The same energy, the same weight, or No, a food of its own (its grams empty; Save waits for them).")],
  ["Remove", "Add a food", "Oats"])
y = t.band(y, "As it is: the Plate while it is Recipe builder, and Write my own", 5)
y = t.row(y, 3, "A draft opens the Plate", "the plan's swap", [
  ("a", "a-3a", "My recipes, a draft", "now", "A draft's card opens the Plate as Recipe builder (DT364 B)."),
  ("b", "a-3b", "The Plate, Recipe builder", "now", "The foods, the Steps card, Save to My recipes. One line: swipe a food left to swap it, right to remove it."),
  ("c", "a-3c", "Swipe Rice left", "now", "Swap behind the row."),
  ("d", "a-3d", "Swap Rice, cooked for", "now", "The plan's list: the same kind first, sold where you shop, ready to eat. Ingredients are left out (C6), so for the sarma's rice it lists nothing. No search, no change line, no Undo.")],
  ["The draft", "Swipe left", "Let go"])
y = t.row(y, 4, "Write my own on the page", "the page's steps editor", [
  ("a", "a-4a", "Chicken rice bowl, no steps", "now", "No steps yet: Draft the steps with Chef Mealan, or Write my own."),
  ("b", "a-4b", "The page in edit", "now", "Write my own opens the page's own Recipe builder, the first step to write.")],
  ["Write my own"])
y = t.band(y, "New: Edit recipe and Write my own open the Plate; DT83's swap and question on the Plate", 6)
y = t.row(y, 5, "Edit recipe opens the Plate; Swap there is DT83's", "the same energy or the same weight, the line, Undo", [
  ("a", "n-5a", "Sarma, its page", "new", N + "Edit recipe opens the Plate as Recipe builder with this recipe. The page's own edit goes."),
  ("b", "n-5b", "The Plate, Recipe builder", "new", N + "Sarma on the Plate, with the edit door's line. Swipe Rice left: Swap, as on any plate."),
  ("c", "n-5c", "Swap Rice, cooked for", "new", N + "while the Plate is Recipe builder, Swap is the recipe page's search: every food, raw ones too."),
  ("d", "n-5d", "In place of Rice, cooked", "new", N + "DT83's choice, as on the page: the same energy, 105 g, or the same weight, 300 g."),
  ("e", "n-5e", "The Plate after the swap", "new", N + "the change line over the foods, with the Plate's PD (F9) and Undo; the rice row and step 2 say 105 g. The end: Update my recipe or Save as a new one (R4)."),
  ("f", "n-5f", "Sarma, its page", "same", "Updated: Rice, white, raw, 105 g, PD 6.5.")],
  ["Edit recipe", "Swipe left", "Rice, white, raw", "The same energy", "Update my recipe"])
y = t.row(y, 5, "German, 360 px", "the words fit", [
  ("g", "n-5g", "In place of, German", "new", N + "the choice in the Plate's sheet in German at 360 px: every word fits."),
  ("h", "n-5h", "The change line, German", "new", N + "the change line over the Plate's foods in German at 360 px: every word fits.")], [])
y = t.row(y, 6, "Remove, then Add, on the Plate", "the question under the food", [
  ("a", "n-6a", "Swipe Onion right", "same", "Remove, as on any plate."),
  ("b", "n-6b", "The Plate without onion", "same", "The step that names the onion says so. + Add foods."),
  ("c", "n-6c", "Add foods", "same", "The list, as F1 built it: + Add on Oats."),
  ("d", "n-6d", "The oats, and the question", "new", N + "the oats are on at once; the list stays open (F1). Under them, DT83's question: in the onion's place by the same energy or weight, or a food of its own.")],
  ["Swipe right", "+ Add foods", "+ Add"])
y = t.row(y, 7, "Write my own opens the Plate", "the Steps card open", [
  ("a", "n-7a", "Chicken rice bowl, no steps", "new", N + "Write my own opens the Plate as Recipe builder."),
  ("b", "n-7b", "The Plate, Steps open", "new", N + "the bowl on the Plate, the Steps card open on step 1, Makes [ ] servings.")],
  ["Write my own"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "2200")); agreeH = int(os.environ.get("AGREE_H", "1500"))
W = t.X(6) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.10. Drawn for Coach Milan\'s Go.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT366 DT83's swap on the Plate, then the recipe page's edit retires: Edit recipe and Write my own open the Plate",
  "Drawn 13 December 2026 by the build chat, for Coach Milan's Go. Pictures from the real app, main 0.4.9; DT83's parts (the recipe page's own) drawn into the real Plate opened by the edit door.",
  W, end + 40, legend("Left: the request, the decision, the product model. Right: the flows as they are, then the new ones. Bottom: the agreement. Drawn in English, German where it says."))
