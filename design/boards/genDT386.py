# DT386: one meal, one page. Drawn 22 December 2026 on main 0.4.20. Pictures: shotDT386.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.20")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT386", json.load(open(f"{HERE}/assetsDT386.json")), json.load(open(f"{HERE}/sizesDT386.json")))
tk = json.load(open(f"{HERE}/ticketDT386.json"))
N = "<b>New:</b> "
metric = table(["I open my planned dinner and change the rice", "0.4.20", "New"], [
  ["Taps until the change is in my day", "4: the meal, Make it on the Plate, the amount, Put it in today's dinner", "2: the meal, the amount"],
  ["Items added to My recipes when I open it twice", "1 Draft of the same dinner", "0"],
  ["Pages for one planned recipe", "2, one from Today and one from the Plan", "1"]])
goes = table(["Goes", "Where it is"], [
  ["The sheet of a meal with no recipe", "The Plate shows all of it"],
  ["Make it on the Plate", "The tap on the meal does it"],
  ["Save in My recipes", "The Recipe row at the end of the Plate: Make a recipe ›"],
  ["Swap, Swap it", "A swipe on the row in the Plan, or the cross in the Plan it sheet and another meal"],
  ["Empty the slot, Skip it today", "The cross, on Today and in the Plan it sheet"],
  ["Put it on the Plate, Plan it, on a planned recipe's page", "Change it on the Plate, and the Plan block"]])
model = table(["", "3.10, now", "3.11, written first"], [
  ["R11, added at its end", "What I put on the Plate from elsewhere (a recipe, a meal, the chat's idea) starts a plate of its own.", "A meal that stands in a slot is one meal. Opened from Today or the Plan it is on the Plate as itself: a change is saved in its slot, and opening it again starts no new plate and saves nothing in My recipes."],
  ["R6, added at its end", "A food or an amount changed: a new recipe, saved by itself. The recipe stays.", "In a slot, a change is for that meal only: no new recipe. The recipe stays."]])
