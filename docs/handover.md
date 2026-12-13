# Chef Mealan handover

The latest handover lives here, in the repo, so a new chat can start from it with the repo alone. Each new handover replaces the State below; this file holds one State, the current one. Older states are in git history (the file before 30 November 2026 held every state from 27 November on) and in the Project notes claude/chef-mealan-handover-*.md. Trimmed on 30 November 2026 by Coach Milan's word, because every new chat read all of it.

## Start of a new chat

1. Read this file, docs/product-model.md, docs/ticket-form.md and docs/backlog.json.
2. Ask for write access to this repo (push). Without it nothing can be committed, merged or drawn into the repo. A new session often refuses the first request because its connection to GitHub is not ready (Coach Milan 29 November 22:54: it happened in three new chats, and worked a minute later). So a refusal is not reported: wait one minute and ask again, up to three times. Only a third refusal is told to him, before any other work.
3. Work from the state below. Do not ask again what this file answers.

## Starter prompt for a new chat

Coach Milan pastes this whole block into a new chat. Keep it current with every handover (Coach Milan 23 November 23:34: always the full prompt, never a short one).

```
You are continuing Chef Mealan with me, Coach Milan. The repo is mistancevic/PlateMate-Scanner on GitHub, and you need push access to it.

Start in this order, with no message to me in between:
1. Read the newest claude/chef-mealan-handover-*.md note in this Project and the Project notes claude/chef-mealan-ticket-form.md and claude/chef-mealan-product-model.md. They need no repo.
2. Then ask for push access to the repo. A new session often refuses the first request, because its connection to GitHub is not ready yet. If it is refused, tell me nothing, wait one minute and ask again, up to three times. Only if the third try is refused, tell me, before any other work.
3. Then read in the repo: docs/handover.md (the state, the open tickets, the canvas and the release steps), docs/ticket-form.md (how a ticket and its board are written), docs/product-model.md (what the product is made of: the words and the rules; read it before any ticket) and docs/backlog.json (every ticket, with its state).
Do not ask me again what these answer.

How we work:
- Flow per ticket: Brainstorm, Draw (the board on the canvas), Go, build, checks, merge into main, merge report.
- Boards are the truth. Draw before code, bugs too. A Go needs a board I have seen. One board per ticket, named by its id.
- A board is a prototype: the flow as it is now, from its first screen to its end, then the new flow whole below it. Unchanged screens are drawn again and marked No change. A blue outline for what is new, yellow notes, a screen id on every screen (B165.1a). Every arrow is a tap. A scrolled screen is one tall picture. The flow before is labelled by version, "Before, 0.3.191" or "In main, 0.3.x, not on Preview yet", never "Today".
- A ticket keeps its scope. Nothing drawn goes away unless I say. Move means move.
- Checks are set before code: Light, Middle or Full. Always the unit tests, the build and a new walkthrough for the ticket's criteria; the German sweep when on-screen words change. Long runs: a message at 50% and at 90%.
- When a ticket changes what is stored, a walkthrough closes and opens the app after the new write (learned from B178, 29 November).
- Data comes first: no release may delete, hide or overwrite what a person stored. A ticket that touches stored data, the exchange with the account or photos gets checks Full and a test against an account in memory, and you tell me what the checks cannot show.
- How a release is organized is yours to decide and to tell me: one release or more, the level of checks. Ask me only what is mine to decide (28 November 21:15).
- Every release ships in English, Srpski and German. You translate Srpski and confirm it yourself (gender-neutral where a line counts things); German goes in as Beta.
- You never start a workflow. I start Preview and Promote. Never say what is on Preview or live.
- Merge report: it starts with "B165 is merged into main as 0.4.N - <commit>" and ends with https://github.com/mistancevic/PlateMate-Scanner/actions/workflows/preview.yml and the line "The last line of the Preview step should say version 0.4.N - <commit>".
- Every handover goes to docs/handover.md in the repo and to this Project as claude/chef-mealan-handover-<date>-<what>.md, a new file name each time.
- Draw is for design, Go is for code. Never take an unclear word of mine as a Go: ask "Go on <id>?". The product model changes only with my Go on a board that shows its new text; then the model is written first, then code.
- Design rules I set: a call to action sits on the right; in a message box the words and the ✕ share the first row and a next step stands alone on its own row, on the right; photos wherever possible; a call to action is never shrunk into a link; what I do in one place I undo in that place; no new label without proposing it.
- After each change, say what changed and what did not. Run a full run at the end of a day when lighter runs were merged.
- Git: add files by name, never git add -A, never git stash. node_modules is a tracked symlink: never commit it. Tags are local; keep docs/versions.md.

How you talk to me:
- Talk by ticket id. Short plain replies, read on a phone. One question at a time. Ask, don't report.
- The product model (docs/product-model.md, and claude/chef-mealan-product-model.md in this Project) is the truth for meaning; boards are the truth for screens. Every ticket says which line of the model it builds on. If a ticket needs to change the model, the model changes first, by my word, and then the board (30 November 10:45).
- I may share my screen: no tester names or contact details in replies, say "a tester". Testers are never named in the public repo.
- Plain English, light style. No en or em dashes. Never the words floor, lamp, corridor. "Calculate", not "work out". Commands in code blocks.
- I say when we switch chats; you do not switch on your own because a chat feels long (30 November 00:30). When we switch, you bring docs/handover.md and the Project note up to date, give me this full starter prompt, updated, never a short one, and stop there: no question, no suggestion, no next step offered, and no more work in the old chat. The work goes on in the new chat (29 November 22:46).

Next: DT376, the Plate's Makes names what a recipe makes, release 0.4.12. It is drawn on board Stories330 (canvas Page 6) and waits for my Go: ask me "Go on DT376?" before any code. With my Go, write the word The Plate into docs/product-model.md as version 3.3 first (the text is on the board), then build on branch pm412. Checks Full. One thing is still to decide on the board: with servings, the line stays Each serving (drawn) or says 1 of 8 servings.

Where things stand: main holds 0.4.3 to 0.4.11; I start Preview and Promote. On 13 December I had you check production once: it answered 0.4.2. 0.4.11 is DT377: the bottom menu Today, Plan, Plate, Recipes, Explorer, Chef for everyone, nothing floating; Plate one tap, a hold on Plate opens Barcode, Label, New recipe; Chef opens the conversation (on the Plate his suggestions, as on 0.4.2), a hold on Chef opens What should I eat now?, What's left today?, Show me how; a coach's Clients is the first row of the menu ☰ with the count on ☰ (product model 3.2). Its full run passed 275 of 275.

After DT376, each after its own board and Go: (the Plate's Makes names what a recipe makes, "Makes 8 sarmas"; to draw), DT375 (Prepare it starts from the meal in the Plan and on Today), slice E, F3.

Protection still comes before every other ticket (my words, 29 November 13:37): no release may delete, hide or overwrite what a person stored.
```

## Standing rules (Coach Milan)

- Boards are the truth. A Go needs a board Coach Milan has seen. Draw before code, bugs too.
- Talk by ticket id. Short plain replies, read on a phone. One question at a time. Ask, don't report.
- The product model (docs/product-model.md, and claude/chef-mealan-product-model.md in this Project) is the truth for meaning; boards are the truth for screens. Every ticket says which line of the model it builds on. If a ticket needs to change the model, the model changes first, by my word, and then the board (30 November 10:45).
- Flow per ticket: Brainstorm, Draw (board on the canvas), Go, build, checks, merge into main, merge report.
- Checks are agreed before code: Light, Middle or Full (Middle was called Area until 23 November, Coach Milan 08:37).
- You never start a workflow. Coach Milan starts Preview and Promote.
- Every merge report starts with "X is merged into main as 0.4.N - <commit>" and ends with https://github.com/mistancevic/PlateMate-Scanner/actions/workflows/preview.yml and "The last line of the Preview step should say version 0.4.N - <commit>".
- Never say what is on Preview or live.
- Coach Milan may share his screen: no tester names or contact details in replies, say "a tester". Testers are never named in this public repo.
- A ticket keeps its scope. Nothing drawn goes away unless Coach Milan says. Move means move.
- One board per ticket, named by id. Boards are drawn as a prototype: the current flow whole, the new flow whole, No change marks, a blue outline for what is new, yellow notes, screen ids like DT336.2b. A time strip only when time matters.
- Long runs: a message at 50% and at 90%.
- How a release is organized (one release or more, the level of checks) is Claude's to decide and to tell; ask Coach Milan only what is his to decide (28 November 21:15).
- A new chat always gets the full starter prompt above, updated, never a short one (23 November 23:34).
- Switching chats (Coach Milan 29 November 22:46, after Claude gave the prompt and then kept working and asked what to draw next): once it is time to switch, Claude updates the handover and the Project note, gives the full starter prompt and stops. No question, no suggestion, no further work in the old chat.
- Claude does not move to a new chat on its own judgment that the chat is long (Coach Milan 30 November 00:30, after Claude did so once before release 2 of DT357). He says when.
- This file holds one State. A new handover replaces the State; it does not add one on top (30 November 2026).
- Writing: plain English, light style. No en or em dashes. Never the words floor, lamp, corridor. "Calculate", not "work out". Commands in code blocks.

## Release steps (short)

Branch pmNNN, bump package.json; words via `npx tsx scripts/lang-release.ts` then `apply <drafts>` (Srpski goes in confirmed: Claude translates and confirms it, the app shows it at once; Coach Milan 23 November 00:19); built-facts, words-baseline, app-sr scripts; `npm test`; `npm run build`; walkthroughs `LANES=n node scripts/run-flows.cjs [names]` (REDUCED="why" for Light and Middle); commit the qa run separately; push the branch; `git merge --no-ff` into main; tag; a line in docs/versions.md (10-character hash); docs/backlog.json (version first in the list, ticket done with its version); Kanban `KANBAN_H=17330 python3 design/boards/genKanban.py`; publish Kanban and boards to the canvas; Srpski and Deutsch tables; this handover.

Commit trailer:

```
Co-Authored-By: <the model of this chat, Fable 5.2 or Opus 5.5> <noreply@anthropic.com>
```

## State, 13 December 2026, 19:10 (DT377 merged as 0.4.11)

- Coach Milan 17:32: Go on DT377 (board Stories329, option 1). Product model 3.2 written first (R8: the bottom menu), then code on pm411.
- **0.4.11 (DT377)** merged into main as 1ea1dc1 (merge), branch pm411. src/App.tsx: the bottom menu is Today, Plan, Plate (journey, PlateIcon, data-nav plate, the dot of draftWaits), Recipes, Explorer, Chef (data-nav chef, the hat, a button of its own after the five). A tap on Chef is the round button's rule of 0.4.2 (tapChef): on the Plate in step in or recipe with foods, or step in, setMealanAsk; anywhere else the conversation (setTalkAsk(null), setTalkOpen); a second tap closes it. Holds (holdOn, half a second): Plate opens HoldMenu Plate (Barcode and Label: camAt, the camera in that mode, back where held; New recipe: startRecipe new, which asks first when the plate has foods, DT364); Chef opens HoldMenu Chef Mealan (What should I eat now?: the Plate and setMealanAsk; What's left today?: setTalkAsk({ q }); Show me how: How to). src/components/HoldMenu.tsx (new): the small menu of Recipes' long press, three tiles, the arrow over the item held. The ☰ button carries newShared for a coach; src/screens/MenuScreen.tsx: Clients is the first row of the menu for a coach (p.isCoach), its small line the existing coach.waitingForYouN. Gone: src/components/ChefSheet.tsx, chefOpen, chefLine, openChef, chefPick, draftName, chefOnce, chefOnceKey, the sheet's styles and its tests. PlateCamMenu stays for How to's Open the scanner; its icons are exported as CAM_ICON. No new words: Show me how is chef.showMeHow without its ›.
- On the empty Plate a tap on Chef opens his sheet on the Plate (PlateChef), as the round button of 0.4.2 did (DT308.3). It covers the bottom menu while open, as on 0.4.2.
- Checks Full: 870 unit tests, the build, built facts, words baseline, 275 of 275 walkthroughs (docs/qa/runs/0.4.11.json; 46 minutes with LANES=3; ten failed in the run and passed with MERGE=1: the coach walkthroughs that tapped Clients as the last item of the bottom menu, now through the menu ☰, and plate-speed, which fails on main 0.4.10 in this workspace too, 2 of 3 times, on the load of the run). New tests/flows/bottom-menu.cjs (PORT 3649, AC1 to AC12 at 390 and 360, Srpski and German at 360, the plate's foods after the app closes and opens). tests/flows/chef.cjs (the helper): toPlate a tap on Plate, now, left, howto tiles of the hold on Chef, camera a hold on Plate, recipe a hold on Recipes, open a tap on Chef, clients the menu ☰. Rewritten, marked: chef-hub (what is left of DT370), chef-ask, plate-hold. Moved: chat-then-craving, how-to, plate-draft, plate-look, recipe-in, today-clean, view-as, coach-views, coach-week, first-two-weeks (a toast is hidden, not removed: removing it crashed the page later), your-summary, beta-application, client-card, client-names, coach-phase-today, day-levels, days-not-known, how-to-waiting, explorer.
- Coach Milan 18:49, Yes: the word Chef in the product model says "The last item of the bottom menu, on the right" (it said the middle button). Written in docs/product-model.md and the Project copy, with a line in the log.
- Kanban published (canvas 1797184094-c164), DT377 in Done. Language tables not republished: no word changed (app-sr.json of 0.4.11 is in docs/i18n). Project note claude/chef-mealan-handover-2026-12-13-0.4.11-dt377-merged.md.
- Coach Milan 18:52: brainstorm DT376, and suggest your idea; 18:54: Yes, draw it. Drawn 18:55 to 19:40 as board Stories330 on canvas Page 6 (y 301283, h 12697), canvas 1797184785-a898, Kanban republished. As it is (main 0.4.11): DT376.1 Edit recipe on a sarma that makes 8 servings, Makes [8] servings, the word fixed; DT376.2 New recipe, Makes [ ] servings. New: DT376.3 Makes [8] [ ], a word field after the number (empty: servings in light grey), sarmas typed, the line 1 of 8 sarmas: 216 kcal · 14 g protein, Update my recipe, then the real page saved as 8 sarmas; DT376.4 New recipe, the field empty; DT376.5 German and Srpski at 360, the row fits. One new line, plate.eachOf (1 of {n} {unit}: ...; Srpski 1 od {n} {unit}: ...; German 1 von {n} {unit}: ...): it uses the word as typed, so no one-form is made (sarmi, sarme in Srpski). Product model 3.3 proposed for the word The Plate. 9 ACs, checks Full, release 0.4.12. Still to decide: with servings, Each serving (drawn) or 1 of 8 servings. Files: design/boards/shotDT376.cjs (node --import tsx, job a then n; it needs dist/server.cjs), genDT376.py (CARD_H=1700 AGREE_H=1050), ticketDT376.json, assetsDT376.json, sizesDT376.json.
- Next: the Go on DT376 and its build. Then DT375, slice E, F3, each after its own Go.

## Before that, 13 December 2026, 13:10 (DT377 ready to build; waiting for its Go)

- See the Project note claude/chef-mealan-handover-2026-12-13-dt377-ready-to-build.md and git history.

## Before that, 13 December 2026, 00:40 (DT366 drawn, waiting for its Go)

- Coach Milan 00:20: Go, with no board for any next ticket; asked which to draw, he chose DT366. Drawn as board Stories328 on canvas Page 6 (y 275857, h 19781), canvas 1797118828-4157; Kanban republished. Pictures from design/boards/shotDT366.cjs (run with node --import tsx, job a then n; it needs dist/server.cjs), board from genDT366.py, ticketDT366.json, assetsDT366.json, sizesDT366.json.
- As it is (main 0.4.9): DT366.1 and DT366.2 the recipe page's own edit with DT83 (swap by the same energy or the same weight, the change line, Undo, Add after Remove asks); DT366.3 the Plate as Recipe builder from a draft: its swap is the plan's list, which leaves ingredients out (C6, fitsPlate in src/mixtip.ts), so for a sarma's rice it lists nothing; DT366.4 Write my own on the page.
- New: Edit recipe and Write my own open the Plate by the edit door already in src/plateRecipe.ts; in Recipe builder, Swap is DT83's search and choice, the change line sits over the foods with the Plate's PD (F9) and Undo; Add after a Remove asks under the added food and never stops + Add (F1); a take-off with ✓ On plate counts as a Remove. German 360 checked (DT366.5g, 5h). No new words.
- Product model change proposed on the board: the Recipe builder line (3.0 to 3.1). Checks proposed: Full. Release 0.4.10. 15 ACs.
- Next: his look at DT366 and his Go. Then DT375, slice E, F3.

## Before that, 12 December 2026, 23:20 (B183 merged as 0.4.9)

- Coach Milan 18:34, on DT373's merge report: we need photos wherever possible. Opened as B183, drawn as board Stories327 (canvas Page 6, y 271103). 21:42: the order of the day joins B183 (AC7). 21:50 to 22:34: bigger pictures looked at (A 80 px tiles, B a photo card for each meal, C a mix, then the Recipes card on Today) and left for now: the length to scroll costs more than a picture shown for a while. 22:37: back to the first drawing. Go 22:39.
- **0.4.9 (B183)** merged into main as 31cbc56 (merge), branch pm409 (b7ec9eb). src/screens/HomeScreen.tsx: row() takes pic and shows Picture small (.meal-thumb, 44 px) left of the words: an eaten meal's own photo, else pictureOfRecipe(recipeOfEaten); a cook's ui.final, else its recipe's picture; a planned or skipped meal its recipe's picture; else the knife-and-fork tile. Pick a meal has no tile. The slots' rows and the extras (meals eaten outside the day's meals) are sorted by time, so a Snack eaten at 10:30 stands between Breakfast and Lunch. No new words; nothing stored changes.
- Checks Light: 872 unit tests, the build, 32 of 32 walkthroughs (every walkthrough that reads Today's rows). New tests/flows/today-pictures.cjs (PORT 3647, 19 checks: AC1 to AC8 at 390 and 360, Srpski and German at 360; the recipe's photo is a link answered by the walkthrough, rule S1). Moved: cook-card-photo.cjs (a cook's row shows the recipe's photo, or the tile), today-clean.cjs (AC9).
- Decided at the build, about 23:10: the Eaten line wraps beside the picture, so Today with lunch eaten is 871 px, 27 px over one screen. Coach Milan: accept the 27 px. today-clean.cjs checks 844 without the pictures and at most 871 with them.
- Full run on main 0.4.9 (80e3750), the end of the day: 273 of 273 walkthroughs in 45 minutes (docs/qa/runs/0.4.9.json). whole-recipe-count failed first: the helper tests/flows/cook-eat.cjs openNewest() took the last row of the meal eaten that minute, but since B183 a meal of the day stands at its meal's time (Dinner, 20:00) and a meal eaten outside them at the time it was eaten (19:21), so the newer of two can stand first. It now takes the row with the newest meal's kcal first. The 26 walkthroughs that use the helper passed again, and whole-recipe-count was merged into the results with MERGE=1. The app did not change.
- Closed: the Recipes page screenshot (18:42). Coach Milan, 13 December 00:19: the tiles were his test cases, and once saved the cover showed. No bug.
- Project note claude/chef-mealan-handover-2026-12-12-0.4.9-b183-merged.md. Kanban published (canvas 1797113872-4954).
- Next: DT366, DT375, slice E, F3, each after its own Go.

