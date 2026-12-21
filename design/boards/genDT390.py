# DT390: My recipes holds only what I keep. Moved out of DT385 on 21 December 2026, 10:08 (Coach Milan: DT385 is already a
# big one). Drawn on main 0.4.19 on 20 December; the pictures are DT385's (shotDT385.cjs, assetsDT385.json).
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.19")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT390", json.load(open(f"{HERE}/assetsDT385.json")), json.load(open(f"{HERE}/sizesDT385.json")))
tk = json.load(open(f"{HERE}/ticketDT390.json"))
N = "<b>New:</b> "
where = table(["I want to", "Where", "It is kept in"], [
  ["Start another plate", "+ on the Plate", "Saved for later, until I remove it"],
  ["Change a recipe for one meal", "Change it on the Plate", "That meal's day; the recipe stays as it is"]])
card = [
  ("What this is", "The second half of the rule of 20 December: the Plate keeps everything, and My recipes gets only what I put there. Drawn as DT385's second release; moved here on 21 December, 10:08, as DT385 is already a big one. It comes after DT385 (0.4.20), which writes product model 3.10."),
  ("Story", tk["story"]),
  ("Two places", where),
  ("Nothing I make gets lost", "A plate I leave goes to Saved for later, the list the Plate has today. Today that list drops a plate after 7 days, and keeps eight at most. Both limits go."),
  ("Builds on", "Product model 3.10, written with DT385's Go: Saved, My recipe and New plate, R6, R9, R11."),
]
t.card("Only what I keep", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.19", 4)
y = t.row(y, 0, "I change a recipe while a plate is open", "As on DT385, row 1", [
  ("a", "w-a", "The Plate", "now", "Salmon and rice, to see the numbers. I go to my lentil soup and tap Edit recipe."),
  ("b", "w-c", "The Plate again", "now", "My plate is gone from here. A message of five lines says where it is."),
  ("c", "w-e", "My recipes", "now", "A Draft I never asked for stands above my soup.")],
  ["Lentil soup, Edit recipe", "Recipes"])
y = t.band(y, "New: only what I keep", 4)
y = t.row(y, 1, "I only wanted the numbers", "", [
  ("a", "n-6a", "The Plate", "new", N + "no tag, and a + beside the menu. I tap it."),
  ("b", "n-6b", "An empty Plate", "new", N + "my plate waits in Saved for later, the block the Plate has today. It stays until I remove it. I tap Continue."),
  ("c", "n-6c", "It is back", "new", "As I left it. My recipes has nothing new."),
  ("d", "n-6d", "With more plates", "new", N + "the newest one shows, and Show all 3 opens the rest, so Add foods stays near the top.")],
  ["+", "Continue", None])
y = t.row(y, 2, "A recipe for today, a bit different", "Lentil soup is planned for Dinner; salmon and rice are on the Plate", [
  ("a", "r-a", "The Plan", "same", "Dinner has Lentil soup. I tap it."),
  ("b", "r-b", "Lentil soup, from the slot", "new", "The recipe's page as it opens from a slot today, without what moved to Recipe builder. I tap Change it on the Plate."),
  ("c", "n-7d", "My portion, on the Plate", "new", N + "my portion of Dinner is on the Plate, with the Plan block filled. One short message: my other plate waits in Saved for later. Under the name: changes here are for this meal only. I take the olive oil out."),
  ("d", "n-7e", "For this meal", "new", N + "the note says the soup in My recipes stays as it is, with its ✕ and Undo. The Recipe builder block says so too; Edit recipe opens the soup itself.")],
  ["Lentil soup", "Change it on the Plate", "Swipe Olive oil to the right"])
y = t.row(y, 3, "The Drafts I have already", "", [
  ("a", "n-9a", "My recipes, 0.4.19", "now", "A Draft the app filed by itself."),
  ("b", "n-9b", "My recipes", "new", N + "it stays in the same place with all it had, and says No steps yet. If I do not want it, I delete it. The app makes no new ones.")],
  ["After the update"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1500")); agreeH = int(os.environ.get("AGREE_H", "820"))
W = t.X(4) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT390 " + tk["title"],
  "Moved out of DT385 on 21 December 2026. Every picture is the real app on main 0.4.19; what does not exist yet is set in. Checks: Full. Kanban: Later. No Go yet.",
  W, end + 40, legend("Left: the request and the idea. Right: as it is, then the new flows. Bottom: the criteria."))
