# DT385: Recipe builder has its own screen, and My recipes holds only what I keep. Redrawn 20 December 2026 on main 0.4.19
# (Coach Milan 18:59). Pictures: shotDT385.cjs. The board of 18 and 19 December is in commit 1da039d.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.19")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT385", json.load(open(f"{HERE}/assetsDT385.json")), json.load(open(f"{HERE}/sizesDT385.json")))
tk = json.load(open(f"{HERE}/ticketDT385.json"))
N = "<b>New:</b> "
metric = table(["I have a plate open and change one recipe", "0.4.19", "New"], [
  ["Items the app adds to My recipes by itself", "1 Draft", "0"],
  ["Questions at the end of a change", "1: Update my recipe, or Save as a new one", "0"],
  ["What happens to my plate", "It leaves the Plate", "It stays"]])
where = table(["I want to", "Where", "It is kept in"], [
  ["See what foods are worth, or eat them", "The Plate", "The Plate; its day, once I Plan it"],
  ["Make or change a recipe", "Recipe builder, in Recipes", "My recipes, by itself"],
  ["Start another plate", "+ on the Plate", "Saved for later, until I remove it"]])
model = table(["", "3.9, now", "3.10, written first"], [
  ["Recipe builder", "The Plate while it has steps.", "A screen of its own, in Recipes: all that makes a recipe, the name, the photos, the foods; how many it makes is the last line of the foods, Chef Mealan's count with a pen; Steps holds only the steps; Delete recipe. It saves by itself from the first food. It never touches the Plate. A recipe's page shows the recipe and uses it; Edit recipe is its one door to a change."],
  ["The Plate", "Steps written: it is a recipe.", "For a meal only. Its Recipe builder block opens Recipe builder on this dish: Add steps while it has none, Edit recipe once it has. The plate stays."],
  ["Saved", "Everything on the Plate is in My recipes from its first food.", "A recipe is saved in My recipes, a meal in its day, each by itself. A plate I leave waits in Saved for later until I remove it."],
  ["My recipe, New; New plate", "The Plate's tag says where my changes go. The plate I left stays in My recipes.", "No tag. + opens an empty Plate; the plate I left is in Saved for later."],
  ["R1, the mark", "From Meal to Recipe.", "From No steps yet to Recipe."],
  ["R4", "An amount is an edit. A food swapped, removed or added makes a new recipe.", "Every change in Edit recipe goes into that recipe, a food too. Undo brings back how it was that day. Only Keep both makes a second one."],
  ["R6", "A food or an amount changed on the Plate: a new recipe, saved by itself.", "A change on the Plate is for this meal only. The recipe stays, and nothing is added to My recipes."],
  ["R9", "The tag says where my changes go. No Draft, every plate is an item of My recipes.", "Nothing goes into My recipes without my tap."],
  ["R11", "A plate is in My recipes from its first food. New recipe, Edit recipe and Prep steps start a new plate.", "A plate I replace waits in Saved for later. New recipe, Edit recipe and Prep steps open Recipe builder; my plate stays. Plan it on a recipe's page puts my portion on the Plate, in the slot I picked."]])
moved = table(["Drawn here before", "Now"], [
  ["The Shopping list block", "DT388, a new ticket, with the planning jobs"],
  ["A planned meal opened on the Plate as itself", "DT386: one meal, one page"],
  ["The Plan block, one Add foods block", "Built: 0.4.17"],
  ["A meal I ate, no change", "Built anew: 0.4.19, the clock"]])
