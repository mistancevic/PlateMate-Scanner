# DT379 (build chat, 15 December 2026; redrawn 09:58 for every case): nothing takes over the screen. Pictures from shotDT379.cjs and shotDT379b.cjs (main
# 0.4.13) and Coach Milan's screenshot of 14 December 23:31. Run: python3 genDT379.py <out.dc.html>
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.13")
GN.CH["new"] = ("#2a72d9", "New, built in 0.4.14")
GN.CH["not"] = ("#8a97b0", "Brainstormed, not chosen")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT379", json.load(open(f"{HERE}/assetsDT379.json")), json.load(open(f"{HERE}/sizesDT379.json")))
tk = json.load(open(f"{HERE}/ticketDT379.json"))
answers = table(["The old screen's answer", "Where it is now"], [
  ["Ate it", "Meal and day: a meal that has passed counts as eaten at its time (R9)"],
  ["Clear it, Clear my plate", "Empty plate, under the foods"],
  ["Keep working on it", "The plate itself"],
  ["Save for later, Save my plate for later", "Not needed: a Draft waits by itself; around preparing my plate is set aside and put back"],
  ["Add to my plate", "Put them together, in the message on the Plate"],
  ["Start a new plate", "What putting it on the Plate does by itself"],
  ["Undo, Open it in My recipes", "Go: the line has no button"]])
cases = table(["Case", "As it is, 0.4.13", "New"], [
  ["I open a plate from earlier", "Did you eat it? covers it (1b, 3a)", "The plate as I left it, one line (2b)"],
  ["New recipe, Edit recipe, Prep steps, a plate is there", "A screen with one answer (5b)", "At once, one line (6b)"],
  ["Prepare it, a plate is there", "A screen with three answers (12b)", "At once, no message; Close goes back to the recipe; my plate is as I left it (13b to 13d)"],
  ["A recipe, a meal, the chat's idea, from elsewhere, a plate is there", "A warning screen that asks (7b)", "Its own plate at once, the message, and one button, Put them together (8f)"],
  ["A photo, taken on the Plate in Add foods, a plate is there", "A warning, then a screen that asks (10a, 10b)", "A check of what the photo holds, on the photo screen, then its foods join my plate (11b, 11c)"],
  ["A food: Barcode, Label, the search, said in words", "Joins; onto a plate from earlier a screen asks", "Always joins my plate (AC16)"],
  ["I want a recipe next to my foods", "An answer on that screen", "Put them together, on the Plate (8f, 8g)"],
  ["The same, no plate yet", "Nothing asked", "No change (16b)"],
  ["I add or remove on the Plate", "The same plate", "No change"]])
