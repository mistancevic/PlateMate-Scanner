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
  ["What a fit aims at", "The button: the PD only. The chip: the size only", "What is off: the size, the PD, or both"],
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
  ("A proposal", "The tap opens a proposal under the PD card, where the button is. It shows my plate and the fitted one side by side, food by food and in the numbers, and one line says what was done and why. Two answers on the right: Keep mine, and Use it. Until I answer, nothing has changed."),
  ("What is off decides the way", "Coach Milan, 15:28: by PD, by food kind, or by weights only; asked or random? Neither. One line under the PD card puts the slot's target and the plate side by side and says what is off: the size, the PD, or both. That picks the way, so I am never asked for a method."),
  ("Three ways, the smallest change first", table(["Way", "It closes", "It changes"], [
    ["1. All foods scaled the same way", "The size", "Nothing in the dish. Good for ready food and for a cooked dish (R10)"],
    ["2. One food moved against the others, then all scaled", "The PD and the size", "The balance of the plate. For loose foods"],
    ["3. A food added", "What the foods on the plate cannot reach", "The dish. Last, and it names the food"]])),
  ("Three readings", "Every proposal shows three readings for mine and for the fitted plate: The dish (culinary), Nutrition (the PD verdict) and The plan (the size against the slot). A fit that fixes the numbers and changes the dish says so before I use it."),
  ("One proposal, two when they differ", "Mostly one proposal. When keeping my proportions and reaching the PD give different plates, two chips name them and I see one at a time (row 6)."),
  ("One place for three things", "Fit to my target for loose foods (rows 4, 6, 7), the sizing of a recipe's portion (row 5) and Chef Mealan's ideas that change the plate (row 8) are the same job. They get the same line and the same proposal, in the same place."),
  ("Not a separate plate", "A second plate would be a copy made by the app, and DT383 removes those. A proposal leaves nothing behind when I say no."),
  ("To decide", "For Coach Milan as the coach: is the order right, the smallest change to the food first, and PD right as the first chip. Which food the Chef adds in way 3. A cooked dish whose PD is off is not drawn. The dish reading compares proportions, not taste."),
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
y = t.band(y, "New: what is off decides the way, and I compare before anything changes", 4)
y = t.row(y, 4, "Only the size is off", "way 1: all foods scaled the same way", [
  ("a", "n-4a", "What is off", "new", N + "under the PD card, dinner's target next to my plate, and what is off: the size, 78 kcal short. The PD fits. I tap Fit to my target."),
  ("b", "n-4b", "The proposal", "new", N + "mine and the fitted plate. Both foods go up the same way; the PD stays 6.6. Three readings: the dish is the same, nutrition fits, the plan is on target. I tap Use it."),
  ("c", "n-4c", "Used", "new", N + "the line says It fits, so no fit is offered. In its place: what was fitted, and Undo on the right. In 0.4.16 this tap took the salmon to 80 g (1b).")],
  ["Fit to my target", "Use it"])
y = t.row(y, 5, "A recipe as my portion", "way 1, the same line and proposal", [
  ("a", "n-5a", "Lentil soup, for dinner", "new", N + "the same line and button, in the place of the three chips. Off: the size, 604 kcal over. I tap Fit to my target."),
  ("b", "n-5b", "The proposal", "new", N + "every food scaled the same way, so it stays Lentil soup. One portion as the recipe makes it is named in the line. I tap Use it."),
  ("c", "n-5c", "Used", "new", "The soup is sized for dinner: 733 kcal, PD 6.0. It fits. Undo is in that place.")],
  ["Fit to my target", "Use it"])
y = t.row(y, 6, "The PD is off too", "way 2, and two proposals to compare", [
  ("a", "n-7a", "Salmon 80 g, Rice 300 g", "new", "Off: the PD, 0.4 under, and the size, 177 kcal short. I tap Fit to my target."),
  ("b", "n-7b", "PD right", "new", N + "two chips, because the two ways give different plates. PD right: more salmon to the rice, then both scaled. The dish reading says more salmon. I tap Same proportions."),
  ("c", "n-7c", "Same proportions", "new", N + "both foods scaled the same way. The dish is the same and nutrition says still under. I see the trade before I choose. I tap Keep mine; my plate is as it was.")],
  ["Fit to my target", "Same proportions"])
y = t.row(y, 7, "The foods cannot reach it", "way 3: a food is added, last", [
  ("a", "n-8a", "Salmon alone", "new", "Off: the size, 338 kcal short, and the PD is above my plan. I tap Fit to my target."),
  ("b", "n-8b", "The proposal", "new", N + "one food cannot change its own PD, so the Chef adds a side and says so. The dish reading says rice added. I tap Use it."),
  ("c", "n-8c", "Used", "new", "Rice is on the plate, 260 g. 733 kcal, PD 6.1. It fits. Undo is in that place.")],
  ["Fit to my target", "Use it"])
y = t.row(y, 8, "Chef Mealan's idea", "the same proposal, and I can say no", [
  ("a", "n-6a", "Salmon, for dinner", "new", "Chef Mealan's card is as it is. I tap Add a protein base."),
  ("b", "n-6b", "The proposal", "new", N + "the food it would add and the three readings: chicken added, High+, 24 short. Nothing is added yet. I tap Keep mine."),
  ("c", "n-6c", "Kept", "new", "The plate is as it was. In 0.4.16 the chicken was already on it (3b).")],
  ["Add a protein base", "Keep mine"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "3900")); agreeH = int(os.environ.get("AGREE_H", "2100"))
W = max(t.X(4) - 90 + 40 + 36, 1986)
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. For Coach Milan\'s Go.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT384 " + tk["title"],
  "Drawn 18 December 2026 by the build chat (Coach Milan 15:09: a new ticket for Fit to my target; 15:14: Yes). Every picture is the app of main 0.4.16; rows 1 to 3 are real taps, rows 4 to 8 have the proposal set in. Redrawn 15:42 (Yes): what is off decides the way, three ways, three readings. Kanban: Next.",
  W, end + 40, legend("Left: the request, the solution, the product model, the metric. Right: as it is, then the new flow. Bottom: the agreement. Blue line: new."))
