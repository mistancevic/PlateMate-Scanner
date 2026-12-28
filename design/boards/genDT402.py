# DT402: Chef Mealan writes the raw foods for home. Drawn 28 December 2026 on main 0.4.28, one
# board (Stories352). Pictures: shotDT402.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.NH = 67
GN.CH["now"] = ("#53627f", "As it is, 0.4.28")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT402", json.load(open(f"{HERE}/assetsDT402.json")), json.load(open(f"{HERE}/sizesDT402.json")))
tk = json.load(open(f"{HERE}/ticketDT402.json"))
N = "<b>New:</b> "
W = t.X(8) - 90 + 40 + 36
t.card(tk["title"], [
  ("Topic", "One topic: from a meal I ate to a home version I can cook."),
  ("The request", "Coach Milan, 27 December, 20:44: at home the burger patty is made from raw meat and spices, it cannot be like in the restaurant. 20:57: prepare the ticket."),
  ("Story", tk["story"]),
  ("What is wrong", "Make a recipe copies the foods as they were on the table: a grilled patty, fried potatoes. I cannot cook from them, so I swap and add food by food, and guess each raw weight."),
  ("The rule", "Chef Mealan <b>offers</b>, I decide. Nothing changes until I tap Use these foods."),
  ("A home version", "A restaurant meal is that chef's recipe, and nobody can read it from the plate. Ćevapi have many recipes, by country, region and cook. So he writes one simple home version to start from, and says so. He does not say it is the right one."),
  ("First my own recipes", "When the same dish is in Recipes, one line stands first: mine, then my coach's, then the members'. The app finds it by the name and the main food, without the AI. No match, no line."),
  ("How much work it is", "Under each food: about how long, and how, in a few words. It shows on a ready food too, so 2 hours for a bun help me to choose. It comes in the same answer as the foods. The full steps stay a second question, asked only with Draft the steps, and only for what I make."),
  ("The parts stay", "The offer has parts: patty, fries, bun. Foods, Steps and My recipe keep them, with the time and the method. The app has parts already (Edit parts); new is that the offer fills them, that Steps show them, and the line with the time. A food that is ready is a part too, and says It's ready. A meal of one food, like a soup, has no parts: its line stands under the word Foods."),
  ("No advice against himself", "Today Recipe builder says about a food like pepper or oil: it is an ingredient, take it out. The raw foods he wrote himself, he does not question."),
  ("While he works", "It took 7 to 11 seconds on Preview. The app's own waiting card shows it, the one from Draft the steps: his hat moves, a bar runs, the seconds count; after 20 seconds it says that it takes longer than usual. The three dots stand above the logo now and never touch it, everywhere the app uses this card. The page opens on it. Then the offer comes in the same place, without a tap. If I am further down by then, the page stays where I am."),
  ("How he knows", "By the food, not by the place. A restaurant, a friend's kitchen or a picture from the internet: he looks at each food." + table(["The food", "What he does", "Example"], [
    ["I can make it at home", "writes what goes in raw, and I choose: I make it, or It's ready", "patty, fries, cooked rice, soup, and also bun, bread, ajvar"],
    ["Raw", "it stays, no question", "eggs, onion, potatoes"],
    ["Has a barcode or a label, or hardly anyone makes it", "it stays, no question", "canned tuna, parmesan, yogurt"]]) + "He never decides that I buy something. One answer is already chosen, the usual one: the patty starts on I make it, the bun on It's ready. One tap changes it."),
  ("First his answers, then the screen", "The screens can work and his answer can still be wrong. So there are two steps. <b>Step 1:</b> ten meals on the Evals page, answered by the real AI on Preview. I mark each one Pass or Fail, as the cook. <b>Step 2:</b> the offer in Recipe builder, only when 9 of 10 pass. If not, the instruction for the AI gets better, or the idea stops here."),
  ("The ten meals", table(["", "The meal: is it a fair home version?", "What I look for"], [
    ["R01", "Burger and fries, restaurant", "spices in the patty; the bun with yeast, starting on It's ready"],
    ["R02", "Chicken, rice, broccoli, a picture", "rice goes down, meat goes up"],
    ["R03", "Grilled salmon, boiled potatoes, dressed salad, restaurant", "the dressing"],
    ["R04", "Spaghetti bolognese, a friend's kitchen", "dry pasta, a whole sauce"],
    ["R05", "Schnitzel with potato salad, restaurant", "the breading and the oil"],
    ["R06", "Lentil soup as one food, a friend's kitchen", "dry lentils, no water as food"],
    ["R07", "Omelette with bread, at home", "eggs; the bread starts on It's ready"],
    ["R08", "Skyr and oats", "he offers nothing"],
    ["R09", "Canned tuna, tomato, cucumber", "he offers nothing"],
    ["R10", "Ćevapi, bread, onion, ajvar, restaurant", "spices in the meat; bread and ajvar start on It's ready"]])),
  ("An example, not his answer", "The offer in the pictures is written by Claude. What Chef Mealan really says, we see in step 1."),
  ("When he is wrong", "Each food in the offer has two answers: I make it, or It's ready. Ready can be bought, frozen, left over, or made by somebody else. He does not ask which."),
  ("The weights", "Meat and potatoes lose water in the pan, rice takes it in. He writes the raw weight for the same portion: 150 g of patty is 200 g of mince, 180 g of cooked rice is 65 g of dry rice."),
  ("The product model", "No change. It builds on R1 (the meal I ate never changes, the recipe is what I make from now on), R4 and R10 (the Chef makes the food)."),
  ("New words", "A home version, to start from. What you ate stays as it was. You have it in Recipes. About 15 min. About 2 hours. I make it. It's ready. Use these foods. These foods are for home now. Home version. The foods, the time and how. Make it at home. Writing a home version. Taking longer than usual. Still on it (in the app today, in English only). I could not write the raw foods now. Your foods are as they were."),
  ("What goes away", "Nothing."),
  ("Not in this ticket", "Other ways to make the dish: Find ideas on the Plate does that. A chef's or a grandmother's own recipe: it comes from a link or a screenshot, as today. DT322, where I ate it, for the read of a photo. DT400, a recipe changed for one meal. DT403, the action under the words in the other blue blocks (2a, 5b). Raw foods for a recipe I made before: its foods change in Edit recipe, as today."),
])
y = 30
y = t.band(y, "As it is: 0.4.28", 8)
y = t.row(y, 1, "I write the raw foods myself", "", [
  ("a", "w-1a", "The burger I ate", "now", "On the Plate, its end. I tap Make a recipe."),
  ("b", "w-1b", "Recipe builder", "now", "The foods as I ate them. I cannot cook from a grilled patty."),
  ("c", "w-1c", "Recipe builder, Foods", "now", "After I swapped two foods, added four and guessed each weight. It says 2 servings now, though it is one burger.")],
  ["Make a recipe", "I swap and add, one by one"])
