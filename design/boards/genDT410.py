# DT410, step 5 of DT411, redrawn 1 January 2027 on main 0.4.43 after the product model 4.0. Pictures: shotScan.cjs.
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
W = t.X(2 * N) - 90 + 40 + 36
L, R = GN.SX, t.X(N)  # two columns, so that the board stays under 8000: a row stands left or right
def at(side, *a):
    GN.SX = side; y = t.row(*a); GN.SX = L; return y
t.card(tk["title"], [
  ("Where it stands", "Step 5 of the way to 0.5.1 (DT411). Drawn again on 1 January 2027, after your Go on the product model 4.0."),
  ("Topic", "One topic: deciding right now about the food in front of me."),
  ("The request", "Coach Milan, 1 January, 17:20: a tool for quick calculations at the shop or other tables? Restaurant or as a guest at friends home?<br>17:23: that job to stay in the middle and replace the Plate, like Scanner.<br>17:26: That would show organic growth from my starting point. That was exactly the Scanner.<br>17:49: a restaurant scan is temporary. Served goes.<br>19:54: Why to put in Dinner? CTA should be universal. If it was from dinner tap on Today then it is something else.<br>20:13: I guess we have reading step here so chef maps what is going on in the picture. Food may be in the db or might be new. There is no option to add another photo.<br>20:27: Why it was not immediately goulash as a grouped part and then below listed foods for goulash.<br>20:35: My camera is stable and the circle around the button populates with a green line until it takes the photo, without me tapping on the round button.<br>20:37: This case had a range for restaurant foods, because it is hard to say from the menu that exact PD and other numbers. It is not clear how that menu ended up there."),
  ("Story", tk["story"]),
  ("What is wrong", "The tools are there, and hard to find. A plate is scanned on the Plate (1a). Barcode and Label need a long press (1b). A menu or a shelf is read only in the chat (1c). The dinner at friends becomes a plate first (1d, 1e). And an open slot does not show what I ate before (1h)."),
  ("What I propose", "<b>Scan</b> stands in the middle of the menu, where the Plate was. The camera opens at once. The answer is short: does it fit, how much, what goes with it. Then I have two ways, or I close it and nothing is kept."),
  ("What he does while he reads", "He names each food in the photo. Then the app looks for it: first in my foods, then in the food table. What is in neither is new, and its numbers are estimated. Each food in the answer says which one it is."),
  ("A cooked dish is a part", "Goulash is not a food. It is a part, as in a recipe, with its foods under it from the first answer on. He can't see them one by one, so it says estimated, with what is usually in it. Make a recipe keeps the part and the foods, and only the amounts go from cooked to raw."),
  ("Numbers with a range", "What someone else cooked is never exact. From a menu the range is wide, with a photo of the plate it gets smaller, from a label there is none. The app has these ranges today, in Served; they move here."),
  ("One more photo", "Add a photo stands under the photo on every answer: the table on the back of a pack, the inside of a dish, the next page of a menu. All photos are read together."),
  ("Two ways from an answer", "<b>Plan it:</b> I eat it. I say which day and slot.<br><b>Make a recipe:</b> I want to make it. Packs go on the Plate. For a cooked dish Chef Mealan writes a home version."),
  ("Where I start decides the button", "<b>From Scan in the menu:</b> Plan it, the same words as on a recipe. It opens the sheet we have, and no slot is chosen for me.<br><b>From Dinner on Today or in the Plan:</b> Put it in Dinner. I said Dinner already, so it is one tap."),
  ("The same dinner again", "It is in my past meals. I open a slot and take it from there. It does not need to be a recipe."),
  ("What changed on this board", "Make a recipe takes the place of Keep in Recipes. Served is gone from the words. Rows 4 and 5 are new, and 1d to 1h show how it goes today. After your words of 19:54: Plan it in 2d, 2e, 3a, 3b and 4a, the sheet in 3c, and row 6, from Dinner on Today. After your words of 20:13: the reading in 2c, a known and a new food in 2d, Add a photo on every answer and what it changes in 2e. After your words of 20:27: goulash as a part with its foods in 3b, 4a and 6c, the wait in 4b, and a grey connector where a screen comes by itself. After your words of 20:35: the green ring in 2b. After your words of 20:37: the restaurant is row 7, from the camera on the menu, and food that someone else cooked has a range. The dish at friends is now goulash, so one dinner runs through rows 3, 4 and 5."),
  ("What goes away", "Plate in the menu, and its long press with Barcode, Label and New plate. Barcode and Label are in the camera and under a long press on Scan. New plate is Add a recipe (DT409)."),
  ("New words", "Scan. What fits today. Put it in Dinner. Together. Scan what I eat. Create a new recipe. Your photo. In my foods. From the food table. New, estimated. New, from its label. Can fit. A plate, packs or a menu. Show all 5 dishes. Estimated, with what is usually in it. The same foods, now raw: what you buy and weigh."),
  ("The product model", "It builds on R2, R7, R8, R12 and part 4 of version 4.0."),
  ("Product model: proposed change, R12", "<b>Now:</b> Put it in Dinner makes it a meal in my day, with its photo.<br><b>New:</b> Plan it makes it a meal in a slot of a day, with its photo. A scan I open from a slot already knows the slot: its button names it, Put it in Dinner. A new food goes into my foods with the meal or the recipe, never with a scan I close.<br>The rest of R12 stays. The word Estimated gets one more sentence: They come with a range. Your Go on this board changes the model too."),
])
y = 30
y = t.band(y, "As it is, 0.4.43", 2 * N)
a = at(L, y, 1, "Three places to scan", "", [
  ("a", "n-1", "The Plate", "now", "A photo of a meal or a pack. It always starts a plate."),
  ("b", "n-2", "A long press on Plate", "now", "Barcode and Label. Nobody sees that they are there."),
  ("c", "n-3", "The chat with Chef", "now", "A photo of a menu or a shelf, and I'm out, what do I take?"),
  ("i", "n-9", "The wait after a photo", "now", "The page goes grey, with one line.")], [])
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
  ("b", "s-2", "The camera", "new", "The one we have. New here: I hold still, the green ring fills for a second, and he takes the photo."),
  ("c", "s-17", "He reads", "new", "New here: the photo stays, and his card shows that he works. It is the card we have."),
  ("d", "s-18", "One I have, one is new", "new", "The quark is in my foods. The brownie is new, so its numbers are estimated, and he says what helps."),
  ("e", "s-3", "With the table on its back", "new", "Read again with both photos. Now the numbers are from the label.")], ["Scan", "~By itself, when I hold still. Or I tap the round button", "~By itself, when he has read it", "Add a photo, then camera and reading again"])
