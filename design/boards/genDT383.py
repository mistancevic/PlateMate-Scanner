# DT383 (build chat, 18 December 2026, 10:34: Draw so we can continue the discussion and brainstorm): the Plate is the calculator,
# a next step moves it into a job, and Recipe builder is a screen of its own. Pictures from shotDT383.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.16")
GN.CH["new"] = ("#2a72d9", "New")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT383", json.load(open(f"{HERE}/assetsDT383.json")), json.load(open(f"{HERE}/sizesDT383.json")))
tk = json.load(open(f"{HERE}/ticketDT383.json"))
N = "<b>New:</b> "
metric = table(["", "As it is, 0.4.16", "New"], [
  ["Jobs on the Plate's one page", "4: calculate, eat or plan, make a recipe, edit a recipe", "1: calculate"],
  ["What the app files by itself", "A Draft in My recipes", "Nothing"],
  ["Copies the app makes", "It asks at the end: Update, or Save as a new one", "None; Keep both is my tap"],
  ["From foods to a planned meal", "2 taps: the row at the top, the meal", "The same 2 taps"]])
jobs = table(["The job", "Where", "Kept in", "It crosses by"], [
  ["See what foods are worth", "The Plate", "The Plate only", "A next step"],
  ["Eat it or plan it", "The Plate, as a meal of a day", "Its day", "Keep it as a recipe"],
  ["Make or change a recipe", "Recipe builder, in Recipes", "My recipes", "Plan it, Put it on the Plate"],
  ["Shop for it", "The Plan, after planning", "The shopping list", ""]])
model = table(["", "3.6, written 17 December", "Proposed, for discussion"], [
  ["The Plate", "Where I build and calculate a meal for a day. A plate grows by what is added.", "Where I put foods together and see what they are worth: the foods, the amounts, the numbers. A next step moves it: into a day as a meal, into Recipe builder as a recipe, onto a shopping list. Until then it is only on the Plate."],
  ["Recipe builder", "The Plate while it has steps.", "A screen of its own, in Recipes: foods, amounts, steps, portions, sharing. New recipe, Edit recipe, Prep steps and Keep it as a recipe open it."],
  ["Meal", "What I eat: a food list with scores and macros.", "A plate, or my portion of a recipe, on a day: planned, then eaten, with a time and a label (breakfast, lunch, dinner, snack). Kept in its day. A change to it stays in that day."],
  ["Recipe", "How a dish is made: a meal expanded with steps and other info.", "What I kept in My recipes: foods and amounts, with steps or with no steps yet. It changes only in Recipe builder."],
  ["Saved", "Everything on the Plate is in My recipes from its first food.", "A meal is saved in its day, a recipe in My recipes, each by itself. A plate with no next step is on the Plate only."],
  ["R4", "An amount is an edit; Keep both makes a new recipe. A food swapped, removed or added makes a new recipe.", "A recipe changes only in Recipe builder. Every change goes into it, a food too. One note says what the change touched. Undo brings back the one before. A copy is made only by Keep both."],
  ["R6", "A food or an amount changed: a new recipe, saved by itself.", "A recipe put on the Plate is my portion of it for a meal. A change there belongs to that meal. The recipe stays, and nothing is added to My recipes."],
  ["R9, the tag", "My recipe while I edit one of mine, New for everything else.", "No tag. The title says where I am: Plate, or Recipe builder."],
  ["R11", "A plate is in My recipes from its first food. New plate opens an empty Plate.", "One plate at a time. + opens an empty Plate; one row brings the plate before back until the first food."]])
