# DT379 (build chat, 15 December 2026; redrawn 09:58 for every case): nothing takes over the screen. Pictures from shotDT379.cjs and shotDT379b.cjs (main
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
  ["Clear it, Clear my plate", "Empty plate, under the foods"],
  ["Keep working on it", "The plate itself"],
  ["Save for later, Save my plate for later", "Not needed: a Draft waits by itself; at New recipe and Prepare it my plate is saved in My recipes"],
  ["Add to my plate, Start a new plate", "Stay, on the one card that asks"],
  ["Undo, Open it in My recipes", "Go: the line has no button"]])
cases = table(["Case", "As it is, 0.4.13", "New"], [
  ["I open a plate from earlier", "Did you eat it? covers it (1b, 3a)", "The plate as I left it, one line (2b)"],
  ["New recipe, Edit recipe, Prep steps, a plate is there", "A screen with one answer (5b)", "At once, one line (6b)"],
  ["Prepare it, a plate is there", "A screen with three answers (11b)", "At once, one line (12b)"],
  ["A recipe, a meal, the chat's idea, a photo onto a Draft plate", "A warning screen with four blocks of text (7b, 9a, 9b)", "One card from Chef Mealan, two action points (8b, 10b)"],
  ["After Start a new plate", "A box with two more buttons", "One line, no button (8d, 10c)"],
  ["The same, no plate yet", "Nothing asked", "No change (15b)"],
  ["I add or remove on the Plate", "The same plate", "No change"]])
lines = table(["Line", "English", "Srpski (confirmed by Claude)", "German (Beta)"], [
  ["plate.sinceLine", "This plate is from {when}, and is not in a meal, so it does not count in today's kcal and protein. If you ate it, choose its meal in Meal and day, just below.", "Ovaj tanjir je od {when}, i nije u obroku, pa se ne računa u današnje kcal i proteine. Ako je pojeden, izaberi njegov obrok u Obrok i dan, odmah ispod.", "Dieser Teller ist von {when}, und in keiner Mahlzeit, also zählt er nicht zu den kcal und dem Protein von heute. Wenn du ihn gegessen hast, wähle seine Mahlzeit unter Mahlzeit und Tag, gleich darunter."],
  ["plate.asks", "Your plate {plate}, from {when}, is still on the Plate. Where should {new} go?", "Tvoj tanjir {plate}, od {when}, je još na Tanjiru. Gde da ide {new}?", "Dein Teller {plate}, von {when}, ist noch da. Wohin soll {new}?"],
  ["plate.asksHelp ({add} and {start} are the two buttons' words)", "{add}: {new} joins your foods. {start}: {new} gets a plate of its own, and {plate} is saved in My recipes as a Draft.", "{add}: {new} se dodaje tvojim namirnicama. {start}: {new} dobija svoj tanjir, a {plate} se čuva u Mojim receptima kao Nacrt.", "{add}: {new} kommt zu deinen Lebensmitteln. {start}: {new} bekommt einen eigenen Teller, und {plate} wird in Meine Rezepte als Entwurf gespeichert."],
  ["plate.did.dish", "You put {new} on the Plate.", "Stavljaš {new} na Tanjir.", "Du hast {new} auf den Teller gelegt."],
  ["plate.did.photo", "You put the photo's foods on the Plate.", "Stavljaš namirnice sa fotografije na Tanjir.", "Du hast die Lebensmittel vom Foto auf den Teller gelegt."],
  ["plate.did.newRecipe", "You started a new recipe.", "Počinješ novi recept.", "Du hast ein neues Rezept begonnen."],
  ["plate.did.edit", "You opened {new} to edit.", "Otvaraš {new} za izmenu.", "Du hast {new} zum Bearbeiten geöffnet."],
  ["plate.did.prepare", "You started preparing {new}.", "Počinješ pripremu za {new}.", "Du hast mit der Zubereitung von {new} begonnen."],
  ["plate.keptAs", "To keep your plate {plate}, it is saved in My recipes as a Draft.", "Da se ne izgubi, tvoj tanjir {plate} je sačuvan u Mojim receptima kao Nacrt.", "Damit dein Teller {plate} erhalten bleibt, ist er in Meine Rezepte als Entwurf gespeichert."],
  ["plate.notInMeal", "It was not in a meal, so it does not count in today's kcal and protein.", "Nije bio u obroku, pa se ne računa u današnje kcal i proteine.", "Er war in keiner Mahlzeit, also zählt er nicht zu den kcal und dem Protein von heute."],
  ["plate.staysInMeal", "It stays in {meal} {day}, {planned or eaten}, with its {kcal} kcal and {protein} g protein.", "Ostaje u obroku {meal} {day}, {planiran ili pojeden}, sa {kcal} kcal i {protein} g proteina.", "Er bleibt in {meal} {day}, {geplant oder gegessen}, mit {kcal} kcal und {protein} g Protein."],
  ["plate.shortName", "{a}, {b} and {n} more", "{a}, {b} i još {n}", "{a}, {b} und {n} weitere"]])
