# DT380 (build chat, 15 December 2026): From My recipes in Add foods. Pictures from shotDT380.cjs: the real app of main 0.4.15,
# and the same Plate with the third row and the list drawn in.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["new"] = ("#2a72d9", "New, built in 0.4.16")
GN.CH["now"] = ("#53627f", "As it is, main 0.4.15")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT380", json.load(open(f"{HERE}/assetsDT380.json")), json.load(open(f"{HERE}/sizesDT380.json")))
tk = json.load(open(f"{HERE}/ticketDT380.json"))
N = "<b>New:</b> "
metric = table(["A recipe next to my foods", "As it is, 0.4.15", "New"], [
  ["Taps", "4: Recipes, the recipe, Put it on the Plate, Put them together", "3: + Add foods, From My recipes, + Add"],
  ["Pages I leave the Plate for", "2, and I scroll to find the button", "0"],
  ["Drafts saved on the way", "1, and gone again", "0"],
  ["Messages to read", "1", "0"]])
model = table(["Where", "Now", "In 3.5"], [
  ["R11, one sentence", "What I add on the Plate joins my plate: a food, a photo.", "What I add on the Plate joins my plate: a food, a photo, <b>a recipe of mine from Add foods</b>."],
  ["Log", "", "3.5 (DT380, board Stories334, Go). Coach Milan."]])
card = [
  ("What this is", "A convenience on the Plate, moved out of DT379 by Coach Milan. Built as 0.4.16."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 15 December 2026: drawn as flow 4 of DT379, moved out at 15:32, because it has nothing to do with the screens DT379 removes. 22:19: Draw. The job: build one meal from loose foods and a dish of mine. What stood in the way: too many steps."),
  ("Problem", "I have chicken and rice on the Plate and want my Tzatziki with it. I must leave the Plate, find the recipe and its button, and start a new plate. Then I put the two plates together."),
  ("Story", tk["story"]),
  ("2. The solution", ""),
  ("Now, main 0.4.15", "Add foods knows two ways to a whole meal: Photo of a meal or a pack, and From my past meals. A recipe comes only from Recipes."),
  ("Proposed", "A third row, From My recipes. The box lists My recipes as it lists foods: picture, name, one serving's kcal and PD, + Add on the right. One tap puts one serving next to my foods, on the same plate. The row then says ✓ On plate, and a tap there takes it off again. More servings: + on the plate, as today."),
  ("Why one serving", "A recipe often makes 4. One serving is what I eat, and it is what Put them together puts there today."),
  ("A bug found while drawing", "In 0.4.15 Chef Mealan looks inside the Tzatziki, says that olive oil is not a food, and offers to take it out (1e). With DT380 this would come up often, so it is part of the ticket (AC9)."),
  ("Looked at, not proposed", "A tap on the whole row adds it (the drawing in DT379): no button to see, and no place to undo. Ticking single foods of a recipe, as with a past meal: a recipe is one dish; its foods can be changed on the plate, under Ingredients."),
  ("3. Product model: changed with the Go, 3.5", model),
  ("4. The metric", ""),
  ("Counted", metric),
  ("Decision", "Coach Milan, 16 December 2026, 07:07: Go. Built as 0.4.16, merged into main."),
]
t.card("A recipe next to my foods, on the Plate", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.15: over Recipes and back", 5)
y = t.row(y, 1, "Tzatziki next to chicken and rice", "4 taps, 2 pages away from the Plate", [
  ("a", "a-1a", "The Plate", "now", "Chicken and rice. I want my Tzatziki with it. I tap Recipes."),
  ("b", "a-1b", "Recipes", "now", "I find Tzatziki and tap it."),
  ("c", "a-1c", "The recipe's page", "now", "Put it on the Plate stands far down, after the steps."),
  ("d", "a-1d", "A new plate", "now", "The whole Tzatziki on a new plate. Chicken and rice is saved as a Draft. I read the message and tap Put them together."),
  ("e", "a-1e", "Together", "now", "Tzatziki stands next to my foods, 1 of 4. <b>The bug:</b> Chef Mealan says its olive oil is not a food and offers to take it out.")],
  ["Recipes", "Tzatziki", "Put it on the Plate", "Put them together"])
y = t.band(y, "New: From My recipes, in Add foods", 5)
y = t.row(y, 2, "The same, without leaving the Plate", "3 taps", [
  ("a", "n-2a", "The Plate", "same", "No change. I tap + Add foods."),
  ("b", "n-2b", "Add foods", "new", N + "the third row, From My recipes, under From my past meals."),
  ("c", "n-2c", "My recipes, in the box", "new", N + "my recipes, newest first: picture, name, one serving's kcal and PD, how many it makes, Draft on a draft. + Add on the right."),
  ("d", "n-2d", "Added", "new", N + "one serving is on my plate, 1 of 4, and the numbers count it. The row says ✓ On plate; a tap takes it off again. The box stays open for the next one. ✕ closes it."),
  ("e", "n-2e", "The Plate", "new", "The same plate as in 1e, with − and + for servings. No new plate, no Draft, no message. " + N + "Chef Mealan does not question the oil inside the Tzatziki.")],
  ["+ Add foods", "From My recipes", "+ Add", "✕"])
y = t.row(y, 3, "Search", "", [
  ("a", "n-3a", "I type soup", "new", N + "the field searches my recipes by name. All foods goes back to the foods.")], [])
y = t.row(y, 4, "Srpski and German, 360 px", "every row fits, no line is cut", [
  ("a", "n-4a", "Srpski, Add foods", "new", N + "Iz mojih recepata."),
  ("b", "n-4b", "Srpski, the list", "new", N + "Pretraži moje recepte. The line goes to a second row where it must."),
  ("c", "n-4c", "German, Add foods", "new", N + "Aus meinen Rezepten."),
  ("d", "n-4d", "German, the list", "new", N + "Meine Rezepte suchen.")], [])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1900")); agreeH = int(os.environ.get("AGREE_H", "1200"))
W = t.X(5) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.16. Built, merged into main.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT380 " + tk["title"],
  "Drawn 15 December 2026 by the build chat, Go 16 December 2026, 07:07. Built as 0.4.16. Pictures from the real app, main 0.4.15; the third row and the list drawn in with the app's own rows and buttons. Kanban: Done.",
  W, end + 40, legend("Left: the request, the solution, the product model, the metric. Right: as it is, then the new flow. Bottom: the agreement. Blue line: new."))
