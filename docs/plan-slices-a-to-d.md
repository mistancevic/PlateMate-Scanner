# Build plan, slices A to D (DT370 to DT373)

Written 11 December 2026, 17:10, by the build chat, at Coach Milan's word: "Prepare the plan for the coding part and I switch model to Opus to code it." This is the plan for the model that codes. Read it with docs/handover.md, docs/ticket-form.md and the four boards.

## 0. Before any code

1. **The Go.** Coach Milan has not typed Go on DT370. "For dt370." (15:58) was not read as a Go. Ask once, plainly: "Do you give the Go on DT370?" Each slice needs its own Go. Draw is for design, Go is for code.
2. **The boards are the truth.** Page 6 of the canvas: Stories322 (DT370), Stories323 (DT371), Stories324 (DT372), Stories325 (DT373). The agreement block of each board holds the ACs, the checks, Already works and the design details. The same text is in design/boards/ticketDT370.json to ticketDT373.json. Read the ticket file before coding a slice; this plan is a summary and the ticket wins.
3. **How he wants to work now (11 December, 16:57).** He is overwhelmed by back and forth. If he points at one thing, change that one thing. If more should change, say it first and wait. After each change say what changed and what did not. No new label without proposing it first. Brainstorm before drawing.
4. **Order.** A, then B, then C, then D. One release each. Do not start a slice before the one before it is merged.

| Slice | Ticket | Release | Branch | Checks | New walkthrough |
|---|---|---|---|---|---|
| A, Chef in the bottom menu | DT370 | 0.4.3 | pm403 | Full | tests/flows/chef-hub.cjs |
| Ask opens the conversation (after A, 11 December 18:35) | DT374 | 0.4.4 | pm404 | Middle | tests/flows/chef-ask.cjs |
| B, the Plate saves by itself | DT371 | 0.4.5 | pm405 | Full, with an account in memory | tests/flows/plate-saves.cjs |
| C, the empty Plate, Add foods, parts | DT372 | 0.4.6 | pm406 | Full | tests/flows/plate-empty.cjs |
| D, Today clean (F15, F16) | DT373 | 0.4.7 | pm407 | Full | tests/flows/today-clean.cjs |

## 1. With the Go on DT370, first: the product model 3.0

No code before this is written and committed.

- Source: the block "Product model: proposed change" on DT370's board (genDT370.py holds its text), from part 0 of the Project note claude/chef-mealan-navigator-to-build-slices-a-to-d.md.
- Write docs/product-model.md as 3.0, all of it at once: R10 (the Coach and the Chef), the idea line in part 1, R8, R9 (the tag Draft or In Plan, eaten, the strip: a draft shows in the Chef as the dot and the tag Draft on the tile A meal), the word Saved (kept in My recipes only), the words to add. Not Moment (slice E).
- Add a line to part 8, the log. Replace the Project note claude/chef-mealan-product-model.md with the 3.0 text.
- His rule of 11 December 09:21 belongs in R9 in plain words: a planned meal never counts against the day; only intake does.
- Withdraw DT369 in docs/backlog.json (superseded by DT371 and slice E), run genKanban, publish the Kanban.

## 2. Slice A, DT370, 0.4.3

**What the person gets.** The bottom menu reads Today, Plan, Chef, Recipes, Explorer. Chef opens one sheet with every start. The round button is gone. The Plate leaves the menu.

**ACs.** AC1 to AC12 in ticketDT370.json. The ones easy to miss:
- AC5, AC6: no line "Go on". A plate left open shows as a dot on Chef and the tag Draft on the tile A meal with the plate's name under it. A meal opens that plate.
- AC8: the sheet is the same height with or without a draft, and never scrolls at 360 by 740.
- AC10: a long press on Chef (500 ms) opens the Plate at once: the plate left open, else an empty one. A short tap opens the sheet.
- AC11: the line "The Plate is here now, under A meal." shows once, the first time the sheet opens, only for an account that existed before 0.4.3. A new account never sees it.
- AC7: Camera, A recipe (the same "Add a recipe" menu: New recipe, Screenshot, Link, over the screen you are on), Plan, What should I eat now?, Ask, Show me how each open what opens them today.

**Where in the code.**
- src/App.tsx: the NAV array (about line 2866; today `{ id: "journey", label: w("tab.plate") }`), the nav (about 3033), the round button `.chat-fab` (about 2999), the tag from plateStatus (about 2957). A coach's sixth item, Clients, stays at the right (`.bottom-nav.six`).
- A new component for the sheet (for example src/components/ChefSheet.tsx). It must not fill or scroll.
- The long press: reuse the timing of holdProps in src/screens/JourneyScreen.tsx (500 ms, downAt and heldAt so the click that ends a hold does nothing).
- The once line: a flag in the stored profile, set when the sheet first opens. Adding a field is fine; never remove or rewrite stored data. "Existed before 0.4.3" needs a test of its own.
- The address /plate still opens the Plate. The strip Open on Today stays until slice D.

