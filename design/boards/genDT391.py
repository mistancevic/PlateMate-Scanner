# DT391: Chef Mealan reads the whole dish when I change a recipe. Redrawn 25 December 2026 on main 0.4.25, after DT397. Pictures:
# shotDT391.cjs. Two frames (8000 high at most): PART=1 the request, as it is, the water; PART=2 the oil, the steps written, the agreement.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, 0.4.25")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__)); PART = os.environ.get("PART", "1")
t = T("DT391", json.load(open(f"{HERE}/assetsDT391.json")), json.load(open(f"{HERE}/sizesDT391.json")))
tk = json.load(open(f"{HERE}/ticketDT391.json"))
N = "<b>New:</b> "
W = t.X(4) - 90 + 40 + 36
if PART == "1":
  t.card("Chef Mealan reads the whole dish", [
    ("The request", "Coach Milan, 21 December, 10:44: Chef Mealan's messages have to be meaningful. Lentil soup with the oil out: no water, no salt, no seasoning. What is it in the end? 25 December, 08:22: how is it possible that the salt was missing in the first place?"),
    ("Story", tk["story"]),
    ("What is wrong", "The steps and the foods are not checked against each other. The steps of this soup use 1 litre of water, salt and pepper, and Foods has none. So one serving is 305 g in the app and 640 g in the pot, and For your goal says about 460 g where it is about 960 g."),
    ("What he checks", table(["He finds", "He offers"], [
      ["The steps use water that Foods does not have", "Add to Foods, with the salt and pepper that are missing too"],
      ["A step needs a food I took out", "Change step 2"],
      ["Only salt or pepper is missing", "Nothing, no line"]])),
    ("When", "When Recipe builder opens, after each change, and when steps are written or read in."),
    ("One line at a time", "The news of my last change comes first. His question about parts waits until the line is done or closed."),
    ("Easy to decide", "What I decide about stands right over the button. News and numbers come before it, or after the tap."),
    ("Why it was missing", "When Chef Mealan writes steps, he may name water, salt and pepper that are not in Foods, and nothing told you. Row 4 catches it there."),
  ])
  y = 30
  y = t.band(y, "As it is: 0.4.25", 4)
  y = t.row(y, 1, "Lentil soup, the oil out", "", [
    ("a", "w-1a", "The recipe's page", "now", "One serving is 305 g. I tap Edit recipe."),
    ("b", "w-1b", "Recipe builder", "now", "Step 3 adds 1 litre of water, step 4 salt and pepper. Foods has none of them, and nothing says so. I swipe the olive oil out."),
    ("c", "w-1c", "The oil is out", "now", "The line of DT397 says so. Step 2 still warms the oil, and nothing says that."),
    ("d", "w-1d", "The recipe's page", "now", "Who cooks this reads: warm the oil. There is none.")],
    ["Edit recipe", "Swipe right", "Done"])
  y = t.band(y, "New: the steps use what Foods does not have", 4)
  y = t.row(y, 2, "The water, the salt and the pepper", "", [
    ("a", "w-1a", "The recipe's page", "same", "I tap Edit recipe."),
    ("b", "n-2b", "Recipe builder", "new", N + "what the steps use and Foods does not have stands right over the button. The button is the same for one thing or many: Add to Foods. His question about parts waits."),
    ("c", "n-2c", "They are in Foods", "new", N + "what was added, the new weight of one serving, and that the salt and pepper are his guess. Undo takes all three out again. The kcal stay."),
    ("d", "n-2d", "The recipe's page", "new", "One serving is 640 g now, and For your goal says about 960 g. The row Changed today is there since 0.4.25.")],
    ["Edit recipe", "Add to Foods", "Done"])
  write(t, sys.argv[1], "DT391 " + tk["title"] + ", part 1 of 2",
    "Redrawn on 25 December 2026 on main 0.4.25. Every picture is the real app; Chef Mealan's new lines are set in, with the app's own numbers. Checks: Full. Built as 0.4.26, merged into main.",
    W, max(y, 30 + int(os.environ.get("CARD_H", "1100"))) + 40, legend("Left: the request and what he checks. Right: as it is, then the water. Part 2: the oil, steps written by him, the agreement."))
else:
  t.card("Part 2: the oil, and steps he writes", [
    ("The oil", "Olive oil is a small food, so taking it out is a correction (DT397). What is new: he reads the steps, and step 2 still needs it."),
    ("Which line comes first", "First the step, because the recipe cannot be cooked like this. Once it is changed, the question of DT397 comes: Keep the one with olive oil too?"),
    ("Change step 2", "Only this step is written again. The other steps stay as you wrote them. With no connection the step opens, and you write it."),
    ("Undo", "One change at a time: first the step, then the oil."),
    ("Close it", "The ✕ closes the line and changes nothing. It comes back when you open the recipe again, if it is still so."),
    ("Published", "As in DT397: the page shows a correction once you publish the changes."),
    ("The product model", "Nothing changes in it. This builds on R4 (a correction stays in the recipe) and R10 (the Chef is the food itself)."),
    ("New words", "Add to Foods. Change step 2. And the lines in 2b, 2c, 3b, 3c, 4b and 4c."),
  ])
  y = 30
  y = t.band(y, "New: a step needs a food I took out", 4)
  y = t.row(y, 3, "The olive oil goes out", "", [
    ("a", "n-3a", "Recipe builder", "same", "Lentil soup with its water. I swipe the olive oil out."),
    ("b", "n-3b", "Step 2 needs it", "new", N + "first the news: the oil is out, with the numbers of one serving. Then, right over the buttons, what I decide about: step 2 still needs it. I tap Change step 2."),
    ("c", "n-3c", "Step 2 is changed", "new", N + "the step has its new words, and the line shows them. Then the question of DT397, with Keep both and Undo."),
    ("d", "n-3d", "The recipe's page", "same", "The steps can be cooked. Changed today names the oil and the steps, as since 0.4.25.")],
    ["Swipe right", "Change step 2", "Done"])
  y = t.band(y, "New: also when Chef Mealan writes the steps", 4)
  y = t.row(y, 4, "Steps written or read in", "", [
    ("a", "n-4a", "No steps yet", "same", "I tap Draft the steps."),
    ("b", "n-4b", "He wrote them", "new", N + "his line stands over the steps, where I am. The steps use water, salt and pepper that Foods does not have. I tap Add to Foods. The same comes after a link or a screenshot."),
    ("c", "n-4c", "They are in Foods", "new", N + "the soup is right from its first day.")],
    ["Draft the steps", "Add to Foods"])
  ya = max(y, 30 + int(os.environ.get("CARD_H", "1100")) + 60)
  t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. Built as 0.4.26.</div>')
  end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "1190")))
  write(t, sys.argv[1], "DT391 " + tk["title"] + ", part 2 of 2",
    "A step that needs a food I took out, steps he writes, and the agreement.", W, end + 40, legend("Left: the rules. Right: the new flows. Bottom: the criteria."))
