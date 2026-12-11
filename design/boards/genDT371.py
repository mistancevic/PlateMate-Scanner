# DT371, slice B of the redesign: the Plate saves by itself (build chat, 11 December 2026; the Navigator's note
# claude/chef-mealan-navigator-to-build-slices-a-to-d.md, board P6). Pictures from shotDT371.cjs, and P6.1e of the Navigator.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from genNavTicket import T, table, legend, write
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT371", json.load(open(f"{HERE}/assetsDT371.json")), json.load(open(f"{HERE}/sizesDT371.json")))
tk = json.load(open(f"{HERE}/ticketDT371.json"))
N = "<b>New:</b> "
metric = table(["I ate this for lunch, two foods", "As it is, 0.4.2", "New"], [
  ["Taps after the last food", "4: pencil, Lunch, ✕, Eat it; then I ate it on Today", "2: pencil, Lunch"],
  ["Finish buttons on the Plate", "Eat it, Save changes, and the end's words", "0"],
  ["Words about eating on the Plate", "3: Eat it, I ate it, eaten", "0"],
  ["Places that keep eaten or not", "2: the Plate and Today", "1: the Plan"],
  ["The time of the lunch in my day", "18:00, when I tapped", "13:45, the lunch's time"],
  ["Screens to take a plate out of its meal", "the sheet's row No meal selected", "the same sheet: Lunch again"]])