## Before that, 12 December 2026, 19:45 (B182 merged as 0.4.8)

- Coach Milan, on his phone, 18:36 to 18:40: reading a barcode came back with Product database unavailable. Reproduced on main 0.4.7 with the server's Open Food Facts faked: its 404 (product not found, status 0) and its 429 both became 502 and that message. Opened as B182 (18:45), drawn as board Stories326 on canvas Page 6, redrawn at his word: the button on the right (19:03), Open Food Facts named (19:11), the ✕ top right (19:14), database added because OFF is confusing (19:16), the message's layout (19:21). Go 19:28.
- **0.4.8 (B182)** merged into main as 9025e48 (merge), branch pm408 (9f42c4a). src/offAnswer.ts: offKind(status, body) gives found, missing (404 with status 0, or 200 with status 0), busy (429, 503) or down; OFF_WORDS. server.ts /api/product/:barcode answers {error, kind}: missing 404, busy 503, down 502 (also the catch: no answer in 12 seconds); it keeps each barcode's answer, found or missing, 24 hours in memory (offKept, at most 5000), after Members' foods (DT115). App.tsx: api() passes the kind on the Error; lookup's catch says the kind in the app's words and, for missing and busy, sets labelAsk, whose button Photograph the label (.toast-act) opens the camera on Label with keptCode; CameraView shows .cam-kept "Barcode {code} · kept with this food" on Label; the label read sends the barcode. The message box for every message: .toast-words and .toast-x on the first row, the ✕ top right; a next step alone below on the right (index.css).
- Words: camera.keptCode, barcode.notInDatabase, barcode.databaseBusy, barcode.databaseDown, barcode.photographLabel. Srpski confirmed (Fotografiši deklaraciju), German Beta (Etikett fotografieren).
- Checks Middle: 872 unit tests (src/offAnswer.test.ts), the build, 14 of 14 walkthroughs in 4 minutes: new tests/flows/barcode-answers.cjs (PORT 3646, 23 checks, AC1 to AC6 at 390 and 360; tests/flows/offmock.cjs is preloaded into its server and fakes Open Food Facts), and scan-to-card, can-on-plate, camera-every-mode, database-photos, find-then-add, members-foods, tea-zero, chat-fails, fritters-from-scratch, safety, deutsch, built, no-tester-names.
- Open from this evening, his answers waited for: photos on Today's rows (B174's picture went with DT373's board; he wants photos wherever possible: draw it as a fix ticket); the Recipes page screenshot (18:42): the tiles with the knife and fork are meals eaten once with no photo and one recipe with no cover; ask him which tile lost a photo.
- Language tables: release-pack.json of 0.4.8 in both (Srpski 1797101423-9d1d, Deutsch 1797101424-0ac6), app-sr.json in Srpski. Kanban published (canvas 1797101430-c8d8). Board B182 is Stories326 (canvas Page 6, y 265707). Project note claude/chef-mealan-handover-2026-12-12-0.4.8-b182-merged.md.
- Next: the photos on Today's rows (fix ticket, draw first). Then DT366, DT375, slice E, F3, each after its own Go.

## Before that, 12 December 2026, 18:45 (DT373 merged as 0.4.7; slices A to D are built)

- Coach Milan 14:46: Go on DT373. 14:48, Yes to the three points as drawn: Tomorrow and Earlier leave Today for the Plan; F16 is built here (How do you feel after it?, on the meal when it is opened); How was it? leaves the eaten meal's row and stays on the meal.
- **0.4.7 (DT373)** merged into main as 1eaf44a (merge), branch pm407 (4f63377). src/screens/HomeScreen.tsx: Today is the day band, My goal (section.plan, with the day's plan as before) and one block, section.today-meals "Today's meals": one .today-row per meal of the day (label .today-row-label "Lunch, 13:45", " · next" on the next; title, or Pick a meal in blue; .today-row-sub Planned or ✓ Eaten HH:MM with kcal and protein; Skipped on purpose with Undo). The next or passed planned meal holds I ate it (.today-row-act, 44 px). A cook of a meal is that meal's row (.next-cook); a cook with no meal and a batch kept for later stay lines of the block (CookOpenLine, OpenLine open-batch). Under the block: the coach's recipes (inbox) and KnowCard. Removed from Today: SetupRow, HowToToday, CookStrip, the OpenBlock head, the draft line, Next, What's in the plan, the logged line and the day's record, Tomorrow, Earlier, the first-day card, the swipes on rows. A tap on a row opens the meal (PastMeal) or, for a planned meal, its recipe page with the slot (Skip it today is there); Pick a meal opens the Plan on that slot. Go on (carryNow) opens the meal it asks about, once.
- src/components/PastMeal.tsx: ChefAsks, the Chef's question on the meal from 30 minutes after it was eaten (or at once after Go on): one outlined row, Chef Mealan asks / How do you feel after it? / Answer ›, then the three answers; answered, You felt: … · Change. The moment is kept as Today kept it (whichMeal: the slot, the meal it was logged as, else the nearest meal within two hours). The photo ask of a drawn cover (CoverAsk) and Share with my coach moved here from Today. src/screens/PlanScreen.tsx: a past day says Travelling when it was (DT176's line, moved with Earlier).
- Words (F16): chef.carryLater, chef.carryNow, today.howCarry, cook.asksIn, cook.asks, today.carriedYou, yourcooks.carriedYou, yourcooks.carriedYouHow, carry.howItCarriesYou changed; pastmeal.chefAsks and pastmeal.howFeel new. Srpski confirmed (Tvoj osećaj: for You felt:, gender-neutral), German Beta.
- Checks Full: 871 unit tests, the build, 271 of 271 walkthroughs in 45 minutes (docs/qa/runs/0.4.7.json; whole-recipe-count failed once on the helper's choice between two meals eaten at the same minute, fixed in tests/flows/cook-eat.cjs, then the 24 walkthroughs that use it passed again with MERGE=1). New tests/flows/today-clean.cjs (PORT 3645, 51 checks: AC1 to AC10 at 390 and 360, Srpski and German at 360, the metric: 2 kinds of block, 0 blocks asking a tap not about today's meals, 844 px with lunch eaten). 41 walkthroughs moved, each marked "changed by DT373"; tests/flows/cook-eat.cjs how() now opens the newest meal with no taste from its row, then Change it.
- Told him in the merge report, not built: Today's rows carry no picture (B174's photo on the cooked meal's card is gone from Today; the meal shows its photos when opened); the extra's mark Off the plan and the line 1 of 2 by the plan are gone with What's in the plan; a planned meal with no recipe (a starter) cannot be skipped from Today, since its tap opens the Plate.
- Language tables: release-pack.json of 0.4.7 in both (Srpski 1797096063-ea7e, Deutsch 1797096064-b77f), app-sr.json in Srpski. Kanban published (canvas 1797096099-3c0f); docs/backlog.json versions now list 0.4.3 to 0.4.7, so Done shows DT370 to DT373 (the list had stopped at 0.4.2). Project note claude/chef-mealan-handover-2026-12-12-0.4.7-dt373-merged.md.
- Next: DT375 (Prepare it from the Plan and Today), slice E, F3 and DT366, each after its own Go.

## Before that, 12 December 2026, 13:45 (DT372 merged as 0.4.6; next DT373, slice D, 0.4.7, after its own Go)

- Coach Milan 11:08: Yes, build DT372 with points 5 and 6 as drawn (Fit to my target on any plate not eaten; the empty state in place of the grey PD card). Read as the Go.
- **Settled 14:25, his Yes:** on a plate In Plan, Empty plate empties only the plate; the meal stays in the Plan, eaten or planned; the meal tapped again in Meal and day takes it out. The board's line DT372.8b now says "Here the plate is in Lunch: only the plate empties; Lunch stays in the Plan." (canvas 1797081994-4495, design/boards/genDT372.py). 14:43, his Yes: DT371's board says the same now ("Empty plate on a plate In Plan empties only the plate; the meal stays in the Plan", canvas 1797083046-6afb, design/boards/ticketDT371.json).
- **0.4.6 (DT372)** merged into main as 5131f66 (merge), branch pm406. New: src/components/PartPicker.tsx (one picker per food in the grouping mode: No part, the parts, New part…, Optional with Not on the plate until I add it), src/components/PastMealsBox.tsx (From my past meals in the box: newest first, Search my meals, a meal opens to its foods with tick boxes and Select all, Add 2 foods copies them with their amounts), ConfirmButton's outside prop (a tap elsewhere takes Sure? Empty it back), macroPicks' each (See all foods in place, Show fewer). JourneyScreen: plainEmpty, the empty state in readoutEl, wayButtons, boxBody, the box Add foods on an empty plate (.add-more.add-box) and + Add foods on a filled one, the Foods row (.foods-row) with Group into parts or Edit parts, the grouping mode (Parts and Done in that row, .pt-line, .pt-row with PartPicker; Fit, + Add foods, Empty plate and Save hidden), part heads with no button, Empty plate at the end of the card (.plate-empty-end), the live end after the gate card. The tiles (addTiles) are gone.
- A recipe from a screenshot or a link now comes only from the Chef, A recipe (RecipeAddMenu, read on Recipes, Save in My recipes, Put it on the Plate). The Plate's own import code (useRecipeIn's inFlow on the Plate) has no door left; it is still there. tests/flows/recipe-in.cjs walks the new path; 26 walkthroughs use it. Found and fixed: the line with Undo after Start a new plate was cleared on that path (the oldPlate effect waits for openRecipe).
- Words: 15 new screen lines (plate.yourPlateIsEmpty, mealOrPack, fromPastMeals, addFoods, searchFoods, searchMyMeals, allFoods, selectAll, showFewer, foodsRow, editParts, choosePart, newPartMenu, notOnPlateUntil, sureEmptyIt), and two changed: howto.photoLog.s1 (tap Photo of a meal or a pack) and recipein.aRecipePageFromAPhoto (tap Screenshot there). Srpski confirmed by Claude, German Beta.
- Checks Full: 871 unit tests, the build, 270 of 270 walkthroughs in 43 minutes (docs/qa/runs/0.4.6.json), the new tests/flows/plate-empty.cjs (PORT 3644, 76 checks, AC1 to AC16 at 390 and 360, Srpski and German at 360, the metric: 2 ways on the first screen of an empty plate, 5 taps to some foods of a past meal).
- Seen and not changed: Prepare it › is still filled (pill-primary, in the flow); AC15 says no filled finish button, and Prepare it is a start, not a finish. The note "Fit calculates the amounts without the AI. Keep it as it is keeps yours." still names Keep it as it is, a word that went in DT312. The recipe builder's end (Save to My recipes, filled) is as DT371 left it.
- Language tables: release-pack.json of 0.4.6 in both (Srpski 1797079551-ff33, Deutsch 1797079552-448a), app-sr.json in Srpski. Kanban published (canvas 1797079556-42de). Project note claude/chef-mealan-handover-2026-12-12-0.4.6-dt372-merged.md.
- Next: DT373 (slice D, 0.4.7, Today) after its own Go. DT375 (Prepare it from the Plan and Today) waits in later.

## Before that, 12 December 2026, 10:25 (DT371 merged as 0.4.5; next DT372, slice C, 0.4.6)

- Coach Milan 08:14, Yes: Prepare it stays on the Plate for a plate that needs cooking, a normal button that is not pinned; its start from the meal in the Plan and on Today is DT375 (backlog, later). 08:44: Empty plate keeps the eaten meal until slice C; the DT371 board's line "Empty plate on a plate In Plan takes the meal out of the plan, asks Sure? once" moves to slice C. Then: "If everything else is fine, proceed with the next planned coding part for the next release", read as the Go on DT372 once 0.4.5 is merged (see Next).
- **0.4.5 (DT371)** merged into main as 1a8b2d4 (merge), branch pm405. What the build changed besides the board: PlateCalendar's chosen row on the meal sheet has the name "Take Dinner off" for a screen reader (the take-off button of the time-field row is only on a photo's plate); the marked row shows its time as text only on the meal sheet (looking given), other calendars keep "20:00 · next"; the sheet closes on a meal tap only where it is the sheet (liveOn), a photo waiting to be read is the sheet too; PastMeal offers All of it or A portion for a meal with no recipe (a plate eaten with the pencil has no cook) and its recipe keeps the whole dish (wholeDish, the makes line in afterSave).
- **Walkthroughs moved** ("changed by DT371" in each): new helper tests/flows/close-meal.cjs closes the sheet or edit mode; just-looking taps the chosen row; take-off taps use ".meal-line-open .pcal-off, .meal-line-open button.pcal-row.on". Rewritten for the new rules: plate-live, plate-draft (AC1, AC3 to AC5), plate-live-cook and prepare-no-meal walk a plate to cook (Egg, Oats). plate-purpose eats the planned dinner from Today after moving the clock to 20:30 on Today.
- Checks Full with an account in memory: 870 unit tests (src/dt371.test.ts), the build, 269 of 269 walkthroughs in 41 minutes (no-tester-names alone after the record, MERGE=1), QA run docs/qa/runs/0.4.5.json. No new words in this part (plate.statusInPlan came with the first commit; lang-release says 0 new lines).
- Product model: the word The Plate now says what R9 says; a log line, no rule changed. The Project note claude/chef-mealan-product-model.md is updated.
- Language tables: release-pack.json of 0.4.5 in both (Srpski 1797067393-a7d2, Deutsch 1797067394-4ef8), app-sr.json in Srpski. Kanban published (canvas 1797067413-024a), with DT371 done and DT375 in later. Project note claude/chef-mealan-handover-2026-12-12-0.4.5-dt371-merged.md.
- Seen and not changed (tell him when it matters): a plate In Plan for a planned meal, left on the Plate more than 3 hours, gets the old card "Your plate from today, 12:30. Did you eat it?" with Ate it, Save for later, Keep working on it, Clear it (plateOldOf; it was so since B177). After I ate it on Today for a planned plate, the foods stay on the Plate with no meal, so the same card can ask again. Slice C's Empty plate and the plate left open are where it belongs.
- Next: DT372 (slice C, 0.4.6, Full). Its board lists two points to settle with the Go (5: Fit to my target on a Draft, shown for any plate not eaten; 6: the PD card on an empty plate is replaced by the empty state). Ask him those before code if his Go did not cover them. Then the Empty plate on a plate In Plan (his 08:44 answer: slice C solves it).

