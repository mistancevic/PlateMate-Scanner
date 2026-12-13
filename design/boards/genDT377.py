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
metric = table(["Counted", "Now, 0.4.10", "On production, 0.4.2", "Option 1", "Option 2"], [
  ["Taps to the Plate, from any screen", "2", "1", "1", "1"],
  ["Taps to talk to Chef Mealan", "2", "1", "1", "1"],
  ["To Barcode or Label", "2 taps", "a hold on Plate", "a hold on Plate", "a hold on Plate"],
  ["To New recipe, from any screen", "2 taps, or a hold on Recipes", "a hold on Recipes", "a hold on Plate or on Recipes", "a hold on Plate or on Recipes"],
  ["Items in the menu, a tester", "5", "5", "6", "5"],
  ["Items in the menu, a coach", "6", "6", "6", "6"],
  ["Taps to Clients, a coach", "1", "1", "2", "1"],
  ["Things floating over a page", "0", "1", "0", "1"]])
model = table(["R8", "Text"], [
  ["Now (3.1)", "The bottom menu is Today, Plan, Chef, Recipes, Explorer. The Plate is a tool the Chef opens: Chef opens a sheet with every start, and a long press on Chef opens the Plate (DT370, 3.0). ..."],
  ["Option 1", "The bottom menu is Today, Plan, Plate, Recipes, Explorer, Chef, the same for everyone; nothing floats over a page. Plate opens the Plate. Chef opens the conversation with Chef Mealan and his suggestions for the page. A long press on Plate opens Barcode, Label and New recipe; a long press on Chef opens his quick starts. A coach's Clients is in the menu ☰. ..."],
  ["Option 2", "The bottom menu is Today, Plan, Plate, Recipes, Explorer, and Clients for a coach. Plate opens the Plate. The Chef is a round button over every page: it opens the conversation with Chef Mealan and his suggestions for the page, and never covers a button of the page. A long press on Plate opens Barcode, Label and New recipe; a long press on the round button opens his quick starts. ..."]])
