# B184 (build chat, 15 December 2026): the PD number runs into Energy, Weight and Protein. Pictures from shotB184.cjs: the
# real app of main 0.4.14, and the same pages with the number drawn at the size that fits.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.14")
GN.CH["option"] = ("#b26a00", "Looked at, not proposed")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("B184", json.load(open(f"{HERE}/assetsB184.json")), json.load(open(f"{HERE}/sizesB184.json")))
tk = json.load(open(f"{HERE}/ticketB184.json"))
N = "<b>New:</b> "
metric = table(["PD over the rows", "As it is, 0.4.14", "New"], [
  ["Srpski, 360 px, 13,3 and 831 kcal", "29 px covered", "13 px free, number 63 px"],
  ["English, recipe, 360 px, 14.5 and 2,005 kcal", "5 px covered", "13 px free, number 75 px"],
  ["German, 390 px, 14,5 and 2.005 kcal", "14 px covered", "12 px free, number 71 px"],
  ["English, 320 px, 13.3 and 831 kcal", "65 px covered", "13 px free, number 45 px"],
  ["The card's height", "218 px", "218 px (rows under the number: 307 px)"]])
card = [
  ("What this is", "A bug, seen by Coach Milan on board DT379. Release 0.4.15."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 15 December 2026, 09:52, on board DT379 in Srpski: 13,3 stands over Energija, Težina and Proteini. Maybe only in languages other than English; check the widest values, 25.0, 23.9, 19.9, 16.9. The job: read what this plate gives me at a glance."),
  ("Problem", "The PD number is always 84 px, and Energy, Weight and Protein never move. With two digits there is no room for both. It is not only Srpski, and not only the widest values: all digits are equally wide, so 10.0 covers as much as 25.0. In English too, on a 360 px phone."),
  ("Story", tk["story"]),
  ("2. The solution", ""),
  ("Now, main 0.4.14", "84 px at every width, with every number."),
  ("Proposed", "The number takes the biggest size that fits beside Energy, Weight and Protein, 84 px at most. One digit: 84 px, as now, except on a 320 px phone. The card keeps its height, and everything under it stays where it is."),
  ("Looked at, not proposed", "The number stays 84 px and Energy, Weight and Protein move under it (row 5). The card grows by 89 px and pushes the foods down, and the title stands alone over an empty place. It also goes against design rule D14: the three stand under the title, on the right."),
  ("Product model", "No change. It builds on the line The Plate: Foods: the numbers."),
  ("3. The metric", ""),
  ("Counted", metric),
  ("Not shown by the pictures", "A meal's page: it uses the same card as the recipe's page (2a, 4a); the walkthrough checks it."),
]
t.card("The PD number takes the size that fits", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.14: the number covers Energy, Weight and Protein", 4)
y = t.row(y, 1, "From Today to the Plate", "Srpski, 360 px", [
  ("a", "a-1a", "Today", "now", "A plate waits. I tap Plate (Tanjir)."),
  ("b", "a-1b", "The Plate", "now", "13,3 stands over Energija, Težina and Proteini: 29 px covered.")], ["Plate"])
y = t.row(y, 2, "The same card elsewhere", "a recipe, German, a small phone", [
  ("a", "a-2a", "A recipe's page", "now", "English, 360 px. 14.5 touches Energy, Weight and Protein when energy has four digits."),
  ("b", "a-2b", "German, 390 px", "now", "14,5 stands over Energie, Gewicht and Protein: 14 px covered."),
  ("c", "a-2c", "English, 320 px", "now", "13.3 covers the names and part of the values: 65 px.")], [])
y = t.band(y, "New: the number takes the size that fits beside them", 4)
y = t.row(y, 3, "From Today to the Plate", "Srpski, 360 px", [
  ("a", "a-1a", "Today", "same", "No change."),
  ("b", "n-3b", "The Plate", "new", N + "13,3 at 63 px, beside Energija, Težina and Proteini. The card is as high as before, and all under it stays in place.")], ["Plate"])
y = t.row(y, 4, "The same card elsewhere", "a recipe, German, a small phone", [
  ("a", "n-4a", "A recipe's page", "new", N + "14.5 at 75 px. A meal's page has the same card."),
  ("b", "n-4b", "German, 390 px", "new", N + "14,5 at 71 px."),
  ("c", "n-4c", "English, 320 px", "new", N + "13.3 at 45 px. Still the biggest number on the card."),
  ("d", "n-4d", "One digit, 360 px", "same", "No change: 5.4 fits, so it keeps 84 px.")], [])
y = t.band(y, "Looked at: Energy, Weight and Protein move under the number", 4)
y = t.row(y, 5, "The number stays 84 px", "not proposed", [
  ("a", "o-5a", "The Plate, 360 px", "option", "The card grows from 218 to 307 px. The foods move down, and the title stands over an empty place."),
  ("b", "o-5b", "A recipe's page, 360 px", "option", "The same. A card with one digit would look different from a card with two.")], [])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1500")); agreeH = int(os.environ.get("AGREE_H", "900"))
W = t.X(4) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.15. Drawn for Coach Milan\'s Go.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "B184 " + tk["title"],
  "Drawn 15 December 2026 by the build chat, for Coach Milan's Go. Pictures from the real app, main 0.4.14; the new size drawn into the real card.",
  W, end + 40, legend("Left: the request, the solution, the metric. Right: the flow as it is, then the new one. Bottom: the agreement. Blue line around a card: new. Grey line: the card as it is."))