card = [
  ("What this is", "A board to talk over, no Go asked. It splits making a recipe from eating on a day, with the Plate as the place where they meet."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 18 December 2026, on DT382. 10:18: we have an issue of making recipes against planning the day and using these recipes with small variations. Recipe builder is one feature. Plan and eat it is another complexity: portions, leftovers and so on. That has to be separated, and solved differently. 10:20: how do we split Recipe builder from living the plan, visually and in logic; the Plate is the meeting point. 10:26: Recipe builder is not the Plate any more but Recipe builder, with the features for that job. A meal is part of the planned day and uses the Plate for portion sizing and day calculations. The Plate becomes a place to select one of the jobs. 10:30: what is the same for the Plate no matter what: the PD card and the foods list. Selecting the next step is moving the needle. 10:34: Draw so we can continue the discussion and brainstorm."),
  ("Problem", "The Plate's one page does four jobs: it calculates, it plans and logs a meal, it makes a recipe and it edits one (row 1). So every rule has to answer for all four at once. That is where Draft, the tag, the copies and the plates filling My recipes came from on DT382."),
  ("Story", tk["story"]),
  ("2. The idea", ""),
  ("The Plate: always the same", "What is on it and what it is worth: the foods and their amounts, the ways to add them, the PD card's numbers, a name and a photo, and Chef Mealan's read of the food itself. It needs no day and no steps."),
  ("Not on the calculator", "Fit to my target and the verdict against the plan need a day: they come with the meal. The whole recipe or one portion, the steps and how many it makes come with the recipe."),
  ("Every part is a block", "Redrawn 12:41 (Coach Milan, 12:30: should Meal and day become a block, treated like the other blocks that are not filled, saying nothing is selected, as the plate does; the same for the steps). Four blocks: Photo, Meal and day, On your plate, Steps. An empty block is one row: its name, a line saying it is empty, one way to fill it on the right. Filling Meal and day makes it a meal of a day. Filling Steps makes it a recipe. Another plate: the + in the top bar. Shopping is in the Plan."),
  ("Fit to my target", "It lives in the filled Meal and day block, because the target comes from the meal. The plate's own numbers stay as they are."),
  ("The job, not the tool", "Coach Milan, 11:34, on 7a: point to the job to be done, not to Put it on the Plate, which is a step in between and a tool. A recipe's page says Eat it or plan it. I pick the meal and the day, and the Plate opens by itself for my portion. One set of job names across the app: Eat it or plan it, Prepare it, Edit recipe."),
  ("Each job has one home", jobs),
  ("Crossing is always my tap", "The app moves nothing from one job to the other by itself. From a meal: Keep it as a recipe. From a recipe: Plan it, or Put it on the Plate. So no copies, no Draft, and nothing lands in a list I did not ask for."),
  ("What it costs", "Today I can build a plate, give it steps and a day, all on one page. After the split that is two steps: make the recipe, then plan it. And the work of DT364, DT366, DT379 and DT380 is taken apart, in slices."),
  ("Left for a ticket of its own", "Portions and what is left over: I cook three portions, eat one, two wait. That is the Plan's side."),
  ("3. Product model: proposed change, for discussion", model),
  ("4. The metric", ""),
  ("Counted", metric),
]
t.card("See what it is worth, then say what you do with it", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.16", 4)
y = t.row(y, 1, "One page for every job", "eating and making share the Plate", [
  ("a", "a-1a", "The Plate, with a meal", "now", "Foods and numbers, Meal and day, Fit to my target, Save it to My recipes and Empty plate: all on one page. (The orange box is left from DT382's board; no tap here.)"),
  ("b", "a-1b", "The Plate, with a recipe", "now", "The same page after Edit recipe: the recipe's foods, its steps and portions, with Meal and day and the tag Draft on top. (The orange box is left from DT382's board.)")],
  [None])
y = t.band(y, "New: the Plate is the calculator, and a next step moves it", 4)
y = t.row(y, 2, "The Plate: what it is worth", "close to 0.4.16", [
  ("a", "n-2a", "The empty Plate", "new", N + "four blocks, each empty in one row: Add a photo, Meal and day (No meal chosen, Choose), On your plate (as it is), and Steps at the end (No steps yet, Write steps). A plain + in the top bar, no tag. I add chicken breast and rice."),
  ("b", "n-2b", "Foods on the Plate", "new", N + "On your plate is filled: the foods, the amounts, the numbers. Meal and day and Steps are still empty rows. No Fit to my target and no verdict until a meal is chosen. Until I fill one, the plate is only here.")],
  ["Add: Chicken breast, Rice"])
y = t.row(y, 3, "The Meal and day block", "empty, then filled", [
  ("a", "n-3a", "The Plate", "new", N + "the empty block says No meal chosen. Nothing counts yet. I tap Choose."),
  ("b", "n-3b", "Meal and day", "same", "The sheet as it is. I tap Dinner."),
  ("c", "n-3c", "A meal of Sunday's dinner", "new", N + "the block is filled: Dinner, its day and time, what dinner is worth of my day, and Fit to my target inside it. The verdict against the plan and Chef Mealan's read of the day show now. It is kept in that day. Steps is still an empty row at the end. I tap Plan."),
  ("d", "n-3d", "The Plan", "same", "Dinner has it. Nothing was added to My recipes.")],
  ["Choose", "Dinner", "Plan, in the bottom menu"])
y = t.row(y, 4, "The Steps block", "empty; a tap opens Recipe builder", [
  ("a", "n-4a", "The end of the Plate", "new", N + "the empty Steps block: No steps yet. Steps make it a recipe. I tap Write steps. <b>To decide:</b> drawn so that it opens Recipe builder; the other way is to write them in place here."),
  ("b", "n-4b", "Recipe builder", "new", N + "its own screen, and Recipes is lit in the bottom menu. The whole recipe in blue, the Steps card, how many it makes. No Meal and day, no Fit to my target. It is in My recipes from this tap. I tap Recipes."),
  ("c", "n-4c", "My recipes", "new", N + "Chicken breast &amp; Rice is there. Its mark says No steps yet until the steps are written (a proposed label).")],
  ["Write steps", "Recipes, in the bottom menu"])
y = t.row(y, 5, "Shopping follows the plan", "not on the Plate; moved 11:35", [
  ("a", "n-5a", "The Plan", "same", "The dinner I planned from the Plate is in the Plan. Make a shopping list is here, as it is. I tap it."),
  ("b", "n-5b", "The shopping list", "same", "The sheet as it is: 1 planned meal, 2 foods. So the Plate needs no Shop for it.")],
  ["Make a shopping list"])
y = t.row(y, 6, "No next step, and another plate", "nothing is filed by itself", [
  ("a", "n-6a", "The Plate", "new", "I only wanted the numbers. I tap + in the top bar."),
  ("b", "n-6b", "An empty Plate", "new", N + "one row for the plate before, with its foods, above the empty blocks. It goes with the first food I add, or with ✕. I tap the row."),
  ("c", "n-6c", "It is back", "new", "The plate is on the Plate as I left it. It was in no list and made no item.")],
  ["+", "The row"])
y = t.band(y, "Crossing is always my tap: a recipe for today, and a recipe changed for good", 4)
y = t.row(y, 7, "A recipe for today, a bit different", "the page names the job; the change stays with the meal", [
  ("a", "n-7a", "Lentil soup", "new", N + "What do you do with it? says Eat it or plan it, in place of Plan it and Put it on the Plate. The Plate is the tool, not the job. I tap it."),
  ("b", "n-7b", "Meal and day", "new", N + "the meal and the day come first. Drawn with the Plate's own chooser. I tap Dinner."),
  ("c", "n-7c", "My portion, on the Plate", "new", N + "the Plate opens by itself for my portion. The Meal and day block is filled with Dinner; Sized for your dinner is as it is; the Steps block is filled with the recipe's steps. The line under the name says a change here is for this meal only. I swipe the olive oil to the right."),
  ("d", "n-7d", "The olive oil is out", "new", N + "the name stays Lentil soup. One note: out for this meal, the recipe stays as it is, Undo. No Lentil soup, 2, and nothing new in My recipes. The day keeps what I ate.")],
  ["Eat it or plan it", "Dinner", "Swipe Olive oil to the right"])
y = t.row(y, 8, "Edit recipe opens Recipe builder", "the change goes in, one note says what it touched", [
  ("a", "n-8a", "Lentil soup", "same", "The recipe's page, further down. I tap Edit recipe."),
  ("b", "n-8b", "Recipe builder", "new", N + "the title says Recipe builder and Recipes is lit. The line under the name: a change goes into Lentil soup, Undo brings it back. I swipe the olive oil to the right."),
  ("c", "n-8c", "The olive oil is out", "new", N + "it is still Lentil soup, one item. The note says what the change touched: one portion's numbers, and step 2 that still names the oil. A planned meal or a shared copy would be named here too. Undo, and Keep both if I want two. The app makes no copy by itself.")],
  ["Edit recipe", "Swipe Olive oil to the right"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "3300")); agreeH = int(os.environ.get("AGREE_H", "1700"))
W = max(t.X(4) - 90 + 40 + 36, 1986)
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">Criteria as they would read, to talk over. No Go asked.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT383 " + tk["title"],
  "Drawn 18 December 2026 by the build chat, for discussion (Coach Milan 10:34: Draw so we can continue the discussion and brainstorm). Rows 2 to 7 redrawn at 11:35: each next step in its own place, no block, and the recipe's page names the job. Row 1 from main 0.4.16; the rest from the app as built on branch dt382, with the parts that do not exist yet set in. DT382 waits on its branch. Kanban: Next.",
  W, end + 40, legend("Left: the request, the idea, the product model, the metric. Right: as it is, then the new flows. Bottom: the criteria. Blue line: new."))
