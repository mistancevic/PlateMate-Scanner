# DT373, slice D of the redesign: Today, clean (build chat, 11 December 2026; the Navigator's note
# claude/chef-mealan-navigator-to-build-slices-a-to-d.md, board P6 part 3, finding F15). Pictures from shotDT373.cjs and
# the Navigator's own pictures of P6 (p6-*).
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from genNavTicket import T, table, legend, write
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT373", json.load(open(f"{HERE}/assetsDT373.json")), json.load(open(f"{HERE}/sizesDT373.json")))
tk = json.load(open(f"{HERE}/ticketDT373.json"))
N = "<b>New:</b> "
metric = table(["Today, a lunch eaten", "As it is, 0.4.2", "New"], [
  ["Kinds of block", "9", "2"],
  ["Blocks asking for a tap not about today's meals", "4: To set, 2 new ways, the Chef's strip, Open", "0"],
  ["Height of the page", "2,198 px, two and a half screens", "one screen, 844 px"],
  ["Places that ask how the lunch was", "2: the strip and How was it?", "1: the meal, opened"]])
blocks = table(["On Today in 0.4.2", "Where it goes"], [
  ["My goal and the day's numbers", "stays"],
  ["To set: where you shop", "Me, where it already shows"],
  ["2 new ways to use Chef Mealan", "How to, behind Show me how in the Chef's sheet"],
  ["The blue strip: Eaten 18:00, the Chef asks how it carried you", "the meal, opened in the Plan (F16's words)"],
  ["Open: a draft on the Plate", "the Chef: the dot and the tag Draft on A meal (DT370)"],
  ["Next: dinner, What's in the plan, Today's meals", "one block: Today's meals"],
  ["Tomorrow, Earlier", "the Plan (proposed)"]])
card = [
  ("What this is", "Slice D of the redesign, drawn by the Navigator chat on P6, part 3 (finding F15, Today is a salad). Last of four, after A (DT370), B (DT371) and C (DT372). It builds on the product model 3.0 on DT370's board: Today is the Plan's page for today."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan's own look, 7 December 2026, after the Navigator's scenario 1. The job: see how my day stands. What stood in the way: did not find it or did not understand it. Today holds nine kinds of block; news and reminders look like the blocks that matter; a blue strip circles around its own action points. Why now: the Chef takes the open plate (DT370) and the Plan keeps eaten or not (DT371), so Today can hold only its own."),
  ("Problem", "Today mixes my day with news, reminders, a draft, other days and a question about one meal, at the same weight. The day's state is two and a half screens long."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "7 December 2026, 15:10: The problem is now with Today screen. It is a salad there. We have several blocks and it feels overwhelming. On top are some news or say notifications but they look the same as other important blocks related to the purpose of the app. Then there is blue stripe with again some circling around CTA and annoying action points. 15:25: Chef's popup is now filling with everything that Today carried. That may be overwhelming and potentially requires scrolling. 16:03: Redraw."),
  ("2. The solution and the decision", ""),
  ("Now, main 0.4.2", "Nine kinds of block, DT373.1a."),
  ("Proposed: block by block", blocks),
  ("The rule", "Each thing lives with its subject, not in a common inbox. The Chef keeps its fixed size: the starts, Ask and Show me how, nothing more."),
  ("Looked at, not chosen", "Moving Today's items into the Chef's sheet: it fills and scrolls (15:25). A news badge on the Chef's dot: the dot has one meaning, a plate left open."),
  ("Decision", "Board P6, part 3, 7 December 2026 16:03 (redrawn) and 8 December. Passed to the build chat on 11 December, 08:13."),
  ("Still to decide, with the Go", "1. Tomorrow and Earlier: they leave Today for the Plan (drawn so), or stay under the meals.<br>2. F16, the Chef's question with its new words, How do you feel after it?: built here (proposed).<br>3. How was it? on an eaten meal's row on Today: goes with the strip, the question is on the meal opened (proposed)."),
  ("3. Product model", ""),
  ("Builds on", "The model 3.0 on DT370's board: Today, the Plan's page for today: the day's numbers and today's meals. R9's strip: a draft shows in the Chef: the dot, and the tag Draft on A meal. No line of its own."),
  ("4. The metric", ""),
  ("Counted on the screens", metric),
  ("Target", "Today on one screen: the day's numbers and today's meals. today-clean.cjs counts every row."),
  ("Not shown by the pictures", "Today in Srpski and German. A day with every meal eaten. Answer tapped on the Chef's question.")]
t.card("Today, clean", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.2: Today, the whole page, a lunch eaten")
y = t.row(y, 1, "Today, all of it", "one tall picture: 2,198 px", [
  ("a", "a-1a", "Today", "now", "Nine kinds of block: My goal with <b>To set</b>, <b>2 new ways</b>, the blue strip with the Chef's question, Next: dinner, What's in the plan, Today's meals with How was it?, Tomorrow, Earlier, Older days.")],
  [])
y = t.band(y, "New: Today holds the day's numbers and today's meals")
y = t.row(y, 2, "Today, two states", "each one screen; not a path", [
  ("a", "p6-1f", "A lunch eaten", "new", N + "one block, <b>Today's meals</b>, in place of three. Lunch says Eaten 13:45 (DT371). No news, no reminder, no strip, no other days. (P6.1f)"),
  ("b", "p6-2c", "A dinner planned", "new", N + "Dinner is next and planned, so its row holds the one button of the page: <b>I ate it</b>. (P6.2c)"),
  ("c", "p6-4a", "A plate left open", "new", N + "no strip Open. The dot on Chef says a plate waits (DT370). (P6.4a)")],
  [])
y = t.band(y, "New: each other thing lives with its subject")
y = t.row(y, 3, "Where the rest is found", "each from its own place; not a path", [
  ("a", "n-3a", "Me", "same", "<b>To set: where you shop</b> already shows in Me, on the goal card. Today no longer repeats it."),
  ("b", "n-3b", "How to, from Show me how", "same", "The new ways to use Chef Mealan are in How to, opened by <b>Show me how</b> in the Chef's sheet (DT370)."),
  ("c", "p6-4c", "The lunch, opened in the Plan", "new", N + "the Chef's question is on the meal it is about, with Answer. Its words become F16's: <b>How do you feel after it?</b> (P6.4c, drawn with the old words)"),
  ("d", "n-3d", "Tomorrow, in the Plan", "same", "Tomorrow and the earlier days are the Plan's: its days row opens them, as today.")],
  [])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "6000")); agreeH = int(os.environ.get("AGREE_H", "1300"))
W = t.X(6) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.7. The points in Still to decide are drawn as proposed.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT373 Today, clean: the day's numbers and today's meals (slice D)",
  "Drawn 11 December 2026 by the build chat, for Coach Milan's Go. Slice D of the Navigator's note (board P6, part 3, page Testing Navigator; finding F15). Pictures from the real app, main 0.4.2, and the Navigator's pictures of P6 where they show the change; every picture is the phone's screen, 390 x 844, Today as it is in one tall picture. The menu shows Chef (DT370). Kanban: Next.",
  W, end + 40, legend("Left: the request, the decision, the metric. Right: Today as it is, then the new page and where the rest goes. Bottom: the agreement. Drawn in English."))
