# DT410, step 5 of DT411, redrawn 1 January 2027 on main 0.4.43 after the product model 4.0. Pictures: shotScan.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, legend, write
GN.NH = 86
GN.CH["now"] = ("#53627f", "As it is, 0.4.43")
GN.CH["new"] = ("#2a72d9", "New, drawn for your Go")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT410", json.load(open(f"{HERE}/assetsDT410.json")), json.load(open(f"{HERE}/sizesDT410.json")))
tk = json.load(open(f"{HERE}/ticketDT410.json"))
N = 3
W = t.X(2 * N) - 90 + 40 + 36
L, R = GN.SX, t.X(N)  # two columns, so that the board stays under 8000: a row stands left or right
def at(side, *a):
    GN.SX = side; y = t.row(*a); GN.SX = L; return y
t.card(tk["title"], [
  ("Where it stands", "Step 5 of the way to 0.5.1 (DT411). Drawn again on 1 January 2027, after your Go on the product model 4.0."),
  ("Topic", "One topic: deciding right now about the food in front of me."),
  ("The request", "Coach Milan, 1 January, 17:20: a tool for quick calculations at the shop or other tables? Restaurant or as a guest at friends home?<br>17:23: that job to stay in the middle and replace the Plate, like Scanner.<br>17:26: That would show organic growth from my starting point. That was exactly the Scanner.<br>17:49: a restaurant scan is temporary. Served goes."),
  ("Story", tk["story"]),
  ("What is wrong", "The tools are there, and hard to find. A plate is scanned on the Plate (1a). Barcode and Label need a long press (1b). A menu or a shelf is read only in the chat (1c). The dinner at friends becomes a plate first (1d, 1e). And an open slot does not show what I ate before (1h)."),
  ("What I propose", "<b>Scan</b> stands in the middle of the menu, where the Plate was. The camera opens at once. The answer is short: does it fit, how much, what goes with it. Then I have two ways, or I close it and nothing is kept."),
  ("Two ways from an answer", "<b>Put it in Dinner:</b> I eat it. It stands in my day.<br><b>Make a recipe:</b> I want to make it. Packs go on the Plate. For a cooked dish Chef Mealan writes a home version."),
  ("The same dinner again", "It is in my past meals. I open a slot and take it from there. It does not need to be a recipe."),
  ("What changed on this board", "Make a recipe takes the place of Keep in Recipes. Served is gone from the words. Rows 4 and 5 are new, and 1d to 1h show how it goes today. The dish at friends is now goulash, so one dinner runs through rows 3, 4 and 5."),
  ("What goes away", "Plate in the menu, and its long press with Barcode, Label and New plate. Barcode and Label are in the camera and under a long press on Scan. New plate is Add a recipe (DT409)."),
  ("New words", "Scan. What fits tonight. Put it in Dinner. Together. Scan what I eat. Create a new recipe."),
  ("The product model", "It builds on R2, R7, R8, R12 and part 4 of version 4.0. It changes nothing there."),
])
y = 30
y = t.band(y, "As it is, 0.4.43", 2 * N)
a = at(L, y, 1, "Three places to scan", "", [
  ("a", "n-1", "The Plate", "now", "A photo of a meal or a pack. It always starts a plate."),
  ("b", "n-2", "A long press on Plate", "now", "Barcode and Label. Nobody sees that they are there."),
  ("c", "n-3", "The chat with Chef", "now", "A photo of a menu or a shelf, and I'm out, what do I take?")], [])
b = at(R, y, 1, "Goulash at friends", "", [
  ("d", "n-4", "The photo is read", "now", "To cook it at home I go on to the Plate."),
  ("e", "n-5", "It is a plate", "now", "Make a recipe stands far down."),
  ("f", "n-6", "The home version", "now", "This part is good. It stays as it is.")], ["Continue on the Plate", "Make a recipe"])
a = at(L, a, 1, "The same dinner again", "", [
  ("g", "n-7", "Next Friday in the Plan", "now", "Dinner is open."),
  ("h", "n-8", "Pick a meal", "now", "My past meals are not here. They are on the Plate, in Add foods.")], ["Dinner"])
y = t.band(max(a, b), "New: one tap", 2 * N)
a = at(L, y, 2, "In a shop", "", [
  ("a", "s-1", "Scan is in the middle", "new", "One tap, from every page."),
  ("b", "s-2", "The camera", "new", "The one we have. Only the title is new."),
  ("c", "s-3", "Two packs", "new", "The brownie alone does not fit. Together they do. Make a recipe puts both on the Plate.")], ["Scan", "The round button"])
a = at(L, a, 3, "At other tables", "", [
  ("a", "s-4", "In a restaurant", "new", "Another evening. A photo of the menu, and I tap the dish I take."),
  ("b", "s-5", "At friends", "new", "A photo of the plate. Estimated, never shown as weighed."),
  ("c", "s-6", "Today", "new", "Goulash stands in Dinner. Drawn after 20:00, so it counts.")], ["", "Put it in Dinner"])
b = at(R, y, 4, "I want to cook that goulash", "", [
  ("a", "s-7", "The same answer", "new", "Make a recipe takes the place of Keep in Recipes."),
  ("b", "s-8", "The home version", "new", "Recipe builder opens at once, with no plate in between. The offer is the one we have."),
  ("c", "s-9", "My recipe", "new", "Raw foods are on the Plate. It says where it came from.")], ["Make a recipe", "Use these foods"])
b = at(R, b, 5, "The same dinner a week later", "", [
  ("a", "s-10", "Next Friday in the Plan", "new", "Dinner is open. Only Scan in the menu is new here."),
  ("b", "s-11", "From my past meals", "new", "New: my past meals stand first, and Scan what I eat."),
  ("c", "s-12", "It is my Dinner", "new", "Still estimated. 1 January stays as it was.")], ["Dinner", "Goulash with rice"])
ya = max(a, b, 30 + int(os.environ.get("CARD_H", "1700")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">What gets built. Nothing is built yet.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "740")))
write(t, sys.argv[1], "DT410 " + tk["title"],
  "Drawn on 1 January 2027 on main 0.4.43. Every picture is the real app; what is new is set in. No code yet, no product model change.",
  W, end + 20, legend("Left: the ticket. Right: as it is, then new. Bottom: what gets built."))
