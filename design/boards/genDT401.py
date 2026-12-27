# DT401: Recipes holds every meal and recipe. Drawn 27 December 2026 on main 0.4.27, one
# board (Stories351). Pictures: shotDT401.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.NH = 80
GN.CH["now"] = ("#53627f", "As it is, 0.4.27")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT401", json.load(open(f"{HERE}/assetsDT401.json")), json.load(open(f"{HERE}/sizesDT401.json")))
tk = json.load(open(f"{HERE}/ticketDT401.json"))
N = "<b>New:</b> "
W = t.X(5) - 90 + 40 + 36
t.card("Recipes holds every meal and recipe", [
  ("Topic", "One topic: where I find what I made or ate."),
  ("The request", "Coach Milan, 27 December, 10:51: Recipes is the place where all of them meet, to find whatever was created on the Plate, eaten at home, in a restaurant or on the go, or cooked."),
  ("Story", tk["story"]),
  ("What is wrong", "Something I put together is a plate, a Draft, a meal or a recipe, and it can lie in Saved for later, in My recipes or in the Plan. I have to know which one it is to find it."),
  ("The rule", "I make it on the <b>Plate</b>. I find it in <b>Recipes</b>. There are only two words: <b>Meal</b>, what I eat, and <b>Recipe</b>, how I make it."),
  ("What a tile says", table(["What happened", "The marks"], [
    ["I put it together", "Meal, To plan"],
    ["I planned it", "Meal, Planned, today's dinner"],
    ["Its time has passed", "Meal, Eaten once, today"],
    ["It has steps", "Recipe, as today"]])),
  ("A restaurant meal", "It is part of the Plan and of my day. In Recipes it is an inspiration: Prep steps makes a recipe of it, for home."),
  ("How it stays clean", "A meal is one tile, however often I change, plan or eat it. One I do not need goes with Empty plate."),
  ("The product model changes", "Version 3.14, written first after your Go:<br><br><b>The Plate.</b> Where I build, calculate and scan. A place, not a thing: what is on it is a meal from its first food.<br><br><b>Recipes.</b> Where I find every meal and recipe of mine, done or half way. One tile each: Recipe when it has steps, else Meal, with To plan, Planned or Eaten.<br><br><b>Saved.</b> What is on the Plate is in Recipes from its first food, as a meal. The word Draft is gone there too.<br><br><b>My meals.</b> What I put together, planned or ate.<br><br><b>New plate.</b> + New in the Plate's top bar, left of the menu, or a long press on Plate. The meal I left is in Recipes.<br><br><b>R8.</b> A long press on Plate opens Barcode, Label and New plate.<br><br><b>R11.</b> A meal I leave on the Plate is in Recipes, until I plan it, make a recipe of it or remove it."),
  ("New words", "+ New. New plate. Meal. To plan. Planned, today's dinner. The meal you had here is in Recipes now, as you left it."),
  ("What goes away", "The word Draft. The plates in Saved for later: they move to Recipes, none is lost."),
  ("Not in this ticket", "DT400, a recipe changed for one meal. DT392, the ✕ of Chef Mealan's message (3b). Where I ate it, as a mark. Recipe builder and the Plate in one place."),
])
y = 30
y = t.band(y, "As it is: 0.4.27", 5)
y = t.row(y, 1, "I open my dinner while a plate is there", "", [
  ("a", "w-1a", "The Plate", "now", "Salmon and rice, not finished. I go to the Plan."),
  ("b", "w-1b", "The Plan", "now", "Dinner has Lentil soup. I tap it."),
  ("c", "w-1x", "Lentil soup, from its slot", "now", "I scroll down and tap Change it on the Plate."),
  ("d", "w-1c", "The Plate", "now", "A message of five lines says where my plate is."),
  ("e", "w-1d", "Recipes", "now", "My plate is here now, as a Draft I never asked for.")],
  ["Plan", "Lentil soup", "Change it on the Plate", "Recipes"])