**Words.** New keys in src/i18n/en.json, then the language steps (section 6). German and Srpski must fit at 360 px: Chef, A meal, Camera, A recipe, Plan, What should I eat now?, Ask Chef Mealan, Show me how, Draft, the once line.

**Tests.**
- Unit: the dot (a plate in no meal with foods), the tile's line (name, else foods), the once flag for an old and a new account.
- Walkthroughs: every flow that taps "Plate" in the nav breaks. The helper is `tab(p, name)` in tests/flows/plate157.cjs (line 57, it clicks `nav button` by text). Change the helper so "Plate" means Chef, then A meal (or the long press), and search the other flows for their own nav taps and for `.chat-fab`. Expect many edits; mark them "changed by DT370".
- New: tests/flows/chef-hub.cjs with its own PORT, AC1 to AC12 at 390 and 360, and the metric (no floating button on any screen; every tool one tap from the sheet; the Plate one long press from any screen).

## 3. Slice B, DT371, 0.4.5

**What the person gets.** No Save, no Save changes, no Eat it, no I ate it on the Plate, nothing pinned at the bottom. The tag says Draft or In Plan. The pencil on Meal and day sets the meal; tapping the same meal again undoes it.

**ACs.** AC1 to AC8. The rules behind them:
- A plate in no meal is a Draft and counts for nothing.
- A plate put into a meal whose time has passed counts at once (the person is reporting what they ate).
- A plate put into a meal ahead is planned and counts for nothing until I ate it (in the Plan and on Today). A planned meal whose time passes stays planned and waits. It never counts by itself.
- Every change to a plate In Plan saves into that meal at once.
- Undo in place: the pencil, the same meal again, and the plate is a Draft with its foods.

**Where in the code.** src/screens/PlateMealLine.tsx (the pencil, `.meal-line-open`, `.meal-line-ask`), JourneyScreen: setMealFromLine (about 753), liveTap (about 1573), liveAsk, lineOpen, and the end of the Plate (PlateEnd, `.plate-end`). src/plateStatus.ts gives the tag.

**Stored data. This is the risky slice.**
- It changes when a meal counts as eaten and it writes an eaten meal at every change.
- Meals eaten before 0.4.5 keep their time and their foods. No release may delete, hide or overwrite stored data.
- Checks are Full with an account in memory: load a stored account from before the change, run the flows, open the app again after each write, and compare what is stored.
- Unit tests for each write path: into a passed meal, into a meal ahead, undo, a change on a plate In Plan, a meal that already holds a dish (it asks once: Replace it, or Add a dish).

**Not in this slice.** Prepare it leaves the Plate (it starts from the meal in the Plan or on Today). What is it? and What kind of moment? stay in the sheet until slice E.

## 4. Slice C, DT372, 0.4.6

**What the person gets.** An empty Plate with an empty state and two ways to add a whole meal, one box Add foods for food by food, a clean grouping mode, and each action with its subject.

**ACs.** AC1 to AC16. In groups:
- AC1 to AC8: the empty state in the PD card's place ("Your plate is empty", Photo of a meal or a pack, From my past meals); the box Add foods (Search foods, my foods by group with + Add, See all foods in place, Add manually); the first food brings the PD card back; on a filled plate the box is one button, + Add foods; some foods of a past meal are copied, the past meal stays as it is.
- AC9: a row "Foods · 2" directly above the foods, under Fit to my target, with Group into parts at its right end, from the second food on. No row of buttons above the foods.
- AC10 to AC12: the grouping mode. The row reads Parts with one button, Done, in the same place. One line: Choose a part for each food. One control per food, its part picker (no grams, no lock, no Optional button). The picker lists No part, the parts, New part…, Optional ("Not on the plate until I add it"). Fit to my target, + Add foods, Empty plate and Save it to My recipes are hidden until Done.
- AC13: after Done the list shows its parts. The button reads Edit parts. A part's head shows its name and its line and **no button**: Change and Leave it out of 0.4.2 are removed from the resting list. A part left out in 0.4.2 keeps Put it back.
- AC14: Empty plate alone at the end of the card, under + Add foods, quiet; it asks in place, Sure? Empty it.
- AC15: Save it to My recipes is the last thing on the Plate, after the Steps card when there is one, an outline button. No filled button on the Plate. The words stay "Save it to My recipes" (his Keep, 15:58).

**Where in the code.** JourneyScreen: listBlock (about 1700) and the picks of 0.4.1 and 0.4.2 (keep: the list stays open after + Add, ✓ On plate, the long press to pick several); the card of the plate around lines 2483 to 2530 (`.plate-acts` with Empty plate and `.pt-open`, the mode head `.pt-h.pt-mode`, PartChip, the part heads with changePart and leavePart, about 2468 to 2478). src/parts.ts.

