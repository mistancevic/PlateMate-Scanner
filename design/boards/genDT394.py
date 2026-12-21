# DT394: Prepare it knows how many I cook. Moved out of DT385 on 21 December 2026, 16:48 (Coach Milan: this can go to the other
# ticket and not block us to code what we have). Pictures: shotDT385.cjs, job nz.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "On main 0.4.19, with DT385's recipe page")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT394", json.load(open(f"{HERE}/assetsDT385.json")), json.load(open(f"{HERE}/sizesDT385.json")))
tk = json.load(open(f"{HERE}/ticketDT394.json"))
N = "<b>New:</b> "
card = [
  ("What this is", "Row 8 of DT385, I cook it and pick how many, moved here on 21 December, 16:48, so DT385 can be coded as it stands."),
  ("The request", "Coach Milan, 16:46: is this correct flow? Asking about number of portions during the step that is already for preparing it? 16:48: draw it; this can go to the other ticket and not block us."),
  ("Story", tk["story"]),
  ("The idea", "The place is right: the count must be known before I weigh. The form was not: a full card with a question stops me when I want to start. So Prepare it asks nothing. It opens on Get it ready with the known count, the recipe's or the plan's, and says it in one line with a pen. The pen opens the chips. The default costs no tap; a change costs one."),
  ("The page", "With it, the Servings block leaves the recipe's page: the page shows the recipe as written, and how many I cook is set where I cook."),
]
t.card("Prepare it knows how many", card)
y = 30
y = t.band(y, "As it is: main 0.4.19, with DT385's recipe page", 3)
y = t.row(y, 0, "I cook Lentil soup", "", [
  ("a", "z-0", "Lentil soup", "now", "The Servings block is on the page, over Foods (marked). I tap Prepare it at the steps."),
  ("b", "z-raw", "Prepare it", "now", "Get it ready, with the count I set on the page.")],
  ["Prepare it"])
y = t.band(y, "New: one line, and a pen", 3)
y = t.row(y, 1, "I cook Lentil soup", "One tap per arrow", [
  ("a", "z-a", "Lentil soup", "new", N + "no Servings block on the page: Makes 3 servings is the last line of Foods. I tap Prepare it."),
  ("b", "z-b", "Prepare it", "new", N + "it opens on Get it ready and asks nothing. One line at the top: For 3 servings, Lentil soup makes 3, and a pen. I tap the pen."),
  ("c", "z-c", "Another count", "new", N + "the chips 1 to 5 open under the line, 3 picked. A tap on another changes the amounts and the steps at once.")],
  ["Prepare it", "The pen"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1300")); agreeH = int(os.environ.get("AGREE_H", "860"))
W = t.X(3) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT394 " + tk["title"],
  "Moved out of DT385 on 21 December 2026. Every picture is the real app on main 0.4.19 with DT385's recipe page; what does not exist yet is set in. Checks: Full. Kanban: Next. No Go yet.",
  W, end + 40, legend("Left: the request and the idea. Right: as it is, then the new flow. Bottom: the criteria."))
