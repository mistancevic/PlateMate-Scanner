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
  ["The plate I leave", "Thrown away by Empty plate", "Kept in My recipes"],
  ["Meanings of Draft", "2", "0"],
  ["Buttons at the end of an edit", "2: Update my recipe, Save as a new one", "0: it saves itself"]])
model = table(["Line", "Today, 3.5", "Proposed"], [
  ["R4", "The Plate never changes what is saved unless I say so. A changed recipe of mine asks: Update my recipe, or Save as a new one.", "A recipe of mine changes only in Edit recipe. Its name, photo, steps and portions are an edit. An amount is an edit too; Keep both makes it a new recipe. A food swapped, removed or added makes a new recipe. The recipe I opened stays as it was, and every edit can be undone."],
  ["R6", "A recipe on the Plate is opened into its foods. A change there is for that cooking. The recipe stays. Once the plate has steps, saving asks as R4 says.", "A recipe on the Plate is opened into its foods. Changed nothing: it is that recipe, no copy. A food or an amount changed: a new recipe, saved by itself. The recipe stays."],
  ["R9", "The tag at the top says Draft or In Plan ... A recipe not saved yet is kept in My recipes marked Draft.", "The tag at the top says where my changes go: My recipe while I edit one of mine, New for everything else. Whether a plate counts, Meal and day says. Nothing is ever unsaved, so there is no Draft."],
  ["R11", "... a plate begins with the first thing I add ... and my plate is saved in My recipes as a Draft.", "A plate is in My recipes from its first food. New plate opens an empty Plate; the plate I left stays in My recipes."],
  ["Words", "Draft: in no meal. Saved: kept in My recipes.", "Draft goes. Saved: everything on the Plate is in My recipes from its first food."]])
model2 = table(["", "3.6, written 17 December", "Proposed, 3.7"], [
  ["Saved", "Everything on the Plate is in My recipes from its first food.", "Everything on the Plate is saved from its first food. It is in Recipes, as a Plate."],
  ["Plate, Meal, Recipe (the stage)", "", "One kind at three stages. Plate: a food list I built, saved by itself. Meal: one I ate, or gave a name. Recipe: one with steps. The stage changes by itself."],
  ["R6", "A food or an amount changed: a new recipe, saved by itself.", "An amount changed: today's portion of that recipe, no copy. A food swapped, removed or added: a new one, saved by itself."],
  ["R11", "A plate is in My recipes from its first food.", "A plate is saved from its first food, and is in Recipes as a Plate. New plate opens an empty Plate; the plate I left is there."],
  ["5. The lists in Recipes", "Three lists: My recipes, Others, My meals.", "One list. Whose: Mine or Others, in the filter. The stage: Recipes, Meals, Plates, three chips; Plates is off until I ask. Everything kept before 3.7 shows as before."]])