card = [
  ("What this is", "Slice B of the redesign, drawn by the Navigator chat on P6 (the Plate saves by itself). Second of four: A (DT370) gives the Chef button, B changes how the Plate finishes, C (DT372) its empty state and adding, D (DT373) Today. It builds on the product model block on DT370's board (R9: the tag, eaten)."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan's own look at the Navigator's scenario 1, 7 and 8 December 2026. The job: put the meal I ate on the Plate and say which meal it was. What stood in the way: too many steps. After the last food: the pencil, Lunch, ✕, Eat it, and I ate it again on Today (F4); the lunch logged at 18:00, not 13:45 (F5). Why now: the Plate is the Chef's tool for a meal (DT370), with one job."),
  ("Problem", "The Plate asks me twice whether I ate, in two places, and logs the meal at the time I tap. A Save button and the words Eat it and I ate it sit on a builder whose job is to say what the meal is and where it goes."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "7 December 2026, 14:20: Save as the button in the menu line is ridiculously bad UX. Rather to have Draft switching to Saved and vice versa once something is done. 14:31, on a passed meal counting as eaten at once: Agree. 14:54: Eaten or not I would keep in the plan. Plate, meal, and builders should be clean on the purpose and the job. 8 December, 09:11: In Plan. 15:55: That is wrong UX. We are fixing the fix. What is the purpose of this popup? To set a meal. 16:33: If I can do something in one place it would be good that I can undo it there."),
  ("2. The solution and the decision", ""),
  ("Now, main 0.4.2", "The pencil opens the days, the meals and two questions inline; a meal stays open until ✕. The tag Draft, then Saved. Eat it pinned at the bottom; I ate it on Today; eaten at the time of the tap."),
  ("Proposed", "No Save and no word about eating on the Plate. The tag says Draft or In Plan and switches by itself. The pencil opens a sheet with the days and the meals; a meal is the last tap. A passed meal is eaten at its own time, a meal ahead is planned; the Plan keeps which. The same meal tapped again takes the plate out."),
  ("Looked at, not chosen", "Save in the top bar (P5): bad UX, his word 14:20. Eaten and Not eaten on the Plate: the Plan keeps it (14:54). A line In your plan, See it there: a call to action shrunk into a link (15:01). Take it out of Lunch as a button: fixing the fix (8 December, 15:55)."),
  ("Decision", "Board P6, 7 December 2026 14:55 and 15:02, 8 December 09:11 (In Plan) and 16:34 (Lunch again). Passed to the build chat on 11 December, 08:13."),
  ("Still to decide, with the Go", "1. A planned meal whose time passes with nothing done: it waits for I ate it (drawn so), or the Plan asks.<br>2. Where I skipped it sits: inside the meal once opened in the Plan, as in 0.4.2 (proposed).<br>3. Prepare it on a recipe plate: P6 starts it from the meal in the Plan or on Today, not from the builder. Proposed: it leaves the Plate with this slice.<br>4. DT369 (F2): withdrawn with this Go (proposed)."),
  ("3. Product model", ""),
  ("Builds on", "The block on DT370's board, model 3.0: R9, the tag (Draft or In Plan, no Save) and R9, eaten (the Plate has no button for eating; the Plan keeps eaten or not; a passed meal is eaten at its time). No line of its own."),
  ("4. The metric", ""),
  ("Counted on the screens", metric),
  ("Target", "No finish button and no word about eating on the Plate; one place for eaten or not; the lunch at its time. plate-saves.cjs counts every row."),
  ("Not shown by the pictures", "A meal that already has a dish (Replace it or Add a dish, as today). Empty plate on a plate In Plan, with Sure?. A meal opened from the Plan to change. The app opened again: every action already saved.")]
t.card("The Plate saves by itself", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.2: Lunch, then Eat it, then I ate it on Today")
y = t.row(y, 1, "Two foods into Lunch, eaten", "6 taps after the last food, two screens", [
  ("a", "a-1a", "Skyr & Oats on the Plate", "now", "The tag says Draft. <b>Eat it ›</b> is pinned at the bottom. I tap the pencil."),
  ("b", "a-1b", "The pencil, open", "now", "The days and the meals, then What is it? and What kind of moment?, inline. My foods are pushed down (F2). I tap Lunch."),
  ("c", "a-1c", "Lunch tapped", "now", "Lunch is set, the rows stay open, a time field came in: 01:45 PM. A line says it counts once you eat it. I tap ✕."),
  ("d", "a-1d", "Lunch set", "now", "Meal and day says Lunch, 13:45. The tag still says Draft. I tap <b>Eat it ›</b>."),
  ("e", "a-1e", "Today", "now", "Eat it led to Today. The lunch waits: <b>I ate it ›</b>, a second time (F4)."),
  ("f", "a-1f", "Eaten at 18:00", "now", "Logged at the time of the tap, <b>Eaten 18:00</b>, not 13:45 (F5).")],
  ["I tap the<br>pencil", "I tap<br>Lunch", "I tap ✕", "I tap<br>Eat it", "I tap<br>I ate it"])
y = t.band(y, "New: a meal that has passed. The pencil, Lunch: done")
y = t.row(y, 2, "Two foods into Lunch, eaten at 13:45", "2 taps after the last food", [
  ("a", "n-2a", "Skyr & Oats on the Plate", "new", N + "no Eat it and nothing pinned at the bottom. The tag says <b>Draft</b>; under Meal and day: Nothing counts until you choose. The add area is as in 0.4.2 (DT372 changes it)."),
  ("b", "n-2b", "The pencil: a sheet", "new", N + "the days and the meals come up as a sheet, each meal with its time and state. What is it? and What kind of moment? stay under them in this slice. I tap Lunch."),
  ("c", "n-2c", "Lunch tapped: In Plan", "new", N + "the sheet closed by itself. The tag switched to <b>In Plan</b>. Meal and day says Lunch, Sunday, 15 November, 13:45, with no line under it. This was the last tap."),
  ("d", "p6-1e", "The Plan, if I look", "new", N + "Lunch has passed, so the Plan marked it <b>Eaten 13:45</b>, the lunch's own time. Eaten or not is kept here. (The Navigator's picture P6.1e.)")],
  ["I tap the<br>pencil", "I tap<br>Lunch", "I tap<br>Plan"])
y = t.band(y, "New: a meal ahead is planned, nothing more to tap")
y = t.row(y, 3, "Two foods into Dinner", "2 taps", [
  ("a", "n-3a", "The sheet", "new", "The same sheet. This time I tap Dinner, 20:00, next: it is ahead."),
  ("b", "n-3b", "Dinner tapped: In Plan", "new", N + "the tag switched to <b>In Plan</b>; the Plate looks the same as for Lunch. Fit to my target shows, as it does today for a meal ahead."),
  ("c", "n-3c", "The Plan", "same", "Dinner holds Skyr &amp; Oats, planned: it counts for nothing until I ate it, on the meal, in the Plan or on Today.")],
  ["I tap<br>Dinner", "I tap<br>Plan"])
y = t.band(y, "New: what I did in the sheet, I undo in the sheet")
y = t.row(y, 4, "Lunch tapped again", "1 tap, in the same place", [
  ("a", "n-4a", "The pencil on a plate In Plan", "new", N + "Lunch is ticked, its time is text: <b>13:45</b>, changed in the Plan only. To take the plate out of Lunch I tap Lunch again."),
  ("b", "n-4b", "Lunch tapped again: Draft", "new", N + "the tag switched back to <b>Draft</b>. The foods stay; Lunch is empty in the Plan. One more tap on Lunch puts it back.")],
  ["I tap<br>Lunch<br>again"])
y = t.row(y, 5, "A change on a plate In Plan", "saved at once, no Save changes", [
  ("a", "n-5a", "A banana on the plate", "new", N + "the banana is in Lunch the moment I add it. The tag stays <b>In Plan</b>. No Save changes.")],
  [])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "6000")); agreeH = int(os.environ.get("AGREE_H", "1300"))
W = t.X(6) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.5.1. The points in Still to decide are drawn as proposed.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT371 The Plate saves by itself: no Save, no word about eating (slice B)",
  "Drawn 11 December 2026 by the build chat, for Coach Milan's Go. Slice B of the Navigator's note (board P6, page Testing Navigator). Pictures from the real app, main 0.4.2, with the change drawn into the real Plate; every picture is the phone's screen, 390 x 844. The menu shows Chef, as DT370 makes it. Kanban: Next.",
  W, end + 40, legend("Left: the request, the decision, the metric. Right: the flow as it is, then each new flow whole. Bottom: the agreement. Drawn in English."))
