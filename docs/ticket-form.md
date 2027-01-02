# The ticket form

Decided by Coach Milan on 18 November 2026, 12:41. Used from the next ticket on, a DT or any other type, and improved as we go. The worked example is DT311: the board DT311 on canvas Page 5. Older tickets are not rewritten.

## Where a ticket lives

- The Kanban card is short: id, title, one line, and a label that names the ticket's board, for example "Board: DT311, canvas In progress". The label is text, not a link; the board's first line names the ticket and its Kanban column the same way.
- The ticket's board on the canvas carries the weight. Its title starts with the ticket id. A board is named by its ticket id, never by its file name.
- The data is in `docs/backlog.json`: `opportunity`, `problem`, `story`, `ac`, `unchanged`, `board`, `where`.

## The order of the backlog

First its group (Coach Milan, 1 January 2027, 00:18), before anything else is done for a ticket:

- **Urgent.** It happened to a real person, or it happens in normal daily use, and it loses data, stops someone or shows something wrong. Before everything else.
- **Next.** It makes one of the jobs better. In the order below.
- **Edge case.** It needs a rare situation, and nobody has met it. One line in Later and parked, and no drawing until someone meets it.

No release of ours may delete, hide or overwrite what a person stored: that is a check in every ticket, not a group.

Then the order inside Next. Coach Milan, 31 December 2026, 18:16. Three questions, in this order; the first that tells two tickets apart decides. No scores: with a handful of testers they would be guesses.

1. Can someone lose data in normal use? Then it is Urgent, not Next.
2. Which job does it help? Recipe building, then cooking and eating, then planning, then Fit (his order of 20 December 2026). What touches every job, such as an old version on the phone, stands before one job.
3. Did it happen to a real person, and how big is it? Seen before imagined, small before big.

Business tickets (pricing, mail, the address, posts) are a list of their own at the end of Brainstorm; they do not compete with the app. A new ticket gets its place by the same three questions, and I say where and why. The order in `docs/backlog.json` is the order on the Kanban.

## The board has three parts

**The vertical card, the page.** Top to bottom, in the order things happened.

