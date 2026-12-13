# Chef Mealan, to build: DT377, the bottom menu (release 0.4.11)

Written 13 December 2026, 17:20, by the build chat (Fable), for the coding chat (Opus). Main head: see docs/handover.md. Board: Stories329, canvas Page 6. Ticket data: design/boards/ticketDT377.json (12 acceptance criteria). Pictures: design/boards/shotDT377.cjs.

## State

- Coach Milan chose option 1 on 13 December, 17:10, with the two hold menus. He has **not said Go yet**. Ask "Go on DT377?" and wait. No code and no change to docs/product-model.md before the Go.
- With the Go: first write R8 into docs/product-model.md (version 3.2, a line in the decisions table), then code. Branch pm411, package.json 0.4.11.
- Production answers 0.4.2 (chefmealan.com/api/version, checked 13 December 15:58 at his word). 0.4.3 to 0.4.10 are merged and not promoted.

## What gets built

1. **The bottom menu**: Today, Plan, Plate, Recipes, Explorer, Chef. The same six for a tester and a coach. Nothing floats over a page.
2. **Plate** (middle): one tap opens the Plate. Its icon is PlateIcon (src/components/PlateCamMenu.tsx), its word tab.plate. The dot for a plate that waits (draftWaits, today on Chef) moves to Plate.
3. **Chef** (right, the hat, tab.chef): one tap opens the conversation. The rule is the round button's of 0.4.2: on the Plate with foods (tab journey, step in or recipe, items or step in) it is setMealanAsk; anywhere else setTalkOpen(true). See `git show v0.4.2:src/App.tsx`, the button .chat-fab.
4. **The Chef's sheet goes**: src/components/ChefSheet.tsx, chefOpen, chefLine, openChef, chefPick, chefOnce and chefOnceKey (src/plateStatus.ts), the sheet's tests in src/dt370.test.ts. The words chef.* of the sheet stay in the files unless the words workflow removes them cleanly.
5. **A hold on Plate** (half a second): a small menu named Plate, three tiles in one row: Barcode, Label, New recipe. Barcode and Label open the camera in that mode (what PlateCamMenu's pick does today). New recipe is startRecipe({ kind: "new" }). Today plateHold opens the Plate (DT370); on 0.4.2 it opened the camera's menu of four.
6. **A hold on Chef** (half a second): a small menu named Chef Mealan, three tiles: What should I eat now? (chef.whatNow; does what chefPick("now") does today), What's left today? (out.whatSLeftToday; opens the conversation with that question asked, setTalkAsk({ q })), Show me how (opens How to, setMenuSection("howto")).
7. Both hold menus use the small menu of Recipes' long press (RecipeAddMenu: .plate-cam-menu with the arrow over its item).
8. **Clients, for a coach**: leaves the bottom menu. It is the first row of the menu ☰, with what waits as its small line, and the ☰ button carries the count (newShared). A tap opens the Clients screen as today.

## Words

As drawn, every word exists: tab.plate, tab.chef, tab.clients, app.chefMealan, the camera's Barcode and Label (NAME in PlateCamMenu.tsx), recipes.newRecipe, chef.whatNow, out.whatSLeftToday, chef.showMeHow (it ends with ›; a tile wants "Show me how" without it, which may need a new line: propose it first). The small line under Clients ("2 things wait") needs a look at what the Clients tab's badge and Today's line say today; propose any new line before adding it.

## Not to change

The Plate itself and its tag; Photo of a meal or a pack and From my past meals on its page; a long press on Recipes; the conversation and its suggestions; the Clients screen; nothing stored.

## Checks, agreed with the Go: Full

- Unit tests, the build, built facts, words baseline.
- New walkthrough tests/flows/bottom-menu.cjs: AC1 to AC12 at 390 and 360; Srpski and German at 360 for the menu and both hold menus.
- All walkthroughs. tests/flows/chef.cjs is the helper 73 walkthroughs use (toPlate, now, camera, recipe, open, ask, hold): change it first. toPlate becomes a tap on Plate; open and ask a tap on Chef; now, camera and recipe need their new doors (the hold menus, or the Plate's page). 11 more name the sheet directly: chat-then-craving, chef-ask, chef-hub, chef, fab-and-fit, how-to, plate-draft, plate-hold, plate-look, recipe-in, today-clean. chef-hub.cjs is DT370's own walkthrough: rewrite it for what is left, mark what DT377 changed.
- Walkthroughs of a coach (coach-views, coach-week, first-two-weeks) open Clients from the bottom menu: they move to the menu ☰.
- Messages at 50% and 90%. Never run one.sh during a full run.

## After the merge

versions.md, backlog (DT377 done 0.4.11, the versions list), handover State, a Project note, the Kanban, the merge report. The canvas's layout file is read from the live canvas before each publish.

## Then

DT376 (the Plate's Makes names the unit; to draw), DT375, slice E, F3.