y = t.band(y, "Step 1, new: ten meals for the real AI, only for a coach account", 8)
y = t.row(y, 8, "I test his answers, on Preview", "", [
  ("a", "n-8a", "Menu", "same", "I tap Evals."),
  ("b", "n-8b", "Evals", "new", N + "raw foods, with ten meals. I tap Run 10, and the real AI answers."),
  ("c", "n-8c", "Evals, after the run", "new", "The app has checked each answer by itself. I tap the burger."),
  ("d", "n-8d", "One answer", "new", N + "method and time under each food, eight checks, and Saved under my words. A fair home version? I tap Pass."),
  ("e", "n-8e", "All ten judged", "new", N + "one line counts my answers. 9 of 10 is enough for step 2.")],
  ["Evals", "Run 10", "Burger and fries", "Pass, then the next nine"])
y = t.band(y, "Step 2, new, flow 1: I take the raw foods", 8)
y = t.row(y, 2, "From the burger I ate to my recipe", "", [
  ("a", "n-2a", "The burger I ate", "same", "On the Plate, its end. I tap Make a recipe."),
  ("b", "n-2b", "Recipe builder", "new", N + "the page opens on his card. Hat and bar move, the seconds count. I tap nothing."),
  ("c", "n-2c", "His offer", "new", N + "his offer takes the place of the card. Each food says how long and how. I tap Use these foods."),
  ("d", "n-2d", "Foods, for home", "new", N + "the raw foods, in the same parts, each with its time and method. Undo brings the old ones back. I scroll."),
  ("e", "n-2e", "Steps", "new", N + "the foods to tap stand in their parts too, with the time. The hat on Draft the steps. I tap it."),
  ("f", "n-2f", "His steps", "new", N + "part by part, the longest first. I can change each step. I scroll and tap Done."),
  ("g", "n-2g", "My recipe", "same", "On paper, until I cook it. I scroll down."),
  ("h", "n-2h", "My recipe, its end", "new", N + "the steps keep their parts and times. Friday's burger is still 380 g, as I ate it.")],
  ["Make a recipe", "by itself", "Use these foods", "I scroll", "Draft the steps", "Done", "I scroll"])
y = t.band(y, "Step 2, new, flow 2: I take a part, or nothing", 8)
ROW3 = y; y = t.row(y, 3, "One food stays: my patty is ready", "", [
  ("a", "n-3a", "His offer", "new", "I have patties in the freezer. I tap It's ready."),
  ("b", "n-3b", "His offer", "new", N + "the patty stays, and its raw foods close. I make it brings them back. I tap Use these foods."),
  ("c", "n-3c", "Foods, for home", "new", "Three parts. The patty is ready, as it was. The fries from raw potatoes and oil.")],
  ["It's ready", "Use these foods"])
