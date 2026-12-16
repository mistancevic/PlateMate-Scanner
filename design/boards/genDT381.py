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
  ("What this is", "Today grouped by the job, in three versions: rows 5, 6 and 7. No Go asked yet."),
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
  ("3. Today by job, rows 5 to 7", ""),
  ("Coach Milan, 11:22", "C takes more space from the tiny card, B is better. Maybe organize Today that way for the other sections too, grouped by the job: Did you eat it? Planned (to cook, to buy, or to eat out). Eaten. The calendar view is in the Plan already, sorted by time. So Today can be about tasks to do or done. 11:26: Draw. I need to see it."),
  ("Did you eat it?", "B's block. One meal at a time, full size answers on the right. Gone when nothing waits."),
  ("To do", "What is ahead today, sorted by time, each with its job: To cook, To eat, To plan. The first one is open with its button. To buy is one row to the shopping list."),
  ("Eaten", "A green tick, one time, no button."),
  ("Coach Milan, 11:36 and 11:38", "In general I like the new approach. Just the buttons are breaking the card design and look. Where to have the action points: on Today, or on the page where the recipe is? Draw it as an additional case, keep the current one, add one more: three versions to discuss."),
  ("Version 1, row 5", "The first meal in To do is open, with its button on a row of its own."),
  ("Version 2, row 6", "Cards have no buttons. The button is on the meal's page. A cooked meal moves up into Did you eat it?."),
  ("Version 3, row 7", "One card on top, Now: the one thing to do, always in the same build. It is the first card of To do, which is marked Now. All other cards have no buttons. Redrawn at 12:31, one screen per tap."),
  ("Coach Milan, 12:30 and 12:31", "I could not connect the steps and the transition in version 3. If there is a space for the photo in the smallest card, we need a placeholder when there is no photo. Yes to: Now always in the same build, one screen per tap, the meal stays in To do marked Now, a placeholder on every card in rows 5 to 7."),
  ("The three versions", table(["", "1", "2", "3"], [
    ["Buttons on Today", "The block and the first To do card", "The block only", "One card: Now"],
    ["Taps from Today to the cook", "1", "2", "1, once breakfast is answered"],
    ["Taps to say I ate a cooked meal", "1", "1", "1"],
    ["All To do cards look the same", "No", "Yes", "Yes"],
    ["Open meals in To do", "Those ahead", "Those ahead", "All, the question too"]])),
  ("What is given up", "The day as one list from morning to evening. That is the Plan's now."),
  ("4. Product model", "The word Today changes: it is the Plan's page for today, grouped by the job. The new text is proposed with the final board, before a Go. R9 holds."),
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
y = t.band(y, "Today by job, three versions: the same day in four moments, Sunday 12:30", 5)
y = t.row(y, 5, "Version 1: the first job is open", "the button on the first To do card", [
  ("a", "a-5a", "As it is, 0.4.16", "now", "The day at 12:30. Breakfast has no answer, lunch is Lentil soup, dinner is empty."),
  ("b", "n-J1", "The start", "new", "<b>New:</b> Did you eat it? asks about breakfast, with the filled answer on the right. To do: lunch to cook, dinner to plan, and To buy."),
  ("c", "n-J2", "Breakfast answered, lunch cooking", "new", "<b>New:</b> the first group is gone. Lunch says Cooking now, step 1 of 4; the button is still Prepare it. Breakfast is under Eaten with its tick on the right."),
  ("d", "n-J3", "Lunch cooked", "new", "<b>New:</b> the job changes from To cook to To eat. The button is I ate it."),
  ("e", "n-J4", "Lunch eaten", "new", "<b>New:</b> lunch moved to Eaten, with one time. The first job is now dinner: Pick a meal.")],
  ["the same moment, new", "All of it, then Prepare it", "the 4 steps, Cooked", "I ate it"])
N = "<b>New:</b> "
y = t.row(y, 6, "Version 2: the buttons are on the meal's page", "Today has one place with buttons: the question", [
  ("a", "n-K1", "The start", "new", N + "the question about breakfast is the only place with buttons. Every card in To do looks the same. I tap Lentil soup."),
  ("b", "n-Kp", "The meal's page", "new", N + "Prepare it is here, full size, on the right (as DT375.4a)."),
  ("c", "n-K2", "Breakfast answered, lunch cooking", "new", N + "the card says Cooking now, step 1 of 4. A tap on it opens that step."),
  ("d", "n-K3", "Lunch cooked", "new", N + "the cooked lunch moved up into Did you eat it?. So I never need a button on a card to say I ate it."),
  ("e", "n-K4", "Lunch eaten", "new", N + "Lunch under Eaten, with one time. No button on the page: nothing waits for an answer.")],
  ["Lentil soup", "Prepare it, Close", "the 4 steps, Cooked", "All of it"])
y = t.row(y, 7, "Version 3: one card, Now", "one thing at a time; every arrow is one tap", [
  ("a", "n-L1", "The start", "new", N + "the card Now asks about breakfast. Breakfast is also the first card in To do, marked Now. I tap All of it."),
  ("b", "n-Lb1", "Breakfast answered", "new", N + "breakfast moved to Eaten. Now is the next card of To do: lunch, To cook. Same build, the button is Prepare it. I tap it."),
  ("c", "n-L2", "Lunch cooking", "new", N + "I closed the cook after step 1. Now says Cooking now, step 1 of 4. The button is still Prepare it and opens that step."),
  ("d", "n-L3", "Lunch cooked", "new", N + "the job changed to To eat. The button is I ate it. I tap it."),
  ("e", "n-L4", "Lunch eaten", "new", N + "lunch moved to Eaten, with one time. Now is dinner: Pick a meal.")],
  ["All of it", "Prepare it, Close", "the 4 steps, Cooked", "I ate it"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1900")); agreeH = int(os.environ.get("AGREE_H", "700"))
W = max(t.X(5) - 90 + 40 + 36, 1986)
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement for Today by job, rows 5 to 7. To look at; no Go asked yet.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT381 " + tk["title"],
  "Drawn 16 December 2026 by the build chat, to look at. Pictures from the real app, main 0.4.16, on Sunday 15 November at 18:00 with a plan made for this board; the three ways are set into the page with the app's own rows and buttons. Kanban: Next.",
  W, end + 40, legend("Left: the request, the three ways, then Today by job. Right: as it is, the three ways, and rows 5 to 7: Today by job in three versions. Blue line: new."))