card = [
  ("What this is", "A change of the bottom menu, at Coach Milan's word, 13 December 2026. Two options, drawn to choose. Release 0.4.11."),
  ("1. The request", ""),
  ("Opportunity", "<b>Where it comes from:</b> Coach Milan, 13 December 2026, 11:16: with Chef in place of Plate there is one more tap to get into any action; that is a cost and a behavioral change for the testers, who said they liked it the way it was. <b>The job:</b> get to the Plate at once. <b>What stood in the way:</b> too many steps. <b>Why now:</b> 0.4.3 to 0.4.10 are not with the testers yet; the menu can change before they learn it."),
  ("Problem", "Since DT370 (0.4.3) the middle of the bottom menu is Chef. The Plate, the most used tool, is two taps away (Chef, then A meal), or a long press nobody is told about."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "11:16: use the Plate button as it was before and put the options into the floating Chef button on the bottom right; a long press on the Plate with other options, like Recipe builder beside the camera. 11:32: I would rather put the Chef button on the position of Clients and move Clients somewhere. 11:44: testers are already used to the floating button; covering other buttons can be solved differently. So two options: 1. the Plate and the Chef in the bottom menu, floating gone, Clients moved; the menu is always the same and fixed. 2. the Plate in the middle, Clients on the right, the Chef floating. 12:30: Draw it. 15:55, on the first drawing of option 2: for the floating option we do not need all these options; that is for the Chef, to talk to him and have suggestions; go a step back, before everything moved into the Chef's menu; check the version on production. 16:46: option 1 is still to be changed to the same starting position as on live, so no sheet menu, because we have the Plate back and all the setup is there. I asked for a change in the long press menu: a shortcut to the camera and to Recipe builder, maybe some third option. Chef Mealan also to have some speed menu after a long press. 16:57: the Plate's long press has 6 items; is it too much? 17:04: I would keep two quick ones for the camera, bar code and label; the others are on the page anyway; and the third is New recipe."),
  ("2. The solution and the decision", ""),
  ("Now, main 0.4.10", "Today, Plan, Chef, Recipes, Explorer; a coach has Clients as the sixth. Chef opens the sheet; A meal opens the Plate (DT377.1)."),
  ("On production, 0.4.2", "Checked 13 December, 15:58: chefmealan.com answers version 0.4.2. Its menu is Today, Plan, Plate, Recipes, Explorer; the round button opens the conversation with Chef Mealan, and on a plate with foods his suggestions for that plate; a long press on Plate opens the camera (DT377.2)."),
  ("Both options", "The starting position of 0.4.2: Plate opens the Plate, the Chef opens the conversation. No sheet of starts. New in both: a hold on Plate opens Barcode, Label and New recipe; a hold on the Chef opens three quick starts."),
  ("Option 1", "The Chef is the sixth item of the bottom menu, on the right: Today, Plan, Plate, Recipes, Explorer, Chef. The same six for everyone, nothing over the page. A coach's Clients moves into the menu ☰, first row, with the count on the ☰ button (DT377.3)."),
  ("Option 2", "The Chef is the round button of 0.4.2, above the menu on the right; a coach keeps Clients as the sixth item (DT377.4). The button stands on I ate it (DT377.4a), as it does on production; AC10 says how that is kept clear."),
  ("The build chat's take", "Now that both open the same conversation, the two differ only in where the Chef stands. Option 1: a fixed place, nothing covered, one menu for everyone; a coach pays one tap to Clients. Option 2: nothing to relearn for the testers; every page has to be kept clear of the button. Option 1."),
  ("Looked at, not chosen", "The Chef as a button in the top bar, on the right (said 11:20, not drawn: Coach Milan chose the place of Clients, 11:32)."),
  ("Decision", "Open: drawn for Coach Milan's choice, 13 December 2026."),
  ("3. Product model: proposed change", ""),
  ("R8, by option", model),
  ("4. The metric", ""),
  ("Counted on the screens", metric),
  ("Not shown by the pictures", "Option 2's button stepping aside while the page scrolls (AC10). Srpski. The hold menus in German."),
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
GN.CH["prod"] = ("#7a5a12", "On production, 0.4.2")
y = t.band(y, "On production, version 0.4.2 (checked 13 December, 15:58): what the testers have", 6)
y = t.row(y, 2, "0.4.2", "the Plate in the menu, the round button for the Chef", [
  ("a", "p-3a", "Today", "prod", "Today, Plan, Plate, Recipes, Explorer. The round button stands above the menu, on I ate it."),
  ("b", "p-3b", "The conversation", "prod", "The round button opens Chef Mealan: suggestions for this page, and the field to ask."),
  ("c", "p-3c", "The Plate", "prod", "Plate, one tap."),
  ("d", "p-3d", "A long press on Plate", "prod", "Open the camera: Group, Barcode, Label, Meal."),
  ("e", "p-3e", "A plate with foods", "prod", "The round button stands on Eat it."),
  ("f", "p-3f", "About this plate", "prod", "On a plate with foods the round button gives his suggestions for this plate.")],
  ["the round button", "Plate", "hold Plate", "", "the round button"])
y = t.band(y, "Option 1: the Plate and the Chef both in the bottom menu; nothing floats; Clients moves", 7)
y = t.row(y, 3, "Option 1", "the Chef as the sixth item", [
  ("a", "n-2a", "Today", "new", O1 + "Today, Plan, Plate, Recipes, Explorer, Chef. The Plate is back in the middle; the Chef stands on the right."),
  ("b", "n-2b", "The conversation", "new", O1 + "a tap on Chef opens Chef Mealan over the page, with this page's suggestions and the field to ask. No sheet."),
  ("c", "n-2c", "The Plate", "new", O1 + "one tap on Plate. The same menu here, and on every screen."),
  ("d", "n-2d", "A hold on Plate", "new", "<b>New in both:</b> half a second on Plate: three tiles, Barcode, Label, New recipe (17:04)."),
  ("e", "n-2e", "A hold on Chef", "new", "<b>New in both:</b> half a second on Chef: What should I eat now?, What's left today?, Show me how."),
  ("f", "n-2f", "A coach: the menu ☰", "new", O1 + "a coach has the same six. Clients is the first row of the menu ☰, with what waits; the ☰ button carries the count."),
  ("g", "n-2g", "German, 360 px", "new", O1 + "Heute, Plan, Teller, Rezepte, Entdecken, Chef: six words fit at 360 px.")],
  ["Chef", "Plate", "hold Plate", "hold Chef"])
y = t.band(y, "Option 2: the Plate in the middle; Clients stays; the Chef is the round button of 0.4.2", 6)
y = t.row(y, 4, "Option 2", "the round button", [
  ("a", "n-3a", "Today", "new", O2 + "five items, the Plate in the middle. The Chef is the round button above the menu. It stands on I ate it."),
  ("b", "n-3b", "The conversation", "new", O2 + "a tap on the round button opens the same conversation."),
  ("c", "n-3c", "The Plate", "new", O2 + "one tap on Plate. The round button is here too."),
  ("d", "n-3d", "A hold on Plate", "new", "<b>New in both:</b> the same menu as in option 1."),
  ("e", "n-3e", "A hold on the round button", "new", "<b>New in both:</b> the Chef's three quick starts, above the round button."),
  ("f", "n-3f", "A coach's Today", "new", O2 + "a coach keeps Clients as the sixth item, and has the round button too.")],
  ["the round button", "Plate", "hold Plate", "hold the button"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "2200")); agreeH = int(os.environ.get("AGREE_H", "1200"))
W = t.X(6) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built once an option is chosen, release 0.4.11.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT377 The bottom menu: the Plate is one tap again; where the Chef lives (two options)",
  "Drawn 13 December 2026 by the build chat, for Coach Milan's choice. Pictures from the real app, main 0.4.10; the two menus drawn into it.",
  W, end + 40, legend("Left: the request, the two options, the product model, the metric. Right: the app as it is, the version on production, then each option. Bottom: the agreement."))
