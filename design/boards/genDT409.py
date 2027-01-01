# DT409, an idea drawn 1 January 2027 on main 0.4.43. Pictures: shotDT409.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, legend, write
GN.NH = 86
GN.CH["now"] = ("#53627f", "As it is, 0.4.43")
GN.CH["new"] = ("#2a72d9", "New, drawn for your look")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT409", json.load(open(f"{HERE}/assetsDT409.json")), json.load(open(f"{HERE}/sizesDT409.json")))
tk = json.load(open(f"{HERE}/ticketDT409.json"))
N = 5
W = t.X(N) - 90 + 40 + 36
t.card(tk["title"], [
  ("Group", "<b>An idea.</b> In Brainstorm, fourth drawing. To discuss."),
  ("Topic", "One topic: what is a recipe, what is a meal, what is the Plate, and where a photo goes."),
  ("The request", "Coach Milan, 1 January, 15:20: I dont like that we have that jump. It seems it should be like everything is a recipe. So plate is recipe builder. It has Plate in it. Plate is where we put foods. We expand with steps, is still a recipe. It may be labeled as a meal once it is assigned to the meal we know.<br>16:40: It doesn't grow naturally. Components should keep their functional value. We just combine them.<br>16:50: Now we have two add a photo functions. 17:06: Do we already have a component for the gallery?"),
  ("Story", tk["story"]),
  ("Your model", "<b>Recipe:</b> everything I put together. Two foods are a recipe. With steps it is still a recipe.<br><b>Recipes:</b> the list of them.<br><b>Recipe builder:</b> the one page to make one.<br><b>The Plate:</b> the block in it where the foods go.<br><b>Meal:</b> only a label, Breakfast, Lunch, Snack, Dinner. A recipe gets it in a slot of the Plan."),
  ("The components, each with its job", "<b>The Plate:</b> foods, by photo or search, with the PD card.<br><b>The gallery:</b> all photos of the recipe (DT280).<br><b>Steps:</b> how I make it.<br><b>Plan:</b> the day and the slot.<br>One page, and it only grows down."),
  ("What goes away", "Plate in the menu. + New at the top: Add a recipe does it. The popup of Add a recipe. The jump from the Plate to Recipe builder, with Make a recipe. The tags Meal and Recipe. Help Chef Mealan read it in the middle of the page; it stays where a photo is read (2c). Plan it and Ate it at the bottom: the Plan block does it. Done: it saves by itself."),
  ("To discuss", "<b>1.</b> I opened Recipe builder from the Plan and changed a food. I drew: it counts for that day only (3c).<br><b>2.</b> Recipes fills with small things, like a plain skyr."),
  ("New words", "On the plate. The plate is empty. Name of the recipe. Saved in Recipes. Put on the plate. Add steps, Show steps, Hide steps. Plan it again. Changed for Saturday, Save as a new recipe."),
  ("The product model", "It would change a lot: the words Recipe, Meal, The Plate, Saved and Recipe builder, and R1, R6, R8, R9 and R11. Nothing is changed yet. I write the new text on a board for your Go when we agree."),
])
y = 30
y = t.band(y, "As it is", N)
y = t.row(y, 1, "Your quark and brownie today", "", [
  ("a", "h-2", "The Plate, your screen of 11:57", "now", "The upper part. Every + Photo is for reading. The dish has no place."),
  ("b", "a-2", "Recipe builder", "now", "I jump to another screen that looks the same."),
  ("c", "a-3", "Recipes", "now", "Two kinds of tile, Meal and Recipe.")], [])
y = t.band(y, "New: one page that grows", N)
y = t.row(y, 2, "I make a recipe", "", [
  ("a", "f-1", "Recipes, nothing saved yet", "new", "No popup. Scan is in the menu (DT410)."),
  ("b", "m-1", "I tap Add a recipe", "new", "The name and the Plate. One photo button: for the foods."),
  ("c", "m-2", "The packs are read", "new", "In the Plate, on the same page. Here I help him read."),
  ("d", "m-3", "The foods are on the Plate", "new", "The photo moves up, into the gallery. Steps and Plan appear."),
  ("e", "m-4", "Made and planned", "new", "The dish is the cover. The cream is on step 1. Plan says Lunch.")], [])
y = t.row(y, 3, "The gallery, the Plan, and Recipes", "", [
  ("a", "m-5", "I tap a photo in the gallery", "new", "As on the recipe's page today: cover, step or delete."),
  ("b", "k-1", "The Plan, Saturday", "new", "My recipe is in the slot Lunch. Only the menu is new here."),
  ("c", "k-2", "I open it and add raspberries", "new", "The same page. The line under the name says what a change does."),
  ("d", "k-3", "Recipes", "new", "One kind of tile. The label says where it is planned.")], [])
ya = max(y, 30 + int(os.environ.get("CARD_H", "1700")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">What it would mean, if you say yes to the idea. Nothing is built.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "740")))
write(t, sys.argv[1], "DT409 " + tk["title"],
  "An idea, drawn on 1 January 2027 on main 0.4.43. Every picture is the real app; what is new is set in. No code and no product model change.",
  W, end + 20, legend("Left: the idea. Right: as it is, then new. Bottom: what it would mean."))
