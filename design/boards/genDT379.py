# DT379 (build chat, 15 December 2026; redrawn 09:58 for every door): nothing takes over the screen. Pictures from shotDT379.cjs and shotDT379b.cjs (main
# 0.4.13) and Coach Milan's screenshot of 14 December 23:31. Run: python3 genDT379.py <out.dc.html>
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.13")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT379", json.load(open(f"{HERE}/assetsDT379.json")), json.load(open(f"{HERE}/sizesDT379.json")))
tk = json.load(open(f"{HERE}/ticketDT379.json"))
answers = table(["The old screen's answer", "Where it is now"], [
  ["Ate it", "Meal and day: a meal that has passed counts as eaten at its time (R9)"],
  ["Clear it, Clear my plate", "Empty plate, under the foods; a plate in My recipes is removed there"],
  ["Keep working on it", "The plate itself"],
  ["Save for later, Save my plate for later", "Not needed: a Draft waits by itself (R9); a plate before goes to My recipes"],
  ["Start a new plate", "What the door does by itself"],
  ["Add to my plate", "On the door, under its button: Add to my plate with {plate}"],
  ["Back to the recipe, the Plan, the chat, Cancel", "Not needed: nothing happens before I tap"],
  ["Undo, Open it in My recipes (the box of today)", "Go: one line, ✕, one button at most"]])
doors = table(["Door, with foods on the Plate", "As it is, 0.4.13", "New"], [
  ["Open the Plate, a plate from earlier", "Did you eat it? (1b)", "The plate as left, one line (2b)"],
  ["New recipe, Edit recipe, Prep steps", "Your plate is not empty, Start a new plate (5b)", "Recipe builder at once, the line, no button (6b)"],
  ["Put it on the Plate, a meal from the Plan, the chat's idea, a recipe from a photo or a link", "Your plate is not empty, Add or Start new (7b)", "Both choices on the recipe page (8a); Put it on the Plate: its own plate and the line (8b); Add to my plate with: joins mine (8c)"],
  ["A photo, Read the plate", "A warning, then Your plate is not empty (9a, 9b)", "Both choices under the photo, no warning (10a); Read the plate: its own plate and the line (10b)"],
  ["Prepare it", "Save my plate for later, Clear my plate (11b)", "Preparing at once, the line, no button (12b)"],
  ["A food onto a plate from earlier", "Your plate is not empty, from {when}", "It joins the plate, as left (AC14)"],
  ["A food or words onto a plate of now", "Words ask; a food joins", "Both join (AC14)"]])
lines = table(["Line", "English", "Srpski (confirmed by Claude)", "German (Beta)"], [
  ["plate.sinceLine", "This plate is from {when}, and is not in a meal, so it does not count in today's kcal and protein. If you ate it, choose its meal in Meal and day, just below.", "Ovaj tanjir je od {when}, i nije u obroku, pa se ne računa u današnje kcal i proteine. Ako je pojeden, izaberi njegov obrok u Obrok i dan, odmah ispod.", "Dieser Teller ist von {when}, und in keiner Mahlzeit, also zählt er nicht zu den kcal und dem Protein von heute. Wenn du ihn gegessen hast, wähle seine Mahlzeit unter Mahlzeit und Tag, gleich darunter."],
  ["plate.did.dish", "You put {new} on the Plate.", "Stavljaš {new} na Tanjir.", "Du hast {new} auf den Teller gelegt."],
  ["plate.did.photo", "You put the photo's foods on the Plate.", "Stavljaš namirnice sa fotografije na Tanjir.", "Du hast die Lebensmittel vom Foto auf den Teller gelegt."],
  ["plate.did.newRecipe", "You started a new recipe.", "Počinješ novi recept.", "Du hast ein neues Rezept begonnen."],
  ["plate.did.edit", "You opened {new} to edit.", "Otvaraš {new} za izmenu.", "Du hast {new} zum Bearbeiten geöffnet."],
  ["plate.did.prepare", "You started preparing {new}.", "Počinješ pripremu za {new}.", "Du hast mit der Zubereitung von {new} begonnen."],
  ["plate.keptAs", "To keep your plate {plate}, it is saved in My recipes as a Draft.", "Da se ne izgubi, tvoj tanjir {plate} je sačuvan u Mojim receptima kao Nacrt.", "Damit dein Teller {plate} erhalten bleibt, ist er in Meine Rezepte als Entwurf gespeichert."],
  ["plate.notInMeal", "It was not in a meal, so it does not count in today's kcal and protein.", "Nije bio u obroku, pa se ne računa u današnje kcal i proteine.", "Er war in keiner Mahlzeit, also zählt er nicht zu den kcal und dem Protein von heute."],
  ["plate.staysInMeal", "It stays in {meal} {day}, {planned or eaten}, with its {kcal} kcal and {protein} g protein.", "Ostaje u obroku {meal} {day}, {planiran ili pojeden}, sa {kcal} kcal i {protein} g proteina.", "Er bleibt in {meal} {day}, {geplant oder gegessen}, mit {kcal} kcal und {protein} g Protein."],
  ["plate.shortName", "{a}, {b} and {n} more", "{a}, {b} i još {n}", "{a}, {b} und {n} weitere"],
  ["plate.addWith (new label)", "Add to my plate with {plate}", "Dodaj na moj tanjir uz {plate}", "Zu meinem Teller mit {plate} hinzufügen"]])
