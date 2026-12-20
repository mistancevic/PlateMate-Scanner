# B186: an eaten meal that leaves my day is never lost. Pictures: shotB186.cjs on main 0.4.17, nothing drawn in but the marks.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.17")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("B186", json.load(open(f"{HERE}/assetsB186.json")), json.load(open(f"{HERE}/sizesB186.json")))
tk = json.load(open(f"{HERE}/ticketB186.json"))
N = "<b>New:</b> "
metric = table(["Ways an eaten meal leaves my day", "0.4.17", "New"], [
  ["The cross (DT383)", "Bin, 30 days; a tap brings it back", "Only the slot goes; a tap gives it back"],
  ["Delete on the meal's page", "Bin, 30 days", "Bin, 30 days"],
  ["Replace it", "Gone for good", "Only the slot goes; the cross gives it back"],
  ["Not after all", "Gone for good", "Stays in its slot, planned, with all of it"],
  ["Undo", "What I added is gone for good", "Stays planned, with all of it"],
  ["I empty the slot of that planned meal", "Nothing left to lose: it was gone already", "Only the slot goes; the meal keeps all of it"]])
model = table(["", "3.7", "The next version, written first"], [
  ["R9, two sentences added", "Says nothing on a meal that leaves my day", "Eaten, planned and the slot are the state of a meal; changing them never deletes the meal, its note, taste or photo. Only Delete puts a meal in the bin."]])
