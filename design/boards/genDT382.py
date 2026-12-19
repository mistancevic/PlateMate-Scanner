# DT382 (build chat, 17 December 2026, 08:15: We need to draw this): the Plate saves by itself, New plate, and what is new
# or an edit of a recipe. Pictures from shotDT382.cjs: the real app of main 0.4.16, and the same pages with the new parts set in.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.16")
GN.CH["new"] = ("#2a72d9", "New")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT382", json.load(open(f"{HERE}/assetsDT382.json")), json.load(open(f"{HERE}/sizesDT382.json")))
tk = json.load(open(f"{HERE}/ticketDT382.json"))
N = "<b>New:</b> "
metric = table(["", "As it is, 0.4.16", "New"], [
  ["Start a new plate", "Scroll about 1,000 px, 2 taps", "1 tap, at the top"],
  ["The plate I leave", "Thrown away by Empty plate", "With a name: in My recipes. With no name: one row brings it back"],
  ["Plates in My recipes I did not name", "Every plate another door replaced, as a Draft", "The same, as a normal item; none from New plate"],
  ["Meanings of Draft", "2", "0"],
  ["Buttons at the end of an edit", "2: Update my recipe, Save as a new one", "0: it saves itself"]])
model = table(["Line", "3.5", "3.6, written 17 December"], [
  ["R4", "The Plate never changes what is saved unless I say so. A changed recipe of mine asks: Update my recipe, or Save as a new one.", "A recipe of mine changes only in Edit recipe. Its name, photo, steps and portions are an edit. An amount is an edit too; Keep both makes it a new recipe. A food swapped, removed or added makes a new recipe. The recipe I opened stays as it was, and every edit can be undone."],
  ["R6", "A recipe on the Plate is opened into its foods. A change there is for that cooking. The recipe stays. Once the plate has steps, saving asks as R4 says.", "A recipe on the Plate is opened into its foods. Changed nothing: it is that recipe, no copy. A food or an amount changed: a new recipe, saved by itself. The recipe stays."],
  ["R9", "The tag at the top says Draft or In Plan ... A recipe not saved yet is kept in My recipes marked Draft.", "The tag at the top says where my changes go: My recipe while I edit one of mine, New for everything else. Whether a plate counts, Meal and day says. Nothing is ever unsaved, so there is no Draft."],
  ["R11", "... a plate begins with the first thing I add ... and my plate is saved in My recipes as a Draft.", "A plate is in My recipes from its first food. New plate opens an empty Plate; the plate I left stays in My recipes."],
  ["Words", "Draft: in no meal. Saved: kept in My recipes.", "Draft goes. Saved: everything on the Plate is in My recipes from its first food."]])
model2 = table(["", "3.6, written 17 December", "Proposed, 3.7"], [
  ["Recipe", "How a dish is made: a meal expanded with steps and other info (name, portions, photo). It can be prepared and shared.", "A plate with food that I kept in My recipes by giving it a name. With steps it can be prepared step by step. With no steps yet, they can come any time, by hand or drafted by Chef Mealan."],
  ["Meal", "What I eat: a food list with scores and macros. At home, in a restaurant, as a guest, on the go. It needs no steps.", "A recipe, or a plate with food, on a day: planned, then eaten. It has a time and a label: breakfast, lunch, dinner or snack. The same recipe can be many meals. Eating out, as a guest and on the go count too."],
  ["Saved", "Everything on the Plate is in My recipes from its first food.", "A name keeps a plate in My recipes, by itself. A plate in a meal and a day is kept in that day. Nothing asks to save."],
  ["New plate", "The plate I left stays in My recipes, and one row on the empty Plate opens it again.", "The plate I left: with a name it is in My recipes. With no name, one row on the empty Plate brings it back until the first food; then it is let go."],
  ["R1, its last sentence", "In My recipes a meal I saved grows into the recipe when it gets steps: one item, its mark goes from Meal to Recipe.", "In My recipes everything is a recipe. One with no steps says No steps yet until it has them."],
  ["R6", "A food or an amount changed: a new recipe, saved by itself.", "An amount changed: today's portion of that recipe, no copy. A food swapped, removed or added: a new recipe, named Lentil soup, 2 and kept by that name."],
  ["R9, its end", "Nothing is ever unsaved, so there is no Draft.", "There is no Draft. A plate with no name is on the Plate, and in its day once it has a meal and a day."],
  ["R8 and R11", "Once it has a food, it is in My recipes.", "Once it has a name, it is in My recipes. What comes to the Plate from elsewhere still keeps my plate in My recipes (row 8, to decide)."],
  ["5. My recipes", "What I decided to keep: my recipes, and meals I saved on purpose.", "What I kept by name: recipes, with steps or with no steps yet. Others and My meals: no change."]])
