# DT372, slice C of the redesign: the empty Plate and the box Add foods (build chat, 11 December 2026; the Navigator's
# note claude/chef-mealan-navigator-to-build-slices-a-to-d.md, boards P6.1a, P6.5 and P6.6). Pictures from shotDT372.cjs
# and the Navigator's own pictures of P6 (p6-*).
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from genNavTicket import T, table, legend, write
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT372", json.load(open(f"{HERE}/assetsDT372.json")), json.load(open(f"{HERE}/sizesDT372.json")))
tk = json.load(open(f"{HERE}/ticketDT372.json"))
N = "<b>New:</b> "
metric = table(["Counted", "As it is, 0.4.2", "New"], [
  ["Ways on the first screen of an empty plate", "3 tiles: Recipe photo, Recipe link, Photo or scan", "2 for a whole meal, then the box with the foods"],
  ["Foods to add on the first screen", "0: the list starts under the tiles", "2, in the box"],
  ["Some foods of a past meal", "no way on the Plate", "4 taps: From my past meals, the meal, a tick, Add"],
  ["See all foods", "leaves the Plate for Foods", "opens in the box"],
  ["Buttons above the foods", "2: Empty plate, Group into parts", "0: Group into parts on the row of the list, Empty plate under the foods"],
  ["Buttons side by side on a plate with foods", "2, above the foods", "0: one action per place"],
  ["Controls on one food while grouping", "5: lock, part, Optional, grams, g", "1: the part picker"],
  ["Things in the head of the grouping mode", "4: Parts, three lines of help, New part, Done as a link", "3: Parts, Done as a button, one line"],
  ["Kinds of control in the head of a part", "2: a button and a link", "1: two buttons of the same kind and size"]])