y1 = y; GN.SX += 1400; y0 = ROW3; y = t.row(y0, 4, "I leave it", "", [
  ("a", "n-4a", "His offer", "new", "Not now. I tap ✕."),
  ("b", "n-4b", "Recipe builder", "new", N + "nothing changed. One block stays, its action under the words. I tap Make it at home."),
  ("c", "n-2c", "His offer", "new", "The same offer again.")],
  ["✕", "Make it at home"])
GN.SX -= 1400; y = max(y, y1)
y = t.band(y, "Step 2, new, cases: a picture from the internet, and everything from scratch", 8)
ROW5 = y; y = t.row(y, 5, "A meal I never ate", "", [
  ("a", "n-5a", "The Plate", "same", "I put a picture from the internet there (here a drawing). He read chicken, rice and broccoli. I scroll down."),
  ("b", "n-5a2", "The Plate, its end", "same", "I tap Make a recipe."),
  ("c", "n-5b", "His offer", "new", "All three were cooked, so all three get a raw weight. Rice goes down, meat goes up. I tap Use these foods."),
  ("d", "n-5c", "Foods, for home", "new", "The same line, without What you ate: I did not eat it.")],
  ["I scroll", "Make a recipe", "Use these foods"])
y1 = y; D5 = t.X(5) - t.X(0); GN.SX += D5; y = t.row(ROW5, 9, "I bake the bun too", "", [
  ("a", "n-9a", "His offer", "new", "It says about 2 hours. I have time today, so I tap I make it."),
  ("b", "n-9b", "His offer", "new", N + "its raw foods open: flour, oil and yeast. Water goes into the steps. I scroll and tap Use these foods."),
  ("c", "n-9c", "Foods, for home", "new", "The whole burger from raw foods, in its parts. The bun has its own oil, the fries have theirs.")],
  ["I make it", "Use these foods"])
GN.SX -= D5; y = max(y, y1)
y = t.band(y, "Step 2, new, cases: nothing to write, the dish is in Recipes already, and no answer", 8)
ROW6 = y; y = t.row(y, 6, "Skyr and oats: nothing is cooked", "", [
  ("a", "n-6a", "The Plate", "same", "I tap Make a recipe."),
  ("b", "n-6b", "Recipe builder", "same", "No offer and no row. The card of 2b shows while he looks, then it goes.")],
  ["Make a recipe"])
y1 = y; D10 = int((t.X(4) - t.X(0)) * 5 / 8); GN.SX += D10; y = t.row(ROW6, 10, "I have this dish already", "", [
  ("a", "n-10a", "His offer", "new", N + "my own recipe stands first. The home version waits under it. I tap Open."),
  ("b", "n-10b", "My recipe", "new", "I cook this one. " + N + "the way back says Recipe builder, and the offer is still there.")],
  ["Open"])
GN.SX -= D10; y1 = max(y, y1); D7 = t.X(5) - t.X(0); GN.SX += D7; y = t.row(ROW6, 7, "No internet, or he cannot answer", "", [
  ("a", "n-2a", "The burger I ate", "same", "I tap Make a recipe."),
  ("b", "n-7a", "Recipe builder", "new", N + "he says so, and nothing is lost. I can work on, or tap Try again."),
  ("c", "n-2c", "His offer", "new", "With internet again, the offer comes.")],
  ["Make a recipe", "Try again"])
GN.SX -= D7; y = max(y, y1)
ya = max(y, 30 + int(os.environ.get("CARD_H", "1500")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. Two steps, two releases. Step 1 is built, 0.4.29 to 0.4.31, and 9 of 10 passed. Step 2: Go 29 December, being built.</div>')
# step 1 is built: its criteria stand in one row here, in full in ticketDT402.json
DONE = ("AC14", "AC15", "AC16", "AC17", "AC18", "AC20")
tk = {**tk, "ac": [{"id": "Step 1", "title": "Built, 0.4.29 to 0.4.31", "text": "Given ten meals on the Evals page, when the real AI answered and I judged, then 9 of 10 passed on 28 December, 22:36 (AC14 to AC18 and AC20, row 8)"}] + [a for a in tk["ac"] if a["id"] not in DONE]}
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "900")))
write(t, sys.argv[1], "DT402 " + tk["title"],
  "One topic. Drawn on 28 December 2026 on main 0.4.28. Every picture is the real app; what does not exist yet is set in. Checks: step 1 Middle, step 2 Full. Step 1 is built as 0.4.29, the rule for bread as 0.4.30. Yeast and spices are in 0.4.31. 9 of 10 passed on 28 December. Step 2 is being built.",
  W, end + 20, legend("Left: the rule. Right: as it is, then the new flows. Bottom: the criteria."))
