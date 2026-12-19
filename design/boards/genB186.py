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
  ["The cross, or a tap on another slot (DT383)", "Kept", "Kept"],
  ["Delete on the meal's page", "Bin, 30 days", "Bin, 30 days"],
  ["Replace it", "Gone for good", "Bin, 30 days; the cross brings it back"],
  ["Not after all", "Gone for good", "Bin, 30 days"],
  ["Undo, when I added something", "What I added is gone for good", "Bin, 30 days"]])
model = table(["", "3.7", "The next version, written first"], [
  ["R9, one sentence added", "Says nothing on a meal that leaves my day", "A meal I ate that leaves my day, by any way, is not lost: what is stored nowhere else waits in the bin for 30 days, with its note, taste and photo."]])
card = [
  ("What this is", "A bug on main 0.4.17, next in line. Coach Milan, 19 December, 21:49: yes, open the bug for Replace it and Later today and draw it. Later today is called Not after all in the app; see the details below."),
  ("1. The request", ""),
  ("Opportunity", "DT383 made one way safe: the cross on the slot of a meal I ate. His rule for every release: no release may delete, hide or overwrite what a person stored. Two other taps still do, and a third was found while testing them."),
  ("Problem", "Replace it, Not after all and Undo on Today delete the meal I ate, with its note, its taste and its photo, for good. Nothing says so, and the bin is empty. After Replace it and the cross, Lunch is empty: the old meal is not back, though a planned meal in the same place does come back."),
  ("Story", tk["story"]),
  ("2. The idea", ""),
  ("One rule", "A meal I ate that leaves my day goes to the bin whenever something in it is stored nowhere else. One rule for every way out, instead of one repair per button."),
  ("Undone where it was done", "After Replace it, the cross on the stripe brings the old meal back, as the cross does for a planned meal today (row 4)."),
  ("No new words, no message", "The screens stay as they are. What changes is what is kept, and what comes back. A box under the stripe was called weird on DT383, so none is proposed here."),
  ("3. Product model", model),
  ("Not in it", "A slot picked on an empty Plate that is not in the plan until the first food, and that the Plate should say so: B185. The bin's own page. Any new button."),
  ("4. The metric", metric),
]
t.card("What I ate is never lost by one tap", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.17", 4)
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
y = t.band(y, "New: what I ate is kept", 4)
y = t.row(y, 4, "Replace it, and back", "Confirmed, 20 December 00:04. The same taps as row 1", [
  ("a", "a", "Plan it, the sheet", "same", "As 1a. I tap Lunch."),
  ("b", "b", "Lunch holds a meal", "same", "As 1b. I tap Replace it."),
  ("c", "c", "Replaced", "new", N + "the screen looks the same, but the old meal waits in the bin with its note. Only the new meal counts. It was a wrong tap: I tap the cross."),
  ("d", "d-new", "The old meal is back", "new", N + "Lunch says eaten again: Rice &amp; Chicken breast is back as it was, with its note, and has left the bin. A tap on another slot moves the new meal there and brings the old one back too.")],
  ["Lunch", "Replace it", "The cross"])
y = t.row(y, 5, "Replaced, and I want it later", "Confirmed, 20 December 00:04. After Replace it and Done", [
  ("a", "e", "The Plan", "same", "Lunch holds the new meal, eaten, and only it counts. I open the menu."),
  ("b", "f", "The menu", "new", N + "the Bin says 1 meal, kept 30 days. I tap Bin."),
  ("c", "g", "The Bin", "new", N + "Rice &amp; Chicken breast, with its note. Restore puts it back at Lunch. The new meal is there too, so both count, as the bin works today.")],
  ["☰", "Bin"])
y = t.row(y, 6, "Not after all", "Confirmed, 20 December 00:04. The same taps as row 2", [
  ("a", "h", "Today, 14:25", "same", "As 2a. I tap Not after all."),
  ("b", "i2", "Noted, not counted", "new", N + "the screen looks the same: the meal no longer counts, and Lunch is open. The meal itself waits in the bin. I open the menu."),
  ("c", "f", "The menu", "new", N + "the Bin says 1 meal, kept 30 days. I tap Bin."),
  ("d", "j", "The Bin", "new", N + "Eggs &amp; Oats, with its note. Restore puts it back at Lunch, eaten.")],
  ["Not after all", "☰", "Bin"])
y = t.row(y, 7, "Undo on Today", "Confirmed, 20 December 00:04. It goes with the other two", [
  ("a", "l", "Eaten", "same", "As 3b: I tapped I ate it and added a note to the meal. I tap Undo."),
  ("b", "m2", "Planned again", "new", N + "the screen looks the same: the meal is planned again. The eaten one, with my note, waits in the bin. With nothing added, nothing goes there: the Plan holds its foods. I open the menu."),
  ("c", "f", "The menu", "new", N + "the Bin says 1 meal, kept 30 days. I tap Bin."),
  ("d", "o", "The Bin", "new", N + "Skyr &amp; Oats, with its note, for 30 days.")],
  ["Undo", "☰", "Bin"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "2600")); agreeH = int(os.environ.get("AGREE_H", "1250"))
W = max(t.X(4) - 90 + 40 + 36, 1986)
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "B186 " + tk["title"],
  "A bug, opened on 19 December 2026 at 21:49 (Coach Milan). Every picture is the real app, main 0.4.17, after the taps the notes name. 4d and the bin screens of rows 5 to 7 show the app in the state the new flow leaves: the meal back at Lunch, or in the bin. Rows 4 to 7 confirmed on 20 December, 00:04. Checks: Full. Kanban: Now, waits for the Go.",
  W, end + 40, legend("Left: the request, the idea, the product model, the metric. Right: as it is, then the new flows. Bottom: the criteria."))
