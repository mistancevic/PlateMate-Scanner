# DT405, drawn 31 December 2026 on main 0.4.39. Pictures: shotDT405.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, legend, write
GN.NH = 67
GN.CH["now"] = ("#53627f", "As it is, 0.4.39")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT405", json.load(open(f"{HERE}/assetsDT405.json")), json.load(open(f"{HERE}/sizesDT405.json")))
tk = json.load(open(f"{HERE}/ticketDT405.json"))
N = 5
W = t.X(N) - 90 + 40 + 36
t.card(tk["title"], [
  ("Topic", "One topic: where the message about the plate before stands."),
  ("The request", "Coach Milan, 30 December, 07:53: it looks like the other blocks, so it does not stand out. 31 December, 08:49: does a change help the UX, or the design system?"),
  ("Story", tk["story"]),
  ("What is wrong", "The message stands in the fourth place, under the photo and the Plan. When the meal has a photo, its button is off the screen (5a). So I can miss where my meal went.<br>It also has two places today: under the name when I start or edit a recipe, under the Plan when I put a meal on the Plate."),
  ("What I propose", "<b>The same card, moved right under the name.</b> No new look."),
  ("What it helps", "<b>The UX:</b> I see the message and its button at once.<br><b>The design system:</b> one card for all messages, and one place for each kind."),
  ("Design rule, new: D19", "<b>All messages of Chef Mealan have one look, the white card. The kind of message decides its place:</b><br>1. Something is not on the screen any more: right under the name (1a).<br>2. About what I look at: beside it (1b, 1c).<br>3. A question: where I tapped (1d).<br>4. Something went wrong, or is done: the bar at the top (1e). The bar is no card of Chef Mealan and keeps its own look."),
  ("The product model", "No change."),
  ("New words", "None."),
  ("Not in this ticket", "Messages about my numbers: DT407."),
])
y = 30
y = t.band(y, "The overview, as it is: 0.4.39", N)
y = t.row(y, 1, "Four kinds of message, each with its place", "", [
  ("a", "w-1a", "Kind 1: not on the screen", "now", "My plate went to Recipes. Only this one moves."),
  ("b", "w-1b", "Kind 2: what I look at", "same", "In Foods, beside what I changed."),
  ("c", "w-1c", "Kind 2: what I look at", "same", "A plate from yesterday. Beside the Plan, where I say when I ate it."),
  ("d", "w-1d", "Kind 3: a question", "same", "Where I tapped Delete recipe."),
  ("e", "w-1e", "Kind 4: the bar at the top", "same", "It goes by itself after 4 seconds.")], [])
y = t.band(y, "New: right under the name", N)
y = t.row(y, 2, "I put another meal on the Plate", "", [
  ("a", "n-3a", "Recipes", "same", "Burger and fries is on the Plate. Tap Skyr and oats."),
  ("b", "n-3b", "The Plate", "new", "The message is the first thing under the name. The same card. (The blue line only marks what is new.)"),
  ("c", "n-3c", "The Plate", "new", "Tap Put them together."),
  ("d", "n-3d", "The Plate", "same", "Both are on the Plate, the message is gone, as today.")], [])
ROW = y; y = t.row(y, 3, "I close it", "", [
  ("a", "n-4a", "The Plate", "new", "Tap the ✕."),
  ("b", "n-4b", "The Plate", "same", "It is gone, as today.")], [])
D = t.X(3) - t.X(0); GN.SX += D
y = max(y, t.row(ROW, 4, "I start a new plate", "", [
  ("a", "n-5a", "The Plate", "same", "Tap + New."),
  ("b", "n-5b", "The new plate", "new", "The same place. Undo brings the meal back.")], [])); GN.SX -= D
y = t.row(y, 5, "The meal has a photo", "", [
  ("a", "w-6a", "The Plate", "now", "The message is under the photo and the Plan. Its button is off the screen."),
  ("b", "n-6b", "The Plate", "new", "I see all of it at once.")], [])
y = t.band(y, "Languages: a small phone, 360 px", N)
ROW = y; y = t.row(y, 6, "Deutsch", "", [
  ("a", "n-7a", "Another meal", "new", "Nothing is cut."),
  ("b", "n-7b", "A new plate", "new", "Nothing is cut.")], [])
GN.SX += D
y = max(y, t.row(ROW, 7, "Srpski", "", [
  ("a", "n-8a", "Another meal", "new", "Nothing is cut."),
  ("b", "n-8b", "A new plate", "new", "Nothing is cut.")], [])); GN.SX -= D
ya = max(y, 30 + int(os.environ.get("CARD_H", "1300")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One small release, planned as 0.4.40.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "620")))
write(t, sys.argv[1], "DT405 " + tk["title"],
  "One topic. Drawn on 31 December 2026 on main 0.4.39. Every picture is the real app; what is new is set in. Checks: Middle.",
  W, end + 20, legend("Left: the overview and the rule. Right: as it is, then new. Bottom: the criteria."))
