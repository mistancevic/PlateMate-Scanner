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
metric = table(["", "0.4.17", "New"], [
  ["Questions when the slot holds a meal", "1", "0"],
  ["Taps to replace a meal", "2: the slot, Replace it", "2: its cross, the slot"],
  ["Taps to add another dish", "2: the slot, Add as another dish", "1: the slot"],
  ["Taps that delete a meal I ate, or my note", "2: Replace it, Undo on Today", "0"]])
model = table(["", "3.7", "The next version, written first"], [
  ["R9, two sentences added", "Says nothing on what a slot holds, or on a meal that leaves it", "Where I pick a day and a time slot, each slot shows the meals it holds, eaten or planned, and I change them there: the pencil opens a meal, the cross takes it out of the slot. Eaten, planned and the slot are the state of a meal; changing them never deletes the meal, its note, taste or photo."]])
card = [
  ("What this is", "Opened as a bug: two taps delete a meal I ate, Replace it and Undo on Today. Replace it is now solved by design: the question goes."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 20 December, 09:48: rather show in the Plan, where the day and time slot is, info about the slot than a block that asks. If it is already populated, show it, and then we edit it with the pencil or with X."),
  ("Problem", "The sheet says Lunch is eaten, but not what it holds. I learn that only from a question, after my tap. Replace it then deletes the meal I ate, with its note, its taste and its photo, for good. Undo on Today deletes what I added after I ate."),
  ("Story", tk["story"]),
  ("2. The idea", ""),
  ("One card for a meal", "The sheet shows a meal with the same card as the Plan: picture, slot and time, name, what it counts. The stripes go. Coach Milan, 20 December, 10:04."),
  ("Show, do not ask", "Every meal in a slot is a card with a pencil and a cross. To replace: the cross on the old meal. To add another dish: just the tap (rows 3 and 5)."),
  ("Undone where it was done", "After the cross the card stays, grey, with Undo, as long as the sheet is open (row 4)."),
  ("It is one meal", "Eaten, planned and the slot are only its state. The meal stays, with its note, taste and photo (rows 3 and 8)."),
  ("3. Product model", model),
  ("Not in it", "Today's question and Not after all: B187. Finding a meal with no slot again: B188, later. A slot picked on an empty Plate: B185."),
  ("4. The metric", metric),
]
t.card("The slot shows it, so nothing has to ask", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.17", 5)
y = t.row(y, 1, "Replace it", "I ate Rice &amp; Chicken breast for Lunch and added a note", [
  ("a", "a", "Plan it, the sheet", "now", "Another plate is on the Plate now: Skyr, Oats &amp; Banana. Lunch is eaten. I tap Lunch."),
  ("b", "b", "Lunch holds a meal", "now", "The app asks: Lunch already holds Rice &amp; Chicken breast. I tap Replace it."),
  ("c", "c", "Replaced", "now", "The new meal is chosen. Rice &amp; Chicken breast and its note are gone for good, the bin is empty, and nothing says so. It was a wrong tap: I tap the cross."),
  ("d", "d-old", "Lunch is empty", "now", "Not eaten. The new meal has left, and the old one is not back. It is nowhere in the app.")],
  ["Lunch", "Replace it", "The cross"])
y = t.row(y, 2, "Undo on Today", "I ate Skyr &amp; Oats and added a note", [
  ("a", "k", "Today, 13:50", "now", "Skyr &amp; Oats is planned for Lunch. I tap I ate it. Then I open the meal, add a note and come back."),
  ("b", "l", "Eaten", "now", "Undo still stands on the row. I tap it."),
  ("c", "m", "Planned again", "now", "Right: the meal is planned again. Wrong: my note is gone for good, and the bin is empty.")],
  ["I ate it, then a note", "Undo"])
y = t.band(y, "New: the slot shows what it holds", 5)
y = t.row(y, 3, "I replace the meal", "The same job as row 1, without the question", [
  ("a", "s3a", "Plan it, the sheet", "new", N + "every slot is the card of the Plan. Lunch holds Rice &amp; Chicken breast, eaten. Where the Plan has an arrow, here are a pencil and a cross. I tap the cross."),
  ("b", "s3b", "Out of the slot", "new", N + "the meal has left Lunch and counts for nothing. It keeps its note. Its card stays grey with Undo while the sheet is open. I tap Lunch."),
  ("c", "s3c", "My plate is in", "new", N + "Lunch shows my plate, blue with a tick, and its own cross. No question. Undo is still there. I tap Done."),
  ("d", "s3d", "The Plan", "same", "Lunch holds Skyr, Oats &amp; Banana, and only it counts.")],
  ["The meal's cross", "Lunch", "Done, then Plan"])
y = t.row(y, 4, "It was a wrong cross", "Undone where it was done", [
  ("a", "s4a", "Out of the slot", "new", "As 3b. I tap Undo."),
  ("b", "s4b", "It is back", "new", N + "Rice &amp; Chicken breast is eaten at Lunch again, as it was, with its note, taste and photo.")],
  ["Undo"])
y = t.row(y, 5, "I ate both", "Another dish in the same slot: one tap", [
  ("a", "s5a", "Plan it, the sheet", "new", "As 3a. I tap the card itself, not the pencil or the cross."),
  ("b", "s5b", "Both are in", "new", N + "my plate is in Lunch, blue with a tick. Rice &amp; Chicken breast stays under it. Each card has its own cross. Nothing is asked. I tap Done."),
  ("c", "s5c", "The Plan", "same", "Lunch holds both meals, and both count.")],
  ["Lunch", "Done, then Plan"])
y = t.row(y, 6, "I change the meal that is there", "The pencil", [
  ("a", "s6a", "Plan it, the sheet", "new", "As 3a. I tap the pencil."),
  ("b", "s6b", "The meal's page", "new", N + "the page it has today, opened from here: Change it, Delete this meal. Back leads to the Plate, and my plate is as I left it.")],
  ["The pencil"])
y = t.row(y, 7, "A planned meal", "The same card, for a meal ahead", [
  ("a", "s7a", "Plan it, the sheet", "new", N + "Dinner holds Salmon &amp; Rice, planned: the same card, in the words Today uses for a planned meal. The pencil and the cross work as for an eaten one. I tap the card."),
  ("b", "s7b", "Both are planned", "new", N + "my plate is planned for Dinner, beside Salmon &amp; Rice. Nothing is asked. Done closes the sheet.")],
  ["Dinner"])
y = t.row(y, 8, "Undo on Today", "Was row 7. The meal is planned again and keeps what I added", [
  ("a", "l", "Eaten", "same", "As 2b: I tapped I ate it and added a taste and a note to the meal. I tap Undo."),
  ("b", "r7b", "Planned again", "new", N + "the screen looks as in 2c, but the meal keeps my taste and my note. A planned meal shows no note, as today. I tap I ate it."),
  ("c", "r7c", "Eaten again", "new", N + "the same meal, not a new one. I tap its row."),
  ("d", "r7d", "The meal's page", "same", "As it is. I tap Change it."),
  ("e", "r7e", "All is there", "new", N + "the taste and the note I added before Undo.")],
  ["Undo", "I ate it", "The row", "Change it"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1600")); agreeH = int(os.environ.get("AGREE_H", "1250"))
W = t.X(5) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "B186 " + tk["title"],
  "Opened on 19 December 2026 at 21:49 (Coach Milan), redrawn on 20 December at 10:15. Every picture is the real app, main 0.4.17, with only what the notes call new set in. Checks: Full. Kanban: Next, waits for his look, then the Go.",
  W, end + 40, legend("Left: the request, the idea, the product model, the metric. Right: as it is, then the new flows. Bottom: the criteria."))