card = [
  ("What this is", "Slice C of the redesign, drawn by the Navigator chat on P6 (P6.1a, P6.5, P6.6). Third of four, after A (DT370) and B (DT371), before D (DT373). It builds on the product model 3.0 on DT370's board; no line of its own."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan's own look, 8 December 2026. The job: fill an empty plate, a whole meal at once or food by food. What stood in the way: did not find it or did not understand it. The empty Plate showed a grey card and three tiles for other tools; the foods started under them; See all foods left the Plate. Why now: the tiles' tools start from the Chef (DT370), so the Plate can show what is its own."),
  ("Problem", "An empty plate does not say that food is needed, nor how to bring it. A past meal cannot be put on the plate again, whole or in part."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "8 December 2026, 08:54: Food stripe and the plate seems missing and with it action point to add food from the list or to search for it. 09:11: I want better UX here and visually clear that food is needed there. So cta as well. 09:17, on past meals: recalling in the search area meals and their list of foods, and from there select all or individual. 09:57: Photo of my meal and meal selection are rather the place just below the Empty Plate placeholder and search is the block with preselected displayed food list. 10:40: Yes."),
  ("2. The solution and the decision", ""),
  ("Now, main 0.4.2", "A grey PD card, then three tiles (Recipe photo, Recipe link, Photo or scan), then From the list with the search and the foods. See all foods opens the Foods page."),
  ("Proposed", "An empty state in the PD card's place: a picture, Your plate is empty, one line, and two ways for a whole meal: Photo of a meal or a pack, From my past meals. Under it one box, Add foods: the search, my foods by group, See all foods in place, Add manually. On a filled plate the box is + Add foods. Each action with its subject (11 December, 10:34): Fit to my target with the PD card; Group into parts on the list's own row, Foods · 2; Empty plate under the foods; Save it to My recipes after the steps, last on the Plate. No More, no row of buttons."),
  ("Looked at, not chosen", "A row No foods yet; the word Pick; a row of three buttons (translations, length); a camera icon inside the search field; a barcode in the field beside a photo row; a heading over the search; one button Add food opening a sheet of ways (one tap more on every meal)."),
  ("Decision", "Board P6, 8 December 2026, 09:42 to 10:40. Passed to the build chat on 11 December, 08:13."),
  ("Still to decide, with the Go", "The five with no place in P6, as the note proposes and as drawn:<br>1. Add a photo of the meal: under the meal's name, as today.<br>2. Empty plate: under the foods, last in the card, it asks in place (settled 11 December, 10:34).<br>3. Group into parts: on the row of the list, Foods · 2, directly above the foods (settled 11 December, 10:43).<br>4. Save it to My recipes: after the steps, last on the Plate, an outline button; it stays on the meal's page in the Plan too (settled). Its words stay Save it to My recipes (15:58: Keep).<br>5. Fit to my target on a Draft: shown for any plate not eaten.<br>6. The PD card on an empty plate is no longer grey: the empty state takes its place (your word on 7 December was grey when empty)."),
  ("3. Product model", ""),
  ("Builds on", "The model 3.0 on DT370's board. The Plate is the Chef's tool for a meal; a recipe from a photo or a link starts from the Chef. No line of its own."),
  ("4. The metric", ""),
  ("Counted on the screens", metric),
  ("Target", "The first screen of an empty plate says what is needed and offers both kinds of adding; nothing on it belongs to another tool. plate-empty.cjs counts every row."),
  ("Not shown by the pictures", "Search my meals typed. Empty plate's Sure? on a plate In Plan. The box in Srpski and German.")]
t.card("The empty Plate and the box Add foods", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.2: the empty Plate, and See all foods")
y = t.row(y, 1, "The empty Plate, to the whole list", "the whole list is a page of its own", [
  ("a", "a-1a", "The Plate opens, empty", "now", "A grey PD card. <b>Add to your plate</b>: three tiles, two of them for recipes. The foods start under them, off the screen."),
  ("b", "a-1b", "The end of From the list", "now", "Three foods per group, then <b>See all foods</b> and Add manually. I tap See all foods."),
  ("c", "a-1c", "Foods", "now", "See all foods left the Plate: the Foods page, with Add to meal. To come back I tap Plate.")],
  ["I scroll<br>to the end", "I tap<br>See all<br>foods"])
y = t.band(y, "New: the empty state, its two ways, and one box for food by food")
y = t.row(y, 2, "From empty to two foods", "the box stays where it is", [
  ("a", "p6-1a", "The Plate opens, empty", "new", N + "in the PD card's place: a picture, <b>Your plate is empty</b>, one line, and its two ways, one below the other. Under it one box, <b>Add foods</b>, the same on a filled plate. No tiles. (P6.1a)"),
  ("b", "p6-1b", "Two foods", "new", N + "the first food brought the PD card, full size, in the empty state's place. The box stayed open (F1); on a filled plate its first rows are the two ways. (P6.1b)"),
  ("c", "n-2c", "The box closed", "new", N + "after ✕ the box is one button, <b>+ Add foods</b>. Group into parts is on the row of the list, Empty plate under the foods, Save it to My recipes last (DT372.6 to DT372.9). The grouping mode is cleaned: one row, one line, one picker per food.")],
  ["+ Add,<br>+ Add", "I tap ✕"])
y = t.row(y, 3, "From my past meals", "a whole meal, or some of its foods", [
  ("a", "p6-5a", "From my past meals tapped", "new", N + "the box shows <b>my past meals</b>, newest first; the field searches them. All foods takes me back. (P6.5a)"),
  ("b", "p6-5b", "A meal opened: its foods", "new", N + "the meal opens to its foods: <b>Select all</b>, or tick them one by one, then <b>Add 2 foods</b>. (P6.5b)"),
  ("c", "p6-5c", "On the plate", "new", N + "the ticked foods are on the plate with their amounts. The plate is a Draft, as with any way. (P6.5c)")],
  ["I tap<br>a meal", "I tap<br>Add 2<br>foods"])
y = t.row(y, 4, "See all foods, in place", "without leaving the Plate", [
  ("a", "p6-6a", "The end of the short list", "new", "Three foods per group, as today, then See all foods and Add manually. (P6.6a)"),
  ("b", "p6-6b", "The whole list, in the box", "new", N + "the whole list opens in place, each food with + Add; <b>Show fewer</b> closes it. The Foods page stays in the Menu for looking after my foods. (P6.6b)")],
  ["I tap<br>See all<br>foods"])
y = t.row(y, 5, "Photo of a meal or a pack", "one camera, as today", [
  ("a", "p6-1a", "The empty Plate", "new", "The empty state's first way. I tap <b>Photo of a meal or a pack</b>."),
  ("b", "n-5b", "The camera", "same", "The camera as the tile Photo or scan opens it today: Group, Barcode, Label, Meal. Its reading goes on as today.")],
  ["I tap<br>Photo of<br>a meal"])
y = t.row(y, 6, "Group into parts, at the list: the mode, clean", "each action with its subject; one control per food (11 December, 15:24)", [
  ("a", "n-6a", "A plate with foods", "new", N + "the card reads top down: the PD card, <b>Fit to my target</b> under it (it is about the PD against my target), then the list's own row, <b>Foods · 2</b>, with <b>Group into parts</b>. I tap it."),
  ("b", "n-6d", "The grouping mode", "new", N + "the row reads <b>Parts</b> with one button, <b>Done</b>, where Group into parts stood. One line: Choose a part for each food. Each food has one control, its part picker. Fit to my target, + Add foods, Empty plate and Save it to My recipes are hidden until Done. In 0.4.2: a three-line help text, New part as the button, Done as a link, five controls on a food."),
  ("c", "n-6f", "The picker, open", "new", N + "Skyr is in Base. The picker of Oats lists every choice: No part, the parts I have, <b>New part…</b>, and <b>Optional</b> with its line, Not on the plate until I add it. Nothing else stands on the screen for them.")],
  ["I tap<br>Group<br>into parts", "I tap<br>the picker<br>of Oats"])
y = t.row(y, 7, "Done: the list in its parts", "the head of a part, clean (11 December, 15:54)", [
  ("a", "n-6g", "Both foods have a part", "new", N + "Skyr in Base, Oats in Topping. I tap <b>Done</b>."),
  ("b", "n-6h", "The list, grouped", "new", N + "the head of a part: its name and its line across the width, then <b>Change foods</b> and <b>Leave it out</b> as two buttons of the same kind and size. In 0.4.2 they stood beside a wrapped line, one a button and one a link, and the button said only Change. It lets Chef Mealan change the foods of that part. The row of the list reads Foods · 2 again and its button says <b>Parts</b>. Everything hidden is back.")],
  ["I tap<br>Done"])
y = t.row(y, 8, "Empty plate, under the foods", "alone, quiet, apart from + Add foods", [
  ("a", "n-6e", "The end of the card", "new", N + "<b>Empty plate</b> alone under a line, after + Add foods. It throws work away, so it is low in weight and away from the main button. I tap it."),
  ("b", "n-6b", "It asks in place", "new", N + "the same spot asks once: <b>Sure? Empty it</b>. A second tap empties the plate; a tap anywhere else takes the question back. Here the plate is Lunch in the Plan, so the meal would go too.")],
  ["I tap<br>Empty<br>plate"])
y = t.row(y, 9, "Save it to My recipes, after the steps", "the last thing on the Plate", [
  ("a", "n-6c", "A plate I cook", "new", N + "a plate that is cooked has the <b>Steps</b> card. <b>Save it to My recipes</b> stands after it, an outline button: a recipe is the foods and the steps. With no Steps card it stands after the foods (DT372.6a). The Steps card is drawn in simply; it stays as in 0.4.2.")],
  [])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "6000")); agreeH = int(os.environ.get("AGREE_H", "1300"))
W = t.X(6) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.5. The points in Still to decide are drawn as proposed.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT372 The empty Plate and the box Add foods (slice C)",
  "Drawn 11 December 2026 by the build chat, for Coach Milan's Go. Slice C of the Navigator's note (boards P6.1a, P6.5 and P6.6, page Testing Navigator). Pictures from the real app, main 0.4.2, with the change drawn into the real Plate, and the Navigator's pictures of P6 where they show it; every picture is the phone's screen, 390 x 844 (DT372.2c is taller, to the box). The menu shows Chef (DT370), the tag Draft (DT371). Kanban: Next.",
  W, end + 40, legend("Left: the request, the decision, the metric. Right: the flow as it is, then each new flow whole. Bottom: the agreement. Drawn in English."))
