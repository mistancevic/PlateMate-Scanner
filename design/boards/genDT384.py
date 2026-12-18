# DT384 (build chat, 18 December 2026, 15:09 and 15:14: a new ticket for Fit to my target; Yes, draw): Fit is a proposal I can
# compare before anything changes. Pictures from shotDT384.cjs, on a build of main 0.4.16.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.16")
GN.CH["new"] = ("#2a72d9", "New")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT384", json.load(open(f"{HERE}/assetsDT384.json")), json.load(open(f"{HERE}/sizesDT384.json")))
tk = json.load(open(f"{HERE}/ticketDT384.json"))
N = "<b>New:</b> "
found = table(["The tap, in 0.4.16", "What it did, at once", "What I was told before"], [
  ["Fit to my target, on Salmon 190 g and Rice 200 g for dinner", "Salmon went to 80 g. PD 6.6 to 5.0, towards the target 4.8. Energy 655 to 426 kcal, away from dinner's 733.", "Nothing"],
  ["Sized for your dinner, on the whole Lentil soup", "Every food scaled to 55 percent. Energy 1,337 to 733 kcal. PD stays 6.0.", "One line under the chips"],
  ["Add a protein base, on Salmon 190 g", "190 g chicken breast added. PD 9.6 to 13.7: High+, far above your plan.", "Nothing"]])
metric = table(["", "As it is, 0.4.16", "New"], [
  ["When my amounts change", "At the tap", "At Use it"],
  ["What I see before they change", "Nothing", "Mine and the fitted plate, side by side"],
  ["Places and forms of a fit", "3: a button, three chips, a card's button", "1: one row, one proposal"],
  ["Ways back", "Undo, a small link far below", "Keep mine before, Undo after"]])
