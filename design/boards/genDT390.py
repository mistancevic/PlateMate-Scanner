# DT390: My recipes holds only what I keep. Moved out of DT385 on 21 December 2026. Redrawn 26 December 2026 on main 0.4.27, one
# board (Stories343). Pictures: shotDT390.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, 0.4.27")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT390", json.load(open(f"{HERE}/assetsDT390.json")), json.load(open(f"{HERE}/sizesDT390.json")))
tk = json.load(open(f"{HERE}/ticketDT390.json"))
N = "<b>New:</b> "
W = t.X(5) - 90 + 40 + 36
t.card("Only what I keep", [
  ("The request", "Coach Milan, 20 December, 18:59: the Plate keeps everything, and My recipes gets only what I put there."),
  ("Story", tk["story"]),
  ("What is wrong", "When something else comes on the Plate, the app puts my plate into My recipes as a Draft. I never asked for it. And Saved for later drops a plate after 7 days, and the ninth one too, with no word."),
  ("The rule", table(["What I do", "Where my plate is"], [
    ["I tap +", "Saved for later"],
    ["Something else comes on the Plate", "Saved for later"],
    ["It is in a slot", "In its slot"],
    ["I change a recipe for one meal", "In that meal. The recipe stays"],
    ["I tap Make a recipe", "A copy is in My recipes"]])),
  ("Done since the first drawing", "The tag Draft is gone (DT393). A change to a meal in a slot stays in that meal (DT386). So they are not in this ticket any more."),
  ("Left out", "The second line with Undo, after a change to a recipe on the Plate. The line under the name says it before the change: the recipe stays as it is."),
  ("The product model changes", "Version 3.14, written first after your Go:<br><br><b>Saved.</b> My recipes gets only what I put there: New recipe, Make a recipe, Save, or a recipe I read in.<br><br><b>Saved for later</b> (a new word). The plates I left. They stand on the empty Plate, the newest first. Continue brings one back. Only the ✕ removes one.<br><br><b>New plate.</b> The + in the Plate's top bar, left of the menu: opens an empty Plate. The plate I left waits in Saved for later.<br><br><b>R6.</b> A recipe on the Plate is for this meal only. A food or an amount changed changes the meal, and makes no new recipe. The recipe stays.<br><br><b>R11.</b> New plate opens an empty Plate, and the plate I left waits in Saved for later. What I put on the Plate from elsewhere starts a plate of its own at once, and my plate waits in Saved for later. A plate in a slot stays in its slot."),
  ("What it says today", "Saved: everything on the Plate is in My recipes from its first food. R6: a food or an amount changed makes a new recipe, saved by itself. R11: my plate stays in My recipes. (3.6 and 3.4.)"),
  ("New words", "+ (New plate). Show all 3. It stays until you remove it. Salmon and rice waits in Saved for later, on the empty Plate."),
])
y = 30
y = t.band(y, "As it is: 0.4.27", 5)
y = t.row(y, 1, "I open my dinner while a plate is there", "", [
  ("a", "w-1a", "The Plate", "now", "Salmon and rice, only to see the numbers. I go to the Plan."),
  ("b", "w-1b", "The Plan", "now", "Dinner has Lentil soup. I tap it."),
  ("c", "w-1x", "Lentil soup, from its slot", "now", "I tap Change it on the Plate."),
  ("d", "w-1c", "The Plate", "now", "A message of five lines says where my plate is. The line under the name does not say what a change does to the recipe."),
  ("e", "w-1d", "Recipes", "now", "A Draft I never asked for stands above my soup.")],
  ["Plan", "Lentil soup", "Change it on the Plate", "Recipes"])
y = t.band(y, "New: another plate", 5)
y = t.row(y, 2, "I start another plate", "", [
  ("a", "n-2a", "The Plate", "new", N + "a + left of the menu. I tap it."),
  ("b", "n-2b", "An empty Plate", "new", N + "my plate waits in Saved for later, the block the Plate has today. It stays until I remove it. I tap Continue."),
  ("c", "n-2c", "It is back", "new", "As I left it. My recipes has nothing new."),
  ("d", "n-2d", "With more plates", "new", N + "only the newest one shows, so Add foods stays near the top. I tap Show all 3."),
  ("e", "n-2e", "All of them", "new", N + "they are never dropped. The ✕ removes one, after a second tap, as today.")],
  ["+", "Continue", None, "Show all 3"])
y = t.band(y, "New: something else comes on the Plate", 5)
y = t.row(y, 3, "Tonight's soup, with skyr", "Salmon and rice is on the Plate. 1c, the recipe's page, does not change.", [
  ("a", "n-3a", "The Plan", "same", "I tap Lentil soup, and on its page Change it on the Plate (1c)."),
  ("b", "n-3b", "The Plate", "new", N + "one short line says where my plate waits. And under the name: this is for Sunday's dinner only, the recipe stays as it is. I close the line and add skyr."),
  ("c", "n-3c", "With skyr", "new", "The change is in tonight's dinner, as today."),
  ("d", "n-3d", "Recipes", "new", N + "only my soup, as I wrote it.")],
  ["Lentil soup, Change it on the Plate", "Add foods, Skyr", "Recipes"])
y = t.band(y, "New: the Drafts I have already, and a small phone", 5)
y = t.row(y, 4, "The Drafts of before", "", [
  ("a", "w-4a", "Recipes, 0.4.27", "now", "A Draft the app put there by itself. A tap opens Recipe builder."),
  ("b", "n-4b", "Recipes", "new", N + "the same place, with all it had. It says No steps yet, like every item with no steps. I tap it."),
  ("c", "n-4c", "Its page", "new", N + "a page like every other one. I can plan it, change it or delete it. The app removes none."),
  ("d", "n-5a", "German, 360 px", "new", N + "the longest tag, + and the menu stand side by side.")],
  ["After the update", "Skyr & Oats", None])
ya = max(y, 30 + int(os.environ.get("CARD_H", "1500")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release, 0.4.28.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "900")))
write(t, sys.argv[1], "DT390 " + tk["title"],
  "Redrawn on 26 December 2026 on main 0.4.27. Every picture is the real app; what does not exist yet is set in. Checks: Full. Waits for your Go.",
  W, end + 40, legend("Left: the rule and the model's text. Right: as it is, then the new flows. Bottom: the criteria."))
