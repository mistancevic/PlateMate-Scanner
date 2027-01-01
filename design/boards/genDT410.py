# DT410, step 5 of DT411, drawn again 1 January 2027, 21:05, from the app's own pages, on main 0.4.43 after the product model 4.0. Pictures: shotScan.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, legend, write
GN.NH = 76
GN.CH["now"] = ("#53627f", "As it is, 0.4.43")
GN.CH["new"] = ("#2a72d9", "New, drawn for your Go")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT410", json.load(open(f"{HERE}/assetsDT410.json")), json.load(open(f"{HERE}/sizesDT410.json")))
tk = json.load(open(f"{HERE}/ticketDT410.json"))
N = 5
W = t.X(3 * N) - 90 + 40 + 36
C1, C2, C3 = GN.SX, t.X(N), t.X(2 * N)  # three columns, so that the board stays under 8000
def at(side, *a):
    GN.SX = side; y = t.row(*a); GN.SX = C1; return y
t.card(tk["title"], [
  ("Where it stands", "Step 5 of the way to 0.5.1 (DT411). Drawn again on 1 January 2027, 21:32, from the Plate's page and the design rules."),
  ("Topic", "One topic: deciding right now about the food in front of me."),
  ("The request", "Coach Milan, 1 January, 17:20: a tool for quick calculations at the shop or other tables? Restaurant or as a guest at friends home?<br>17:23: that job to stay in the middle and replace the Plate, like Scanner.<br>19:54: CTA should be universal. If it was from dinner tap on Today then it is something else.<br>20:13: I guess we have reading step here. There is no option to add another photo.<br>20:27: Why it was not immediately goulash as a grouped part and then below listed foods for goulash.<br>20:35: the circle around the button populates with a green line until it takes the photo.<br>20:37: this case had a range for restaurant foods. It is not clear how that menu ended up there.<br>20:51: if I need to edit mapped values from Chef, I want to do it on the spot. I am just in scan mode and no need recipe, nor plan.<br>20:56: check all the components that you draw here are matching current ones. If there is a difference, let me know.<br>21:03: we craft Auto mode chip so it is there by default.<br>21:32: If something is Auto that covers every option. It can't be auto and other options are excluded. Retake is rather Remove, as an option on the photo; Add photo as well. Nutri card: we have for such case the card already. Chef Mealan's messages have its design.<br>21:44: If a change is needed you have to let me know, so we decide to update it or create a new one.<br>21:50: I want to see that it is Auto mode. Or remove that chip that lists all the possibilities. No one reads there. On the bottom is also a long CTA, perceived as info."),
  ("Story", tk["story"]),
  ("What is wrong", "The tools are there, and hard to find. The camera has four chips, and I have to know which one is mine (1j). Barcode and Label need a long press (1b). A menu is read only in the chat (1c). To change one amount I must go on to the Plate (1d, 1e). And an open slot does not show what I ate before (1h)."),
  ("What I propose", "<b>Scan</b> stands in the middle of the menu, where the Plate was. The camera opens at once and reads everything. The answer is the page I know from the Plate and Recipe builder."),
  ("The camera", "<b>Today:</b> Group, Barcode, Label, Meal, a line of text under them, and a long button at the bottom.<br><b>New:</b> one switch, <b>Auto</b> and <b>Manual</b>. Auto sees what it is and takes the photo by itself. With Manual I take it. Both read everything. The line of text and the long button are gone."),
  ("The photos", "The photo has its <b>✕</b> in the corner. Under it is the row of photos of a recipe, with <b>Add</b> at its end. Retake is gone: ✕, and the camera is there again."),
  ("The numbers", "The PD card of the app. Its letters open the Nutrition table of the app (3c). There is no other table."),
  ("What Chef Mealan says", "In his white card with the ✕, as everywhere."),
  ("On the spot", "The foods are the rows I know. I type the amount, swap, remove or add. No recipe, no plan. If he took it for something else, I write or say it under Tell Chef Mealan."),
  ("A cooked dish is a part", "Goulash is not a food. It is a part, with its foods under it from the first answer on. Make a recipe keeps the part and the foods, and only the amounts go from cooked to raw."),
  ("Numbers with a range", "What someone else cooked is never exact. From a menu the range is wide, with a photo of the plate it gets smaller, from a label there is none. Chef Mealan says it in his message, and a menu shows it in its rows. The PD card shows the middle."),
  ("What I do with it", "<b>Plan it:</b> I say which day and slot.<br><b>Make a recipe:</b> I want to make it.<br>Both are the blocks I know. Or I close it, and nothing is kept."),
  ("Where I start decides the button", "<b>From Scan in the menu:</b> Plan it. It opens the sheet we have, and no slot is chosen for me.<br><b>From Dinner on Today or in the Plan:</b> Put it in today's dinner. I said Dinner already, so it is one tap."),
  ("What I looked at and did not take", "<b>Auto next to Barcode and Label:</b> it leaves options out.<br><b>Auto and all five chips:</b> six do not fit on a phone.<br><b>The page of a read photo:</b> it is older than the design rules, and it shows."),
  ("What goes away", "In the menu: Plate, and its long press. In Scan: the four chips, the line under them, the long button Auto shot, Retake, + Photo, the chips of foods, Continue on the Plate, Ate it. A barcode typed by hand stays in Add foods. New plate is Add a recipe (DT409)."),
  ("New words", "Scan. Auto. Manual. What fits today. Back to the camera. Put it in today's dinner. Search recipes and meals. From my past meals. And what Chef Mealan says about a range."),
  ("The product model", "It builds on R2, R7, R8, R12 and part 4 of version 4.0."),
  ("Product model: proposed change, R12", "<b>Now:</b> Put it in Dinner makes it a meal in my day, with its photo.<br><b>New:</b> Plan it makes it a meal in a slot of a day, with its photo. A scan I open from a slot already knows the slot, and its button names it. What he read is corrected in the scan. A new food goes into my foods with the meal or the recipe, never with a scan I close.<br>The rest of R12 stays. The word Estimated gets one more sentence: They come with a range. Your Go on this board changes the model too."),
])
y = 30
y = t.band(y, "As it is, 0.4.43", 3 * N)
a = at(C1, y, 1, "Where I scan today", "", [
  ("a", "n-1", "The Plate", "now", "A photo of a meal or a pack. It always starts a plate."),
  ("j", "n-10", "The camera", "now", "Four chips, and I have to choose. The ring is in Group, not in Meal."),
  ("b", "n-2", "A long press on Plate", "now", "Barcode and Label. Nobody sees that they are there."),
  ("c", "n-3", "The chat with Chef", "now", "The only place for a photo of a menu."),
  ("i", "n-9", "The wait after a photo", "now", "The page goes grey, with one line.")], [])