card = [
  ("What this is", "Fit to my target stops changing my plate at the tap. It proposes, and I answer. Release set with the Go."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 18 December 2026, on DT383. 14:59: 3c and 7c show Fit to my target differently; is it part of the Plan, or of the meal against the target; before the PD block it is tricky, because the PD block holds the numbers of the plate. 15:04: maybe Fit should change too. It compares the actual food on the plate with the plan, and that may be a suggestion before any change on the plate. The plate stays as it is, so it does not change before I can compare the proposal. Fit may be purely nutritional, or taste wise. 15:09: Yes, a new ticket for Fit to my target."),
  ("Problem", "Three taps change my plate at once and tell me nothing first: Fit to my target, Sized for your dinner, and Add a protein base in Chef Mealan's card (rows 1 to 3). I learn what they did only after my own amounts are gone."),
  ("Found while drawing", found),
  ("Story", tk["story"]),
  ("2. The solution", ""),
  ("A proposal", "The tap opens a proposal under the PD card, where the button is. It shows my plate and the fitted one side by side, food by food and in the numbers, and one line says what was moved and why. Two answers on the right: Keep mine, and Use it. Until I answer, nothing has changed."),
  ("The target row", "One line right above the button puts the slot's target and the plate side by side, so I see why a fit is offered. Today that sentence is at the very end of the page."),
  ("Nutritional and culinary, in one", "The goal is nutritional: the target the Coach hands over for the slot. The limits are culinary: the Chef keeps a dish a dish, so parts keep their proportions and a recipe is scaled as a whole (R10). One proposal that says which of the two it did, not two kinds of Fit to choose from."),
  ("One place for three things", "Fit to my target for loose foods (row 4), the sizing of a recipe's portion (row 5) and Chef Mealan's ideas that change the plate (row 6) are the same job. They get the same row and the same proposal, in the same place."),
  ("Not a separate plate", "A second plate would be a copy made by the app, and DT383 removes those. A proposal leaves nothing behind when I say no."),
  ("To decide", "What Fit aims at. Today it aims at the PD and leaves the size alone; Sized for your dinner does the opposite. The proposal makes that visible. Changing the aim is a question of the method, for Coach Milan."),
  ("3. Product model", "No change. R10 already says it: the Coach hands the target, the Chef makes food to it."),
  ("4. The metric", ""),
  ("Counted", metric),
]
t.card("See the fit before it changes my plate", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.16: three taps that change the plate at once", 4)
y = t.row(y, 1, "Fit to my target", "it moves one food, at the tap", [
  ("a", "a-1a", "Salmon and Rice, for dinner", "now", "PD 6.6, 655 kcal, fits your plan. Dinner is about 733 kcal, said at the end of the page. I tap Fit to my target."),
  ("b", "a-1b", "Fitted", "now", "<b>Found:</b> the salmon is 80 g, it was 190. PD 5.0, 426 kcal. I see it only now. Undo is a small link in Chef Mealan's card, far below. I tap it."),
  ("c", "a-1c", "Undone", "now", "My amounts are back.")],
  ["Fit to my target", "Undo"])
y = t.row(y, 2, "A recipe as my portion", "three chips above the PD card", [
  ("a", "a-2a", "Lentil soup, for dinner", "now", "The whole recipe is on the Plate, 1,337 kcal. Three chips above the PD card choose the size. I tap Sized for your dinner."),
  ("b", "a-2b", "Sized", "now", "Every food is scaled at once: 165, 110, 220 and 8 g. 733 kcal, PD stays 6.0. This fit aims at the size; the one in row 1 aims at the PD.")],
  ["Sized for your dinner"])
y = t.row(y, 3, "Chef Mealan's idea", "a button in his card", [
  ("a", "a-3a", "Salmon, for dinner", "now", "Chef Mealan says more than half the energy is fat, and offers three answers. I tap Add a protein base."),
  ("b", "a-3b", "Added", "now", "<b>Found:</b> 190 g of chicken breast is on the plate at once. PD 13.7: High+, far above your plan. The idea made the verdict worse, and I could not see that first.")],
  ["Add a protein base"])
y = t.band(y, "New: a proposal I can compare, then Use it or Keep mine", 4)
y = t.row(y, 4, "Fit to my target, as a proposal", "nothing changes at the tap", [
  ("a", "n-4a", "The target row", "new", N + "one line above the button puts dinner's target and my plate side by side. I tap Fit to my target."),
  ("b", "n-4b", "The proposal", "new", N + "mine and the fitted plate, side by side. One line says what it moved and what that does to the size. My foods below still say 190 and 200. Keep mine, or Use it. I tap Use it."),
  ("c", "n-4c", "Used", "new", "The salmon is 80 g. The target row says the new numbers, the button says Fit again, and Undo is there, as it is today.")],
  ["Fit to my target", "Use it"])
y = t.row(y, 5, "A recipe as my portion", "the same row, the same proposal", [
  ("a", "n-5a", "Lentil soup, for dinner", "new", N + "the same target row and button, under the PD card, in the place of the three chips above it. I tap Fit to my target."),
  ("b", "n-5b", "The proposal", "new", N + "every food scaled the same way, and the proposal says so. One portion as the recipe makes it is named in the line. I tap Use it."),
  ("c", "n-5c", "Used", "new", "The soup is sized for dinner: 733 kcal, PD 6.0.")],
  ["Fit to my target", "Use it"])
y = t.row(y, 6, "Chef Mealan's idea", "the same proposal, and I can say no", [
  ("a", "n-6a", "Salmon, for dinner", "new", "Chef Mealan's card is as it is. " + N + "the target row above the button. I tap Add a protein base."),
  ("b", "n-6b", "The proposal", "new", N + "the food it would add and where the numbers would go: High+, far above my plan. Nothing is added yet. I tap Keep mine."),
  ("c", "n-6c", "Kept", "new", "The plate is as it was. In 0.4.16 the chicken was already on it.")],
  ["Add a protein base", "Keep mine"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "3100")); agreeH = int(os.environ.get("AGREE_H", "1500"))
W = max(t.X(4) - 90 + 40 + 36, 1986)
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. For Coach Milan\'s Go.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT384 " + tk["title"],
  "Drawn 18 December 2026 by the build chat (Coach Milan 15:09: a new ticket for Fit to my target; 15:14: Yes). Every picture is the app of main 0.4.16; rows 1 to 3 are real taps, rows 4 to 6 have the proposal set in, with the numbers the app itself gave. Kanban: Next.",
  W, end + 40, legend("Left: the request, the solution, the product model, the metric. Right: as it is, then the new flow. Bottom: the agreement. Blue line: new."))
