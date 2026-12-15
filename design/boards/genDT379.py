# DT379 (build chat, 15 December 2026): a plate from an earlier meal opens as it is. Pictures from shotDT379.cjs (main
# 0.4.13) and Coach Milan's screenshot of 14 December 23:31. Run: python3 genDT379.py <out.dc.html>
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.13")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT379", json.load(open(f"{HERE}/assetsDT379.json")), json.load(open(f"{HERE}/sizesDT379.json")))
tk = json.load(open(f"{HERE}/ticketDT379.json"))
answers = table(["The old screen's answer", "Where it is on the Plate"], [
  ["Ate it", "Meal and day: a meal that has passed counts as eaten at its time (R9)"],
  ["Clear it", "Empty plate, under the foods"],
  ["Keep working on it", "The plate itself"],
  ["Save for later", "Not needed: a Draft waits by itself, with the dot on Plate (R9)"]])
lines = table(["Line", "English", "Srpski (confirmed by Claude)", "German (Beta)"], [
  ["plate.sinceLine (new)", "On your plate since {when}. If you ate it, choose its meal.", "Tanjir od {when}. Ako je pojeden, izaberi njegov obrok.", "Seit {when} auf deinem Teller. Wenn du ihn gegessen hast, wähle seine Mahlzeit."]])
card = [
  ("What this is", "A ticket opened at Coach Milan's word, 15 December 2026, from his own use of 0.4.13. Release 0.4.14."),
  ("1. The request", ""),
  ("Opportunity", "<b>Where it comes from:</b> Coach Milan's phone, 14 December 23:31 (DT379.3a), and his word of 15 December 07:34. <b>The job:</b> come back to a plate and go on with it. <b>What stood in the way:</b> too many steps: a screen covers the Plate and asks first. <b>Why now:</b> it stands in every plate left over three hours, before 0.4.x reaches the testers."),
  ("Problem", "A plate left in no meal for over three hours, or from another day, opens behind a screen: Did you eat it?, with Ate it, Save for later, Keep working on it and Clear it. The plate itself, its foods and its numbers, are hidden until I answer."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "15 December, 07:34: this is the screen I referred to earlier as annoying and distracting from the flow. From my perspective it is more an informative screen than part of the process and the flow. So what can we do about it to regulate the UX flow? 07:37: Draw."),
  ("2. The solution and the decision", ""),
  ("Now, main 0.4.13", "The Plate shows the screen (DT379.1b); Keep working on it opens the plate (1c). Recipe builder is covered the same way (3a, his phone)."),
  ("Proposed", "The screen goes. The plate opens as I left it, Draft (DT379.2b), with one line from Chef Mealan above Meal and day and no button. Choosing its meal is Ate it (2c, 2d); any change on the plate ends the line too."),
  ("Every answer has its place", answers),
  ("Looked at, not chosen", "A smaller box with the same four buttons: still a question before the plate. A line with one button, Choose its meal: the line already sits on top of Meal and day, whose pencil does that."),
  ("Decision", "Waiting for Coach Milan's Go."),
  ("3. Product model", "No change: it builds on R9 (no button for eating on the Plate; a Draft waits; a meal that has passed, chosen, is eaten at its time)."),
  ("4. Words", ""),
  ("One new line", lines),
]
t.card("A plate from an earlier meal opens as it is", card)
y = 30
y = t.band(y, "As it is, main 0.4.13: a screen covers the Plate and asks first", 4)
y = t.row(y, 1, "A plate from 12:58, at 23:31", "foods in no meal", [
  ("a", "a-1a", "Today", "now", "The dot on Plate: a plate waits."),
  ("b", "a-1b", "The Plate", "now", "Did you eat it? Ate it, Save for later, Keep working on it, Clear it, and the help line. The plate is hidden."),
  ("c", "a-1c", "Keep working on it", "now", "Only now the plate: its foods, Draft, the PD card.")],
  ["Plate", "Keep working on it"])
y = t.band(y, "New: the plate opens as it is, with one line", 4)
y = t.row(y, 2, "The same plate", "", [
  ("a", "a-1a", "Today", "same", "No change: the dot on Plate."),
  ("b", "n-2b", "The Plate", "new", "<b>New:</b> the plate at once, Draft. Chef Mealan's line above Meal and day: On your plate since today, 12:58. If you ate it, choose its meal."),
  ("c", "n-2c", "Meal and day", "same", "No change: the sheet, Lunch 13:45, not eaten."),
  ("d", "n-2d", "Lunch chosen", "new", "<b>New:</b> In Plan, eaten at Lunch's time (R9). The line is gone.")],
  ["Plate", "Meal and day", "Lunch"])
y = t.row(y, 3, "Recipe builder, on his phone", "0.4.13, 14 December 23:31", [
  ("a", "a-3a", "Recipe builder", "now", "His screenshot: New recipe covered by the same screen. New: Recipe builder opens with the same line, no screen (AC5).")],
  [])
y = t.row(y, 4, "Srpski and German, 360 px", "the line fits", [
  ("a", "n-4a", "Srpski", "new", "Tanjir od danas, 12:58. Ako je pojeden, izaberi njegov obrok."),
  ("b", "n-4b", "German", "new", "Seit heute, 12:58 auf deinem Teller. Wenn du ihn gegessen hast, wähle seine Mahlzeit.")],
  [])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1700")); agreeH = int(os.environ.get("AGREE_H", "1100"))
W = t.X(4) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.14. Waiting for Coach Milan\'s Go.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT379 A plate from an earlier meal opens as it is: no screen over the Plate",
  "Drawn 15 December 2026 by the build chat. Pictures from the real app, main 0.4.13, the line drawn in; DT379.3a is Coach Milan's phone. Kanban: Next.",
  W, end + 40, legend("Left: the request, the decision, the words. Right: as it is, then the new flow. Bottom: the agreement."))
