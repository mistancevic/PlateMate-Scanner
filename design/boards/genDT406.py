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
  ("Topic", "One topic: the numbers of each part of a recipe."),
  ("The request", "Coach Milan, 30 December, 07:53, after a test with his Creme and Berliner: the grams are the only thing missing. 31 December, 14:57: how do I get the sum of a part? 15:06: By part is in conflict with the regular Nutrition table. Move it, put it into the parts, and let a link in the total open the table."),
  ("Story", tk["story"]),
  ("What I propose", "<b>1. By part leaves the Nutrition table.</b> That table is about the whole recipe.<br><b>2. In Foods each part ends with its total:</b> Total, its PD, and its weight, right under the weights of its foods.<br><b>3. Under the total a link, Nutrition.</b> It opens the regular Nutrition table for that part, right there. A second tap closes it."),
  ("Why this helps", "One table in the whole app, no second design. The total stands where I weigh the foods. The page is calm until I ask for more."),
  ("How to read it", "Total is the whole part, as the foods above it: 520 g dough for all 6. For one serving I open the table: 87 g in the column 1."),
  ("Ten parts", "Each part has only its total and its link. The tables stay closed until I open one."),
  ("Where", "Everywhere a recipe has parts: my recipe, one from my coach, from a member or from a link."),
  ("Design rules", "D16: the link is blue words, alone on its row, on the right. It carries the sign of the letters in the PD card: › opens, ⌃ closes. Proposed for D16, one sentence: <b>Such a word may also open what is right under it; then it carries › and, when open, ⌃.</b>"),
  ("The product model", "No change."),
  ("New words", "None. Total, PD, Nutrition and Other are in the app already, in all three languages."),
])
y = 30
y = t.band(y, "By part leaves the Nutrition table and moves into Foods", N)
y = t.row(y, 1, "My recipe with two parts, for 6", "", [
  ("a", "w-1", "Today", "now", "By part is a second table with its own design. No weight, no sum."),
  ("b", "n-1", "New", "new", "The Nutrition table is only about the recipe. Each part has its total in Foods. (The blue lines only mark what is new.)")], [])
y = t.row(y, 2, "I open the table of a part", "", [
  ("a", "n-2a", "Foods", "new", "Tap Nutrition under Skyr cream."),
  ("b", "n-2b", "The table opens", "new", "The regular Nutrition table, for the cream: 50 g for 1, 300 g for all 6."),
  ("c", "n-2c", "I close it", "new", "Tap Nutrition again.")], [])
y = t.row(y, 3, "Three parts, and a food with no part", "", [
  ("a", "w-3", "Today", "now", "The icing sugar is missing in By part."),
  ("b", "n-3", "New", "new", "Other has its total too. 520 + 300 + 60 + 18 = 898 g, the whole recipe.")], [])
ROW = y; y = t.row(y, 4, "One portion", "", [
  ("a", "n-one", "New", "new", "One column, the whole recipe.")], [])
D = t.X(1) - t.X(0); GN.SX += D
y = max(y, t.row(ROW, 5, "A recipe from my coach", "", [
  ("a", "w-4", "Today", "now", "By part in the old table."),
  ("b", "n-4", "New", "new", "The same total and link.")], [])); GN.SX -= D
y = t.band(y, "Languages: a small phone, 360 px", N)
ROW = y; y = t.row(y, 6, "Deutsch", "", [("a", "n-de", "Lebensmittel", "new", "Nothing is cut.")], [])
GN.SX += D
y = max(y, t.row(ROW, 7, "Srpski", "", [("a", "n-sr", "Namirnice", "new", "Nothing is cut.")], [])); GN.SX -= D
ya = max(y, 30 + int(os.environ.get("CARD_H", "1300")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One small release, planned as 0.4.41.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "760")))
write(t, sys.argv[1], "DT406 " + tk["title"],
  "One topic. Drawn on 31 December 2026 on main 0.4.40. Every picture is the real app; what is new is set in. Checks: Middle.",
  W, end + 20, legend("Left: the request and the proposal. Right: as it is, then new. Bottom: the criteria."))
