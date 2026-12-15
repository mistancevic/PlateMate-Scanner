# B184 (build chat, 15 December 2026): the PD number runs into Energy, Weight and Protein. Pictures from shotB184.cjs: the
# real app of main 0.4.14, and the same pages with the card drawn to the edges (way D, 20:10).
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["new"] = ("#2a72d9", "New, built in 0.4.15")
GN.CH["now"] = ("#53627f", "As it is, main 0.4.14")
GN.CH["option"] = ("#b26a00", "Looked at, not proposed")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("B184", json.load(open(f"{HERE}/assetsB184.json")), json.load(open(f"{HERE}/sizesB184.json")))
tk = json.load(open(f"{HERE}/ticketB184.json"))
N = "<b>New:</b> "
metric = table(["PD and the three on the right", "As it is, 0.4.14", "New"], [
  ["The Plate, Srpski, 360 px, 13,3", "29 px covered", "13 px free, number 83 px"],
  ["The Plate, German, 390 px, 14,5, 2.005 kcal", "14 px covered", "26 px free, number 84 px"],
  ["The Plate, English, 320 px, 13.3", "65 px covered", "13 px free, number 65 px"],
  ["A recipe's page, 360 px, 14.5, 2,005 kcal", "5 px covered", "13 px free, number 79 px"],
  ["The Plate, 360 px, a PD under 10, 5,4", "20 px free", "60 px free, number 84 px"],
  ["The number's top against Energy's", "4 px lower", "level, within 1 px"],
  ["The number's foot against Protein's", "6 px lower", "level, within 1 px"],
  ["The card's height", "218 px", "218 px"]])