names = table(["The plate's name", "In the line"], [
  ["A name up to 30 characters", "As it is, in bold"],
  ["A longer name", "Cut at a word, with … (Sunday roast with potatoes…); the full name stays in My recipes"],
  ["No name, one or two foods", "Their names, as today (Chicken and rice)"],
  ["No name, three foods or more", "The first two and a count (Chicken breast, Rice and 3 more); the Draft in My recipes gets the same name"],
  ["The new plate's name, {new}", "The same rules"]])
model = table(["Where", "Now", "Proposed"], [
  ["R11 (new)", "No rule. Each door asks its own question first (DT131, DT313, B146, DT212, DT314, DT364 B).", "R11. Nothing takes over the screen. A door does what I tapped. With foods on the Plate, a door that brings its own plate opens it at once, and the plate before is saved in My recipes; on the new plate Chef Mealan's line says what I did, that my plate is saved in My recipes as a Draft to keep it, and whether it counts in today's kcal and protein, with no button. Where adding is an answer, the door shows both choices where I act: Put it on the Plate, and Add to my plate with {plate}. A plate in a meal stays in that meal. A food joins a plate of now. A plate from earlier opens as it is, with one line from Chef Mealan. Only a question about what the new thing is may stand before it."],
  ["Log", "", "15 Dec 2026: R11 (DT379, board Stories332, Go). Coach Milan."]])
card = [
  ("What this is", "A ticket opened at Coach Milan's word, 15 December 2026, from his own use of 0.4.13; redrawn at 09:58 for every screen that takes over. Release 0.4.14."),
  ("1. The request", ""),
  ("Opportunity", "<b>Where it comes from:</b> Coach Milan's phone, 14 December 23:31 (DT379.3a), and his words of 15 December. <b>The job:</b> tap a door and be there: go on with a plate, start a recipe, put one on the Plate. <b>What stood in the way:</b> a screen that takes over and asks first. <b>Why now:</b> it stands in front of the main doors, before 0.4.x reaches the testers."),
  ("Problem", "With foods on the Plate, almost every door covers the screen with a question about the plate that is there: Did you eat it?, Your plate is not empty, Before you cook your plate. They inform more than they help; the thing I tapped waits behind them."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "07:34: this is the screen I referred to earlier as annoying and distracting from the flow. From my perspective it is more an informative screen than part of the process and the flow. 09:52: I had this screen also while starting a new recipe when there was something on the Plate. 09:58: It is about the screen taking over scenarios. Not just one case. Draw it."),
  ("2. The solution and the decision", ""),
  ("Now, main 0.4.13", "Seven doors ask first (table below; rows 1, 5, 7, 9, 11). The answer Start a new plate already saves the plate before in My recipes and shows a box with Open it in My recipes and Undo on the new plate."),
  ("Proposed", "One rule: no screen covers the flow; each of its reasons gets a place. The choice add or new sits on the door where I act: Put it on the Plate, and under it Add to my plate with Chicken and rice (only with foods on the Plate). The protection: my plate is saved in My recipes as a Draft by itself. The information: one line from Chef Mealan, in his white card, ✕ and no button: what I did, why my plate was saved, whether it counts in today's kcal and protein. A plate from earlier opens as left, with its line (2b); a food joins it."),
  ("Every door", doors),
  ("Every answer has its place", answers),
  ("Stays", "Questions about what the new thing is, not about the plate in the way: a photo already a meal of that day, a photo of foods already on the plate (B152), a second photo soon after a meal, a cook still open, a food scanned while cooking."),
  ("Looked at, not chosen", "Add to my plate by itself for every door: a recipe would join a plate from earlier. A smaller box with the same buttons before the door: still a question before what I tapped."),
  ("Decision", "Waiting for Coach Milan's Go."),
  ("3. Product model", model),
  ("4. Words", ""),
  ("New lines and one new label", lines),
  ("The name in the line", names),
]
t.card("Nothing takes over the screen", card)
y = 30
y = t.band(y, "As it is, main 0.4.13: a screen covers the Plate and asks first", 4)
y = t.row(y, 1, "A plate from 12:58, at 23:31", "foods in no meal", [
  ("a", "a-1a", "Today", "now", "The dot on Plate: a plate waits."),
  ("b", "a-1b", "The Plate", "now", "Did you eat it? Ate it, Save for later, Keep working on it, Clear it, and the help line. The plate is hidden."),
  ("c", "a-1c", "Keep working on it", "now", "Only now the plate: its foods, Draft, the PD card.")],
  ["Plate", "Keep working on it"])