card = [
  ("What this is", "The job: I build a recipe. Your decision of 20 December: the Plate keeps everything, and My recipes gets only what I put there. It ends DT382."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 18 December, 10:18: we have an issue of making recipes against planning the day and using these recipes with small variations. 20 December, 11:04: I think users are more into recipe building and cooking than in planning. 18:59: let's draw or change what is needed to fit into current reality and latest decisions."),
  ("Problem", "I open my lentil soup to change it, and the app takes my plate away, puts it in My recipes as a Draft I never asked for, and asks at the end whether to update or save a new one. Recipe and meal share one page."),
  ("Story", tk["story"]),
  ("2. The idea", ""),
  ("Two places", where),
  ("One block for one step", "Coach Milan, 20 December, 20:28 to 20:50: we have the Recipe builder block; we have a block for the plan; Make it a recipe is not quite true, the foods make it a kind of recipe already, and the tool is for adding steps. So both blocks look the same everywhere and keep their place: Plan over the PD card, on the Plate and on a recipe's page; Recipe builder at the end of every plate with foods. Its action follows the dish: Add steps while it has none, Edit recipe once it has."),
  ("Building in Recipe builder, using on the page", "20:44 and 20:50: 3g had more than 3f, though 3f is Recipe builder. So what changes the recipe is in Recipe builder: the photos and the cover, Add photos to the steps, Delete recipe. What uses it stays on its page: the photo to look at, Plan it, the numbers, the steps with Prepare it, Edit recipe, sharing. Photos taken while cooking still go to their steps by themselves. 21:29 to 21:50: Good for leaves both: it only steers which dish Fill the open slots suggests for which slot, so it is the Plan's to learn from where I plan a dish (DT389); what was set stays stored and counts. 21:05 to 21:19: with no photo, Recipe builder has the Plate's Add a photo row (D15: one photo component); the card No photo yet goes. 22:14 to 22:20: Chef Mealan's drawing is a way to a photo, so it is behind Add a photo: the row stays one action (D15), and its tap opens the small box of Add a recipe, the same component, with Camera, My photos and Draw one; with no food yet, Draw one leads to the food search, as an empty block's action leads to the step that fills it (D16)."),
  ("One Foods block", "23:40 and 23:41: the foods, Add foods and its search were not one block; with no food, a bare Search a food to add, and the PD card held a link. Now one Foods block in In this recipe, with no frame of its own, so the foods keep their full width to read and swipe (23:51). With no food: Foods, the line Your foods go here., two empty rows in the shape of a food, dashed, as the PD card is when empty (00:03), and Add foods open in it, the Plate's ways in the same order, with no ✕ (the empty-state rule, D16). With foods: Foods · N, the list, then Add foods in the same block; its ✕ folds it to + Add foods, still in the block. The PD card keeps only its dashes. Makes is the last line of the foods, under the list (23:51); it waits for the first food. The Plate keeps its own look in this ticket. 00:10 to 00:12: the order of Add foods stays (D16); its search gets as strong as its two ways: a search icon, the same height, corners and blue border, and the hint Search a food, like salmon. Add foods is one component, so the Plate gets the same field."),
  ("The recipe's page, in the design of the other screens", "00:19 to 00:21: 3g and 5c had no photo block, and other blocks were not in tonight's design. The page now has: the Add a photo row with no photo (D15), a tap opens Recipe builder with the box, as a photo is an edit (R4); Foods with each food's picture, read-only (no box, no swipe), and Makes as its last line, the Chef's count with For your goal, no pen (a change goes through Edit recipe); Steps with no steps as a placeholder with Add steps; the notes on step photos go. The Servings block (DT349) leaves the page: how many I cook is asked in Prepare it (row 10); the count stored with a recipe stays and is its default."),
  ("Makes is the Chef's count", "00:03 and 00:04: an empty box with a grey 4 looks like data, and a typed count is often wrong or missing. Makes is about the dish, so it is the Chef's (R10): Chef Mealan calculates it from the foods, their weight against a usual serving, and the line says Makes 1 serving, Chef Mealan's count, from the foods, with a pen to change it. A count I set says Your count and stays mine; one I did not set follows the foods. For your goal stays the Coach's: my portion from my goal, shown, never stored."),
  ("Makes is the cook's count, not a step", "23:28 to 23:32: 5b looked as if it had steps, and later not: the Steps block held Makes 4 servings and the hint Whisk the eggs with the milk. Makes is how many servings the whole recipe gives, the same for everyone (model row Table), so it stands with the foods: the last line under the list, with each serving and For your goal (23:51: a row of its own under the PD card stood alone and took space). The PD card stays the Plate's. Steps holds only the steps, and its empty field says Write the first step. The Recipe builder block on the Plate says Add steps, and keep it in My recipes."),
  ("No Plan block in Recipe builder", "Coach Milan, 22:35: yes. A dish still being written has nothing to plan. Done opens its page, where Plan it is the first block under the photo."),
  ("Put it on the Plate goes", "20:30: what to put on the Plate, if this is the plate already? Plan it opens the Plate by itself, with my portion in the slot I picked. To try a recipe with no slot: the Plate, Add foods, From My recipes."),
  ("Nothing I make gets lost", "A recipe saves by itself. A plate I leave goes to Saved for later, the list the Plate has today. Today that list drops a plate after 7 days, and keeps eight at most. Both limits go."),
  ("Moved out, so this stays one job", moved),
  ("One box for an add with choices", "The small box that opens under + Add a recipe, and on a long press on Recipes, also opens under Add a photo in Recipe builder: its title repeats the tap, tiles for the choices, the ✕. A sheet stays for Plan it, with its many days and slots."),
  ("3. Product model: proposed change", model),
  ("4. The metric", metric),
]
t.card("One place to build a recipe, and a list with only my recipes", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.19", 7)
y = t.row(y, 1, "I change a recipe while a plate is open", "", [
  ("a", "w-a", "The Plate", "now", "Salmon and rice, to see the numbers. Then I remember my lentil soup. I tap Recipes."),
  ("b", "w-b2", "Recipes", "now", "I tap Lentil soup."),
  ("c", "n-5a", "Lentil soup", "new", "The recipe's page as all pages are now (row 10). I tap Edit recipe, at the end of the page."),
  ("d", "w-c", "The Plate again", "now", "My plate is gone from here. A message of five lines says where it is. I take the olive oil out."),
  ("e", "w-d", "The olive oil is out", "now", "The change is not in my recipe yet. At the end the app asks: Update my recipe, or Save as a new one. I tap Recipes."),
  ("f", "w-e", "My recipes", "now", "A Draft I never asked for stands above my soup.")],
  ["Recipes", "Lentil soup", "Edit recipe", "Swipe Olive oil to the right", "Recipes"])
y = t.row(y, 2, "I write a new recipe", "", [
  ("a", "w-f", "Recipes", "now", "Add a recipe is open. I tap New recipe."),
  ("b", "w-g", "The Plate", "now", "I asked for a recipe and I am on the Plate, with Plan it and the tag Draft. Nothing here says Recipe builder.")],
  ["New recipe"])
y = t.band(y, "New, first release: Recipe builder", 7)
y = t.row(y, 3, "I write a new recipe", "One tap per arrow. What I type is in the note", [
  ("a", "n-3a", "Recipes", "same", "As 2a. I tap New recipe."),
  ("b", "n-3b", "Recipe builder", "new", N + "a screen of its own, and Recipes is lit. No Plan it. It holds all that makes the recipe. With no photo, the Add a photo row (D15). Foods is one block: two empty food rows show where the foods go, and Add foods is open in it, with every way. I type the name, Salmon bowl, and tap + Add on Salmon."),
  ("c", "n-3c", "Salmon is in", "new", N + "it is in My recipes from this tap. The food says Added, where the Plate says On plate. I tap + Add on Rice. (Chef Mealan's line calls it a meal: DT356.)"),
  ("d", "n-3d", "Rice is in", "new", "Two foods. I tap the ✕ of Add foods."),
  ("e", "n-3e", "The steps", "new", "The list is closed. " + N + "Makes 1 serving, Chef Mealan's count from the foods, with a pen to change it; nothing to type. In Steps I type the first step, and tap + Add a step."),
  ("f", "n-3f", "Two steps", "new", "I type the second step. " + N + "Add photos to the steps is here, at the steps. Then Delete recipe, and Done, alone on the right. The recipe saved itself on the way; Done only leaves. I tap it."),
  ("g", "n-3g", "The recipe's page", "new", N + "the page in the design of the other screens: the Add a photo row; Foods with pictures, Makes as its last line; steps with Prepare it; no Servings block. What builds is in Recipe builder.")],
  ["New recipe", "+ Add, Salmon", "+ Add, Rice", "✕", "+ Add a step", "Done"])
y = t.row(y, 4, "I add a photo", "A new recipe, Salmon bowl, with no foods yet. One tap per arrow (Coach Milan 23:06 to 23:23: with no food, Draw one is there, greyed, and does nothing; nothing is added to the box)", [
  ("a", "p-a", "Recipe builder", "new", "The photo row is the Plate's: one row, Add a photo (D15). I tap it."),
  ("b", "p-b", "Add a photo", "new", N + "the small box of Add a recipe, the same component: Camera, My photos, Draw one. With no food, Draw one is there, greyed, and does nothing; the line under the tiles says it needs a food first. Nothing else is added to the box. I close it with the ✕."),
  ("c", "p-c", "Recipe builder", "same", "Back in Recipe builder, the Foods block is as in 3b. I tap + Add on Salmon."),
  ("d", "p-d", "Salmon is in", "same", "As 3c. I tap + Add on Rice."),
  ("e", "p-e", "Rice is in", "same", "Two foods, with the PD and numbers. The photo row is still Add a photo. I tap it."),
  ("f", "p-f", "Add a photo", "new", N + "the same box; now Draw one is active, with the day's limit: Chef Mealan draws it from the foods, today 0 of 10. I tap Draw one."),
  ("g", "p-g", "The drawing", "new", N + "the drawing of salmon and rice stands where the row was, as my own photo would, marked Drawn by Chef Mealan. (A stand-in picture: the board draws no AI.)")],
  ["Add a photo", "✕", "+ Add, Salmon", "+ Add, Rice", "Add a photo", "Draw one"])
y = t.row(y, 5, "My plate becomes a recipe", "", [
  ("a", "n-4a", "The end of the Plate", "new", N + "the Recipe builder row, in the place of Save it to My recipes. It looks like the Plan row. The foods make it a dish already; what the tool adds is the steps, so the action says Add steps. I tap it."),
  ("b", "n-4b", "Recipe builder", "new", N + "my foods and amounts are here, and in My recipes. Makes is the last line of the foods, with For your goal. Steps is empty: its field says Write the first step, a hint, not a step. The steps can wait. I tap Done."),
  ("c", "n-4c", "The recipe's page", "new", N + "the Plan block over the PD card; Put it on the Plate is gone. No steps yet: Your steps go here, two empty step rows, Add steps on the right, which opens Recipe builder. I tap Plate."),
  ("d", "n-4d", "My plate", "new", N + "my plate is as I left it. The same Recipe builder block as in 5a, in the same place. It is in My recipes now but has no steps yet, so its action is still Add steps. Once it has steps: Edit recipe. (The tag Draft goes with the second release.)")],
  ["Add steps", "Done", "Plate"])
y = t.row(y, 6, "I change a recipe while a plate is open", "The same job as row 1, from 1c on. Salmon and rice are on the Plate", [
  ("a", "n-5a2", "Lentil soup", "new", "The page with the Plan block, as in 5c. I tap Edit recipe, near its end."),
  ("b", "n-5b", "Recipe builder", "new", N + "no message, because my plate did not move. I take the olive oil out."),
  ("c", "n-5c", "The olive oil is out", "new", N + "the change is in Lentil soup already. The note only tells me what it did, and that step 2 still names the oil. Undo, Keep both, or the ✕ when I have read it. I tap the ✕."),
  ("d", "n-5c2", "The note is gone", "new", "The change stays. The next change brings a note of its own. I tap Done."),
  ("e", "n-5d", "Lentil soup", "new", N + "Changed today, with Undo, so I can still go back after the ✕. One soup in My recipes, and no question.")],
  ["Edit recipe", "Swipe Olive oil to the right", "✕", "Done"])
y = t.row(y, 7, "A meal of my day becomes a recipe", "", [
  ("a", "n-8plan", "The Plan", "same", "Dinner is planned. I tap it."),
  ("b", "n-8a", "The meal", "new", N + "Add steps, in the place of Save in My recipes: the same words as on the Plate. I tap it."),
  ("c", "n-4b", "Recipe builder", "new", "The same screen as 5b. The dinner stays in its day.")],
  ["Salmon &amp; Rice", "Add steps"])
y = t.row(y, 8, "I plan a recipe from its page", "Salmon and rice are on the Plate", [
  ("a", "n-7a", "Lentil soup", "new", "The recipe's page, with no Servings block: Makes 3 servings, Your count, is the last line of Foods. I tap Plan it."),
  ("b", "n-7b", "The sheet Plan it", "new", N + "the same sheet as from the Plate. Today another list unfolds here. I tap Dinner."),
  ("c", "n-7c", "Dinner has it", "new", "The sheet stays open, as on the Plate, and shows what the slot holds. I tap Done."),
  ("d", "q-d", "Lentil soup", "new", N + "I stay on the recipe's page. The Plan block says Dinner, Sunday, 20:00, with the pen. The soup is in the Plan, one portion, sized for me. I tap Plate."),
  ("e", "q-e", "The Plate", "new", N + "Salmon and rice are still here, as I left them. Planning a recipe does not touch the Plate (Coach Milan 22:38).")],
  ["Plan it", "Dinner", "Done", "Plate"])
y = t.row(y, 9, "I delete a recipe", "Quiet, asked in place, with Undo where it shows (Coach Milan 22:53 to 22:55)", [
  ("a", "d-a", "Recipe builder, its end", "new", N + "Delete recipe is a quiet line with the bin, under Done: the look of Empty plate on the Plate. Nothing on the recipe's page invites it. I tap it."),
  ("b", "d-b", "Sure?", "new", N + "the same line asks: Sure? Delete it. A slip stops here; after a few seconds or a tap elsewhere it is Delete recipe again. I tap it."),
  ("c", "d-c", "Recipes", "new", N + "the first line says Lentil soup is deleted, with Undo on the right. Meals I ate from it keep their foods in their days, and a meal planned from it stays in its slot.")],
  ["Delete recipe", "Sure? Delete it"])
y = t.row(y, 10, "I cook it, and pick how many", "The Servings block leaves the page; Prepare it asks (Coach Milan 00:21)", [
  ("a", "z-a", "Lentil soup", "new", N + "no Servings block on the page: it shows the recipe as written, Makes 3 servings as the last line of Foods. I tap Prepare it."),
  ("b", "z-b", "Prepare it", "new", N + "the first card under Cook hands free? asks How many servings?, chips 1 to 5, with Lentil soup's 3 picked: the count stored with the recipe; from a planned meal, the plan's count. The amounts in Get it ready and the steps follow the pick. (Its own ticket draws the rest: DT375.)")],
  ["Prepare it"])
y = t.band(y, "New, second release: only what I keep", 7)
y = t.row(y, 11, "I only wanted the numbers", "", [
  ("a", "n-6a", "The Plate", "new", N + "no tag, and a + beside the menu. I tap it."),
  ("b", "n-6b", "An empty Plate", "new", N + "my plate waits in Saved for later, the block the Plate has today. It stays until I remove it. I tap Continue."),
  ("c", "n-6c", "It is back", "new", "As I left it. My recipes has nothing new."),
  ("d", "n-6d", "With more plates", "new", N + "the newest one shows, and Show all 3 opens the rest, so Add foods stays near the top.")],
  ["+", "Continue", None])
y = t.row(y, 12, "A recipe for today, a bit different", "Lentil soup is planned for Dinner; salmon and rice are on the Plate", [
  ("a", "r-a", "The Plan", "same", "Dinner has Lentil soup. I tap it."),
  ("b", "r-b", "Lentil soup, from the slot", "new", "The recipe's page as it opens from a slot today, without what moved to Recipe builder. I tap Change it on the Plate."),
  ("c", "n-7d", "My portion, on the Plate", "new", N + "my portion of Dinner is on the Plate, with the Plan block filled. One short message: my other plate waits in Saved for later. Under the name: changes here are for this meal only. I take the olive oil out."),
  ("d", "n-7e", "For this meal", "new", N + "the note says the soup in My recipes stays as it is, with its ✕ and Undo. The Recipe builder block says so too; Edit recipe opens the soup itself.")],
  ["Lentil soup", "Change it on the Plate", "Swipe Olive oil to the right"])
y = t.row(y, 13, "The Drafts I have already", "", [
  ("a", "n-9a", "My recipes, 0.4.19", "now", "A Draft the app filed by itself."),
  ("b", "n-9b", "My recipes", "new", N + "it stays in the same place with all it had, and says No steps yet. If I do not want it, I delete it. The app makes no new ones.")],
  ["After the update"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "3920")); agreeH = int(os.environ.get("AGREE_H", "2460"))
W = t.X(7) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, two releases.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT385 " + tk["title"],
  "Redrawn on 20 December 2026 on main 0.4.19. Every picture is the real app; what does not exist yet is set in. Checks: Full. Kanban: Next. No Go yet.",
  W, end + 40, legend("Left: the request, the idea, the product model, the metric. Right: as it is, then the new flows. Bottom: the criteria."))
