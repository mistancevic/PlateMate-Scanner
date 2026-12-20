# B187: Today by the clock (redrawn 20 December 2026 after 15:10). Pictures: shotB187.cjs on main 0.4.18.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.18")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("B187", json.load(open(f"{HERE}/assetsB187.json")), json.load(open(f"{HERE}/sizesB187.json")))
tk = json.load(open(f"{HERE}/ticketB187.json"))
N = "<b>New:</b> "
metric = table(["A day with three meals, eaten as planned", "0.4.18", "New"], [
  ["Taps to say I ate it", "3", "0"],
  ["Different answers about eating", "6: I ate it, Not yet, Not after all, Undo, I skipped it, I ate something else", "1: the cross"],
  ["Taps that delete a meal or a note", "2: Not after all, Undo", "0"]])
model = table(["", "3.8", "The next version, written first"], [
  ["R9, how a meal counts", "A planned meal never counts against the day; only intake does. A meal ahead is planned and counts for nothing until I ate it, in the Plan or on Today; a planned meal whose time passes stays planned and waits, it never counts by itself.", "The clock decides. A meal in a slot ahead is planned and counts for nothing yet. Once the slot's time has passed, the meal counts as eaten, as planned, and nothing is asked. What I did not eat I take out with the cross. The day is calculated each time it is shown: what stands in the slots that have passed is what I ate, and the rest of the target is what is left."],
  ["The Plate, the word", "A meal ahead is planned and counts only once I ate it (R9)", "A meal ahead is planned and counts once its time has passed (R9)"]])
