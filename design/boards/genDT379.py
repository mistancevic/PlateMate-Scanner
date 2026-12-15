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
answers = table(["The old screen's answer", "Where it is on the Plate"], [
  ["Ate it", "Meal and day: a meal that has passed counts as eaten at its time (R9)"],
  ["Clear it", "Empty plate, under the foods"],
  ["Keep working on it", "The plate itself"],
  ["Save for later", "Not needed: a Draft waits by itself, with the dot on Plate (R9)"]])
cases = table(["Case", "As it is, 0.4.13", "New"], [
  ["I open a plate from earlier", "Did you eat it? covers it (1b)", "The plate as I left it, one line (2b)"],
  ["I add from elsewhere, no plate yet", "It becomes the plate, nothing asked", "No change (5b)"],
  ["I add from elsewhere, a Draft plate is there", "The Plate asks: Add to my plate, Start a new plate", "No change (6b)"],
  ["After Start a new plate", "A box with Open it in My recipes and Undo", "One line, ✕, no buttons (6d)"],
  ["I add or remove on the Plate", "The same plate", "No change"]])
lines = table(["Line", "English", "Srpski (confirmed by Claude)", "German (Beta)"], [
  ["plate.sinceLine (new)", "This plate is from {when}, and is not in a meal, so it does not count in today's kcal and protein. If you ate it, choose its meal in Meal and day, just below.", "Ovaj tanjir je od {when}, i nije u obroku, pa se ne računa u današnje kcal i proteine. Ako je pojeden, izaberi njegov obrok u Obrok i dan, odmah ispod.", "Dieser Teller ist von {when}, und in keiner Mahlzeit, also zählt er nicht zu den kcal und dem Protein von heute. Wenn du ihn gegessen hast, wähle seine Mahlzeit unter Mahlzeit und Tag, gleich darunter."]])
model = table(["Where", "Now", "Proposed"], [
  ["R11 (new)", "Not written as a rule.", "R11. One plate at a time. The Plate with nothing on it is a template; a plate begins with the first thing I add, here or from elsewhere, as a Draft, and stays that plate until it is saved to My recipes or put in a meal. What I add from elsewhere becomes the plate when there is none; when a Draft plate is there, the Plate asks: Add to my plate, or Start a new plate, which saves my Draft in My recipes. A plate from earlier opens as I left it; nothing asks whether I ate it."],
  ["Log", "", "15 Dec 2026, 13:03: R11 (DT379, board Stories332, Go). Coach Milan."]])
card = [
  ("What this is", "A ticket opened at Coach Milan's word, 15 December 2026, from his own use of 0.4.13; redrawn at 13:03 to his model of the Plate. Release 0.4.14."),
  ("1. The request", ""),
  ("Opportunity", "<b>Where it comes from:</b> Coach Milan's phone, 14 December 23:31 (DT379.3a), and his words of 15 December. <b>The job:</b> come back to a plate and go on with it. <b>What stood in the way:</b> a screen that covers the plate and asks first, with no choice to make. <b>Why now:</b> it stands over every plate left three hours, before 0.4.x reaches the testers."),
  ("Problem", "A plate left in no meal for over three hours, or from another day, opens behind Did you eat it?, with four buttons. It informs more than it helps. The other question, Your plate is not empty, is different: it comes when two things want the Plate, and that is a real choice."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "07:34: annoying and distracting from the flow, more an informative screen than part of the process. 13:00: only two cases are there, a new plate or a Draft one. The Plate with nothing on it is just the template, with actions. Adding from elsewhere creates the version of the Plate; what I do next on it is the same version. If I add and it has something already there, the Plate asks what to do."),
  ("2. The solution and the decision", ""),
  ("Now, main 0.4.13", "Did you eat it? covers a plate from earlier (1b, 3a). Adding from elsewhere onto a Draft plate asks (6b); with no plate it does not (5b). After Start a new plate, a box with two more buttons."),
  ("Proposed", "The screen over a plate from earlier goes: the plate opens as I left it, with one line from Chef Mealan (2b). The question when something is added onto a Draft plate stays as it is. After Start a new plate, one line and ✕, no buttons (6d)."),
  ("Every case", cases),
  ("Every answer of the old screen has its place", answers),
  ("Looked at, not chosen", "No question at all, the plate saved by itself (09:58 to 12:36): Drafts nobody asked for, long lines to explain it, a button after the fact or a second button on every page."),
  ("Decision", "Waiting for Coach Milan's Go."),
  ("3. Product model", model),
  ("4. Words", ""),
  ("One new line", lines),
]
t.card("The plate as I left it; the Plate asks only for a reason", card)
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
y = t.band(y, "Adding from elsewhere, no plate yet: nothing is asked. No change", 4)
y = t.row(y, 5, "Lentil soup, nothing on the Plate", "", [
  ("a", "a-7a", "Lentil soup", "same", "No change: Put it on the Plate."),
  ("b", "e-5b", "The Plate", "same", "No change: Lentil soup is the plate, Draft. Nothing was asked.")],
  ["Put it on the Plate"])
y = t.band(y, "Adding from elsewhere, a Draft plate is there: the Plate asks. No change, but the line after", 4)
y = t.row(y, 6, "Lentil soup, chicken and rice on the Plate", "", [
  ("a", "a-7a", "Lentil soup", "same", "No change: Put it on the Plate."),
  ("b", "a-7b", "Your plate is not empty", "same", "No change: the Plate asks. Add to my plate, Start a new plate, Back to the recipe."),
  ("c", "a-7c", "Add to my plate", "same", "No change: Lentil soup next to chicken and rice, the same plate."),
  ("d", "e-6d", "Start a new plate", "new", "<b>New:</b> one line in Chef Mealan's white card, the words of today, ✕. No Open it in My recipes, no Undo.")],
  ["Put it on the Plate", "Add to my plate", ""])
y = t.row(y, 7, "A photo, eggs and oats on the Plate", "", [
  ("a", "a-9a", "The photo", "same", "No change."),
  ("b", "a-9b", "Your plate is not empty", "same", "No change: Add to my plate, Start a new plate, Remove the photo.")],
  ["Read the plate"])
y = t.row(y, 8, "New recipe, chicken and rice on the Plate", "", [
  ("a", "a-5a", "A long press on Plate", "same", "No change."),
  ("b", "a-5b", "Your plate is not empty", "same", "No change: a new recipe starts a new plate."),
  ("c", "a-5c", "Recipe builder", "same", "No change.")],
  ["New recipe", "Start a new plate"])
y = t.row(y, 9, "Prepare it, chicken and rice on the Plate", "", [
  ("a", "a-11a", "Lentil soup", "same", "No change."),
  ("b", "a-11b", "Before you cook", "same", "No change."),
  ("c", "a-11c", "Preparing", "same", "No change.")],
  ["Prepare it", "Save my plate for later"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1700")); agreeH = int(os.environ.get("AGREE_H", "1100"))
W = t.X(4) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.14. Waiting for Coach Milan\'s Go.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT379 A plate from earlier opens as it is; the Plate asks only when something is added onto a Draft plate",
  "Drawn 15 December 2026 by the build chat, redrawn at 13:03 to Coach Milan's model of the Plate. Pictures from the real app, main 0.4.13, the new parts drawn in and outlined blue; DT379.3a is Coach Milan's phone. Kanban: Next.",
  W, end + 40, legend("Left: the request, the decision, the words. Right: as it is, then the new flow. Bottom: the agreement."))