lines = table(["Line", "English", "Srpski (confirmed by Claude)", "German (Beta)"], [
  ["plate.sinceLine", "This plate is from {when}. No meal and day are chosen for it, so it does not count in any day's kcal and protein. If you ate it, choose them in Meal and day, just below.", "Ovaj tanjir je od {when}. Za njega nisu izabrani obrok i dan, pa se ne računa u kcal i proteine nijednog dana. Ako je pojeden, izaberi ih u Obrok i dan, odmah ispod.", "Dieser Teller ist von {when}. Für ihn sind keine Mahlzeit und kein Tag gewählt, also zählt er an keinem Tag zu kcal und Protein. Wenn du ihn gegessen hast, wähle sie unter Mahlzeit und Tag, gleich darunter."],
  ["plate.was", "{plate} was on your Plate.", "Na tvom Tanjiru je bilo: {plate}.", "Auf deinem Teller war: {plate}."],
  ["plate.did.dish", "You put {new} on the Plate, so this is a new plate.", "Stavljaš {new} na Tanjir, pa je ovo novi tanjir.", "Du hast {new} auf den Teller gelegt, also ist das ein neuer Teller."],
  ["plate.did.newRecipe", "You started a new recipe, so this is a new plate.", "Počinješ novi recept, pa je ovo novi tanjir.", "Du hast ein neues Rezept begonnen, also ist das ein neuer Teller."],
  ["plate.did.edit", "You opened {new} to edit, so this is a new plate.", "Otvaraš {new} za izmenu, pa je ovo novi tanjir.", "Du hast {new} zum Bearbeiten geöffnet, also ist das ein neuer Teller."],
  ["plate.keptAs", "{plate} is saved in My recipes as a Draft.", "Prethodni je sačuvan u Mojim receptima kao Nacrt.", "Der vorige ist in Meine Rezepte als Entwurf gespeichert."],
  ["plate.together (Way A, not chosen)", "{plate} was on your Plate, and you put {new} on the Plate. Should they go together, or is {new} a new plate?", "Na tvom Tanjiru je bilo: {plate}, a stavljaš {new} na Tanjir. Da li idu zajedno, ili je {new} novi tanjir?", "Auf deinem Teller war: {plate}, und du hast {new} auf den Teller gelegt. Gehören sie zusammen, oder ist {new} ein neuer Teller?"],
  ["plate.putTogether (a new label)", "Put them together", "Stavi ih zajedno", "Zusammenlegen"],
  ["plate.notInMeal", "No meal and day were chosen for it, so it does not count in any day's kcal and protein.", "Za njega nisu izabrani obrok i dan, pa se ne računa u kcal i proteine nijednog dana.", "Für ihn wurden keine Mahlzeit und kein Tag gewählt, also zählt er an keinem Tag zu kcal und Protein."],
  ["plate.staysInMeal", "It stays in {meal} {day}, {planned or eaten}, with its {kcal} kcal and {protein} g protein.", "Ostaje u obroku {meal} {day}, {planiran ili pojeden}, sa {kcal} kcal i {protein} g proteina.", "Er bleibt in {meal} {day}, {geplant oder gegessen}, mit {kcal} kcal und {protein} g Protein."],
  ["plate.photoCheck", "This is what I see in your photo. The amounts are estimates. Check them, then add them to your plate.", "Ovo vidim na tvojoj fotografiji. Količine su procene. Proveri ih, pa ih dodaj na tanjir.", "Das sehe ich auf deinem Foto. Die Mengen sind Schätzungen. Prüfe sie und füge sie dann zu deinem Teller hinzu."],
  ["plate.shortName", "{a}, {b} and {n} more", "{a}, {b} i još {n}", "{a}, {b} und {n} weitere"]])
model = table(["Where", "Now", "Proposed"], [
  ["R11 (new)", "Not written as a rule.", "R11. One plate at a time, and no screen in its way: every dialog is on the screen where it belongs. The Plate with nothing on it is a template; a plate begins with the first thing I add, here or from elsewhere, as a Draft, and stays that plate until it is saved to My recipes or put in a meal. A plate from earlier opens as I left it. Preparing a recipe does not touch my plate: it is set aside and is back when preparing closes. What I put on the Plate from elsewhere (a recipe, a meal, the chat's idea; New recipe, Edit recipe, Prep steps) starts a plate of its own at once, and my plate is saved in My recipes as a Draft. What I add on the Plate joins my plate: a food, a photo. Each time a plate is saved this way, Chef Mealan says in plain words what was on my Plate, where it is now and whether it counts; a recipe or a meal can be put together with my plate from that message."],
  ["Log", "", "15 Dec 2026: R11 (DT379, board Stories332, Go). Coach Milan."]])
