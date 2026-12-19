# DT383, the Plate: the Plan block, one Add foods block, and a sheet that stays open.
# Cut out of the bigger DT383 on 19 December 2026 (Coach Milan 15:24 and 15:26: code what is approved, move the rest to a new ticket, DT385).
# Every picture is main 0.4.16 with only this ticket's changes set in: shotDT383.cjs with PLAIN=1, jobs r, a, p, t, q.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.16")
GN.CH["new"] = ("#2a72d9", "New")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT383", json.load(open(f"{HERE}/assetsDT383.json")), json.load(open(f"{HERE}/sizesDT383.json")))
tk = json.load(open(f"{HERE}/ticketDT383.json"))
N = "<b>New:</b> "
D16 = "D16. Every block that leads to another page is one component, on every screen. Its name is the page it leads to, in the word of the bottom menu: Plan, Recipe builder, Shopping list. By state, not by page: empty, it is one row, at least 60 high, a dashed border, corners 14, the tint: the name, one line saying what the step gives me, and one action point on the right. Filled, it is a card: what is in it now. A filled block whose only action is to change what is in it carries the pen at the top right, and the sheet behind the pen is where it is changed or undone; actions that lead somewhere else are words, at most two, in one row on the right. One picker per step: Plan it opens the same day and slot sheet from every page, and the sheet's title repeats the action point that opened it. A sheet with choices stays open after a tap: the chosen stripe shows the tint, a check on the left and a cross at its end, the cross or a second tap clears it, and Done, alone on its row on the right, closes the sheet. Empty states follow one rule on every page (Coach Milan, 19 December): the line says what I get, never what is missing; the action point is the first step that fills it, named by its verb, and it always works, so a block that needs something that is not there yet appears when it is there; each page has one main job, and that job is open and ready on first load with no extra tap (on the Plate, Add foods; in the Plan, the slots; in Recipes, the list), while every other block waits as a row; filled, the row becomes the card in the same place."
metric = table(["", "As it is, 0.4.16", "New"], [
  ["Blocks that hold the ways to add foods", "2: Your plate is empty, then Add foods", "1: Add foods"],
  ["Ways to add on the empty Plate, with a recipe of mine", "2 of 3: From My recipes is missing", "3 of 3"],
  ["What I see after a tap on a slot", "Nothing: the sheet has closed", "The stripe: tint, check, cross"],
  ["A note, a taste or a photo on an eaten meal, when I clear its slot or move it", "Deleted for good, and nothing says so", "Kept: in the bin for 30 days, or moved with the meal"],
  ["How I take a slot back", "A second tap on it, after opening the sheet again; nothing says so", "The cross on the stripe"]])
empties = table(["Block", "Empty, it shows", "Action point"], [
  ["On your plate (the Plate's main job)", "Your plate is empty. Add a food to see its PD and numbers. No buttons of its own", "None: Add foods is open below it"],
  ["Add foods (open on the empty Plate)", "Every way to add, the same with no food and with foods: Photo of a meal or a pack, From my past meals, From My recipes when I have any, the search, the list", "+ Add on a food"],
  ["Photo", "One row, as it is", "Add a photo"],
  ["Plan", "Pick a day and a time slot, and it counts there.", "Plan it"]])
model = table(["", "3.6", "3.7, written first"], [
  ["R9, one sentence", "Whether a plate counts, Meal and day says: a plate in no meal counts for nothing.", "Whether a plate counts, the Plan block says: Plan it picks a day and a time slot; a plate in no slot counts for nothing."]])
