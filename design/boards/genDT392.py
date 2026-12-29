# DT392: the ✕ of Chef Mealan's message at the top right. Drawn 29 December 2026 on main 0.4.34 (Stories355). Pictures: shotDT392.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, legend, write
GN.NH = 67
GN.CH["now"] = ("#53627f", "As it is, 0.4.34")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT392", json.load(open(f"{HERE}/assetsDT392.json")), json.load(open(f"{HERE}/sizesDT392.json")))
tk = json.load(open(f"{HERE}/ticketDT392.json"))
N = 5
W = t.X(N) - 90 + 40 + 36
t.card(tk["title"], [
  ("Topic", "One topic: where the ✕ of Chef Mealan's message stands."),
  ("The request", "Coach Milan, 21 December, 11:20: move it to the proper place, the top right corner, as per UX good practice."),
  ("Story", tk["story"]),
  ("What is wrong", "The ✕ stands beside his words, one row too low, and takes their width. In Delete this recipe? it is also smaller, 36 px. Since DT402 his home version has it at the top right, so his messages have two looks."),
  ("The new place", "<b>His name on the left, the ✕ on the right, in one row. Under it his words, on the full width. Then the next step, alone on its row, on the right.</b>"),
  ("Which messages", "Every one I can close: another meal on the Plate, a changed recipe, what the steps use and Foods does not have (in Recipe builder and on the recipe), and Delete this recipe?"),
  ("Design rule, new: D17", "Your rule today: in a message box the words and the ✕ share the first row.<br><b>New: in a message box the name and the ✕ share the first row, the ✕ at the right, 44 px. The words stand under them on the full width. A next step stands alone on its own row, on the right.</b>"),
  ("What it costs", "About 10 px more height for most messages. Where the words save a line, they get lower: 10 px in 2d, 4a and 5a."),
  ("The product model", "No change."),
  ("New words", "None."),
  ("Not in this ticket", "The words of his messages. The advice about olive oil. The text that names Keep it as it is."),
])
y = 30
y = t.band(y, "As it is: 0.4.34", N)
y = t.row(y, 1, "The ✕ stands beside the words", "", [
  ("a", "w-1a", "The Plate", "now", "Another meal is on the Plate."),
  ("b", "w-1b", "Recipe builder", "now", "I took a main food out."),
  ("c", "w-1c", "Recipe builder", "now", "The steps use what Foods does not have. The same message comes on a recipe's page."),
  ("d", "w-1d", "Recipe builder, the end", "now", "This ✕ is smaller and stands lower.")], [])
y = t.band(y, "New: the ✕ at the top right, on the row of his name", N)
y = t.row(y, 2, "The same messages", "", [
  ("a", "n-2a", "The Plate", "new", "The words take the full width."),
  ("b", "n-2b", "Recipe builder", "new", "The same place."),
  ("c", "n-2c", "Recipe builder", "new", "The same place."),
  ("d", "n-2d", "Recipe builder, the end", "new", "The same place and size. One line less."),
  ("e", "n-2e", "Recipe builder, home version", "same", "No change. It has this look since 0.4.33.")], [])
ROW = y; y = t.row(y, 3, "I close it", "", [
  ("a", "n-3a", "Recipe builder", "new", "Tap the ✕."),
  ("b", "n-3b", "Recipe builder", "same", "It is gone. His next question comes, as today. It has no ✕, so it does not change.")], [])
y = t.band(y, "Languages: a small phone, 360 px", N)
ROW = y; y = t.row(y, 4, "Deutsch", "", [
  ("a", "n-4a", "A main food is out", "new", "Nothing is cut."),
  ("b", "n-4b", "The steps use more", "new", "Nothing is cut.")], [])
D = t.X(3) - t.X(0); GN.SX += D
y = max(y, t.row(ROW, 5, "Srpski", "", [
  ("a", "n-5a", "A main food is out", "new", "Nothing is cut."),
  ("b", "n-5b", "The steps use more", "new", "Nothing is cut.")], [])); GN.SX -= D
ya = max(y, 30 + int(os.environ.get("CARD_H", "1300")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One small release, built as 0.4.35.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "900")))
write(t, sys.argv[1], "DT392 " + tk["title"],
  "One topic. Drawn on 29 December 2026 on main 0.4.34. Every picture is the real app; the ✕ is moved. Checks: Light.",
  W, end + 20, legend("Left: the rule. Right: as it is, then new. Bottom: the criteria."))
