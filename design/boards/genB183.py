# B183 (build chat, 12 December 2026): the pictures on Today's rows, lost with DT373. Pictures from shotB183.cjs: the real
# Today of main 0.4.8, and the same page with the pictures drawn into its rows.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.8")
GN.CH["option"] = ("#b26a00", "Option, to choose")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("B183", json.load(open(f"{HERE}/assetsB183.json")), json.load(open(f"{HERE}/sizesB183.json")))
tk = json.load(open(f"{HERE}/ticketB183.json"))
N = "<b>New:</b> "
metric = table(["Today with 4 meals, lunch eaten", "As it is, 0.4.8", "New"], [
  ["Rows with a meal that show its picture", "0 of 3", "3 of 3 (2 photos, 1 tile)"],
  ["Page height at 390 px", "927 px", "982 px (looked at: A 1,006, B 1,445, C 1,162; the Recipes card 1,462)"],
  ["A Snack eaten at 10:30 stands", "after Dinner, last", "between Breakfast and Lunch"]])
card = [
  ("What this is", "A fix, at Coach Milan's word, 12 December 2026. Release 0.4.9."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 12 December 2026, 18:34, reading DT373's merge report: not sure who and when it was decided to remove photos. We need photos where ever is possible because photos and videos are important part in the journey of one to decide if they will take it or not. The job: see today's meals and want to eat them. What stood in the way: a bug of the build: DT373's board drew the rows without pictures, and the build followed it without asking."),
  ("Problem", "Today's rows show words only, and a meal eaten outside the day's meals stands at the end of the block, after Dinner, not at its time. A meal I photographed, a recipe with its photo or its drawn cover: none shows on Today, though the Plan and Recipes show them."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "18:34: We need photos where ever is possible. 18:36: Yes (draw the photos first). 19:52: Go (read as: draw it). 21:42: Yes (the order of the day in B183). 21:50: I have an impression of photos that are too small. 22:09: I dont like the mix as I find it confusing. 22:13: B version would match general meal card design. The same as on the Recipes page. 22:19: What can we do with cta in the card? It is breaking the design. 22:20: So we need either the status of that meal or to solve it with cta. 22:28: Cost of the length to scroll for the info that is only temporary shown. 22:34: Let's leave it for now. It is too much. 22:37: Yes (the first drawing)."),
  ("2. The solution and the decision", ""),
  ("Now, main 0.4.8", "Each row: the meal and its time, the dish, Planned or Eaten. No picture; the meal, opened, shows its photos."),
  ("Proposed", "Each row with a meal shows its picture, 44 px, left of the words: my own photo, else the recipe's photo or its drawn cover, else the knife-and-fork tile. Pick a meal has no tile. The same rule the Plan's rows use. The rows keep their size. Every row in the order of the day: a meal eaten outside the day's meals at the time it was eaten."),
  ("Looked at, not chosen", "Bigger pictures (21:50, too small): A, 80 px tiles; B, a photo card for each meal; C, the next meal as a card and tiles for the rest (22:09: the mix is confusing). Then the Recipes card on Today, I ate it on its state line (22:14 to 22:21). Left for now (22:27 to 22:34): the length to scroll costs more than a picture shown for a while. A sideways strip of cards: said, not drawn."),
  ("Decision", "Coach Milan, 22:34: Let's leave it for now. It is too much. We proceed with the design we have in the code; no changes on the size. 22:37: Yes, back to the first drawing: the 44 px pictures and the order of the day. The Go comes on this board."),
  ("3. The metric", ""),
  ("Counted", metric),
  ("Not shown by the pictures", "A cook in progress (AC4). The meal's own photo comes from the meal; the pictures here are the walkthroughs' test photos."),
]
t.card("Today's meals with their pictures, in the order of the day", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.8: Today's rows, no pictures", 2)
y = t.row(y, 1, "Today, 14:00, lunch eaten, dinner planned", "words only", [
  ("a", "a-1a", "Today's meals", "now", "Lunch eaten, Dinner planned, a Snack eaten at 10:30: words only. The Snack stands last, after Dinner. The Plan and Recipes show the same meals with their pictures.")], [])
y = t.band(y, "New: each meal's row with its picture, in the order of the day", 2)
y = t.row(y, 2, "The same day", "a picture on every row with a meal", [
  ("a", "n-2a", "Today's meals, with pictures", "new", N + "the Snack at 10:30 stands between Breakfast and Lunch. Each row with a meal: its picture, 44 px, left of the words. Lunch: my photo. Dinner: Lazy Burek's photo, I ate it on the right. Snack: the knife-and-fork tile. Breakfast, Pick a meal: no tile."),
  ("b", "n-2b", "German, 360 px", "new", N + "the same rows in German at 360 px: each picture and its words fit.")], [])
y = t.band(y, "Looked at: bigger pictures (21:51 to 22:34), left for now", 3)
y = t.row(y, 3, "Three sizes", "left for now", [
  ("a", "o-3a", "A. Bigger tiles", "option", "<b>Option A:</b> an 80 px tile on every row with a meal. Each meal the same weight. Today: 1,006 px (one screen is 844)."),
  ("b", "o-3b", "B. A photo card for each meal", "option", "<b>Option B:</b> the photo across the block, 160 px high, the words under it, for every meal. The most photo; the day is harder to scan. Today: 1,445 px."),
  ("c", "o-3c", "C. The next meal big, the rest as tiles", "option", "<b>Option C:</b> the next meal (Dinner, with I ate it) as a photo card, 160 px high; the other meals with 80 px tiles. The biggest photo where I decide to eat it. Today: 1,162 px.")], [])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1500")); agreeH = int(os.environ.get("AGREE_H", "900"))
W = t.X(6) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.9. Drawn for Coach Milan\'s Go.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "B183 Today's meals have no pictures: each meal's row shows its photo again, in the order of the day",
  "Drawn 12 December 2026 by the build chat, for Coach Milan's Go. Pictures from the real app, main 0.4.8; the pictures drawn into the real rows, with the walkthroughs' test photos.",
  W, end + 40, legend("Left: the request, the decision, the metric. Right: the flow as it is, then the new one. Bottom: the agreement. Drawn in English."))
