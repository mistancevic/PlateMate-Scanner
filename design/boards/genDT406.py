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
  ("Topic", "One topic: what By part says about each part."),
  ("The request", "Coach Milan, 30 December, 07:53, after a test with his Creme and Berliner: the grams are the only thing missing on the card."),
  ("Story", tk["story"]),
  ("What I propose", "<b>Each part gets its PD and its numbers in the columns of the table above: 1, and all 6.</b> The part and its PD stand on the first line. Under it: Weight, Energy, Protein."),
  ("What it counts", "All 6: the foods of the part together, 520 g dough. 1: that divided by the servings, 87 g. There is no selection. Both follow the count of servings in Recipe builder. PD is the same for 1 and for all."),
  ("What it answers", "What each part brings: the dough has PD 3.0, the cream 17.6. And how much of it to make, and to weigh for one."),
  ("Ten parts", "Coach Milan, 31 December, 13:16: columns do not work when there are ten. The columns here are servings, never parts. More parts only make the block longer (2c)."),
  ("Foods with no part", "Today they are missing in By part, so the parts do not add up to the recipe (2a). Now they stand last, as <b>Other</b> (2b). Foods has this word already."),
  ("Before cooking", "The app knows the grams from Foods. A baked Berliner weighs less than its dough. So one line says it: weigh the dough before baking. The cream is not cooked, its grams fit at any time."),
  ("Where", "Everywhere By part is today: my recipe, a recipe from my coach, a member's recipe. It is one block."),
  ("Design rules", "No new rule. The same columns, names and units as in the Nutrition table (DT356); numbers aligned right."),
  ("The product model", "No change."),
  ("New words", "<b>The weight is before cooking, as in Foods.</b><br>Deutsch: Das Gewicht gilt vor dem Garen, wie unter Lebensmittel.<br>Srpski: Težina je pre kuvanja, kao u delu Namirnice.<br>Weight, Energy, Protein and PD are in the app already."),
  ("Not in this ticket", "The weight after cooking. The app does not know it."),
])
y = 30
y = t.band(y, "New: what each part brings", N)
y = t.row(y, 1, "My recipe with two parts, for 6", "", [
  ("a", "s-top", "My recipe", "same", "Tap the letters. The Nutrition table opens, By part stands at its end."),
  ("b", "w-1", "By part today", "now", "The whole block, from the PD card to Foods. By part has no weight and no sum."),
  ("c", "n-1", "By part", "new", "Each part for 1 and for all 6. (The blue line only marks what is new.)")], [])
y = t.row(y, 2, "More parts, and a food with no part", "", [
  ("a", "w-3", "By part today", "now", "The icing sugar is missing."),
  ("b", "n-3", "By part", "new", "Other holds it. Together the parts are 150 g for 1, as in the table above."),
  ("c", "n-ten", "Ten parts", "new", "It gets longer, and nothing gets smaller.")], [])
y = t.row(y, 3, "A recipe for one portion", "", [
  ("a", "w-one", "By part today", "now", "The numbers of the whole recipe."),
  ("b", "n-one", "By part", "new", "One column, the whole recipe.")], [])
y = t.row(y, 4, "A recipe from my coach", "", [
  ("a", "w-4", "By part today", "now", "The table above is the old one, as before."),
  ("b", "n-4", "By part", "new", "The same block as in my recipe.")], [])
y = t.band(y, "Languages: a small phone, 360 px", N)
ROW = y; y = t.row(y, 5, "Deutsch", "", [("a", "n-de", "Nach Teil", "new", "Nothing is cut, long names fit.")], [])
D = t.X(2) - t.X(0); GN.SX += D
y = max(y, t.row(ROW, 6, "Srpski", "", [("a", "n-sr", "Po delu", "new", "The same in Srpski.")], [])); GN.SX -= D
ya = max(y, 30 + int(os.environ.get("CARD_H", "1300")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One small release, planned as 0.4.41.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "620")))
write(t, sys.argv[1], "DT406 " + tk["title"],
  "One topic. Drawn on 31 December 2026 on main 0.4.40. Every picture is the real app; what is new is set in. Checks: Light.",
  W, end + 20, legend("Left: the request and the proposal. Right: as it is, then new. Bottom: the criteria."))
