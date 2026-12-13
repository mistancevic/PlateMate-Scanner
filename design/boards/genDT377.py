# DT377 (build chat, 13 December 2026): the bottom menu, two options. Pictures from shotDT377.cjs: the real app, main
# 0.4.10, and the two menus drawn into it.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.10")
GN.CH["new"] = ("#2a72d9", "Option, drawn for your choice")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT377", json.load(open(f"{HERE}/assetsDT377.json")), json.load(open(f"{HERE}/sizesDT377.json")))
tk = json.load(open(f"{HERE}/ticketDT377.json"))
O1, O2 = "<b>Option 1:</b> ", "<b>Option 2:</b> "
metric = table(["Counted", "Now, 0.4.10", "Option 1", "Option 2"], [
  ["Taps to the Plate, from any screen", "2 (or a long press)", "1", "1"],
  ["Taps to the Chef's sheet", "1", "1", "1"],
  ["Items in the menu, a tester", "5", "6", "5"],
  ["Items in the menu, a coach", "6", "6", "6"],
  ["Taps to Clients, a coach", "1", "2", "1"],
  ["Things floating over a page", "0", "0", "1"],
  ["The menu is the same for everyone", "no", "yes", "no"]])
model = table(["R8", "Text"], [
  ["Now (3.1)", "The bottom menu is Today, Plan, Chef, Recipes, Explorer. The Plate is a tool the Chef opens: Chef opens a sheet with every start, and a long press on Chef opens the Plate (DT370, 3.0). ..."],
  ["Option 1", "The bottom menu is Today, Plan, Plate, Recipes, Explorer, Chef, the same for everyone; nothing floats over a page. Plate opens the Plate; Chef opens a sheet with every start. A coach's Clients is in the menu ☰. A long press on Plate opens its shortcuts. ..."],
  ["Option 2", "The bottom menu is Today, Plan, Plate, Recipes, Explorer, and Clients for a coach. Plate opens the Plate. The Chef is a round button over every page; it opens a sheet with every start and never covers a button of the page. A long press on Plate opens its shortcuts. ..."]])