a = at(L, a, 3, "At friends", "", [
  ("a", "s-20", "I hold the camera over the plate", "new", "Scan in the menu opened it. He takes the photo when I hold still."),
  ("b", "s-5", "What is on the plate", "new", "Goulash is a part, and its foods stand under it. Someone else cooked it, so every number is a range."),
  ("c", "s-13", "Which day, which slot", "new", "The sheet we have. It opens on today, and I tap Dinner."),
  ("d", "s-6", "Today", "new", "Goulash stands in Dinner. Drawn after 20:00, so it counts.")], ["~By itself, after he has read it (2c)", "Plan it", "Dinner, then Done"])
a = at(L, a, 6, "I start from Dinner on Today", "", [
  ("a", "s-14", "Today", "new", "Dinner is open, and I tap it."),
  ("b", "s-15", "Dinner", "new", "New: From my past meals, and Scan what I eat."),
  ("c", "s-16", "The answer knows the slot", "new", "I came from Dinner, so the button says Dinner. From Lunch it says Lunch."),
  ("d", "s-6", "Today", "new", "One tap, and it stands there.")], ["Dinner", "Scan what I eat, then camera and reading (2b, 2c)", "Put it in Dinner"])
b = at(R, y, 4, "I want to cook that goulash", "", [
  ("a", "s-7", "The same answer", "new", "Goulash is a part, and its foods stand under it. Make a recipe takes the place of Keep in Recipes."),
  ("b", "s-19", "He writes a home version", "new", "The same part and the same foods are on the Plate at once. Above them he works on the raw amounts."),
  ("c", "s-8", "The same foods, now raw", "new", "Cooked beef 135 g needs about 180 g raw. This is what I buy and weigh. The card is the one we have."),
  ("d", "s-9", "My recipe", "new", "Goulash is still a part with its foods under it. It says where it came from.")], ["Make a recipe", "~By itself, when he is ready", "Use these foods"])
b = at(R, b, 5, "The same dinner a week later", "", [
  ("a", "s-10", "Next Friday in the Plan", "new", "Dinner is open. Only Scan in the menu is new here."),
  ("b", "s-11", "From my past meals", "new", "New: my past meals stand first, and Scan what I eat."),
  ("c", "s-12", "It is my Dinner", "new", "Still estimated. 1 January stays as it was.")], ["Dinner", "Goulash with rice"])
b = at(R, b, 7, "In a restaurant", "", [
  ("a", "s-21", "I hold the camera over the menu", "new", "The same Scan. He sees by himself that it is a menu."),
  ("b", "s-22", "He reads", "new", "The same card as in 2c."),
  ("c", "s-4", "What fits today", "new", "A menu has names, no amounts. So each dish has a range. Can fit: a part of the range fits."),
  ("d", "s-23", "The dish I tapped", "new", "I can decide now. He says what makes the range smaller."),
  ("e", "s-24", "With the plate on the table", "new", "Now he sees the amount: 570 to 930 kcal, before it was 550 to 1,050.")], ["~By itself, when I hold still", "~By itself, when he has read it", "Goulash with rice", "Add a photo of the plate, then reading again"])
ya = max(a, b, 30 + int(os.environ.get("CARD_H", "1700")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">What gets built. Nothing is built yet.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "740")))
write(t, sys.argv[1], "DT410 " + tk["title"],
  "Drawn on 1 January 2027 on main 0.4.43. Every picture is the real app; what is new is set in. No code yet. One line of the product model changes with it, R12.",
  W, end + 20, legend("Grey arrow: no tap, it comes by itself. Left: the ticket. Right: as it is, then new. Bottom: what gets built."))
