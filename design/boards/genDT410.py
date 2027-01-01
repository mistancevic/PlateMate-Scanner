# DT410, an idea drawn 1 January 2027 on main 0.4.43. Pictures: shotScan.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, legend, write
GN.NH = 86
GN.CH["now"] = ("#53627f", "As it is, 0.4.43")
GN.CH["new"] = ("#2a72d9", "New, drawn for your look")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT410", json.load(open(f"{HERE}/assetsDT410.json")), json.load(open(f"{HERE}/sizesDT410.json")))
tk = json.load(open(f"{HERE}/ticketDT410.json"))
N = 3
W = t.X(N) - 90 + 40 + 36
t.card(tk["title"], [
  ("Group", "<b>An idea.</b> In Brainstorm. To discuss."),
  ("Topic", "One topic: deciding right now about the food in front of me."),
  ("The request", "Coach Milan, 1 January, 17:20: a tool for quick calculations at the shop or other tables? Restaurant or as a guest at friends home?<br>17:23: that job to stay in the middle and replace the Plate, like Scanner.<br>17:26: That would show organic growth from my starting point. That was exactly the Scanner."),
  ("Story", tk["story"]),
  ("What is wrong", "The tools are there, and hard to find. A plate is scanned on the Plate (1a). Barcode and Label need a long press (1b). A menu or a shelf is read only in the chat (1c)."),
  ("What I propose", "<b>Scan</b> stands in the middle of the menu, where the Plate was. The camera opens at once. The answer is short: does it fit, how much, what goes with it."),
  ("Each place has one job", "<b>Today:</b> how my day goes.<br><b>Plan:</b> the days ahead.<br><b>Scan:</b> decide now.<br><b>Recipes:</b> build and keep.<br><b>Explorer:</b> learn.<br><b>Chef:</b> ask."),
  ("The circle", "I like the dish at my friends. I keep it in Recipes, and Chef Mealan writes me a home version (DT402)."),
  ("What goes away", "Plate in the menu, and its long press with Barcode, Label and New plate. Barcode and Label are in the camera, New plate is Add a recipe (DT409)."),
  ("To discuss", "<b>1.</b> The name: Scan.<br><b>2.</b> A restaurant dish I keep: is it a recipe, or does it stay under Served until I make it at home?"),
  ("New words", "Scan. What fits tonight. Keep in Recipes. Put it in Dinner. Together."),
  ("The product model", "It would change R8 (the menu) and part 4, The ways to a meal. Nothing is changed yet."),
])
y = 30
y = t.band(y, "As it is: three places", N)
y = t.row(y, 1, "Where I scan today", "", [
  ("a", "n-1", "The Plate", "now", "A photo of a meal or a pack. It always starts a plate."),
  ("b", "n-2", "A long press on Plate", "now", "Barcode and Label. Nobody sees that they are there."),
  ("c", "n-3", "The chat with Chef", "now", "A photo of a menu or a shelf, and I'm out, what do I take?")], [])
y = t.band(y, "New: one tap", N)
y = t.row(y, 2, "In a shop", "", [
  ("a", "s-1", "Scan is in the middle", "new", "One tap, from every page."),
  ("b", "s-2", "The camera", "new", "The one we have. Only the title is new."),
  ("c", "s-3", "Two packs", "new", "The brownie alone does not fit. Together they do.")], [])
y = t.row(y, 3, "At other tables", "", [
  ("a", "s-4", "In a restaurant", "new", "A photo of the menu. I tap the dish I take."),
  ("b", "s-5", "At friends", "new", "A photo of the plate."),
  ("c", "s-6", "Today", "new", "I tapped Put it in Dinner.")], [])
ya = max(y, 30 + int(os.environ.get("CARD_H", "1700")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">What it would mean, if you say yes to the idea. Nothing is built.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "740")))
write(t, sys.argv[1], "DT410 " + tk["title"],
  "An idea, drawn on 1 January 2027 on main 0.4.43. Every picture is the real app; what is new is set in. No code and no product model change.",
  W, end + 20, legend("Left: the idea. Right: as it is, then new. Bottom: what it would mean."))
