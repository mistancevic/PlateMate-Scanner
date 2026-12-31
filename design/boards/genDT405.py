# DT405, drawn 31 December 2026 on main 0.4.39. Pictures: shotDT405.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, legend, write
GN.NH = 67
GN.CH["now"] = ("#53627f", "As it is, 0.4.39")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
GN.CH["alt"] = ("#8a5a00", "Another way, not my proposal")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT405", json.load(open(f"{HERE}/assetsDT405.json")), json.load(open(f"{HERE}/sizesDT405.json")))
tk = json.load(open(f"{HERE}/ticketDT405.json"))
N = 5
W = t.X(N) - 90 + 40 + 36
t.card(tk["title"], [
  ("Topic", "One topic: how the message about the plate before looks, and where it stands."),
  ("The request", "Coach Milan, 30 December, 07:53: it is bigger than before and looks like the other blocks, so it does not stand out. 31 December, 07:18: give me the overview, and a drawing for our case."),
  ("Story", tk["story"]),
  ("The overview: four kinds of message", "<b>1. Something is not on the screen any more.</b> My plate from before went to Recipes (1a).<br><b>2. About what I look at.</b> A food changed in the recipe, a plate from yesterday (1b, 1c).<br><b>3. A question.</b> Delete this recipe? What day? Which meal? (1d)<br><b>4. The bar at the top.</b> Something went wrong, or is done. It goes by itself (1e)."),
  ("What is wrong", "Kinds 1, 2 and 3 are the same white card. And ours stands in the fourth place, under the photo and the Plan. When the meal has a photo, I do not see its button at all (6a)."),
  ("What I propose", "<b>Only kind 1 gets a blue frame, and it stands right under the name.</b> The other kinds stand right where I am working, so I see them. If all had the frame, none would stand out."),
  ("The colour", "Coach Milan, 31 December, 07:55: dark blue reads like a warning. 08:00: no green, we stay in our palette. So: a white card with our blue as its frame."),
  ("The size", "137 px high. It was 136 before, and is 145 now."),
  ("Design rule, new: D19", "<b>A message about something that is not on the screen any more has a blue frame, 2 px, and stands right under the name. Every other message of Chef Mealan keeps the thin grey line.</b>"),
  ("The product model", "No change."),
  ("New words", "None."),
  ("Not in this ticket", "Messages about my numbers: DT407."),
])
y = 30
y = t.band(y, "The overview, as it is: 0.4.39", N)
y = t.row(y, 1, "Four kinds of message", "", [
  ("a", "w-1a", "Kind 1: not on the screen", "now", "My plate went to Recipes. This is our case."),
  ("b", "w-1b", "Kind 2: what I look at", "same", "In Foods, beside what I changed."),
  ("c", "w-1c", "Kind 2: what I look at", "same", "A plate from yesterday. It has no ✕."),
  ("d", "w-1d", "Kind 3: a question", "same", "It comes under my tap on Delete recipe."),
  ("e", "w-1e", "Kind 4: the bar at the top", "same", "It goes by itself after 4 seconds.")], [])
y = t.band(y, "Which look: right under the name", N)
y = t.row(y, 2, "Three looks, 2c is the one", "", [
  ("a", "n-2a", "Light blue", "alt", "It looks like Add a photo and the Plan."),
  ("b", "n-2b", "Dark blue", "alt", "It reads like a warning."),
  ("c", "n-2c", "White, blue frame", "new", "Calm, and in our palette. No other card on the Plate has a blue frame.")], [])
y = t.band(y, "New", N)
y = t.row(y, 3, "I put another meal on the Plate", "", [
  ("a", "n-3a", "Recipes", "same", "Burger and fries is on the Plate. Tap Skyr and oats."),
  ("b", "n-3b", "The Plate", "new", "The message is the first thing under the name. The blue frame is its own."),
  ("c", "n-3c", "The Plate", "new", "Tap Put them together."),
  ("d", "n-3d", "The Plate", "same", "Both are on the Plate, the message is gone, as today.")], [])
ROW = y; y = t.row(y, 4, "I close it", "", [
  ("a", "n-4a", "The Plate", "new", "Tap the ✕."),
  ("b", "n-4b", "The Plate", "same", "It is gone, as today.")], [])
D = t.X(3) - t.X(0); GN.SX += D
y = max(y, t.row(ROW, 5, "I start a new plate", "", [
  ("a", "n-5a", "The Plate", "same", "Tap + New."),
  ("b", "n-5b", "The new plate", "new", "The same look and place. Undo brings the meal back.")], [])); GN.SX -= D
y = t.row(y, 6, "The meal has a photo", "", [
  ("a", "w-6a", "The Plate", "now", "The message is under the photo and the Plan. Its button is off the screen."),
  ("b", "n-6b", "The Plate", "new", "I see all of it at once.")], [])
y = t.band(y, "Languages: a small phone, 360 px", N)
ROW = y; y = t.row(y, 7, "Deutsch", "", [
  ("a", "n-7a", "Another meal", "new", "Nothing is cut."),
  ("b", "n-7b", "A new plate", "new", "Nothing is cut.")], [])
GN.SX += D
y = max(y, t.row(ROW, 8, "Srpski", "", [
  ("a", "n-8a", "Another meal", "new", "Nothing is cut."),
  ("b", "n-8b", "A new plate", "new", "Nothing is cut.")], [])); GN.SX -= D
ya = max(y, 30 + int(os.environ.get("CARD_H", "1500")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One small release, planned as 0.4.40.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "620")))
write(t, sys.argv[1], "DT405 " + tk["title"],
  "One topic. Drawn on 31 December 2026 on main 0.4.39. Every picture is the real app; what is new is set in. Checks: Middle.",
  W, end + 20, legend("Left: the overview and the rule. Right: as it is, then new. Bottom: the criteria."))
