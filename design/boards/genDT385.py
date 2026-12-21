# DT385: Recipe builder has its own screen. Only what I keep moved to DT390 on 21 December 2026 (genDT390.py). Redrawn 20 December 2026 on main 0.4.19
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
  ])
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
  ["A meal I ate, no change", "Built anew: 0.4.19, the clock"],
  ["I change a recipe while a plate is open: what Chef Mealan says about the dish", "DT391, a ticket of its own (Coach Milan, 21 December, 10:44)"],
  ["Only what I keep: another plate, a recipe for today a bit different, the Drafts I have", "DT390, a ticket of its own (Coach Milan, 21 December, 10:08: DT385 is already a big one)"]])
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
  ("The recipe's page, in the design of the other screens", "00:19 to 00:21: 3g and 5c had no photo block, and other blocks were not in tonight's design. The page now has: the Add a photo row with no photo (D15), a tap opens Recipe builder with the box, as a photo is an edit (R4); Foods with each food's picture, read-only (no box, no swipe), and Makes as its last line, the Chef's count with For your goal, no pen (a change goes through Edit recipe); Steps with no steps as a placeholder with Add steps; the notes on step photos go. The Servings block (DT349) leaves the page: how many I cook is asked in Prepare it (row 9); the count stored with a recipe stays and is its default."),
  ("Variant B: Plate, meal, recipe (proposed, not agreed)", "15:17 to 15:32: one screen showed three things, each bolted on in another place: the plate (what I build), the meal (the Plan block and the Draft tag), the recipe (a card at the end). Variant B, row 10: the plate is what I build, its foods and its steps; a meal and a recipe are two places it can go, two blocks of one look under the name, Plan and Recipe. A plate can be a meal, a recipe, both or neither. Model lines it would change, by Coach Milan's word: The Plate (foods and steps; two places it can go); Recipe (the plate kept in My recipes by Keep it; Recipe builder changes it); R9 (no tag in the top bar; the Plan block says whether it counts, DT393)."),
  ("A step's photo sits on its step", "13:45 to 14:21: each step gets its photo where it is. Under each step, + Photo sits beside + Add a step, so the step keeps its width for writing; a tap opens the small box of Add a photo for that step, also before the step has words. Add photos to the steps goes: each step has its own. The same on the Plate's card and in Recipe builder."),
  ("The Plate grows into a recipe", "13:29 to 14:23: the Plate holds foods and their numbers, what I eat now. A recipe is a plate plus its steps. The Plan mixes meals and recipes. The Plate grows into a recipe on the Plate: Make it a recipe shows the recipe's parts; Add steps opens the steps in the card, the Plate stays the Plate; Save to My recipes makes it a recipe; the card then shows the steps with Edit recipe. Recipe builder is for a recipe of My recipes: Edit recipe, and a new one from scratch, a screenshot or a web link."),
  ("Two screens a cold user can tell apart", "12:50 to 14:23: the Plate is a meal, Recipe builder a recipe; each says it in one line under its name: the Plate, what you eat now, changes count for this meal only; Recipe builder, your recipe, kept for every time, changes go into the recipe. A move between them ends in ›, as Add steps › on a recipe's page; Add steps on the Plate stays on the Plate. Whether the name Recipe builder reads right to a cold user is a question for the pilot."),
  ("Makes is the Chef's count", "00:03 and 00:04: an empty box with a grey 4 looks like data, and a typed count is often wrong or missing. Makes is about the dish, so it is the Chef's (R10): Chef Mealan calculates it from the foods, their weight against a usual serving, and the line says Makes 1 serving, Chef Mealan's count, from the foods, with a pen to change it. A count I set says Your count and stays mine; one I did not set follows the foods. For your goal stays the Coach's: my portion from my goal, shown, never stored."),
  ("Makes is the cook's count, not a step", "23:28 to 23:32: 5b looked as if it had steps, and later not: the Steps block held Makes 4 servings and the hint Whisk the eggs with the milk. Makes is how many servings the whole recipe gives, the same for everyone (model row Table), so it stands with the foods: the last line under the list, with each serving and For your goal (23:51: a row of its own under the PD card stood alone and took space). The PD card stays the Plate's. Steps holds only the steps, and its empty field says Write the first step. The Recipe builder block on the Plate says Add steps, and keep it in My recipes."),
  ("No Plan block in Recipe builder", "Coach Milan, 22:35: yes. A dish still being written has nothing to plan. Done opens its page, where Plan it is the first block under the photo."),
  ("Put it on the Plate goes", "20:30: what to put on the Plate, if this is the plate already? Plan it opens the Plate by itself, with my portion in the slot I picked. To try a recipe with no slot: the Plate, Add foods, From My recipes."),
  ("Nothing I make gets lost", "A recipe saves by itself, from its first food. Delete recipe asks first, and the bin keeps it 30 days."),
  ("Moved out, so this stays one job", moved),
  ("One box for an add with choices", "The small box that opens under + Add a recipe, and on a long press on Recipes, also opens under Add a photo in Recipe builder: its title repeats the tap, tiles for the choices, the ✕. A sheet stays for Plan it, with its many days and slots."),
  ("3. Product model: proposed change", model),
  ("4. The metric", metric),
]
t.card("One place to build a recipe, and a list with only my recipes", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.19", 8)
y = t.row(y, 1, "I change a recipe while a plate is open", "", [
  ("a", "w-a", "The Plate", "now", "Salmon and rice, to see the numbers. Then I remember my lentil soup. I tap Recipes."),
  ("b", "w-b2", "Recipes", "now", "I tap Lentil soup."),
  ("c", "n-5a", "Lentil soup", "now", "I tap Edit recipe, at the end of the page."),
  ("d", "w-c", "The Plate again", "now", "My plate is gone from here. A message of five lines says where it is. I take the olive oil out."),
  ("e", "w-d", "The olive oil is out", "now", "The change is not in my recipe yet. At the end the app asks: Update my recipe, or Save as a new one. I tap Recipes."),
  ("f", "w-e", "My recipes", "now", "A Draft I never asked for stands above my soup.")],
  ["Recipes", "Lentil soup", "Edit recipe", "Swipe Olive oil to the right", "Recipes"])
y = t.row(y, 2, "I write a new recipe", "", [
  ("a", "w-f", "Recipes", "now", "Add a recipe is open. I tap New recipe."),
  ("b", "w-g", "The Plate", "now", "I asked for a recipe and I am on the Plate, with Plan it and the tag Draft. Nothing here says Recipe builder.")],
  ["New recipe"])
y = t.band(y, "New, first release: Recipe builder", 8)
y = t.row(y, 3, "I write a new recipe", "One tap per arrow. What I type is in the note", [
  ("a", "n-3a", "Recipes", "same", "As 2a. I tap New recipe."),
  ("b", "n-3b", "Recipe builder", "new", N + "a screen of its own, and Recipes is lit. No Plan it. It holds all that makes the recipe. With no photo, the Add a photo row (D15). Foods is one block: two empty food rows show where the foods go, and Add foods is open in it, with every way. I type the name, Salmon bowl, and tap + Add on Salmon."),
  ("c", "n-3c", "Salmon is in", "new", N + "it is in My recipes from this tap. The food says Added, where the Plate says On plate. I tap + Add on Rice. (Chef Mealan's line calls it a meal: DT356.)"),
  ("d", "n-3d", "Rice is in", "new", "Two foods. I tap the ✕ of Add foods."),
  ("e", "n-3e0", "The steps", "new", "The list is closed. " + N + "Makes 1 serving, Chef Mealan's count from the foods, with a pen to change it; nothing to type. Steps is the empty block of every screen (12:07): Your steps go here, two empty step rows, Add steps on the right. I tap Add steps."),
  ("f", "n-3e", "The first step", "new", N + "Add steps opens the first row to type, with the keyboard. I type the first step, and tap + Add a step."),
  ("g", "n-3f", "Two steps", "new", "I type the second step. " + N + "Each step has its photo tile; Add photos to the steps, for several at once, is under them. Then Delete recipe, and Done, alone on the right. The recipe saved itself on the way; Done only leaves. I tap it."),
  ("h", "n-3g", "The recipe's page", "new", N + "the page in the design of the other screens: the Add a photo row; Foods with pictures, Makes as its last line; steps with Prepare it; no Servings block. What builds is in Recipe builder.")],
  ["New recipe", "+ Add, Salmon", "+ Add, Rice", "✕", "Add steps", "+ Add a step", "Done"])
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
  ("a", "n-4a", "The end of the Plate", "new", N + "the Plate's purpose line under the name. At its end, Make it a recipe: the recipe's parts as quiet previews, Steps (with + Add a step and + Photo under each) and Makes. I tap Add steps. No ›: I stay on the Plate (14:23)."),
  ("b", "n-4b", "The first step", "new", N + "the card opens in place, on the Plate (top bar and tab stay Plate). I type the first step; + Add a step and + Photo under it, so the step keeps its width. I tap + Add a step."),
  ("c", "n-4c", "The next step", "new", N + "the second step opens empty under the first: Write the next step. I type it."),
  ("d", "n-4d", "Two steps", "new", N + "two steps, each with + Add a step and + Photo. Makes, Chef Mealan's count. Add steps and Save to My recipes are quiet buttons: the recipe is optional on the Plate. I tap Save to My recipes."),
  ("e", "n-4e", "Saved", "new", N + "the card's title turns from the goal to the result (15:17): ✓ In My recipes, over the whole card, the whole plate. Under it Steps, read-only, Makes, Edit recipe. No tag, no toast. I tap Recipes."),
  ("f", "n-4f", "My recipes", "new", N + "Salmon & Rice is in My recipes too, at the top, with its steps: Recipe.")],
  ["Add steps", "+ Add a step", "I type", "Save to My recipes", "Recipes"])
