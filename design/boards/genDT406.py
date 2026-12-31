# DT406, drawn 31 December 2026 on main 0.4.40. Pictures: shotDT406.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, legend, write
GN.NH = 67
GN.CH["now"] = ("#53627f", "As it is, 0.4.40")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT406", json.load(open(f"{HERE}/assetsDT406.json")), json.load(open(f"{HERE}/sizesDT406.json")))
tk = json.load(open(f"{HERE}/ticketDT406.json"))
N = 3
W = t.X(N) - 90 + 40 + 36
t.card(tk["title"], [
  ("Topic", "One topic: the weight of each part in By part."),
  ("The request", "Coach Milan, 30 December, 07:53, after a test with his Creme and Berliner: the grams are the only thing missing on the card."),
  ("Story", tk["story"]),
  ("What I propose", "<b>A column Weight, g, before kcal.</b> It is bold, because it is the number I need at the scale.<br><b>The look of the table above:</b> the headings stand on one line with their units, the columns hold only numbers. Four columns fit this way, also in Deutsch at 360 px."),
  ("Foods with no part", "Today they are missing in By part, so the parts do not add up to one serving (2a). Now they have a last row, <b>Other</b> (2b). Foods has this word already."),
  ("Before cooking", "The app knows the grams from Foods. A baked Berliner weighs less than its dough. So one line says it: weigh the dough before baking. The cream is not cooked, its grams fit at any time."),
  ("Where", "Everywhere By part is today: my recipe, a recipe from my coach, a member's recipe. It is one block."),
  ("Design rules", "No new rule. Numbers aligned right, units in the headings, as in the Nutrition table (DT356)."),
  ("The product model", "No change."),
  ("New words", "<b>The weight is before cooking, as in Foods.</b><br>Deutsch: Das Gewicht gilt vor dem Garen, wie unter Lebensmittel.<br>Srpski: Težina je pre kuvanja, kao u delu Namirnice."),
  ("Not in this ticket", "The weight after cooking. The app does not know it."),
])
y = 30
y = t.band(y, "New: the weight of each part", N)
y = t.row(y, 1, "My recipe with two parts, for 6", "", [
  ("a", "s-top", "My recipe", "same", "Tap the letters. The Nutrition table opens, By part stands at its end."),
  ("b", "w-1", "By part today", "now", "kcal, protein and PD, no weight."),
  ("c", "n-1", "By part", "new", "One serving: 87 g dough, 50 g cream. (The blue line only marks what is new.)")], [])
y = t.row(y, 2, "Three parts, and a food with no part", "", [
  ("a", "w-3", "By part today", "now", "The icing sugar is missing."),
  ("b", "n-3", "By part", "new", "Other holds it. Together the parts are one serving, 150 g.")], [])
y = t.row(y, 3, "A recipe for one portion", "", [
  ("a", "w-one", "By part today", "now", "The numbers of the whole recipe."),
  ("b", "n-one", "By part", "new", "The same, with the weight.")], [])
y = t.row(y, 4, "A recipe from my coach", "", [
  ("a", "w-4", "By part today", "now", "The table above is the old one, as before."),
  ("b", "n-4", "By part", "new", "The same block as in my recipe.")], [])
y = t.band(y, "Languages: a small phone, 360 px", N)
ROW = y; y = t.row(y, 5, "Deutsch", "", [("a", "n-de", "Nach Teil", "new", "The headings stay on one line. A long name of a part takes two.")], [])
D = t.X(2) - t.X(0); GN.SX += D
y = max(y, t.row(ROW, 6, "Srpski", "", [("a", "n-sr", "Po delu", "new", "The same in Srpski.")], [])); GN.SX -= D
ya = max(y, 30 + int(os.environ.get("CARD_H", "1300")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One small release, planned as 0.4.41.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "620")))
write(t, sys.argv[1], "DT406 " + tk["title"],
  "One topic. Drawn on 31 December 2026 on main 0.4.40. Every picture is the real app; what is new is set in. Checks: Light.",
  W, end + 20, legend("Left: the request and the proposal. Right: as it is, then new. Bottom: the criteria."))
