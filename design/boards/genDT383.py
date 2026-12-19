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
D16 = "D16. Every block that leads to another page is one component, on every screen. Its name is the page it leads to, in the word of the bottom menu: Plan, Recipe builder, Shopping list. By state, not by page: empty, it is one row, at least 60 high, a dashed border, corners 14, the tint: the name, one line saying what the step gives me, and one action point on the right. Filled, it is a card: what is in it now. A filled block whose only action is to change what is in it carries the pen at the top right, and the sheet behind the pen is where it is changed or undone; actions that lead somewhere else are words, at most two, in one row on the right. One picker per step: Plan it opens the same day and slot sheet from every page, and the sheet's title repeats the action point that opened it. A sheet with choices stays open after a tap: the chosen stripe shows the tint, a check on the left and a cross at its end, the cross or a second tap clears it, and Done, alone on its row on the right, closes the sheet. Empty states follow one rule on every page (Coach Milan, 19 December): the line says what I get, never what is missing; the action point is the first step that fills it, named by its verb, and it always works, so a block that needs something that is not there yet appears when it is there; each page has one main job, and that job is open and ready on first load with no extra tap (on the Plate, Add foods; in the Plan, the slots; in Recipes, the list), while every other block waits as a row; filled, the row becomes the card in the same place."
metric = table(["", "As it is, 0.4.16", "New"], [
  ["Jobs on the Plate's one page", "4: calculate, eat or plan, make a recipe, edit a recipe", "1: calculate"],
  ["What the app files by itself", "A Draft in My recipes", "Nothing"],
  ["Copies the app makes", "It asks at the end: Update, or Save as a new one", "None; Keep both is my tap"],
  ["From foods to a planned meal", "2 taps: the row at the top, the meal", "The same 2 taps"]])
jobs = table(["The job", "Where", "Kept in", "It crosses by"], [
  ["See what foods are worth", "The Plate", "The Plate only", "A block's action point"],
  ["Plan it: a day and a time slot", "The Plan block, then the Plan", "Its day", "Make it a recipe"],
  ["Make or change a recipe", "Recipe builder, in Recipes", "My recipes", "Plan it"],
  ["Shop for it", "The Plan, the Shopping list block", "The list", ""]])
pages = table(["The page", "Its purpose", "The blocks it shows, with their action points"], [
  ["The Plate", "What is on it and what it is worth", "Plan: Plan it. Recipe builder: Make it a recipe."],
  ["A recipe, in My recipes", "What the dish is and how it is made", "Plan: Plan it. Prepare it. Edit recipe."],
  ["The Plan", "My days and their time slots", "Each slot: Pick a meal. Shopping list: Make a list."],
  ["Today", "What is open and what is done today", "Today's slots, each with its one step (DT381)."]])
model = table(["Slice", "", "3.6, written 17 December", "New text, written at the start of its slice"], [
  ["A, 3.7", "R9, one sentence", "Whether a plate counts, Meal and day says: a plate in no meal counts for nothing.", "Whether a plate counts, the Plan block says: Plan it picks a day and a time slot; a plate in no slot counts for nothing."],
  ["B, 3.8", "Recipe builder", "The Plate while it has steps.", "A screen of its own, in Recipes: the name, the photo, the foods and amounts, the steps, the portions. It saves by itself. New recipe, Edit recipe, Prep steps, Write my own and Make it a recipe open it; Done leaves it."],
  ["B, 3.8", "Recipe", "How a dish is made: a meal expanded with steps and other info.", "What I kept in My recipes: foods and amounts, with steps or with no steps yet. It changes only in Recipe builder."],
  ["B, 3.8", "R1, the mark", "Its mark goes from Meal to Recipe.", "Its mark goes from No steps yet to Recipe."],
  ["B, 3.8", "R4", "An amount is an edit; Keep both makes a new recipe. A food swapped, removed or added makes a new recipe.", "A recipe changes only in Recipe builder. Every change goes into it, a food too. One note says what the change touched. Undo brings back the one before. A copy is made only by Keep both."],
  ["C, 3.9", "The Plate", "Where I build and calculate a meal for a day. A plate grows by what is added.", "Where I put foods together and see what they are worth: the foods, the amounts, the numbers. A next step moves it: Plan it, into a day as a meal; Make it a recipe, into Recipe builder. Until then it is only on the Plate."],
  ["C, 3.9", "Meal", "What I eat: a food list with scores and macros.", "A plate, or my portion of a recipe, on a day: planned, then eaten, with a time and a label (breakfast, lunch, dinner, snack). Kept in its day. A change to it stays in that day."],
  ["C, 3.9", "Saved", "Everything on the Plate is in My recipes from its first food.", "A meal is saved in its day, a recipe in My recipes, each by itself. A plate with no next step is on the Plate only."],
  ["C, 3.9", "R6", "A food or an amount changed: a new recipe, saved by itself.", "A recipe put on the Plate is my portion of it for a meal. A change there belongs to that meal. The recipe stays, and nothing is added to My recipes."],
  ["C, 3.9", "R9, the tag; the words My recipe, New", "My recipe while I edit one of mine, New for everything else.", "No tag. The title says where I am: Plate, or Recipe builder."],
  ["C, 3.9", "R11; the word New plate", "A plate is in My recipes from its first food. New plate opens an empty Plate.", "One plate at a time. + opens an empty Plate; one row, The plate before, brings it back until the first food. A plate is in My recipes only by Make it a recipe."]])
