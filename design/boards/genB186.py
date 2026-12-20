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
metric = table(["In the sheet Plan it", "0.4.17", "New"], [
  ["What a slot says of an eaten meal", "eaten", "Its picture, name and numbers"],
  ["Questions", "1: Replace it or Add as another dish", "0"],
  ["Taps to replace a meal", "2: the slot, Replace it", "2: the cross, the slot"],
  ["Taps that delete a meal I ate", "1: Replace it", "0"]])
model = table(["", "3.7", "The next version, written first"], [
  ["R9, two sentences added", "Says nothing on what a slot holds, or on a meal that leaves it", "Where I pick a day and a time slot, each slot shows the meal it holds, eaten or planned: a cross takes it out of the slot, and an open slot takes my plate. Eaten, planned and the slot are the state of a meal; changing them never deletes the meal, its note, taste or photo."]])
card = [
  ("What this is", "The sheet Plan it, and nothing else. Opened as a bug: Replace it in this sheet deletes a meal I ate for good."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 20 December. 09:48: show info about the slot rather than a block that asks. 10:21: this sheet should be simpler; X will remove it, and clicking on an empty one will select it; that's it."),
  ("Problem", "The sheet says Lunch is eaten, but not what it holds. I learn that only from a question, after my tap. Replace it then deletes the meal I ate, with its note, its taste and its photo."),
  ("Story", tk["story"]),
  ("2. The idea", ""),
  ("One card for a meal", "The sheet shows a slot with the same card as the Plan: picture, slot and time, name, numbers."),
  ("Two taps, nothing else", "The cross takes a meal out of its slot. A tap on an open slot puts my plate in. No question, no Undo, no pencil. If more is needed, users will tell us."),
  ("The meal stays stored", "A meal taken out only loses its slot. It keeps its foods, note, taste and photo."),
  ("3. Product model", model),
  ("Not in it", "Today: Undo and the question Did you eat it? are in B187. Finding a meal with no slot again: B188, later. A slot picked on an empty Plate: B185."),
  ("4. The metric", metric),
]
t.card("The sheet shows the slots; a cross and a tap", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.17", 5)
y = t.row(y, 1, "I replace the meal", "I ate Rice &amp; Chicken breast for Lunch and added a note", [
  ("a", "t1", "The Plate", "now", "Another plate is on my Plate: Skyr, Oats &amp; Banana. I tap Plan it."),
  ("b", "a", "Plan it, the sheet", "now", "Lunch says only eaten, not what it holds. I tap Lunch."),
  ("c", "b", "The question", "now", "Now the app asks: Lunch already holds Rice &amp; Chicken breast. I tap Replace it."),
  ("d", "c", "Replaced", "now", "The new meal is in. Rice &amp; Chicken breast and its note are gone for good, the bin is empty, and nothing says so. I tap the cross."),
  ("e", "d-old", "Lunch is empty", "now", "The new meal has left, and the old one is nowhere in the app.")],
  ["Plan it", "Lunch", "Replace it", "The cross"])
y = t.band(y, "New: the sheet shows the slots; a cross and a tap", 5)
y = t.row(y, 2, "I replace the meal", "Confirmed, 20 December 10:31. The same job as row 1: the cross, then a tap on the open slot", [
  ("a", "t1", "The Plate", "same", "Skyr, Oats &amp; Banana is on my Plate. I tap Plan it."),
  ("b", "t2", "Lunch holds a meal", "new", N + "every slot is the card of the Plan. Lunch holds Rice &amp; Chicken breast, eaten, with a cross. I tap the cross."),
  ("c", "t3", "Lunch is open", "new", N + "Rice &amp; Chicken breast has left Lunch. The slot is empty now and says Not eaten. I tap it."),
  ("d", "t4", "Lunch is selected", "new", N + "my plate stands in Lunch, blue with a tick. Its cross takes it out again. No question. I tap Done."),
  ("e", "t5", "The Plate", "same", "The sheet is closed. The Plan block says Lunch.")],
  ["Plan it", "The cross", "The open slot", "Done"])
y = t.row(y, 3, "A planned meal", "Confirmed, 20 December 10:31. The same cross, the same tap", [
  ("a", "t1", "The Plate", "same", "As 2a. I tap Plan it."),
  ("b", "t7", "Dinner holds a meal", "new", N + "Dinner holds Salmon &amp; Rice, planned. I tap its cross."),
  ("c", "t8", "Dinner is open", "new", N + "Salmon &amp; Rice has left Dinner. The slot says Nothing planned. I tap it."),
  ("d", "t9", "Dinner is selected", "new", N + "my plate is planned for Dinner. Done closes the sheet, as in 2e.")],
  ["Plan it", "The cross", "The open slot"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1500")); agreeH = int(os.environ.get("AGREE_H", "1100"))
W = t.X(5) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "B186 " + tk["title"],
  "Opened on 19 December 2026 at 21:49 (Coach Milan), redrawn on 20 December at 10:35. Every picture is the real app, main 0.4.17, with only what the notes call new set in. Checks: Full. Rows 2 and 3 confirmed on 20 December, 10:31. Kanban: Done. Built as 0.4.18, merged into main.",
  W, end + 40, legend("Left: the request, the idea, the product model, the metric. Right: as it is, then the new flows. Bottom: the criteria."))