card = [
  ("What this is", "A bug on main 0.4.17, next in line. Coach Milan, 19 December, 21:49: yes, open the bug for Replace it and Later today and draw it. Later today is called Not after all in the app; see the details below."),
  ("1. The request", ""),
  ("Opportunity", "DT383 made one way safe: the cross on the slot of a meal I ate. His rule for every release: no release may delete, hide or overwrite what a person stored. Two other taps still do, and a third was found while testing them."),
  ("Problem", "Replace it, Not after all and Undo on Today delete the meal I ate, with its note, its taste and its photo, for good. Nothing says so, and the bin is empty. After Replace it and the cross, Lunch is empty: the old meal is not back, though a planned meal in the same place does come back."),
  ("Story", tk["story"]),
  ("2. The idea", ""),
  ("It is one meal", "Eaten or planned is only its status. Undo and Not after all change the status; the meal stays in its slot with its note, taste and photo (rows 6 and 7). Asked by Coach Milan, 20 December, 00:08; the first drawing sent it to the bin."),
  ("The slot is a status too", "Replace it, the cross and emptying Lunch take away the slot, not the meal (rows 4, 8 and 9). Coach Milan, 20 December, 01:10 and 01:19."),
  ("A meal with no slot has a place", "From my past meals, where the meals I ate are today (row 5)."),
  ("The bin", "For Delete alone."),
  ("Undone where it was done", "After Replace it, the cross on the stripe gives the old meal its slot back, as the cross does for a planned meal today (row 4)."),
  ("No new words, no message", "Two screens change: after Not after all the meal stays at Lunch (6b), and my past meals list a meal with no slot (5b). The rest looks as it does; what changes is what is kept. A box under the stripe was called weird on DT383, so none is proposed here."),
  ("3. Product model", model),
  ("Not in it", "A slot picked on an empty Plate that is not in the plan until the first food, and that the Plate should say so: B185. The bin's own page. Any new button."),
  ("4. The metric", metric),
]
t.card("What I ate is never lost by one tap", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.17", 5)
y = t.row(y, 1, "Replace it", "I ate Rice &amp; Chicken breast for Lunch and added a note", [
  ("a", "a", "Plan it, the sheet", "now", "Another plate is on the Plate now: Skyr, Oats &amp; Banana. Lunch is eaten. I tap Lunch."),
  ("b", "b", "Lunch holds a meal", "now", "The app asks: Lunch already holds Rice &amp; Chicken breast. I tap Replace it."),
  ("c", "c", "Replaced", "now", "The new meal is chosen. Rice &amp; Chicken breast and its note are gone for good, the bin is empty, and nothing says so. It was a wrong tap: I tap the cross."),
  ("d", "d-old", "Lunch is empty", "now", "Not eaten. The new meal has left, and the old one is not back. It is nowhere in the app.")],
  ["Lunch", "Replace it", "The cross"])
y = t.row(y, 2, "Not after all", "I planned and cooked Eggs &amp; Oats for Lunch and added a note", [
  ("a", "h", "Today, 14:25", "now", "Half an hour after the meal's time Chef Mealan asks: Did you eat your Eggs &amp; Oats? The meal counts already. I tap Not after all."),
  ("b", "i", "Noted, not counted", "now", "Right: the meal no longer counts, and Lunch is open. Wrong: the meal and my note are gone for good, and the bin is empty.")],
  ["Not after all"])
y = t.row(y, 3, "Undo on Today", "Found while testing rows 1 and 2; not in your words", [
  ("a", "k", "Today, 13:50", "now", "Skyr &amp; Oats is planned for Lunch. I tap I ate it. Then I open the meal, add a note and come back."),
  ("b", "l", "Eaten", "now", "Undo still stands on the row. I tap it."),
  ("c", "m", "Planned again", "now", "Right: the meal is planned again. Wrong: my note is gone for good, and the bin is empty.")],
  ["I ate it, then a note", "Undo"])
y = t.band(y, "New: what I ate is kept", 5)
y = t.row(y, 4, "Replace it, and back", "The same taps and screens as confirmed on 20 December 00:04. New since: no bin", [
  ("a", "a", "Plan it, the sheet", "same", "As 1a. I tap Lunch."),
  ("b", "b", "Lunch holds a meal", "same", "As 1b. I tap Replace it."),
  ("c", "c", "Replaced", "new", N + "the screen looks the same, but the old meal only lost its slot. It keeps its note and counts for nothing. Only the new meal counts. It was a wrong tap: I tap the cross."),
  ("d", "d-new", "The old meal is back", "new", N + "Lunch says eaten again: Rice &amp; Chicken breast has its slot back, with its note. A tap on another slot moves the new meal there and gives the old one its slot back too.")],
  ["Lunch", "Replace it", "The cross"])
y = t.row(y, 5, "Replaced, and I want it later", "Redrawn, 20 December. No bin: the meal is with my past meals", [
  ("a", "r5a", "The Plate, later", "same", "Lunch holds Skyr, Oats &amp; Banana. The Plate is empty. I tap From my past meals."),
  ("b", "r5b", "My past meals", "new", N + "Rice &amp; Chicken breast is there, though it has no slot any more. In 0.4.17 Replace it deleted it, so it was not in this list. I tap it."),
  ("c", "r5c", "Its foods", "same", "As it is. I tap Select all, then Add 2 foods."),
  ("d", "r5d", "The same meal", "new", N + "with all its foods on an empty Plate it is that meal again, not a copy. Plan it gives it a slot, and once eaten it shows my note and my taste. The Plate itself shows no note, as today.")],
  ["From my past meals", "The row", "Add 2 foods"])
y = t.row(y, 6, "Not after all", "Redrawn, 20 December 00:59. The meal stays in its slot and keeps what I added", [
  ("a", "h", "Today, 14:25", "same", "As 2a. I tap Not after all."),
  ("b", "r6b", "Planned again", "new", N + "the meal no longer counts and stays at Lunch, planned, with my note. In 0.4.17 Lunch is empty here (2b), though a meal planned before its time already stays. Later I did eat it: I tap I ate it."),
  ("c", "r6c", "Eaten", "new", N + "it counts again, from 14:25. It is the same meal. I tap its row."),
  ("d", "r6d", "The meal's page", "same", "As it is. I tap Change it."),
  ("e", "r6e", "All is there", "new", N + "my taste and my note are still on the meal, and a photo would be too. The bin was not used.")],
  ["Not after all", "I ate it", "The row", "Change it"])
y = t.row(y, 7, "Undo on Today", "Redrawn, 20 December 00:59. The meal is planned again and keeps what I added", [
  ("a", "l", "Eaten", "same", "As 3b: I tapped I ate it and added a taste and a note to the meal. I tap Undo."),
  ("b", "r7b", "Planned again", "new", N + "the screen looks as in 3c, but the meal keeps my taste and my note. A planned meal shows no note, as today. I tap I ate it."),
  ("c", "r7c", "Eaten again", "new", N + "the same meal, not a new one. I tap its row."),
  ("d", "r7d", "The meal's page", "same", "As it is. I tap Change it."),
  ("e", "r7e", "All is there", "new", N + "the taste and the note I added before Undo.")],
  ["Undo", "I ate it", "The row", "Change it"])
y = t.row(y, 8, "I empty its slot", "Redrawn, 20 December 01:11. The slot goes, the meal stays; no bin", [
  ("a", "r8a", "The Plan", "same", "Skyr &amp; Oats is planned again after Undo (7b), with my note. I swipe its row to the right, to empty Lunch. Swap does the same for what follows."),
  ("b", "r8b", "Lunch is open", "new", N + "the screen looks as in 0.4.17. Only the slot is taken away: the meal keeps my note and my taste, stands in no slot and counts for nothing. Nothing goes to the bin. I find it in From my past meals, as in row 5.")],
  ["Swipe to the right"])
y = t.row(y, 9, "The cross of 0.4.17", "New: the built way over the bin goes (DT383, row 17). The screens stay", [
  ("a", "c", "Plan it, the sheet", "same", "I ate this plate for Lunch and added a note on its page. Lunch is chosen. I tap the cross."),
  ("b", "d-old", "Lunch is open", "new", N + "the screen looks as in 0.4.17. There the meal goes to the bin. Now it only lost its slot and keeps my note. A tap on Lunch gives the slot back, as today.")],
  ["The cross"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "2600")); agreeH = int(os.environ.get("AGREE_H", "1450"))
W = t.X(5) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "B186 " + tk["title"],
  "A bug, opened on 19 December 2026 at 21:49 (Coach Milan). Every picture is the real app, main 0.4.17, after the taps the notes name. Where 0.4.17 does not get there by that tap (4d, 5b to 5d, 6b to 6e, 7c to 7e), it is the same app in the state the new flow leaves. Every new row follows one rule since 20 December, 01:30: the meal stays, only its state changes; no bin. Checks: Full. Kanban: Next, waits for his look, then the Go.",
  W, end + 40, legend("Left: the request, the idea, the product model, the metric. Right: as it is, then the new flows. Bottom: the criteria."))
