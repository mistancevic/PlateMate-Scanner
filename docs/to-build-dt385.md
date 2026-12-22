# DT385, for the build

DT385, Recipe builder has its own screen. One release, 0.4.20. The board Stories340 (canvas Page 6) and design/boards/ticketDT385.json say what to build: rows 3 to 7, AC1 to AC19. Coach Milan approved every row on 21 December 2026 (row 3 at 16:57). Go 21 December 2026, 17:08. Built and merged into main as 0.4.20 (f014cd997c); this page is kept as the record.

## What it is

One builder, two places (Coach Milan, 21 December, 15:53 to 16:15). The same parts and one component; the place decides the outcome.

- On the Plate the builder crafts a plate: Foods and the Plan. A meal that counts in my day. No steps, no recipe card.
- In Recipes the builder is Recipe builder, a screen of its own, Recipes lit: Foods, Steps, Makes. A recipe kept in My recipes. It saves by itself; Done leaves.
- A plate does not turn into a recipe. A recipe is made from it, a copy: the last row of the Plate, in the Plan row's look, says Recipe, Keep this plate for every time, with how to cook it, Make a recipe ›. It opens Recipe builder with the plate's name, photo, foods and amounts and the first step open. The plate stays and counts where planned. After that the row says the dish is in My recipes, with Open › to the recipe's page.
- Each says what it is for in one line under its name. The Plate: What you eat now. Changes count for this meal only. Recipe builder: Your recipe, kept for every time. Changes go into the recipe. A button that moves me from one to the other ends in ›.

## Product model 3.10, written first, with his Go

The model changes only by his word on the board; the board's card has the section One builder, two places. Show him these lines when you ask for the Go, then write them before any code.

- The Plate: where I build and calculate a meal for a day: its foods, their numbers and the Plan. It has no steps. Its last row, Recipe, makes a recipe from the plate (Make a recipe ›): a copy in My recipes, opened in Recipe builder. The plate stays and counts where I planned it.
- Recipe builder: the builder in Recipes, a screen of its own. The Plate's parts (Add a photo, the PD card, Foods, Add foods) plus Steps and Makes. It crafts a recipe and saves by itself; Done leaves. New recipe, Edit recipe, Write my own, Draft the steps, Prep steps, Add steps › and Make a recipe › open it. My plate does not move.
- Makes is the Chef's count (R10): calculated from the foods, with a pen; a count I set says Your count and stays mine.
- Read R1, R3, R4 and R9 against these two lines and change every sentence that still says the Plate has steps or that the Plate is Recipe builder. R9's tag (Draft, In Plan) is DT393, not this release.

## Coding order

Branch dt385. Checks Full, because it changes where a recipe and a plate are stored.

1. A place of its own for the builder in the state, next to the Plate's, so the plate does not move. It goes to the account (cloud.ts lists the plates whose photos are sent as files). Unit tests with an account in memory first: a state stored by 0.4.19 opens unchanged; sign out and in; a second phone.
2. Recipe builder, the screen: its name in the top bar, Recipes lit, the purpose line, no Plan block and no Fit. In this recipe: the PD card (The whole recipe); one Foods block with no frame (empty: Your foods go here, two empty rows, Add foods open in it; with foods: the list, Makes as its last line, + Add foods); the search of Add foods with its icon and the buttons' size (the Plate gets the same, one component). Add a photo row with the small box (Camera, My photos, Draw one; Draw one greyed with no food, with its line). Steps: the empty block (Your steps go here, two empty rows, Add steps, quiet style); + Photo beside + Add a step under each step, with the small box for that step; Add photos to the steps goes. Done alone on the right; Delete recipe on its left (pill-danger-line), asked by Chef Mealan's line, kept in the bin for 30 days.
3. It saves by itself; Done leaves to the recipe's page. B160's question about meals eaten from it moves to Done.
4. The recipe's page: the Plan block over the PD card with the live sheet (Done keeps me on the page); the Add a photo row with no photo; Foods with pictures, read-only, Makes as its last line; with no steps the placeholder with Add steps › and the mark No steps yet; the notes on step photos go; Good for goes from the screen and stays stored. The Servings block stays (DT394).
5. The Plate: the purpose line; no steps and no save buttons; the Recipe row at its end (Make a recipe ›, then Open ›). On my changed portion of a recipe the row says the recipe stays as it is, with Open ›.
6. Words in English, Srpski and German (German as Beta). The new words are listed in the ticket's details.
7. Tests: the unit tests, a new walkthrough for the 19 criteria that closes and opens the app after each new write, the older walkthroughs adapted, the German sweep, then the full run. A message at 50% and at 90%.
8. Merge into main as 0.4.20, the merge report, the docs, the board marked built, the language tables, the Kanban.

## Data first: what to prove before the merge