model = table(["Where", "Now", "Proposed"], [
  ["R11 (new)", "Not written as a rule.", "R11. One plate at a time, and no screen in its way without a real choice. The Plate with nothing on it is a template; a plate begins with the first thing I add, here or from elsewhere, as a Draft, and stays that plate until it is saved to My recipes or put in a meal. A plate from earlier opens as I left it. What can only start a new plate (New recipe, Edit recipe, Prep steps, Prepare it) starts it at once, and my plate is saved in My recipes as a Draft. A recipe, a meal or a photo added onto a Draft plate is a real choice: the Plate asks once, Add to my plate or Start a new plate. Each time, Chef Mealan says in plain words what happened to my plate and whether it counts."],
  ["Log", "", "15 Dec 2026: R11 (DT379, board Stories332, Go). Coach Milan."]])
card = [
  ("What this is", "A ticket opened at Coach Milan's word, 15 December 2026, from his own use of 0.4.13. Release 0.4.14."),
  ("1. The request", ""),
  ("Opportunity", "<b>Where it comes from:</b> Coach Milan's phone, 14 December 23:31 (DT379.3a), and his words of 15 December. <b>The job:</b> work on the Plate without being stopped. <b>What stood in the way:</b> screens that cover the work, with many buttons and unclear words. <b>Why now:</b> they stand in front of the main ways to the Plate, before 0.4.x reaches the testers."),
  ("Problem", "A screen was in the way of working and the process was broken. Did you eat it? covers a plate from earlier, also when I only started a new recipe (3a). Other screens ask where nothing is to choose (New recipe, Prepare it). Where there is a real choice, the screen is a warning with four blocks of text."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "07:34: annoying and distracting from the flow, more an informative screen than part of the process. 09:58: it is about the screen taking over scenarios, not just one case. 13:00: only two cases, a new plate or a Draft one; if I add from elsewhere and it has something already there, the Plate asks what to do. 13:09: the screen was in the way of working and the process was broken."),
  ("2. The solution and the decision", ""),
  ("Now, main 0.4.13", "Four screens cover the work: rows 1, 3, 5, 7, 9, 11."),
  ("Proposed", "No screen unless there is a real choice. A plate from earlier opens as I left it (2b). New recipe and Prepare it start at once (6b, 12b). A recipe, a meal or a photo onto a Draft plate: one card from Chef Mealan and two action points (8b, 10b). Each time one line from Chef Mealan says what I did, why my plate was saved and whether it counts; no Undo, no extra buttons."),
  ("Every case", cases),
  ("Every answer has its place", answers),
  ("Looked at, not chosen", "No question at all: Drafts nobody asked for, and no way to add next to my foods. A button on the line after the fact. A second button on the recipe page, which would have to know the Plate."),
  ("Decision", "Waiting for Coach Milan's Go."),
  ("3. Product model", model),
  ("4. Words", ""),
  ("New lines, all in Chef Mealan's white card", lines),
]
t.card("No screen in the way of the Plate", card)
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
  ("a", "a-3a", "Recipe builder", "now", "His screenshot: he started a new recipe, and Did you eat it? covered it. New: row 6, Recipe builder opens at once.")],
  [])
y = t.row(y, 4, "Srpski and German, 360 px", "the line fits", [
  ("a", "n-4a", "Srpski", "new", "Ovaj tanjir je od danas, 12:58, i nije u obroku, ..."),
  ("b", "n-4b", "German", "new", "Dieser Teller ist von heute, 12:58, und in keiner Mahlzeit, ...")],
  [])
y = t.band(y, "New recipe, a plate is there. As it is, then new", 4)
y = t.row(y, 5, "Chicken and rice on the Plate", "as it is", [
  ("a", "a-5a", "A long press on Plate", "now", "Barcode, Label, New recipe."),
  ("b", "a-5b", "Your plate is not empty", "now", "A screen with one answer. With a plate from earlier it is Did you eat it? (3a)."),
  ("c", "a-5c", "Recipe builder", "now", "Empty. Nothing says where my plate went.")],
  ["New recipe", "Start a new plate"])
y = t.row(y, 6, "New", "", [
  ("a", "n-6a", "A long press on Plate", "same", "No change."),
  ("b", "n-6b", "Recipe builder", "new", "<b>New:</b> at once, no screen. Chef Mealan's line: what I did, why my plate was saved, whether it counts. ✕, no button.")],
  ["New recipe"])