## Before that, 12 December 2026, 02:05 (DT371 in progress on branch pm405, not merged; main is 0.4.4)

- Coach Milan 00:06: Go on DT371. Coded on pm405 (pushed): plateStatus Draft or In Plan (word plate.statusInPlan: In Plan, U planu, Im Plan); liveCommit eats a plate put into a meal that has passed at once, at the meal's time (B151's liveLog path back), a meal ahead is planned; liveTap returns whether Replace it or Add a dish asks; setMealFromLine and clearMeal close the sheet (the tap on a meal is the last tap; the same meal again undoes); PlateMealLine shows the pencil's content as a sheet (MealSheet, .meal-sheet, useBack) for a plate you build yourself; no live line, no Eaten/Planned word under Meal and day; PlateCalendar shows the set meal's time as text (no timeEdit for live plates). The pinned Eat it › is gone; Prepare it › stays for a plate that needs cooking, in the flow (.in-flow, not pinned), because the board's open point 3 (Prepare it leaves the Plate, started from the meal in the Plan or on Today) has no start in the Plan or on Today yet: asked of Coach Milan.
- Checks so far: 870 unit tests (src/dt371.test.ts: AC3 to AC6 and old meals keep their time, against an account in memory), the build, the new tests/flows/plate-saves.cjs (PORT 3643, 22 checks, all pass, the app opened again after each write). Full run on pm405: 225 of 269 at first; after keeping Prepare it, 36 still fail. They walk the old way: Eat it ›, the time field on the Plate, the calendar that stayed open after a tap (B150), Saved. tests/flows/cook-eat.cjs now eats a ready plate with the pencil (start gives "plate"; ate taps the meal or Snack in the sheet, empties the plate when eaten, goes to Today; a planned meal is eaten with I ate it on Today). batch-cook is partly moved (its last block still fails at A portion).
- The 36: batch-cook card-answers design-rules culinary-gate explore-photo make-meal how-to-make meal-camera meal-edit meal-line meal-portion mix-tip one-tick meal-from-empty-plate one-cook past-and-plan plan-two-dishes plate-draft photo-read plate-landing plate-live-cook plate-end plate-has-foods plate-live plate-look plate-numbers plate-pick plate-purpose plate-speed plate-what-is-it prepare-no-meal read-end recipe-change recipe-centre served today-plan. Many run on the real clock: at night every meal of today is ahead, so set-meal.cjs's guess plans instead of eating.
- Next: his answers (keep going on the 36; Prepare it; the plate stays full after it is eaten), then the 36, a Full run, merge as 0.4.5.

## Before that, 11 December 2026, 19:20 (DT374 merged as 0.4.4; DT371 waits for its Go)

