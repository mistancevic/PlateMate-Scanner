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
  ("What is wrong", "1. The app says 3 and I cannot change it (1b).<br>2. Every food has a red line, because the grams for all portions are judged as one portion (1a). It is the same in a new recipe that says Makes 6 (1d).<br>3. After Make it 3 portions the Plate speaks of a screenshot and of cooking (1c).<br>4. The numbers open as a box in the block, and Per 100 kcal as a box in that box (1e).<br>5. A recipe page has the same numbers in two tables."),
  ("The case", "<b>I am on the Plate to calculate PD and nutrition. I do not want to make a recipe for that.</b>"),
  ("One selector, one place", "<b>The top right of the PD block: − 1 portion +. The same on the Plate (2a) and in Recipe builder (3b).</b> Nothing stands under the foods for it any more."),
  ("One and all", "<b>From 2 up the blue card shows two columns: 1 and All 6.</b> On the recipe page too (3d)."),
  ("One table", "<b>The recipe page's Nutrition, because it reads better. It costs no space: it is closed, and the letters open it, on the Plate (2c), in Recipe builder and on the recipe page (3e).</b> On the Plate it has no box of its own.<br>Portions is the heading of the first row, and each row names its unit, Energy, kcal and Fat, g, so the columns hold only numbers. Fat to protein have one decimal, as on a label, and everything lines up at the decimal point. The same in the blue card from 2 up. <b>It is the same on every page: 1, 6, 100 g, % day.</b> The rows stand in the order of a label in the EU: energy, fat, saturates, carbs, sugars, fibre, protein, salt. The weight is no nutrient, so it stands above them. Saturates, sugars and salt come only from a pack: when one food has no value for them, the three rows are not there, as on the recipe page today (5b)."),
  ("The letters", "Each stands before its name, F Fat, and one line says what they mean and that they look at every 100 kcal. So Per 100 kcal has no screen of its own."),
  ("One number", "The selector is my number. The app writes no other number beside it. It starts at 1."),
  ("What counts", "<b>One portion.</b> My lunch in Today and the Plan, and I ate it, count one portion. The foods keep the grams for all."),
  ("The red lines", "They judge one portion: the amount divided by my number, on the Plate and in Recipe builder. At 1 they are as today; when I tap + they go as soon as the amount is fine for one."),
  ("A recipe is my choice", "The Recipe block stays as it is. When I use it, the recipe takes my 6."),
  ("Product model 3.16: proposed text", "Row Table, Meal, on the Plate. Today: My portion, my numbers.<br><b>New: My portion, my numbers. A plate can hold food for several portions: I say how many, I see the numbers for one and for all, and one portion counts as my meal.</b>"),
  ("New words", "1 portion, 6 portions. All 6. Portions, Servings. % day.<br>The letters look at every 100 kcal. Capital: as my day needs. With +: more. Small: less. With -: close to none.<br>360 g for 6 is 60 g each. A portion of casein protein is 20 to 40 g."),
  ("What goes away", "1. The three buttons in Chef Mealan's card, for a plate like this: Make it 3 portions, Shrink it to one portion, Keep it as it is. His sentence stays (4b); what it says and where is DT407.<br>2. The table Against your planned day: its columns kcal and % plate.<br>3. Per 100 kcal, with its sentences.<br>4. Makes with its pen under the foods of Recipe builder: it is the selector now. Its line For your goal stands at the end of the table.<br>5. The second table at the end of my recipe page: it is the one that opens in the PD block, with By part."),
])
y = 30
y = t.band(y, "As it is: 0.4.36", N)
y = t.row(y, 1, "My food for 6 portions", "", [
  ("a", "w-1a", "The Plate, lunch", "now", "All 4 foods are red."),
  ("b", "w-1b", "Under the foods", "now", "It says 3. I want 6."),
  ("c", "w-1c", "After Make it 3 portions", "now", "From your screenshot? There was none. Three choices about cooking stand on the Plate."),
  ("d", "w-1d", "A new recipe", "now", "Makes 6 servings, and the foods are still red."),
  ("e", "w-1e", "The numbers, open", "now", "A box in a box.")], [])
y = t.band(y, "New", N)
y = t.row(y, 2, "I say 6, on the Plate", "", [
  ("a", "n-2a", "The Plate, lunch", "new", "− 1 portion + is in the PD block. Tap + five times."),
  ("b", "n-2b", "The Plate", "new", "1 and All 6 in the blue card. Tap the letters."),
  ("c", "n-2c", "The numbers, open", "new", "One table, no box: 1, 6, 100 g, % day. Saturates, sugars and salt are example numbers."),
  ("d", "n-2d", "The foods", "new", "No food is red. Nothing new under them."),
  ("e", "n-2e", "Today", "new", "Lunch counts one portion, with no recipe made.")], [])
y = t.row(y, 3, "Only if I want it: a recipe", "", [
  ("a", "n-3a", "The Plate, further down", "same", "Tap Make a recipe."),
  ("b", "n-3b", "Recipe builder", "new", "The same selector, on top of the PD block. It takes my 6. No food is red."),
  ("c", "n-3c", "Recipe builder, the end", "same", "Tap Done. Steps can come later."),
  ("d", "n-3d", "The recipe page", "new", "1 and All 6 in the blue card. Tap the letters."),
  ("e", "n-3e", "The numbers, open", "new", "The same table, the same columns. The one at the end of the page goes.")], [])
ROW = y; y = t.row(y, 4, "At 1, and what stays", "", [
  ("a", "n-4a", "The foods", "same", "Judged for one portion, as today. With + they go."),
  ("b", "n-4c", "Under the foods", "new", "Chef Mealan's sentence stays, without the three buttons."),
  ("c", "n-4b", "A recipe on the Plate", "same", "1 of 6, as today: no second selector.")], [])
D = t.X(3) - t.X(0); GN.SX += D
y = max(y, t.row(ROW, 5, "Special cases", "", [
  ("a", "n-5a", "Recipe builder: over for each", "new", "One line, and it shows the grams for each one."),
  ("b", "n-5b", "A food with no pack", "new", "The same table without the three rows that only a pack has.")], [])); GN.SX -= D
y = t.row(y, 6, "Languages, 360 px", "", [
  ("a", "n-6a", "Deutsch", "new", "Nothing is cut."),
  ("b", "n-6b", "Deutsch, the numbers", "new", "Long words break into two lines."),
  ("c", "n-6c", "Srpski", "new", "Nothing is cut."),
  ("d", "n-6d", "Srpski, the numbers", "new", "Nothing is cut.")], [])
ya = max(y, 30 + int(os.environ.get("CARD_H", "1300")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. Two releases: 0.4.38 the portions, 0.4.39 the table.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "900")))
write(t, sys.argv[1], "DT356 " + tk["title"],
  "One topic. Drawn on 30 December 2026 on main 0.4.36. Every picture is the real app; what is new is set in. Checks: Full.",
  W, end + 20, legend("Left: the rule. Right: as it is, then new. Bottom: the criteria."))