y = t.band(y, "A recipe onto a Draft plate: a real choice. As it is, then new", 4)
y = t.row(y, 7, "Lentil soup, chicken and rice on the Plate", "as it is", [
  ("a", "a-7a", "Lentil soup", "now", "Put it on the Plate."),
  ("b", "a-7b", "Your plate is not empty", "now", "A warning title, a yellow box, Chef Mealan's line, a question, two buttons, a help line."),
  ("c", "a-7c", "Add to my plate", "now", "Lentil soup next to chicken and rice.")],
  ["Put it on the Plate", "Add to my plate"])
y = t.row(y, 8, "New", "", [
  ("a", "a-7a", "Lentil soup", "same", "No change: one button, the page does not need to know the Plate."),
  ("b", "q-7b", "The Plate asks", "new", "<b>New:</b> one card from Chef Mealan: what is there, and the question. Add to my plate, Start a new plate. One line says what each does."),
  ("c", "a-7c", "Add to my plate", "same", "No change: the same plate, Lentil soup next to my foods. No line."),
  ("d", "n-8a", "Start a new plate", "new", "<b>New:</b> Lentil soup on its own plate. Chef Mealan's line, ✕, no button.")],
  ["Put it on the Plate", "Add to my plate", ""])
y = t.band(y, "A photo onto a Draft plate. As it is, then new", 4)
y = t.row(y, 9, "Eggs and oats on the Plate", "as it is", [
  ("a", "a-9a", "The photo", "now", "A warning before the read."),
  ("b", "a-9b", "Your plate is not empty", "now", "The warning screen again.")],
  ["Read the plate"])
y = t.row(y, 10, "New", "", [
  ("a", "q-9a", "The photo", "new", "<b>New:</b> no warning here."),
  ("b", "q-9b", "The Plate asks", "new", "<b>New:</b> the same card, with the photo."),
  ("c", "n-10b", "Start a new plate", "new", "<b>New:</b> the photo's own plate. Chef Mealan's line, ✕, no button.")],
  ["Read the plate", "Start a new plate"])
y = t.band(y, "Prepare it, a plate is there. As it is, then new", 4)
y = t.row(y, 11, "Lentil soup, chicken and rice on the Plate", "as it is", [
  ("a", "a-11a", "Lentil soup", "now", "Prepare it."),
  ("b", "a-11b", "Before you cook", "now", "Save my plate for later, Clear my plate, Cancel."),
  ("c", "a-11c", "Preparing", "now", "Nothing says where my plate went.")],
  ["Prepare it", "Save my plate for later"])
y = t.row(y, 12, "New", "", [
  ("a", "a-11a", "Lentil soup", "same", "No change."),
  ("b", "n-12a", "Preparing", "new", "<b>New:</b> at once, no screen. Chef Mealan's line, ✕, no button.")],
  ["Prepare it"])
y = t.band(y, "New: the name, the languages, a plate in a meal, no plate yet", 4)
y = t.row(y, 13, "The line after Start a new plate", "no name, a long name, Srpski and German", [
  ("a", "n-13a", "No name, five foods", "new", "<b>New:</b> Chicken breast, Rice and 3 more."),
  ("b", "n-13b", "A long name", "new", "<b>New:</b> Sunday roast with potatoes…, cut at a word."),
  ("c", "n-13c", "Srpski, 360 px", "new", "Stavljaš Lentil soup na Tanjir. ..."),
  ("d", "n-13d", "German, 360 px", "new", "Du hast Lentil soup auf den Teller gelegt. ...")],
  [])
y = t.row(y, 14, "My plate was in a meal", "Chicken and rice planned for Lunch", [
  ("a", "n-13e", "A plate in a meal", "new", "<b>New:</b> It stays in Lunch today, planned, with its 482 kcal and 51 g protein.")],
  [])
y = t.row(y, 15, "No plate yet", "nothing is asked", [
  ("a", "a-7a", "Lentil soup", "same", "No change."),
  ("b", "e-5b", "The Plate", "same", "No change: Lentil soup is the plate, Draft.")],
  ["Put it on the Plate"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1700")); agreeH = int(os.environ.get("AGREE_H", "1100"))
W = t.X(4) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.14. Waiting for Coach Milan\'s Go.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT379 No screen in the way of the Plate: it asks only for a real choice, in Chef Mealan's words",
  "Drawn 15 December 2026 by the build chat, redrawn at 13:11: his model of the Plate, with Chef Mealan's lines and the action points. Pictures from the real app, main 0.4.13, the new parts drawn in and outlined blue; DT379.3a is Coach Milan's phone. Kanban: Next.",
  W, end + 40, legend("Left: the request, the decision, the words. Right: as it is, then the new flow. Bottom: the agreement."))
