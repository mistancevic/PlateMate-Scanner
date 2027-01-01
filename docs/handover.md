# Chef Mealan handover

The latest handover lives here, in the repo, so a new chat can start from it with the repo alone. Each new handover replaces the State below; this file holds one State, the current one. Older states are in docs/handover-archive.md: do not read it, search in it by ticket id when you need it.

## Start of a new chat

1. Read this file, docs/product-model.md, docs/product-model-4.0-proposal.md and docs/ticket-form.md. docs/backlog.json is big (670 KB): never read it whole, use the command under How the work runs.
2. Ask for write access to this repo (push). Without it nothing can be committed, merged or drawn into the repo. A new session often refuses the first request because its connection to GitHub is not ready (Coach Milan 29 November 22:54: it happened in three new chats, and worked a minute later). So a refusal is not reported: wait one minute and ask again, up to three times. Only a third refusal is told to him, before any other work.
3. Work from the state below. Do not ask again what this file answers.

## Starter prompt for a new chat

Coach Milan pastes this whole block into a new chat. Keep it current with every handover (Coach Milan 23 November 23:34: always the full prompt, never a short one).

```
You are continuing Chef Mealan with me, Coach Milan. The repo is mistancevic/PlateMate-Scanner on GitHub, and you need push access to it.

Start in this order, with no message to me in between:
1. Read the newest claude/chef-mealan-handover-*.md note in this Project and the Project notes claude/chef-mealan-ticket-form.md and claude/chef-mealan-product-model.md. They need no repo.
2. Then ask for push access to the repo. A new session often refuses the first request, because its connection to GitHub is not ready yet. If it is refused, tell me nothing, wait one minute and ask again, up to three times. Only if the third try is refused, tell me, before any other work.
3. Then read in the repo: docs/handover.md (the state, the open tickets, the canvas and the release steps), docs/ticket-form.md (how a ticket and its board are written), docs/product-model.md (what the product is made of: the words and the rules; read it before any ticket) and docs/product-model-4.0-proposal.md (the new text, it waits for my Go). Never read docs/backlog.json or docs/handover-archive.md whole: they are big. docs/handover.md has the command for the open tickets.
Do not ask me again what these answer.

How we work:
- Flow per ticket: Brainstorm, Draw (the board on the canvas), Go, build, checks, merge into main, merge report.
- Boards are the truth. Draw before code, bugs too. A Go needs a board I have seen. One board per ticket, named by its id.
- A board is a prototype: the flow as it is now, from its first screen to its end, then the new flow whole below it. Unchanged screens are drawn again and marked No change. A blue outline for what is new, yellow notes, a screen id on every screen (B165.1a). Every arrow is a tap. A scrolled screen is one tall picture. The flow before is labelled by version, "Before, 0.3.191" or "In main, 0.3.x, not on Preview yet", never "Today".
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

Where we are (1 January 2027, 19:45): main is 0.4.43. We change the product to a new model, and it goes to people as 0.5.1. Read the boards in this order, all on the page Brainstorm:
- DT411 (Stories365): the way to 0.5.1. Architecture, where the data goes, the size of the app, nine steps. I agreed with the order on 1 January, 19:28.
- DT412 (Stories366): step 0, the product model 4.0, old text beside new. It waits for my Go. No code before it.
- DT409 (Stories363): step 4, Recipe builder is one page that grows, and the Plate is the block where the foods go.
- DT410 (Stories364): step 5, Scan in the middle of the menu. Its board is out of date: I cut Served on 1 January, 17:49.

The idea in my words: everything I put together is a recipe, steps only make it longer. Recipes is the list. Meal is a label in a slot of the Plan, and the time belongs to the Plan. A scan is temporary. Recipes is what I make, my days are what I eat. Components keep their functional value, we just combine them. No jump from one screen to another.

Your first work in the new chat:
1. If I have not said it yet, ask me for the Go on DT412, one question. With my Go: replace parts 1 to 7 of docs/product-model.md with the text of the proposal, add the line in the log, update the Project note claude/chef-mealan-product-model.md, take the proposal file out, close DT412.
2. Redraw DT410: Make a recipe takes the place of Keep in Recipes, Served goes out of its words, and two screens are new: the goulash as a home version, and the same dinner taken again from my past meals.
3. Draw step 1, the safety net (0.4.44): the number of Served on Metrics (numbers only, no names), a test account with everything people may have today, size limits in npm test, and DT398, the message when a newer version is there.

How the steps are released: one ticket, one board and one Go for each step. The stored shape does not change until 0.5.1 is live. Steps 1 to 3 may go live early, steps 4 to 7 go live together. Only Urgent comes between. DT407, DT388, DT389, DT384 and DT354 wait until 0.5.1; B185 is solved in step 6, DT396 in step 7. Business is a list of its own: PR1, OP9, OP8, CR1a. DT408 is parked.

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
- A walkthrough: `CHROME=/usr/bin/google-chrome node --import tsx tests/flows/<name>.cjs`. It runs the built app, so `npm run build` first. All of them: `CHROME=/usr/bin/google-chrome node scripts/run-flows.cjs > run.log 2>&1` in the background, about 106 minutes for 315. REDUCED="why" for Light and Middle.
- The canvas files are not in the repo. In a new workspace make a folder, for example /home/claude/canvas2/project, and fetch the files of the ticket canvas into it (list_files, read_file), at least canvas.json, Kanban.dc.html and the board you change. CANVAS_DIR points to it.
- A new board: pictures of the real app with design/boards/shot<ID>.cjs, uploaded as assets of the canvas, their addresses in assets<ID>.json; words and criteria in ticket<ID>.json; gen<ID>.py makes the board (copy genDT410.py for screens, genDT412.py for text and tables). Then: an entry in canvas.json, the ticket in docs/backlog.json, `CANVAS_DIR=... python3 design/boards/pages.py` (let it finish, no pipe to head), `KANBAN_H=5800 CANVAS_DIR=... python3 design/boards/genKanban.py`.
- Look at a board before it goes out: `node design/boards/render.cjs <file> <width> [assets<ID>.json <folder>]`, then /tmp/board.png.
- To the canvas: get_artifact for the live version, then publish_files with that base_version and the paths project/...; say updated, never published.
- His own photos (packs, quark, brownie, dish, step) are assets of the ticket canvas, never in this public repo. Their addresses there: packs /_blob/83eb6d5fb5d6d79906cd62db02543358, quark /_blob/51eb1d6b1703f8d1eed802ab2ee2d901, brownie /_blob/5312fa20c8f46a8ba5951084b1dd07ba, dish /_blob/76bb1a38eb3226ed76d0d63c077260fd, step /_blob/c35e0d6f07a2ea127beb41bcbf6562fb (read_asset gets them). shotDT409.cjs and shotScan.cjs read them from the folder in DT409_PICS.
- Next free board: Stories367. Next free ticket: DT413. When the next ticket is done, DT402's board (Stories352) moves to Later and parked.

## State, 1 January 2027, 19:45 (DT412 drawn: product model 4.0, waits for his Go; he switches to a new chat)

- 19:28, his Yes to the order of DT411, and: prepare it, and tell me when it is time for a new chat. DT412 is step 0: board Stories366, text in docs/product-model-4.0-proposal.md, both made by design/boards/genDT412.py. The model in force is 3.16.
- What 4.0 changes: R1, R2, R3, R6, R7, R8, R11, and R12 is new (Scan). R4, R5, R9, R10 keep their meaning in fewer words. The words New plate, Saved, Served, My meals and the tags Meal and Recipe go. The filter in Recipes has two sources, My recipes and Others; what I ate is in my days and in From my past meals.
- Claude's own additions, for him to see: a long press on Scan opens Barcode and Label as on the Plate today; a correction of a recipe leaves the meals planned ahead as they are, and the page offers to change them (open, for step 6).
- DT411 (Stories365), measured on 0.4.43: one app file of 4,994 KB, 1,418 KB compressed; our server sends it uncompressed when run on this computer, what Google does on the way is not known. Languages 1,451 KB, barcode reader 418 KB, motion 199 KB, re2js (owner's evals) 145 KB. App.tsx 3,631 lines, JourneyScreen.tsx 3,552, index.css 4,251, server.ts 2,844. Not used, first look: 282 style names, 193 lines of text, 72 exports. Copied code 0.07%. The 900 KB on the board is an estimate.
- Data: recipes, meals in days, past meals and photos do not change. To move last (0.5.2): Served with its note and menu photo (not eaten: a recipe; eaten: note and menu photo go to the meal), and a plate that has only a photo.
- Files for the change: onePlate.ts, slotPlate.ts, plateRecipe.ts, recipeBuilder.ts, served.ts, myMeals.ts, JourneyScreen.tsx, App.tsx, RecipePage.tsx, RecipePhotos.tsx (the gallery), PastMealsBox.tsx, Served.tsx.
- Seen, not built: in the sheet Plan it a cooked meal still says Planned; B188; a joined photo stands lower on the Plate; long food names run over the grams box.
- Not done: DT410's board is not redrawn. No app code changed since 0.4.43. The last full run was on 0.4.43, 315 of 315.