slices = table(["Slice", "What I get", "Screens", "Stored data", "Checks"], [
  ["A", "The Plan block on the Plate and on a recipe's page, one sheet titled Plan it, the Shopping list block in the Plan", "2a to 3d (the Plan row), 15a to 15d, 5a, 5b, 7a to 7d, 9a to 9c, 14a", "No form changes", "Middle, and 0.4.16's account unchanged"],
  ["B", "Recipe builder as a screen of its own, the Recipe builder block, Make it a recipe, Done, Edit recipe with its note, No steps yet", "2b to 2d (the Recipe builder row), 4a to 4c, 7d (the filled block), 8a to 8c, 10a to 10c, 11b, 14b", "Writes recipes as 0.4.16 does", "Full, an account in memory"],
  ["C", "Nothing is filed by itself: no Draft, no tag, + and The plate before, a change to my portion stays with the meal, a planned meal opens as itself", "2a (the top bar), 6a to 6c, 16a, 16b, 11a, 11c, 13a, 13b", "Changes where a plate is kept; the Drafts of before stay", "Full, an account in memory, close and open after each write"]])
empties = table(["Block", "Empty, it shows", "Action point"], [
  ["On your plate (the Plate's main job)", "Your plate is empty. Add a food to see its PD and numbers. No buttons of its own", "None: Add foods is open below it"],
  ["Add foods (open on the empty Plate)", "Every way to add, the same with no food and with foods: Photo of a meal or a pack, From my past meals, From My recipes when I have any, the search, the list", "+ Add on a food"],
  ["Photo", "One row, as it is", "Add a photo"],
  ["Plan, on the Plate and on a recipe's page", "Pick a day and a time slot, and it counts there.", "Plan it"],
  ["Recipe builder, on the Plate", "Not on an empty Plate. From the first food: Add steps and portions, and keep it in My recipes.", "Make it a recipe"],
  ["A slot in the Plan (the Plan's main job)", "Its meal and time, as it is", "Pick a meal"],
  ["Shopping list, in the Plan", "The foods of what you planned, for the next days.", "Make a list"],
  ["My recipes with none yet", "As it is. Brought in line when Recipes is next touched; not in DT383.", "Add a recipe"]])
