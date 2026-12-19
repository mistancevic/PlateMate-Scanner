# DT383, to build

Written 19 December 2026 by the chat that drew it, for the chat that codes it. Coach Milan, 18 December 15:52: "Opus will code it. So everything has to be clear and well defined so once the new chat starts it can code it with starting prompt only."

This page says what to build, from where, and what is still his to decide. The board says what each screen looks like. Where the two differ, the board wins and you tell him.

## 1. Where things are

- The ticket: DT383, "The Plate: the Plan block, one Add foods block, and a sheet that stays open". One Go, one release, 0.4.17.
- It is the Plate part of a bigger ticket. On 19 December he cut it out to go live by itself. Everything else moved to DT385 (board Stories340, `docs/to-build-dt385.md`), which is not ready and is not yours yet.
- The board: Stories338 on the canvas, Page 6. Canvas artifact slug `e64aff2b-3860-4382-bfce-7c39eba82b65`. Screens DT383.1a to DT383.17c, in rows 1, 2, 3, 15, 17 and 9.
- The board's text in the repo: `design/boards/ticketDT383.json` (story, criteria AC1 to AC8, what does not change, details) and `design/boards/genDT383.py` (the card, the note of every screen, design rule D16, the model's sentence). Read both in full before code.
- The pictures: every one is main 0.4.16 with only this ticket's changes set in by script (`design/boards/shotDT383.cjs`, run with `PLAIN=1`). So what is not outlined in blue is the app as it is, and stays.
- The branch: `dt383`. It is main 0.4.16 (dfbc29f) plus the boards and the docs. Code there.
- Branch `dt382` holds an older ticket, built and not merged. Do not merge it and do not take from it.

## 2. Before the Go

Rows 2, 3, 15 and 9 are confirmed (19 December 13:07, 15:18, 15:44). Row 17, an eaten slot cleared, was drawn at 16:15 on his Yes and waits for his word. After that, ask "Go on DT383?".

The question what clearing a slot does to a meal already eaten is answered (19 December 16:04: A). Tested on 0.4.16: a second tap, and a tap on another slot, delete the meal's note, taste and photo for good, and nothing goes to the bin.

## 3. What to build

All of it is on the Plate (`src/screens/JourneyScreen.tsx`, `src/screens/PlateMealLine.tsx`). Nothing stored changes its form.

**1. The Plan block (AC1, AC3, rows 2 and 3).** The row Meal and day (`.meal-line`) becomes the Plan block.

- Empty: one row, at least 60 high, a dashed border, corners 14, the tint; it takes its border, corners and background from the photo row (`.plate-photo-add`). Left: the name "Plan" in bold and the line "Pick a day and a time slot, and it counts there." Right: the action point "Plan it", bold, in the brand colour. The whole row is the tap.
- Filled: a card. The label "PLAN" in small capitals, the meal ("Dinner"), its day and time ("Sunday, 15 November, 20:00"), every further line the row shows today (for example "Goes into your plan."), and the pen (`.plan-line-pen`) at the top right, which opens the sheet again. No buttons on the block.
- Build it as one component with these two states. DT385 will use it on a recipe's page.

**2. One Add foods block (AC2, row 2).** In 0.4.16 the empty Plate shows "Photo of a meal or a pack" and "From my past meals" inside the block "Your plate is empty", and does not offer "From My recipes"; once a food is on, all three stand in Add foods.

- Add foods holds every way to add, with no food and with foods, in this order: Photo of a meal or a pack, From my past meals, From My recipes when I have any, the search, the list.
- The block "Your plate is empty" keeps its two lines and has no buttons.
- On the empty Plate, Add foods is open, as today, and has no ✕. With a food on, it has its ✕, as today.
- What each way does is not changed.

**3. The sheet (AC3, AC4, rows 3 and 15).** The day and slot sheet (`.meal-sheet`).