y = t.band(y, "New: the plate opens as it is, with one line", 4)
y = t.row(y, 2, "The same plate", "", [
  ("a", "a-1a", "Today", "same", "No change: the dot on Plate."),
  ("b", "n-2b", "The Plate", "new", "<b>New:</b> the plate at once, Draft. Chef Mealan's line above Meal and day: This plate is from today, 12:58, and is not in a meal, so it does not count in today's kcal and protein. If you ate it, choose its meal in Meal and day, just below."),
  ("c", "n-2c", "Meal and day", "same", "No change: the sheet, Lunch 13:45, not eaten."),
  ("d", "n-2d", "Lunch chosen", "new", "<b>New:</b> In Plan, eaten at Lunch's time (R9). The line is gone.")],
  ["Plate", "Meal and day", "Lunch"])
y = t.row(y, 3, "Recipe builder, on his phone", "0.4.13, 14 December 23:31", [
  ("a", "a-3a", "Recipe builder", "now", "His screenshot: New recipe covered by the same screen. New: Recipe builder opens with the same line, no screen (AC5).")],
  [])
y = t.row(y, 4, "Srpski and German, 360 px", "the line fits", [
  ("a", "n-4a", "Srpski", "new", "Ovaj tanjir je od danas, 12:58, i nije u obroku, ..."),
  ("b", "n-4b", "German", "new", "Dieser Teller ist von heute, 12:58, und in keiner Mahlzeit, ...")],
  [])
y = t.band(y, "New recipe with foods on the Plate. As it is, main 0.4.13", 4)
y = t.row(y, 5, "Chicken and rice since 12:50, at 13:05", "a plate of now", [
  ("a", "a-5a", "A long press on Plate", "now", "Barcode, Label, New recipe."),
  ("b", "a-5b", "Your plate is not empty", "now", "The screen asks first. Start a new plate is the only answer."),
  ("c", "a-5c", "Recipe builder", "now", "Empty. Chicken and rice was saved in My recipes, but nothing here says so.")],
  ["New recipe", "Start a new plate"])
y = t.row(y, 6, "New", "", [
  ("a", "n-6a", "A long press on Plate", "same", "No change."),
  ("b", "n-6b", "Recipe builder", "new", "<b>New:</b> at once. Chef Mealan's line: You started a new recipe. To keep your plate Chicken and rice, it is saved in My recipes as a Draft. It was not in a meal, so it does not count in today's kcal and protein. ✕, no button.")],
  ["New recipe"])
y = t.band(y, "A recipe onto the Plate. As it is, then new", 4)
y = t.row(y, 7, "Lentil soup, from Recipes", "as it is", [
  ("a", "a-7a", "Lentil soup", "now", "Put it on the Plate."),
  ("b", "a-7b", "Your plate is not empty", "now", "Add to my plate, Start a new plate, Back to the recipe."),
  ("c", "a-7c", "Add to my plate", "now", "Lentil soup next to chicken and rice, as one dish.")],
  ["Put it on the Plate", "Add to my plate"])
