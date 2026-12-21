# DT385, for the build

DT385, Recipe builder has its own screen. One release, 0.4.20. The board Stories340 (canvas Page 6) and design/boards/ticketDT385.json say what to build: rows 3 to 7, AC1 to AC19. Coach Milan approved every row on 21 December 2026 (row 3 at 16:57). There is no Go yet: ask "Go on DT385?" first.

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