card = [
  ("What this is", "A bug, seen by Coach Milan on board DT379. Built as 0.4.15."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 15 December 2026, 09:52, on board DT379 in Srpski: 13,3 stands over Energija, Težina and Proteini. Maybe only in languages other than English; check the widest values, 25.0, 23.9, 19.9, 16.9. The job: read what this plate gives me at a glance."),
  ("Problem", "The PD number is always 84 px, and Energy, Weight and Protein never move. With two digits there is no room for both. It is not only Srpski, and not only the widest values: all digits are equally wide, so 10.0 covers as much as 25.0. In English too, on a 360 px phone."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "19:26, on the first drawing (C): I dont like it. Dont change the rule (D14). 20:07: Don you havr more options. 20:10: It seems D may work. 20:18: I think it should be aligned on the right side so closer to Energy, Weight, Protein. Check the alignment of the hight of PD number and these three metrics. 20:28: Where is the best position? Left as it was before, right as it is in an example, or centered? 20:38: move it to the left. 20:51: But hight is not aligned with the three metrics."),
  ("2. The solution", ""),
  ("Now, main 0.4.14", "On the Plate the PD card stands inside the white card, with space around it and 20 px inside on each side. That space is missing for the number."),
  ("Proposed, D", "On the Plate the PD card goes to the edges of the white card. On a recipe's and a meal's page it is already wide, so it gets 16 px inside in place of 20. The number keeps its size, 83 to 84 px at 360. Only where there is still no room, on a small phone or with four digits of energy, it takes the biggest size that fits. The number stays on the left, under the word PD, and the three are exactly as high as its digits: Energy at the top, Weight in the middle, Protein at the foot, at every size of the number."),
  ("What it costs", "On the Plate the card has straight corners. On the other pages they stay round. With a PD under 10 there are 60 px between the number and the three at 360 px."),
  ("Looked at, not proposed", "A, the digit after the comma small. B, one size for every PD. C, the first drawing. E, no digit after the comma from 10 up. F, slimmer digits and smaller names. And the three under the number, which goes against D14. And D with the number centered or on the right. Rows 6 to 8."),
  ("Decision", "Coach Milan, 15 December 2026, 21:02: Go. Built as 0.4.15, merged into main."),
  ("Product model", "No change. It builds on the line The Plate: Foods: the numbers."),
  ("3. The metric", ""),
  ("Counted", metric),
]
t.card("The PD card goes to the edges", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.14: the number covers Energy, Weight and Protein", 4)
y = t.row(y, 1, "From Today to the Plate", "Srpski, 360 px", [
  ("a", "a-1a", "Today", "now", "A plate waits. I tap Plate (Tanjir)."),
  ("b", "a-1b", "The Plate", "now", "13,3 stands over Energija, Težina and Proteini: 29 px covered.")], ["Plate"])
y = t.row(y, 2, "The same card elsewhere", "other languages, phones and pages", [
  ("a", "a-2a", "A recipe's page", "now", "English, 360 px. 14.5 touches Energy, Weight and Protein when energy has four digits."),
  ("b", "a-2b", "German, 390 px", "now", "14,5 stands over Energie, Gewicht and Protein: 14 px covered."),
  ("c", "a-2c", "English, 320 px", "now", "13.3 covers the names and part of the values: 65 px. The arrow after the letters stands outside its box."),
  ("d", "a-2d", "A meal's page", "now", "Srpski, 360 px. Nothing covered, but only 5 px between them.")], [])
y = t.band(y, "New: the PD card goes to the edges of the white card", 4)
y = t.row(y, 3, "From Today to the Plate", "Srpski, 360 px", [
  ("a", "a-1a", "Today", "same", "No change."),
  ("b", "d-3b", "The Plate", "new", N + "the card goes from edge to edge, with straight corners. 13,3 keeps its size (83 px) beside Energija, Težina and Proteini, and level with them. The card is as high as before."),
  ("c", "c-3c", "The height, as it is", "now", "Close up, 5,4. The yellow lines run along the top and the foot of the number. Energija starts 4 px above it, Proteini ends 6 px above its foot."),
  ("d", "c-3d", "The height, new", "new", N + "Energija starts and Proteini ends where the number does, and Težina is in the middle. Only the tail of the comma hangs below the line.")], ["Plate"])
y = t.row(y, 4, "The Plate in other languages and sizes", "", [
  ("a", "d-4a", "German, 390 px", "new", N + "14,5 at 84 px, beside 2.005 kcal and level with the three."),
  ("b", "d-4b", "English, 320 px", "new", N + "still not enough room on a very small phone, so 13.3 goes down to 65 px, and the three stand closer together, as high as the number. The arrow after the letters stands inside its box."),
  ("c", "d-4c", "A PD under 10, 360 px", "new", N + "5.4 at 84 px, on the left under PD, as before. Now level with the three.")], [])
y = t.row(y, 5, "A recipe's page and a meal's page", "360 px", [
  ("a", "d-5a", "A recipe's page", "new", N + "the card keeps its width and its round corners; a little less space inside. 14.5 at 79 px, because energy has four digits; the three are as high as the number."),
  ("b", "d-5b", "A meal's page", "new", N + "the same. 13,3 at 84 px.")], [])
y = t.band(y, "Looked at, not proposed", 4)
y = t.row(y, 6, "Other ways inside rule D14", "Srpski, 360 px", [
  ("a", "o-6a", "C. Smaller when it must be", "option", "The first drawing. 13,3 at 63 px, 5,4 at 84 px. 19:26: I dont like it."),
  ("b", "o-6b", "A. A small digit after the comma", "option", "13 at 81 px. The digit after the comma is easier to miss."),
  ("c", "o-6c", "E. No digit after the comma from 10 up", "option", "13 at 84 px, but 13,3 reads as 13."),
  ("d", "o-6d", "F. Slimmer digits, smaller names", "option", "13,3 at 76 px. Everything stands closer together.")], [])
y = t.row(y, 7, "More", "Srpski, 360 px", [
  ("a", "o-7a", "The three under the number", "option", "Against rule D14. The card grows from 218 to 307 px."),
  ("b", "o-7b", "B. One size for every PD", "option", "5,4 gets as small as 13,3: 63 px.")], [])
y = t.row(y, 8, "Where the number stands", "Srpski, 360 px, a PD under 10", [
  ("a", "o-8a", "D, centered", "option", "The number lines up with nothing, and it moves when the plate changes."),
  ("b", "o-8b", "D, on the right", "option", "Drawn at 20:25. 12 px from the three, but the word PD stays alone in the corner."),
  ("c", "o-8c", "D, on the right with PD above it", "option", "PD moves with the number, so it stands at a new place with each number.")], [])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1500")); agreeH = int(os.environ.get("AGREE_H", "900"))
W = t.X(4) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.15. Built, merged into main.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "B184 " + tk["title"],
  "Drawn 15 December 2026 by the build chat, redrawn 21:00 (way D, the number on the left, the three exactly as high as it), Go 21:02. Pictures from the real app, main 0.4.14; the new card drawn into the real pages. Built as 0.4.15. Kanban: Done.",
  W, end + 40, legend("Left: the request, the solution, the metric. Right: the flow as it is, then the new one. Bottom: the agreement. Blue line around a card: new. Grey line: the card as it is."))
