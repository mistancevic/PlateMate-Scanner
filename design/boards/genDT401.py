# DT401: Recipes holds every meal and recipe. Drawn 27 December 2026 on main 0.4.27, one
# board (Stories351). Pictures: shotDT401.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.NH = 67
GN.CH["now"] = ("#53627f", "As it is, 0.4.27")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT401", json.load(open(f"{HERE}/assetsDT401.json")), json.load(open(f"{HERE}/sizesDT401.json")))
tk = json.load(open(f"{HERE}/ticketDT401.json"))
N = "<b>New:</b> "
W = t.X(11) - 90 + 40 + 36
t.card("Recipes holds every meal and recipe", [
  ("Topic", "One topic: where I find what I made or ate."),
  ("The request", "Coach Milan, 27 December, 10:51: Recipes is the place where all of them meet, to find whatever was created on the Plate, eaten at home, in a restaurant or on the go, or cooked."),
  ("Story", tk["story"]),
  ("What is wrong", "Something I put together is a plate, a Draft, a meal or a recipe, and it can lie in Saved for later, in My recipes or in the Plan. I have to know which one it is to find it."),
  ("The rule", "I make it on the <b>Plate</b>. I find it in <b>Recipes</b>. There are only two kinds: a <b>Meal</b> is foods together, and a <b>Recipe</b> is a meal with steps, so I can make it again."),
  ("Nothing converts, I only add", table(["What I do", "What it is", "Its tile says"], [
    ["I add my first food", "a meal", "Meal"],
    ["I give it a day and a slot", "the same meal", "Meal"],
    ["I ate it", "the same meal", "Meal"],
    ["I add steps", "a recipe", "Recipe, as today"]])),
  ("When there is no meal", "An empty Plate, or a title alone. When I take the last food out, or tap Empty plate, the meal is gone from Recipes too."),
  ("A restaurant meal", "It is part of the Plan and of my day. In Recipes it is an inspiration: Make a recipe writes it down for home. The app does not ask where I ate. What I ate is my history and never changes. The recipe is what I make from now on, from raw foods."),
  ("How it stays clean", "A meal is one tile, however often I change, plan or eat it. One I do not need goes with Empty plate."),
  ("The product model changes", "Version 3.14, written first:<br><br><b>The Plate.</b> Where I build, calculate and scan. A place, not a thing: what is on it is a meal from its first food.<br><br><b>Recipes.</b> Where I find every meal and recipe of mine, done or half way. One tile each: Recipe when it has steps, else Meal. A tile says no day and no count: that is in the Plan and on Today.<br><br><b>Saved.</b> What is on the Plate is in Recipes from its first food, as a meal. The word Draft is gone there too.<br><br><b>Meal.</b> Foods together, from the first food. It needs no title, no day and no slot.<br><br><b>My meals.</b> What I put together, planned or ate.<br><br><b>New plate.</b> + New in the Plate's top bar, left of the menu, or a long press on Plate. The meal I left is in Recipes.<br><br><b>R8.</b> A long press on Plate opens Barcode, Label and New plate.<br><br><b>R9.</b> The Plan block says where a meal counts, its slot and its day. There is no tag in the top bar.<br><br><b>R11.</b> A meal I leave on the Plate is in Recipes, until I plan it, make a recipe of it or remove it."),
  ("New words", "+ New. New plate. Meal. Write how to make it, so you can make it again. Write the steps, and this meal is a recipe. What you ate. Changes count for this meal only. You started a new plate. The meal that was on the Plate is in Recipes. You put another meal on the Plate. The one that was there before is in Recipes."),
  ("What goes away", "The word Draft. The tag beside Plate (Dinner, today): the Plan block says the same. The plates in Saved for later: they move to Recipes, none is lost. The old page of a meal I ate, when I come from Recipes: the Plate takes its place (5b, 5c, 5j, 5k). The line Eaten once, Friday on its tile (5a)."),
  ("Not in this ticket", "DT402, Chef Mealan writes the raw foods for home. DT400, a recipe changed for one meal. DT392, the ✕ of Chef Mealan's message (3b). DT322, where I ate it. The old page of a meal I ate, when I come from Today or the Plan. Recipe builder and the Plate in one place."),
])
y = 30
y = t.band(y, "As it is: 0.4.27", 11)
y = t.row(y, 1, "I open my dinner while a plate is there", "", [
  ("a", "w-1a", "The Plate", "now", "Salmon and rice, not finished. I go to the Plan."),
  ("b", "w-1b", "The Plan", "now", "Dinner has Lentil soup. I tap it."),
  ("c", "w-1x", "Lentil soup, from its slot", "now", "I scroll down and tap Change it on the Plate."),
  ("d", "w-1c", "The Plate", "now", "A message of five lines says where my plate is."),
  ("e", "w-1d", "Recipes", "now", "My plate is here now, as a Draft I never asked for.")],
  ["Plan", "Lentil soup", "Change it on the Plate", "Recipes"])