- Its title says "Plan it" in the place of "Meal and day". A first line under the title says "Which day and time slot?".
- It stays open after a tap on a slot. In 0.4.16 it closes at that tap. Coach Milan, 15:07: that is already wrong, a user may tap by accident.
- The chosen slot's stripe (`.pcal-row.on`) keeps its tint and the small check on the left, and gets a cross at its right end, after the time, in the place of the status word. The cross has a label for screen readers, "Clear {slot}".
- A tap on the cross, or on the stripe again, clears the choice: the stripe is plain and the sheet stays open. A tap on another slot moves the choice.
- The choice counts from the tap, with the write 0.4.16 makes at that tap. Clearing uses the write 0.4.16 makes on the second tap (that row's label there is "Take Dinner off"). Add no new stored form and no new kind of write.
- "Done" stands alone on its own row on the right at the end of the sheet, clear of the bottom menu, and closes it. The ✕ at the top closes it too. Done only closes.
- When the sheet closes, the Plan block shows what is chosen: filled, or the empty row.
- An eaten meal with a note, a taste or a photo (AC8, row 17). Cleared: only the stripe changes; the meal goes to the bin, as Delete on its page does (`binIt("cards", ...)`). No message, no button, no new words. While the same plate is on the Plate, a tap on that slot, or on another slot that has passed, makes it eaten there with all of it, and the bin's entry goes. A slot ahead: the plate is planned there and the eaten meal stays in the bin. With nothing added: nothing in the bin. This covers every thing a person can add to the meal on its page, so check the stored fields (`Feedback`) and not only these three. The plate's foods at that moment are the meal's foods, as a live meal has them in 0.4.16.
- Its days, its slots and their words (not eaten, next, now), "What is it?" and "What kind of moment?" do not change.

**4. From a slot in the Plan (AC5, row 9).** The flow stays as it is in 0.4.16: Pick a meal, Create a new meal on the Plate, the line "Goes into your plan.", the button "Put it in today's dinner". Only two things change, because they are the same components: the row is the filled Plan block with that line, and Add foods holds every way to add. Do not fix what this flow does; that is bug B185.

## 4. Written first

- **The model, as 3.7.** In R9 the sentence "Whether a plate counts, Meal and day says: a plate in no meal counts for nothing." becomes "Whether a plate counts, the Plan block says: Plan it picks a day and a time slot; a plate in no slot counts for nothing." Replace "Meal and day" by "the Plan block" where the word My recipe, New names it. Add the log line with the time of the Go. Also bring `claude/chef-mealan-product-model.md` in the Project in line.
- **Design rule D16.** Add it to `docs/rules/design.md`; its text is the constant `D16` in `genDT383.py`. It names Recipe builder and Shopping list too; those parts are built with DT385. Guard what you build: a walkthrough that the Plan block has its two states, and that Add foods holds the same ways with no food and with foods.

## 5. Does not change

The list "unchanged" in `ticketDT383.json`. The short form: the tag in the top bar; Save it to My recipes, the Steps card and Empty plate; On your plate with the PD card, Fit to my target and the foods; what each way to add does; the sheet's content; the flow from a slot in the Plan; a recipe's page; the Plan; how a plate is stored.

Screen 2d shows the Plate as this ticket leaves it.

## 6. Data and checks

- No stored field changes its form. Planning and clearing use the writes 0.4.16 makes.
- Checks: Full (since 19 December 16:04, because the release touches what a person stored). All walkthroughs, the unit tests, the build, a new walkthrough per criterion (named "DT383 AC3" and so on), the German sweep, English, Srpski and German at 360 px.
- Prove the data rule: a test loads an account as 0.4.16 stores it, runs the app's load and save, and compares.
- One walkthrough plans a slot, closes and opens the app, and finds it planned; another clears it, closes and opens the app, and finds it clear.
- Tell him what the checks cannot show: the same account on two real phones.

## 7. Words

New labels, final with the Go: "Plan"; "Pick a day and a time slot, and it counts there."; "Plan it" (the block's action point and the sheet's title); "Which day and time slot?"; "Done"; "Clear {slot}" for screen readers. Row 17 has no new label. Srpski is translated and confirmed by you, German goes in as Beta.

Not to be built, though earlier lines in the backlog name them: buttons "Change" and "Take it out", and a choice "Only on the Plate". He dropped them.

## 8. Two chats

- You, the build chat, own the code, branch `dt383`, main, `docs/handover.md`, `docs/versions.md`, `docs/product-model.md` and `docs/rules/design.md`. Your Project notes are `claude/chef-mealan-handover-<date>-<what>.md`.
- The other chat goes on drawing: DT385 (board Stories340), B185 and DT384 (board Stories339). It touches only their board files and their entries in `docs/backlog.json`, on branch `dt382`. Its Project notes are `claude/chef-mealan-draw-<date>-<what>.md`, so the newest handover note is always yours.
- The canvas is shared. Before writing to it, read its live version; if it is not your last one, check what changed before you write over it. Write only your own board's file, `canvas.json` and the Kanban.
- When you redraw the Kanban, take the other chat's entries in `docs/backlog.json` from branch `dt382` first, so its lines are not lost.
