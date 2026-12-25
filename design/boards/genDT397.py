# DT397: a correction stays in the recipe, another dish is a new one. Coach Milan 25 December 2026, 08:12 to 08:25. Pictures:
# shotDT397.cjs. Two frames, because a frame is 8000 high at most: PART=1 the request, as it is, a correction; PART=2 another dish,
# the question, the model's text and the agreement.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, 0.4.24")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__)); PART = os.environ.get("PART", "1")
t = T("DT397", json.load(open(f"{HERE}/assetsDT397.json")), json.load(open(f"{HERE}/sizesDT397.json")))
tk = json.load(open(f"{HERE}/ticketDT397.json"))
N = "<b>New:</b> "
rule = table(["I change", "What happens"], [
  ["Name, photo, steps, portions, an amount", "The same recipe"],
  ["A food added; a small food swapped or out", "The same recipe"],
  ["A main food swapped or out", "A new recipe; the old one stays"]])
main = table(["Beef chili", "Weight", "Protein", ""], [["Beef mince", "34 %", "76 %", "main"], ["Kidney beans", "27 %", "20 %", "small"], ["Tomatoes", "27 %", "3 %", "small"], ["Onion", "10 %", "1 %", "small"], ["Olive oil", "1 %", "0 %", "small"]])
model = "<b>R4.</b> A recipe of mine changes only in Edit recipe, which opens Recipe builder. A correction is an edit, and it stays one recipe: its name, photo, steps, portions and amounts, a food added, a small food swapped or taken out. A main food swapped or taken out makes another dish: a new recipe, and the recipe I opened stays as it was. A main food gives a third or more of the recipe's weight, without water, or of its protein. Keep both makes a correction a recipe of its own. Another dish never goes into the recipe I opened, published or not. A published page shows a correction when I publish the changes. Every edit can be undone. (3.12, DT397.)"
if PART == "1":
  t.card("What a change makes of a recipe", [
    ("The request", "Coach Milan, 25 December, 08:12: when can the current recipe be changed, when not, and when is a new one created? Especially a published one. 08:22: a missing pinch of salt is one thing, beef for soya is another."),
    ("Story", tk["story"]),
    ("What is wrong", "Any food added, swapped or taken out makes a new recipe. A forgotten pinch of salt leaves two chilis, nothing says so, and the published one still has no salt."),
    ("The rule", rule),
    ("A main food", "It gives a third or more of the recipe's weight, without water, or of its protein. The app calculates it." + main),
    ("Published", "The dish is closed, corrections are not. The page shows a correction when you publish the changes, on the same link."),
    ("Your data", "The recipe as it was stays stored with it, so a correction can be undone."),
  ])
  y = 30
  y = t.band(y, "As it is: 0.4.24", 5)
  y = t.row(y, 1, "Salt was forgotten in a published recipe", "", [
    ("a", "w-1a", "The recipe's page", "now", "Beef chili is live on chefmealan.com. I tap Edit recipe."),
    ("b", "w-1b", "Recipe builder", "now", "Step 4 says season with salt, and Foods has none. I add it."),
    ("c", "w-1c", "Another recipe", "now", "The name changed by itself: Beef chili with salt. The line under it still says: changes go into the recipe."),
    ("d", "w-1d", "Recipes", "now", "Two chilis. The live one has no salt."),
    ("e", "w-1e", "Soya for beef", "now", "The same happens with a swap. Here a new recipe is right, but nothing says that one was made.")],
    ["Edit recipe", "Add", "Done", "the same with a swap"])
  y = t.band(y, "New: a correction stays in the recipe", 5)
  y = t.row(y, 2, "Salt was forgotten in a published recipe", "", [
    ("a", "w-1b", "Recipe builder", "same", "I add the salt."),
    ("b", "n-2b", "The same recipe", "new", N + "it is still Beef chili. Chef Mealan's line says where the salt is and when the page shows it, and asks if I want to keep the one without salt too."),
    ("c", "n-2c", "The recipe's page", "new", N + "the row Changed today, with Undo, until the end of the day. At the bottom the app's own words: Changes not published yet. I tap Publish the changes."),
    ("d", "n-2d", "Published", "same", "The same link now shows the salt. One tap, as today.")],
    ["Add", "Done", "Publish the changes"])
  W = t.X(5) - 90 + 40 + 36
  write(t, sys.argv[1], "DT397 " + tk["title"] + ", part 1 of 2",
    "Drawn on 25 December 2026 on main 0.4.24. Every picture is the real app with a recipe published on a test server; what is new is set in. Checks: Full. Kanban: Next, before DT391. Waits for your Go.",
    W, y + 40, legend("Left: the request and the rule. Right: as it is, then a correction. Part 2: another dish, the question, the agreement."))
else:
  t.card("Part 2: another dish", [
    ("Another dish", "Beef mince gives 76 % of the protein. Without it, it is not Beef chili any more. So the change becomes a recipe of its own."),
    ("The name", "The new food takes the old one's place in the name: Beef chili becomes Soya chili. You can change it."),
    ("After a correction", "Chef Mealan asks if you want to keep the recipe without it too. Keep both makes it two. No tap: one recipe, corrected."),
    ("After another dish", "He asks nothing. The old recipe stays, and Undo takes the new one away. This is the same for every recipe, published or not. If you do not want the old one any more, you delete it."),
    ("The product model", "R4 changes. This is its new text, version 3.12, written first after your Go:<br><br>" + model),
    ("What it says today", "A food swapped, removed or added makes a new recipe. (3.6, your word of 17 December.)"),
  ])
  y = 30
  y = t.band(y, "New: another dish is a new recipe", 6)
  y = t.row(y, 3, "Soya for beef, in a published recipe", "", [
    ("a", "n-3a", "Recipe builder", "same", "I swipe Beef mince to the left."),
    ("b", "n-3b", "Swap", "same", "I search and pick Soya mince."),
    ("c", "n-3c", "In place of", "same", "I take the same weight."),
    ("d", "n-3d", "A new recipe", "new", N + "Chef Mealan's line says it is another dish, now called Soya chili, and that Beef chili and its page stay. It has the numbers of the yellow box, and one Undo."),
    ("e", "n-3e", "Recipes", "new", "Two recipes, because they are two dishes. Beef chili is still live."),
    ("f", "n-3f", "Soya chili's page", "same", "It is not on the site yet. It gets a page of its own when I publish it.")],
    ["Swipe left", "Soya mince", "The same weight", "Done", "Soya chili"])
  y = t.band(y, "New: one question after a correction, none after another dish", 6)
  y = t.row(y, 4, "Keep the one without salt too?", "", [
    ("a", "n-4a", "A correction", "new", N + "the line ends with the question that Keep both answers. I want both, so I tap it."),
    ("b", "n-4b", "Two recipes", "new", N + "Beef chili is as it was, and this one is its own recipe."),
    ("c", "n-4c", "Another dish, not published", "new", N + "the same as in 3d. Beef chili stays, Soya chili is new, and the only button is Undo.")],
    ["Keep both", ""])
  W = t.X(6) - 90 + 40 + 36
  ya = max(y, 30 + int(os.environ.get("CARD_H", "1100")) + 60)
  t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release, 0.4.25.</div>')
  end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "1230")))
  write(t, sys.argv[1], "DT397 " + tk["title"] + ", part 2 of 2",
    "Another dish, the question, the product model's new text and the agreement.", W, end + 40, legend("Left: the rule and the model's text. Right: the new flows. Bottom: the criteria."))