b = at(C2, y, 1, "Goulash at friends", "", [
  ("d", "n-4", "The photo is read", "now", "An old page, older than the design rules. To change an amount I go on to the Plate."),
  ("e", "n-5", "It is a plate", "now", "Here the amount is typed. Make a recipe stands far down."),
  ("f", "n-6", "The home version", "now", "This part is good. It stays as it is.")], ["Continue on the Plate", "Make a recipe"])
c = at(C3, y, 1, "The same dinner again", "", [
  ("g", "n-7", "Next Friday in the Plan", "now", "Dinner is open."),
  ("h", "n-8", "Pick a meal", "now", "My recipes and some starters. No search, no past meals.")], ["Dinner"])
y = t.band(max(a, b, c), "New: one tap", 3 * N)
a = at(C1, y, 2, "In a shop", "", [
  ("a", "q-1", "Scan is in the middle", "new", "One tap, from every page."),
  ("b", "w-2", "The camera, in Auto", "new", "I see that it is Auto. It reads everything. I hold still, the green ring fills, and he takes the photo."),
  ("c", "w-3", "He reads", "new", "The photo stays, and his card shows that he works. It is the card we have."),
  ("d", "w-4", "Packs. One is new", "new", "✕ removes the photo, Add takes one more. He says what is new, in his own card."),
  ("e", "w-5", "With the table on its back", "new", "Both photos stand in the row, and are read together. The numbers are from the label.")], ["Scan", "~By itself, when I hold still. Or I tap the round button", "~By itself, when he has read it", "Add, then camera and reading again"])
a = at(C1, a, 3, "At friends", "", [
  ("a", "w-6", "The same camera, a plate", "new", "I choose nothing. He sees that it is a plate."),
  ("b", "w-7", "What is on the plate", "new", "Photo, PD card, his message, the foods in their parts: the page I know. The range is in his message."),
  ("c", "w-7n", "Nutrition", "new", "A tap on the letters. It is the table we have since 0.4.39."),
  ("d", "q-8", "Which day, which slot", "new", "The sheet we have. It opens on today, and I tap Dinner."),
  ("e", "q-9", "Today", "new", "Goulash stands in Dinner, with its photo. Drawn after 20:00, so it counts.")], ["~By itself, after he has read it (2c)", "The letters in the PD card", "Plan it", "Dinner, then Done"])
