# DT390: The plate I leave. Moved out of DT385 on 21 December 2026. Redrawn 26 December 2026 on main 0.4.27, one
# board (Stories343). Pictures: shotDT390.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, 0.4.27")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT390", json.load(open(f"{HERE}/assetsDT390.json")), json.load(open(f"{HERE}/sizesDT390.json")))
tk = json.load(open(f"{HERE}/ticketDT390.json"))
N = "<b>New:</b> "
W = t.X(5) - 90 + 40 + 36
t.card("The plate I leave", [
  ("Topic", "One topic: the plate I leave before I finish it. Where it waits, how I get back to it, and that it never runs out."),
  ("The request", "Coach Milan, 20 December, 18:59: the Plate keeps everything, and My recipes gets only what I put there. 26 December, 23:42: yes to one place for all plates."),
  ("Story", tk["story"]),
  ("What is wrong", "When something else comes on the Plate, the app puts my plate into My recipes as a Draft. I never asked for it. Saved for later shows only on an empty Plate, drops a plate after 7 days, and the ninth one too, with no word."),
  ("The rule", "All my plates are in one place: <b>Plates</b>, in the Plate's top bar, left of the menu. The number says how many there are, the open one included. A tap opens the sheet, a tap on a plate opens that plate."),
  ("Where my plate is", table(["What happens", "My plate"], [
    ["I tap + New plate", "waits in Plates"],
    ["Something else comes on the Plate", "waits in Plates"],
    ["It is in a slot", "stays in its slot"]])),
  ("The sheet", "The sheet and the rows of Plan it: the photo or its place, the name, the ✕ at the end. The open plate is marked. One thing differs: a tap on a plate closes the sheet, because it opens that plate. Nothing changes by it, and I switch back the same way."),
  ("When there is no plate", "The button is not there. It comes with the first food."),
  ("A dish I started to cook", "It stays on Today, with Go on, as today. When I start another one, the first waits in Plates (6a). A tap goes on with the cooking."),
  ("The product model changes", "Version 3.14, written first after your Go:<br><br><b>Plates</b> (a new word). All my plates: the open one and the ones I left, the open one first, then the newest. Only the ✕ removes one, and Undo brings it back.<br><br><b>Saved.</b> A plate I leave waits in Plates, not in My recipes.<br><br><b>New plate.</b> + New plate in the sheet Plates opens an empty Plate.<br><br><b>R11.</b> New plate opens an empty Plate, and the plate I left waits in Plates. What I put on the Plate from elsewhere starts a plate of its own at once, and my plate waits in Plates. A plate in a slot stays in its slot."),
  ("New words", "Plates 3. Which plate do you want to work on? Open now. + New plate. This plate is removed. The plate you had here waits in Plates, in the top bar."),
  ("What goes away", "The block Saved for later on the empty Plate, with its Continue. What is in it today moves to Plates. The app's messages say Plates, not Saved for later."),
  ("Not in this ticket", "DT399, the old Drafts in My recipes. DT400, a recipe changed for one meal. DT392, the ✕ of Chef Mealan's message (3b). Languages are one check in the criteria."),
])
y = 30
y = t.band(y, "As it is: 0.4.27", 5)
y = t.row(y, 1, "I open my dinner while a plate is there", "", [
  ("a", "w-1a", "The Plate", "now", "Salmon and rice, not finished. I go to the Plan."),
  ("b", "w-1b", "The Plan", "now", "Dinner has Lentil soup. I tap it."),
  ("c", "w-1x", "Lentil soup, from its slot", "now", "I tap Change it on the Plate."),
  ("d", "w-1c", "The Plate", "now", "A message of five lines says where my plate is."),
  ("e", "w-1d", "Recipes", "now", "My plate is here now, as a Draft I never asked for.")],
  ["Plan", "Lentil soup", "Change it on the Plate", "Recipes"])
y = t.band(y, "New, flow 1: I start another plate", 5)
y = t.row(y, 2, "I leave Salmon and rice, and come back to it", "", [
  ("a", "m-2a", "The Plate", "new", N + "Plates 1, left of the menu. One plate, the open one. I tap it."),
  ("b", "m-2b", "Plates", "new", N + "the sheet. The open plate is marked. I tap + New plate."),
  ("c", "m-2c", "An empty Plate", "new", "Ready for new foods. Plates 1: Salmon and rice waits. To go back to it, I tap Plates 1."),
  ("d", "m-2d", "Plates", "new", "It is here until I remove it. I tap it."),
  ("e", "m-2e", "It is back", "new", "As I left it. My recipes has nothing new.")],
  ["Plates 1", "+ New plate", "Plates 1", "Salmon and rice"])
y = t.band(y, "New, flow 2: something else comes on the Plate", 5)
y = t.row(y, 3, "I open my dinner while a plate is there", "Salmon and rice is on the Plate. The recipe's page (1c) does not change.", [
  ("a", "m-3a", "The Plan", "same", "I tap Lentil soup, and on its page Change it on the Plate (1c)."),
  ("b", "m-3b", "The Plate", "new", N + "one short line says where my plate waits. Put them together stays, as today. I tap Plates 2."),
  ("c", "m-3c", "Plates", "new", "The soup is open. It has no ✕, because its place is Dinner. I tap Salmon and rice."),
  ("d", "m-2e", "It is back", "new", "Salmon and rice, as I left it. The soup is in Dinner, so Plates says 1.")],
  ["Lentil soup, Change it on the Plate", "Plates 2", "Salmon and rice"])
y = t.band(y, "New, case 1: I switch from one plate to another", 5)
y = t.row(y, 4, "Three plates, one is open", "", [
  ("a", "m-4a", "Salmon and rice is open", "new", "Plates 3: two others wait. I tap it."),
  ("b", "m-4b", "Plates", "new", "All three. I tap Eggs & Oats."),
  ("c", "m-4c", "Eggs & Oats is open", "new", "Salmon and rice waits in Plates now. Chef Mealan's message about an older plate is today's.")],
  ["Plates 3", "Eggs & Oats"])
y = t.band(y, "New, case 2: I remove one", 5)
y = t.row(y, 5, "I do not need Skyr bowl", "", [
  ("a", "m-5a", "Plates", "new", "I tap the ✕ of Skyr bowl."),
  ("b", "m-5b", "It is removed", "new", N + "Undo stands in its place until I close the sheet. Today a removed plate is gone for good.")],
  ["✕"])
y = t.band(y, "New, case 3: many plates", 5)
y = t.row(y, 6, "Twelve plates", "", [
  ("a", "m-6a", "Plates", "new", N + "the list scrolls, + New plate stays in sight. No plate runs out: one is from 25 October. A dish I started to cook waits here too, when I cook another one.")],
  [])
ya = max(y, 30 + int(os.environ.get("CARD_H", "1500")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release, 0.4.28.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "900")))
write(t, sys.argv[1], "DT390 " + tk["title"],
  "One topic. Redrawn on 26 December 2026 on main 0.4.27. Every picture is the real app; what does not exist yet is set in. Checks: Full. Waits for your Go.",
  W, end + 20, legend("Left: the rule and the model's text. Right: as it is, then the new flows. Bottom: the criteria."))
