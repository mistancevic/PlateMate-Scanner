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
  ("Group", "<b>An idea.</b> In Brainstorm until you say yes to it."),
  ("Topic", "One topic: what is a recipe, what is a meal, what is the Plate, and where a photo goes."),
  ("The request", "Coach Milan, 1 January, 12:16: For me is still a mess related to what is a plate, a recipe, and a meal. This is making a complexity.<br>12:53: What about photos? Photos of the food to be added to the plate vs photos of the steps and final meal. Today I crafted a plate and it was a mess."),
  ("Story", tk["story"]),
  ("What is wrong", "The same food has two screens, the Plate and Recipe builder, that look almost the same (1a, 1b). Steps decide today whether it is a meal or a recipe.<br>Every + Photo on the Plate means: help Chef Mealan read the foods. So the photos of the cream and of the dish went in to be read (1a). The cover is the packs (1c)."),
  ("What I propose: time decides", "<b>Recipe:</b> what I make. Foods, and steps if I want them. It has no time. It lives in Recipes.<br><b>Meal:</b> what I eat at one time. It lives in Today and the Plan.<br><b>Plate:</b> not a third thing. It is the screen where I build either one."),
  ("What I propose: the place decides what a photo is for", "<b>Food or pack:</b> in Foods, + Add foods. Chef Mealan reads it.<br><b>Step:</b> in Steps, + Photo under the step. Nobody reads it.<br><b>Dish:</b> at the top. It is the cover. Nobody reads it."),
  ("What goes away", "Recipe builder as a screen of its own. The tags Meal and Recipe in Recipes. The row Make a recipe. On the Plate: Help Chef Mealan read it, Retake and + Photo; they stay where a photo is read (2a). The second Plan it. Continue on the Plate after the read: the two answers do its job."),
  ("Two weak points", "<b>1.</b> A plain skyr that I put on the Plate and do not plan is a recipe in this idea. The word is big for one food.<br><b>2.</b> The Plate looks nearly the same for both. Only the line under the name, the Plan block and the Steps tell them apart."),
  ("New words", "Photo of the dish, Add a photo. It makes (was In this recipe). Add steps, Show steps, Hide steps. The recipe, Open the recipe. You changed it, Save as a new recipe. Open the meal. What is it for you? I eat this, I want to make this."),
  ("The product model", "It would change: the words Recipe, The Plate, Saved and Recipe builder, and R1, R6 and R9. Nothing is changed yet. If you like the idea, I write the new text on a board for your Go."),
  ("The pictures", "Your own dish of today. The cream and the dish are small cuts from your screenshots, so they are not sharp."),
])
y = 30
y = t.band(y, "As it is", N)
y = t.row(y, 1, "Your quark and brownie today", "", [
  ("a", "h-1", "The Plate, your screen of 11:57", "now", "Three photos to read, two of them show the dish. Two times + Photo, two times Plan it."),
  ("b", "a-2", "Recipe builder", "now", "The same page again. Only here a step can have a photo."),
  ("c", "a-3", "Recipes", "now", "Two kinds of tile. The cover is the packs.")], [])
y = t.band(y, "New: from the packs to the dish", N)
y = t.row(y, 2, "I make it", "", [
  ("a", "e-2", "The photo of the packs is read", "new", "Here I help him read, and only here. I tap I want to make this."),
  ("b", "b-1", "The Plate: a recipe", "new", "No time, so it is a recipe. Steps is one row. The top waits for my photo of the dish."),
  ("c", "b-2", "I tap Add steps", "new", "Same page. The photo of the cream is with step 1."),
  ("d", "b-4", "I add the photo of the dish", "new", "It takes the place of the packs. Foods and numbers stay.")], [])
y = t.row(y, 3, "I find it, I plan it, I eat it", "", [
  ("a", "d-1", "Recipes", "new", "My dish is the cover. One kind of tile; a tap opens the page, with Edit."),
  ("b", "b-3", "I tap Plan it, Saturday lunch", "new", "The meal is in the Plan. I am still on my recipe."),
  ("c", "c-1", "I open the meal", "new", "It has a time, so it is a meal: my portion, no steps, and the way to its recipe."),
  ("d", "c-2", "I add raspberries", "new", "Only Saturday changes. Save as a new recipe is there if I want to keep it.")], [])
ya = max(y, 30 + int(os.environ.get("CARD_H", "1700")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">What it would mean, if you say yes to the idea. Nothing is built.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "780")))
write(t, sys.argv[1], "DT409 " + tk["title"],
  "An idea, drawn on 1 January 2027 on main 0.4.43. Every picture is the real app; what is new is set in. No code and no product model change.",
  W, end + 20, legend("Left: the idea. Right: as it is, then new. Bottom: what it would mean."))
