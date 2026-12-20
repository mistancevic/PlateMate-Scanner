# B187: Today does not ask about a meal that counts already. Pictures: shotB187.cjs on main 0.4.17.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.17")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("B187", json.load(open(f"{HERE}/assetsB187.json")), json.load(open(f"{HERE}/sizesB187.json")))
tk = json.load(open(f"{HERE}/ticketB187.json"))
N = "<b>New:</b> "
metric = table(["A cooked meal that counts already", "0.4.17", "New"], [
  ["Questions and buttons about eating it", "4: I ate it, then Not after all, Not yet, I ate it", "0"],
  ["Taps that delete it, or my note, without saying so", "2: Not after all, Undo", "0"]])
card = [
  ("What this is", "A bug on main 0.4.17, a small ticket of its own (Coach Milan, 20 December, 00:04). It comes right after B186."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 20 December, 01:25: what does it mean, Not after all, and these three buttons?"),
  ("Problem", "A plate I put in a slot that has passed counts as eaten at once. When I cook it, Today still says ready to eat, asks Did you eat it?, and says Nothing is logged until you say. All of that is wrong for this meal. And Not after all then deletes it for good. Undo on Today deletes the note, the taste and the photo I added after I ate it."),
  ("Story", tk["story"]),
  ("2. The idea", ""),
  ("Ask only what the app does not know", "The meal counts, so Today shows it as eaten. No question, so there is no Not after all that could delete it (row 3)."),
  ("The question stays where it is right", "A meal planned before its time does not count until I say so. There nothing changes (row 4)."),
  ("Undo keeps the meal", "Undo on Today makes the meal planned again. It is the same meal, with its note, taste and photo (row 5)."),
  ("3. Product model", "No change. It builds on R9 as B186 writes it (changing the state of a meal never deletes it), and on: a meal whose time has passed is eaten at that meal's time and counts toward my day; a meal ahead is planned and counts only once I ate it."),
  ("Not in it", "The words of the three buttons. The sheet Plan it: B186."),
  ("4. The metric", metric),
]
t.card("Today does not ask what it counts, and loses nothing", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.17", 5)
y = t.row(y, 1, "I cook a meal that counts already", "13:50. I put Eggs &amp; Oats in Lunch, 13:45, so it counts at once", [
  ("a", "a", "The Plate", "now", "The plate is in Lunch, and 13:45 has passed: it counts as eaten, 381 kcal. I want to cook it now and tap Prepare it."),
  ("b", "b", "The cook, its last screen", "now", "The line under the button says: It waits on every page, tap I ate it when you have eaten. But the meal counts already. I tap Cooked."),
  ("c", "c", "Today, 13:50", "now", "381 kcal count, and the row says Cooked, ready to eat, with I ate it. Both cannot be true."),
  ("d", "d", "Today, 14:25", "now", "Now Today asks: Did you eat your Eggs &amp; Oats? Nothing is logged until you say. But 381 kcal are logged. I tap Not after all."),
  ("e", "e", "The meal is gone", "now", "Lunch is empty. The meal and a note on it are deleted for good, and the bin is empty.")],
  ["Prepare it, the steps", "Cooked", "35 minutes later", "Not after all"])
y = t.row(y, 2, "Undo on Today", "I ate Skyr &amp; Oats and added a note", [
  ("a", "k", "Today, 13:50", "now", "Skyr &amp; Oats is planned for Lunch. I tap I ate it. Then I open the meal, add a note and come back."),
  ("b", "l", "Eaten", "now", "Undo still stands on the row. I tap it."),
  ("c", "m", "Planned again", "now", "Right: the meal is planned again. Wrong: my note is gone for good, and the bin is empty.")],
  ["I ate it, then a note", "Undo"])
y = t.band(y, "New: no question about a meal that counts, and Undo keeps the meal", 5)
y = t.row(y, 3, "I cook a meal that counts already", "The same taps as row 1", [
  ("a", "a", "The Plate", "same", "As 1a. I tap Prepare it."),
  ("b", "n-b", "The cook, its last screen", "new", N + "the line about waiting and I ate it is not there. The rest is as it is. I tap Cooked."),
  ("c", "n-c", "Today, 13:50", "new", N + "Lunch is eaten, at 13:45, as it counts. No I ate it. A photo from the cook and my answer are on the meal."),
  ("d", "n-d", "Today, 14:25", "new", N + "nothing is asked, so nothing can be deleted by it. If I did not eat it: the pen and the cross on the Plate, or Delete on the meal's page, as today.")],
  ["Prepare it, the steps", "Cooked", "35 minutes later"])
y = t.row(y, 4, "I cook a meal that does not count yet", "No change: planned at 13:30 for Lunch, 13:45", [
  ("a", "p-a", "Today, 13:30", "same", "I planned it before its time and cooked it. 0 kcal count. The row says Cooked, ready to eat, with I ate it. That is right."),
  ("b", "p-b", "Today, 14:25", "same", "The question is right here, and so is its line: nothing is logged until I say. Not after all: I will not eat it. Not yet: later, do not ask again today. I ate it: it counts.")],
  ["55 minutes later"])
y = t.row(y, 5, "Undo on Today", "Moved here from B186, as drawn. The meal is planned again and keeps what I added", [
  ("a", "l", "Eaten", "same", "As 2b: I tapped I ate it and added a taste and a note to the meal. I tap Undo."),
  ("b", "r7b", "Planned again", "new", N + "the screen looks as in 2c, but the meal keeps my taste and my note. A planned meal shows no note, as today. I tap I ate it."),
  ("c", "r7c", "Eaten again", "new", N + "the same meal, not a new one. I tap its row."),
  ("d", "r7d", "The meal's page", "same", "As it is. I tap Change it."),
  ("e", "r7e", "All is there", "new", N + "the taste and the note I added before Undo.")],
  ["Undo", "I ate it", "The row", "Change it"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1600")); agreeH = int(os.environ.get("AGREE_H", "880"))
W = t.X(5) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "B187 " + tk["title"],
  "A bug, opened on 20 December 2026 at 00:04 (Coach Milan), drawn at 01:45. Every picture is the real app, main 0.4.17. 3c and 3d show it after I ate it, which is the state the new flow leaves at Cooked; in 3b one line is taken out. Rows 2 and 5 came from B186 on 20 December, 10:21. Checks: Full. Kanban: Next, after B186.",
  W, end + 40, legend("Left: the request, the idea, the product model, the metric. Right: as it is, then the new flows. Bottom: the criteria."))
