# DT381 (build chat, 16 December 2026, 11:09: draw it and then talk): Today, what to do next, and eaten as a status.
# Three ways, pictures from shotDT381.cjs: the real Today page of main 0.4.16 with the app's own rows and buttons.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.16")
GN.CH["new"] = ("#2a72d9", "A way to talk about")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT381", json.load(open(f"{HERE}/assetsDT381.json")), json.load(open(f"{HERE}/sizesDT381.json")))
tk = json.load(open(f"{HERE}/ticketDT381.json"))
comp = table(["", "A. To do", "B. One block", "C. Checklist"], [
  ["I ate it is", "A tick on the left", "A full size button", "A tick on the left"],
  ["Open meals I see at once", "All", "One, then the next", "All"],
  ["Each meal stands on Today", "Twice while open", "Twice while open", "Once"],
  ["Height at the start, 390 px", "1,199", "1,067", "907"],
  ["Prepare it for dinner while breakfast is open", "Yes", "After breakfast", "After breakfast, or tap dinner"]])
card = [
  ("What this is", "A design choice. Three ways to talk about. No Go asked yet."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 16 December 2026, 10:55, on DT375's board: Why do we have Go on again? We need to rethink I ate it as a call to action. Rather a fixed answer than a button in the small meal card. Once eaten, the card shows a status like a check mark, and one time: not Dinner 20:00 and Eaten 18:00. 11:09: maybe an open list like a To Do, then the list below with the block what to do. Draw it and then talk."),
  ("Problem", "On Today every planned row carries a filled blue button. Two blue buttons, three words (I ate it, Go on, Prepare it) and nothing says which one is next. An eaten meal shows two times."),
  ("Story", tk["story"]),
  ("2. The three ways", ""),
  ("A. To do, then the day", "Your idea. A list of what is open on top; each item is ticked off, with its other answers under it. Below it the day, as status only."),
  ("B. One block", "One block on top asks one thing at a time, with full size answers on the right. Below it the day, as status only."),
  ("C. The day is the checklist", "No second list. Every meal has a circle on the left: empty is open, green with a tick is eaten. The first open meal shows its other answers."),
  ("Side by side", comp),
  ("My take", "C. It is your To Do list, but the day itself is the list, so no meal stands twice and the page stays short. A tick on the left cannot be mistaken for a status button. If the tick is too small as a way to say I ate it, B is the safer one."),
  ("3. Product model", "No change in any of the three. R9 holds: a planned meal counts only once I ate it."),
]
t.card("Today: one place for what to do, a tick for what is done", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.16", 3)
y = t.row(y, 1, "Today, Sunday 18:00", "breakfast not answered, dinner planned", [
  ("a", "a-1a", "The start", "now", "Two filled buttons with the same words. Breakfast was at 07:30 and has no answer yet."),
  ("b", "a-1b", "Dinner is being cooked", "now", "Go on. Breakfast, 07:30 says Eaten 18:00: I tapped I ate it in the evening."),
  ("c", "a-1c", "Dinner eaten", "now", "Dinner, 20:00 and Eaten 18:00: two times on one row.")], [])
y = t.band(y, "Three ways, the same day in three moments", 3)
for k, (L, name, sub, notes) in enumerate([
  ("A", "A. To do, then the day", "your idea", ["Two items open. A tap on the circle says I ate it, all of it. Skipped it and Part of it for the meal that passed; Prepare it for the next one.", "Breakfast is ticked off and left the list. Dinner is cooked: one tap on the circle.", "Nothing open. Below: a tick, the word Eaten, one time. Dinner says 18:00."]),
  ("B", "B. One block", "one thing at a time", ["The block asks about breakfast first. The answers are full size, the filled one on the right. Then: dinner.", "Now the block is dinner: Cooked, ready to eat, with I ate it.", "The block says the day is answered."]),
  ("C", "C. The day is the checklist", "one list", ["Each meal has its circle. The first open one shows its other answers. A tap on dinner would open Prepare it there.", "Breakfast is ticked. Dinner is cooked: one tap on its circle.", "Two green ticks, one time each. The page is as short as today's."])]):
  y = t.row(y, k + 2, name, sub, [
    ("a", f"n-{L}1", "The start", "new", notes[0]),
    ("b", f"n-{L}2", "Breakfast answered, dinner cooked", "new", notes[1]),
    ("c", f"n-{L}3", "Dinner eaten", "new", notes[2])], [])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1900")); agreeH = int(os.environ.get("AGREE_H", "700"))
W = max(t.X(3) - 90 + 40 + 36, 1986)
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">What holds for every way. The full agreement comes with the chosen way.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT381 " + tk["title"],
  "Drawn 16 December 2026 by the build chat, to talk about. Pictures from the real app, main 0.4.16, on Sunday 15 November at 18:00 with a plan made for this board; the three ways are set into the page with the app's own rows and buttons. Kanban: Next.",
  W, end + 40, legend("Left: the request and the three ways side by side. Right: as it is, then each way in three moments. Blue line: new."))
