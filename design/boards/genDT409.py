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
N = 4
W = t.X(N) - 90 + 40 + 36
t.card(tk["title"], [
  ("Group", "<b>An idea.</b> In Brainstorm, third drawing. To discuss."),
  ("Topic", "One topic: what is a recipe, what is a meal, what is the Plate, and where a photo goes."),
  ("The request", "Coach Milan, 1 January, 15:20: I dont like that we have that jump. It seems it should be like everything is a recipe. So plate is recipe builder. It has Plate in it. Plate is where we put foods. We expand with steps, is still a recipe. It may be labeled as a meal once it is assigned to the meal we know.<br>There is no photo upload to add for whatever.<br>15:23: No Plate as a menu item. It has to fit into Recipes."),
  ("Story", tk["story"]),
  ("Your model", "<b>Recipe:</b> everything I put together. Two foods are a recipe. With steps it is still a recipe.<br><b>Recipes:</b> the list of them.<br><b>Recipe builder:</b> the one tool to make one.<br><b>The Plate:</b> the block in it where the foods go.<br><b>Meal:</b> only a label, Breakfast, Lunch, Snack, Dinner. A recipe gets it in a slot of the Plan. The time belongs to the Plan."),
  ("Photos", "One button, <b>Add a photo</b>, always under the photo, for anything. Then one question: <b>Read the foods, A step, Just a photo</b>. Two times there is no question: the first photo on an empty Plate is read, and a photo under a step is for that step."),
  ("What goes away", "Plate in the menu. The popup of Add a recipe: its ways to start are on the page (2b). From my past meals, while there are none. + New at the top: Add a recipe does it. The jump from the Plate to Recipe builder, with Make a recipe. The tags Meal and Recipe. Help Chef Mealan read it in the middle of the page; it stays where a photo is read (2c). Photo of a meal or a pack: Add a photo does it. Plan it and Ate it at the bottom: the Plan block does it. Done: it saves by itself."),
  ("To discuss", "<b>1.</b> I opened Recipe builder from the Plan and changed a food. I drew: it counts for that day only (4b).<br><b>2.</b> A quick photo of what I eat now: Recipes, Add a recipe, Add a photo. From Today or the Plan I start in the slot.<br><b>3.</b> Recipes fills with small things, like a plain skyr."),
  ("New words", "On the plate. The plate is empty. Name of the recipe. Saved in Recipes. Add steps, Show steps, Hide steps. What is this photo for? Read the foods, A step, Just a photo. Put on the plate. Plan it again. Changed for Saturday, Save as a new recipe."),
  ("The product model", "It would change a lot: the words Recipe, Meal, The Plate, Saved and Recipe builder, and R1, R6, R8, R9 and R11. Nothing is changed yet. I write the new text on a board for your Go when we agree."),
])
y = 30
y = t.band(y, "As it is", N)
y = t.row(y, 1, "Your quark and brownie today", "", [
  ("a", "h-2", "The Plate, your screen of 11:57", "now", "The upper part. Every + Photo is for reading. The dish has no place."),
  ("b", "a-2", "Recipe builder", "now", "I jump to another screen that looks the same."),
  ("c", "a-3", "Recipes", "now", "Two kinds of tile, Meal and Recipe.")], [])
y = t.band(y, "New: one Recipe builder, with the Plate in it", N)
y = t.row(y, 2, "I start a recipe", "", [
  ("a", "f-1", "Recipes, nothing saved yet", "new", "Five items in the menu, no Plate. One line, one button, no popup."),
  ("b", "f-2", "I tap Add a recipe", "new", "It opens at once. All ways to start are here. The order of the page never changes."),
  ("c", "f-3", "I tap Add a photo", "new", "The first photo is read. Here I help him read, if he is wrong."),
  ("d", "f-4", "The foods are on the Plate", "new", "It is a recipe, and it is saved. Screenshot and Link are gone, Add a photo stays.")], [])
y = t.row(y, 3, "It grows, on the same page", "", [
  ("a", "g-1", "I tap Add a photo", "new", "Any photo, taken or uploaded. One question, one tap."),
  ("b", "g-2", "A step", "new", "The cream is with step 1."),
  ("c", "g-3", "Just a photo", "new", "The dish is the cover. The packs stay small beside it."),
  ("d", "g-4", "I plan it", "new", "Now it has a label: Lunch. The page is the same.")], [])
y = t.row(y, 4, "In my plan, and in Recipes", "", [
  ("a", "k-1", "The Plan, Saturday", "new", "My recipe is in the slot Lunch. Only the menu is new here."),
  ("b", "k-2", "I open it and add raspberries", "new", "The same page again. The line under the name says what a change does."),
  ("c", "k-3", "Recipes", "new", "One kind of tile. The label says where it is planned.")], [])
ya = max(y, 30 + int(os.environ.get("CARD_H", "1700")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">What it would mean, if you say yes to the idea. Nothing is built.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "740")))
write(t, sys.argv[1], "DT409 " + tk["title"],
  "An idea, drawn on 1 January 2027 on main 0.4.43. Every picture is the real app; what is new is set in. No code and no product model change.",
  W, end + 20, legend("Left: the idea. Right: as it is, then new. Bottom: what it would mean."))