card = [
  ("What this is", "The first part of the Plate's rework, cut out to go live by itself. Coach Milan, 19 December, 15:24: this ticket is big; is it better to code what we approved already; if the first rows are independent we could go live with them. 15:26: then we can move the rest to the new ticket. The rest is DT385."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 19 December, going through the board row by row. 11:36: we have to define the empty state for the blocks that are shown as a placeholder and a call to action. 11:41: where the traffic is biggest and the purpose of the app lies, it is there on first load, with no extra tap. 11:58: the blocks Empty plate and Add foods differ in their calls to action; they switch from one block to the other. 15:03: it is not clear what happens after the tap on Dinner; unselecting works by a second tap, which is not visible. 15:07: that the sheet closes the moment I tap Dinner is already wrong; a user may tap by accident, and then what."),
  ("Problem", "Row 1, main 0.4.16. The ways to add foods stand in one block on the empty Plate and in another once a food is on, and From My recipes is missing on the empty Plate. The sheet closes at the tap on a slot, so I never see what my tap did, I cannot reach the two questions below, and a wrong tap is planned. The only way back is a second tap on the slot after opening the sheet again, and nothing says so. Found on 19 December while preparing the build: that second tap, and a tap on another slot, delete the note, the taste and the photo of a meal already eaten, for good."),
  ("Story", tk["story"]),
  ("2. The idea", ""),
  ("The Plan block", "The row Meal and day becomes the Plan block. Empty, it is one row: Plan, Pick a day and a time slot, and it counts there, and the action point Plan it. Filled, it is simple: the meal, its day and its time, and the pen, which opens the sheet again (3a, 3d)."),
  ("One Add foods block", "Add foods holds every way to add, with no food and with foods, in the same order. The block Your plate is empty only says what it is. Nothing changes its block after the first food (2a to 2c)."),
  ("The sheet stays open", "A tap on a slot marks its stripe: the tint, a small check on the left, a cross at its end. The cross, or a second tap, clears it. A tap on another slot moves the choice. Done, alone on its row on the right at the end, closes the sheet. The choice counts from the tap, as in 0.4.16, so Done only closes (3b, 3c, row 15)."),
  ("An eaten meal keeps what I added", "The cross takes an eaten meal out of my day too. A note, a taste or a photo on it is never lost: a tap on that slot, or on another slot that has passed, brings the meal back with them. Until then the meal waits in the bin for 30 days (row 17). No message and no new words: a box with a button under the stripe was drawn first; Coach Milan, 19 December, 18:21: weird."),
  ("From a slot in the Plan", "Its flow stays as it is in 0.4.16: the slot is an intention, the row says Goes into your plan, and Put it in today's dinner puts it there. Only the block's look and Add foods change (row 9). That the app plans by two rules is bug B185, a ticket of its own."),
  ("Empty states, one rule", empties),
  ("Design rule D16, written with this ticket", D16),
  ("3. Product model", model),
  ("Not in it", "The tag in the top bar, Save it to My recipes, the Steps card, Empty plate, Fit to my target and how a plate is stored: all as in 0.4.16. The Plan block on a recipe's page, the Shopping list block, Recipe builder and nothing filed by itself: DT385. The two rules of planning: B185. Fit to my target: DT384."),
  ("4. The metric", ""),
  ("Counted", metric),
]
t.card("See what my tap did, and find every way to add in one place", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.16", 4)
y = t.row(y, 1, "The Plate", "the ways to add change their block, and the sheet closes at the tap", [
  ("a", "a-1a", "The empty Plate", "now", "Photo of a meal or a pack and From my past meals stand in the block Your plate is empty. From My recipes is not offered, though I have recipes. Add foods has the search and the list. I tap + Add on Salmon, cooked."),
  ("b", "a-1b", "Salmon is on the plate", "now", "The two ways now stand in Add foods, further down, with From My recipes as a third. The row Meal and day says Choose a meal and a day. I tap its pen."),
  ("c", "a-1c", "Meal and day, the sheet", "now", "The days, the slots, then What is it? and What kind of moment? I tap Dinner."),
  ("d", "a-1d", "Planned", "now", "The sheet closed at the tap. I never saw Dinner marked, and I could not reach the two questions. A wrong tap is planned the same way. To take it back I open the sheet again and tap Dinner a second time; nothing says so.")],
  ["+ Add, Salmon", "The pen", "Dinner"])
y = t.band(y, "New: the Plan block, one Add foods block, and a sheet that stays open", 4)
y = t.row(y, 2, "The Plate", "Confirmed, 19 December 13:07. What this ticket leaves alone is as main has it: the tag, Save it to My recipes, Empty plate", [
  ("a", "n-2a", "The empty Plate", "new", N + "Add foods is open, the Plate's main job, and holds every way to add: a photo, a past meal, My recipes, the search, the list. Your plate is empty only says what it is. " + N + "the Plan block, an empty row. I tap + Add on Salmon, cooked."),
  ("b", "n-2b", "Salmon is on the plate", "new", "On your plate has its first food and its numbers. Add foods is the same block with the same ways in the same order; nothing has moved. I tap + Add on Rice, cooked."),
  ("c", "n-2c", "Salmon and Rice", "new", "Both foods are listed, and the name line suggests Salmon &amp; Rice. Add foods is still the same block. I tap its ✕."),
  ("d", "n-2d", "The Plate", "new", "On your plate is as in 0.4.16: the line under the name, the PD card, Fit to my target with its line, the foods, + Add foods, Empty plate, Save it to My recipes. " + N + "the Plan block, an empty row with its action point.")],
  ["+ Add, Salmon", "+ Add, Rice", "✕"])
y = t.row(y, 3, "The Plan block", "Confirmed, 19 December 15:18. A day and a time slot", [
  ("a", "n-3a", "The Plate", "new", N + "the empty Plan block: Pick a day and a time slot, and it counts there. I tap Plan it."),
  ("b", "n-3b", "Plan it, the sheet", "new", N + "the title says Plan it, and the line under it asks Which day and time slot? Done stands at the end, alone on the right. The days, the slots and the two questions are as they are. I tap Dinner, anywhere on its stripe."),
  ("c", "n-3c", "Dinner is chosen", "new", N + "the sheet stays open, so I see what my tap did: Dinner's stripe has the tint, a small check on the left and a cross at its end. A wrong tap is plain to see, and the cross takes it back. Behind the sheet the tag says In Plan: the choice counts from the tap. In 0.4.16 the sheet closed at this tap. I tap Done."),
  ("d", "n-3d", "A meal of Sunday's dinner", "new", N + "the Plan block is filled and stays simple: Dinner, its day and its time, and the pen, which opens the sheet again. The PD card is judged against dinner, and the tag says In Plan, as in 0.4.16.")],
  ["Plan it", "Dinner", "Done"])
y = t.row(y, 15, "A slot cleared again", "Confirmed, 19 December 15:18. I set the slot in the sheet, so I clear it in the sheet", [
  ("a", "n-15a", "Planned for dinner", "new", "The plate of 3d. I tap the pen of the Plan block."),
  ("b", "n-15b", "Plan it, the sheet", "new", "The sheet opens with Dinner chosen: the tint, the check, the cross. " + N + "I tap the cross. A tap on the stripe itself does the same."),
  ("c", "n-15c", "Nothing is chosen", "new", N + "the stripe is plain again and the sheet stays open, so I see it. I could pick another slot now. I tap Done."),
  ("d", "n-15d", "Not planned again", "new", "The Plan block is the empty row again, and the PD card says This plate. The plate and its foods are as they were. Dinner's slot in the Plan is open again. Nothing is deleted.")],
  ["The pen", "The cross", "Done"])
y = t.row(y, 17, "An eaten slot cleared, and back", "Confirmed, 19 December 19:09. A meal with a note and a photo", [
  ("a", "n-17a", "Plan it, the sheet", "new", "I ate this plate for Lunch, so it counts at 13:45. On the meal's page I added a note and a photo. The sheet shows Lunch chosen. I tap the cross. In 0.4.16 a second tap here deletes the note and the photo for good."),
  ("b", "n-17b", "Lunch is open again", "new", N + "only the stripe changes: plain, as in 15c. Nothing is lost: the meal waits in the bin for 30 days. Done leads to the Plate as in 15d. It was a wrong tap, so I tap Lunch again."),
  ("c", "n-17c", "Back as it was", "new", N + "Lunch is chosen again, eaten at 13:45, with the note and the photo. What I did here, I undo here.")],
  ["The cross", "Lunch"])
y = t.row(y, 9, "From a slot in the Plan", "Confirmed, 19 December 15:44. The flow stays as it is; only the block's look and Add foods change", [
  ("a", "n-9a", "The Plan", "same", "Three open slots. I tap Dinner, 20:00."),
  ("b", "n-9b", "Pick a meal", "same", "The sheet as it is: starters, and Create a new meal on the Plate at its end. I tap that."),
  ("c", "n-9c", "The Plate, for dinner", "new", N + "the Plan block is filled, with the line the row has today: Goes into your plan. " + N + "Add foods holds every way to add. The rest is as it is, the greyed Fit to my target too. I tap + Add on Salmon, cooked."),
  ("d", "n-9d", "Salmon is on the plate", "new", N + "the Plan block is filled, as in 9c, and Add foods is the one block. The rest is as in 0.4.16: Put it in today's dinner, at the end, puts the meal into the slot. Until that tap the Plan still shows the slot as open, and leaving the Plate drops the slot: that is bug B185, not changed here.")],
  ["Dinner, 20:00", "Create a new meal on the Plate", "+ Add, Salmon"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "3600")); agreeH = int(os.environ.get("AGREE_H", "2000"))
W = max(t.X(4) - 90 + 40 + 36, 1986)
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT383 " + tk["title"],
  "The Plate part of the ticket drawn on 18 and 19 December 2026, cut out on 19 December (Coach Milan 15:24 and 15:26) to go live by itself; the rest is DT385. Confirmed: row 2 on 19 December 13:07, rows 3 and 15 at 15:18, row 9 at 15:44, row 17 at 19:09. Every picture is main 0.4.16 with only this ticket's changes set in. The build spec is docs/to-build-dt383.md. Kanban: Next.",
  W, end + 40, legend("Left: the request, the idea, the product model, the metric. Right: as it is, then the new flows. Bottom: the criteria. Blue line: new."))