a = at(C1, a, 8, "I correct him on the spot", "", [
  ("a", "w-22", "I tap the amount of Beef", "new", "The food rows of the Plate. Nothing to open first."),
  ("b", "w-23", "I type 180", "new", "No ~ any more: I said it. Goulash, PD and his message follow at once.")], ["180 in the field"])
b = at(C2, y, 4, "I want to cook that goulash", "", [
  ("a", "w-10", "The same answer", "new", "Make a recipe is the block we have on the Plate."),
  ("b", "s-19", "He writes a home version", "new", "The same part and the same foods at once. Above them he works on the raw amounts."),
  ("c", "s-8", "The same foods, now raw", "new", "Cooked beef 135 g needs about 180 g raw. The card is the one we have."),
  ("d", "s-9", "My recipe", "new", "Goulash is still a part. It says where it came from.")], ["Make a recipe", "~By itself, when he is ready", "Use these foods"])
b9 = at(t.X(N + 3), b, 9, "I take the photo myself", "", [
  ("a", "w-24", "I tap Manual", "new", "The switch of the camera we have, with two words."),
  ("b", "w-25", "Manual", "new", "No ring. He waits for my tap, and still sees what it is.")], ["Manual"])
b = at(C2, b, 5, "The same dinner a week later", "", [
  ("a", "q-11", "Next Friday in the Plan", "new", "Dinner is open. Only Scan in the menu is new here."),
  ("b", "q-12", "From my past meals", "new", "The sheet we have. New: the search, my past meals first, and the photo button."),
  ("c", "q-13", "It is my Dinner", "new", "Still estimated. 1 January stays as it was.")], ["Dinner", "Goulash with rice"])
b = at(C2, b, 6, "I start from Dinner on Today", "", [
  ("a", "q-14", "Today", "new", "Dinner is open, and I tap it."),
  ("b", "q-15", "Dinner", "new", "The same sheet as in 5b. The photo button is under the lists."),
  ("c", "w-16", "The answer knows the slot", "new", "I came from Dinner, so the button says dinner. From Lunch it says lunch."),
  ("d", "q-9", "Today", "new", "One tap, and it stands there.")], ["Dinner", "Photo of a meal or a pack, then camera and reading (2b, 2c)", "Put it in today's dinner"])
c = at(C3, y, 7, "In a restaurant", "", [
  ("a", "w-17", "The same camera, the menu", "new", "I hold it over the menu. He sees that it is a menu."),
  ("b", "w-18", "He reads", "new", "The same card as in 2c."),
  ("c", "w-19", "What fits today", "new", "A menu has names, no amounts, so each dish has a range. The rows are those of a slot's sheet."),
  ("d", "w-20", "The dish I tapped", "new", "I can decide now. The range is wide, and he says what makes it smaller."),
  ("e", "w-21", "With the plate on the table", "new", "Now he sees the amount: 570 to 950 kcal. Before it was 460 to 1,110.")], ["~By itself, when I hold still", "~By itself, when he has read it", "Goulash with rice", "Add a photo of the plate, then reading again"])