card = [
  ("What this is", "A change of the bottom menu, at Coach Milan's word, 13 December 2026. Two options, drawn to choose. Release 0.4.11."),
  ("1. The request", ""),
  ("Opportunity", "<b>Where it comes from:</b> Coach Milan, 13 December 2026, 11:16: with Chef in place of Plate there is one more tap to get into any action; that is a cost and a behavioral change for the testers, who said they liked it the way it was. <b>The job:</b> get to the Plate at once. <b>What stood in the way:</b> too many steps. <b>Why now:</b> 0.4.3 to 0.4.10 are not with the testers yet; the menu can change before they learn it."),
  ("Problem", "Since DT370 (0.4.3) the middle of the bottom menu is Chef. The Plate, the most used tool, is two taps away (Chef, then A meal), or a long press nobody is told about."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "11:16: use the Plate button as it was before and put the options into the floating Chef button on the bottom right; a long press on the Plate with other options, like Recipe builder beside the camera. 11:32: I would rather put the Chef button on the position of Clients and move Clients somewhere. 11:44: testers are already used to the floating button; covering other buttons can be solved differently. So two options: 1. the Plate and the Chef in the bottom menu, floating gone, Clients moved; the menu is always the same and fixed. 2. the Plate in the middle, Clients on the right, the Chef floating. 12:30: Draw it."),
  ("2. The solution and the decision", ""),
  ("Now, main 0.4.10", "Today, Plan, Chef, Recipes, Explorer; a coach has Clients as the sixth. Chef opens the sheet; A meal opens the Plate (DT377.1)."),
  ("Option 1", "Today, Plan, Plate, Recipes, Explorer, Chef. The same six for everyone, fixed, nothing over the page. A coach's Clients moves into the menu ☰, first row, with the count on the ☰ button (DT377.2)."),
  ("Option 2", "Today, Plan, Plate, Recipes, Explorer, and Clients for a coach. The Chef is the round button of 0.4.2, above the menu on the right (DT377.3). As drawn it stands on I ate it (DT377.3a) and close to + Add (DT377.3b); AC8 says how that is kept clear."),
  ("The build chat's take", "Option 1. It costs a coach one tap to Clients, and the testers a round button they knew, which comes back one thumb lower with the same hat. Option 2 needs every page, today's and each new one, kept clear of the button, on the side where the calls to action are."),
  ("Looked at, not chosen", "The Chef as a button in the top bar, on the right (said 11:20, not drawn: Coach Milan chose the place of Clients, 11:32)."),
  ("Decision", "Open: drawn for Coach Milan's choice, 13 December 2026."),
  ("3. Product model: proposed change", ""),
  ("R8, by option", model),
  ("4. The metric", ""),
  ("Counted on the screens", metric),
  ("Not shown by the pictures", "The long press on Plate (AC3). Option 2's button hiding while the page scrolls (AC8). Srpski."),
]
t.card("The bottom menu: the Plate one tap again; where the Chef lives", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.10: Chef in the middle, the Plate two taps away", 4)
y = t.row(y, 1, "To the Plate", "two taps", [
  ("a", "a-1a", "Today", "now", "The menu: Today, Plan, Chef, Recipes, Explorer. No Plate in it."),
  ("b", "a-1b", "The Chef's sheet", "now", "Every start in one sheet. A meal opens the Plate. The line under the question shows once, to an account that knew 0.4.2."),
  ("c", "a-1c", "The Plate", "now", "The Plate, after two taps."),
  ("d", "a-1d", "A coach's Today", "now", "A coach has a sixth item, Clients, on the right, with the count of what waits (grey outline).")],
  ["Chef", "A meal"])
y = t.band(y, "Option 1: the Plate and the Chef both in the bottom menu; nothing floats; Clients moves", 5)
y = t.row(y, 2, "Option 1", "one menu for everyone", [
  ("a", "n-2a", "Today", "new", O1 + "Today, Plan, Plate, Recipes, Explorer, Chef. The Plate is back in the middle; the Chef stands where a coach's Clients stood."),
  ("b", "n-2b", "The Plate", "new", O1 + "one tap. The same menu here, and on every screen."),
  ("c", "n-2c", "The Chef's sheet", "new", O1 + "Chef, on the right, opens the sheet as today. The once line is gone."),
  ("d", "n-2d", "A coach: the menu ☰", "new", O1 + "a coach has the same six. Clients is the first row of the menu ☰, with what waits; the ☰ button carries the count."),
  ("e", "n-2e", "German, 360 px", "new", O1 + "Heute, Plan, Teller, Rezepte, Entdecken, Chef: six words fit at 360 px.")],
  ["Plate", "Chef"])
y = t.band(y, "Option 2: the Plate in the middle; Clients stays; the Chef floats", 4)
y = t.row(y, 3, "Option 2", "the round button of 0.4.2", [
  ("a", "n-3a", "Today", "new", O2 + "five items, the Plate in the middle. The Chef is the round button above the menu. Here it stands on I ate it."),
  ("b", "n-3b", "The Plate, the food list", "new", O2 + "one tap to the Plate. In the list the button stands over the right side, where + Add is."),
  ("c", "n-3c", "The Chef's sheet", "new", O2 + "the round button opens the same sheet."),
  ("d", "n-3d", "A coach's Today", "new", O2 + "a coach keeps Clients as the sixth item, and has the round button too.")],
  ["Plate", "the round button"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "2200")); agreeH = int(os.environ.get("AGREE_H", "1200"))
W = t.X(6) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built once an option is chosen, release 0.4.11.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT377 The bottom menu: the Plate is one tap again; where the Chef lives (two options)",
  "Drawn 13 December 2026 by the build chat, for Coach Milan's choice. Pictures from the real app, main 0.4.10; the two menus drawn into it.",
  W, end + 40, legend("Left: the request, the two options, the product model, the metric. Right: the app as it is, then each option. Bottom: the agreement."))