card = [
  ("What this is", "A name keeps a plate, a New plate button, and one rule for when a recipe changes. Release set with the Go."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 17 December 2026, 07:38, with two screenshots: I made a recipe and saved it, but the status is Draft and there is no New recipe or meal to start with. 07:40: I looked on the Plate. 07:52: saving to My recipes should be automatic, like Google Docs; starting new just opens a new Plate; a status for not in a meal is not needed. 07:55 to 08:03: a clear rule for new and editing; a food replaced or removed is no longer the same recipe; an amount may change the structure (Sarma) but it is still Sarma. 08:15: We need to draw this."),
  ("Problem", "Draft means two things: on the Plate, in no meal; in My recipes, not saved. So a saved recipe says Draft. There is no way to start fresh at the top of the Plate; Empty plate sits under the foods, and it throws the plate away (2c). An edit asks Update or Save as new only at the very end."),
  ("Story", tk["story"]),
  ("2. The solution", ""),
  ("New plate", "A button in the top bar, left of the menu. One tap opens an empty Plate. No message: one row for the plate I just left, with ✕; it goes with the first food I add."),
  ("Coach Milan, 16:52 and 16:56", "I don't like that we have the call to action in the title line again. Draw A (the top bar) to see. 3b: opening a new Plate with a message is a blunt message and solution. Think again. 17:04: how do I resolve the list of open items? It is info but takes the space. 17:11: Redraw."),
  ("The tag", "It says where my changes go: My recipe while I edit one of mine, New for everything else."),
  ("The rule", "Only Edit recipe changes a recipe of mine. Name, photo, steps, portions: an edit. An amount: an edit, with Keep both to split it off, because only the cook knows if the rice is a side or holds the Sarma together. A food swapped, removed or added: a new recipe, the old one stays."),
  ("Looked at, not proposed", "A tag Idea, Trying or Exploring for a plate in no meal: Meal and day says it already. Red for Empty plate."),
  ("The simple version, 18 December, 09:18", ""),
  ("Coach Milan, 18 December", "07:52: with no limit, saving every plate would fill My recipes with a clutter of generated recipes. 08:36: listing anything on the Plate takes space at the top; My recipes is a nice list. 08:54, on the chips Recipes, Meals, Plates: I don't like it. It is making a mess. We are adding complexity to a topic that is already complex. 09:11: keep the list in the place where the list is expected, on My recipes. 09:14: My recipes is a list of meals with steps; every meal is already a recipe, it just doesn't have defined steps; that can be done any time, by hand or by AI. 09:16: a meal is a recipe, a plate with food, when it is planned and eaten; the same recipe can be a meal as breakfast, lunch, dinner or a snack."),
  ("Three words, one job each", "The Plate: the place where I build. Recipe: a plate with food, kept in My recipes, with steps or with no steps yet. Meal: a recipe on a day, with a time and a label."),
  ("A name keeps it", "Changed from 17 December (it said: in My recipes from its first food). I type a name and the plate is in My recipes, by itself. The line under the name says it: Name it to keep it in My recipes, then Kept in My recipes. Steps can come any time. No Save, no message."),
  ("A plate with no name", "It stays on the Plate, also when I close the app. In a meal and a day it is kept in that day. When I tap New plate it is let go, and one row brings it back until the first food."),
  ("Recipes stays as it is", "No list on the Plate, no chips, no new list, no new name. Only one mark changes: No steps yet where a tile said Meal (a proposed label)."),
  ("An amount is no copy", "A recipe put on the Plate with an amount changed (Fit to my target does that on most plates) is today's portion of that recipe: no Lentil soup, 2. A food swapped, removed or added still makes a new one."),
  ("Looked at, not proposed", "Saving every plate into My recipes (17 December): clutter. Earlier plates on the Plate (way B): a list where I build. The chips Recipes, Meals, Plates and Mine in the filter (way A): a new page to learn. A fourth list My plates."),
  ("3. Product model: 3.6, as written on 17 December", model),
  ("Product model: proposed change (3.7)", model2),
  ("4. The metric", ""),
  ("Counted", metric),
]
t.card("Keep what I name, start fresh in one tap", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.16", 4)
y = t.row(y, 1, "Edit recipe, then change an amount", "the case of 07:38", [
  ("a", "a-1a", "Lentil soup's page", "now", "I tap Edit recipe, at the end of the page."),
  ("b", "a-1b", "The Plate", "now", "<b>Draft</b>, though Lentil soup is saved. Chef Mealan says the plate I had is saved as a Draft. I scroll to the foods and type 280 in place of 300 for the lentils."),
  ("c", "a-1c", "An amount changed", "now", "Only at the very end: Update my recipe or Save as a new one. I tap neither and go to Recipes."),
  ("d", "a-1d", "Recipes", "now", "I tapped Recipes in the bottom menu. The plate I had is there, marked Draft, with Finish it on the Plate.")],
  ["Edit recipe", "Lentils: 300 g to 280 g", "Recipes, in the bottom menu"])
y = t.row(y, 2, "Start a new plate", "", [
  ("a", "a-2a", "The Plate", "now", "Nothing at the top starts a new plate. Empty plate is under the foods, a small link."),
  ("b", "a-2b", "Sure? Empty it", "now", "Empty plate turned into Sure? Empty it, in the same place. A second tap there empties the Plate."),
  ("c", "a-2c", "Empty", "now", "<b>Found while drawing:</b> Chicken breast &amp; Rice is gone. It was in no meal and not in My recipes, so Empty plate threw it away.")],
  ["Empty plate", "Sure? Empty it"])
y = t.band(y, "New: a name keeps the plate", 4)
y = t.row(y, 3, "New plate", "1 tap; redrawn 18 December, 09:18", [
  ("a", "n-3a", "The Plate", "new", N + "the tag says New. New plate in the top bar, left of the menu. The line under the name says Name it to keep it in My recipes. Empty plate goes. This plate has no name; I tap New plate."),
  ("b", "n-3b", "An empty Plate", "new", N + "one row for the plate I just left. It has no name, so the row says no name, not kept. A plate with a name says in My recipes. The row goes with the first food I add, or with ✕. I tap the row."),
  ("c", "n-3c", "It is back", "new", N + "Chicken breast &amp; Rice is on the Plate as I left it. A name keeps it. It is not in Recipes, and nothing is listed on the Plate.")],
  ["New plate", "The row"])
y = t.row(y, 4, "Edit recipe, an amount", "an edit, unless I keep both", [
  ("a", "n-4a", "The Plate", "new", N + "the tag says My recipe, New plate is in the top bar. The line under the name: a change goes into Lentil soup, Undo brings it back. No message about the plate I had. I scroll to the foods and type 280 in place of 300 for the lentils."),
  ("b", "n-4b", "Lentils 300 g to 280 g", "new", N + "the same place, after I typed 280. The change is in the recipe. Chef Mealan's line, under the foods: Undo and Keep both. Doing nothing means a correction."),
  ("c", "n-4c", "Keep both", "new", N + "the tag says New: Lentil soup, 2. Lentil soup stays as it was."),
  ("d", "n-4d", "Recipes", "new", N + "I tapped Recipes in the bottom menu: both are there. Recipes is as it is in 0.4.16: no chips.")],
  ["Lentils: 300 g to 280 g", "Keep both", "Recipes, in the bottom menu"])
y = t.row(y, 5, "Edit recipe, a food changed", "always a new recipe", [
  ("a", "n-5a", "Lentil soup, editing", "new", N + "the tag says My recipe, the name Lentil soup. I scroll to the foods and swipe the olive oil to the right (orange box); caught halfway here."),
  ("b", "n-5b", "The olive oil is out", "new", N + "at once the tag says New and the name Lentil soup, 2. Chef Mealan's line, under the foods: a food changed, so this is a new recipe; Lentil soup stays as it was. It also says what went out and what one serving is now. One Undo brings both back: the olive oil and the name.")],
  ["Swipe Olive oil to the right"])
y = t.band(y, "The simple version, 18 December 2026, 09:18: a name keeps it, an amount is no copy, Recipes stays as it is", 4)
y = t.row(y, 6, "A name keeps it", "by itself, no Save", [
  ("a", "n-6a", "The Plate", "new", N + "Chicken breast &amp; Rice has no name yet: the grey words are the foods' name, a suggestion. The line under it says Name it to keep it in My recipes. I tap the name."),
  ("b", "n-6b", "Chicken bowl", "new", N + "I typed Chicken bowl. It is in My recipes now. The same line says so: Kept in My recipes. Steps can come any time. No message, no Save."),
  ("c", "n-6c", "Recipes", "new", N + "I tapped Recipes in the bottom menu: Chicken bowl is in My recipes. Its mark says No steps yet where it said Meal (a proposed label). Prep steps on its page writes them, by hand or with Chef Mealan; then the mark says Recipe.")],
  ["The name", "Recipes, in the bottom menu"])
y = t.row(y, 7, "A recipe on the Plate, an amount changed", "today's portion, no copy", [
  ("a", "n-7a", "Lentil soup", "same", "The recipe's page, scrolled to What do you do with it? I tap Put it on the Plate."),
  ("b", "n-7b", "The Plate", "same", "Lentil soup is on the Plate, the tag says New. I type 320 in place of 300 for the lentils. Fit to my target changes amounts the same way."),
  ("c", "n-7c", "Lentils 320 g", "new", N + "the name stays Lentil soup. No Lentil soup, 2 and no message: it is today's portion. As built on the branch it became Lentil soup, 2; that is what changes."),
  ("d", "n-7d", "Recipes", "new", N + "I tapped Recipes in the bottom menu: one Lentil soup, as it was, 300 g of lentils. A meal I log from this plate keeps its 320 g in its day.")],
  ["Put it on the Plate", "Lentils: 300 g to 320 g", "Recipes, in the bottom menu"])
y = t.row(y, 8, "Another thing comes to the Plate", "my plate is kept, as in 0.4.16; to decide", [
  ("a", "n-8a", "Lentil soup", "same", "Chicken breast &amp; Rice is on the Plate, with no name. I am on Lentil soup's page and tap Put it on the Plate."),
  ("b", "n-8b", "The Plate", "same", "Lentil soup is on the Plate. Chef Mealan says what was there and that it is saved in My recipes, with Put them together (DT379). I did not choose to start fresh here, so the app keeps my plate."),
  ("c", "n-8c", "Recipes", "new", "Chicken breast &amp; Rice is in My recipes under its foods' name. 0.4.16 keeps it too, as a Draft. " + N + "the mark says No steps yet. <b>To decide:</b> keep it like this, or let it go like New plate, with the one row.")],
  ["Put it on the Plate", "Recipes, in the bottom menu"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "2900")); agreeH = int(os.environ.get("AGREE_H", "1100"))
W = max(t.X(4) - 90 + 40 + 36, 1986)
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.17. Redrawn 18 December, 09:18, the simple version, for Coach Milan\'s Go.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT382 " + tk["title"],
  "Drawn 17 December 2026 by the build chat, Go 17 December 2026, 18:06; built on branch dt382, not merged. Redrawn 18 December 2026, 09:18, for Coach Milan's Go: the simple version. A name keeps a plate in My recipes; a plate with no name is let go by New plate, and one row brings it back; Recipes stays as it is; the mark No steps yet. Way A (chips, 08:38) and way B (Earlier plates, 08:10) are replaced at his word. Rows 1 and 2 from main 0.4.16; the rest from the app as built on the branch, the parts not built yet set in. Kanban: Next.",
  W, end + 40, legend("Left: the request, the solution, the product model, the metric. Right: as it is, then the new flow. Bottom: the agreement. Blue line: new."))