# the list of blocks: rule of 1 January 2027, 20:56 (docs/ticket-form.md)
SAME = [("The camera: frame, green ring, Your photos", "CameraView, Group's own"), ("Chef Mealan is reading the picture", "ThinkingCard"), ("The name to edit, and the photo, 4:3", "Plate, PhotoShown (D15)"), ("PD card with its letters, and the Nutrition table", "PdCard (D14), NutritionTable"), ("What Chef Mealan says", "ChefLine (D17, D19)"), ("Fit to my target. The foods in parts, with amount, swap and remove. + Add foods", "The Plate"), ("The blocks Plan and Recipe", "The Plate (D16)"), ("The sheet Plan it", "The recipe's sheet"), ("The home version and its card", "HomeOffer, DT402"), ("My recipes and starters in a slot's sheet", "PickSheet"), ("The rows on Today and in the Plan", "Today, Plan")]
CHG = [("1. Camera: the switch on top", "Group, Barcode, Label, Meal", "Auto, Manual"), ("1. Camera: the line under it", "One for each mode", "None"), ("1. Camera: the long button at the bottom", "Auto shot: hold still, tap for manual", "None. It is the switch on top"), ("2. Photo: take it again", "The button Retake under the photo", "✕ on the photo"), ("3. Row of photos: one more", "The button + Photo. The row is written in two places", "Add, in the row. One component, same look"), ("5. Row of that sheet, for a menu", "One number", "A range"), ("Anything Chef Mealan should know?", "A page before he reads", "Not in a scan. I say it on the answer"), ("Where the blocks Plan and Recipe stand", "Plan on top, Recipe below", "Both below the foods"), ("4. A slot's sheet", "My recipes and starters", "Also a search, my past meals, a photo button"), ("4. Create a new meal on the Plate", "", "Create a new meal"), ("6. Tell Chef Mealan: its grey line", "Tap a food above, or write what is missing", "Write what it is, or what is missing")]
CHG.sort(key=lambda x: x[0][0] if x[0][0].isdigit() else "7")
NEW = [("One read for everything", "He sees by himself: plate, packs, label, barcode or menu"), ("A dish as a part with its foods", "From the first answer on. Parts are there in recipes today"), ("What fits today", "A menu as a list of dishes with ranges, in the rows of a slot's sheet"), ("Put it in today's dinner", "When I came from that slot")]
def tb(head, rows, w): return '<table style="border-collapse:collapse;width:100%;font-size:15px;line-height:1.35">' + "<tr>" + "".join(f'<th style="text-align:left;padding:7px 8px;border-bottom:2px solid #c9d3e6;width:{x}%">{h}</th>' for h, x in zip(head, w)) + "</tr>" + "".join("<tr>" + "".join(f'<td style="padding:7px 8px;border-bottom:1px solid #e3e8f2;vertical-align:top;{"font-weight:800" if k == 0 else ""}">{x or "The same button"}</td>' for k, x in enumerate(r)) + "</tr>" for r in rows) + "</table>"
def box(col, title, inner): return f'<div style="background:#fff;border:2px solid {col};border-radius:12px;padding:14px 16px;margin-bottom:20px"><div style="display:inline-block;background:{col};color:#fff;border-radius:999px;padding:4px 14px;font-size:16px;font-weight:900;margin-bottom:8px">{title}</div>{inner}</div>'
t.B.html.append(f'<div data-blocks style="position:absolute;left:{C3}px;top:{c}px;width:{N * 260 + (N - 1) * 90}px"><div style="font-size:22px;font-weight:900;color:#123a7a;border-bottom:3px solid #123a7a;padding-bottom:8px;margin-bottom:16px">Every block, checked against the code of 0.4.43</div>'
  + box("#2a72d9", "New, not in the app", tb(["Block", "What it is"], NEW, [34, 66])) + box("#b86e00", "In the app, and it changes. Six components to update, his yes at 21:50", tb(["Block", "Today", "In Scan"], CHG, [30, 34, 36])) + box("#53627f", "As it is in the app", tb(["Block", "Where it is today"], SAME, [62, 38]))
  + '<div style="font-size:15px;line-height:1.5;color:#3d4a63;background:#fff8d6;border-radius:8px;padding:10px 12px"><b>What the app can do and Scan can not:</b> type a barcode by hand (it stays in Add foods), and Ate it (R9 says no button for eating; Plan it on today is enough).</div></div>')
c += int(os.environ.get("BLOCKS_H", "1440"))
t.B.html.append(f'<div style="position:absolute;left:{C3}px;top:{c}px;width:{N * 260 + (N - 1) * 90}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">What gets built. Nothing is built yet.</div>')
k = len(t.B.html)
end = t.agreement(c + 64, N * 260 + (N - 1) * 90, tk, int(os.environ.get("AGREE_H", "2550")))
t.B.html[k] = t.B.html[k].replace("left:20px", f"left:{C3}px", 1)
ya = end = max(a, b, end, 30 + int(os.environ.get("CARD_H", "2200")))
print("ends", a, b, c, ya, end)
write(t, sys.argv[1], "DT410 " + tk["title"],
  "Drawn on 1 January 2027 on main 0.4.43, from the Plate's page and the design rules. What is new is set in. No code yet. One line of the product model changes with it, R12.",
  W, end + 20, legend("Grey arrow: no tap, it comes by itself. Left: the ticket. Then as it is, then new. Right, under row 7: every block, same, changed or new, and what gets built."))