card = [
  ("What this is", "A ticket opened at Coach Milan's word, 15 December 2026, from his own use of 0.4.13. Release 0.4.14."),
  ("1. The request", ""),
  ("Opportunity", "<b>Where it comes from:</b> Coach Milan's phone, 14 December 23:31 (DT379.3a), and his words of 15 December. <b>The job:</b> work on the Plate without being stopped. <b>What stood in the way:</b> screens that cover the work, with many buttons and unclear words. <b>Why now:</b> they stand in front of the main ways to the Plate, before 0.4.x reaches the testers."),
  ("Problem", "A screen was in the way of working and the process was broken. Did you eat it? covers a plate from earlier, also when I only started a new recipe (3a). Other screens ask where nothing is to choose (New recipe, Prepare it). Where there is a real choice, the screen is a warning with four blocks of text."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "07:34: annoying and distracting from the flow, more an informative screen than part of the process. 09:58: it is about the screen taking over scenarios, not just one case. 13:00: only two cases, a new plate or a Draft one; if I add from elsewhere and it has something already there, the Plate asks what to do. 13:09: the screen was in the way of working and the process was broken."),
  ("2. The solution and the decision", ""),
  ("Now, main 0.4.13", "Four screens cover the work: rows 1, 3, 5, 7, 10, 12."),
  ("Proposed", "No screen stands before the Plate. A plate from earlier opens as I left it (2b). New recipe starts at once (6b). Preparing a recipe is independent of my plate: no message, and Close goes back to the recipe, and my plate is as I left it (13b to 13d). A recipe or a meal from elsewhere starts its own plate at once, with the message and one button for the other way, Put them together (8f). What I add on the Plate, in Add foods, joins my plate: a food, and a photo after I checked what it holds (11b, 11c). Each time a plate is saved this way, a message from Chef Mealan says what was on my Plate, that a new plate started as I asked, where the old one is and whether it counts, with ✕; only 8f has a button, Put them together."),
  ("Every case", cases),
  ("Every answer has its place", answers),
  ("Looked at, not chosen", "Way A (8a to 8d): the Plate asks on the page, together or a new plate, with two buttons; brainstormed 15 December, not chosen, we proceed with Way B: nothing stops me, one message in every flow, and my plate is saved at once. One card that asks, Add to my plate or Start a new plate (13:11): still a screen in the way. A button on the line after the fact. A second button on the recipe page, which would have to know the Plate."),
  ("Decision", "Coach Milan, 15 December 2026, 16:46: Go. Product model 3.4, R11, written first. Built as 0.4.14."),
  ("Found in the build", "Four more ways replaced my plate with no word in 0.4.13, and keep it now: Add what you ate from the Plan, a plate from Served, a member's recipe, and a planned meal opened again after I changed it. A plate that is my recipe as it stands gets no copy, and the message then says saved in My recipes, not as a Draft. Meal and day opens on the day a plate from earlier was started."),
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
  ("b", "n-2b", "The Plate", "new", "<b>New:</b> the plate at once, Draft. Chef Mealan's line above Meal and day: This plate is from today, 12:58. No meal and day are chosen for it, so it does not count in any day's kcal and protein. If you ate it, choose them in Meal and day, just below."),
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
y = t.band(y, "A recipe from elsewhere, a plate is there. As it is, then new", 4)
y = t.row(y, 7, "Lentil soup, chicken and rice on the Plate", "as it is", [
  ("a", "a-7a", "Lentil soup", "now", "Put it on the Plate."),
  ("b", "a-7b", "Your plate is not empty", "now", "The screen in the way: a warning title, a yellow box, a question, two buttons."),
  ("c", "a-7c", "Add to my plate", "now", "Lentil soup next to chicken and rice.")],
  ["Put it on the Plate", "Add to my plate"])
y = t.row(y, 8, "Way A, brainstormed, not chosen: the Plate asks, on the page", "Coach Milan, 15:26: we proceed with B", [
  ("a", "a-7a", "Lentil soup", "not", "Not chosen."),
  ("b", "A-8b", "The Plate", "not", "Not chosen: Chef Mealan's card asks, together or a new plate, with two buttons. Chicken and rice would be held until I answer."),
  ("c", "a-7c", "Add to my plate", "not", "Not chosen."),
  ("d", "n-8a", "Start a new plate", "not", "Not chosen.")],
  ["Put it on the Plate", "Add to my plate", ""])
y = t.row(y, 8, "New, Way B, chosen: a new plate, and one button for the other way", "Coach Milan, 15:26", [
  ("e", "a-7a", "Lentil soup", "same", "No change: one button."),
  ("f", "B-8f", "The Plate", "new", "<b>New:</b> Lentil soup on its own plate at once. The message of every flow, and one button: Put them together."),
  ("g", "a-7c", "Put them together", "same", "No change: Lentil soup next to chicken and rice. The Draft copy is gone.")],
  ["Put it on the Plate", "Put them together"])
y = t.band(y, "A photo, taken on the Plate, a plate is there. As it is, then new", 4)
y = t.row(y, 10, "Eggs and oats on the Plate, Add foods, Photo of a meal or a pack", "as it is", [
  ("a", "a-9a", "The photo", "now", "A warning before the read."),
  ("b", "a-9b", "Your plate is not empty", "now", "The screen in the way again.")],
  ["Read the plate"])
y = t.row(y, 11, "New", "", [
  ("a", "q-9a", "The photo", "new", "<b>New:</b> no warning."),
  ("b", "c-11b", "The check", "new", "<b>New:</b> on the photo screen, what Chef Mealan sees: each food with its amount to correct and ✕ to leave it out. Add to my plate."),
  ("c", "p-11b", "The Plate", "new", "<b>New:</b> the foods I checked are on my plate, next to eggs and oats. No screen asked about my plate.")],
  ["Read the plate", "Add to my plate"])
y = t.band(y, "Prepare it, a plate is there. As it is, then new", 4)
y = t.row(y, 12, "Lentil soup, chicken and rice on the Plate", "as it is", [
  ("a", "a-11a", "Lentil soup", "now", "Prepare it."),
  ("b", "a-11b", "Before you cook", "now", "Save my plate for later, Clear my plate, Cancel."),
  ("c", "a-11c", "Preparing", "now", "Nothing says where my plate went.")],
  ["Prepare it", "Save my plate for later"])
y = t.row(y, 13, "New: preparing is independent of my plate", "", [
  ("a", "a-11a", "Lentil soup", "same", "No change."),
  ("b", "s-13b", "Preparing", "new", "<b>New:</b> at once. No screen before it, no message about my plate."),
  ("c", "s-13c", "Lentil soup, after Close", "new", "<b>New:</b> Close brings me back to Lentil soup, where I started, not to the Plate."),
  ("d", "s-13d", "The Plate", "new", "<b>New:</b> my plate as I left it. Nothing went to My recipes or Saved for later.")],
  ["Prepare it", "Close", "Plate"])
y = t.band(y, "New: the name, the languages, a plate in a meal, no plate yet", 4)
y = t.row(y, 14, "The message of 8f, when my plate has", "no name, a long name; Srpski and German", [
  ("a", "n-13a", "No name, five foods", "new", "<b>New:</b> Chicken breast, Rice and 3 more."),
  ("b", "n-13b", "A long name", "new", "<b>New:</b> Sunday roast with potatoes…, cut at a word."),
  ("c", "n-13c", "Srpski, 360 px", "new", "Na tvom Tanjiru je bilo: ... Stavljaš Lentil soup na Tanjir, pa je ovo novi tanjir. ..."),
  ("d", "n-13d", "German, 360 px", "new", "Auf deinem Teller war: ... Du hast Lentil soup auf den Teller gelegt, also ist das ein neuer Teller. ...")],
  [])
y = t.row(y, 15, "My plate was in a meal", "Chicken and rice planned for Lunch", [
  ("a", "n-13e", "A plate in a meal", "new", "<b>New:</b> It stays in Lunch today, planned, with its 482 kcal and 51 g protein. No button: a plate in a meal is changed from the Plan.")],
  [])
y = t.row(y, 16, "No plate yet", "", [
  ("a", "a-7a", "Lentil soup", "same", "No change."),
  ("b", "e-5b", "The Plate", "same", "No change: Lentil soup is the plate, Draft. No line: nothing was there.")],
  ["Put it on the Plate"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1700")); agreeH = int(os.environ.get("AGREE_H", "1100"))
W = t.X(4) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.14. Built, merged into main.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT379 No screen in the way of the Plate: every dialog on the screen where it belongs",
  "Drawn 15 December 2026 by the build chat, redrawn at 13:11: his model of the Plate, with Chef Mealan's lines and the action points. Pictures from the real app, main 0.4.13, the new parts drawn in and outlined blue; DT379.3a is Coach Milan's phone. Built as 0.4.14. Kanban: Done.",
  W, end + 40, legend("Left: the request, the decision, the words. Right: as it is, then the new flow. Bottom: the agreement."))