- A plate that has steps in 0.4.19. Today `syncDraft` (src/plateRecipe.ts) files such a plate as a Draft in My recipes while it has steps. When the Plate loses its steps, those steps must still be there: in that recipe, opened in Recipe builder. Prove it with a state stored by 0.4.19, and tell him what happens to such a plate.
- A recipe open in Recipe builder when the app closes: it opens again where it was, and the plate too.
- Delete recipe keeps the recipe in the bin with its photos (the bin of 0.3.205); meals eaten or planned from it stay.
- Good for and the count stored with a recipe stay stored.

## Found in the code of 0.4.19 while drawing

- A plate is filed by itself in two places: `keepPlate` in src/onePlate.ts (a Draft, when another plate starts) and `syncDraft` in src/plateRecipe.ts (a Draft, while a plate has steps). Read every caller first.
- New recipe, Edit recipe, Write my own, Draft the steps and Prep steps all call the Plate with `builder` set (src/plateRecipe.ts, `openBuilder` in App.tsx).
- Saved for later is `later` in src/cooking.ts. Its limits (7 days, 8 plates) are DT390, not this release.
- The line after a food goes out in Edit recipe exists: `.rq-change`. What Chef Mealan says there is DT391.
- Undo on a recipe's page is written on branch dt382 (`changedToday`, `meal.before` in RecipePage.tsx). A reference only.
- A recipe put on the Plate is not a live plate in 0.4.19 (`live` in PlateMealLine.tsx is empty). Plan it on a recipe's page needs the live way: the sheet, and the slot counts from the tap.
- `PlanBlock` is ready for a second page; the sheet is in PlateMealLine.tsx and reads the Plate. The recipe's page has `PlanIt` now (RecipePage.tsx, `.rq-actions`), also for recipes from Others; `makeAs` is the way in from a slot and stays.
- The Plate's tag: src/plateStatus.ts (DT393).
- Chef Mealan's line is `ChefLine`; the bin is localStorage `chefmealan-bin` with the menu row `.bin-row`; step fields are `.st-field` in src/components/StepsEditor.tsx.
- The board's pictures: design/boards/shotDT385.cjs (port 3619), genDT385.py, assetsDT385.json, sizesDT385.json. What the script sets into the real app is what does not exist yet.

## Not in this release

DT386 (a tap on a meal in the Plan opens the Plate or the recipe's page, no sheet), DT394 (Prepare it knows how many I cook; the Servings block leaves the page), DT393 (the Plate's tag), DT390 (My recipes holds only what I keep), DT391 (Chef Mealan reads the whole dish), DT392 (the ✕ of Chef Mealan's line), DT388 (the Shopping list block), DT389 (the Plan learns what a dish is good for).

## Build state, 21 December 2026, 19:40 (branch dt385, pushed)

Go at 17:08. Product model 3.10 is written (docs/product-model.md and the Project note). Built on branch dt385, commits 6aa72b9 to the last one:

- src/recipeBuilder.ts: Recipe builder's own place in the state (rb: my plate waits in rb.plate while Recipe builder holds the Plate's fields, the cook's swap; rbBack: what it holds while not open). openRb, openRbFromPlate (Make a recipe ›, a copy, saved at once), saveRb (saves by itself from the first food; a recipe of mine opened to edit changes in place, a food changed makes a new recipe and mine stays, R4; Undo back to its foods merges back), closeRb, reopenRb, withChefCount (Makes is the Chef's count, total weight over 400 g, 150 g for a dessert; a count I set or one stored before 0.4.20 is mine), plateOffSteps (data first, below). Unit tests: src/dt385.test.ts, with an account in memory.
- App.tsx: tab builder (/recipe-builder), Recipes lit; leaving the tab, Chef Mealan or the menu over it closes Recipe builder (saved, my plate back); its screen opens again after an overlay or a reload. add, the photo read and the mix tips keep Recipe builder open. Prepare it and Delete it from Recipe builder.
- JourneyScreen.tsx in Recipe builder (p.rbOn): purpose line, In this recipe, the PD card's whole recipe with no link, one Foods block with its empty state, Added, Makes as the last line with a pen, the Steps block with its empty state and Add steps, + Photo under each step (StepsEditor onPhoto), the small box Add a photo (PhotoAddBox in RecipeAddMenu.tsx, Draw one greyed with no food), Done and Delete recipe asked in Chef Mealan's line (say recipeDeleteAsk, recipeDeleteHow). On the Plate: purpose line, no Steps card, no save buttons (PlateEnd.tsx), the Recipe row as its last row (Make a recipe ›, then Open ›). Add foods' search with its icon and hint, one component.
- The recipe's page (RecipePage.tsx, RecipePlan.tsx): the Plate's own Plan block over the PD card with the sheet (a slot that holds a meal takes this one as one more dish, nothing replaced); What do you do with it? and Put it on the Plate gone; Add a photo row, foods with pictures, Makes last line, the empty Steps block with Add steps ›, no grey Prepare it, no notes on step photos, no Good for (stays stored), no Delete recipe, the mark No steps yet. A recipe opened from a slot of Today or the Plan keeps its page as in 0.4.19 (AC6; DT386 changes it).
- Words: 35 lines in English, Srpski (confirmed by Claude) and German (Beta).