y = t.row(y, 10, "Variant B of row 5, to compare: a meal and a recipe are two places a plate goes (15:32)", "", [
  ("a", "v-a", "The Plate", "new", N + "under the name, two blocks of one look: Plan (a meal: where it counts) and Recipe (kept for every time). No Draft tag (DT393), no purpose line: the blocks say it. Steps is a section of the plate, like Foods. I tap Add steps."),
  ("b", "v-b", "The first step", "new", N + "the steps open in place. They are the plate's: writing them keeps nothing yet. I tap + Add a step and type the next."),
  ("c", "v-c", "Two steps", "new", N + "two steps. I scroll up and tap Keep it on the Recipe block: the one tap that makes the plate a recipe."),
  ("d", "v-d", "Kept", "new", N + "the Recipe block filled, as the Plan block fills: In My recipes, 2 steps, makes 1 serving; its pen opens Recipe builder. Nothing else changes. I tap Recipes."),
  ("e", "n-4f", "My recipes", "new", "The same screen as 5f.")],
  ["Add steps", "+ Add a step", "Keep it", "Recipes"])
y = t.row(y, 6, "A meal of my day becomes a recipe", "", [
  ("a", "n-8plan", "The Plan", "same", "Dinner is planned. I tap it."),
  ("b", "n-8a", "The meal", "new", N + "Add steps, in the place of Save in My recipes: the same words as on the Plate. I tap it."),
  ("c", "n-6r", "Recipe builder", "new", N + "Recipe builder with the first step open. The dinner stays in its day.")],
  ["Salmon &amp; Rice", "Add steps"])