card = [
  ("What this is", "Today with one rule and one cross. It also ends the bug that opened this ticket."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 20 December, 15:07: it has to be simple. We put X in the block. If that stays as is, it was as planned, eaten. If not, click on X, and it is gone. 15:10: we can make a math; it depends what time it is."),
  ("Problem", "I planned my day and ate it. The app still says 0 kcal until I tap I ate it three times. It has six different answers about eating, and two of them delete a meal or a note for good."),
  ("Story", tk["story"]),
  ("2. The idea", ""),
  ("The clock counts", "Before its time a meal is planned. After its time it counts. The app calculates this each time I look (row 3)."),
  ("One cross", "Not eaten: the cross takes it out, the numbers fall, the slot is open. The meal stays stored (row 4)."),
  ("As planned, not Eaten", "A meal nobody touched says As planned. So I, and the coach, can tell what was counted by the clock. New word, for your look."),
  ("3. Product model", model),
  ("Not in it", "A dish cooked in no slot. The order and groups of Today: DT381. The page a tap on a meal opens: DT386. Finding a meal I took out again: B188."),
  ("4. The metric", metric),
]
t.card("Today counts by the clock, and I only tap the exception", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.18", 5)
y = t.row(y, 1, "I cook a meal that counts already: the bug", "13:50. I put Eggs &amp; Oats in Lunch, 13:45, so it counts at once", [
  ("a", "a", "The Plate", "now", "The plate is in Lunch, and 13:45 has passed: it counts, 381 kcal. I tap Prepare it."),
  ("b", "b", "The cook, its last screen", "now", "The line says: it waits, tap I ate it when you have eaten. But it counts already. I tap Cooked."),
  ("c", "c", "Today, 13:50", "now", "381 kcal count, and the row says Cooked, ready to eat, with I ate it. Both cannot be true."),
  ("d", "d", "Today, 14:25", "now", "Today asks and says Nothing is logged until you say, under 381 kcal. I tap Not after all."),
  ("e", "e", "The meal is gone", "now", "The meal and a note on it are deleted for good. The bin is empty.")],
  ["Prepare it, the steps", "Cooked", "35 minutes later", "Not after all"])
y = t.row(y, 2, "A day as planned", "Three meals planned in the morning", [
  ("a", "w-a", "Today, 13:00", "now", "I had breakfast as planned at 07:30. The app says 0 kcal."),
  ("b", "w-b", "Today, 14:25", "now", "I had lunch too. Still 0 kcal. I tap I ate it."),
  ("c", "w-c", "Eaten at 14:25", "now", "Lunch counts now, with the time of my tap. Breakfast and dinner still ask. Undo would delete what I add to the meal."),
  ("d", "y-a", "The Plan, the next day", "now", "A day I did not tap: three questions for each meal.")],
  ["Lunch time passes", "I ate it", "Nobody tapped"])
y = t.band(y, "New: the clock counts, and a cross takes out what I did not eat", 5)
y = t.row(y, 3, "A day as planned", "The same day as row 2. I tap nothing", [
  ("a", "t-a", "Today, 13:00", "new", N + "07:30 has passed, so breakfast counts: 458 kcal. Lunch and dinner are ahead: Planned. Every meal has a cross, and there is no other button."),
  ("b", "t-b", "Today, 14:25", "new", N + "13:45 has passed, so lunch counts too: 915 of 2,200 kcal. What is left is the rest."),
  ("c", "t-c", "Today, 20:30", "new", N + "dinner counts. The day is done, and I tapped nothing.")],
  ["Lunch time passes", "Dinner time passes"])
y = t.row(y, 4, "I did not eat it", "14:25", [
  ("a", "x-a", "Today", "new", N + "I did not have lunch. I tap its cross."),
  ("b", "x-c", "Lunch is open", "new", N + "458 kcal less, and the slot says Pick a meal, as an open slot does now. The meal stays stored with its note, taste and photo. I will not have dinner at home, so I tap that cross too."),
  ("c", "x-d", "Dinner is open", "new", N + "the same cross before its time. The numbers stay, because dinner did not count yet.")],
  ["The cross on Lunch", "The cross on Dinner"])
y = t.row(y, 5, "I cook a meal that counts already", "The same taps as row 1", [
  ("a", "a", "The Plate", "same", "As 1a. I tap Prepare it."),
  ("b", "n-b", "The cook, its last screen", "new", N + "the line about waiting and I ate it is not there. I tap Cooked."),
  ("c", "n-c", "Today, 13:52", "new", N + "Lunch counts and says so. It says Eaten, because I put this plate in myself. A photo from the cook is on the meal."),
  ("d", "n-d", "Today, 14:25", "new", N + "nothing is asked. If I did not eat it: the cross.")],
  ["Prepare it, the steps", "Cooked", "35 minutes later"])
y = t.row(y, 6, "The Plan", "The Plan's own card and its own open slot, on every day", [
  ("a", "z-t", "The Plan, today, 14:25", "new", N + "the card of an eaten meal, as the Plan has it. It says As planned, and the cross stands in the place of the arrow. Dinner is ahead: no change. I tap Sat 14."),
  ("b", "z-a", "A day gone by", "new", N + "a day gone by shows the same cards, in place of nine buttons (2d). It counts as planned: 1,614 kcal. I had no dinner, so I tap its cross."),
  ("c", "z-b", "Dinner is open", "new", N + "915 kcal. The open slot is the one the Plan has: Pick a meal. Nothing added, Add what you ate and I skipped it go. A tap opens Pick a meal, as on any other day.")],
  ["Sat 14", "The cross on Dinner"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1600")); agreeH = int(os.environ.get("AGREE_H", "1200"))
W = t.X(5) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "B187 " + tk["title"],
  "Opened on 20 December 2026 at 00:04 (Coach Milan), redrawn the same day after 15:07 and 15:10. Every picture is the real app, main 0.4.18. In the new ones the numbers are the app's own; the cross and As planned are drawn in. Checks: Full. Kanban: Done. Built as 0.4.19, merged into main.",
  W, end + 40, legend("Left: the request, the idea, the product model, the metric. Right: as it is, then the new flows. Bottom: the criteria."))