**Careful.**
- changePart and leavePart lose their buttons, not their stored results. `state.leftOut` must still show and Put it back must still work. Keep the functions if anything else calls them; check before deleting code.
- Fit to my target stays as it is and stays the one button for fitting.
- New labels agreed with him: Foods · n, Edit parts, Choose a part for each food, New part…, Not on the plate until I add it, Sure? Empty it, Your plate is empty, From my past meals, Add foods. Any other new label: propose it first.
- The words guard test counts JSX-looking text. Avoid JSX comments and arrow functions that read like text.

## 5. Slice D, DT373, 0.4.7

**What the person gets.** Today shows My goal with the day's numbers and one block, Today's meals. Everything else moves to its subject.

**ACs.** AC1 to AC10. What leaves Today and where it lives:
- The reminder To set (where you shop): Me still shows it.
- The news of new ways in How to: behind Show me how in the Chef's sheet.
- The Chef's question after a meal (F16): no strip on Today; the meal opened in the Plan asks "How do you feel after it?" with Answer. The answer and its time are stored as today.
- The strip Open: gone; Chef carries the dot and the tag Draft on A meal.
- Tomorrow and Earlier: the Plan shows those days.
- AC3: a planned meal's row holds I ate it, the one button of the page. AC9: with Lunch eaten the whole page fits 390 by 844.

**Where in the code.** src/screens/HomeScreen.tsx: `.next-planned` cards (about 385 to 440), `.tomorrow-plan` (about 546), `.day-card` (about 580), the open strip (open-block, open-line, open-draft), howto-today. Many walkthroughs start on Today and read these blocks; expect edits.

## 6. Steps for every slice

1. Branch from main (pm403 and so on). Bump package.json.
2. Code. React hooks stand above every early return in JourneyScreen.
3. Words: insert into src/i18n/en.json as text; `npx tsx scripts/lang-release.ts`; write /tmp/draftsNNN.json (ids `screen.<key>` to {sr, de}; plurals sr "a|b|c", de "a|b"); `npx tsx scripts/lang-release.ts apply /tmp/draftsNNN.json`; `node scripts/words-baseline.cjs`; `node scripts/app-sr.cjs`; `node scripts/built-facts.cjs`; build again after built-facts. Republish the two language tables (Srpski 0dce7ed4-62b8-4680-a346-bf82e221710a, Deutsch b6e9715c-288c-4a19-bd6c-f8ac5a396aec).
4. `npm test`, `npm run build`.
5. The Full run: `rm -f tests/flows/_lane-*.cjs; pkill -f dist/server.cjs; LANES=3 CHROME=/usr/bin/google-chrome nohup node scripts/run-flows.cjs > /tmp/flowsNNN.log 2>&1 &` (about 40 minutes). Tell him at 50% and at 90%. Reruns: `MERGE=1 LANES=n ... run-flows.cjs names`. The record is docs/qa/runs/<version>.json. Run no-tester-names alone after the full record is written. The German sweep when words change. Fit at 390 and 360 px.
6. Merge into main, tag locally, docs/versions.md, docs/backlog.json (Done), genKanban and publish the Kanban.
7. The handover: replace the State in docs/handover.md and write a Project note with a new name.
8. The merge report, in his form: "<ID> is merged into main as <version> - <commit>" (main's head after the docs commit), ending with https://github.com/mistancevic/PlateMate-Scanner/actions/workflows/preview.yml and "The last line of the Preview step should say version <version> - <commit>".

## 7. Rules that hold all the way

- Never start a workflow. He starts Preview and Promote. Never say what is on Preview or live.
- Git: add files by name. Never `git add -A`, never `git stash`. node_modules is a tracked symlink and shows " D node_modules": never commit it. Commit with `git -c user.name=Claude -c user.email=noreply@anthropic.com`; push with `git -c push.negotiate=true push origin <branch>`.
- No tester names or contact details in replies or in the repo: "a tester".
- Talk: short, plain, one question at a time. No en or em dashes. Never the words floor, lamp, corridor. "Calculate", not "work out".
- The canvas: read project/canvas.json from the page before publishing it; the page saves versions of its own.
- Design rules of his: a call to action is never shrunk into a link; undo where you did it, the opposite way; a label says what it is for and what happens after the tap; a folded row says what is set; the Chef's sheet never fills or scrolls; each thing with its subject.

## 8. What the checks cannot show

- Whether people find the long press, and whether the Chef in the middle reads as the way to the Plate. The metric for A after release: taps from Today to the first food on the plate, no more than in 0.4.2 with the long press.
- Whether people trust a Plate with no Save. Watch the first testers on 0.4.5.
- Whether anyone misses Change and Leave it out on a part. The app logs `parts` with how: "change" and "leave"; the counts are on the server.
