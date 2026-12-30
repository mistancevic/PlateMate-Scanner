# DT375: cook a planned meal. Drawn 29 December 2026 on main 0.4.35 (Stories356). Pictures: shotDT375.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, legend, write
GN.NH = 67
GN.CH["now"] = ("#53627f", "As it is, 0.4.35")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT375", json.load(open(f"{HERE}/assetsDT375.json")), json.load(open(f"{HERE}/sizesDT375.json")))
tk = json.load(open(f"{HERE}/ticketDT375.json"))
N = 6
W = t.X(N) - 90 + 40 + 36
t.card(tk["title"], [
  ("Topic", "One topic: cooking a meal that stands in my plan."),
  ("Story", tk["story"]),
  ("What is missing", "1. Prepare it stands at the end of the meal's page, more than two screens down (1c).<br>2. While I cook, Today has a blue button Go on inside the small card (1d).<br>3. After Cooked, Today says Planned and the recipe says not cooked yet (1e, 1f)."),
  ("The page of the meal", "<b>The Plan block stands above the photo, with Prepare it in it.</b> In words, on the right, like Plan it and Open (D16). I see it without scrolling, from Today and from the Plan."),
  ("The card of the meal", "<b>It says one thing: Planned, Cooking now or Cooked.</b> No button. A tap opens the page, and Prepare it is there."),
  ("One word", "Prepare it starts the cook and opens it again where I left off. Go on goes."),
  ("Design rule D15: proposed change", "Today: the photo sits right under the title and its line, before anything else.<br><b>New: on the page of a planned meal the Plan block comes first, then the photo. (DT375.)</b>"),
  ("Design rule D18: proposed, new", "<b>The ✕ of a meal's card stands in its top right corner, 44 px, beside the time. The line of numbers has the full width. One card on Today, in the Plan and in the sheet Plan it.</b>"),
  ("Product model", "No change. R3: with steps the button is Prepare it. R9: a meal counts once its time has passed. R1: On paper until I cook it."),
  ("New words", "Cooked, on the card and in the block. The other words are in the app."),
  ("What goes away", "The button Go on in Today's card."),
  ("Not in this ticket", "To buy: DT388, the shopping list. Groups on Today: DT381, closed."),
])
y = 30
y = t.band(y, "As it is: 0.4.35", N)
y = t.row(y, 1, "I cook my lunch", "", [
  ("a", "w-1a", "Today", "now", "Tap Lentil soup."),
  ("b", "w-1b", "The meal's page", "now", "Its meal and day, and no way to start."),
  ("c", "w-1c", "The same page, far down", "now", "Here it is, after the foods and the steps."),
  ("d", "w-1d", "Today, I closed the cook", "now", "A blue button in the small card, with another word."),
  ("e", "w-1e", "Today, after Cooked", "now", "Planned, as if I had not cooked."),
  ("f", "w-1f", "The meal's page, after Cooked", "now", "Not cooked yet, it says.")], [])
y = t.band(y, "New: from the meal to the cook, and back", N)
y = t.row(y, 2, "I start, and I stop in the middle", "", [
  ("a", "n-2a", "Today", "new", "The ✕ stands in the corner, the numbers fit on one line. Tap Lentil soup."),
  ("b", "n-2b", "The meal's page", "new", "The Plan block is on top. Tap Prepare it, in words like Plan it."),
  ("c", "n-2c", "Prepare it", "same", "Get it ready, then the steps."),
  ("d", "n-2d", "Step 2", "same", "Tap Close."),
  ("e", "n-2e", "The meal's page", "new", "It says where I am. Back says Today again; in 0.4.35 it says Recipes."),
  ("f", "n-2f", "Today", "new", "The card says it too, with its cross and no button. A tap opens 2e.")], [])
y = t.row(y, 3, "I go on, and I finish", "", [
  ("a", "n-3a", "Step 2", "same", "Prepare it on 2e opened the step I left."),
  ("b", "n-3b", "The end", "same", "Tap Cooked."),
  ("c", "n-3c", "Today", "new", "Cooked. It counts at 13:45, as every planned meal. Tap it."),
  ("d", "n-3d", "The meal's page", "new", "Cooked, no Prepare it in the block. The recipe is From the kitchen now."),
  ("e", "n-3e", "Today, 13:50", "new", "The time has passed: it counts, with the green tick, as today. New is only the place of the ✕.")], [])
y = t.row(y, 4, "On Sunday I cook Monday's lunch", "", [
  ("a", "n-4a", "The Plan, Monday", "same", "Tap Lentil soup."),
  ("b", "n-4b", "The meal's page", "new", "The same block, with Monday's day. Tap Prepare it."),
  ("c", "n-4c", "The end", "same", "Tap Cooked."),
  ("d", "n-4d", "The Plan, Monday", "new", "I land where the meal stands. In 0.4.35 I land on Sunday's Today, which says nothing about it."),
  ("e", "n-4e", "Today, on Monday", "new", "Lunch is cooked.")], [])
ROW = y; y = t.row(y, 5, "Other cases", "", [
  ("a", "n-5a", "A meal with no steps", "new", "The Plan block is on top, with no Prepare it: there is nothing to prepare."),
  ("b", "n-5b", "The Plan, while I cook", "new", "The same words as on Today."),
  ("c", "n-5c", "A meal whose time has passed", "same", "No change. It has Prepare it already.")], [])
D = t.X(3) - t.X(0); GN.SX += D
y = max(y, t.row(ROW, 6, "Languages, 360 px", "", [
  ("a", "n-6a", "Deutsch", "new", "Nothing is cut."),
  ("b", "n-6b", "Srpski", "new", "Nothing is cut.")], [])); GN.SX -= D
y = t.row(y, 7, "The ✕ in the corner, on every card of a meal", "", [
  ("a", "n-7a", "The Plan, today", "new", "The same card, the same corner."),
  ("b", "n-7b", "The sheet Plan it", "new", "Here too."),
  ("c", "n-7c", "Deutsch, 360 px", "new", "On a small phone the longer words still take two lines. Nothing is cut."),
  ("d", "n-7d", "Srpski, 360 px", "new", "The same.")], [])
ya = max(y, 30 + int(os.environ.get("CARD_H", "1300")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One release, planned as 0.4.36.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "900")))
write(t, sys.argv[1], "DT375 " + tk["title"],
  "One topic. Drawn on 29 and 30 December 2026 on main 0.4.35. Every picture is the real app; what is new is set in. Checks: Full.",
  W, end + 20, legend("Left: the rule. Right: as it is, then new. Bottom: the criteria."))