Data first, what happens to a plate stored by 0.4.19 with steps (proved in src/dt385.test.ts and the walkthrough): a plate in no meal opens at the first start in Recipe builder, as it was; its Draft in My recipes holds its steps and Makes; the Plate is empty, as it was while it was Recipe builder. A recipe of mine changed on the Plate and not saved becomes a copy at its first save; the recipe stays as it was. A plate with steps in a meal stays my plate and counts where it was; its steps go to its Draft in My recipes.

Checks: npm test passes but for the built facts (they pass at the merge, with CHANGELOG and docs/versions.md). The new walkthrough tests/flows/dt385-recipe-builder.cjs passes, every criterion. The full run on this branch, 21 December: 212 of 286 passed; since then the Plate's end group is adapted and passes (plate-end, read-end, photo-read, plate-live, plate-live-cook, plate-draft, plate-empty, cook-moves), and accessibility, kept-meal, plan-block, plate-look and plate-saves pass after the Recipe row got its own classes.

66 walkthroughs are left. Each uses a door 3.10 took away or words it changed. Read each one, keep what it protects, change the tap path to the one a person has in 0.4.20, and mark it with a line Changed by DT385 (0.4.20); never loosen a check just to pass. Grouped by the first failing line:

- Put it on the Plate is gone (AC10) (12): batch-linked, change-limit, cook-mode, cook-with-the-pot, dish-first, oil-taken-up, plate-starts-whole, recipe-follows-dish, steps-own-amounts, the-cook, today-against-plan, whole-in-portions
- other, to read one by one (36): cook-card-photo, dish-proportions, foundations, fit-range, for-your-goal, made-cover, make-meal, meal-from-empty-plate, member-page, metrics, one-cook, one-question, photo-portion, past-and-plan, plate-fixes, plate-landing, plate-has-foods, plate-parts, plate-speed, recently-deleted, recipe-changed, recipe-groups, recipe-next, recipe-swap, scan-while-cooking, small-things, step-pics, served, step-typing, step-pictures, steps-and-parts, steps-one-button, strip-and-no-foods, stored-heal, tester-fixes, whole-recipe-count
- New recipe and Edit recipe open Recipe builder (5): bottom-menu, my-meals, plate-swap, recipe-makes, recipes-one
- Save buttons and the Steps card left the Plate (3.10) (3): plate-flow-360, plate-flow, plate-recipe
- the page: photo, Good for, Delete recipe (AC11, AC12, AC17) (10): covers-and-members, design-rules, fill-meal-fit, gallery, one-tick, photo-rule, recipe-photos, recipe-servings, recipes-lists, step-photos-many

How to adapt, by group:
- Put it on the Plate is gone (AC10): a recipe opened from Recipes has the Plan block instead. Two doors still put a recipe on the Plate as its own plate: the recipe opened from a slot of Today or the Plan (its page keeps the 0.4.19 card, AC6), and Prepare it. A recipe added to a plate joins it from Add foods, From My recipes (DT380). Pick the door that reaches what the walkthrough protects; tests/flows/plate-flow-run.cjs shows the slot way in its part "a meal from the Plan".
- Save buttons and the Steps card: the Plate ends with the Recipe row (.recipe-row, .recipe-row-go: Make a recipe ›, then Open ›); steps are written in Recipe builder (tests/flows/cook-moves.cjs is the example: Make a recipe ›, type the steps with a short wait after Enter, Prepare it).
- New recipe and Edit recipe: they open Recipe builder (tab builder, header Recipe builder, Recipes lit); my plate waits in state.rb.plate and comes back on leaving; there is no message and no Draft (tests/flows/dt385-recipe-builder.cjs).
- The page: no Good for, no Delete recipe (it is in Recipe builder, on Done's row), no Add photos to the steps, the mark No steps yet for a recipe of mine with no steps, the Add a photo row opens Recipe builder with the small box; a recipe's photos as files are photoSigs in the stored copy.

Run them with `CHROME=/usr/bin/google-chrome LANES=3 node scripts/run-flows.cjs <names>` after `npm run build`. Then the full run (a message at 50% and 90%), the merge into main as 0.4.20, the merge report.

## Finished, 22 December 2026: merged into main as 0.4.20 (f014cd997c)

The older walkthroughs are adapted; each changed one has a line Changed by DT385 (0.4.20). The full run is 286 of 286 (docs/qa/runs/0.4.20.json): 279 at the first pass, the last seven after they were adapted or, for one, after a repair. A recipe goes on the Plate in a walkthrough through tests/flows/on-plate.cjs, and Recipe builder is used through tests/flows/rb.cjs.
