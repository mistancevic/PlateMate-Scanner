# Design rules

Version 1, 16 November 2026. Written down from the walkthrough that guards them (tests/flows/design-rules.cjs, boards DS1, DS2, DS4, DS5; Milan, 20 October 2026) and from the rules Coach Milan repeats in every session. Added on 16 November with DT305 (boards Stories230 and Stories231): D6 and D7. Added on 25 November with DT349 (board B168 and DT349, canvas Page 6): D14. Added on 4 December with DT365 (board Stories321, canvas Page 6; Coach Milan, Go 13:03): D15. Added on 19 December with DT383 (board Stories338, canvas Page 6; Coach Milan, Go 19:09): D16.

## Buttons and answers

D1. One filled, wide button per screen: the main step. Every other action is outlined. Guarded: design-rules.cjs, rule A.

D2. A card's buttons share one row, under everything else in the card. Guarded: design-rules.cjs, rule B.

D3. An answer is a chip, never a button. Guarded: design-rules.cjs, rule C.

D4. Today has no wide button. Guarded: design-rules.cjs, rule D.

D5. Back sits top left, above the step bar, and says where it goes. A page's title comes first, under Back. Guarded: design-rules.cjs, rule E and the lines of DS4 and DS5.

D6. An answer to tick always sits under its question, in its own block. A chip is white until it is chosen, and blue with a check mark once it is. A filled button never stands for an answer: filled reads as chosen. Guarded: photo-read.cjs (the read: Did you eat it?).

D7. The buttons of a section sit under the whole section, in one row, side by side: the second action on the left with the blue border, the main action on the right, filled. They do not sit inside the block of one question. Guarded: photo-read.cjs (the read: Save in My recipes, Done).

## Cards

D14. Every PD card is one component, PdCard (src/components/PdCard.tsx): the Plate's, a recipe page's and any new one. Each label heads its own column: on the left, under PD, the number and the short words against the target; on the right, under the title, Energy, Weight and Protein. A long line takes the full width under both. The letters under them. The card's numbers open under the card, never inside it. Coach Milan 24 November 2026, 07:42 (the same PD card on the Plate and in the design system); 25 November 13:16 (the columns), 14:26 (variation B). Guarded: design-rules.cjs, rule I.

## Photos

D15. Every photo is one component, Photo (src/components/Photo.tsx), on every screen. It sits right under the page's title and its one line, before anything else; on the page of a planned meal, opened from Today or the Plan, the Plan block comes first, then the photo (DT375, Coach Milan, Go 30 December 2026, 07:28, Stories356). By state, not by page: with no photo, one row, 48 high, a dashed border, corners 14, the camera and Add a photo centred; a tap takes or chooses one. With a photo, the content's full width, 4:3, filled (cropped in view only, the photo kept is whole), corners 20. A card in a list shows its photo across the card, 150 high, and a card with no photo keeps the same 150. More photos of a recipe sit in a row of 72 by 72 squares, corners 14, under its photo. Icons are the app's line icons, never emoji. Guarded: photo-rule.cjs.

## Standing rules, not yet guarded by a walkthrough of their own

D8. The main action is on the right.

D9. Actions are buttons: the main one filled blue, the second white with a blue border, a delete white with a red border. Text links only navigate.

D16. Every block that leads to another page is one component, on every screen. Its name is the page it leads to, in the word of the bottom menu: Plan, Recipe builder, Shopping list. By state, not by page: empty, it has a dashed border, corners 14, the tint: the name, one line saying what the step gives me, both on the full width, and under them one action point, alone on its row, on the right. A filled block whose action is a word (Open) puts it there too. (Until 0.4.31 the action stood beside the words and broke their line: DT403, Coach Milan, Go 29 December 2026, 00:04, Stories353.) Filled, it is a card: what is in it now. A filled block whose only action is to change what is in it carries the pen at the top right, and the sheet behind the pen is where it is changed or undone; actions that lead somewhere else are words, at most two, in one row on the right. Such a word may also open what is right under it; then it carries ›, and ⌃ when it is open, as the letters of the PD card do (DT406, 0.4.41: Nutrition under the total of a part; Coach Milan, Go 31 December 2026, 15:31, Stories360; guarded: dt406-part-totals.cjs). One picker per step: Plan it opens the same day and slot sheet from every page, and the sheet's title repeats the action point that opened it. A sheet with choices stays open after a tap: the chosen stripe shows the tint, a check on the left and a cross at its end, the cross or a second tap clears it, and Done, alone on its row on the right, closes the sheet. In Plan it each slot is the card of Today and the Plan: the meal it holds with its cross, or an open slot that a tap fills with my plate (B186, 0.4.18). Today and the Plan show a meal the same way, on every day: the cross stands in the place of the arrow, and an open slot is Pick a meal (B187, 0.4.19). One component for a meal and one for an open slot; look for a second one on the old screens before drawing. Empty states follow one rule on every page (Coach Milan, 19 December): the line says what I get, never what is missing; the action point is the first step that fills it, named by its verb, and it always works, so a block that needs something that is not there yet appears when it is there; each page has one main job, and that job is open and ready on first load with no extra tap (on the Plate, Add foods; in the Plan, the slots; in Recipes, the list), while every other block waits as a row; filled, the row becomes the card in the same place. (Coach Milan 18 and 19 December 2026, Go 19 December 19:09; board DT383, Stories338.) Built with DT383 (0.4.17): the Plan block on the Plate, one Add foods block, the sheet that stays open. Recipe builder, Shopping list and the Plan block on other pages come with DT385.

D17. A message of Chef Mealan that I can close is one component, ChefLine (src/components/ChefLine.tsx), on every screen. His name and the ✕ share the first row, the ✕ at the right, 44 px. The words stand under them on the full width. A next step stands alone on its own row, on the right. A message I cannot close has no ✕. (Until 0.4.34 the words and the ✕ shared the first row: DT392, Coach Milan, Go 29 December 2026, 10:04, Stories355.) Guarded: dt392-close-top-right.cjs.

D18. The ✕ of a meal's card stands in its top right corner, 44 px, beside the time. The line of numbers has the full width under it, and a long name breaks before the ✕. One card on Today, in the Plan and in the sheet Plan it. A card with no ✕, such as an open slot, keeps its arrow. (Until 0.4.35 the ✕ stood in the middle and broke the line of numbers: DT375, Coach Milan, Go 30 December 2026, 07:28, Stories356.) Guarded: dt375-cook-a-planned-meal.cjs.

D19. All messages of Chef Mealan have one look, the white card. The kind of message decides its place. 1. Something is not on the screen any more, such as my plate from before that is in Recipes now: right under the name, above the photo. 2. About what I look at, such as a food I changed: beside it. 3. A question: where I tapped. 4. Something went wrong, or is done: the bar at the top, which is no card of his and keeps its own look. (Until 0.4.39 the message about the plate before had two places, under the name or under the Plan: DT405, Coach Milan, Go 31 December 2026, 09:26, Stories359.) Guarded: dt405-plate-before.cjs.

D10. A button is 44 px high or more, and says what the tap does.

D11. The chef's hat marks what Chef Mealan does himself: Fit to my target, Find ideas.

D12. A box keeps its grey text inside. It says what to put in, and never looks like typed information.

D13. Plain, light text. No food is good or bad.
