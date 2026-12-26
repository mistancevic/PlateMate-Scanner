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
  ("The request", "Coach Milan, 20 December, 18:59: the Plate keeps everything, and My recipes gets only what I put there."),
  ("Story", tk["story"]),
  ("What is wrong", "When something else comes on the Plate, the app puts my plate into My recipes as a Draft. I never asked for it. And Saved for later drops a plate after 7 days, and the ninth one too, with no word."),
  ("The rule", table(["What happens", "Where my plate is"], [
    ["I tap + New", "Saved for later"],
    ["Something else comes on the Plate", "Saved for later"],
    ["It is in a slot", "In its slot"]])),
  ("How three plates come up", "I left them one at a time. Each time something else came on the Plate, the plate that was there went to wait. The names in rows 4 and 5 are examples."),
  ("When a plate is open", "Coach Milan, 26 December, 23:30: the plates that wait show only on the empty Plate."),
  ("A dish I started to cook", "No change: it waits on Today, with Go on. When I start another one, the first goes to Saved for later, and there it gets the same card."),
  ("+ New", "From DT382, 17 December: New plate in the top bar, left of the menu. It was never built. It is only on the Plate. Recipes has its own button, + Add a recipe."),
  ("The card, by the design rules", "Every saved plate is a card of its own. The photo or its place on the left (photos wherever possible), the ✕ in the top right corner, one button alone on its row at the bottom right, white with a border, 44 high (D2, D8, D9, D10). Today's block has the button and the ✕ beside the name; it goes."),
  ("Not in this ticket", "3b: the ✕ of Chef Mealan's message moves up beside his name with DT392, in all his messages at once."),
  ("The product model changes", "Version 3.14, written first after your Go:<br><br><b>Saved for later</b> (a new word). The plates I left. They stand on the empty Plate, the newest first. Continue brings one back. Only the ✕ removes one, and Undo brings it back.<br><br><b>Saved.</b> A plate I leave waits in Saved for later, not in My recipes.<br><br><b>New plate.</b> + New in the Plate's top bar, left of the menu: opens an empty Plate.<br><br><b>R11.</b> New plate opens an empty Plate, and the plate I left waits in Saved for later. What I put on the Plate from elsewhere starts a plate of its own at once, and my plate waits in Saved for later. A plate in a slot stays in its slot."),
  ("What it says today", "R11: my plate stays in My recipes."),
  ("New words", "+ New. Show all 5. It stays here until you remove it. They stay here until you remove them. This plate is removed. The plate you had here waits in Saved for later, on the empty Plate."),
  ("Now tickets of their own", "DT399, the old Drafts in My recipes. DT400, a recipe changed for one meal. Languages are one check in the criteria, not a drawing."),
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
y = t.row(y, 2, "I tap + New", "", [
  ("a", "n-2a", "The Plate", "new", N + "+ New, left of the menu. I tap it."),
  ("b", "n-2b", "An empty Plate", "new", N + "my plate waits in Saved for later, as a card: its photo or its place, the ✕ in the top right corner, Continue alone at the bottom right. I tap Continue."),
  ("c", "n-2c", "It is back", "new", "As I left it. My recipes has nothing new.")],
  ["+ New", "Continue"])
y = t.band(y, "New, flow 2: something else comes on the Plate", 5)
y = t.row(y, 3, "I open my dinner while a plate is there", "Salmon and rice is on the Plate. The recipe's page (1c) does not change.", [
  ("a", "n-3a", "The Plan", "same", "I tap Lentil soup, and on its page Change it on the Plate (1c)."),
  ("b", "n-3b", "The Plate", "new", N + "one short line says where my plate waits. Put them together stays, as today. I am done with the soup and tap + New."),
  ("c", "n-2b", "An empty Plate", "new", "The soup stays in Dinner, so it is not in the list. Salmon and rice waits here. I tap Continue."),
  ("d", "n-2c", "It is back", "new", "Salmon and rice is on the Plate as I left it, and out of Saved for later. The soup is still in Dinner.")],
  ["Lentil soup, Change it on the Plate", "+ New", "Continue"])
y = t.band(y, "New, case 1: I remove one", 5)
y = t.row(y, 4, "Three plates wait", "", [
  ("a", "n-4a", "Three plates", "new", N + "up to three show at once, no extra tap. I tap the ✕ of Skyr bowl."),
  ("b", "n-4b", "One is removed", "new", N + "a line with Undo stands in its place until I leave the Plate. Today it is gone for good.")],
  ["✕"])
y = t.band(y, "New, case 2: more than three wait", 5)
y = t.row(y, 5, "Five plates wait", "", [
  ("a", "n-5a", "The newest three", "new", N + "from the fourth on, only the newest three show, so Add foods does not go far down. I tap Show all 5."),
  ("b", "n-5b", "All five", "new", N + "the oldest is from 30 October. Today it is dropped after 7 days.")],
  ["Show all 5"])
y = t.band(y, "New, case 3: I continue with one, the others wait", 5)
y = t.row(y, 6, "I switch from one plate to another", "Only one plate is open at a time.", [
  ("a", "n-6a", "Three plates", "new", "Nothing is open. I tap Continue on Eggs & Oats."),
  ("b", "n-6b", "Eggs & Oats is open", "new", N + "the other two stay in Saved for later. They do not show here and do not come along. For another plate I tap + New. Chef Mealan's message is today's."),
  ("c", "n-6c", "All three again", "new", N + "Eggs & Oats is back in the list, first, because I left it last. Now I can continue with another one.")],
  ["Continue", "+ New"])
ya = max(y, 30 + int(os.environ.get("CARD_H", "1500")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release, 0.4.28.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "900")))
write(t, sys.argv[1], "DT390 " + tk["title"],
  "One topic. Redrawn on 26 December 2026 on main 0.4.27. Every picture is the real app; what does not exist yet is set in. Checks: Full. Waits for your Go.",
  W, end + 20, legend("Left: the rule and the model's text. Right: as it is, then the new flows. Bottom: the criteria."))
