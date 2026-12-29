# DT400: the Plate says before I change a recipe that the recipe stays. Drawn 29 December 2026 on main 0.4.33 (Stories354). Pictures: shotDT400.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, legend, write
GN.NH = 67
GN.CH["now"] = ("#53627f", "As it is, 0.4.33")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT400", json.load(open(f"{HERE}/assetsDT400.json")), json.load(open(f"{HERE}/sizesDT400.json")))
tk = json.load(open(f"{HERE}/ticketDT400.json"))
N = 6
W = t.X(N) - 90 + 40 + 36
t.card(tk["title"], [
  ("Topic", "One topic: the line under the name when a recipe is on the Plate."),
  ("Story", tk["story"]),
  ("How it works today", "A change on the Plate never changes the recipe. That is right and stays. In a slot the change is for that meal. In no slot the changed plate is a Meal in Recipes."),
  ("What is missing", "The Plate says it only after the change, in its last row (1d). The line under the name says something old: From My recipes, and Keep it as it is (1b)."),
  ("The new line", "<b>Change what you like, for this meal only. The recipe stays as it is.</b><br>The same in a slot and in no slot."),
  ("A meal with no steps", "It is no recipe, so it gets the line the Plate has already: What you eat now. Changes count for this meal only."),
  ("Product model, R6: proposed change", "Today: A food or an amount changed: a new recipe, saved by itself. The recipe stays. In a slot, a change is for that meal only: no new recipe.<br><b>New: A food or an amount changed: the change is for that meal only, in a slot and in no slot. The recipe stays. A changed plate is a meal in Recipes, never a second recipe by itself. The line under the name says so before I change anything. (3.15, DT400.)</b>"),
  ("New words", "One line, in English, Srpski and German."),
  ("What goes away", "From My recipes. Change what you like, then Fit to my target or Keep it as it is."),
  ("Not in this ticket", "What a change does. Edit recipe. DT392, the ✕ of Chef Mealan's message."),
])
y = 30
y = t.band(y, "As it is: 0.4.33", N)
y = t.row(y, 1, "I change my dinner, a recipe of mine", "", [
  ("a", "w-1a", "The recipe, from my Plan", "now", "Tap Change it on the Plate."),
  ("b", "w-1b", "The Plate", "now", "The old line. The page is called Recipes now, and there is no button Keep it as it is."),
  ("c", "w-1c", "The Plate, Foods", "now", "150 g of lentils, not 100."),
  ("d", "w-1d", "The Plate, the end", "now", "Only here: the recipe stays.")], [])
y = t.band(y, "New: the line says it before I change anything", N)
y = t.row(y, 2, "In a slot", "", [
  ("a", "n-2a", "The recipe, from my Plan", "same", "No change. It says already: for Sunday's dinner only."),
  ("b", "n-2b", "The Plate", "new", "The new line, before I change anything."),
  ("c", "n-2c", "The Plate, Foods", "same", "I change the lentils to 150 g. The line above stays."),
  ("d", "n-2d", "The Plate, the end", "same", "No change. Tap Open."),
  ("e", "n-2e", "The recipe", "same", "100 g of lentils, as before.")], [])
y = t.row(y, 3, "In no slot", "", [
  ("a", "n-3a", "The Plate", "new", "I take the soup out of my dinner: tap the pen."),
  ("b", "n-3b", "Plan it", "same", "Tap the cross."),
  ("c", "n-3c", "The Plate, in no slot", "new", "The same line."),
  ("d", "n-3d", "The Plate, Foods", "same", "I change the lentils to 150 g."),
  ("e", "n-3e", "The Plate", "new", "I start another plate: tap + New."),
  ("f", "n-3f", "Recipes", "same", "Two items: my changed Meal, and the Recipe as it was.")], [])
y = t.band(y, "A meal is not a recipe", N)
ROW = y; y = t.row(y, 4, "My own meal with no steps", "", [
  ("a", "w-4a", "The Plate, 0.4.33", "now", "The old line comes here too, because the name is in Recipes."),
  ("b", "n-4b", "The Plate", "new", "The line the Plate has for a meal.")], [])
D = t.X(3) - t.X(0); GN.SX += D
y = max(y, t.row(ROW, 5, "Languages, 360 px", "", [
  ("a", "n-5a", "Deutsch", "new", "Two lines, nothing is cut."),
  ("b", "n-5b", "Srpski", "new", "Two lines, nothing is cut.")], [])); GN.SX -= D
ya = max(y, 30 + int(os.environ.get("CARD_H", "1300")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One small release, built as 0.4.34.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "900")))
write(t, sys.argv[1], "DT400 " + tk["title"],
  "One topic. Drawn on 29 December 2026 on main 0.4.33. Every picture is the real app; the new line is set in. Checks: Light.",
  W, end + 20, legend("Left: the rule. Right: as it is, then new. Bottom: the criteria."))