y = t.band(y, "New, flow 1: I start another meal", 5)
y = t.row(y, 2, "I leave Salmon and rice, and find it again", "", [
  ("a", "n-2a", "The Plate", "new", N + "+ New, left of the menu. I tap it."),
  ("b", "n-2b", "An empty Plate", "new", "Ready for new foods. Later I look for my salmon. I tap Recipes."),
  ("c", "n-2c", "Recipes", "new", N + "it is here, first in the list: Meal, To plan. I tap it."),
  ("d", "n-2d", "The Plate", "new", "As I left it.")],
  ["+ New", "Recipes", "Salmon and rice"])
y = t.band(y, "New, flow 2: something else comes on the Plate", 5)
y = t.row(y, 3, "I open my dinner while a meal is there", "Salmon and rice is on the Plate. The recipe's page (1c) does not change.", [
  ("a", "n-3a", "The Plan", "same", "I tap Lentil soup, and on its page Change it on the Plate (1c)."),
  ("b", "n-3b", "The Plate", "new", N + "one short line instead of five. Put them together stays. I tap Recipes."),
  ("c", "n-2c", "Recipes", "new", "Salmon and rice is here, as in 2c. I tap it."),
  ("d", "n-2d", "The Plate", "new", "As I left it. The soup stays in Dinner.")],
  ["Lentil soup, Change it on the Plate", "Recipes", "Salmon and rice"])
y = t.band(y, "New, flow 3: I plan it and eat it", 5)
y = t.row(y, 4, "One tile, its mark changes", "", [
  ("a", "n-4a", "The Plate", "new", "I tap Plan it and pick today's dinner, as today."),
  ("b", "n-4b", "Recipes", "new", N + "Planned, today's dinner. The same tile."),
  ("c", "n-4c", "Recipes, after dinner", "new", N + "Eaten once, today. Still the same tile.")],
  ["Plan it, Dinner", "20:00 has passed"])
y = t.band(y, "New, flow 4: a restaurant meal becomes my recipe", 5)
y = t.row(y, 5, "I ate a burger out, and want to make it at home", "", [
  ("a", "n-5a", "Recipes", "new", N + "the mark Meal. Eaten once, Friday stands there today too. I tap it."),
  ("b", "n-5b", "The meal's page", "same", "I tap Prep steps."),
  ("c", "n-5c", "Recipe builder", "same", "The foods are filled in. I write the steps."),
  ("d", "n-5d", "Recipes", "same", "One tile, now Recipe. The burger I ate stays in Friday.")],
  ["Burger and fries", "Prep steps", "Done"])
y = t.band(y, "New, case: the old Drafts", 5)
y = t.row(y, 6, "A Draft from before", "", [
  ("a", "n-6a", "As it is", "now", "Skyr & Oats is a Draft."),
  ("b", "n-6b", "With 0.4.28", "new", N + "a meal like any other, with all it had. A Draft with steps says Recipe.")],
  [None])
y = t.band(y, "New, case: a long press on Plate", 5)
y = t.row(y, 7, "New plate, from any page", "", [
  ("a", "n-7a", "As it is", "now", "I am on Today and hold Plate. The menu has New recipe."),
  ("b", "n-7b", "With 0.4.28", "new", N + "New plate in its place. New recipe stays under a long press on Recipes. I tap New plate."),
  ("c", "n-7c", "An empty Plate", "new", "The same as + New. The meal I had on the Plate is in Recipes.")],
  [None, "New plate"])
ya = max(y, 30 + int(os.environ.get("CARD_H", "1500")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release, 0.4.28.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "900")))
write(t, sys.argv[1], "DT401 " + tk["title"],
  "One topic. Drawn on 27 December 2026 on main 0.4.27. Every picture is the real app; what does not exist yet is set in. Checks: Full. Waits for your Go.",
  W, end + 20, legend("Left: the rule and the model's text. Right: as it is, then the new flows. Bottom: the criteria."))
