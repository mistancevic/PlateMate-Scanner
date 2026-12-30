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
  ("The case", "<b>I am on the Plate to calculate PD and nutrition. I do not want to make a recipe for that.</b>"),
  ("Portions, on the Plate", "<b>Under the foods stands Portions, with − and +. From 2 up I see one portion and all of them at once: kcal, protein and grams.</b> It is where Recipe builder has Makes, and it is on every plate I put together."),
  ("What counts", "<b>One portion.</b> The blue card, my lunch in Today and the Plan, and I ate it count one portion. The foods keep the grams for all."),
  ("Nutrition", "The table of the recipe page opens on the Plate: 1 portion, all 6 and 100 g. A second tap closes it."),
  ("The red lines", "They judge one portion: the amount divided by my number. The same on the Plate and in Recipe builder. At 1, a plate that is food for several portions has one line that says so, not a red line on each food."),
  ("A recipe is my choice", "The Recipe block stays as it is. When I use it, the recipe takes my 6."),
  ("Product model 3.16: proposed text", "Row Table, Meal, on the Plate. Today: My portion, my numbers.<br><b>New: My portion, my numbers. A plate can hold food for several portions: I say how many, I see the numbers for one and for all, and one portion counts as my meal.</b>"),
  ("New words", "Portions. 1 portion. All 6. Nutrition.<br>This is food for about 3 lunch portions.<br>Lunch, 1 of 6 portions.<br>360 g for 6 is 60 g each. A portion of casein protein is 20 to 40 g."),
  ("What goes away", "Chef Mealan's card with its three buttons, for a plate like this. Make it 3 portions, and the portion it put into tomorrow by itself. Shrink it to one portion moves to Portions. Keep it as it is: I change nothing, and it stays."),
])
y = 30
y = t.band(y, "As it is: 0.4.36", N)
y = t.row(y, 1, "My food for 6 portions", "", [
  ("a", "w-1a", "The Plate, lunch", "now", "All 4 foods are red."),
  ("b", "w-1b", "Under the foods", "now", "It says 3. I want 6."),
  ("c", "w-1c", "After Make it 3 portions", "now", "From your screenshot? There was none. Three choices about cooking stand on the Plate."),
  ("d", "w-1d", "A new recipe", "now", "Makes 6 servings, and the foods are still red.")], [])
y = t.band(y, "New", N)
y = t.row(y, 2, "I say 6, on the Plate", "", [
  ("a", "n-2a", "The Plate, lunch", "new", "Portions is under the foods. Tap + five times."),
  ("b", "n-2b", "The Plate", "new", "One portion and all 6. No food is red. Tap Nutrition."),
  ("c", "n-2d", "Nutrition, open", "new", "1 portion, all 6, 100 g."),
  ("d", "n-2c", "The top of the Plate", "new", "The blue card is one portion: 1 of 6."),
  ("e", "n-2e", "Today", "new", "Lunch counts one portion, with no recipe made.")], [])
y = t.row(y, 3, "Only if I want it: a recipe", "", [
  ("a", "n-3a", "The Plate, further down", "same", "Tap Make a recipe."),
  ("b", "n-3b", "Recipe builder", "new", "It takes my 6. No food is red."),
  ("c", "n-3c", "Recipe builder, the end", "same", "Tap Done. Steps can come later."),
  ("d", "n-3d", "The recipe", "same", "1 serving and all 6."),
  ("e", "n-3e", "The Plate", "same", "1 of 6, as for any recipe on the Plate.")], [])
ROW = y; y = t.row(y, 4, "At 1", "", [
  ("a", "n-4a", "I want only one", "new", "One line in place of 4 red ones. Tap Shrink it to one portion."),
  ("b", "n-4b", "A plate for one", "new", "The amounts of one lunch. Portions is one row."),
  ("c", "n-4c", "No slot picked", "new", "The line speaks of full meals of my day.")], [])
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
