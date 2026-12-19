# DT385, to build (not ready: its rows are not confirmed)

On 19 December 2026 the Plate part was cut out as DT383 and has its own page, docs/to-build-dt383.md. What follows is the page as it stood for the whole, kept for DT385. Read sections 5 and 6 (slices B and C) and, of section 4, only items 4 and 5 (a recipe's page, the Shopping list block); the rest of section 4 is DT383. This page is revised when DT385's rows are confirmed. Its screen ids are DT385's, and its versions are whatever follows DT383's.

Written 18 December 2026 by the chat that drew it, for the chat that codes it. Coach Milan, 15:52: "Opus will code it. So everything has to be clear and well defined so once the new chat starts it can code it with starting prompt only."

This page says what to build, in which order, from where, and what is still his to decide. The board says what each screen looks like. Where the two differ, the board wins and you tell him.

## 1. Where things are

- The ticket: DT385 (moved out of DT383), "The Plate is the calculator: a next step moves it into the day or into Recipe builder".
- The board: Stories340 on the canvas, Page 6. Canvas artifact slug `e64aff2b-3860-4382-bfce-7c39eba82b65`. Screens DT383.1a to DT383.16b.
- The board's text in the repo: `design/boards/ticketDT385.json` (story, criteria AC1 to AC26, unchanged, details) and `design/boards/genDT385.py` (the card, the note of every screen, the model table, the slices table). Read both in full before code.
- The pictures: `design/boards/assetsDT385.json` maps a screen's picture to its file on the canvas. `design/boards/shotDT383.cjs` made them. In those pictures the new parts are set in by script; they show the look and the place, not working code.
- The base of the pictures: rows 2, 3, 5 and 14 are drawn on main 0.4.16; rows 4 and 6 to 11 on the build of branch `dt382`. Row 14 shows the Plate after slice A and after A and B. Where a row drawn on the branch differs from these in a part that is not outlined, main is right.
- The review: Coach Milan goes through the board row by row in the chat that drew it. A row he has confirmed carries the mark Confirmed with its time. Do not ask for the Go of a slice before all its rows are confirmed.
- The branch: `dt383`. It is main 0.4.16 (dfbc29f) plus the boards and the docs. Code there.
- Branch `dt382` holds DT382, built and not merged. It is not continued and not merged. Use it as a reference only, for three things: the + in the top bar (`.new-plate`), the row for the plate left (`.plate-left`), and the note after a change in Edit recipe. Do not take its storage changes.
- docs/product-model.md on main already says 3.6, DT382's text, while main's code is 0.4.16. Slice A writes 3.7 over it; see section 4.

## 2. The rule of the release

Three slices: A, then B, then C. Each has its own Go, its own version and its own merge report. Each leaves the app whole.

Ask "Go on DT383 A?" before any code of A, and the same for B and C. A Go for one slice is not a Go for the next.

| Slice | Version | What I get | Stored data | Checks |
|---|---|---|---|---|
| A | 0.4.17 | The Plan block, one sheet titled Plan it, the Shopping list block | No form changes | Middle, plus an account stored by 0.4.16 unchanged after it |
| B | 0.4.18 | Recipe builder as a screen of its own | Writes recipes as 0.4.16 does | Full, with an account in memory |
| C | 0.4.19 | Nothing is filed by itself | Changes where a plate is kept | Full, with an account in memory, close and open after each new write |

Every slice: the unit tests, the build, a new walkthrough per criterion (named "DT383 AC4" and so on), the German sweep, English, Srpski and German at 360 px.

## 3. What the idea is, in five lines

- The Plate shows what is on it and what it is worth. That is its only job.
- Two blocks on the Plate lead on. Plan: Plan it puts the plate into a day and a time slot. Recipe builder: Make it a recipe keeps it in My recipes and opens Recipe builder.
- Recipe builder is a screen of its own, in Recipes. The Plate never shows steps.
- Nothing crosses by itself. The app files no Draft and makes no copy.
- A block that leads to another page is one component everywhere (design rule D16).
- Empty states follow one rule (D16, the table Empty states on the board): the line says what I get; the action point is the first step that fills it and always works; each page has one main job that is open on first load, and every other block waits as a row.

## 4. Slice A: the Plan block

Criteria AC1 to AC9 and AC26. Screens 2a to 3d (the Plan row only), 15a to 15d, 5a, 5b, 7a to 7d, 9a to 9c.

**Build**

1. One component for a block that leads to another page. Two states.
   - Empty: one row, at least 60 high, a dashed border, corners 14, the tint. It takes its border, corners and background from the photo row (`.plate-photo-add`), so the two look alike. Left: the name in bold and one line under it. Right: one action point, bold, in the brand colour. The whole row is the tap.
   - Filled: a card. A small label in capitals with the block's name and what is in it now. A block whose only action is to change what is in it carries the pen at the top right (the Plan block). Actions that lead somewhere else are words, at most two, in one row on the right (the Recipe builder block).
2. On the Plate (`src/screens/JourneyScreen.tsx`, `src/screens/PlateMealLine.tsx`): the row Meal and day (`.meal-line`) becomes the Plan block.
   - Empty: name "Plan", line "Pick a day and a time slot, and it counts there.", action point "Plan it".
   - Filled: label "PLAN", the meal ("Dinner"), its day and time ("Sunday, 15 November, 20:00"), and the pen (`.plan-line-pen`) at the top right, which opens the sheet again. No buttons on the block.
   - Every line the row shows today under the slot stays inside the filled block (for example "Goes into your plan.").
   - On the empty Plate, Add foods stays open as in 0.4.16; Photo and Plan are rows above it (2a). Nothing else on the Plate changes in A; 14a shows it.
3. The day and slot sheet (`.meal-sheet`), rows 3 and 15, AC3 and AC4.
   - Its title says "Plan it" in the place of "Meal and day". A first line under the title says "Which day and time slot?".
   - It stays open after a tap on a slot. In 0.4.16 it closes at that tap; Coach Milan, 15:07: that is already wrong, a user may tap by accident.
   - The chosen slot's stripe (`.pcal-row.on`) keeps its tint and the small check on the left, and gets a cross at its right end, after the time, in the place of the status word. A tap on the cross, or on the stripe again, clears the choice; the stripe is plain and the sheet stays open. A tap on another slot moves the choice.
   - The choice counts from the tap, with the write 0.4.16 makes at that tap; clearing uses the write 0.4.16 makes on the second tap (that row's label is "Take Dinner off"). Add no new stored form.
   - "Done" stands alone on its own row on the right at the end of the sheet, clear of the bottom menu, and closes it. The ✕ at the top closes it too. Done only closes.
   - Its days, its slots and their words, "What is it?" and "What kind of moment?" do not change.
   - Ask him before the Go of A what clearing does to a meal already eaten; drawn only for a planned one.
4. On a recipe's page (`src/components/RecipePage.tsx`, `.rq-actions`): the card "What do you do with it?" gives way to the same Plan block, empty. Plan it opens the same sheet. When I pick a slot and tap Done, the Plate opens with the recipe exactly as Put it on the Plate gives it in 0.4.16, with that slot set and the Plan block filled. Put it on the Plate is no longer on the page. Prepare it and Edit recipe stay where they are.
5. In the Plan: the button Make a shopping list (`plan.makeAShoppingList`) becomes the Shopping list block, empty state: name "Shopping list", line "The foods of what you planned, for the next days.", action point "Make a list". It opens the same sheet as the button did.
6. One Add foods block (AC2). In 0.4.16 the empty Plate shows Photo of a meal or a pack and From my past meals inside the block Your plate is empty, and does not offer From My recipes; once a food is on, all three stand in Add foods. Build: Add foods holds every way to add, with no food and with foods, in this order: Photo of a meal or a pack, From my past meals, From My recipes when I have any, the search, the list. The block Your plate is empty keeps its two lines and has no buttons. What each way does is not changed.
7. Coming from a slot in the Plan (Pick a meal, then Create a new meal on the Plate): the Plate opens with the Plan block filled with that slot. Nothing else in that flow changes; its button at the end of the Plate stays as in 0.4.16.

**Model, written first, as 3.7.** In R9 the sentence "Whether a plate counts, Meal and day says: a plate in no meal counts for nothing." becomes "Whether a plate counts, the Plan block says: Plan it picks a day and a time slot; a plate in no slot counts for nothing." Also replace "Meal and day" by "the Plan block" in the word My recipe, New. Add the log line with the time of the Go.

**Design rule, written with the model.** Add D16 to `docs/rules/design.md`; its text is the constant `D16` in `genDT383.py`. Guard it with a walkthrough that compares the Plan block on the Plate and on a recipe's page.

**Not in A.** The tag in the top bar, Save it to My recipes at the end of the Plate, the Steps card, and how a plate is stored all stay as in 0.4.16.

**Data.** A changes no stored field. Prove it: a test loads an account as 0.4.16 stores it, runs the app's load and save, and compares.

## 5. Slice B: Recipe builder

Criteria AC10 to AC18 and AC26. Screens 2d, 4a to 4c, 7d (the filled block), 8a to 8c, 10a to 10c, 11b.

**Before the Go of B, ask him these two, one at a time.** They are drawn, not decided.
1. Where Done leads. Drawn: the recipe's page (10a to 10b).
2. Whether the Plate keeps my plate after Make it a recipe. Drawn: yes, with the Recipe builder block filled (10c).

**Build**

1. Recipe builder is a screen of its own, with a route of its own under Recipes. Title "Recipe builder". Recipes is lit in the bottom menu. It holds: the name, the photo, On your plate (the PD card says "The whole recipe", then the foods, with DT83's swap as today), and the Steps card with Makes. It has no Plan block and no Fit to my target. The line under the name: "Kept in My recipes. Steps can come any time." for a new one, "A change goes into {name}. Undo brings it back." in Edit recipe.
2. It saves by itself, as the Plate with steps does in 0.4.16. At its end, alone on its row on the right: Done. Done opens the recipe's page.
3. Every door opens this screen: New recipe, Edit recipe, Prep steps, Write my own, and Make it a recipe. The Plate never shows the Steps card again.
4. On the Plate: at the end, in the place of Save it to My recipes (`plate.saveToMyRecipes`), the Recipe builder block.
   - Not on an empty Plate: the block appears with the first food (2a, 2b).
   - Empty: name "Recipe builder", line "Add steps and portions, and keep it in My recipes.", action point "Make it a recipe". The tap keeps the plate's name, photo, foods and amounts as a recipe in My recipes at once, and opens Recipe builder on it.
   - Filled, when the plate came from a recipe of mine or I made a recipe from it: label "RECIPE BUILDER", the recipe's name, a line such as "4 steps · makes 3 portions · in My recipes" or "No steps yet · in My recipes", and on the right Edit recipe, and Prepare it once it has steps.
5. Edit recipe (R4, new text): every change goes into that recipe, a food too. The app makes no copy and does not ask Update or Save as a new one. After a change one note from Chef Mealan says what it touched: "{food} is out of {name}." then one portion's numbers before and after, and any step that still names a food I took out. Two buttons on the right: Undo, Keep both. Keep both makes a second recipe; that is the only way a copy is made.
6. A planned meal's sheet in the Plan and on Today (`plan.saveInMyRecipes`, `today.saveInMyRecipes`): the button says "Make it a recipe". It opens Recipe builder with the meal's foods. The meal stays in its day.
7. My recipes (`src/screens/RecipesScreen.tsx`, `.tile-kind`): a recipe of mine with no steps carries the mark "No steps yet" in the place of "Meal". A Draft keeps its mark Draft until C.

**Model, written first, as 3.8.** The rows marked "B, 3.8" in the model table of `genDT383.py`: the words Recipe builder and Recipe, the mark in R1, and R4. Replace the whole old text of each by the new text.

**Check in the code at the start of B, and tell him.** Whether a meal planned from a recipe follows an edit of that recipe or keeps what was planned. Leave it as it is. The note of 8c names a planned meal only if the meal changes with the edit.

**Data.** A recipe is stored as in 0.4.16. Every recipe, meal and Draft stored by 0.4.16 opens with all it had. Full run, account in memory.

## 6. Slice C: nothing is filed by itself

Criteria AC19 to AC25 and AC26. Screens 2a (the top bar), 6a to 6c, 16a, 16b, 11a, 11c, 13a, 13b.

**Before the Go of C, ask him this.** One plate before, or more. Drawn: one row, "The plate before". 0.4.16 keeps up to eight plates set aside (`later` in `src/onePlate.ts`). C must not show fewer of a person's plates than 0.4.16 shows.

**Build**

1. The app no longer files a plate into My recipes by itself. `keepPlate` in `src/onePlate.ts` is where it does that today; read it and every caller first. A plate is in My recipes only by Make it a recipe.
2. A plate with no next step is on the Plate only. It survives closing and opening the app.
3. The top bar of the Plate: "Plate", a plain + (44 by 44, label New plate for screen readers), the menu. No tag: Draft and In Plan are gone from the bar (`.plate-status`). The Plan block says whether a plate counts.
4. + opens an empty Plate. One row on it, "The plate before", names its foods and when. A tap brings it back. The row goes with the first food I add or with its ✕. A meal or a recipe made from that plate stays where it is.
5. My portion of a recipe on the Plate (R6, new text): a change to a food or an amount belongs to this meal. The recipe stays. Nothing is added to My recipes. One note says so: "{food} is out, for this meal. {name} in My recipes stays as it is." with Undo. The line under the name says "My portion of {name}. Changes here are for this meal only."
6. A planned meal opened from its sheet with Make it on the Plate: that meal itself is on the Plate, with the Plan block filled. A change is that meal's. No second plate, no item in My recipes, no note about a new plate, and no button to put it into the slot it is already in. The line under the name: "A meal of your day. A change here is this meal's."
7. A meal I ate: no change. Its page keeps Put it on the Plate again, Change it and Delete this meal.
8. Chef Mealan's lines that say where a plate was saved (R11, "what was on my Plate, where it is now") are reread against the new rule; none may say a plate is in My recipes when it is not.

**The Drafts of before.** A Draft stored by 0.4.16 (`draft: true` on a meal in `meals`) stays in My recipes, in the same place, opens as before, and shows the mark "No steps yet", or "Recipe" if it has steps. Do not delete the field and do not move the item. The plate on the Plate at the update is still on it. Plates set aside are still reachable. The app only stops making new Drafts.

**Model, written first, as 3.9.** The rows marked "C, 3.9" in the model table of `genDT383.py`: the words The Plate, Meal, Saved, My recipe and New, New plate, and the rules R6, R9 and R11.

**Data.** This slice changes what the app writes. Full run, an account in memory, a test that an account stored by 0.4.16 and by 0.4.18 loads with nothing lost, and a walkthrough that closes and opens the app after each new kind of write. Tell him what the checks cannot show: the same account on two real phones.

## 7. Does not change, in any slice

The list "unchanged" in `ticketDT383.json`. The short form: the ways to add foods; On your plate with the PD card, Fit to my target and the foods; the day and slot sheet except its title and first line; the Pick a meal sheet; a meal I ate; a recipe's page below the Plan block; the shopping list's own sheet; Empty plate; sharing; Today's own page.

Fit to my target is not touched. It is DT384, which the other chat is still drawing.

## 8. Words

Every new label is listed in the details of `ticketDT383.json`, by slice. They are proposed; the Go of a slice makes its labels final. Srpski is translated and confirmed by you, German goes in as Beta. One word per thing: the step from a plate or a meal to a recipe is "Make it a recipe" everywhere.

## 9. Two chats

- This chat, the build chat, owns the code, branch `dt383`, main, `docs/handover.md`, `docs/versions.md`, `docs/product-model.md`, and DT383's board files. Its Project notes are `claude/chef-mealan-handover-<date>-<what>.md`.
- The other chat keeps DT384 (Fit to my target). It touches only `design/boards/*DT384*`, DT384's entry in `docs/backlog.json`, and board Stories339, on branch `dt382`. Its Project notes are `claude/chef-mealan-fit-<date>-<what>.md`, so the newest handover note is always the build chat's.
- The canvas is shared. Before writing to it: read its live version, and if it is not your last one, check what changed before you write over it. Write only your own board's files, `canvas.json` and the Kanban.
- When the build chat redraws the Kanban, it takes DT384's entry in `docs/backlog.json` from branch `dt382` first, so the other chat's lines are not lost.
