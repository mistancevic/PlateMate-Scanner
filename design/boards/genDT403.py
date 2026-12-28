# DT403: in the blue blocks the action stands under the words. Drawn 29 December 2026 on main 0.4.31 (Stories353). Pictures: shotDT403.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, legend, write
GN.NH = 67
GN.CH["now"] = ("#53627f", "As it is, 0.4.31")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT403", json.load(open(f"{HERE}/assetsDT403.json")), json.load(open(f"{HERE}/sizesDT403.json")))
tk = json.load(open(f"{HERE}/ticketDT403.json"))
W = t.X(5) - 90 + 40 + 36
t.card(tk["title"], [
  ("Topic", "One topic: where the action of a blue block stands."),
  ("The request", "Coach Milan, 28 December, 23:45: why is the action in line with the description and not below, so nothing is broken? 23:53: 5b of DT402 has the same issue."),
  ("Story", tk["story"]),
  ("What is wrong", "The action stands beside the words and takes their width. With Make a recipe the line breaks in English. In German it breaks into four short lines."),
  ("The rule, new", "The words first, on the full width. The action under them, alone on its row, on the right."),
  ("Which blocks", "Every block with an action in words: Plan on the Plate and on a recipe's page, Recipe on the Plate, empty and filled, and How was it. A filled block with the pen keeps the pen at the top right."),
  ("Design rule D16: proposed change", "Today: empty, it is one row, at least 60 high: the name, one line saying what the step gives me, and one action point on the right.<br><b>New: empty, it is the name, one line saying what the step gives me, both on the full width, and under them one action point, alone on its row, on the right.</b>"),
  ("What it costs", "A block with one line is about 34 px higher."),
  ("The product model", "No change."),
  ("New words", "None."),
  ("What goes away", "Nothing."),
  ("Not in this ticket", "DT402, the offer in Recipe builder; its block Home version is drawn this way already. DT392, the ✕ of Chef Mealan's message."),
])
y = 30
y = t.band(y, "As it is: 0.4.31", 5)
y = t.row(y, 1, "The action stands beside the words", "", [
  ("a", "w-1a", "The Plate, Plan", "now", "Short words, so it just fits."),
  ("b", "w-1b", "The Plate, Recipe", "now", "The line breaks in two."),
  ("c", "w-1c", "A recipe, Plan", "now", "The same block as in 1a."),
  ("d", "w-1d", "The Plate, a recipe I have", "now", "A filled block, with Open."),
  ("e", "w-1e", "A meal I ate, How was it", "now", "Only a name and the action.")], [])
y = t.band(y, "New: the action stands under the words, on the right", 5)
y = t.row(y, 2, "The same five blocks", "", [
  ("a", "n-2a", "The Plate, Plan", "new", "The words on the full width, Plan it under them."),
  ("b", "n-2b", "The Plate, Recipe", "new", "The line stands in one piece."),
  ("c", "n-2c", "A recipe, Plan", "new", "The same block, the same look."),
  ("d", "n-2d", "The Plate, a recipe I have", "new", "A long recipe name has the full width too."),
  ("e", "n-2e", "A meal I ate, How was it", "new", "The same order, so all blocks look alike.")], [])
y = t.band(y, "Languages: a small phone, 360 px. As it is", 5)
ROW = y; y = t.row(y, 3, "Deutsch", "", [
  ("a", "w-3a", "Teller, Plan", "now", "Two lines."),
  ("b", "w-3b", "Teller, Rezept", "now", "Four short lines."),
  ("c", "w-3d", "Teller, a recipe I have", "now", "It fits.")], [])
D = t.X(3) - t.X(0); GN.SX += D
y = max(y, t.row(ROW, 5, "Srpski", "", [
  ("a", "w-5a", "Tanjir, Plan", "now", "One line, it just fits."),
  ("b", "w-5b", "Tanjir, Recept", "now", "Three short lines.")], [])); GN.SX -= D
y = t.band(y, "Languages: a small phone, 360 px. New", 5)
ROW = y; y = t.row(y, 4, "Deutsch", "", [
  ("a", "n-4a", "Teller, Plan", "new", "One line."),
  ("b", "n-4b", "Teller, Rezept", "new", "Two lines on the full width."),
  ("c", "n-4d", "Teller, a recipe I have", "new", "The same order.")], [])
GN.SX += D
y = max(y, t.row(ROW, 6, "Srpski", "", [
  ("a", "n-6a", "Tanjir, Plan", "new", "One line."),
  ("b", "n-6b", "Tanjir, Recept", "new", "Two lines on the full width.")], [])); GN.SX -= D
ya = max(y, 30 + int(os.environ.get("CARD_H", "1300")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One small release, built as 0.4.32.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "900")))
write(t, sys.argv[1], "DT403 " + tk["title"],
  "One topic. Drawn on 29 December 2026 on main 0.4.31. Every picture is the real app; the new look is a change of its style only. Checks: Light.",
  W, end + 20, legend("Left: the rule. Right: as it is, then new. Bottom: the criteria."))