card = [
  ("What this is", "The Plate saves by itself, a New plate button, and one rule for when a recipe changes. Release set with the Go."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 17 December 2026, 07:38, with two screenshots: I made a recipe and saved it, but the status is Draft and there is no New recipe or meal to start with. 07:40: I looked on the Plate. 07:52: saving to My recipes should be automatic, like Google Docs; starting new just opens a new Plate; a status for not in a meal is not needed. 07:55 to 08:03: a clear rule for new and editing; a food replaced or removed is no longer the same recipe; an amount may change the structure (Sarma) but it is still Sarma. 08:15: We need to draw this."),
  ("Problem", "Draft means two things: on the Plate, in no meal; in My recipes, not saved. So a saved recipe says Draft. There is no way to start fresh at the top of the Plate; Empty plate sits under the foods, and it throws the plate away (2c). An edit asks Update or Save as new only at the very end."),
  ("Story", tk["story"]),
  ("2. The solution", ""),
  ("Saved by itself", "A plate is in My recipes from its first food, like a new Google doc. Nothing asks to save."),
  ("New plate", "A button in the top bar, left of the menu. One tap opens an empty Plate. No message: one row for the plate I just left, with ✕; it goes with the first food I add."),
  ("Coach Milan, 16:52 and 16:56", "I don't like that we have the call to action in the title line again. Draw A (the top bar) to see. 3b: opening a new Plate with a message is a blunt message and solution. Think again. 17:04: how do I resolve the list of open items? It is info but takes the space. 17:11: Redraw."),
  ("The tag", "It says where my changes go: My recipe while I edit one of mine, New for everything else."),
  ("The rule", "Only Edit recipe changes a recipe of mine. Name, photo, steps, portions: an edit. An amount: an edit, with Keep both to split it off, because only the cook knows if the rice is a side or holds the Sarma together. A food swapped, removed or added: a new recipe, the old one stays."),
  ("Looked at, not proposed", "A tag Idea, Trying or Exploring for a plate in no meal: Meal and day says it already. Red for Empty plate: nothing is lost any more, so nothing to warn about."),
  ("Added 18 December", ""),
  ("Coach Milan, 18 December, 07:47 to 07:59", "Does it make sense, or would you change some logic? With no limit it would fill My recipes with a clutter of generated recipes that may be useless in the end. A section My plates, promoted to a recipe? My plates, My meals and My recipes together may feel overwhelming: one name with tags, or other ideas? Draw B."),
  ("08:36 and 08:38", "Listing anything on the Plate takes space at the top of the page; My recipes is a nice list. We have three types of the same kind: a food list in the form of a plate, a meal and a recipe, and we fit them into a space that is not natural. Draw it."),
  ("One kind, three stages", "A plate: a food list I built. A meal: one I ate, or gave a name. A recipe: one with steps. It grows by itself: no Save, no button to promote."),
  ("One home: Recipes", "The Plate is only the workbench: no list on it and no door to one. Recipes is one list, as it is today. Each tile says its stage: Plate, Meal or Recipe. Three chips under the search filter the stage: Recipes and Meals are on, Plates is off until I tap it. Whose it is (All, Mine, Others) stays in the filter."),
  ("Names that go", "My recipes and My meals as lists, and Earlier plates (way B, drawn at 08:10): the chips and Mine take their place."),
  ("An amount is no copy", "A recipe put on the Plate with an amount changed (Fit to my target does that on most plates) is today's portion of that recipe: no Lentil soup, 2. A food swapped, removed or added still makes a new one."),
  ("Looked at, not proposed", "A fourth list My plates in Recipes: three lists of mine to learn. Earlier plates on the empty Plate (way B): a list at the Plate takes space where I build."),
  ("3. Product model: proposed change", model),
  ("Product model: proposed on 18 December (3.7)", model2),
  ("4. The metric", ""),
  ("Counted", metric),
]
t.card("Keep every plate, start fresh in one tap", card)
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
y = t.band(y, "New: the Plate saves by itself", 4)
y = t.row(y, 3, "New plate", "1 tap, nothing lost; redrawn 18 December, 08:38", [
  ("a", "n-3a", "The Plate", "new", N + "the tag says New. New plate in the top bar, left of the menu; the name keeps its line. Empty plate and Saved in My recipes go."),
  ("b", "n-3b", "An empty Plate", "new", N + "one row for the plate I just left: Just now, saved. A tap opens it again; it goes with the first food I add, or with ✕. Nothing else is listed on the Plate. To see where it is, I tap Recipes in the bottom menu."),
  ("c", "n-3c", "Recipes", "new", N + "<b>18 December:</b> one list, and three chips under the search: Recipes and Meals are on, Plates is off. So the plate I left is not in the way. I tap Plates."),
  ("d", "n-3d", "Plates on", "new", N + "<b>18 December:</b> Chicken breast &amp; Rice is there, marked Plate. A tap opens its page like any other; Put it on the Plate goes on with it. The chip stays as I set it.")],
  ["New plate", "Recipes, in the bottom menu", "Plates"])
y = t.row(y, 4, "Edit recipe, an amount", "an edit, unless I keep both", [
  ("a", "n-4a", "The Plate", "new", N + "the tag says My recipe, New plate is in the top bar. The line under the name: a change goes into Lentil soup, Undo brings it back. No message about the plate I had. I scroll to the foods and type 280 in place of 300 for the lentils."),
  ("b", "n-4b", "Lentils 300 g to 280 g", "new", N + "the same place, after I typed 280. The change is in the recipe. Chef Mealan's line, under the foods: Undo and Keep both. Doing nothing means a correction."),
  ("c", "n-4c", "Keep both", "new", N + "the tag says New: Lentil soup, 2. Lentil soup stays as it was."),
  ("d", "n-4d", "Recipes", "new", N + "I tapped Recipes in the bottom menu: both are there. <b>18 December:</b> picture from the app as built.")],
  ["Lentils: 300 g to 280 g", "Keep both", "Recipes, in the bottom menu"])
y = t.row(y, 5, "Edit recipe, a food changed", "always a new recipe", [
  ("a", "n-5a", "Lentil soup, editing", "new", N + "the tag says My recipe, the name Lentil soup. I scroll to the foods and swipe the olive oil to the right (orange box); caught halfway here."),
  ("b", "n-5b", "The olive oil is out", "new", N + "at once the tag says New and the name Lentil soup, 2. Chef Mealan's line, under the foods: a food changed, so this is a new recipe; Lentil soup stays as it was. It also says what went out and what one serving is now. One Undo brings both back: the olive oil and the name.")],
  ["Swipe Olive oil to the right"])
y = t.band(y, "Added 18 December 2026: a plate grows by itself, an amount is no copy, and whose it is", 4)
y = t.row(y, 6, "A plate grows into a meal", "by itself, no Save", [
  ("a", "n-6a", "The Plate", "new", N + "Chicken breast &amp; Rice, saved by itself: a Plate. I tap the name."),
  ("b", "n-6b", "Chicken bowl", "new", N + "I typed Chicken bowl. Chef Mealan says once: it has a name now, so it shows with my meals in Recipes. Eating it does the same. Steps make it a Recipe."),
  ("c", "n-6c", "Recipes", "new", N + "I tapped Recipes in the bottom menu: Chicken bowl is there with Plates off, marked Meal.")],
  ["The name", "Recipes, in the bottom menu"])
y = t.row(y, 7, "A recipe on the Plate, an amount changed", "today's portion, no copy", [
  ("a", "n-7a", "Lentil soup", "same", "The recipe's page, scrolled to What do you do with it? I tap Put it on the Plate."),
  ("b", "n-7b", "The Plate", "same", "Lentil soup is on the Plate, the tag says New. I type 320 in place of 300 for the lentils. Fit to my target changes amounts the same way."),
  ("c", "n-7c", "Lentils 320 g", "new", N + "the name stays Lentil soup. No Lentil soup, 2 and no message: it is today's portion. As built on the branch it became Lentil soup, 2; that is what changes."),
  ("d", "n-7d", "Recipes", "new", N + "I tapped Recipes in the bottom menu: one Lentil soup, as it was, 300 g of lentils. Today's plate made no Plate of its own either: it is that recipe. A meal I log from this plate keeps its 320 g in its day.")],
  ["Put it on the Plate", "Lentils: 300 g to 320 g", "Recipes, in the bottom menu"])
y = t.row(y, 8, "Whose it is stays in the filter", "Mine, in place of My recipes and My meals", [
  ("a", "n-8a", "Recipes", "new", N + "the chips say the stage. Whose it is is one tap away, where the sort and the other filters are. I tap the filter."),
  ("b", "n-8b", "The filter", "new", N + "Source has three lines: All, Mine, Others. Mine takes the place of My recipes and My meals; the chips do the rest. Sort, Kitchen and the others are as they are.")],
  ["The filter"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "2900")); agreeH = int(os.environ.get("AGREE_H", "1100"))
W = max(t.X(4) - 90 + 40 + 36, 1986)
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.17. Go 17 December 18:06; AC1, AC2, AC4 and AC10 changed and AC14 to AC17 added on 18 December, for Coach Milan\'s Go.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT382 " + tk["title"],
  "Drawn 17 December 2026 by the build chat, Go 17 December 2026, 18:06; built on branch dt382, not merged. Redrawn 18 December 2026, 08:38, for Coach Milan's Go: rows 3, 6, 7 and 8 (Recipes is the one home, with the chips Recipes, Meals, Plates; a plate grows by itself; an amount makes no copy). Way B of 08:10, Earlier plates on the Plate, is replaced at his word. Rows 1 and 2 from main 0.4.16; the rest from the app as built on the branch, the parts not built yet set in. Kanban: Next.",
  W, end + 40, legend("Left: the request, the solution, the product model, the metric. Right: as it is, then the new flow. Bottom: the agreement. Blue line: new."))
