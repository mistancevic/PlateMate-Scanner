# DT356, drawn 30 December 2026 on main 0.4.36. Pictures: shotB190.cjs dt356.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, legend, write
GN.NH = 67
GN.CH["now"] = ("#53627f", "As it is, 0.4.36")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT356", json.load(open(f"{HERE}/assetsDT356.json")), json.load(open(f"{HERE}/sizesDT356.json")))
tk = json.load(open(f"{HERE}/ticketDT356.json"))
N = 5
W = t.X(N) - 90 + 40 + 36
t.card(tk["title"], [
  ("Topic", "One topic: food for several portions, put together on the Plate."),
  ("Story", tk["story"]),
  ("What is wrong", "1. The app says 3 and I cannot change it (1b).<br>2. Every food has a red line, because the grams for all portions are judged as one portion (1a). It is the same in a new recipe that says Makes 6 (1d).<br>3. After Make it 3 portions the Plate speaks of a screenshot and of cooking (1c)."),
  ("The question", "<b>The food list stays first. The Recipe block under it asks how many I make. It starts with the app's number, and I change it, from 1 up.</b> One action, and its words follow my number."),
  ("What the tap does", "<b>2 or more, Make a recipe: the food for all goes into the recipe with my number. One portion stays on the Plate and counts in my lunch.<br>1, Shrink it to one portion: the amounts go down to one portion.</b>"),
  ("The red lines", "They judge one portion: the amount divided by my number. The same on the Plate and in Recipe builder."),
  ("Product model 3.16: proposed text", "Row Table, Meal, on the Plate. Today: My portion, my numbers.<br><b>New: My portion, my numbers. When the plate holds food for several portions, the Plate asks how many I make and judges the amounts for one of them; the food for all goes into a recipe that makes that many, and one portion stays on the Plate.</b>"),
  ("New words", "This is food for about 3 lunch portions. How many do you make?<br>3 portions, 1 portion.<br>360 g for 6 is 60 g each. A portion of casein protein is 20 to 40 g."),
  ("What goes away", "Chef Mealan's card with its three buttons, for a plate like this. Make it 3 portions, and the portion it put into tomorrow by itself. Keep it as it is: I change nothing, and it stays."),
])
y = 30
y = t.band(y, "As it is: 0.4.36", N)
y = t.row(y, 1, "My food for 6 portions", "", [
  ("a", "w-1a", "The Plate, lunch", "now", "All 4 foods are red."),
  ("b", "w-1b", "Under the foods", "now", "It says 3. I want 6."),
  ("c", "w-1c", "After Make it 3 portions", "now", "From your screenshot? There was none. Three choices about cooking stand on the Plate."),
  ("d", "w-1d", "A new recipe", "now", "Makes 6 servings, and the foods are still red.")], [])
y = t.band(y, "New", N)
y = t.row(y, 2, "I say 6", "", [
  ("a", "n-2a", "The Plate, lunch", "new", "The foods first. The Recipe block asks. No food is red: each amount is fine for one of 3. Tap + three times."),
  ("b", "n-2b", "The Plate", "new", "6 portions. Tap Make a recipe."),
  ("c", "n-2c", "Recipe builder", "new", "All the food, Makes 6 servings, Your count. No red."),
  ("d", "n-2d", "Recipe builder, the end", "same", "Tap Done. Steps can come later."),
  ("e", "n-2e", "The recipe", "same", "1 serving and all 6.")], [])
y = t.row(y, 3, "What is on my Plate and in my lunch", "", [
  ("a", "n-3a", "The Plate", "new", "One portion of the recipe: 419 kcal."),
  ("b", "n-3b", "The Plate, Foods", "same", "1 of 6, with − and +, as for any recipe on the Plate."),
  ("c", "n-3c", "Today", "new", "Lunch counts one portion. Tomorrow has nothing new.")], [])
ROW = y; y = t.row(y, 4, "Other cases", "", [
  ("a", "n-4a", "I say 1", "new", "The foods are judged for one portion. Tap Shrink it to one portion."),
  ("b", "n-4b", "The Plate", "same", "The amounts of one lunch, as today."),
  ("c", "n-4c", "No slot picked", "new", "The same question, measured against a full meal of my day.")], [])
D = t.X(3) - t.X(0); GN.SX += D
y = max(y, t.row(ROW, 5, "Over for each", "", [
  ("a", "n-5a", "Recipe builder", "new", "One line, and it shows the grams for each one.")], [])); GN.SX -= D
y = t.row(y, 6, "Languages, 360 px", "", [
  ("a", "n-6a", "Deutsch", "new", "Nothing is cut."),
  ("b", "n-6b", "Srpski", "new", "Nothing is cut.")], [])
ya = max(y, 30 + int(os.environ.get("CARD_H", "1300")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One release after B190, planned as 0.4.38.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "900")))
write(t, sys.argv[1], "DT356 " + tk["title"],
  "One topic. Drawn on 30 December 2026 on main 0.4.36. Every picture is the real app; what is new is set in. Checks: Full.",
  W, end + 20, legend("Left: the rule. Right: as it is, then new. Bottom: the criteria."))
