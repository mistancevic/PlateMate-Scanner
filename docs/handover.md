# Chef Mealan handover

The latest handover lives here, in the repo, so a new chat can start from it with the repo alone. Each new handover replaces the State below; this file holds one State, the current one. Older states are in docs/handover-archive.md: do not read it, search in it by ticket id when you need it.

## Start of a new chat

1. Read this file, docs/product-model.md and docs/ticket-form.md. docs/backlog.json is big (670 KB): never read it whole, use the command under How the work runs.
2. Ask for write access to this repo (push). Without it nothing can be committed, merged or drawn into the repo. A new session often refuses the first request because its connection to GitHub is not ready (Coach Milan 29 November 22:54: it happened in three new chats, and worked a minute later). So a refusal is not reported: wait one minute and ask again, up to three times. Only a third refusal is told to him, before any other work.
3. Work from the state below. Do not ask again what this file answers.

## Starter prompt for a new chat

Coach Milan pastes this whole block into a new chat. Keep it current with every handover (Coach Milan 23 November 23:34: always the full prompt, never a short one).

```
You are continuing Chef Mealan with me, Coach Milan. The repo is mistancevic/PlateMate-Scanner on GitHub, and you need push access to it.

Start in this order, with no message to me in between:
1. Read the newest claude/chef-mealan-handover-*.md note in this Project and the Project notes claude/chef-mealan-ticket-form.md and claude/chef-mealan-product-model.md. They need no repo.
2. Then ask for push access to the repo. A new session often refuses the first request, because its connection to GitHub is not ready yet. If it is refused, tell me nothing, wait one minute and ask again, up to three times. Only if the third try is refused, tell me, before any other work.
3. Then read in the repo: docs/handover.md (the state, the open tickets, the canvas and the release steps), docs/ticket-form.md (how a ticket and its board are written) and docs/product-model.md (version 4.0, what the product is made of: the words and the rules; read it before any ticket). Never read docs/backlog.json or docs/handover-archive.md whole: they are big. docs/handover.md has the command for the open tickets.
Do not ask me again what these answer.

How we work:
- Flow per ticket: Brainstorm, Draw (the board on the canvas), Go, build, checks, merge into main, merge report.
- Boards are the truth. Draw before code, bugs too. A Go needs a board I have seen. One board per ticket, named by its id.
- A board is a prototype: the flow as it is now, from its first screen to its end, then the new flow whole below it. Unchanged screens are drawn again and marked No change. A blue outline for what is new, yellow notes, a screen id on every screen (B165.1a). Every blue arrow is a tap; a screen that comes by itself has a grey dashed arrow. A scrolled screen is one tall picture. The flow before is labelled by version, "Before, 0.3.191" or "In main, 0.3.x, not on Preview yet", never "Today".
- The canvas has one page per state (my words, 25 December, 12:46 to 12:50): Brainstorm (ideas, open questions, drawings that need a new look; it leaves when I agree the scope), To do (scope agreed, in our order), In progress (one ticket only; it leaves when merged), Done (merged, newest on top, the last 10 tickets; older ones go to an archive canvas). Later and parked, Kanban and System stay. A ticket with no drawing gets a small card with its question. You move a board and its Kanban card in the same step.
- A ticket keeps its scope. Nothing drawn goes away unless I say. Move means move.
- One owner per ticket. The chat that draws a ticket decides its design. Another chat checks it for two things only: something a person stored gets lost, or a screen contradicts its criteria. Nothing else is raised.
- Checks are set before code: Light, Middle or Full. Always the unit tests, the build and a new walkthrough for the ticket's criteria; the German sweep when on-screen words change. Long runs: a message at 50% and at 90%. Every message in between (a step, a run, the walkthroughs) says the local time (22 December 15:36).
- When a ticket changes what is stored, a walkthrough closes and opens the app after the new write (learned from B178, 29 November).
- Data comes first: no release may delete, hide or overwrite what a person stored. A ticket that touches stored data, the exchange with the account or photos gets checks Full and a test against an account in memory, and you tell me what the checks cannot show.
- How a release is organized is yours to decide and to tell me: one release or more, the level of checks. Ask me only what is mine to decide (28 November 21:15).
- Every release ships in English, Srpski and German. You translate Srpski and confirm it yourself (gender-neutral where a line counts things); German goes in as Beta.
- You never start a workflow. I start Preview and Promote. Never say what is on Preview or live.
- Merge report: it starts with "B165 is merged into main as 0.4.N - <commit>" and ends with https://github.com/mistancevic/PlateMate-Scanner/actions/workflows/preview.yml and the line "The last line of the Preview step should say version 0.4.N - <commit>".
- Every handover goes to docs/handover.md in the repo and to this Project as claude/chef-mealan-handover-<date>-<what>.md, a new file name each time.
- Draw is for design, Go is for code. Never take an unclear word of mine as a Go: ask "Go on <id>?". The product model changes only with my Go on a board that shows its new text; then the model is written first, then code.
- A board's name starts with its ticket id, with no step before it: the page says where the ticket stands (27 December, 11:27).
- One ticket, one topic (26 December, 17:17). More flows and cases of the same topic are fine, different topics are not. Languages are a check in the criteria, not a drawing; a language that breaks a screen gets its own marked row.
- Before you show me a board, check every block on it against docs/rules/design.md, also a block the app has already (26 December, 19:25).
- Design rules I set: a call to action sits on the right; in a message box the name and the ✕ share the first row, the ✕ at the right, the words stand under them on the full width (D17), and a next step stands alone on its own row, on the right; photos wherever possible; a call to action is never shrunk into a link; what I do in one place I undo in that place; no new label without proposing it.
- After each change, say what changed and what did not. Run a full run at the end of a day when lighter runs were merged.
- Git: add files by name, never git add -A, never git stash. node_modules is a tracked symlink: never commit it. Tags are local; keep docs/versions.md.

How you talk to me:
- Talk by ticket id. Short plain replies, read on a phone. One question at a time. Ask, don't report.
- The product model (docs/product-model.md, and claude/chef-mealan-product-model.md in this Project) is the truth for meaning; boards are the truth for screens. Every ticket says which line of the model it builds on. If a ticket needs to change the model, the model changes first, by my word, and then the board (30 November 10:45).
- I may share my screen: no tester names or contact details in replies, say "a tester". Testers are never named in the public repo.
- Plain English, light style. No en or em dashes. Never the words floor, lamp, corridor. "Calculate", not "work out". Commands in code blocks.
- I say when we switch chats; you do not switch on your own because a chat feels long (30 November 00:30). When we switch, you bring docs/handover.md and the Project note up to date, give me this full starter prompt, updated, never a short one, and stop there: no question, no suggestion, no next step offered, and no more work in the old chat. The work goes on in the new chat (29 November 22:46).

Where we are (1 January 2027, 19:50): main is 0.4.43. We change the product to a new model, and it goes to people as 0.5.1. The product model 4.0 is in force since my Go on DT412, 1 January, 19:35; a screen that has not moved yet still works by 3.16. Read the boards in this order, all on the page Brainstorm:
- DT411, two boards. The whole picture (Stories365-2): six flows, the shared parts with one owner each, what does not match yet, the order. Read it first. The way to 0.5.1 (Stories365): architecture, where the data goes, the size of the app, twelve steps. Step 0 is done.
- DT413 (Stories367): step 4, the camera. Auto and the other options on a row at the bottom that scrolls. It solves B192. I have not answered yet.
- DT409 (Stories363): step 5, Recipe builder is one page that grows, and the Plate is the block where the foods go. Older than the whole picture: four things do not match, so it is drawn again before its Go.
- DT410 (Stories364): step 6, Scan in the middle of the menu, and its answer. It changes R12 with my Go.
- DT415 (Stories369): step 7, a recipe from a scan. DT416 (Stories370): step 8, a menu in a restaurant. DT414 (Stories368): step 9, a slot's sheet, with B185.
The shared parts of these tickets come from one list, design/boards/scanParts.py. A part changes only in its owner ticket and only after you asked me: update it, or a new one. Then all boards that use it are drawn again the same day.

The idea in my words: everything I put together is a recipe, steps only make it longer. Recipes is the list. Meal is a label in a slot of the Plan, and the time belongs to the Plan. A scan is temporary. Recipes is what I make, my days are what I eat. Components keep their functional value, we just combine them. No jump from one screen to another.

Your first work in the new chat:
1. The camera, DT413: take my words on its board, then ask for its Go. Keep the whole picture aligned (see the State, 22:00). Then DT409, drawn again so that it matches.
2. Draw step 1, the safety net (0.4.44): the number of Served on Metrics (numbers only, no names), a test account with everything people may have today, size limits in npm test, and DT398, the message when a newer version is there.

How the steps are released: one ticket, one board and one Go for each step. The stored shape does not change until 0.5.1 is live. Steps 1 to 3 may go live early, the camera (step 4) too; steps 5 to 10 go live together. Only Urgent comes between. DT407, DT388, DT389, DT384 and DT354 wait until 0.5.1; B185 is solved in step 9, DT396 in step 10. Business is a list of its own: PR1, OP9, OP8, CR1a. DT408 is parked.

Open with me: I still try 0.4.42 and 0.4.43 on Preview, and the ten meals of DT402 on Menu, Evals, raw foods. Three landing campaigns are drawn on a canvas of their own, Chef Mealan, landing campaigns (https://claude.ai/artifact/Y5MUnT5Yb3rv2jXkc7WmXK); I have not answered yet. Chef Mealan is not marketed as a nutrition app any more, but as recipe builder, meal prep and plan, with the user as the chef.

The canvas is Chef Mealan, open tickets (https://claude.ai/artifact/JpEEkmMCUhZH3FgCaJ4B37): the pages Brainstorm, To do, In progress, Done, Later and parked, Kanban and System, no frame higher than 8000. I may change it myself: read its live version before you write to it. You own all open tickets and their boards.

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

Branch pmNNN, bump package.json (only that one line; never package-lock.json); words via `npx tsx scripts/lang-release.ts` then `apply <drafts>` (Srpski goes in confirmed: Claude translates and confirms it, the app shows it at once; Coach Milan 23 November 00:19); built-facts, words-baseline, app-sr scripts; `npm test`; `npm run build`; walkthroughs `LANES=n node scripts/run-flows.cjs [names]` (REDUCED="why" for Light and Middle); commit the qa run separately; `./scripts/clean-build.sh` (a clean copy, installed and built as Preview does; it must say clean build ok); push the branch; `git merge --no-ff` into main; tag; a line in docs/versions.md (10-character hash); docs/backlog.json (version first in the list, ticket done with its version); Kanban `CANVAS_DIR=/home/claude/canvas2/project KANBAN_H=5530 python3 design/boards/genKanban.py`; publish Kanban and boards to the canvas; Srpski and Deutsch tables; this handover.

Commit trailer:

```
Co-Authored-By: <the model of this chat, Fable 5.2 or Opus 5.6> <noreply@anthropic.com>
```

## How the work runs (for a fresh workspace)

- Open tickets, never the whole backlog: `python3 -c "import json;[print(t['id'],'|',t.get('where'),'|',t['title']) for t in json.load(open('docs/backlog.json'))['tickets'] if t.get('state') in ('next','progress')]"`. One ticket: the same with `if t['id']=='DT412'` and `print(json.dumps(t,indent=1))`.
- node_modules in a fresh clone points to itself: `rm node_modules; git update-index --skip-worktree node_modules; npm ci`.
- A walkthrough: `CHROME=/usr/bin/google-chrome node --import tsx tests/flows/<name>.cjs`. It runs the built app, so `npm run build` first. All of them: `CHROME=/usr/bin/google-chrome node scripts/run-flows.cjs > run.log 2>&1` in the background, about 106 minutes for 315. REDUCED="why" for Light and Middle.
- The canvas files are not in the repo. In a new workspace make a folder, for example /home/claude/canvas2/project, and fetch the files of the ticket canvas into it (list_files, read_file), at least canvas.json, Kanban.dc.html and the board you change. CANVAS_DIR points to it.
- A new board: pictures of the real app with design/boards/shot<ID>.cjs, uploaded as assets of the canvas, their addresses in assets<ID>.json; words and criteria in ticket<ID>.json; gen<ID>.py makes the board (copy genScan.py for screens, genDT412.py for text and tables). Then: an entry in canvas.json, the ticket in docs/backlog.json, `CANVAS_DIR=... python3 design/boards/pages.py` (let it finish, no pipe to head), `KANBAN_H=5800 CANVAS_DIR=... python3 design/boards/genKanban.py`.
- Look at a board before it goes out: `node design/boards/render.cjs <file> <width> [assets<ID>.json <folder>]`, then /tmp/board.png.
- To the canvas: get_artifact for the live version, then publish_files with that base_version and the paths project/...; say updated, never published.
- His own photos (packs, quark, brownie, dish, step) are assets of the ticket canvas, never in this public repo. Their addresses there: packs /_blob/83eb6d5fb5d6d79906cd62db02543358, quark /_blob/51eb1d6b1703f8d1eed802ab2ee2d901, brownie /_blob/5312fa20c8f46a8ba5951084b1dd07ba, dish /_blob/76bb1a38eb3226ed76d0d63c077260fd, step /_blob/c35e0d6f07a2ea127beb41bcbf6562fb (read_asset gets them). shotDT409.cjs and shotScan.cjs read them from the folder in DT409_PICS.
- Next free board: Stories371. Next free ticket: DT417. When the next ticket is done, DT400's board (Stories354) moves to Later and parked.

## State, 1 January 2027, 19:50 (DT412 has its Go, the product model is 4.0; DT410 is redrawn)

- 19:35, his Go on DT412. Parts 1 to 7 of docs/product-model.md are the text of 4.0, the log has its line, the Project note is the same, the proposal file is gone. DT412 stands in Done with no version of its own (the field on in docs/backlog.json; pages.py and genKanban.py read it). DT402's board went to Later and parked.
- What 4.0 changes: R1, R2, R3, R6, R7, R8, R11, and R12 is new (Scan). R4, R5, R9, R10 keep their meaning in fewer words. Open, for step 6: a correction of a recipe leaves the meals planned ahead as they are, and the page offers to change them.
- DT410 (Stories364) is redrawn: Make a recipe takes the place of Keep in Recipes, Served is out, row 4 is the goulash as a home version, row 5 the same dinner from my past meals, 1d to 1h show today. 27 criteria, checks Full. Drawn again at 21:05. New in it, for him to see: Scan what I eat and Create a new recipe in the sheet of an open slot, and From my past meals as its first group.
- 19:54, his words on DT410: why Put it in Dinner, the button should be universal; from Dinner on Today it is something else. Drawn so: a scan from the menu says Plan it and opens the sheet we have, with no slot chosen; a scan opened from a slot says Put it in Dinner (row 6). The board proposes the new line of R12; with his Go the model changes first. CARD_H=3600 AGREE_H=1540 now (7981 high, the limit is 8,000), five columns on each side.
- 20:13, his words on DT410: a reading step between the camera and the answer, food may be in the db or new, and another photo can be added. Drawn: 2c, 2d, 2e, and Add a photo on every answer. A new food goes into my foods with the meal or the recipe, never with a scan I close (part of the new R12). Packs and their table are read by Group today, dishes by plate-photo: Scan needs one read for both, to test first on real packs.
- 20:27, his words on DT410: goulash should be a grouped part from the start, its foods listed below; and what connects 2c and 2d. Drawn: a cooked dish is a part in every answer, estimated, with what is usually in it; Make a recipe keeps part and foods, only the amounts go from cooked to raw (4a to 4d). Today the read gives Goulash as one food: the read has to give parts, to test on real dishes. Boards have a grey dashed connector now for a screen that comes by itself (docs/ticket-form.md; in genNavTicket.py a tap text that starts with ~).
- 20:35, his words on DT410: where is the automatic photo, the green ring that fills while the camera is stable. It works in Barcode (after the code), Label and Group; Meal was left out on 26 October (0.2.110). Drawn in 2b for Scan. Not checked: on 16 November Group did not fire on his phone; the limit in CameraView.tsx (diff < 5 for a second, and diff > 14 before the next one) may be too strict for a hand. To try on a real phone.
- 20:37, his words on DT410: food in a restaurant had a range, and it is not clear how the menu got in. Drawn: row 7, from the camera on the menu to the plate on the table; row 3 is At friends only, from the camera on. Ranges as in Served (src/servedNumbers.ts) on all food that someone else cooked; its PD range is calculated anew (5.3 to 6.8 in place of 3.9 to 9.4 for goulash with rice: only amounts that can stand on one plate). The word Estimated in the model gets: They come with a range.
- 20:38: no green ring in any mode for a while. B192 opened (Brainstorm, before DT398). Tested in Chromium, not on a phone: the ring works when held still; with chefmealan-camera-auto on manual there is none in any mode, and one tap on the line under the round button sets that for good; a small tremor keeps it from filling; Meal never had it. Asked him what that line says in Group. tests/flows/camera-auto.cjs only prints and can't fail. Proposed with step 1, 0.4.44.
- 20:48, his screenshot: the ring works on his phone in Group (Auto shot). His words: it is activating manually and deactivating automatically. Tested: the app keeps the setting; the camera opens in Meal every time, which has no ring and no line, so it looks switched off. B192 is now: the ring also in Meal. Asked him if that is what he sees.
- 22:00, his words: work flow by flow, but the whole picture aligned among all design tickets, so we don't have a mess again. DONE SO: DT410 is split, each part has its board in Brainstorm: DT413 the camera (Stories367), DT410 Scan and its answer (Stories364), DT415 a recipe from a scan (Stories369), DT416 a menu (Stories370), DT414 a slot's sheet (Stories368). DT411 has a second board, The whole picture (Stories365-2): the flows, the shared parts with one owner each, what does not match yet, the order. ONE SOURCE: design/boards/scanParts.py (parts, owners, open mismatches); genScan.py <id> and genWhole.py draw from it; words and criteria in ticketsScan.json; measureScan.cjs <outdir> <ids, WHOLE, DT411> draws and measures. RULE: a part changes in its owner ticket only, he is asked first, and after a change ALL boards that use it are drawn again the same day. No Go for a ticket with an open line in part 3. The steps of DT411 are twelve now: 4 DT413 0.4.47, 5 DT409 0.4.48, 6 DT410 0.4.49, 7 DT415 0.4.50, 8 DT416 0.4.51, 9 DT414 with Today and Plan 0.5.0. First to talk about: the camera, DT413. Then DT409, which has the four mismatches. Next free board Stories371, next free tickets DT417, B193.
- 21:57, his words: 2b is cleaner. But the settings go to the bottom, as a horizontal scroll: Auto is chosen, the other options are on the scroll; that saves space. When the whole side of a product is in the photo, what is taken: barcode, label or the product, especially if two are close? And: the ticket grew a lot, we should separate it. Proposed then, done at 22:00: DT413 the camera (the modes at the bottom, one read, what counts when more is in the photo); DT410 Scan in the menu and its answer (photo, numbers, foods on the spot, Plan it; carries the new R12 and the range sentence); DT414 a slot's sheet with a search, my past meals and the photo button; DT415 Make a recipe from a scan; DT416 a menu in a restaurant. Each with its own board and Go. With his yes: split Stories364 (its pictures and generator stay the source), next free board Stories367. DT410 as one big board gets no Go.
- 21:50, his words: OK (the six updates of 21:44 have his yes). The camera: he wants to see that it is Auto; the text with all possibilities goes, no one reads it; the long button at the bottom reads like info. Drawn: the app's switch on top with two words, Auto and Manual (the setting chefmealan-camera-auto of today, so an old choice stays); both read everything; the line of text and the long button are gone (2b, 3a, 7a, row 9: I take the photo myself). 34 criteria. It waits for his look at the camera, then for a Go.
- 21:44, his words: reuse the design system and its components; if a change is needed, let him know, so WE decide to update it or create a new one. Rule added to docs/ticket-form.md. DT410 needs six updates and no new component, his yes at 21:50: 1. Photo (D15): a cross in its corner. 2. The row of small photos with Add: today written inside RecipePage and PublishSheet, to become one component, same look. 3. CameraView: no chips when Scan opens it. 4. PickSheet: a search, From my past meals, the photo button. 5. The row of PickSheet: a range in place of one number, for a menu. 6. TellChef: its grey line, because there are no food chips to tap. His answers are on the board.
- 21:32, his words on the board of 21:05: Auto covers every option, so no other chips beside it; Retake is a Remove on the photo, Add as well; the nutrition card and Chef Mealan's messages have their design; 2d is a horror. He was right: I had taken PlateRead.tsx as the base, the oldest page, which breaks the design rules, and I had not read docs/rules/design.md. DRAWN AGAIN, waits for his look: no chips at all (plate, packs, label, barcode, menu in one camera), and the answer is the Plate's page by D14 to D19 (pictures w-2 to w-23, page3 in shotScan.cjs). Ranges only in his message and in a menu's rows, no table of their own. Ate it is out. 33 criteria. RULE FOR EVERY BOARD: read docs/rules/design.md first, and take the newest page of the app as the base, not the one that is there by chance.
- Before, 21:05, his words: draw so I can see it (21:03: an Auto chip that is there by default; 20:51: correct what Chef read on the spot, in the scan). DRAWN AGAIN, waits for his look. Stories364, W 5836, H 7944, three columns; the criteria stand right, under the list of blocks. Chips Barcode, Label, Auto: Auto does what Group and Meal did and reads a menu. Every answer is PlateRead's page, with the numbers right under the foods, What is it? to correct Auto, and the food's own row to type an amount (row 8). A slot's sheet gets a search, From my past meals, and Photo of a meal or a pack. No swipe between modes (Back on Android), no six chips. 31 criteria. Pictures q-1 to q-23 and n-10, jobs qnow to qmenu in shotScan.cjs. Open with him: Ate it stays although R9 says no button for eating. First to test: does Auto tell a plate, packs and a menu apart on real photos.
- 20:56, his words: check all components drawn here against the current ones and say where they differ. Done with the drawing of 21:05. Found:
  - Invented, though the app has it: the answer page. The app's own is src/screens/PlateRead.tsx (chips, Tell Chef Mealan what to check, his checks, + Add more, PD card with letters, his line with a range, Plan it and Ate it). Redraw from it. Amounts are typed on the spot in the scan (20:51), which it can't do today.
  - Changed without saying so: the PD card (no letters, smaller number, ranges in it; Served shows ranges in its own table sv-table), the photo (cropped lower than D15), Today's rows (the app: a picture tile and a green line, Eaten 07:30), the sheet of a slot in 5b and 6b (no My recipes, because the test phone was empty, four of eight starters cut, one button renamed).
  - New, and only Claude's idea: Scan what I eat, Create a new recipe, Show all 5 dishes, can fit, In my foods, From the food table.
  - DT409 is not checked in the same way yet.
- Found while drawing DT410: the plan holds no photo (src/planned.ts, and B191 in src/slotPlate.ts). Today a planned meal shows the photo of its item in Recipes, and in 4.0 a scan has no such item. Proposed with no change of the stored shape: the meal gets its record at once, with the photo, tied by cooked, as a meal cooked before its time has one. Test this first. Check the words then: such a meal is not Cooked.
- The boards' pictures: shotScan.cjs draws all 33 of DT410 (its clock stands at 19:40) (the photos of packs in DT409_PICS); the rows stand left and right.
- DT411 (Stories365), measured on 0.4.43: one app file of 4,994 KB, 1,418 KB compressed; our server sends it uncompressed when run on this computer, what Google does on the way is not known. Languages 1,451 KB, barcode reader 418 KB, motion 199 KB, re2js (owner's evals) 145 KB. App.tsx 3,631 lines, JourneyScreen.tsx 3,552, index.css 4,251, server.ts 2,844. Not used, first look: 282 style names, 193 lines of text, 72 exports. Copied code 0.07%. The 900 KB on the board is an estimate.
- Data: recipes, meals in days, past meals and photos do not change. To move last (0.5.2): Served with its note and menu photo (not eaten: a recipe; eaten: note and menu photo go to the meal), and a plate that has only a photo.
- Files for the change: onePlate.ts, slotPlate.ts, plateRecipe.ts, recipeBuilder.ts, served.ts, myMeals.ts, JourneyScreen.tsx, App.tsx, RecipePage.tsx, RecipePhotos.tsx (the gallery), PastMealsBox.tsx, Served.tsx, and PickSheet in PlanScreen.tsx.
- Seen, not built: in the sheet Plan it a cooked meal still says Planned; B188; a joined photo stands lower on the Plate; long food names run over the grams box.
- No app code changed since 0.4.43. The last full run was on 0.4.43, 315 of 315.
