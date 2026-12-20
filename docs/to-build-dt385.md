# DT385, for the build

The board Stories340 and design/boards/ticketDT385.json say what to build: 20 criteria, two releases. This page holds what was found in the code of 0.4.19 while drawing. Nothing is built before the Go.

- A plate is filed by itself in two places: `keepPlate` in src/onePlate.ts (a Draft, when another plate starts) and `syncDraft` in src/plateRecipe.ts (a Draft, while a plate has steps). Read every caller first.
- New recipe, Edit recipe, Write my own, Draft the steps and Prep steps all call the Plate with `builder` set (src/plateRecipe.ts, `openBuilder` in App.tsx). Recipe builder needs a place of its own in the state, next to the Plate's, so that the plate does not move. It goes to the account: cloud.ts lists the plates whose photos are sent as files.
- Saved for later is `later` in src/cooking.ts. `LATER_DAYS` (7) and every `slice(0, 8)` drop a plate without a word, in cooking.ts and onePlate.ts. Cooks wait in the same list.
- The line after a food goes out in Edit recipe exists: `.rq-change`. It gets the step that still names the food, Keep both, and its buttons on the right.
- Undo on a recipe's page is written on branch dt382 (`changedToday`, `meal.before` in RecipePage.tsx). A reference only.
- B160 asks on the recipe's page about meals eaten from it today or yesterday, when Update my recipe is tapped. That button goes, so the question is asked at Done.
- A recipe put on the Plate is not a live plate in 0.4.19 (`live` in PlateMealLine.tsx is empty): the choice of slot unfolds in the page, and a slot picked there is not in the plan yet (`chefmealan-planned` stays empty). Plan it on a recipe's page needs the live way: the sheet, and the slot counts from the tap.
- `PlanBlock` is ready for a second page; the sheet is in PlateMealLine.tsx and reads the Plate. The recipe's page has `PlanIt` now (RecipePage.tsx, `.rq-actions`), also for recipes from Others; `makeAs` is the way in from a slot and stays.
- The old page of 18 December is in git, commit 1da039d.
