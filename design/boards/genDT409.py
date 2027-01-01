# DT409, an idea drawn 1 January 2027 on main 0.4.43. Pictures: shotDT409.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, legend, write
GN.NH = 67
GN.CH["now"] = ("#53627f", "As it is, 0.4.43")
GN.CH["new"] = ("#2a72d9", "New, drawn for your look")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT409", json.load(open(f"{HERE}/assetsDT409.json")), json.load(open(f"{HERE}/sizesDT409.json")))
tk = json.load(open(f"{HERE}/ticketDT409.json"))
N = 3
W = t.X(N) - 90 + 40 + 36
t.card(tk["title"], [
  ("Group", "<b>An idea.</b> In Brainstorm until you say yes to it."),
  ("Topic", "One topic: what is a recipe, what is a meal, and what is the Plate."),
  ("The request", "Coach Milan, 1 January, 12:16: For me is still a mess related to what is a plate, a recipe, and a meal. This is making a complexity."),
  ("Story", tk["story"]),
  ("What is wrong", "The same food has two screens, the Plate and Recipe builder, that look almost the same (1a, 1b). The word Meal means two things: something in Recipes with no steps, and what I eat at lunch. Steps decide the name today."),
  ("What I propose", "<b>Time decides, not steps.</b><br><b>Recipe:</b> what I make. Foods, and steps if I want them. It has no time. It lives in Recipes.<br><b>Meal:</b> what I eat at one time. It lives in Today and the Plan.<br><b>Plate:</b> not a third thing. It is the screen where I build either one.<br>The test: does it have a time? Yes, it is a meal. No, it is a recipe."),
  ("What goes away", "Recipe builder as a screen of its own. The tags Meal and Recipe in Recipes. The row Make a recipe."),
  ("Two weak points", "<b>1.</b> A plain skyr that I put on the Plate and do not plan is a recipe in this idea. The word is big for one food.<br><b>2.</b> The Plate looks nearly the same for both. Only the line under the name, the Plan block and the Steps tell them apart."),
  ("New words", "It makes (was In this recipe). Add steps, Show steps, Hide steps. The recipe, Open the recipe. You changed it, Save as a new recipe. Open the meal. What is it for you? I eat this, I want to make this."),
  ("The product model", "It would change: the words Recipe, The Plate, Saved and Recipe builder, and R1, R6 and R9. Nothing is changed yet. If you like the idea, I write the new text on a board for your Go."),
])
y = 30
y = t.band(y, "As it is: 0.4.43", N)
y = t.row(y, 1, "One soup, two screens, two names", "", [
  ("a", "a-1", "The Plate", "now", "My soup is a meal, also when it has no time."),
  ("b", "a-2", "Recipe builder", "now", "The same page again, with Steps. Now the soup is a recipe."),
  ("c", "a-3", "Recipes", "now", "Two kinds of tile. One opens the Plate, the other opens its page.")], [])
y = t.band(y, "New: a recipe has no time, a meal has one", N)
y = t.row(y, 2, "A recipe on the Plate", "", [
  ("a", "b-1", "I put foods together", "new", "No time, so it is a recipe. Steps is one row. Plan stands at the end."),
  ("b", "b-2", "I tap Add steps", "new", "The steps open on the same page, here after I wrote two."),
  ("c", "b-3", "I tap Plan it, Saturday lunch", "new", "The meal is in the Plan. I am still on my recipe.")], [])
y = t.row(y, 3, "Saturday's lunch on the Plate", "", [
  ("a", "c-1", "I open the meal", "new", "It has a time, so it is a meal: my portion, no steps, and the way to its recipe."),
  ("b", "c-2", "I add bread", "new", "Only Saturday changes. Save as a new recipe is there if I want to keep it.")], [])
y = t.row(y, 4, "Recipes", "", [
  ("a", "a-3", "Recipes", "now", "The tags Meal and Recipe."),
  ("b", "d-1", "Recipes", "new", "One kind of tile. A tap always opens the page, with Edit.")], [])
y = t.row(y, 5, "After a photo", "", [
  ("a", "e-1", "The photo is read", "now", "Plan it or Ate it."),
  ("b", "e-2", "The photo is read", "new", "I eat this: a meal, for now. I want to make this: a recipe.")], [])
ya = max(y, 30 + int(os.environ.get("CARD_H", "1700")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">What it would mean, if you say yes to the idea. Nothing is built.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "660")))
write(t, sys.argv[1], "DT409 " + tk["title"],
  "An idea, drawn on 1 January 2027 on main 0.4.43. Every picture is the real app; what is new is set in. No code and no product model change.",
  W, end + 20, legend("Left: the idea. Right: as it is, then new. Bottom: what it would mean."))
