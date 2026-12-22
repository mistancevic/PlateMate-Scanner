# DT394: Prepare it knows how many I cook. Moved out of DT385 on 21 December 2026, 16:48 (Coach Milan: this can go to the other
# ticket and not block us to code what we have). Redrawn 22 December 2026 on main 0.4.21. Pictures: shotDT394.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.21")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT394", json.load(open(f"{HERE}/assetsDT394.json")), json.load(open(f"{HERE}/sizesDT394.json")))
tk = json.load(open(f"{HERE}/ticketDT394.json"))
N = "<b>New:</b> "
card = [
  ("What this is", "Row 8 of DT385, I cook it and pick how many, moved here on 21 December, 16:48, so DT385 can be coded as it stands."),
  ("The request", "Coach Milan, 16:46: is this correct flow? Asking about number of portions during the step that is already for preparing it? 16:48: draw it; this can go to the other ticket and not block us. 22 December, 16:50: a field on the right of the 5 for another number, with a maximum. 16:52: is it servings or pieces? That makes a difference. 16:58: the name may be long and break the top; I would put the name below the numbers, and on top name Steps, so we know what the numbers are for. 17:01: what happens with the recipe once we change from 3 to 8? What would come after 1e, as 1f? 17:10: no line that the last time was 8; if I want 6 this time, that is one more thing to edit. The log on the page has it."),
  ("Story", tk["story"]),
  ("The idea", "The place is right: the count must be known before I weigh. The form was not: a full card with a question stops me when I want to start. So Prepare it asks nothing. It opens on Get it ready with what the recipe makes, and says it in one line with a pen. The pen opens the chips. The default costs no tap; a change costs one."),
  ("Servings or pieces", table(["", "Lentil soup makes 3", "Oat cookies makes 18"], [["The line", "For 3 servings", "For 18 cookies"], ["Chips", "1, 2, 3, 4, 5", "9, 18, 36: half, one, two batches"], ["Field", "Other", "Other"], ["Maximum", "20 servings", "100 pieces"]])),
  ("Found while drawing", "Today I can pick 8 servings on the page, and Get it ready still lists the amounts for 3 (0b). This ticket repairs it (AC2)."),
  ("The page", "With it, the Servings block leaves the recipe's page: the page shows the recipe as written, and how many I cook is set where I cook. Cooking for 8 never changes the recipe: it makes 3 for everyone. The next time Prepare it opens with 3 again; the 8 is in the log (1f)."),
]
t.card("Prepare it knows how many", card)
y = 30
y = t.band(y, "As it is: main 0.4.21", 6)
y = t.row(y, 0, "I cook Lentil soup for 8", "", [
  ("a", "z-0", "Lentil soup", "now", "The Servings block is on the page, over Foods (marked). With + I picked 8, and Foods is for 8: 800 g lentils. I tap Prepare it."),
  ("b", "z-raw", "Prepare it", "now", "<b>A mistake in the app:</b> Get it ready lists 300 g lentils, the amounts for 3. The 8 I picked is not in the list."),
  ("c", "l-0", "A long name", "now", "The same screen with a long name: it is cut off in the top row, and nothing says that 1, 2, 3 are steps.")],
  ["Prepare it", ""])
y = t.band(y, "New: one line, a pen, and a field for another number", 6)
y = t.row(y, 1, "Servings: I cook Lentil soup for 8", "One tap per arrow", [
  ("a", "z-a", "Lentil soup", "new", N + "no Servings block on the page. Makes 3 servings is the last line of Foods. I tap Prepare it."),
  ("b", "z-b", "Prepare it", "new", N + "it asks nothing. On top Steps, the numbers, then the name. One line: For 3 servings, and a pen. I tap the pen."),
  ("c", "z-c", "How many", "new", N + "1 to 5, 3 is lit, and on the right a field, Other. A tap on a number changes the amounts at once. I tap Other."),
  ("d", "z-d", "Another number", "new", N + "the phone's number keyboard. I type 8. Nothing changes while I type. I tap Done."),
  ("e", "z-e", "For 8 servings", "new", N + "the field holds 8, no chip is lit, and the list is for 8: 800 g lentils."),
  ("f", "z-f", "The recipe, later", "new", N + "I cooked and ate it. The recipe did not change: Foods is for 3, Makes 3 servings (marked). Every time you ate it, the log under Edit recipe, says cooked for 8. Prepare it opens with 3 again.")],
  ["Prepare it", "The pen", "Other", "Done", "Cooked, and eaten"])
y = t.row(y, 2, "Pieces: I bake Oat cookies", "One tap per arrow", [
  ("a", "k-a", "Oat cookies", "new", N + "the same page: Makes 18 cookies is the last line of Foods. I tap Prepare it."),
  ("b", "k-b", "Prepare it", "new", N + "the line has the recipe's own word: For 18 cookies. I tap the pen."),
  ("c", "k-c", "How many", "new", N + "half a batch, one, two: 9, 18, 36, and the field. I tap 36."),
  ("d", "k-d", "For 36 cookies", "new", N + "the amounts are for two batches at once: 540 g oats."),
  ("e", "k-e", "Too many", "new", N + "I typed 150 in the field. It takes 100, the most, and the line under it says so.")],
  ["Prepare it", "The pen", "36", "Other, 150"])
y = t.row(y, 3, "A long name", "The same top on every step", [
  ("a", "l-a", "Get it ready", "new", N + "Steps on top names the numbers. The recipe's name stands under them, in full, on as many lines as it needs. I tap Step 1 ›."),
  ("b", "l-b", "Step 1", "new", N + "the same top on a step: only the right side changes, to 1 of 3. The step itself is as it is.")],
  ["Step 1 ›"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "945")); agreeH = int(os.environ.get("AGREE_H", "1330"))
W = t.X(6) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release, 0.4.22.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT394 " + tk["title"],
  "Redrawn on 22 December 2026 on main 0.4.21. Every picture is the real app; the top, the line, the chips, the field and the keyboard are set in. Checks: Full. Kanban: Done. Built as 0.4.22, merged into main.",
  W, end + 40, legend("Left: the request and the idea. Right: as it is, then the new flow. Bottom: the criteria."))
