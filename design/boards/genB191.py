# B191, drawn 1 January 2027 on main 0.4.42. Pictures: shotB191.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, legend, write
GN.NH = 67
GN.CH["now"] = ("#53627f", "As it is, 0.4.42")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("B191", json.load(open(f"{HERE}/assetsB191.json")), json.load(open(f"{HERE}/sizesB191.json")))
tk = json.load(open(f"{HERE}/ticketB191.json"))
N = 3
W = t.X(N) - 90 + 40 + 36
t.card(tk["title"], [
  ("Group", "<b>Urgent.</b> It happened to a real person in normal use, and something of his was gone."),
  ("Topic", "One topic: the photo of my meal."),
  ("The request", "Coach Milan, 1 January, 00:18: I uploaded a photo to start with the plate, but later on the recipe it was gone. I uploaded it again."),
  ("Story", tk["story"]),
  ("What is wrong", "The photo is not treated as part of the meal. It gets lost in four places:<br><b>1.</b> I plan the plate: the photo is no longer on the screen (1b). It is still stored.<br><b>2.</b> I open the planned meal again: no photo (2a), so the recipe has none (2b), and there are two items (2c).<br><b>3.</b> A photo joins a plate that has food: it is gone when I start the next plate (4b).<br><b>4.</b> I delete the name of a plate with no food yet: the photo goes too (5b)."),
  ("What I propose", "<b>The photo belongs to the meal.</b> It goes where the meal goes. It leaves only when I remove it."),
  ("The product model", "No change. R9 says already that a change never deletes a meal's photo."),
  ("New words", "None."),
  ("Not in this ticket", "Two items you may have already stay two. Nothing is put together or deleted by itself."),
])
y = 30
y = t.band(y, "As it is: 0.4.42, the way I could repeat", N)
y = t.row(y, 1, "I start with a photo and plan it", "", [
  ("a", "a-0", "The Plate", "same", "My photo first, then the foods."),
  ("b", "a-1", "Planned", "now", "The photo is no longer on the screen."),
  ("c", "a-2", "Recipes, later", "same", "The meal is there with its photo. I tap it.")], [])
y = t.row(y, 2, "I make a recipe of it", "", [
  ("a", "a-3", "The Plate", "now", "No photo."),
  ("b", "a-4", "The recipe", "now", "No photo. I have to add it again."),
  ("c", "a-5", "Recipes", "now", "Two items with the same name. The second one has my photo.")], [])
y = t.band(y, "New: the photo stays with the meal", N)
y = t.row(y, 3, "The same way", "", [
  ("a", "b-3", "Planned, or opened again", "new", "The photo stays under the name. (The blue line only marks what is new.)"),
  ("b", "b-4", "The recipe", "new", "It has my photo."),
  ("c", "b-5", "Recipes", "new", "One item.")], [])
y = t.row(y, 4, "A photo joins a plate that has food", "", [
  ("a", "c-1", "The Plate", "same", "I added skyr, then a photo with Add to my plate. I tap + New."),
  ("b", "c-2", "Recipes", "now", "The photo is gone."),
  ("c", "c-3", "Recipes", "new", "The photo is there.")], [])
y = t.row(y, 5, "I delete the name before the first food", "", [
  ("a", "d-1", "The Plate", "same", "A photo and a name with a mistake."),
  ("b", "d-2", "The name deleted", "now", "The photo is gone too."),
  ("c", "d-3", "The name deleted", "new", "The photo stays.")], [])
ya = max(y, 30 + int(os.environ.get("CARD_H", "1700")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One release, planned as 0.4.43.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "900")))
write(t, sys.argv[1], "B191 " + tk["title"],
  "One topic. Drawn on 1 January 2027 on main 0.4.42. Every picture is the real app; what is new is set in. Checks: Full.",
  W, end + 20, legend("Left: what is wrong. Right: as it is, then new. Bottom: the criteria."))