1. The request
   - Opportunity, why we act: where it comes from (a tester in a test, or Coach Milan's own look, said as it is), the job, what stood in the way, why now. Kinds of what stood in the way: could not do it, a bug; could not do it, the feature is missing; too many steps; did not find it or did not understand it; a risk of a wrong tap; looks broken.
   - Problem: the pain today. No solution in it.
   - Story: what the person wants to be able to do, and why. One thought. It still holds if the design changes.
   - Coach Milan's words, with the time, when the request came from him.
2. The solution and the decision: now, proposed, what was looked at and not chosen, the decision with its time.
3. Product model: proposed change (Coach Milan 3 December 2026, 08:20 to 08:22), only when the ticket needs one: which line, its text now and its new text. docs/product-model.md changes only with the Go on the board, and code starts after that. In a brainstorm Claude answers the question asked; a bigger idea gets one line and a question.

**The screens, the design.** The step before first, then the app as it is, then the change.

**The wide block at the bottom, the agreement.** What gets built. Empty until the decision stands.

- One line: what it is, and the release.
- Acceptance criteria, what is new, as a table: #, Scenario, Given, When, Then. Only behaviour this ticket adds or changes. One behaviour per row. A concrete example. No pixels. A walkthrough check names its criterion, for example "DT311 AC1".
- Already works, must not change: preconditions, not requirements. Their walkthroughs pass untouched.
- Design details for the build.

Nothing stands twice: what is in the block is not in the card.

The generators: `design/boards/genDT308d.py` (the DT311 board) and `design/boards/genKanban.py`.

## How the screens are drawn (the house style; Coach Milan 20 November 2026, 10:37)

Coach Milan, 10:37: "From what we have Now leads towards what is the plan to be New, with remarks in yellow and arrows showing what leads to what and where to." It had to be said many times because each new board was made by copying the nearest recent board script, and the recent ones had lost the style. From now on every board follows this list, whatever script it starts from.

1. **Two whole flows, one under the other, like a prototype** (Coach Milan 20 November 2026, 16:08: "Note that as a rule!"). Top row: the current flow from its beginning to its end, every screen, left to right. Under it: the new flow, also from its beginning to its end. A screen that stays the same is drawn again in the new flow and labelled No change. A screen that changes is changed there. A screen the new flow needs is inserted where it comes in the flow. Read left to right, each row is one path a person taps through, so it can be followed like a prototype. Never only the changed screens, never Now, New, Now.
2. **Arrows between the steps of each row**, showing what was tapped and where it leads. The first screen of each row is the step before, the screen where the person starts. Every blue arrow is a tap. A screen that comes by itself, such as an answer after a wait, has a grey dashed arrow that says when it comes; no two steps of one flow stand without a connector (Coach Milan 1 January 2027, 20:27). A screen scrolled further down is the same screen: one tall picture, never two pictures with an arrow (Coach Milan 22 November 2026, 23:04, after DT337.3c and 3d).
3. **The change is drawn into the New screen**: a blue outline around what changes, and a yellow note (background #fff8d6, blue outline) next to it, saying in one or two plain lines what is new. Helpers: MARK and NOTE in `design/boards/shotB150e.cjs`; the DT331 board is the newest example. **The tap and its effect** (Coach Milan 4 December 2026, 09:31): on the screen where a tap starts, the place tapped is outlined in orange (#f0a81c); on the screen it leads to, blue marks only what the tap did, or what is new there, never what an earlier screen changed. **Words fit before a board is shown** (Coach Milan 4 December 2026, 12:55): every word drawn into a screen is checked at 390 and 360 px before the board is published: centred where D15 or the part says so, at least 12 px from its box's edges, never cut or touching a border. The drawing scripts run that check (FIT in design/boards/shotDT364.cjs).
4. **The screens are the real app** (the release as it is, and a scratch build for New), never a mockup, at 390 px, with what a signed-in phone shows (Sign out, the real commit). When a local run cannot show something, the scratch build shows it as the phone does, and the board says so in Design details.
   **The blocks are checked against the code before the board is shown** (Coach Milan 1 January 2027, 20:56): the board carries a list of its blocks, each one as it is, changed or new, with the name of the app's component; before a new block is drawn, the app is searched for one that does the job. The pictures come from a phone with recipes and meals in it, never an empty one. What the app can do and the new screen can't is said in words. Before that, docs/rules/design.md is read, and the base is the newest page of the app for the job: an old page can be in the code and still break the rules (Coach Milan 1 January 2027, 21:32). **A component of the design system is reused as it is wherever it fits. If it needs a change, or none fits, Claude says so before drawing it, and Coach Milan decides: update the component, or create a new one** (Coach Milan 1 January 2027, 21:44). The board lists these decisions with his answer; what has no answer is not ready for a Go. **Tickets that share parts are drawn from one list** (Coach Milan 1 January 2027, 22:00): design/boards/scanParts.py for DT409 to DT416. A part is changed in one ticket, and every board that uses it is drawn again the same day. The whole picture on DT411 shows what does not match yet; a ticket with an open line there gets no Go. **The main button is on the right, near the thumb** (D7, D8; Coach Milan 12 December 2026 and 2 January 2027, 01:44: far away and on the left side, why is that happening all the time): in the last row above the menu where the page allows it, in sight with no scroll, on a picture of the phone's real height. The picture script checks the side by itself (guard in design/boards/shotScan.cjs) and writes LEFT when the filled button has a button or a field to its right; every other board script gets the same check before its next picture. **Nothing the app has is invented again** (Coach Milan 2 January 2027, 02:04 and 02:07: why is that different to what we already have; topics that should not be reinvented, it breaks the process): a screen starts as the app's page, and only what he decided changes; labels, blocks and placeholders stay word for word. The picture script lists every word on a new picture that src/i18n/en.json does not have (NOT IN THE APP). Each one is either his word, or needed by the ticket and named under New words, or it goes. The board says for its first new screen, in one numbered list, all that differs from the app. What he has answered is not asked again. Every screen of one row shows the same food and the same photo (Coach Milan 1 January 2027, 22:15).
5. **Labels on each screen**: As it is today (grey), New, drawn for your approval (blue), No change (grey). The flow before names where it is, by its version: "In main, 0.3.175, not on Preview yet", never "Today", when main is ahead of Preview (Coach Milan 22 November 2026, 21:56).
6. **Media go in as canvas assets**, never inside the board file (a 7.9 MB board did not show on the phone, 19 November).
7. **Move means move** (20 November, DT331): when something moves, the board also shows the old place new, without it.
8. **When the day matters, the board says which day it is drawn on** (20 November, B153): a yellow strip on top of every screen with the date and time, and yellow date labels under days and bars. The labels are on the board only.
9. **Every screen carries its id** (Coach Milan 20 November 2026, 19:44: "IDs of each screen, we had it before"): the ticket id, the flow's number and a letter, in the screen's title: B151.1a, B151.1b for the current flow, B151.2a for the first new flow, and so on. The row's title carries the flow's id (B151.2). So a screen can be named in one word when something on it needs a change.

## The draft: before the board (Coach Milan 2 January 2027, 02:37)

His words: a temp file. You describe something that we brainstorm and create a temp drawing, so I can relate to the writing. If that matches, you add it to the design. If not, throw it away. Just like with branches and coding.

- While we brainstorm a screen, the writing and its picture go on one page, **Chef Mealan, draft**. One to three pictures, only the screen in question. It is made with design/boards/draft.py.
- **A message is never drawn by hand.** D17 and D19 in docs/rules/design.md name the component and its place: the bar at the top when something went wrong or is done, his white card for the rest (2 January 2027, 15:43).
- **A draft is free in what it asks, not in where things stand.** Each part comes from the app with its look AND its place (a photo stands under the name, D15). A new place is a change to the design system and is asked for first (2 January 2027, 15:16).
- **The pictures come into the chat as png files** (SendUserFile, one per screen), next to the writing, so he taps them and sees them (02:40). The draft page is only for when there are more than three.
- The board, the Kanban and the backlog stay as they are. Changes to scripts and texts go on a branch draft/<ticket>.
- **Keep it:** the branch goes into main, the board is redrawn with everything that follows from it. That is not a Go for code: the Go comes on the board, as always.
- **Throw it away:** nothing of it reaches the board. One line in the handover says what was tried and why not, so it is not proposed again.
- Always the same page and the same link: https://claude.ai/artifact/VavsGHsTFoxDZ2ygorszDY (slug e77c9f95-3260-4439-a4d5-e94be791f73b; publish_files with mode replace and the live base_version, so old pictures go). The next idea overwrites the last one.

## Checks: agreed before the code (Coach Milan 20 November 2026, 15:38)

Coach Milan, 15:38: "we should discuss about walkthroughs and testing before you start working on the code part ... Not every code change requires that deep testing as it doesn't touch every file."

1. **The board's agreement block has a line "Checks"**, next to the acceptance criteria. Claude proposes the level and says in one line why. The Go agrees to it. A Go without a Checks line means: ask about the checks first, then code.
2. **Always, whatever the level:** the unit tests, the build, and the new walkthrough for the ticket's criteria. When on-screen words change, the German sweep runs too.
3. **Three levels:**
   - **Light:** one screen, and nothing changes in what the app does (words, layout, a line moved). Also run the walkthroughs that open that screen. About 5 to 10 minutes. Example: DT331.
   - **Middle** (called Area until 23 November 2026; Coach Milan 08:37): a behaviour changes in one area (Clients, the Plate, Plan, Recipes). Also run every walkthrough of that area and of the code files the change touches. About 10 to 20 minutes. Example: B153, the Clients card and the client's page.
   - **Full:** all walkthroughs, about 41 minutes. For shared code everything uses (the plate and meal model, the culinary and nutrition rules, storage and sync, navigation, languages), and for a release with several tickets.
4. **If something outside the agreed set looks touched while coding**, Claude stops and asks before widening the run. Claude does not widen it silently.
5. **The merge report says the level that ran**, and the run record in `docs/qa/runs/<version>.json` says it too (`reduced` with the reason).
6. **A full run at the end of a day when lighter runs were merged that day**, so nothing the lighter sets skipped stays unseen for long. It is proposed in one line, like any other check.