y = t.row(y, 8, "New", "", [
  ("a", "n-8x", "Lentil soup", "new", "<b>New:</b> with foods on the Plate, both choices here: Put it on the Plate, and under it Add to my plate with Chicken and rice."),
  ("b", "n-8a", "The Plate", "new", "<b>New:</b> Lentil soup on its own plate at once. Chef Mealan's line: what I did, why my plate was saved, whether it counts. ✕, no button."),
  ("c", "a-7c", "Add to my plate with Chicken and rice", "same", "From 8a's second button: no change, the result of today's Add to my plate. Nothing is saved, no line.")],
  ["Put it on the Plate", ""])
y = t.band(y, "A photo onto the Plate. As it is, then new", 4)
y = t.row(y, 9, "Eggs and oats on the Plate", "as it is", [
  ("a", "a-9a", "The photo", "now", "A warning before the read: Your plate is not empty."),
  ("b", "a-9b", "Your plate is not empty", "now", "Add to my plate, Start a new plate, Remove the photo.")],
  ["Read the plate"])
y = t.row(y, 10, "New", "", [
  ("a", "n-10a", "The photo", "new", "<b>New:</b> no warning. Read the plate, and under it, on its own row on the right, Add to my plate with Eggs and oats."),
  ("b", "n-10b", "The Plate", "new", "<b>New:</b> the photo's plate at once. Chef Mealan's line, ✕, no button.")],
  ["Read the plate"])
y = t.band(y, "Prepare it with foods on the Plate. As it is, then new", 4)
y = t.row(y, 11, "Lentil soup, from Recipes", "as it is", [
  ("a", "a-11a", "Lentil soup", "now", "Prepare it."),
  ("b", "a-11b", "Before you cook", "now", "Save my plate for later, Clear my plate, Cancel."),
  ("c", "a-11c", "Preparing", "now", "My plate waits in Saved for later; nothing here says so.")],
  ["Prepare it", "Save my plate for later"])
y = t.row(y, 12, "New", "", [
  ("a", "a-11a", "Lentil soup", "same", "No change."),
  ("b", "n-12a", "Preparing", "new", "<b>New:</b> at once. Chef Mealan's line: You started preparing Lentil soup. To keep your plate Chicken and rice, it is saved in My recipes as a Draft. It was not in a meal, so it does not count in today's kcal and protein. ✕, no button.")],
  ["Prepare it"])
y = t.band(y, "New: the name in the line", 4)
y = t.row(y, 13, "Lentil soup onto the Plate", "no name, a long name, Srpski and German", [
  ("a", "n-13a", "No name, five foods", "new", "<b>New:</b> Chicken breast, Rice and 3 more. The Draft in My recipes gets the same name."),
  ("b", "n-13b", "A long name", "new", "<b>New:</b> Sunday roast with potatoes…, cut at a word."),
  ("c", "n-13c", "Srpski, 360 px", "new", "Stavljaš Lentil soup na Tanjir. Da se ne izgubi, tvoj tanjir ... je sačuvan u Mojim receptima kao Nacrt. ..."),
  ("d", "n-13d", "German, 360 px", "new", "Du hast Lentil soup auf den Teller gelegt. Damit dein Teller ... erhalten bleibt, ist er in Meine Rezepte als Entwurf gespeichert. ...")],
  [])
y = t.row(y, 14, "Lentil soup onto a plate in a meal", "Chicken and rice planned for Lunch", [
  ("a", "n-13e", "A plate in a meal", "new", "<b>New:</b> It stays in Lunch today, planned, with its 482 kcal and 51 g protein. Eaten: It stays in Breakfast today, eaten, ...; another day: It stays in Lunch on Monday, planned, ...")],
  [])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1700")); agreeH = int(os.environ.get("AGREE_H", "1100"))
W = t.X(4) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.14. Waiting for Coach Milan\'s Go.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT379 Nothing takes over the screen: what I tap happens, the plate before waits in My recipes",
  "Drawn 15 December 2026 by the build chat, redrawn for every door at 09:58, at 11:38 with one line and one button at most, and at 11:50 and 12:21 with what I did, why my plate was saved and what it changes, and at 12:36 with both choices where I act. Pictures from the real app, main 0.4.13, the new parts drawn in and outlined blue; DT379.3a is Coach Milan's phone. Kanban: Next.",
  W, end + 40, legend("Left: the request, the decision, the words. Right: as it is, then the new flow. Bottom: the agreement."))