card = [
  ("What this is", "It splits making a recipe from eating on a day, with the Plate as the place where they meet. Three slices, A, B and C; a Go is per slice. The build chat codes from this board and docs/to-build-dt383.md."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 18 December 2026, on DT382. 10:18: we have an issue of making recipes against planning the day and using these recipes with small variations. Recipe builder is one feature. Plan and eat it is another complexity: portions, leftovers and so on. That has to be separated, and solved differently. 10:20: how do we split Recipe builder from living the plan, visually and in logic; the Plate is the meeting point. 10:26: Recipe builder is not the Plate any more but Recipe builder, with the features for that job. A meal is part of the planned day and uses the Plate for portion sizing and day calculations. The Plate becomes a place to select one of the jobs. 10:30: what is the same for the Plate no matter what: the PD card and the foods list. Selecting the next step is moving the needle. 10:34: Draw so we can continue the discussion and brainstorm."),
  ("Problem", "The Plate's one page does four jobs: it calculates, it plans and logs a meal, it makes a recipe and it edits one (row 1). So every rule has to answer for all four at once. That is where Draft, the tag, the copies and the plates filling My recipes came from on DT382."),
  ("Story", tk["story"]),
  ("2. The idea", ""),
  ("The Plate: always the same", "What is on it and what it is worth: the foods and their amounts, the ways to add them, the PD card's numbers, a name and a photo, and Chef Mealan's read of the food itself. It needs no day and no steps."),
  ("On your plate stays as it is", "The PD card with its verdict, Fit to my target under it, then the foods: as in 0.4.16. Coach Milan, 14:59: Fit to my target before the PD block is tricky, because the PD block holds the plate's numbers. So it stays after them. How Fit works, as a proposal to compare before anything changes, is a ticket of its own, DT384."),
  ("Every part is a block", "Coach Milan, 12:30: should Meal and day become a block, treated like the other blocks that are not filled, as the plate is; the same for the steps. 12:59: write action points in the blocks. It is not about meal and day but the Plan block, and not about the steps but the Recipe builder block. Four blocks: Photo, Plan, On your plate, Recipe builder. An empty block is one row: its name, what the step gives me, its action point on the right."),
  ("The Plan block", "Coach Milan, 13:03 and 13:06: the question is the intention: I ate it, I am about to eat it, or I plan to eat it. Overall it is the Plan feature: a day and an exact time slot in the calendar. So one action point, Plan it. The slot says the rest: behind me it is eaten and counts, the next one or one ahead is planned. Filled, the block holds the slot only: the meal, its day and its time."),
  ("The Recipe builder block", "One action point, Make it a recipe. It opens Recipe builder, a screen of its own; steps are not written on the Plate. Filled, it names the recipe, its steps and portions, with Edit recipe and Prepare it."),
  ("The shopping list", "It belongs to the Plan: it is made from what I planned for the coming days. Drawn as a block of the Plan, with Make a list (5a). Not on the Plate."),
  ("The job, not the tool", "Coach Milan, 11:34, on 7a: point to the job to be done, not to Put it on the Plate, which is a step in between and a tool. 13:00: Eat it sounds awful. A recipe's page says Plan it, as it does today; Put it on the Plate goes. I pick a day and a time slot, and the Plate opens by itself for my portion."),
  ("One block, one picker: design rule D16, proposed", "Coach Milan, 14:22: the block for planning on a recipe's page does not look the same as the one on the Plate; they start the same steps, so they should be the same, and strictly defined in the design system. " + D16 + " It joins D14 (the PD card) and D15 (the photo) in docs/rules/design.md, with the Go."),
  ("Each page, its purpose and its blocks", pages),
  ("Each job has one home", jobs),
  ("Crossing is always my tap", "The app moves nothing from one job to the other by itself. From a meal: Make it a recipe. From a recipe: Plan it. So no copies, no Draft, and nothing lands in a list I did not ask for."),
  ("What it costs", "Today I can build a plate, give it steps and a day, all on one page. After the split that is two steps: make the recipe, then plan it. And the work of DT364, DT366, DT379 and DT380 is taken apart, in slices."),
  ("Left for a ticket of its own", "Portions and what is left over: I cook three portions, eat one, two wait. That is the Plan's side."),
  ("3. Product model: proposed change, by slice", model),
  ("Empty states, one rule (D16)", empties),
  ("The slices", slices),
  ("Built from main", "From main 0.4.16, in the order A, B, C. Each slice is released by itself and leaves the app whole. Branch dt382 is not merged; it is a reference only."),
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
y = t.row(y, 2, "The Plate: what it is worth", "Confirmed, 19 December 13:07. On main 0.4.16. Slices: the Plan row and the one Add foods block are A, the Recipe builder row is B, the + and no tag are C", [
  ("a", "n-2a", "The empty Plate", "new", N + "Add foods is open, the Plate's main job, and holds every way to add: a photo, a past meal, My recipes, the search, the list. In 0.4.16 the first two stood in Your plate is empty, and My recipes was missing. Photo and Plan wait as rows; no Recipe builder yet. I tap + Add on Salmon, cooked."),
  ("b", "n-2b", "Salmon is on the plate", "new", "On your plate has its first food and its numbers. Add foods is the same block with the same ways in the same order; nothing has moved. " + N + "the Recipe builder row appears at the end with the first food. I tap + Add on Rice, cooked."),
  ("c", "n-2c", "Salmon and Rice", "new", "Both foods are listed, and the name line suggests Salmon &amp; Rice. Add foods is still the same block. I tap its ✕."),
  ("d", "n-2d", "The Plate, with its blocks", "new", N + "On your plate is as in 0.4.16: the line under the name, the PD card, Fit to my target with its line, the foods, + Add foods, Empty plate. Plan and Recipe builder are empty rows, each with its action point. Until I fill one, the plate is only here.")],
  ["+ Add, Salmon", "+ Add, Rice", "✕"])
y = t.row(y, 3, "The Plan block", "Confirmed, 19 December 15:18. Slice A: a day and a time slot", [
  ("a", "n-3a", "The Plate", "new", N + "the empty Plan block: Pick a day and a time slot, and it counts there. I tap Plan it."),
  ("b", "n-3b", "Plan it, the sheet", "new", N + "the title says Plan it, and the line under it asks Which day and time slot? Done stands at the end, alone on the right. The days, the slots and the two questions are as they are. I tap Dinner."),
  ("c", "n-3c", "Dinner is chosen", "new", N + "the sheet stays open, so I see what my tap did: Dinner's stripe has the tint, a small check on the left and a cross at its end. A wrong tap is plain to see, and the cross takes it back. In 0.4.16 the sheet closed at this tap. I tap Done."),
  ("d", "n-3d", "A meal of Sunday's dinner", "new", N + "the Plan block is filled and stays simple: Dinner, its day and its time, and the pen, which opens the sheet again. The PD card is judged against dinner now. Every other line is as the app has it. The Plan shows the meal: 5a.")],
  ["Plan it", "Dinner", "Done"])
y = t.row(y, 15, "A slot cleared again", "Confirmed, 19 December 15:18. Slice A: I set the slot in the sheet, so I clear it in the sheet", [
  ("a", "n-15a", "Planned for dinner", "new", "The plate of 3d. I tap the pen of the Plan block."),
  ("b", "n-15b", "Plan it, the sheet", "new", "The sheet opens with Dinner chosen: the tint, the check, the cross. " + N + "I tap the cross. A tap on the stripe itself does the same."),
  ("c", "n-15c", "Nothing is chosen", "new", N + "the stripe is plain again and the sheet stays open, so I see it. I could pick another slot now. I tap Done."),
  ("d", "n-15d", "Not planned again", "new", "The Plan block is the empty row again, and the PD card says This plate. The plate and its foods are as they were. Dinner's slot in the Plan is open again. Nothing is deleted.")],
  ["The pen", "The cross", "Done"])
y = t.row(y, 4, "The Recipe builder block", "Slice B: the door to Recipe builder", [
  ("a", "n-4a", "The end of the Plate", "new", N + "the empty Recipe builder block: Add steps and portions, and keep it in My recipes. I tap Make it a recipe."),
  ("b", "n-4b", "Recipe builder", "new", N + "its own screen, and Recipes is lit in the bottom menu. The Steps card and how many it makes. No Meal and day, no Fit to my target. It is in My recipes from this tap. I tap Recipes."),
  ("c", "n-4c", "My recipes", "new", N + "Salmon &amp; Rice is there. Its mark says No steps yet until the steps are written (a proposed label).")],
  ["Make it a recipe", "Recipes, in the bottom menu"])
y = t.row(y, 5, "The shopping list is a block of the Plan", "Slice A: not on the Plate", [
  ("a", "n-5a", "The Plan", "new", N + "Shopping list as a block, in the place of the button Make a shopping list: what it is, and its action point Make a list. It belongs here because the list is made from what I planned. I tap Make a list."),
  ("b", "n-5b", "The shopping list", "same", "The sheet as it is: 1 planned meal, 2 foods.")],
  ["Make a list"])
y = t.row(y, 6, "No next step, and another plate", "Slice C: nothing is filed by itself", [
  ("a", "n-6a", "The Plate", "new", "I only wanted the numbers. I tap + in the top bar."),
  ("b", "n-6b", "An empty Plate", "new", N + "one row for the plate before, with its foods, above the empty blocks. It goes with the first food I add, or with ✕. I tap the row."),
  ("c", "n-6c", "It is back", "new", "The plate is on the Plate as I left it. It was in no list and made no item.")],
  ["+", "The row"])
y = t.band(y, "Crossing is always my tap: a recipe for today, and a recipe changed for good", 4)
y = t.row(y, 7, "A recipe for today", "Slice A. The filled Recipe builder block in 7d is slice B", [
  ("a", "n-7a", "Lentil soup", "new", N + "the same Plan block as on the Plate (3a), in the place of the card What do you do with it? Same name, same line, same action point. Put it on the Plate is gone: the Plate is the tool, not the job. I tap Plan it."),
  ("b", "n-7b", "Plan it, the sheet", "new", N + "the same sheet as from the Plate (3b), with the same title, line and Done, in the place of the chooser that unfolded inside the card. One picker for one step. I tap Dinner."),
  ("c", "n-7c", "Dinner is chosen", "new", "As in 3c: the stripe has the tint, the check and the cross, and the sheet stays open. I tap Done."),
  ("d", "n-7d", "My portion, on the Plate", "new", N + "the Plate opens by itself for my portion. Plan is filled with Dinner. Recipe builder is filled: Lentil soup, 4 steps, makes 3, with Edit recipe and Prepare it. Sized for your dinner is as it is (its place: DT384).")],
  ["Plan it", "Dinner", "Done"])
y = t.row(y, 16, "My portion, a bit different", "Slice C: the change stays with the meal", [
  ("a", "n-16a", "My portion, on the Plate", "new", "The Plate of 7d. A change here is for this meal only. I swipe the olive oil to the right."),
  ("b", "n-16b", "The olive oil is out", "new", N + "the name stays Lentil soup. One note: out for this meal, the recipe stays as it is, Undo. No Lentil soup, 2, and nothing new in My recipes. The day keeps what I ate.")],
  ["Swipe Olive oil to the right"])
y = t.row(y, 8, "Edit recipe opens Recipe builder", "Slice B: the change goes in, one note says what it touched", [
  ("a", "n-8a", "Lentil soup", "same", "The recipe's page, further down. I tap Edit recipe."),
  ("b", "n-8b", "Recipe builder", "new", N + "the title says Recipe builder and Recipes is lit. The line under the name: a change goes into Lentil soup, Undo brings it back. I swipe the olive oil to the right."),
  ("c", "n-8c", "The olive oil is out", "new", N + "it is still Lentil soup, one item. The note says what the change touched: one portion's numbers, and step 2 that still names the oil. A planned meal or a shared copy would be named here too. Undo, and Keep both if I want two. The app makes no copy by itself.")],
  ["Edit recipe", "Swipe Olive oil to the right"])
y = t.band(y, "The cases between the pages: from the Plan, out of Recipe builder, a meal opened again, what was stored before", 4)
y = t.row(y, 9, "From a slot in the Plan", "Slice A: the Plan block is filled on arrival", [
  ("a", "n-9a", "The Plan", "same", "Three open slots. I tap Dinner, 20:00."),
  ("b", "n-9b", "Pick a meal", "same", "The sheet as it is: starters, and Create a new meal on the Plate at its end. I tap that."),
  ("c", "n-9c", "The Plate, for dinner", "new", N + "the Plan block is filled already: Dinner, Sunday, 20:00. The slot was picked in the Plan, so the Plate does not ask again. The rest of this flow is as in 0.4.16.")],
  ["Dinner, 20:00", "Create a new meal on the Plate"])
y = t.row(y, 10, "Out of Recipe builder", "Slice B: Done, and what the Plate shows then", [
  ("a", "n-10a", "Recipe builder", "new", "I came by Make it a recipe (4a, 4b). " + N + "Done, alone on its row on the right, at the end. It saves by itself as before; Done only leaves. I tap Done."),
  ("b", "n-10b", "The recipe's page", "new", "Salmon &amp; Rice, in My recipes, with the Plan block of 7a. I tap Plate in the bottom menu."),
  ("c", "n-10c", "The Plate", "new", N + "my plate is as I left it. The Recipe builder block is filled: Salmon &amp; Rice, No steps yet, in My recipes, with Edit recipe. Prepare it joins it once there are steps. The plate and the recipe are two things from here.")],
  ["Done", "Plate, in the bottom menu"])
y = t.row(y, 11, "A planned meal, opened again", "11b is slice B, 11c is slice C", [
  ("a", "n-11a", "The Plan", "same", "Dinner has Salmon &amp; Rice, planned. I tap it."),
  ("b", "n-11b", "The meal's sheet", "new", "The sheet as it is. " + N + "Make it a recipe, in the place of Save in My recipes: one word for this step everywhere. I tap Make it on the Plate."),
  ("c", "n-11c", "That meal, on the Plate", "new", N + "it is the meal itself, with the Plan block filled. A change here is this meal's. In 0.4.16 this tap made a second plate and filed one in My recipes; here it makes none, and there is no button to put it into the dinner it is already in.")],
  ["Salmon &amp; Rice", "Make it on the Plate"])
y = t.row(y, 12, "A meal I ate", "no change in any slice", [
  ("a", "n-12a", "The Plan", "same", "Breakfast has Salmon &amp; Rice, eaten at 07:30. I tap it."),
  ("b", "n-12b", "The meal's page", "same", "As it is: Put it on the Plate again, Change it (how much, how it was) and Delete this meal. Its foods do not change: the meal in its day never changes (R1).")],
  ["Salmon &amp; Rice"])
y = t.row(y, 13, "What I stored before", "Slice C: a Draft of 0.4.16 stays where it is", [
  ("a", "a-13a", "My recipes, 0.4.16", "now", "A plate the app filed by itself: the mark Draft, 0 steps, Finish it on the Plate."),
  ("b", "n-13b", "My recipes, after C", "new", N + "the same item in the same place. Its mark says No steps yet. Nothing is deleted or hidden; the app only stops filing new ones.")],
  [None])
y = t.row(y, 14, "The Plate after each slice", "on main 0.4.16, so what stays is seen", [
  ("a", "a-14a", "After slice A", "new", N + "the Plan block, and nothing else. The tag in the top bar, Save it to My recipes and Empty plate are as in 0.4.16. This is main 0.4.16 with the block set in."),
  ("b", "a-14b", "After slices A and B", "new", N + "the Recipe builder row stands where Save it to My recipes stood. The tag is still there; it goes with C. Rows 2, 3 and 5 are on main 0.4.16 too. Rows 4 and 6 to 11 were drawn on the build of branch dt382: where they differ from these in a part that is not outlined, these are right.")],
  [None])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "5600")); agreeH = int(os.environ.get("AGREE_H", "5000"))
W = max(t.X(4) - 90 + 40 + 36, 1986)
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement, by slice: what gets built. A Go is per slice: A, then B, then C.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT383 " + tk["title"],
  "Drawn 18 December 2026 by the build chat, for discussion (Coach Milan 10:34: Draw so we can continue the discussion and brainstorm). Rows 2 to 7 redrawn at 11:35: each next step in its own place, no block, and the recipe's page names the job. Row 1 from main 0.4.16; the rest from the app as built on branch dt382, with the parts that do not exist yet set in. DT382 waits on its branch. 15:52: rows 9 to 13 added, three slices, the criteria by slice; the build spec is docs/to-build-dt383.md. Kanban: Next.",
  W, end + 40, legend("Left: the request, the idea, the product model, the metric. Right: as it is, then the new flows. Bottom: the criteria. Blue line: new."))
