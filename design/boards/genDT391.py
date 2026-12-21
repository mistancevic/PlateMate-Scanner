# DT391: Chef Mealan reads the whole dish when I change a recipe. Moved out of DT385 on 21 December 2026, 10:44 (Coach Milan:
# here we need to resolve the flow; Chef Mealan's messages have to be meaningful). Pictures: shotDT385.cjs, job nx.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As DT385 draws it, on main 0.4.19")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT391", json.load(open(f"{HERE}/assetsDT385.json")), json.load(open(f"{HERE}/sizesDT385.json")))
tk = json.load(open(f"{HERE}/ticketDT391.json"))
N = "<b>New:</b> "
reads = table(["Chef Mealan reads", "He says", "One thing to do"], [
  ["A step names a food I took out", "Which step, and that it has nothing to cook in now", "Change step 2"],
  ["The steps add foods that are not in Foods", "Which ones, and that the weight and each serving miss them", "Add them"],
  ["A soup or a stew with no liquid in Foods", "That as it stands it is lentils, carrots and tomatoes", "Add them (the liquid the steps give)"]])
card = [
  ("What this is", "Row 6 of DT385, a recipe changed while a plate is open, moved here on 21 December, 10:44. The flow of the note is not resolved: it named the oil and the step, and said nothing about the dish."),
  ("The request", "Coach Milan, 10:44: Chef Mealan's messages have to be meaningful. In this recipe we have three vegetables that are unrelated to the end result as a soup. Once the olive oil is out the question is what this recipe is anyway. No water, no salt, no seasoning: what is this in the end, a raw salad?"),
  ("Story", tk["story"]),
  ("The idea", "Chef Mealan reads the whole dish, the name, the foods and the steps, after each change and when Recipe builder opens. He says one thing at a time, in his line: what I did, what it means for the dish in numbers, and the one change that keeps it a dish. A note never stops; the ✕ closes it."),
  ("What he reads", reads),
  ("Found in the recipe", "Lentil soup's steps add 1 litre of water, salt and pepper, and its Foods do not have them. So its weight, 915 g, is not the soup's, and each serving's grams are wrong today, with or without the oil."),
]
t.card("Chef Mealan reads the whole dish", card)
y = 30
y = t.band(y, "As DT385 draws it (its row 6 before 10:44)", 4)
y = t.row(y, 0, "I take the olive oil out", "Salmon and rice are on the Plate; Lentil soup in Recipe builder", [
  ("a", "n-5b", "Recipe builder", "now", "Chef Mealan asks about parts, because the olive oil is a fat to cook in. I take the olive oil out."),
  ("b", "n-5c", "The olive oil is out", "now", "His line names the oil and step 2. It says nothing about the dish, and the parts question is gone with the oil."),
  ("c", "n-5c2", "The note is gone", "now", "The soup has lentils, carrots and tomatoes, and nothing says what it is now.")],
  ["Swipe Olive oil to the right", "✕"])
y = t.band(y, "New: Chef Mealan reads the dish", 4)
y = t.row(y, 1, "I take the olive oil out", "One tap per arrow; one line at a time", [
  ("a", "n-5b", "Recipe builder", "same", "As DT385. I take the olive oil out."),
  ("b", "x-b", "What it means", "new", N + "Chef Mealan's line says what I did and what it does to a serving, then what it means for the dish: step 2 warms the oil for the carrots, and there is none. Cook the carrots in a little of the water instead? Undo, or Change step 2. I tap Change step 2."),
  ("c", "x-c", "What is missing", "new", N + "step 2 is rewritten. The next line: the steps add 1 litre of water, salt and pepper, and Foods does not have them, so the weight and each serving miss them. Add them to Foods? I tap Add them."),
  ("d", "x-d", "A soup again", "new", N + "Water 1000 g, Salt 5 g and Black pepper 1 g are in Foods, with the amounts the steps give. The whole recipe weighs 1,906 g; For your goal follows. Lentil soup is a soup in its foods, not only in its name.")],
  ["Swipe Olive oil to the right", "Change step 2", "Add them"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1500")); agreeH = int(os.environ.get("AGREE_H", "960"))
W = t.X(4) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT391 " + tk["title"],
  "Moved out of DT385 on 21 December 2026. Every picture is the real app on main 0.4.19 with DT385's Recipe builder; what does not exist yet is set in. Checks: Full. Kanban: Later. No Go yet.",
  W, end + 40, legend("Left: the request and the idea. Right: as DT385 draws it, then the new flow. Bottom: the criteria."))