y = t.row(y, 7, "I plan a recipe from its page", "Salmon and rice are on the Plate", [
  ("a", "n-7a", "Lentil soup", "new", "The recipe's page, with no Servings block: Makes 3 servings, Your count, is the last line of Foods. I tap Plan it."),
  ("b", "n-7b", "The sheet Plan it", "new", N + "the same sheet as from the Plate. Today another list unfolds here. I tap Dinner."),
  ("c", "n-7c", "Dinner has it", "new", "The sheet stays open, as on the Plate, and shows what the slot holds. I tap Done."),
  ("d", "q-d", "Lentil soup", "new", N + "I stay on the recipe's page. The Plan block says Dinner, Sunday, 20:00, with the pen. The soup is in the Plan, one portion, sized for me. I tap Plate."),
  ("e", "q-e", "The Plate", "new", N + "Salmon and rice are still here, as I left them. Planning a recipe does not touch the Plate (Coach Milan 22:38).")],
  ["Plan it", "Dinner", "Done", "Plate"])
y = t.row(y, 8, "I delete a recipe", "Quiet to start, asked by Chef Mealan's line, kept in the bin (Coach Milan 22:53 to 22:55, 21 December 10:08 and 10:44)", [
  ("a", "d-a", "Recipe builder, its end", "new", N + "Delete recipe is a button on Done's row, on the left: red text and a red line, the design system's pill-danger-line (11:00 to 11:22). Done stays the main action on the right. Nothing on the recipe's page invites it. I tap it."),
  ("b", "d-b", "Chef Mealan asks", "new", N + "the button leaves and Chef Mealan's line stands in its place: the question in bold, with the ✕; in small words, the bin for 30 days and the way back, Menu, then Bin, then Restore. No title, no icons. Delete it on the right, not full width. I tap Delete it."),
  ("c", "d-c", "Recipes", "new", N + "Lentil soup is gone from the list, with no other message. Meals I ate from it keep their foods in their days, and a meal planned from it stays in its slot. I tap the menu."),
  ("d", "d-d", "Menu", "same", "The Bin row of 0.3.205 says 1 recipe, kept 30 days. I tap it."),
  ("e", "d-e", "Bin", "same", "Lentil soup, deleted today, 30 days left, with its foods, steps and photo. Restore puts it back in Recipes; Delete for good asks once.")],
  ["Delete recipe", "Delete it", "Menu", "Bin"])
y = t.row(y, 9, "I cook it, and pick how many", "The Servings block leaves the page; Prepare it asks (Coach Milan 00:21)", [
  ("a", "z-a", "Lentil soup", "new", N + "no Servings block on the page: it shows the recipe as written, Makes 3 servings as the last line of Foods. I tap Prepare it."),
  ("b", "z-b", "Prepare it", "new", N + "the first card under Cook hands free? asks How many servings?, chips 1 to 5, with Lentil soup's 3 picked: the count stored with the recipe; from a planned meal, the plan's count. The amounts in Get it ready and the steps follow the pick. (Its own ticket draws the rest: DT375.)")],
  ["Prepare it"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "4700")); agreeH = int(os.environ.get("AGREE_H", "2000"))
W = t.X(8) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release, 0.4.20.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT385 " + tk["title"],
  "Redrawn on 20 December 2026 on main 0.4.19. Every picture is the real app; what does not exist yet is set in. Checks: Full. Kanban: Next. No Go yet.",
  W, end + 40, legend("Left: the request, the idea, the product model, the metric. Right: as it is, then the new flows. Bottom: the criteria."))