y = t.band(y, "New, flow 1: I make a meal, then start another one", 11)
y = t.row(y, 2, "Salmon and rice, from the first food", "", [
  ("a", "n-2e", "An empty Plate", "new", "No meal yet, and nothing new in Recipes. I add salmon, then rice."),
  ("b", "n-2a", "The Plate", "new", N + "a meal from the first food, named from its foods. It is in Recipes now. I tap + New."),
  ("c", "n-2b", "An empty Plate", "new", N + "a short line says where my meal is. Undo brings it back here. I go on and tap Recipes."),
  ("d", "n-2c", "Recipes", "new", N + "here it is, with the mark Meal. Leaving the Plate changed nothing. I tap it."),
  ("e", "n-2d", "The Plate", "new", "As I left it.")],
  ["Salmon, rice", "+ New", "Recipes", "Salmon and rice"])
y = t.band(y, "New, flow 2: something else comes on the Plate", 11)
y = t.row(y, 3, "I open my dinner while a meal is there", "Salmon and rice is on the Plate. The recipe's page (1c) does not change.", [
  ("a", "n-3a", "The Plan", "same", "I tap Lentil soup, and on its page Change it on the Plate (1c)."),
  ("b", "n-3b", "The Plate", "new", N + "a short line, instead of five. Put them together stays. I tap Recipes."),
  ("c", "n-2c", "Recipes", "new", "Salmon and rice is here, as in 2d. I tap it."),
  ("d", "n-2d", "The Plate", "new", "As I left it. The soup stays in Dinner.")],
  ["Lentil soup, Change it on the Plate", "Recipes", "Salmon and rice"])
y = t.band(y, "New, flow 3: I plan it", 11)
y = t.row(y, 4, "The same meal, now in the Plan", "", [
  ("a", "n-4a", "The Plate", "same", "Salmon and rice has no date yet. I tap Plan it."),
  ("b", "n-4d", "Plan it", "same", "Today is picked. I tap Dinner, and close the sheet."),
  ("c", "n-4e", "The Plate", "new", N + "the tag beside Plate is gone. The Plan block says Dinner. I tap Recipes to see it there."),
  ("d", "n-4b", "Recipes", "new", "The same tile as before I planned it, and the same after I ate it. When I eat it stands in the Plan and on Today.")],
  ["Plan it", "Dinner, then ✕", "Recipes"])
y = t.band(y, "New, flow 4: a restaurant meal becomes my recipe", 11)
y = t.row(y, 5, "I ate a burger out, and want to make it at home", "", [
  ("a", "n-5a", "Recipes", "new", N + "the mark Meal. The line Eaten once, Friday goes. I tap it."),
  ("b", "n-5b", "The Plate", "new", N + "the normal Plate, with my photo (here a drawing) and the foods as read. I scroll down."),
  ("c", "n-5e", "The Plate, its end", "new", N + "Every time you ate it moves here. Recipe says what I add: how to make it. I tap Make a recipe."),
  ("d", "n-5c", "Recipe builder", "new", N + "the line under the name. No steps yet, so it is still a Meal. It starts from the burger. I scroll down."),
  ("e", "n-5k", "Recipe builder, Foods", "same", "I write it for home: raw mince for the patty, potatoes for the fries, onion and spices. I scroll down."),
  ("f", "n-5l", "Recipe builder, Steps", "same", "I can write the steps, or Chef Mealan drafts them from my foods. I tap Draft the steps."),
  ("g", "n-5f", "Chef Mealan's steps", "same", "With steps, the meal is a recipe. I can change every step. I scroll down and tap Done."),
  ("h", "n-5i", "My recipe", "new", N + "it says On paper: I have not cooked it yet. Today it says I cooked it on Friday. In Recipes it is one tile."),
  ("i", "n-5g", "My recipe, its end", "same", "916 kcal at home, 1,059 out. Friday is under Every time you ate it. I tap it."),
  ("j", "n-5h", "The Plate, Friday's burger", "new", N + "the normal Plate, in its slot. Still the patty, the bun and the fries: my recipe changed nothing here."),
  ("k", "n-5j", "Its end", "new", N + "How was it?, the same block as Plan: the pencil changes it. Delete this meal. No Fit and no advice.")],
  ["Burger and fries", "I scroll", "Make a recipe", "I swap and add", "I scroll", "Draft the steps", "Done", "I scroll", "Friday 13 November", "I scroll"])
y = t.band(y, "New, case: the old Drafts", 11)
y = t.row(y, 6, "A Draft from before", "", [
  ("a", "n-6a", "As it is", "now", "Skyr & Oats is a Draft."),
  ("b", "n-6b", "With 0.4.28", "new", N + "a meal like any other, with all it had. A Draft with steps says Recipe.")],
  [None])
y = t.band(y, "New, case: a long press on Plate", 11)
y = t.row(y, 7, "New plate, from any page", "", [
  ("a", "n-7a", "As it is", "now", "I am on Today and hold Plate. The menu has New recipe."),
  ("b", "n-7b", "With 0.4.28", "new", N + "New plate in its place. New recipe stays under a long press on Recipes. I tap New plate."),
  ("c", "n-7c", "An empty Plate", "new", "The same as + New, with the same line and Undo.")],
  [None, "New plate"])
ya = max(y, 30 + int(os.environ.get("CARD_H", "1500")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release, 0.4.28.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "900")))
write(t, sys.argv[1], "DT401 " + tk["title"],
  "One topic. Drawn on 27 December 2026 on main 0.4.27. Every picture is the real app; what does not exist yet is set in. Checks: Full. Built as 0.4.28, merged into main.",
  W, end + 20, legend("Left: the rule and the model's text. Right: as it is, then the new flows. Bottom: the criteria."))
