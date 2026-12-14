# DT376 (build chat, 13 December 2026): the Plate's Makes names what the recipe makes. Pictures from shotDT376.cjs: the real
# app, main 0.4.11, and the word field drawn into it. Run: python3 genDT376.py <out.dc.html>
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.11")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT376", json.load(open(f"{HERE}/assetsDT376.json")), json.load(open(f"{HERE}/sizesDT376.json")))
tk = json.load(open(f"{HERE}/ticketDT376.json"))
model = table(["6. Who handles what, the row Table", "Meal, on the Plate", "Recipe"], [
  ["Now (3.2)", "My portion, my numbers", "How many portions it makes"],
  ["Proposed (3.3)", "My portion, my numbers", "How many portions it makes: the cook's count, the same for everyone. For my goal the app calculates how many it gives me and how big one is; that is shown, never stored"]])
lines = table(["Line", "English", "Srpski (confirmed by Claude)", "German (Beta)"], [
  ["recipe.forYourGoal (new)", "For your goal: {n} servings, about {grams} g each", "Za tvoj cilj: {n} porcije, oko {grams} g svaka", "Für dein Ziel: {n} Portionen, je etwa {grams} g"]])
card = [
  ("What this is", "A ticket opened at the build of DT366 for the Plate's Makes; turned on 14 December 2026, at Coach Milan's word, from a word of one's own to what a recipe gives me for my goal. Release 0.4.12."),
  ("1. The request", ""),
  ("Opportunity", "<b>Where it comes from:</b> Coach Milan's own look at the first two drawings, 14 December 2026. <b>The job:</b> know what a recipe gives me. <b>What stood in the way:</b> did not understand it: 8 servings is the cook's count; my serving follows my goal, and a typed word (sarmas) fits one dish and not a soup. <b>Why now:</b> before a word field is built that would not hold for most recipes."),
  ("Problem", "A recipe says it makes 8 servings. That is not 8 for me: for my goal a meal may be four sarmas. For a soup there is no word to count at all."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "14 December, 09:02: why do we need the wording sarma; we need general wording and calculations; maybe a serving is 1.5; if I cook chicken soup, what is it then. 09:15: it should be specific to the person's goal: 8 servings for your goal, but different for someone else; how do we point that out and not bring complexity. 09:25: Draw it."),
  ("2. The solution and the decision", ""),
  ("Now, main 0.4.11", "The page: The whole recipe makes 8 servings · one serving 216 kcal. The Plate: Makes [8] servings, Each serving: 216 kcal · 14 g protein (DT376.1)."),
  ("Proposed", "Two numbers that never mix. Makes 8 is the cook's fact, stored, the same for everyone. Under it one calculated line: For your goal: 3 servings, about 585 g each (DT376.2). Someone with a bigger day reads 2 servings, about 875 g each (DT376.3). No field, nothing to set, nothing stored. A soup works the same: the serving is a weight."),
  ("How it is calculated", "My day's target over my day's meals gives a meal: 2,000 kcal over three meals is about 667 kcal. The whole recipe, 1,725 kcal, is 3 of them; 1,750 g over 3 is about 585 g. The app has both parts already (a meal's share of the day; the whole recipe in my portions, R12)."),
  ("Looked at, not chosen", "A word field: Makes [8] × [sarma] (DT376.5, DT376.6) and Makes [8] [sarmas] (DT376.7). A typed word fits one dish, must agree with the number, and says nothing about my goal."),
  ("Decision", "Waiting for Coach Milan's Go."),
  ("3. Product model: proposed change", ""),
  ("Who handles what", model),
  ("4. Words", ""),
  ("One new line", lines),
]
t.card("A recipe says what it gives me for my goal", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.11: a recipe makes 8 servings, the cook's count, for everyone", 4)
y = t.row(y, 1, "Edit recipe", "a sarma that makes 8 servings", [
  ("a", "a-1a", "The sarma's page", "now", "The whole recipe makes 8 servings · one serving 216 kcal. Nothing says what it gives me."),
  ("b", "a-1b", "The Plate, Steps", "now", "Makes [8] servings. Each serving: 216 kcal · 14 g protein.")],
  ["Edit recipe"])
y = t.band(y, "New: For your goal, one calculated line", 4)
y = t.row(y, 2, "My goal", "a day of about 2,000 kcal, three meals", [
  ("a", "g-2a", "The sarma's page", "new", "<b>New:</b> For your goal: 3 servings, about 585 g each. Calculated, never typed. The recipe still makes 8."),
  ("b", "g-2b", "The Plate, Steps", "new", "<b>New:</b> the same line under Each serving. Makes [8] servings stays: no new field.")],
  ["Edit recipe"])
y = t.row(y, 3, "Someone else's goal", "a day of about 2,800 kcal", [
  ("a", "g-3a", "The sarma's page", "new", "<b>New:</b> For your goal: 2 servings, about 875 g each. The same recipe; nothing in it changed.")],
  [])
y = t.row(y, 4, "German and Srpski, 360 px", "the line fits", [
  ("a", "g-4a", "German", "new", "Für dein Ziel: 3 Portionen, je etwa 585 g."),
  ("b", "g-4b", "Srpski", "new", "Za tvoj cilj: 3 porcije, oko 585 g svaka.")],
  [])
y = t.band(y, "Looked at, not chosen: a word of one's own for what the recipe makes (drawn 13 and 14 December)", 4)
y = t.row(y, 5, "Makes [8] × [sarma]", "the word for one; drawn 14 December", [
  ("a", "x-3b", "The Plate, Steps", "now", "Makes [8] × [ ]: a field for the word for one."),
  ("b", "x-3c", "sarma typed", "now", "1 sarma: 216 kcal. A word fits one dish; a soup has none."),
  ("c", "x-3d", "The page after", "now", "The whole recipe makes 8 × sarma.")],
  ["the word field", "Update my recipe"])
y = t.row(y, 6, "New recipe with the word field", "drawn 14 December", [
  ("a", "a-2a", "Add a recipe", "now", "As it is: New recipe, from the hold on Recipes."),
  ("b", "x-4b", "The Plate, empty", "now", "Makes [ ] × [ ], the word field empty.")],
  ["New recipe"])
y = t.row(y, 7, "Makes [8] [sarmas]", "drawn 13 December", [
  ("a", "n-3c", "sarmas typed", "now", "1 of 8 sarmas. Change 8 to 1 and it reads 1 sarmas."),
  ("b", "n-5b", "Srpski", "now", "Daje [8] [sarmi]. The plural fits only this number.")],
  [])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "2300")); agreeH = int(os.environ.get("AGREE_H", "1300"))
W = t.X(4) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.12. Waiting for Coach Milan\'s Go.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT376 A recipe says what it gives me for my goal: For your goal, 3 servings",
  "Drawn 13 December 2026, redrawn 14 December 2026 by the build chat. Pictures from the real app, main 0.4.11; the line drawn into it. Kanban: Next.",
  W, end + 40, legend("Left: the request, the decision, the product model, the words. Right: the app as it is, then the new flow. Bottom: the agreement."))