card = [
  ("What this is", "A meal of my day is one thing with one page. In 0.4.20 a tap can open a copy of it."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 21 December, 16:36: do we need this sheet to pop up? Simply open the screen that is either the plate or the recipe, and everything further is there. 22 December, 08:03: for me already it works that way. Only dinner had a sheet in between."),
  ("What I found", "You are right: with a recipe behind the meal, its page opens. The sheet comes only for a meal made on the Plate, like your dinner. Behind the sheet is a bigger problem: the Plate gets a copy of the dinner, not the dinner (row 1)."),
  ("Problem", "I open my dinner and change it, and the change is not in my day until I tap one more button. I open it again, and the app says my dinner is a Draft that counts in no day. Now I have two of it."),
  ("Story", tk["story"]),
  ("2. The idea", ""),
  ("No recipe: the Plate", "The tap opens the Plate with the dinner itself on it. It looks like any plate after Plan it. Every change is in the day at once (rows 3 and 4)."),
  ("A recipe: its page", "One page, whichever door I came from, with the Plan block of 0.4.20. Change it on the Plate opens my portion, in its slot (row 5)."),
  ("One PD for one meal", "The Plan calculates the PD again from the rounded kcal and grams of protein, so it can differ by 0.1 from the Plate (14.7 and 14.8). New: every screen shows the PD of the exact numbers, as the Plate does. Found by Coach Milan on row 3, 22 December, 13:10."),
  ("What goes, and where it is", goes),
  ("3. Product model", model),
  ("Not in it", "The page of a meal I ate, a ticket of its own. Coach Milan, 22 December, 13:10: How do you feel after it? is a question for the day and the Plan, not for the Plate or the recipe. Also not in it: the photo of a dish cooked for a slot still ahead."),
  ("4. The metric", metric),
]
t.card("One meal of my day has one page, and it is the meal itself", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.20", 6)
y = t.row(y, 1, "My dinner, made on the Plate", "Sunday, 18:00. Dinner at 20:00 has no recipe behind it", [
  ("a", "w-1a", "The Plan", "now", "Chicken, rice and skyr is planned for dinner. I tap it."),
  ("b", "w-1b", "The sheet", "now", "The sheet you saw. It repeats the foods, and I can change nothing here. I tap Make it on the Plate."),
  ("c", "w-1c", "The Plate, a copy", "now", "It says Draft and Goes into your plan, but it is in the plan. A change counts only after Put it in today's dinner. I go to Today."),
  ("d", "w-1d", "Today", "now", "The same dinner. I tap it."),
  ("e", "w-1e", "The Plate, a second copy", "now", "No sheet from here, but another Plate, with Eat it. The message says my dinner is a Draft and no meal and day were chosen for it. I open Recipes."),
  ("f", "w-1f", "Recipes", "now", "My dinner is here as a Draft. I never asked for it.")],
  ["Dinner", "Make it on the Plate", "Today", "Dinner", "Recipes"])
y = t.row(y, 2, "A recipe that makes 4, one portion for dinner", "The same evening", [
  ("a", "w-3a", "Today", "now", "Chicken rice pot is planned for dinner, one portion. I tap it."),
  ("b", "w-3b", "Its page, from Today", "now", "A slot card with Change it on the Plate, and at the end Plan it and Put it on the Plate. I tap Put it on the Plate."),
  ("c", "w-3c", "The Plate", "now", "It forgot the dinner: the Plan block is empty and the whole pot is on the Plate, 2,030 kcal. Cooked from here, it stands on Today twice."),
  ("d", "w-3d", "Its page, from the Plan", "now", "The same meal, tapped in the Plan. Another page: other buttons, and no Prepare it.")],
  ["Dinner", "Put it on the Plate", None])
y = t.band(y, "New: a tap opens the meal itself", 6)
y = t.row(y, 3, "My dinner, made on the Plate", "The same taps as row 1", [
  ("a", "n-3a", "The Plan", "new", N + "one number changes: PD 14.8, as on the Plate. In 1a it says 14.7 and the Plate 14.8, for the same dinner. I tap dinner."),
  ("b", "n-2b", "The Plate: my dinner", "new", N + "no sheet. The tag says In Plan and the Plan block says Dinner. No button puts it in the plan, because it is there. All of it is one plate you know from Plan it."),
  ("c", "n-2c", "I change the rice", "new", N + "150 g of rice in place of 80. It is saved in my dinner at once. I open the Plan."),
  ("d", "n-2d", "The Plan", "new", N + "dinner has its new numbers, 554 kcal and PD 12.7, the same as on the Plate. So does the day.")],
  ["Dinner", "The amount of rice", "Plan"])
y = t.row(y, 4, "The same dinner again, from Today", "Nothing new appears: one meal, one page", [
  ("a", "n-2e", "Today", "same", "The new numbers are here too. I tap dinner."),
  ("b", "n-4x", "The Plate: the same dinner", "new", N + "the same Plate as 3c. No message, no second plate, nothing in My recipes. If I do not want this dinner today, I tap the Plan block."),
  ("c", "n-4y", "Plan it", "same", "The sheet of 0.4.18. The cross takes the dinner out and keeps it stored. A tap on another slot or day moves it there.")],
  ["Dinner", "The Plan block"])
y = t.row(y, 5, "A recipe that makes 4, one portion for dinner", "The same from Today and from the Plan", [
  ("a", "w-3a", "Today", "same", "As 2a. A tap in the Plan leads to the same page."),
  ("b", "n-4b", "Its page", "new", N + "the page of 0.4.20 with its Plan block: Dinner. Prepare it is there from both doors. The slot card and What do you do with it? go. I tap Change it on the Plate."),
  ("c", "n-4c", "The Plate: my portion", "new", N + "one portion of 4, in Dinner. Plus and minus change how many I eat. A change is for this dinner only; the recipe stays as it is.")],
  ["Dinner", "Change it on the Plate"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1900")); agreeH = int(os.environ.get("AGREE_H", "1120"))
W = t.X(6) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release, 0.4.21.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT386 " + tk["title"],
  "Drawn on 22 December 2026 on main 0.4.20. Every picture is the real app; on 5b and 5c the new parts are set in. Checks: Full. Kanban: Done. Built as 0.4.21, merged into main.",
  W, end + 40, legend("Left: the request, the idea, the product model, the metric. Right: as it is, then the new flows. Bottom: the criteria."))
