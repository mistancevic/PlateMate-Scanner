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
metric = table(["An eaten meal, after the tap", "0.4.17", "New"], [
  ["Replace it", "Gone for good", "Stored; the cross gives its slot back"],
  ["Undo", "What I added is gone for good", "Planned again, with all of it"]])
model = table(["", "3.7", "The next version, written first"], [
  ["R9, one sentence added", "Says nothing on a meal that leaves my day", "Eaten, planned and the slot are the state of a meal; changing them never deletes the meal, its note, taste or photo."]])
card = [
  ("What this is", "A bug on main 0.4.17, next in line. Two taps delete a meal I ate: Replace it and Undo on Today. Cut to these two on 20 December, 01:26 (Coach Milan: cut and draw)."),
  ("1. The request", ""),
  ("Opportunity", "His rule for every release: no release may delete, hide or overwrite what a person stored. These two taps do."),
  ("Problem", "Replace it deletes the meal I ate, and the cross does not bring it back. Undo deletes the note, the taste and the photo I added after I ate it. Nothing says so. It is rare, and the loss is for good."),
  ("Story", tk["story"]),
  ("2. The idea", ""),
  ("It is one meal", "Eaten, planned and the slot are only its state. Replace it takes its slot, Undo makes it planned again. The meal stays, with its note, taste and photo (rows 4 and 7). Coach Milan, 20 December, 00:08 and 01:10."),
  ("No screen changes", "No new word, no new button, no bin. What changes is what is kept."),
  ("3. Product model", model),
  ("Not in it", "Today's question and Not after all: B187, right after this. Finding a replaced meal again, and the cross of 0.4.17: B188, later. A slot picked on an empty Plate: B185."),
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
y = t.row(y, 3, "Undo on Today", "I ate Skyr &amp; Oats and added a note", [
  ("a", "k", "Today, 13:50", "now", "Skyr &amp; Oats is planned for Lunch. I tap I ate it. Then I open the meal, add a note and come back."),
  ("b", "l", "Eaten", "now", "Undo still stands on the row. I tap it."),
  ("c", "m", "Planned again", "now", "Right: the meal is planned again. Wrong: my note is gone for good, and the bin is empty.")],
  ["I ate it, then a note", "Undo"])
y = t.band(y, "New: what I ate is kept", 5)
y = t.row(y, 4, "Replace it, and back", "The same taps as row 1", [
  ("a", "a", "Plan it, the sheet", "same", "As 1a. I tap Lunch."),
  ("b", "b", "Lunch holds a meal", "same", "As 1b. I tap Replace it."),
  ("c", "c", "Replaced", "new", N + "the screen looks the same, but the old meal only lost its slot. It keeps its note and counts for nothing. Only the new meal counts. It was a wrong tap: I tap the cross."),
  ("d", "d-new", "The old meal is back", "new", N + "Lunch says eaten again: Rice &amp; Chicken breast has its slot back, with its note. A tap on another slot moves the new meal there and gives the old one its slot back too.")],
  ["Lunch", "Replace it", "The cross"])
y = t.row(y, 7, "Undo on Today", "The meal is planned again and keeps what I added", [
  ("a", "l", "Eaten", "same", "As 3b: I tapped I ate it and added a taste and a note to the meal. I tap Undo."),
  ("b", "r7b", "Planned again", "new", N + "the screen looks as in 3c, but the meal keeps my taste and my note. A planned meal shows no note, as today. I tap I ate it."),
  ("c", "r7c", "Eaten again", "new", N + "the same meal, not a new one. I tap its row."),
  ("d", "r7d", "The meal's page", "same", "As it is. I tap Change it."),
  ("e", "r7e", "All is there", "new", N + "the taste and the note I added before Undo.")],
  ["Undo", "I ate it", "The row", "Change it"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1600")); agreeH = int(os.environ.get("AGREE_H", "1000"))
W = t.X(5) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "B186 " + tk["title"],
  "A bug, opened on 19 December 2026 at 21:49 (Coach Milan), cut on 20 December at 01:26; the row numbers stayed. Every picture is the real app, main 0.4.17, after the taps the notes name; 4d and 7c to 7e show it in the state the new flow leaves. Checks: Full. Kanban: Next, waits for his look, then the Go.",
  W, end + 40, legend("Left: the request, the idea, the product model, the metric. Right: as it is, then the new flows. Bottom: the criteria."))