- Coach Milan 18:52: Go on DT374. Built as 0.4.4: ChefSheet's Ask is a button (.chef-askbar, data-start="ask"); chefPick "ask" opens the conversation over the page (talkAsk null, the page's questions) and puts the cursor in its field. tests/flows/chef.cjs: open (the door) and ask (the door, then a line typed in the conversation). chat-kinds and chef-context check Today's questions and Plan's Fill today again, through the door. New tests/flows/chef-ask.cjs (PORT 3642, 19 checks).
- Checks Middle: 865 unit tests, the build, 72 of 72 walkthroughs (every one that goes through the Chef's sheet or the conversation, and built.cjs; QA run docs/qa/runs/0.4.4.json, reduced). No new words.
- End-of-day full run on 0.4.4 (2a9a568), 11 December 22:19 to 23:00, at his Yes: 267 of 268 in 41 minutes; no-tester-names failed only because it read the reduced record, and passed alone with MERGE=1 after the full record was written. docs/qa/runs/0.4.4.json is now the full run, 268 of 268.
- Next: DT371 (slice B, 0.4.5, Full with an account in memory) after its own Go. Read docs/plan-slices-a-to-d.md, part 3.

## Before that, 11 December 2026, 18:35 (DT370 merged as 0.4.3; DT371 waits for its Go)

- Coach Milan, 17:09, on Opus: "Go. Build it based on the plan for coding." Read as the Go on DT370 only, since the plan says one Go per slice. Ask for the Go on DT371 before coding slice B.
- **Product model 3.0** is in docs/product-model.md and the Project note claude/chef-mealan-product-model.md: R10 (the Coach and the Chef), the idea line, R8 (the bar Today, Plan, Chef, Recipes, Explorer), R9 (the tag Draft or In Plan, no button for eating, a planned meal never counts, the draft in the Chef), Saved, the words. It describes slices B to D too; the code has slice A only. The word list's entry "The Plate" still says a chosen meal "counts toward my day" (2.0 text, not in the block): to align when slice B lands. DT369 is closed (withdrawn).
- **0.4.3 (DT370):** src/components/ChefSheet.tsx (the sheet; useBack closes it on Back), App.tsx (NAV item id journey, label Chef, data-nav="chef", the hat and the dot; a short tap opens the sheet, a second tap closes it; plateHold now opens the Plate at once; chefPick: meal and now go to the Plate, now also asks Mealan; camera opens PlateCamMenu; recipe opens RecipeAddMenu above Recipes; plan; howto opens the menu How to; Ask sends the line to the conversation over the page, the menu page stays under it). The round button .chat-fab is gone. src/plateStatus.ts: draftName (shared with Today's strip), chefOnce and chefOnceKey (the once line: localStorage per uid, shown on the first opening only if the account has meals or eaten cards). CSS .chef-* at the end of index.css (.chef-askbar: .chef-ask was taken).
- **Walkthroughs:** tests/flows/chef.cjs is the helper (toPlate, now, ask, camera, recipe, hold, sheet); every tap on Plate in the bar and on the round button goes through it ("changed by DT370"). plate-hold.cjs now checks the camera's menu from Camera in the sheet and the long press on Chef. New tests/flows/chef-hub.cjs (PORT 3641, 43 checks, AC1 to AC12 at 390 and 360, three languages, the metric).
- Checks Full: 865 unit tests (src/dt370.test.ts, 3), the build, 267 of 267 walkthroughs (41 minutes; chef-context, coach-week, coach-views, explorer, plan-fill and today-plan still read the old bar or the round button, fixed and rerun with MERGE=1: passed), deutsch.cjs and no-tester-names alone after the record, built.cjs after built facts. QA run docs/qa/runs/0.4.3.json. Language tables republished.
- **Told him in the merge report, open:** the empty conversation with its start chips (Today: Swap the next meal, What's left today?; Plan: Fill today) has no door from Today any more; the Chef's Ask opens the conversation with a line already sent. Plan keeps Fill the open slots with Chef Mealan. His answer decides whether anything changes.
- 18:34 to 18:35: he asked for a take on the lost questions, then Draw it. Drawn as DT374 on DT370's board (rows DT370.8 and DT370.9, its own agreement, AC1 to AC6): the Ask field in the sheet is a door; a tap opens the conversation empty, cursor in its field, with the page's questions (Today's, Plan's Fill today), as the round button of 0.4.2 did. Release 0.4.4, checks Middle, new walkthrough chef-ask.cjs. Pictures: design/boards/shotDT374.cjs (the conversation from a worktree of v0.4.2 at /home/claude/wt042). Slices B, C, D move to 0.4.5, 0.4.6, 0.4.7 (boards, backlog and the plan updated). Board 11206 high.
- Next: the Go on DT374, then DT371 (slice B, 0.4.5, Full with an account in memory) after its own Go. Read docs/plan-slices-a-to-d.md, part 3.

## Before that, 11 December 2026, 17:10 (the boards of DT370 to DT373 are settled with him; the build plan is written; he switches the model to code; still no Go typed)

- No code is written. Main holds 0.4.2 as the app; everything since is boards and docs.
- **Read docs/plan-slices-a-to-d.md first.** It is the plan for the coding: the order (A 0.4.3, B 0.4.4, C 0.4.5, D 0.4.6, each Full), the product model 3.0 before any code, where in the code each slice lands, the stored-data risk of slice B, and the steps of a release.
- **The Go.** He has not typed Go on DT370. His "For dt370." at 15:58 was not read as one. Ask once before coding. Each slice needs its own Go.
- **How he wants to work (16:57).** He is overwhelmed by back and forth. One thing pointed at, one thing changed. Say first if more should change. After each change, say what changed and what did not. No new label without proposing it first. Brainstorm before drawing.
- What was settled today on the boards, in his words and with his Yes, is in the dated lines under "Before that" below: releases stay in 0.4; a planned meal never counts, only intake; the long press on Chef and the line said once (DT370); no line Go on, the tag Draft on the tile A meal (DT370); DT372's actions each with their subject, the clean grouping mode, no buttons on a part, Edit parts, the words Save it to My recipes kept.
- The canvas is at version 1797005021-e0ae. Read project/canvas.json from the page before publishing it.

## Before that, 11 December 2026, 08:50 (slices A to D drawn as DT370 to DT373; waiting for the Go)

- Main is 0.4.2, no app code since 6 December. Coach Milan 11 December, 08:24: read claude/chef-mealan-navigator-to-build-slices-a-to-d.md (the Navigator chat's redesign, boards P5 and P6 on the page Testing Navigator); draw slice A with the product model block, then B, C and D, one ticket each. Draw is for the design, Go is for code (his word, 08:19).
- Drawn on Page 6, in Next on the Kanban (canvas 1796975202-b054):
  - DT370, slice A, Chef in the bottom menu (board Stories322): Today, Plan, Chef, Recipes, Explorer; one sheet Chef Mealan with five starts, Ask, Show me how; Go on and a dot for a plate left open; no round button. Release 0.4.3. It carries the product model block for all four: version 3.0, R10 (the Coach and the Chef), part 1, R8, R9 (the tag, eaten, the strip), the word Saved, the words to add. The model is written with the Go on this board, before any code.
    - 11 December, 09:16 to 09:31, his words: the slices stay in 0.4 (0.4.3 to 0.4.6, not 0.5); a planned meal never counts against the day, only intake does (a planned meal whose time passes waits for I ate it: DT371's open point 1 is settled); do not worry about the testers, changes are welcome. Added to DT370 with his Yes: a long press on Chef opens the Plate at once (AC10, DT370.6), and the sheet says once The Plate is here now, under A meal (AC11, DT370.7). The board is 8417 high, AC1 to AC12. Still no Go on DT370.
    - 11 December, 10:19 to 10:26: he asked what Go on could be instead, then for a take across the whole job. Agreed with his Yes: no line Go on. A plate left open shows as the dot on Chef and the tag Draft on the tile A meal, with the plate's name under it (DT370.4b, AC5, AC6, AC8); the sheet never grows. The model block's line for R9's strip says so, and the boards of DT371 and DT373 use the same words. Board 8457 high. Also said: Chef in the menu with the long press for the Plate is better than the Plate in the menu with the long press for the Chef, because a long press is hidden and the sheet is what people must discover; if nearly every tap on Chef is followed by A meal, swap them.
  - DT371, slice B, the Plate saves by itself (Stories323): no Save, no word about eating, the tag Draft or In Plan, the pencil as a sheet (a meal is the last tap), a passed meal eaten at its own time, the meal tapped again takes the plate out. Release 0.4.4, checks Full with an account in memory (it changes when a meal counts as eaten).
  - DT372, slice C, the empty Plate and the box Add foods (Stories324): the empty state with Photo of a meal or a pack and From my past meals, one box Add foods, See all foods in place, More on the row On your plate. Release 0.4.5.
    - 11 December, 10:14 to 10:19, his word on DT372.6b: such actions fit better where they are expected, below the plate and its list. Redrawn with his Yes: no More; under + Add foods stand Save it to My recipes (across, an outline button, never the filled one), then Group into parts and Empty plate side by side; shown only on a plate with foods. Board 7497 high. Open: the words Save it to My recipes or Make it a recipe. He also asked what Go on (DT370.4b) could be called instead: answered in the chat, waits for his choice.
    - 11 December, 10:33 to 10:34, his word: not buttons one next to the other; Group into parts closer to the food list, Empty plate below the food list, Save to My recipes after the steps; redraw and consider UX rules and good practice. Redrawn as DT372.6a to 6c, AC9 to AC11 (the ticket has AC1 to AC12): Group into parts on the row On your plate, from the second food on; Empty plate alone at the end of the card, under a line, quiet, asking in place; Save it to My recipes the last thing on the Plate, after the Steps card when there is one, an outline button; no filled button on the Plate. The 10:19 drawing above is replaced. Board 7906 high.
    - 11 December, 10:41 to 10:43, his word: Fit to my target belongs to the PD block; Group into parts belongs to the food list, so that once activated we see grouping and edit mode. Redrawn with his Yes: Group into parts is on the list's own row, Foods · 2, directly above the foods; tapped, that row becomes Parts with New part and Done (the grouping mode of 0.4.2, picture from the real app). Rows DT372.6 (Group into parts), DT372.7 (Empty plate), DT372.8 (Save it to My recipes after the steps). Board 10317 high. Before publishing canvas.json, read it from the page first: the page saved versions of its own between two of mine twice this morning.
    - 11 December, 12:19 and 15:24, his words: DT372.6b, there is a mess with the design; the clean grouping mode goes inside DT372. Drawn: DT372.6a to 6c (Group into parts; the mode with Parts, Done as a button in the same place, one line, one picker per food, the rest of the card hidden; the picker open with No part, the parts, New part… and Optional), DT372.7 (Done, the grouped list of 0.4.2 with the button Parts), DT372.8 (Empty plate), DT372.9 (Save it to My recipes after the steps). AC10 to AC13 are the grouping mode; the ticket has AC1 to AC16. The grouped list after Done (Change, Leave it out) stays as in 0.4.2. Board 11948 high.
    - 11 December, 15:54, his word on DT372.7b: again a mess with buttons, space wise, and one is a button, the other a link label. Redrawn: the head of a part has its name and its line across the width, then Change and Leave it out as two buttons of the same kind and size (AC13). Board 12054 high. Asked of him at 15:47, still open: keep the words Save it to My recipes (my advice), and the Go on DT370.
    - 11 December, 15:58, his words: Keep (the recipe button stays Save it to My recipes). For dt370. Change. Dt 372. Let's fix that now. Read as: the word Change on a part is fixed now, on DT372's board: it reads Change foods (Chef Mealan changes the foods of that part towards the target), and Back to the original becomes a button of the same kind (AC13). Board 12136 high. For dt370 was NOT read as a Go: the word Go was not in it, so he was asked again. No code.
    - 11 December, 16:21 to 16:57: he stopped the drawing (it is getting worse and worse; brainstorm here) and asked what the two buttons on a part are for. From the code: Change lets the AI replace the foods of one part towards the target; Leave it out takes a whole part off and remembers it (Put it back). His points: they sound like Swap and Remove on the swipe; a label must say what it is for and what happens after the tap; undo is done where the thing was done, the opposite way; new labels must not be invented without him. He does not know whether he ever takes a whole part off. Agreed and drawn (You can draw it as well): a part's head has no buttons; Change and Leave it out go; Fit to my target stays the one button for fitting; Optional in the picker keeps a food off the plate; a part left out in 0.4.2 keeps Put it back. Change foods, my label of 15:58, is withdrawn. AC13 says so; only picture DT372.7b changed. HE IS OVERWHELMED by the back and forth: brainstorm before drawing, one small change at a time, say exactly what changed and what did not, never rebuild a row from the ground up without asking.
    - 11 December, 17:01 to 17:02: he asked what the Parts button does in 7b. It opens the grouping mode again; the label did not say so. Proposed first, then drawn with his Exactly: on a plate with parts the button reads Edit parts (AC13). Only that label on DT372.7b changed.
  - DT373, slice D, Today clean (Stories325; F15, and F16's words built here): the day's numbers and today's meals; the rest with its subject. Release 0.4.6.
- Each board: the card (request, decision, Still to decide with proposals, metric), the flow as it is in 0.4.2, the new flows, the agreement (ACs, checks Full, must not change, design details). Pictures: real 0.4.2 pages with the change drawn in (design/boards/shotDT370.cjs to shotDT373.cjs, the Navigator's NAV and SHEET helpers of shotChef.cjs and shotAuto.cjs, branch nav-plate), and the Navigator's own P5 and P6 pictures by their asset url where they show the change. Generators: genNavTicket.py, genDT370.py to genDT373.py; ticketDT370.json to ticketDT373.json.
- Open with the Go: DT369 (F2) is answered by DT371's sheet and slice E; proposed withdrawn. F3 waits for his choice. F16 is built in DT373.
- Next: Coach Milan's Go on DT370 (the model 3.0 first), then the code of A, B, C, D in that order.

## Before that, 7 December 2026, 09:30 (finding F2 opened as DT369; waiting for the Go)

- Main is 0.4.2. The Navigator chat drew F2 (Project note claude/chef-mealan-navigator-to-build-f2.md; board F2, file NavF2.dc.html, canvas page Testing Navigator, x 0, y 15468). Coach Milan approved the way F2.2 on 7 December, 09:11.
- Opened: DT369 (the pencil sets the meal and only that; a tap on a meal folds the rows; What is it? and What kind of moment? move into one folded row, Taste and moment, under the foods), release 0.4.3, checks Full. Its agreement block is at the bottom of board F2 (design/boards/agreeNav.py, a general version of agreeF1.py; ticketDT369.json; board now h 5240).
- The F2 metric: taps to set Lunch and be back at the foods, 3 in 0.4.2, target 2; the foods' top (.plate-card .rows) moves 644 px while choosing and 656 px until ✕, target 289 and 4. meal-pencil.cjs measures both.
- Code today: src/screens/PlateMealLine.tsx (plateMealLine: the pencil, .meal-line-open, .meal-line-ask with the two questions); JourneyScreen.tsx setMealFromLine, liveTap, liveAsk (the meal holds a dish: Replace it or Add a dish, AC5), lineOpen.
- Next: on the Go, DT369 on branch pm403.

## Before that, 6 December 2026, 16:05 (DT368 merged as 0.4.2 at 15:15; the full run of the day passed; next DT366)

- DT368 is merged into main as 0.4.2 (merge 7eb49aa743, tag v0.4.2 local, branch pm402 pushed). Go 13:08 with DT367. Finding F1 is built both ways; the Navigator chat counts the taps on Preview and closes F1 in its findings note.
- Code: JourneyScreen.tsx, by the hooks of DT367: picks (food ids in tick order), holdT, heldAt, downAt. holdProps on + Add (pointer down starts 500 ms, up, leave or cancel stops; context menu prevented); afterHold drops the click of the press that started the hold. In the selection a row not on the plate has .pick-box (role checkbox), the line .pick-line above the rows, .pick-bar (Cancel, Add N foods) after them; addPicks adds in tick order and keeps the last row in place. canned.pickToggle. CSS at the end of index.css.
- Words: plate.addNFoods, plate.nTicked, plate.tickThenAdd, plate.tickTheFoodsToAdd, plate.tickFood. Srpski confirmed by Claude, German Beta.
- Checks Middle, as agreed: 862 unit tests (src/dt368.test.ts), the build, 75 walkthroughs (every walkthrough of the Plate's add block, select-foods, deutsch, built), all pass; QA run docs/qa/runs/0.4.2.json marked reduced with the reason. New walkthrough tests/flows/select-foods.cjs (PORT 3640; AC1 to AC8; a hold by mouse and by touch through the browser's input).
- The full run of the day (Coach Milan 15:23, "Yes. Run it."): 266 of 266 on 0.4.2; docs/qa/runs/0.4.2.json is now that full run, not the reduced one. no-tester-names failed once inside it and passed alone after: scripts/flows-page.cjs builds the Walkthroughs page from the newest run record, and while that was the reduced record (75 walkthroughs) the invented example names it looks for were not in it. Its check that no tester is named passed both times. After a reduced release, rerun no-tester-names once a full record is written.
- Coach Milan asked 14:40 how the nine foods are chosen: macroPicks in src/quick.ts, three per macro (protein, carbs, fat by energy share), favourites, then most eaten in 42 days, then the library's order newest first; ingredients and foods not sold here left out. Not part of F1.
- Next (Coach Milan 16:07: "we are in the UX findings fix"): the Navigator findings of scenario 1, one by one in the order of the flow. F2 is next (step 3: the pencil sets the meal, and the page grows from 1,287 to 2,324 px). The Navigator chat draws its board with a metric; the build chat opens the ticket on his word. DT366 waits until the findings are done.

## Before that, 6 December 2026, 14:25 (DT367 merged as 0.4.1; next DT368 as 0.4.2)

- DT367 is merged into main as 0.4.1 (merge b2665ebf2a, tag v0.4.1 local, branch pm401 pushed). Go 13:08 ("Yes. Go.") for DT367 and DT368 with their checks.
- Code: JourneyScreen.tsx. listBlock always shows the nine (macro) when the search is empty; the row has data-food; ✓ On plate is a button (aria plate.takeOffPlate) calling takeOff (canned.lastOnPlate, the one added last); + Add calls addFromList (moreOpen true, then p.add). keepRow and a useLayoutEffect on the plate's count scroll the page so the row tapped stays in place. The hooks stand by moreOpen, above the early return of Chef Mealan's ideas (a first try put them below it and the ideas crashed; found by the first full run, fixed before the second).
- Words: plate.takeOffPlate (Take {name} off the plate). Srpski confirmed by Claude, German Beta.
- Checks Full: 861 unit tests (src/dt367.test.ts), the build, 265 of 265 walkthroughs (QA run docs/qa/runs/0.4.1.json; plate-landing and plate-parts reran with MERGE=1 after their change). New walkthrough tests/flows/next-food.cjs (PORT 3639; AC1 to AC8; the F1 metric: Skyr, Oats, Nutella in 3 taps, fails above). Changed: plate-landing (✕ folds before DT308.7's folded checks; the open block shows the nine), plate-parts (the open block after + Add).
- Next: DT368 as 0.4.2 on pm402, checks Middle.

## Before that, 6 December 2026, 13:10 (finding F1 opened as DT367 and DT368; waiting for the Go)

- Main is 0.4.0 (403bf98fe6), no code since. The Navigator chat found F1 in scenario 1 (Project note claude/chef-mealan-navigator-to-build-f1.md; board F1, file NavF1.dc.html, canvas page Testing Navigator, x 0, y 7791). Coach Milan approved both ways as drawn, 12:53 and 12:58; the coding steps and the releases are the build chat's.
- Opened: DT367 (way 1, the list stays after + Add, 0.4.1, checks Full) and DT368 (way 2, a hold on + Add selects, 0.4.2, checks Middle). Both state next, before DT366. Their agreement blocks are at the bottom of board F1 (design/boards/agreeF1.py adds them to the board as published; ticketDT367.json, ticketDT368.json; board now h 7557, canvas 1796558761-7cf5). Kanban cards say Board: F1 (genKanban reads boardName).
- The F1 metric: taps for Skyr, Oats and Nutella from an empty plate. 0.4.0: 7 and typing twice. DT367: 3, no typing (next-food.cjs fails above 3). DT368: a hold and 3 taps (select-foods.cjs).
- Code today: src/screens/JourneyScreen.tsx, listBlock, .from-list, .add-more, .add-more-open, moreOpen; ✓ On plate is the disabled pill-done. The Navigator chat's scripts are on branch nav-f1 (shotF1.cjs, genF1.py); a rerun of genF1.py drops the agreement blocks, so agreeF1.py runs after it.
- Next: on the Go, DT367 on branch pm401, then DT368 on pm402, then DT366.

## Before that, 4 December 2026, 21:30 (DT363 merged as 0.4.0; the series ends; next DT366)

- DT363 is merged into main as 0.4.0 (merge bc491240cf, tag v0.4.0 local, branch pm400 pushed). Go 19:10 ("Dt363. Go"). Product model 2.0 applied at its start (R8: a recipe can start empty; + Add a recipe and a long press on Recipes), also in the Project note claude/chef-mealan-product-model.md. Coach Milan 13:28: 0.4.0 because it brings the new core of the Plate and Recipe builder.
- Code: src/components/RecipeAddMenu.tsx (New recipe, Screenshot, Link; under the row or above the Recipes icon). src/components/RecipeBar.tsx rewritten: the search full width, the filter icon (.rb-filter-icon, its label says how many are on, Made by included), one panel (#rb-filters): Source (.rb-source), Sort (.rb-sort), Kitchen, Meal, PD, For me; + Add a recipe (.rb-add) under the search when the panel is closed. src/screens/RecipesScreen.tsx: one list (section.rc-group.rc-one), list = all | mine | others | meals (?list= kept), dishes of My meals as rows; in All a dish with a recipe is left out; My meals keeps every dish, sorted Most made. App.tsx: the long press on Recipes (500 ms, data-nav on the nav buttons), startRecipe; New recipe = openBuilder(empty, door "new"). JourneyScreen: the empty template (Name your recipe, Foods, Search a food to add, Save waits for a name and a food). myMeals.recipeOfDish also finds a recipe by the meal's id or name, as PastMeal.recipeOfEaten does.
- Words: 14 new screen lines (recipes.newRecipe, recipes.addScreenshot, recipes.addLink, plate.arrNewRecipe, recipe.nameYourRecipe, plate.doorNew, plate.foods, plate.searchAFoodToAdd, plate.saveWaitsNameFood, recipebar.searchRecipesAndMeals, recipebar.sortAndFilters, recipebar.sortAndFiltersN, rf.source, rf.sourceAll). Srpski confirmed by Claude, German Beta.
- Checks Full: 860 unit tests (src/dt363.test.ts, 3, with an account in memory and a second phone), the build, 264 of 264 walkthroughs (QA run docs/qa/runs/0.4.0.json; covers-and-members and recipes-one reran alone with MERGE=1, built and deutsch after the last built facts). New walkthrough tests/flows/recipes-one.cjs (PORT 3638; AC1 to AC8, 390 and 360 px). New helper tests/flows/source.cjs (the filter panel). 13 walkthroughs moved off the list chips, the Sort and Filters chips and the count line, each marked "changed by DT363 (0.4.0)".
- Found and fixed on the way: the search's clear button sat under the filter icon (could not be tapped); the Served group had moved below the list (back above, as DT268); a dish cooked from a recipe showed next to that recipe in All (the cook keeps no recipeId; found by name now).
- Language tables: release-pack.json of 0.4.0 in both (Srpski 1796416044-a4ce, Deutsch 1796416046-f799), app-sr.json in Srpski. Kanban published (canvas 1796416042-6896).
- Not changed: Edit recipe and Write my own still open the recipe page's edit (DT366). B164's Show all from members is gone with the groups. back.ts drops ?made= from the address on load (older than DT363; the filter stays for that load).
- Not shown by the checks: whether people find the long press on Recipes; the filter icon's count read aloud by a screen reader in Srpski and German.
- Next: DT366 (DT83's swap on the Plate, then the recipe page's edit retires).

## Before that, 4 December 2026, 19:10 (DT364 B merged as 0.3.219; next DT363 as 0.4.0)

- DT364 B is merged into main as 0.3.219 (merge ceb40d1812, tag v0.3.219 local, branch pm219 pushed). Go 15:24 ("Next. Go"). Product model 1.9 applied at its start (the Plate, Recipe builder, R6, R9), also in the Project note claude/chef-mealan-product-model.md.
- Coach Milan 18:16 (AskUserQuestion): keep the recipe page's edit mode for now. Edit recipe and Write my own on a recipe's page still open the page's edit; DT83's swap (journey invariant, recipe-swap.cjs) lives there. New ticket DT366 moves it onto the Plate, then retires the page's edit (DT364 AC7's Edit recipe door). The model says so in the Recipe builder line and the log.
- Code: src/plateRecipe.ts (Builder and doors; syncDraft, bindMine, saveToMine, updateMine, saveAsNewOne, plateOfRecipe, newPlateParts, withBase, eachPortion, autoTitleOf). PilotState: steps, makes, platePhoto, builder, draftId; Meal.draft; oldPlate.back keeps the recipe parts for Undo. App.tsx: the effect that keeps the draft and lets a new plate go of its recipe parts; openBuilder (a plate with foods asks first, only Start a new plate, PlateAsk.only); the Plate does not round counted foods while builder is set; saveCardAsRecipe carries no Draft. JourneyScreen: stepsOn (steps and no dish of a recipe), plateSteps and state.steps kept in step (steps for other foods are not taken, 0.3.69), Makes row and Each serving, the steps editor (StepsEditor) in the Steps card for a recipe, the recipe end (Save to My recipes, Prepare it ›; Saved in My recipes with Open it in My recipes; changed: Update my recipe, Save as a new one, Prepare it ›; Update asks B160 about recent meals), the door line under the name, the plate's photo row (PhotoAdd or PhotoShown, class plate-own-photo), no oil warning, no portion lines and per-serving big plate with steps, no dish row for a builder plate. RecipesScreen: the draft's card (Draft tag top right, its line, opens the Plate); Prep steps opens the Plate (a dish with a draft opens its draft); the dish's builder page is gone. PastMeal: a meal cooked from a draft, Yes, save it takes Draft off it (with the cooked meal's kitchen, maker, herbs); a draft of the same name goes once the dish is kept. Drafts left out of: the count the coach sees, Chef Mealan's picks, Plan's picks, the out screen, ShortHelp, a dish's recipe (myMeals).
- Words: 20 new screen lines; the recipe's unit says servings (N17), so Makes [ ] servings and Each serving (the board drew portions). Srpski confirmed by Claude, German Beta. plate.writeTheFirstStep, plate.writeStepN and plate.addAStep are in the tables but not used (the steps editor has its own).
- Checks Full: 857 unit tests (src/dt364.test.ts, 7, with an account in memory and a second phone), the build, 263 of 263 walkthroughs (QA run docs/qa/runs/0.3.219.json; busy-times and scan-while-cooking reran alone, and the 12 walkthroughs of the Plate's steps after the 0.3.69 fix). New walkthrough tests/flows/plate-recipe.cjs (PORT 3637; AC2, AC4 to AC7, AC10, AC13 with the app opened again after each write, AC14 Srpski and German at 360 px; SHOTS=<dir>). Rewritten: my-meals (Prep steps on the Plate), one-cook, cook-moves, chef-dinner (steps in the editor, the draft). German sweep: deutsch.cjs and plate-recipe AC14.
- Language tables: release-pack.json of 0.3.219 in both, app-sr.json in Srpski. Kanban published (canvas 1796407721-342c). The board DT364 is not redrawn: the Edit recipe door it draws (DT364.4) waits for DT366.
- Not shown by the checks: a cook with a draft on another phone at the same time; old recipes with a unit other than portions edited on the Plate (the unit is not editable there); whether people find Steps as the way to a recipe.
- Next: DT363 as 0.4.0 (R8 applied at its start), with New recipe (DT364 AC8) as its door to the Plate. Then DT366.

## Before that, 4 December 2026, 15:45 (DT364 A merged as 0.3.218; next DT364 B, then DT363 as 0.4.0)

- DT364 A is merged into main as 0.3.218 (merge f58c649210, tag v0.3.218 local, branch pm218 pushed). Go 14:07 ("Next. Go"). No stored data changes.
- Code: src/App.tsx (the title line's goal button .ref is gone; View as stays for a coach; the menu button keeps the right corner), src/screens/MenuScreen.tsx (.menu-ref, Your daily reference under Me, opens GoalsEditor), src/screens/PlateMealLine.tsx (unset: .meal-line-unset Choose a meal and a day and .meal-line-none Nothing counts until you choose.; for-say ends with A tap on the chosen meal again takes it off.), src/screens/PlateCalendar.tsx (the row No meal selected is gone; the chosen row's name is a button .pcal-off, aria Take {meal} off; a tap on the chosen row takes it off), src/components/PdCard.tsx (prop empty: the grey card .pd-empty with dashes, .pd-empty-go and .pd-empty-letters; the line is always .pd-line.pd-short under the columns), src/screens/JourneyScreen.tsx (an empty plate shows the grey card; its line opens the food search and focuses it; the card's title On your plate always shows; .plate-empty-pic is gone), src/screens/HomeScreen.tsx (the draft's Open line says Finish it ›), src/index.css.
- Words: six new screen lines (plate.chooseMealAndDay, plate.nothingCountsUntil, plate.tapAgainToTakeOff, plate.takeOff, plate.addAFoodToSee, open.finishIt) in English, Srpski confirmed by Claude (Izaberi obrok i dan), German Beta (Mahlzeit und Tag wählen). Both language tables have release-pack.json of 0.3.218, the Srpski one app-sr.json too.
- Canvas: Kanban published (version 1796394155-da6e). The board DT364 is not marked built: A is built, B is next.
- Checks Middle: 850 unit tests, the build, 262 of 262 walkthroughs (41 minutes; how-to, language, meal-from-empty-plate and recipe-centre still checked the old look, fixed and rerun alone with MERGE=1: passed). New walkthrough tests/flows/plate-look.cjs (PORT 3636; AC1 to AC7, Srpski and German at 360 px, 12 px from the edges). The German sweep: deutsch.cjs and the 360 px checks of plate-look. 31 walkthroughs follow the new look; tests/flows/just-looking.cjs taps .pcal-off when a meal is set. QA run docs/qa/runs/0.3.218.json.
- With foods on the plate the sheet shows the live line (B177), not the help line; the help line A tap on the chosen meal again takes it off. shows only where the for-say shows (a photo's plate).
- Not shown by the checks: how the grey card reads on a real phone in sunlight; a coach's View as next to the menu at 360 px in German.
- Next: DT364 B (0.3.219, checks Full): the Plate builds recipes; the product model's new lines are applied at its start. Then DT363 as 0.4.0 (R8 applied at its start).

## Before that, 4 December 2026, 14:20 (DT365 merged as 0.3.217; next DT364 A; the series ends with 0.4.0)

- DT365 is merged into main as 0.3.217 (merge 48627c376e, tag v0.3.217 local, branch pm217-dt365 pushed). D15 is in docs/rules/design.md. src/components/Photo.tsx: PhotoAdd (the 48 row, camera and Add a photo centred) and PhotoShown (4:3, cover, corners 20). RecipePage: the empty hero is PhotoAdd; with no photo the thumbs row (Add tile) and the hint line are gone. PastMeal: the photo is PhotoShown (img keeps class pm-photo). CSS: .photo-add-row, .photo-shown, .past-meal .pm-photo 4:3, .recipe-tile-blank 150. Colours from the tokens (foundations.cjs): border var(--line), fill var(--tint).
- Checks Middle: 850 unit tests, the build, 261 of 261 walkthroughs (built.cjs failed in the full run only because built facts were refreshed after the build; rebuilt and rerun alone with MERGE=1: passed). No new words, so no German sweep. QA run docs/qa/runs/0.3.217.json.
- Not changed: a dish with no photo still shows its "No photo" box (PastMeal .pm-nophoto): it has no way to take one yet; the AI picture card on a recipe page (AI on) stays the place to add a photo there.
- Coach Milan 13:28: the series ends with 0.4.0: 0.3.218 DT364 A, 0.3.219 DT364 B, then DT363 as 0.4.0 (the new core of the Plate and Recipe builder).
- Next: DT364 A (0.3.218).

## Before that, 4 December 2026, 13:10 (Go 13:03: the check's fixes on the boards; releases DT365, DT364 A, DT364 B, DT363), still true where not changed

- Coach Milan 12:59: double check scope and breakage before the code; plan the releases. Found: (1) the title line's Maintain · PD is the only door to Your daily reference (GoalsEditor, setGoalsOpen); (2) with No meal selected gone, no way to take a meal off; (3) in one list a dish saved as a recipe would show twice; (4) drafts must stay private; (5) Today's Open line says Go on ›. 13:03: "Yes. Go".
- On the boards (canvas 1796385977-0867): DT364 rows 8 to 10 (8 Your daily reference in the menu under Me; 9 the chosen meal tapped again is taken off; 10 Today: Finish it ›), Proposed 11 to 14, AC1 to AC14, Checks split into DT364 A and B. DT363: Proposed 1 and AC1 with the once-only rule; built as 0.3.220.
- Release order agreed: 0.3.217 DT365 (D15, Middle); 0.3.218 DT364 A (the Plate's look, no stored data, Middle); 0.3.219 DT364 B (the Plate builds recipes, Full, product model lines at its start); 0.3.220 DT363 (Recipes, R8 at its start). Each in three languages, the full walkthrough run, a merge report.
- Next: DT365 code, D15 into docs/rules/design.md.

## Before that, 4 December 2026, 12:58 (DT364: the CTA centred inside the grey card; the letters as dashes; a fit check), still true

- Coach Milan 12:55: the CTA in the grey PD card touched the card's edge (my nowrap, unchecked); no invented numbers means no invented letters either. Fixed: the CTA centred, it wraps, 45 px from each edge at 390 and 46 at 360; the four letters are dashes. 6c, 6e and DT363 2c redrawn (canvas 1796385399-7052).
- New board rule in docs/ticket-form.md (part 3): every word drawn into a screen is checked at 390 and 360 px before publishing, centred where the rule says, 12 px or more from its box's edges. FIT in shotDT364.cjs does it.

## Before that, 4 December 2026, 12:52 (DT364: the empty PD card complete in grey; On your plate and Meal and day always there), still true

- Coach Milan 12:46 to 12:47: the empty card either a plain label with the CTA, or greyed but complete; the box's title always there; no popping in and out. Chosen: greyed and complete. DT364 6c, 6e (Stories320, h 6764; canvas 1796384963-ed60): Meal and day, the title On your plate and the PD card complete in grey (PD and a dash, This plate, Energy, Weight, Protein as dashes, the letters row in grey; + Add a food to see its PD and numbers in the sentence's place). 6d: same places, colour and values only; Fit to my target and the plate's tools come under the card. The lead line is the same on 6c, 6d, 6e. Proposed 10 and AC9 rewritten. DT363 2c the same screen.

## Before that, 4 December 2026, 12:25 (DT364: the plain PD card on an empty plate), superseded where it differs

- Coach Milan 12:15 to 12:19: on an empty plate, a plain placeholder in the PD card's place that invites to add a food, then the coloured card; back when the last food goes. Yes, draw.
- DT364 (Stories320, y 217891, w 3680, h 6745; canvas 1796383400-a533): row 6 is now five screens: 6a Recipes top, 6b the menu, 6c New recipe empty with the plain card (dashed, 236 high, corners 20, PD and numbers as dashes, Add a food to see its PD and numbers, a tap goes to the search), 6d Skyr added: the card in colour, nothing moves, Meal and day comes; 6e the last food removed: plain again, name, photo row, Makes and steps kept, Save off. Proposed 10, AC9 The empty plate, a design detail: PdCard's empty state (D14). The board is 9 columns wide now; the story card is 520 wide (SX 580).
- DT363 2c is the same empty screen (63-5a = n6b).
- shotDT364.cjs: pdSize, PDEMPTY, EMPTYRB, run n6x (n6b, n6d, n6e).

## Before that, 4 December 2026, 12:12 (DT363 redrawn: Recipes one list, full width search, Source in Filters, + Add a recipe row), still true

- Coach Milan 11:59 to 12:06: the three chips pre-filter the search; option 1 chosen: one list, everything by default, Source in Filters. + Add stays in the screen (the title line keeps its job), its own row under the search, the look of Add a photo, not fixed (the long press on Recipes reaches it from anywhere). Then: Draw it.
- DT363 (Stories319, h 5793; canvas 1796382565-d85d): 2a one list (a meal card among the recipes), search full width without its card, + Add a recipe row; 2b the menu under the row; 2c empty Recipe builder; 3 the long press; 4 new: Source in Filters (4a the filter icon, 4b the panel: Source All 5, My recipes 2, Others 0, My meals 3; Sort Newest, Most made; then the groups of now). AC1 to AC8. DT364 n6a, n6m, n7a use the same top.
- shotDT364.cjs: TOP2 (one list, search, add row, panel with Source), mealTile; ADDMENU centred under the row.
- All three boards wait for his look; then a Go on DT365 first.

## Before that, 4 December 2026, 11:52 (D15 by state: no photo one row, a photo 4:3, on every screen), still true

- Coach Milan 11:45: state 1 no photo, state 2 a photo, as the rule; Yes, redraw. DT365 (Stories321, h 4537): 2a a recipe's page with no photo shows the row 48 high (no tall block, no Add tile); 2d the same row on the Plate; spec block State 2 and State 1; Proposed 4, D15 text, AC3 by state. DT364 (Stories320, h 7878): 4a Lazy Burek's page with the row, so 4a and 4b match. Cards stay 150 high. Canvas 1796381290-0892.
- All three wait for his look; then a Go on DT365 (code, its own release first), then on the package.

## Before that, 4 December 2026, 11:45 (Add a photo centred; the Plate's row really 48 high; 4a to 4b size change asked), still true

- Coach Milan 11:38: DT364 4a to 4b changes the Add a photo's size (4:3 box on the recipe page, the row on the Plate); Add a photo should be centred on all screens. Centred on DT364, DT365 (spec and d2d) and DT363. Found while doing it: the app's button rule gave the Plate's row a min-height of 96, so the drawings showed it 96 high; now 48 (min-height 48). Canvas 1796380951-3c9a. The 4a to 4b question is answered in chat with a proposal; waiting for his answer.

## Before that, 4 December 2026, 11:10 (DT363 and DT364 follow D15; order agreed: DT365 first as its own release), still true

- Coach Milan 11:00 to 11:03: "D15. Great." Asked what Go means: D15 needs code in three places (dish page photo 4:3, cards 150, recipe page's Add tile gone while empty). He chose: DT365 its own small release first, then the DT363 and DT364 package. "First draw so we are aligned on the design. Then coding is easy." No Go yet on any of the three.
- Redrawn to D15 (canvas 1796378763-a14e): DT364 (Stories320, y 216841, h 7797): Plate photo 4:3 corners 20 or the 48 row with the app's camera icon; 4a no Add tile; 5a dish photo 4:3; cards 150 on n6a, n6m, n7a. DT363 (Stories319, h 4917): q2a, q2b cards 150. DT365 (Stories321, y 224758, h 4253).
- shotDT364.cjs: PHOTO (D15), CARDS, D15PAGE; n4 and n5 runs make n4a and n5a again.
- Next: his look at all three, then a Go on DT365 (code), then on the package.

## Before that, 4 December 2026, 11:00 (DT365 redrawn: the 4:3 box on recipe and dish pages, the slim row on the Plate only), still true

- Coach Milan 10:56: Draw so I can see it. DT365 (Stories321, h 4253; canvas 1796378284-68e7): 2a, a recipe's page with no photo, shows the same 4:3 box empty (dashed, corners 20, camera, Add a photo; no Add tile); the 48 high row is for the Plate only, until there is a photo. The spec block shows both. D15's proposed text, AC3 and Proposed 4 say so.
- Waits for his look and Go; then DT363 and DT364 follow D15.

## Before that, 4 December 2026, 10:52 (DT365: the app's line icons; the empty photo's height asked), still true

- Coach Milan 10:47: "I agree" (not read as a Go: he asked a question in the same message). The plate emoji on DT365's card spec was not the app's style: replaced by the app's Lucide icons (utensils, camera) on the spec and on d2a, d2d (canvas 1796377745-4048). Asked: is the 48 high Add a photo right for the page and the whole experience? Answered with options; waiting for his choice.

## Before that, 4 December 2026, 10:42 (DT365 drawn: D15, one photo rule for the design system), still true

- Coach Milan 10:25: is the Add a photo aligned across screens in place and shape, and are the photo's sizes in the design system? Measured in main 0.3.216: recipe page empty 354 × 266 4:3 dashed corners 20 plus a 72 × 72 Add tile corners 14; dish page 320 × 320 square fitted inside corners 14; My meals card 352 × 150; empty card 90; end of cooking up to 260, corners 16; the Plate none. docs/rules/design.md has no photo rule. 10:34: Draw it so I can see it and judge it.
- DT365 (new ticket, backlog state now, board Stories321, Page 6, y 224618, h 3845; canvas 1796377207-0011): row 1 main with sizes written on the pictures; row 2 the same places by D15 (the photo first under the title and its line; with a photo full width 4:3 filled corners 20; with none one row 48 high dashed corners 14 Add a photo; cards 150 high with or without a photo); a block with the component drawn to size. Proposed D15 text on the board (Design rules: proposed change); docs/rules/design.md changes only at Go. Checks Middle.
- Files: design/boards/genDT365.py (uses genDT364's drawing helpers), ticketDT365.json, heightsDT365.json, assetsDT365.json; pictures d1a to d2g from shotDT364.cjs runs d1, d2 (helper TAG writes the size on the picture).
- DT363 and DT364 still draw their photos as at 10:10; once D15 is agreed they follow it.
- All three wait for his look, then Go. No code before.

## Before that, 4 December 2026, 10:10 (DT363 compact top with + Add; DT364 photo as on a recipe, PD card whole, Draft in the corner), still true

- Coach Milan 09:56 to 09:58: the photo square took the title's space, place it as on the recipe page (1a); the PD card always says the same, portion numbers elsewhere; fix the PD line in this package (yes); too much above the fold in My recipes; Draft in the card's corner and one destination. Then: Yes, and draw DT363's new top in DT364 too.
- DT364 (Stories320, y 216761, h 7737; canvas 1796375095-a587): the photo under the name and its line, across the page (with a photo) or one slim row Add a photo; the PD card always the whole plate, its sentence on one line across the card; Each portion: ... under Makes in the Steps card; 7a: Draft in the top right corner of the card's picture, line 4 foods, 3 steps · Finish it on the Plate, the whole card opens it on the Plate (no button); 6 now n6a top with + Add, n6m the menu, n6b New recipe. AC1 to AC11.
- DT363 (Stories319, h 4837): the top of My recipes is one row under the lists: the search (sort and filters inside) and + Add; no count, no Add a recipe card, no What I kept line. + Add opens the three tiles in a small menu. Rows: 2 (q2a, q2b, 63-5a = n6b), 3 the long press (q3a). AC1 and AC2 rewritten.
- shotDT364.cjs: PHOTO (full width), PDL, TOPR, ADDMENU, DRAFTCARD, STEPS2 each; runs n2 to n7, q3. DT363 pictures q2a, q2b, q3a are copied into rs363.
- Both wait for his look, then Go. No model change, no code before. pm217 still parked.

## Before that, 4 December 2026, 09:45 (DT364 redrawn: taps in orange, effects in blue, photo square, New recipe for recipe building), superseded where it differs

- Coach Milan 09:31 on Stories320: the tapped place and the tap's effect were outlined wrong; Maintain · PD still in a title line (7a); Go on › unclear; no tap shown on Edit recipe (4a); no photo on 4b and 5b though the recipe and the dish have one; 6b must meet the UX of building a recipe. He also asked if the PD card's line "High, above your plan" breaking over two lines is new: it is from before, main 0.3.216 does it too.
- Redrawn (Stories320, h 7025; next board at y 223222; canvas 1796373713-f09d). New pictures n2a to n7b from shotDT364.cjs runs n2 to n7 (helpers TAPS/tapOn, PHOTO, SAY, UNSET2, STEPS2; open() takes plate "meal:<title>"; a "Not now" goal screen is closed). 4a is Lazy Burek's page cut between its photo and Edit recipe (n4a.png joined in python from n4a-full.png). 4b is Lazy Burek on the Plate, 5b Skyr oats with its photo. 6b New recipe: photo square and Name your recipe, Foods with search and three foods, Steps with Makes and the first step, Save off until a name and a food; no PD card and no Meal and day until the first food. 7a: Finish recipe ›. Rows 2, 3, 7 then 4, 5, 6. AC1 to AC11.
- Rule written in docs/ticket-form.md (part 3): orange on the tapped place, blue only for what the tap did.
- dist was rebuilt from main (it was a 3 December build).
- DT363 (Stories319): 2b is now n6b.
- Both boards wait for his look, then Go. No model change, no code before. pm217 still parked.

## Before that, 4 December 2026, 09:20 (DT364: PD card as it is, menu top right; photo question), superseded where it differs

- Coach Milan 09:13: the PD card design was broken, with mess added for no reason; the menu floated instead of staying top right. Fixed on Stories320 (h 6237; canvas 1796372160-af8d): no Plan line, no One portion line; with Makes 4 only the card's label reads One portion of 4 and its three numbers are one portion's. NOREF now keeps the menu at the right. AC1 to AC9.
- He asked where a photo or video of the meal goes: there is no placeholder on the Plate today (a photo joins only as Chef Mealan's line after a scan, or at the end of cooking). Asked him, not drawn yet.
- Everything else as at 15:12 below.

## Before that, 3 December 2026, 15:12 (DT364 redrawn: the Plate grows by what is added), still true where not changed above

- Coach Milan 15:01 to 15:05: a food on the Plate, then a meal, then a recipe with steps; simplify, the Plate page became complex. Then: Yes, draw it.
- DT364 redrawn (Stories320, y 216197, w 2800, h 6116; next board at y 222313; canvas 1796307087-adcc): no tabs, no switch, no menu. Foods: the row reads Choose a meal and a day, Nothing counts until you choose. A meal: meal and day chosen; the sheet holds days and meals only. A recipe: steps written; Makes [ ] portions at the top of the Steps card; PD card says Whole recipe, 4 portions and one portion's numbers; the meal's helpers judge one portion; the end under the Steps card is Save to My recipes and Prepare it ›. Maintain · PD in the PD card. Drafts in My recipes with Go on ›. Doors open the Plate with the Steps card open. Rows 2 foods then a meal, 3 steps make a recipe, 7 draft, 4 Edit recipe, 5 Prep steps, 6 New recipe. AC1 to AC10.
- Open question in Found while drawing: with steps and a meal chosen, the meal I log is one portion of the recipe.
- DT363 (Stories319) follows: 2b is the empty Plate with its Steps card open.
- shotDT364.cjs: STEPS, LOOK, NOREF, CUT; runs 64-13 (Dinner chosen), 64-14 (Prep steps). TABS and TITLE stay unused.
- Both wait for his look, then Go. No model change, no code before. pm217 still parked.

## Before that, 3 December 2026, 11:55 (DT364 redrawn: tabs Meal, Just looking, Recipe under the Plate's title), superseded where it differs

- Coach Milan 11:50 to 11:51: no drop-down at the title; Maintain · PD can leave the title line. Then: Draw it.
- DT364 redrawn (Stories320, y 216197, h 7958; next board at y 224275; canvas 1796295283-dbb0): three tabs under the Plate's title, in the header, full width: Meal, Just looking, Recipe. In the title line itself they pushed the menu off at 390 px, so they take a slim line of their own; they fit at 360 px in English, Srpski and German. Recipe: the title reads Recipe builder. Maintain · PD goes into the PD card as Plan: Maintain · PD 4.8 today (not with Recipe); other tabs keep it as now. Rows: 2 tabs and Recipe, 3 Just looking, 4 Meal and day, 5 Edit recipe, 6 Prep steps, 7 New recipe, 8 draft in My recipes. AC1 to AC13.
- Open question in Found while drawing: a Meal with no meal chosen counts nothing, as Just looking does.
- DT363 (Stories319) follows: 2b is the empty Recipe builder with the tabs.
- Both wait for his look, then Go. No model change, no code before. pm217 still parked.

## Before that, 3 December 2026, 11:35 (DT364 redrawn: what the plate is for, chosen at the Plate's title), superseded where it differs

- Coach Milan 10:59 to 11:31: A recipe was plain, not a call to act, and sat in the wrong place: Meal and day answers when; a recipe and No meal selected answer what the plate is for. Then: Draw it.
- DT364 redrawn (Stories320, y 216197, h 7905; next board at y 224222; canvas 1796294096-ea6b): a tap on the title Plate ▾ opens What is this plate for?: Meal, Just looking, Recipe builder, and X. The title shows the choice; the Plate tab keeps its name. Meal: Meal and day's sheet holds days and meals only; with none chosen the row reads Choose a meal and a day. Just looking: a line Nothing counts. You are just looking. in place of the row. Recipe builder: the row reads Makes [4] portions (no pencil); the rest as at 10:16. Drafts in My recipes with Go on › as at 10:16. Rows DT364.2 to DT364.8, AC1 to AC12. Proposed model lines: what a plate is for (No meal selected becomes Just looking), Recipe builder, R6, R9.
- Open question in Found while drawing: a Meal with no meal chosen counts nothing, as Just looking does.
- DT363 (Stories319, h 4273) follows: 2b is the empty Recipe builder as drawn now.
- Both wait for his look, then Go. No model change, no code before. pm217 still parked.

## Before that, 3 December 2026, 10:16 (DT364 redrawn: A recipe in Meal and day, drafts in My recipes; DT363 follows), superseded where it differs

- Coach Milan 10:06 to 10:08: no more blocks that push the main content down; the title Plate reads Recipe builder; drafted recipes kept in My recipes. DT364 redrawn (Stories320, y 216197, h 6496; next board at y 222693; canvas 1796289377-aaad): no switch. Meal and day's pencil gets A recipe under No meal selected. Chosen: the title reads Recipe builder (the Plate tab keeps its name), the row reads Recipe, Makes [4] portions, The whole recipe with one portion's numbers, the meal's helpers off, the Steps card always, Save to My recipes or Update my recipe and Save as a new one. A recipe not saved waits in My recipes marked Draft, with Go on ›. Doors: New recipe, Prep steps, Edit recipe, Go on ›. Proposed model lines: Recipe builder, R6, R9 (Draft in My recipes). AC1 to AC10.
- DT363 follows (Stories319, y 211804, h 4273): 2b is the new empty Recipe builder; Cancel gone, a new recipe with a food waits as a Draft; R8's new text says so.
- Pictures: design/boards/shotDT364.cjs runs 64-8 (the pencil sheet) and 64-9 (a draft in My recipes).
- Both wait for his look, then Go. No model change, no code before. pm217 still parked.

## Before that, 3 December 2026, 09:55 (DT364 redrawn: Recipe builder a switch on the Plate; B181 recorded), superseded where it differs

- Coach Milan 09:42 to 09:49: keep the Plate as the Recipe builder, made visible; Recipe builder as an option, no extra logic. DT364 redrawn (Stories320, y 216136, h 5920; next board at y 222056; canvas 1796287931-1c00): a switch Recipe builder under the plate's name; on, the same plate as a recipe (The whole recipe, Makes [4] portions on one line, one portion's numbers, no Meal and day, meal helpers off, Steps card always, Save to My recipes, or Update my recipe and Save as a new one for a recipe of mine, R4); the bar keeps Draft or Saved (R9). Doors: New recipe, Prep steps, Edit recipe open the Plate with it on; a plate with foods asks first, as a recipe onto the Plate does (B146). One plate, no copy. Proposed model: the word Recipe builder, and a line added to R6. AC1 to AC9.
- DT363's 2b is the empty Plate with Recipe builder on.
- B181 recorded (next): the Plate's list of foods hides behind + Add more after the first food (moreOpen starts false); proposed: it stays open until X. Not drawn.
- Both DT363 and DT364 wait for his look, then Go. pm217 still parked.

## Before that, 3 December 2026, 09:15 (DT363 and DT364 drawn as one package; DT363 code parked on pm217), superseded where it differs

- Coach Milan 09:03: he wanted the drawings to contemplate, not a build; DT364 as a package with DT363. At 08:35 Claude took "I want to see it asap" as a Go and built DT363 on branch pm217; the change of the product model was refused before it ran, and Claude stopped and asked. pm217 holds that build (commit on the branch, pushed, NOT merged; 0.3.217 in its package.json; walkthrough tests/flows/new-recipe.cjs and src/dt363.test.ts pass there). main is unchanged at 0.3.216 code. The product model is 1.8.
- DT364 drawn: Page 6, Stories320 (https://claude.ai/artifact/VSNwRoRQqpi7S6NXdCnFhe#artboard-Stories320), y 216136, h 5474; next board at y 221610. Recipe builder becomes the Plate in recipe mode: chip Recipe builder in place of Draft or Saved, back link and the door's line, no Meal and day, The whole recipe with Makes [4] portions on one line, the meal's helpers off, the Steps card always, the end Save to My recipes or Save changes, Save as a new recipe, Cancel; three doors (Edit recipe, Prep steps, New recipe); its own copy, the Plate untouched; photos stay on the recipe's page. Product model: proposed change for the word Recipe builder on the card. AC1 to AC9, checks Full. Files: design/boards/shotDT364.cjs (pictures in /home/claude/boards/rs364; 64-1at and 64-1bt are crops; 64-6a and 64-7a are copies of 63-3b and 63-4a), genDT364.py, ticketDT364.json, heightsDT364.json, assetsDT364.json.
- DT363's 2b is now the empty builder as DT364 draws it. Canvas 1796285365-2fff. Both wait for his look, then Go.

## Before that, 3 December 2026, 08:30 (rule for model changes; DT364 recorded; DT363 redrawn), still true where not changed above

- New rule, Coach Milan 08:20 to 08:22: a board proposes the model's new text in a block Product model: proposed change; docs/product-model.md changes only with the Go on that board, and code starts after that. In a brainstorm Claude answers the question asked; a bigger idea gets one line and a question. Written in docs/product-model.md (its rules at the top) and docs/ticket-form.md (part 3 of the card).
- Product model 1.8: R8 and the word Recipe builder back to their text of 1.5 until DT363's Go; the log keeps the moves of 2 and 3 December.
- DT364 recorded (state next): Recipe builder is the Plate in recipe mode, only the entrance and the end differ (Coach Milan 08:13). First, before DT363 (Claude's take 08:16, not contested). Not drawn yet.
- DT363 redrawn (Stories319, y 211804, h 4212; next board at y 216016; canvas 1796282728-7a11): Add a recipe one row of three (+ New recipe, Screenshot, Link; the first recipe above the fold); the long press on Recipes opens the same three in a small menu like the Plate's camera menu (08:18). The card holds Product model: proposed change (R8 new, Recipe builder's doors add New recipe). AC1 to AC7, checks Full. Waits for Go.

## Before that, 3 December 2026, 08:10 (product model 1.7; DT363 redrawn), superseded by the state above where they differ

- Coach Milan 07:59: New Recipe is from an empty template; the other starts are already prepared where they are managed. The four-start menu was my proposal at 23:36, from reading his question too wide. 08:00: the long press opens the empty Recipe builder straight away.
- Product model 1.7 (commit e665c5e; Project note updated): R8 narrowed. New recipe opens Recipe builder as an empty template; it is in Add a recipe in My recipes, beside From a link or screenshots, and a long press on Recipes opens it straight away from any tab. R7 unchanged.
- DT363 redrawn on the same board (Stories319, y 211804, h 3641; next board at y 215445): DT363.1 main, DT363.2 New recipe in Add a recipe, DT363.3 the long press. AC1 to AC7, checks Full. Waits for Go. Canvas version 1796281404-69ca. The four-start pictures (63-6at, the menu) are off the board.

## Before that, 2 December 2026, 23:45 (product model 1.6; DT363 drawn), superseded by the state above where they differ

- Product model 1.6 (commit a7629aa; Project note claude/chef-mealan-product-model.md updated): R8 changed by Coach Milan 23:35 to 23:38. A recipe starts in one menu, Add a recipe, of four lines: New recipe (Recipe builder empty), From my plate (Recipe builder with the Plate's foods), From a meal I ate (My meals), From a link or screenshots. The button Add a recipe in My recipes opens it; a long press on Recipes in the bottom menu opens it from any tab. Nothing saved until Save to My recipes. The word Recipe builder lists the doors.
- DT363 drawn: board on Page 6 (Stories319, https://claude.ai/artifact/VSNwRoRQqpi7S6NXdCnFhe#artboard-Stories319) at y 211804, h 4731; next board at y 216535. AC1 to AC9, checks Full. Waits for Go. Open at Go: R7 gets one more source, Written in Recipe builder (AC7). Files: design/boards/shotDT363.cjs (evals the seed of tests/flows/my-meals.cjs; pictures in /home/claude/boards/rs363; 63-3ct and 63-6at are the top 1100 px of 63-3c and 63-6a, cut by a python step), genDT363.py, ticketDT363.json, heightsDT363.json, assetsDT363.json. Canvas version 1796251476-b496. Kanban: DT363 in Now.
- Found while drawing: Edit recipe already opens Recipe builder (label recipe.editingTheRecipe); the Plate's Steps card (Draft the steps, Write my own) writes steps on the Plate (DT312): proposed as DT364, not recorded until he says.

## Before that, 2 December 2026, 21:20 (0.3.216: B152 built), still true

B152 is built and done: merged into main as 0.3.216 (merge commit 602a5d1089, tag v0.3.216 local, branch pm216 pushed). Go 2 December 20:05. On Opus 5.5. Checks Full: 850 unit tests (src/b152.test.ts: the match, the count, the recipe through an account in memory), the build, 260 of 260 walkthroughs in 38 minutes (docs/qa/runs/0.3.216.json; plate-ask failed once on the new rule, its plate is now eggs and oats, rerun merged), new walkthrough tests/flows/photo-portion.cjs (PORT 3633; AC1 to AC9, closes and opens after every write, Srpski and German at 360 px; SHOTS=<dir> keeps pictures).

- Code: src/photoMatch.ts (onPlateAlready: same food id, same basicOf, same kindKey; a small SAME map joins prawns and shrimp; photoSame gives same, fresh, kcal and n by energy, n null under 1.5); src/App.tsx readMealPhoto computes ps and part, land("photo") joins the photo with photo.part, land("add") with ps adds only the fresh foods; src/screens/api.ts PlateAsk.same and apply "photo"; src/pilot.ts photo.part { n, kcal, of, added? }; src/screens/JourneyScreen.tsx the screen .plate-ask-same (.pa-go-col), the Plate line .photo-on-plate (photoLine) with Remove the photo, saveIt with a joined photo gives the recipe the photo and makes n, portion total/n; src/chefScript.ts seven lines plateSameAll, plateSameAllPart, plateSameSome, plateSameSomePart, photoOnPlate, photoOnPlatePart, photoOnPlateAdded (SR_SLOTS, SR_ALLOWED; src/langRelease.ts and src/srLines.test.ts know them); src/index.css (search B152).
- Words: 13 new lines (7 Chef Mealan, 6 screen) in three languages; Srpski confirmed by Claude (Koristi fotografiju za moj tanjir; counts said as Broj porcija: oko {n}), German Beta (Foto für meinen Teller nehmen). Language tables at 0.3.216.
- One change from the board: prawns and shrimp are joined in the match only, not in the table's names, so a read prawns elsewhere keeps its own food.
- Not shown by the checks: the match on real AI reads; a count when the photo is two portions or half of one.
- Canvas: board B152 built, Kanban published, version 1796242763-d0ea.
- Next: DT363 brainstorm (Recipe builder from every way in, the long press on Recipes; R8). Then DT356, DT354. 0.4.0: his word pending.

## Before that, 2 December 2026, 10:15 (B152 drawn; DT363 recorded), still true

- B152 brainstorm: Coach Milan 09:58 chose A. Board on Page 6 (Stories318, https://claude.ai/artifact/VSNwRoRQqpi7S6NXdCnFhe#artboard-Stories318) at y 205410, h 6274; next board at y 211734. AC1 to AC9, checks Full. Waits for Go. Files: design/boards/shotB152.cjs (pictures in /home/claude/boards/rs152; 52-1t, -t/-b crops made from marks.json by a python step after the run), genB152.py, ticketB152.json, heightsB152.json, assetsB152.json. Canvas version 1796202647-929e. Kanban: B152 in Now.
- What B152 proposes: the read's foods are matched in code with the plate's (same food id, same refId, same kindOf); when some match, the decision screen says so, first answer Use the photo for my plate (foods stay, photo joined, shown in a Chef Mealan line under the numbers with Remove the photo); the portion count is by the energy of the matched foods (about 500 of 3,080 kcal, about 6); Save it keeps the photo and N portions; Add to my plate adds only new foods and is not offered when none is new. Prawns to be added to the table's names for shrimp.
- Replay found: in main a read prawns is a new food beside shrimp, pasta cooked is the table's other pasta; the joined photo is not shown on the Plate.
- DT363 recorded (Coach Milan 09:59 to 10:02): Recipe builder from every way in the product model (only My meals > a dish > Prep steps is built), and a long press on Recipes as a shortcut, like the long press on Plate. Open: R8 forbids an empty New recipe; R8 changes first, or the shortcut opens a dish to start from. Brainstorm after B152.

## Before that, 2 December 2026, 08:10 (0.3.215: B171 built), still true

B171 is built and done: merged into main as 0.3.215 (merge commit 71ab430c3b, tag v0.3.215 local, branch pm215 pushed). Go 2 December 07:45. On Opus 5.5. Checks Light: 846 unit tests (src/b171.test.ts reads every file and path git tracks, about 12 s), the build, 10 of 10 walkthroughs (the 9 whose files changed and no-tester-names, new), every picture in the repo read again by OCR (381, no name). QA run docs/qa/runs/0.3.215.json (reduced).

- Code: src/testerNames.ts (salted SHA-256 fingerprints cut to 24 hex, wordsOf skips base64 runs and hex ids, findNames); src/b171.test.ts; tests/flows/no-tester-names.cjs (the app's tabs and the Walkthroughs page); scripts/record-home-clips.cjs HP3 reads the same fingerprints. A new tester: add their fingerprint to src/testerNames.ts (the comment there says how).
- Replaced: about 2,590 names in 297 text files, capital and small letters kept; addresses from first names now use example.com; 2 blind run pictures renamed; the name painted over in 9 pictures (Nunito, same size).
- Not shown by the checks: a name in a picture that OCR misreads; git history; the canvas boards and the Project notes (private). The fingerprints do not stop someone who tries a list of first names.
- Language tables: release-pack.json of 0.3.215 (no new lines) in both, app-sr.json in Srpski.
- Canvas: board B171 says built; Kanban published. Canvas version 1796195104-455f.
- Next in the order: B152, DT356, DT354. Then 0.4.0 (his word pending).

## Before that, 1 December 2026, 22:50 (B171 drawn), still true

- Order given by Coach Milan before 0.4.0: B171, B152, DT356, DT354. Then 0.4.0 (his word still pending).
- B171 drawn: board on Page 6 (Stories317, https://claude.ai/artifact/VSNwRoRQqpi7S6NXdCnFhe#artboard-Stories317) at y 202101, h 3189; next board at y 205410. AC1 to AC7, checks Light. Waits for Go. Files: design/boards/genB171.py, ticketB171.json, heightsB171.json (no pictures, no shot script). Canvas version 1796161586-932b. Kanban: B171 in Now.
- Inventory, 0.3.214: about 2,094 times in 297 text files (docs/qa/runs 252 files and 1,921 times; design/boards 29 and 106; tests/flows 9 and 28; the blind run of 10 November 1 and 26, with 2 picture file names; src 3 and 7; backlog 4; changelog 1; scripts 1), and 9 pictures (3 board pictures r147a, r148c, r153c; 6 blind run screens), read by OCR. Landing videos read frame by frame: clean. Three addresses made from first names go to name@example.com.
- The blind runs' people are made up for the runs, not testers: their names stay.
- The mapping of real to invented names is on the board by tester label, never by real name. The real names are not written in any repo file or Project note; the check will hold SHA-256 fingerprints only.
- Not in B171: git history, the canvas boards, the Project notes (private).

## Before that, 1 December 2026, 16:10 (0.3.214: B177 built; DT362 recorded), still true

B177 is built and done: merged into main as 0.3.214 (merge commit 0492852faa, tag v0.3.214 local, branch pm214 pushed). Go 13:22. On Opus 5.5. Checks Full: 843 unit tests (src/b177.test.ts against an account in memory, src/plateStatus.test.ts), the build, 258 of 258 walkthroughs (plate-draft new; plate-live, plate-live-cook, plan-two-dishes, one-cook, prepare-no-meal, plate-pick, cook-moves and cook-eat.cjs read the new way; foundations caught the status tag outside the design system, fixed). QA run docs/qa/runs/0.3.214.json.

- Code: JourneyScreen liveCommit: a meal that passed (or Snack) returns without logging; liveTap asks Replace or Add only for a planned meal; plate.liveDraft line; a past-day draft's main step is Put it in {slot}, eaten (addPast). src/plateStatus.ts (plateStatus, draftWaits); the bar's tag in App.tsx (.plate-status draft/saved, tokens close-soft/good-soft). HomeScreen: the draft line in Open (Go on ›, ✕ then Tap again to empty), Which meal was it? rows (calRows, the clock's guess marked) for the cook with no meal; OpenBlock CookOpenLine I ate it with no ›; goOnCook(pick?) in App and api. PlanScreen: the ask in PickSheet (cook.planAsked, new optional field on Cook), the cooked dish shown in its slot. Words: plate.statusDraft/Saved, plate.liveDraft, open.draftOnPlate, open.emptyThePlate, open.cookedNoMeal, plan.cookedToday, plan.isThisThat, plan.yesThisIsIt, plan.noPlanAgain. Both language tables have 0.3.214.
- Known: a plate eaten through Eat it › or Prepare it › is logged at the time of I ate it. Make it a snack has no walkthrough (needs the AI).
- Canvas: board B177 says built; Kanban published. Canvas version 1796137314-a491.
- Agreed direction (15:34, answered 15:40, his word pending): 0.4.0 after Preview is clean, as a release with no new code; CR1a right after as 0.4.x. Priority list given: fixes from Preview, B171, B152, DT356, DT354, CR1a, DT344, DT322, EV1/DT270, OP8/OP9, PR1.
- DT362 Navigator (15:45, 16:01): recorded in docs/backlog.json as next, with his words, the take, the open points. Expand when he says.

## Before that, 1 December 2026, 14:40 (0.3.213), still true

DT361 is built and done: merged into main as 0.3.213 (merge commit c8e096c18a, tag v0.3.213 local, branch pm213 pushed). Go 13:22 (as proposed: DT361 first, then B177). On Opus 5.5. Checks Middle: 837 unit tests, the build, 257 of 257 walkthroughs (busy-times passed on its rerun: a calendar timing check under a full run; today read the kept meal's old label and was fixed). QA run docs/qa/runs/0.3.213.json.

- Code: src/components/OpenBlock.tsx (OpenBlock, OpenLine, CookOpenLine, cookIsOpen), src/screens/HomeScreen.tsx (openCook, missedSlots, kept as lines; the strip stays only for the note after a meal; the plan's question and the batch cards are gone from their places), CSS .open-block / .open-line / .open-go (min-width 96px) / .open-x; tests src/openBlock.test.ts, tests/flows/today-open.cjs; walkthroughs read the line too (selectors like ".cook-strip .cs-main, .open-cook .open-go").
- A cook with its meal of today keeps its card in Next (DT312); only a cook with no meal is a line. Its I ate it › still goes to the Plate to ask which meal; B177 asks it in the line.
- Words: open.title Open, open.aria, open.timePassed, open.didYouHaveIt, open.makeIt, open.fromYourBatch; both language tables have release-pack.json of 0.3.213, the Srpski one app-sr.json too.
- Canvas: board DT361 says built; Kanban published. Canvas version 1796132223-ee97.
- Next: B177 as 0.3.214, checks Full (Go 13:22).

## Before that, 1 December 2026, 13:25, still true

- (13:25) B177 redrawn into DT361's Open; both waited for Go.

- 13:16: B177 redrawn: its draft and its dish cooked with no meal are lines in Open (AC6 to AC8); I ate it asks which meal in the line. Canvas version 1796127563-aa22. Proposed order: DT361 first (0.3.213, checks Middle), then B177 (0.3.214, checks Full). Both wait for Go.

- 13:11 Coach Milan: I ate it with › and without, ✕ on some lines. Redrawn: one button of one width and ✕ on every line; I ate it the same on both (the cooked dish with no meal asks which meal in its line); › only where a button leaves Today. AC2 says so. Canvas version 1796127260-fe81. Waits for Go.

- 11:38 to 12:02 Coach Milan: Today gets one block Open for what waits on me (DT361). In it: what I started and did not finish (a cook running, ready to eat, left from an earlier day; batch portions left; with B177 a plate in Draft and a dish cooked with no meal) and a planned meal whose time passed. Not in it: coach messages, data set aside, measured burn, How to, How was it, the note after a meal.
- Board DT361 on Page 6 (Stories316, https://claude.ai/artifact/VSNwRoRQqpi7S6NXdCnFhe#artboard-Stories316) at y 196900, h 4994; next board at y 202014. AC1 to AC8, checks Middle. Waits for Go. Files: design/boards/shotDT361.cjs, genDT361.py, ticketDT361.json, heightsDT361.json, assetsDT361.json; canvas version 1796123340-5ff4.
- Found while drawing: main already asks Which meal was it? on the Plate when the strip's I ate it has a dish with no meal.
- B177's Today parts (AC6 strip, AC7 card) become lines in Open once DT361 is agreed; B177 to be redrawn so.

## Before that, 1 December 2026, 11:35 (B177 redrawn: Draft or Saved in the bar, a strip for a draft)

- 11:23 to 11:26 Coach Milan: the bar beside Plate is for the document only: Draft from the first opening, Saved once a tap puts the plate in a day, the plan or My recipes. Planned and Eaten stay the meal's words on the meal line, as now. A draft with foods shows a strip on Today (Draft · name, Go on ›, ✕ to empty), where the cook strip stands. The model's word Saved widens to kept somewhere. R9 says so; Project note replaced. Board redrawn, AC1 to AC11; canvas version 1796120939-a62f. Waits for Go.

- 10:53 to 11:19 Coach Milan: the status is the plate's, as a document: Draft from the first opening (empty too), Planned once it is in the plan, Eaten once a tap logs it; saving to My recipes changes nothing. It stands in the bar beside Plate (G); the goal line gives way there and ends with ... . Places tried and turned down are on the board under Looked at. R9 says so; Project note replaced. Canvas version 1796120479-b3dc. Waits for Go.

- 10:25 Coach Milan: the tag in line with the title MEAL AND DAY. Drawn at the right of that line, above the pencil or the X; the name keeps its width. R9 says so (log 10:25); Project note replaced. Canvas version 1796117355-5293. Waits for Go.

- 10:19 Coach Milan: the tag stands on the line under the plate's name (Name it, or keep the foods' name.), at the right, so a long name keeps its width. R9 says so (log 10:19); Project note replaced. Board redrawn; canvas version 1796116850-01c0. Waits for Go. Long names are cut by the one-line name field already today: a possible ticket of its own, if he wants it.

- 10:02 Coach Milan: the tag stands beside the plate's name (shown against the bar at the top and beside the meal). R9 in the product model says so (log 10:02); Project note replaced. Board B177 redrawn so; canvas version 1796115832-4041. Waits for Go.

Main is 0.3.212 (B180 built and done, below). Product model 1.5: R9 changed by Coach Milan's word (09:51): everything on the Plate saves in the moment; a meal ahead is planned at the tap; only eaten waits, for a button the Plate already has (Eat it ›, or Prepare it › then I ate it); one tag at the top, beside the plate's name: Draft, Planned or Eaten; no button changes its words. Project note claude/chef-mealan-product-model.md replaced with 1.5.

- B177 redrawn on it, in place (Stories314, https://claude.ai/artifact/VSNwRoRQqpi7S6NXdCnFhe#artboard-Stories314). New rows: B177.3 a meal that passed (Draft at the pencil, Today unmoved, Eaten after Prepare it › and I ate it), B177.4 a meal ahead (Planned at the tap, as now, with the tag), B177.5 cooked with no meal (card on Today, I ate it asks which meal), B177.6 Plan asks once. AC1 to AC10. Checks Full. Waits for Go.
- New words if built: the tags Draft, Planned, Eaten (sr Nacrt, Planirano, Pojedeno; de Entwurf, Geplant, Gegessen); Set for {slot}. It counts once you eat it.; no meal yet; Which meal was it?; Plan's question and buttons.
- Canvas version 1796115294-1627. Shots: design/boards/shotB177.cjs runs 77-7 and 77-8 for the redraw (77-7d is cropped to its top 650 px after).

## Before that, 1 December 2026, 10:00, still true

B180 is built and done: merged into main as 0.3.212 (merge commit 99ce4f3dd5, tag v0.3.212 local, branch pm212 pushed). Go 09:05. Built on Opus 5.5 (commit trailer: Claude Opus 5.5). Checks Middle: 833 unit tests, the build, 256 of 256 walkthroughs (QA run docs/qa/runs/0.3.212.json), plate-speed included. No words changed, so no language tables were published.

- The fix: basicOf in src/foodId.ts folds the basic foods table's names once and keeps each answer in memory (by refId and name). src/b180.test.ts compares every answer with 0.3.211's code. tests/flows/plate-speed.cjs: a full phone, slowed 4 times, fails if a tap freezes the screen for 1 s or more; with 0.3.211's code it fails AC2 and AC4.
- Board B180 (Stories315) says built in 0.3.212; Kanban updated. Canvas version 1796114959-5f10.
- Not shown by the checks (told him): a real phone with more foods and photos. If Preview still feels slow: the save after every change (App.tsx writeLocal, withoutStored copying all data with photos), its own ticket, checks Full.
- B177, open with him (09:17): the board adds too much; he wanted a status tag on top, not many buttons whose labels change (other languages). He asked which logic is better, since the app saves in the moment. Claude proposed: everything saves in the moment (a meal ahead goes into Plan as Planned at the tap, as now); only eaten waits for a tap on buttons that already exist (Eat it ›, or Prepare it › then I ate it); one tag at the top next to Meal and day: Draft, Planned or Eaten; the cooked dish with no meal gets its card on Today, and Plan asks once. Asked whether to change R9 to that first; waiting for his word. Then redraw B177 (Stories314 gets replaced in place or a new board, his call).
- Order after B177: DT356, DT354, B171, EV1, CR1a, DT344.

## Before that, 1 December 2026, 08:50, still true

B180 is drawn and waits for Coach Milan's Go. Main is 0.3.211, unchanged. The chat is on Opus 5.5 (commit trailer: Claude Opus 5.5).

- 08:33 he tested Preview: the Plate freezes for seconds at each tap (pencil, meal, day), with no sign that it works. Plan setup and editing meals feel broken.
- Cause, proved with a profile: the Plate's tip (a food that would lift this plate, `lifts` and `Tip` in JourneyScreen) calls fitsPlate, plateOk, goesWith, catOf, englishName, basicOf for every food on every render. basicOf (src/foodId.ts) folds every name of every REFERENCE food each call, with no cache.
- Fix, tried on a copy and taken out again (diff in /home/claude/perf/basicOf-trial.diff, not in the repo): fold the table's names once into a Map, and keep each answer by refId and name. On a test phone (600 meals over 150 days, 33 foods, Chrome slowed 4 times), frozen time per tap: open Plate 2.8 to 0.6 s, add a food 2.6 to 0.7, pencil 5.9 to 0.6, Dinner 6.5 to 0.5, Wed 2 7.1 to 0.3.
- Board B180 on Page 6 (Stories315, https://claude.ai/artifact/VSNwRoRQqpi7S6NXdCnFhe#artboard-Stories315), AC1 to AC7. Checks Middle: no stored data and no words change. New unit test for AC6 (same answers as 0.3.211 for every table name and test food) and a walkthrough plate-speed (heavy seed, CPU slowed 4 times, fails above 1 s).
- Measuring tools: /home/claude/perf/heavy.cjs (the full phone), measure.cjs (times per tap), prof.cjs (CPU profile; needs an unminified build in /home/claude/perf/app). Not in the repo; copy heavy.cjs into tests/flows for plate-speed.
- Next if Preview still feels slow: the save after every change (App.tsx writeLocal, withoutStored with structuredClone of all data and photos). Its own ticket, checks Full.
- Order: B180, then B177 (drawn, waits for his judgment), then DT356, DT354, B171, EV1, CR1a, DT344.
- Files: design/boards/shotB180.cjs, genB180.py, ticketB180.json, heightsB180.json, assetsB180.json. Canvas version 1796111102-a350.

## Before that, 1 December 2026, 00:25, still true

B177 is drawn and waits for Coach Milan's judgment. No Go, no code. Main is 0.3.211, unchanged. The chat is on Fable 5.2.

- Board B177 on Page 6 (Stories314, https://claude.ai/artifact/VSNwRoRQqpi7S6NXdCnFhe#artboard-Stories314), built on product model 1.4, R9: a plate is a draft until I confirm it.
- Top line, main 0.3.211: B177.1 the pencil on a plate I build logs (Lunch, passed) or plans (Dinner) at the tap; B177.2 a dish cooked with no meal has no card on Today, the Plate tab is empty, Plan plans it a second time.
- New flow: B177.3 a draft for a meal that passed (line Draft. Not counted yet; buttons confirm: Prepare it ›, Put it in Lunch, eaten; a card on Today with Go on ›), B177.4 a draft for a meal ahead (Put it in Dinner is the main button), B177.5 cooked with no meal gets its card and I ate it asks Which meal was it?, B177.6 Plan asks once: is this that lunch. AC1 to AC10; Make it a snack only sets Snack (AC9).
- Proposed checks: Full (it changes when a meal is written), new walkthrough plate-draft, a test against an account in memory, the German sweep.
- Files: design/boards/shotB177.cjs, genB177.py, ticketB177.json, heightsB177.json, assetsB177.json. Pictures in /home/claude/boards/rs177 (not in the repo). Canvas version 1796080851-efe0.
- Open with him: his judgment on the board. The words on the board are proposals (Draft. Not counted yet., a draft in the card's head, Which meal was it?, Yes, this is it / No, plan it again).
- After B177: DT356, DT354, B171, EV1, CR1a, DT344.

## Before that, 30 November 2026, 23:45, still true

DT346 is built and done. Release 2 is merged into main as 0.3.211 (merge commit 82226051a2, tag v0.3.211 local, branch pm211 pushed); Coach Milan's Go for it: 22:44. Release 1 is 0.3.210 (merge commit 08ab1bc33e), below. Built on Opus 5.5. Board DT346 on Page 6 (Stories313) says built in both; Kanban column Done. Checks Full: 830 unit tests (src/myMeals.test.ts, 5, against an account in memory; one more in src/records.test.ts: a recipe from My meals keeps fromMeal through the account and a second phone, the meals I ate unchanged), the build, 255 of 255 walkthroughs in 37 minutes (docs/qa/runs/0.3.211.json), with the new walkthrough my-meals (AC1 with three lists, AC4, AC5, AC6, AC7, AC9 after every write with the app closed and opened, AC11, the lists and My meals at 360 px in Srpski and German). 17 new lines in three languages. Srpski confirmed by Claude: Moji obroci, Koraci pripreme, Ima recept. German in Beta: Meine Mahlzeiten, Zubereitungsschritte, Hat ein Rezept.

- What it does: My meals, the third chip in Recipes (?list=meals), is made from the meals I ate each time it shows, one line per dish (the same recipe, or the same name with the same foods; capitals and spaces aside), the most eaten first, with Eaten N times · last <day>. Only meals eaten count. A dish with a recipe says Has a recipe › (steps) or Saved in My recipes › (no steps) and a tap opens it. A dish with none opens its page (src/components/DishPage.tsx: the meal's page for the dish, Prep steps ›, Every time you ate it). Prep steps opens Recipe builder (RecipePage with builder: in edit from the start, the dish's foods copied, no photos, Save to My recipes, Cancel goes back); nothing is written until Save, which adds one recipe with fromMeal { key, title }. The recipe's line Mine. From my meal <name>, eaten N times › opens the dish. A meal in its day (PastMeal) says Has a recipe: <name> › or Saved in My recipes, as a meal › and opens it.
- What is stored: only the new recipe, with fromMeal (src/pilot.ts). Nothing of the meals I ate is written: the dish's links are found when the list is made (src/myMeals.ts: dishesOf, recipeOfDish by fromMeal, then a meal's recipeId, then a recipe of mine with the same name and foods). The board's decision said the meals would get their link; I found they need none, so none is written.
- Layout: three chips on one row at 360 px; a long name in Srpski or German goes onto two lines inside its chip (all chips the same height, 44 px or more). The lists Moji recepti, Od drugih, Moji obroci; Meine Rezepte, Andere, Meine Mahlzeiten.
- What the checks cannot show: My meals with a real account of months of meals (the list is made on every change of the meals; with hundreds of meals it may be slow on an old phone); how well real dish names group (a dish renamed between two days is two dishes).
- Code: src/myMeals.ts, src/components/DishPage.tsx, src/screens/RecipesScreen.tsx (MyMeals, the builder, dishOpen), src/components/RecipePage.tsx (builder, fromDish), src/components/PastMeal.tsx (extra, .pm-recipe-link), src/components/YourCooks.tsx (EatLog takes a list), src/index.css (search DT346 release 2).
- Canvas: board DT346 says built; Kanban published. Both language tables have release-pack.json of 0.3.211, the Srpski one app-sr.json too.
- Next: B177, to brainstorm on: prove the old rule in the code (a meal picked with the pencil whose time has passed is logged at once), then draw it. Its why in docs/backlog.json; his yes at 09:56 to the question in Plan. Then DT356, DT354, B171, EV1, CR1a, DT344.

Before that, 0.3.210, still true:

DT346 release 1 is merged into main as 0.3.210 (merge commit 08ab1bc33e, tag v0.3.210 local, branch pm210 pushed). Go from Coach Milan 17:59 (All good. Let's build it), built on Opus 5.5. Board DT346 on Page 6 (Stories313), drawn on the product model, docs/product-model.md, version 1.3; its agreement block now says release 1 is built. Checks: 824 unit tests (2 new, src/recipeKind.test.ts), the build, 254 of 254 walkthroughs in 36 minutes (docs/qa/runs/0.3.210.json; the whole set, because about 40 walkthroughs read the words Start cooking and Made by), with the new walkthrough recipes-lists (AC1 with two lists, AC2, AC3 with a close and open after the save, AC8, AC10, AC12, AC13, Swap, the lists at 360 px in Srpski and German). 31 new or changed lines in three languages, 3 gone (howto.tryIt, recipe.noStepsYet, recipe.noStepsYetEditRecipe). Srpski confirmed by Claude: Pripremi, Kreator recepta, Moji recepti, Od drugih, Obrok, Recept. German in Beta: Zubereiten, Rezeptbaukasten, Meine Rezepte, Andere, Mahlzeit, Rezept.

- Code: src/recipeMark.ts (hasSteps, kindWord: a dish with steps, its own or the original's, is a Recipe, else a Meal); src/screens/RecipesScreen.tsx (list state mine or others, ?list=others, a made= that names someone else opens Others, the chips .rc-lists .rc-list, .tile-marks with .tile-kind, Add a recipe and Served only in My recipes, no heading in My recipes, the line .rc-list-line); src/components/RecipeBar.tsx (Made by gone; Made by stays inside the filter for a member's page); src/components/RecipePage.tsx (.rq-marks, .rq-became after a save that gives a meal its first steps, .rq-becomes-line above Save, Swap as .rq-x.rq-swap, the no-steps card with Write my own also when there is no AI, .rq-both-builder); src/components/PastMeal.tsx and src/screens/PlanScreen.tsx (Prepare it when the recipe has steps, else Put it on the Plate again); src/components/HowTo.tsx (the button names where it goes); src/screens/PlateEnd.tsx and JourneyScreen.tsx (Saved in My recipes, as a meal; Open it in My recipes; You stay on the Plate); src/components/Members.tsx (a member's tile says Recipe or Meal); src/index.css (search DT346).
- Found while building: a direct address /my-recipes?made=X is read at the open but the app takes the query off the address afterwards, so a reload after a typed address goes back to My recipes. It was like that before 0.3.210; a pick made in the app stays. Not changed.
- Not in release 1, on purpose: My meals (the third chip), Prep steps, the links Has a recipe and From my meal, the line of origin on a recipe (AC4, AC5, AC6, AC7's link, AC9, AC11's link). They are release 2, 0.3.211, checks Full with the test against an account in memory.
- What the checks cannot show: how the two lists feel with a real account of many recipes and members; the German words at their longest on a real phone (the lists are checked at 360 px in a walkthrough).
- Canvas: board DT346 says release 1 built; Kanban published. Both language tables have release-pack.json of 0.3.210, the Srpski one app-sr.json too.
- B177 is in brainstorm since 09:53; its why in docs/backlog.json; his yes at 09:56 to the question in Plan. To be drawn after the proof in the code.

Before that, 0.3.209, still true:

B174, B176 and DT360 are merged into main as 0.3.209 (merge commit 58f79faecd, tag v0.3.209 local, branch pm209 pushed). Go from Coach Milan 09:10; built on Opus 5.5 (his switch at 80% of his Fable usage). Checks Middle: 822 unit tests, the build, 81 of 81 walkthroughs in 14 minutes (docs/qa/runs/0.3.209.json), with the new walkthrough cook-card-photo. 22 new lines in three languages, 1 changed, 1 gone (make.countedThemItMade).

- B174: src/screens/HomeScreen.tsx, .next-cook: Picture of ck.ui.final, else pictureOfRecipe of the cook's recipe (recipeId or plateRecipeId).
- B176: src/components/PastMeal.tsx: the counter labelled I ate (.pm-ate), the line .pm-made-line (of 4 portions made · Change), Change opens .pm-made labelled The recipe made; the kcal line is .pm-ate-kcal. Chef Mealan's line howManyAte is no longer shown here; it stays in his script.
- DT360: src/screens/MenuScreen.tsx: OwnerPanel (Health as the row .owner-health in .owner-health-list, red with .alarmed), OwnerTitle (the QR button .owner-share beside the title), OWNER_LINKS, TranslationsPanel (section translations). Database backups opens the list of the project's Firestore databases, because the app's database id is not in the repo. The numbers on Translations come from src/builtFacts.json (langLines, wordsInCode, srLines, srConfirmed, deLines), counted by scripts/built-counts.cjs and checked by src/builtFacts.test.ts; node scripts/built-facts.cjs writes them at every release.
- Walkthroughs moved: health, share, owner-page (Owner page), whole-recipe-count, batch-cook, one-cook (How was it?).
- Canvas: the boards B174, B176 and DT360 are marked built (their pictures are the drawing). Kanban published. Both language tables have release-pack.json of 0.3.209, the Srpski one app-sr.json too.

What follows is the state after 0.3.207, still true.


DT357, release 2, is merged into main as 0.3.207 (merge commit ab70b2147e, tag v0.3.207 local, branch pm207 pushed). Release 1 is 0.3.206 (merge commit c53d8cf074). Go from Coach Milan 29 November 23:55; at 00:35 he said to go on in the same chat. Checks Full: 822 unit tests, the build, 251 of 251 walkthroughs in 39 minutes (docs/qa/runs/0.3.207.json), with the new walkthrough health (44 checks: AC5 to AC14, a close and open after every step, Srpski and German at 360 px). 28 new lines in three languages, 1 changed.

- What it does: a phone reports to Health what it set aside (each record once) and, once a day after the account was read, how many recipes, foods and meals it holds, with the deletes by hand since the last report. The server opens Records set aside, or Records missing when a kind fell by more than five and more than half and fewer were deleted by hand. The same kind on the same version joins the open alarm. An alarm stays until Close alarm. Health is first on the Owner page (pulse icon, the number on the right, red while open); the Menu's row Owner shows the number. Health lists the open alarms with What, Version, First seen, Last seen, Phones and the e-mail of each account, then the critical log of 90 days. On the owner's own phone the card of DT358 has Open the log ›, which opens Health with this phone's line marked; Back leads to Today. Promote's first step prints the open alarms.
- Code: src/healthCore.ts (the rules: cleanSignal, takeSignal, missingWhat, closeAlarm, healthLines), src/health.ts (the phone: reportAside, reportCounts, noteDeleted, loadHealth, closeHealthAlarm, healthFromToday; localStorage chefmealan-device, chefmealan-health-aside, chefmealan-health-day, chefmealan-health-last, chefmealan-health-del), server.ts (healthStore in memory or in the collections health_counts, health_alarms, health_log, with _preview for the preview; POST /api/health/signal, GET /api/health, POST /api/health/alarms/:id/close, GET /api/health/open; export and delete), src/App.tsx (healthTick after syncRecords has read the account, or at the open with no accounts; noteDeleted where a delete by hand is written down), src/screens/MenuScreen.tsx (HealthPanel, useHealth, the card in OwnerPanel, the badge in OwnerRow, Back to Today), src/screens/HomeScreen.tsx (AsideLogLink), src/screens/LegalScreen.tsx (section 7), src/index.css (search DT357), .github/workflows/promote.yml (the step Health).
- Tests: src/healthCore.test.ts (12, against an account in memory), tests/flows/health.cjs, tests/flows/owner-page.cjs (0.3.206). set-aside.cjs now expects Open the log › on the local phone, which is the owner's.
- Found by the first Full run (247 of 251): the server lets one address make 30 calls a minute, and Health's two new calls pushed metrics, recipe-cook and owner-page over it. /api/health/signal and /api/health are now left out of that count; /api/health/open is counted. The whole run was repeated on the final build.
- As built, different from or more exact than the board: rows What and Phones on an alarm; the e-mail is looked up only for open alarms, when Health opens; the log's lines carry no e-mail and no account; the preview and chefmealan.com keep their own alarms and their own Health page; the owner's words are in all three languages (Srpski Zdravlje, German Zustand).
- What the checks cannot show: the real server store (Firestore: the three collections are created by the first write; the queries use one field each, so no index should be needed, but that is not proven), the e-mail lookup, and Promote's step on GitHub. Coach Milan sees them after Preview: on his phone Menu, Owner, Health shows No open alarms; at his next Promote the step Health prints its lines.
- Known limits: a restore of a smaller backup counts as deleted by hand, so it opens nothing. A phone that never reaches the server reports nothing. Two phones of one account that hold different numbers before they exchange could open Records missing once; closing it is the cure. The day's counts are sent once per phone and day.
- Canvas: the board DT357 is marked built, its new pictures are still the drawing. Kanban published with 0.3.207 and DT357 in Done. Both language tables have release-pack.json of 0.3.207, the Srpski one app-sr.json too.
- This session's workspace: `npm ci` replaces the tracked node_modules link; git shows it deleted. Never commit that. Chrome for the walkthroughs: `CHROME=/usr/bin/google-chrome`. LANES=3 runs all walkthroughs in 39 minutes. A rerun of one walkthrough with MERGE=1 and REDUCED together replaces the whole record: run the whole set again instead.
- A walkthrough that asks the server often gives each open its own address (X-Forwarded-For), as health.cjs does.
- Walkthroughs must find the owner's rows by class (.owner-row in the Menu; .owner-admin, .owner-dev, .owner-deploy, .owner-metrics, .owner-costs, .owner-share, .owner-support, .owner-health on the page), not by words: the Owner row's small line names Health, Admin, Dev data and Metrics.
- Waiting on Coach Milan: he starts Preview; the Preview check of 0.3.204 to 0.3.207; scenarios D to H of DT312; his answers to the eight proposals of 29 November on DT312 (hotel question: leave as built; draw DT312's moved items as two more rows on its board; accept the items that went; the big plate guess noted in DT356; 30 minutes unchanged; the Happy paths card's words and one-cook listed; the System page: one step now, a full refresh as a Later ticket; videos: Cook hands free after B173 to B176, home clips after DT346); B177 to brainstorm (a cooked dish with no meal set has no card on Today, Plan plans it a second time, his snack logged at 11:13 with no tap he remembers, a whole cake logged as one snack).
- Not done on the canvas for 0.3.201: the board DT312 is not marked built; the Happy paths card and the System page still describe the old pages.
- One open point from 29 November: the recipe copy CHOC CHIP COOKIE BAKED OATS, 26 November, 20:01, has no photo and says made once and On paper; its twin of 14:12 has the photo.
- The app's database is the third Firestore database of the project, europe-west1, with a backup every evening kept 30 days and point-in-time recovery on; the bucket project-fb3c5fab-00d1-4d11-ac7.firebasestorage.app keeps deleted files 30 days.

### Canvas

- Design artifact e64aff2b-3860-4382-bfce-7c39eba82b65 (https://claude.ai/artifact/VSNwRoRQqpi7S6NXdCnFhe). Always read the live version first; Coach Milan edits it too.
- project/canvas.json is pretty-printed, one key per line. Add a board as an entry in "boards" and its file name in "order".
- Page 5 (page-v31x6j) is full. Page 6 is page-p475ue. On Page 6: an empty Artboard 1 (Artboard-9s4q, x 0 y 0, 800 x 600; leave it unless Coach Milan says), and Stories274 DT336 at x 0, y 720, h 4592 (taller since the list of what counts as 0).
- Stories275 B157 at x 0, y 5432, h 4341.
- Stories276 B158 at x 0, y 9893, h 2862.
- Stories277 DT337 at x 0, y 12875, w 2670, h 5962.
- Stories278 DT334 at x 0, y 18957, w 1290, h 5529.
- Stories279 DT338 at x 0, y 24606, w 1750, h 5728 (taller with AC5 and the table of three goals).
- Stories280 DT339 at x 0, y 30454, w 1750, h 6853 (with option B).
- Stories281 B156 at x 0, y 37427, w 1750, h 3417.
- Stories282 DT340 at x 0, y 40964, w 1750, h 4289.
- Stories283 DT319 at x 0, y 45373, w 1750, h 3511.
- Stories284 DT335 at x 0, y 49004, w 1750, h 4827.
- Stories285 DT342 at x 0, y 53951, w 1750, h 4740.
- Stories286 B159 at x 0, y 58811, w 1290, h 2737.
- Stories287 B160 at x 0, y 61668, w 1750, h 5791.
- Stories288 B162 at x 0, y 67579, w 1290, h 2404.
- Stories289 DT345 at x 0, y 70103, w 1750, h 3066.
- Stories290 B163 at x 0, y 73289, w 1290, h 2593.
- Stories291 B161 at x 0, y 76002, w 1290, h 2617.
- Stories292 B167 at x 0, y 78739, w 2670, h 3578.
- Stories293 B165 and B166 at x 0, y 82437, w 1790, h 6466.
- Stories294 B168 and DT349 at x 0, y 89023, w 4240, h 7871.
- Stories295 B169 at x 0, y 97014, w 1310, h 3100.
- Stories296 DT353 at x 0, y 100234, w 1790, h 5590.
- Stories297 B170 at y 105944, Stories298 DT348 at y 110422, Stories299 B164 at y 113535, Stories300 DT347 at y 118527, h 4151.
- Stories301 DT346 at x 0, y 122798, w 4150, h 6832.
- Stories302 DT312 at x 0, y 129750, w 4890, h 7497 (with the agreement block).
- ProtoDT312 (the DT312 prototype, plays) at x 0, y 137367, w 390, h 844.
- Stories303 B173 at y 138331, Stories304 B174 at y 141461, Stories305 B175 at y 147354, Stories306 B176 at y 150423, Stories307 B178 at y 154507, Stories308 B179 at y 158352, Stories309 DT358 at y 162522, Stories310 DT359 at y 166869, h 3848.
- Stories311 DT357 at x 0, y 170837, w 7610, h 7183.
- Stories312 DT360 at x 0, y 178140, w 2660, h 3910.
- Stories313 DT346 (redrawn on the product model) at x 0, y 182170, w 4900, h 5220. Stories301, the DT346 board of 26 November, keeps its place; its title says it is replaced.
- Stories314 B177 at x 0, y 187510, w 3500, h 6002.
- Stories315 B180 at x 0, y 193632, w 2100, h 3148.
- Stories316 DT361 at x 0, y 196900, w 2100, h 5081.
- The next board on Page 6 goes at x 0, y 202101.
- A sheet that scrolls is drawn as one tall picture: shotDT339.cjs unroll() opens its scroll boxes at their real width.
- Board tools: design/boards/genDT336.py, shotDT336.cjs, ticketDT336.json; the generator writes the board to /home/claude/canvas/project/. DT336 is built, so its board pictures can now come from main itself.
- The Srpski table (0dce7ed4-62b8-4680-a346-bf82e221710a) has app-sr.json and release-pack.json of 0.3.193; the Deutsch table (b6e9715c-288c-4a19-bd6c-f8ac5a396aec) has release-pack.json of 0.3.193. 19 new or changed lines in 0.3.193, Srpski confirmed by Claude, German in Beta.

### Still open

- OP9 (the app sends mail), OP8 (needs a board), DT333 (later), B152 (board).
- Open from releases: DT340's skip on Today's page; DT319's Change it on Plan's meal card; DT335's words for the new goal's sheet and page (drafted, for Coach Milan's look); whether recipe fits should name Gain healthy weight.
- Asked, no answer yet: whether the empty It makes field on Eat gets its own ticket.
- The repo tracks `node_modules` as a symlink; after `npm ci` git shows it deleted. Never commit that: add files by name.
