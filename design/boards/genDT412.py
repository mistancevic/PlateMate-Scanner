# DT412, the product model 4.0: the new text beside the text of 3.16. Step 0 of DT411. 1 January 2027.
# One source for two things: python3 design/boards/genDT412.py <board.html> <H> [<proposal.md>]
import os, sys
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "genDT411.py")).read().split("\nP = []")[0]
exec(src)  # the same look: sec, box, row, table, head, col

IDEA = ["Chef Mealan is where I build recipes, prep them and plan my days. I am the chef, and Chef Mealan helps me.",
 "What I eat out counts for my day and my goal. It also gives me ideas for what I make myself.",
 "The Coach sets the goal and keeps the plan. The Chef makes the food."]

# word, what it meant in 3.16 in short, the new text, state
WORDS = [
 ("Recipe", "A meal that has steps.", "Foods I put together to make, from the first food. Steps, photos and portions make it longer. It stays the same recipe. It has a name, scores and macros.", "Changed"),
 ("Meal", "Foods together, with no steps.", "A label. A recipe, or what I scanned, is a meal when it stands in a slot of a day: Breakfast, Lunch, Snack, Dinner. The day and the time belong to the Plan.", "Changed"),
 ("My days", "No word for it.", "Today, the Plan and the days behind me. What I eat.", "New"),
 ("Past meal", "An item in the list My meals.", "A meal I ate. It stays in its day. I find it again in a slot, under From my past meals.", "Changed"),
 ("Recipes", "Every meal and recipe of mine, with two kinds of tile.", "The list of my recipes and of the recipes from others. One kind of tile.", "Changed"),
 ("Recipe builder", "A second screen, for recipes with steps.", "The one page where I make a recipe. It starts with the name and the Plate, and it grows: the gallery, Steps and Plan come with the first food.", "Changed"),
 ("The Plate", "A screen in the menu, where I build, calculate and scan.", "The block in Recipe builder where the foods go, with their numbers. A place, not a screen.", "Changed"),
 ("Gallery", "On the page of a finished recipe.", "All photos of a recipe: the foods, the steps and the dish. One of them is the cover.", "Changed"),
 ("Scan", "A part of the Plate.", "What I open to decide about the food in front of me: in a shop, in a restaurant, at friends. It gives an answer. It is not a thing I keep.", "New"),
 ("Estimated", "On Served: read from a photo, not weighed.", "The numbers of food that someone else cooked, read from a photo. They are never shown as weighed.", "Changed"),
 ("Home version", "On a Served plate, in Recipe builder.", "A recipe Chef Mealan writes, so that I can cook at home what I ate or scanned.", "Changed"),
 ("Steps", "What turns a meal into a recipe.", "How I make it, one step after another. A recipe can be without them.", "Changed"),
 ("Prep steps, Prepare it", "Writing the steps, and doing them.", "Prep steps is writing the steps. Prepare it is doing them. Cooking is one way of preparing.", "Same"),
 ("Coach, Goal, Plan, Today, Explorer, Chef", "The Coach has the goal and the plan, the Chef has the kitchen.", "As today. Coach: the role for the Goal and the Plan. Goal: what I aim at, it gives the day's targets. Plan: my days, slots, times, training and trips. Today: the Plan's page for today. Explorer: the Coach's shelf. Chef: the role of the kitchen and the food.", "Same"),
]
GONE = [("New plate", "Add a recipe does it."), ("Saved", "Everything is saved at once, so the word is not needed."), ("Served", "A scan is an answer. What I ate is in my day, what I want to cook is a recipe."), ("My meals", "My days and From my past meals do it."), ("Meal and Recipe as tags", "One kind of tile.")]

RULES = [
 ("R1", "One thing that grows", "A meal and its recipe are two things. Steps make the difference.", "Everything I put together is a recipe, with or without steps, from its first food. I never choose what it is. It never changes its kind and never moves to another screen.", "Changed"),
 ("R2", "Make and eat", "What I log is always a meal.", "Recipes is what I make. My days are what I eat. A recipe goes into a day with Plan it. Food from a day becomes a recipe with Make a recipe. The food I ate is no cook of that recipe: the recipe says On paper until I cook it.", "Changed"),
 ("R3", "What steps do", "Steps decide: meal or recipe, eat or prepare.", "Steps decide one thing only: whether there is a Prepare it. A recipe with no steps can be planned and eaten like any other.", "Changed"),
 ("R4", "A correction or another dish", "The same rule, in Edit recipe.", "I change a recipe of mine in Recipe builder. A correction stays in it: name, photo, steps, portions, amounts, a food added, a small food swapped or taken out. A main food swapped or taken out makes a new recipe, and the old one stays as it was. A main food gives a third or more of the weight, without water, or of the protein. A swapped food takes the old one's place by the same energy or the same weight, and one line says what changed. Keep both makes a correction a recipe of its own. A published page shows a correction when I publish it. Every edit can be undone.", "Same"),
 ("R5", "Recipes from others", "The same rule.", "A recipe from others stays as written. Save to mine makes my copy, and my edits touch only my copy.", "Same"),
 ("R6", "A change in a day", "A recipe changed on the Plate is for that meal only, in a slot and in no slot.", "A change I make from Today or the Plan is for that day only. The recipe stays. The page says so before I change anything. If I want to keep the change, I tap Save as a new recipe.", "Changed"),
 ("R7", "Where it comes from", "The same rule, with the Plate as a source.", "Every recipe says in one line whose it is and where it came from: my foods, a link, a screenshot, another recipe, a scan, or a past meal.", "Changed"),
 ("R8", "The menu", "Today, Plan, Plate, Recipes, Explorer, Chef. Add a recipe opens a popup.", "Today, Plan, Scan, Recipes, Explorer, Chef, the same for everyone. Nothing floats over a page. Scan opens the camera at once, a long press opens Barcode and Label. Add a recipe in Recipes opens an empty Recipe builder at once. Screenshot and Link stand under it. A long press on Recipes opens the same three. Chef opens the conversation, a long press opens his quick starts. A coach's Clients is the first row of the menu ☰.", "Changed"),
 ("R9", "Saving, and what counts", "The same rule, told about the Plate.", "Everything saves in the moment. There is no Save, no Draft and no button for eating. The clock decides: a meal in a slot ahead is planned. Once its time has passed it counts as eaten, and nothing is asked. A meal I put into a slot that has passed counts at once. What I did not eat I take out with the cross. In no slot nothing counts. Each slot shows the meal it holds. Taking a meal out or moving it never deletes its foods, note, taste or photo. Only I delete a recipe, with Delete recipe.", "Same"),
 ("R10", "The Coach and the Chef", "The same rule.", "The Coach has the Goal and the Plan. The Goal gives the day's target, and the Plan adapts it for one meal. The Chef has the kitchen: he makes food to the target he gets and never asks about the situation. With no plan he cooks to the Goal's target. A recipe in no slot is judged against the day's target. Explorer is the Coach's shelf, Recipes is the Chef's. The Chef reads Explorer, so that food fits the goal and tastes good.", "Same"),
 ("R11", "What is open", "One plate at a time. New plate. Long rules for what joins and what starts new.", "One recipe is open at a time, and every message stands on the page it is about. An empty page is not stored. What I add joins the recipe that is open: a food, a photo, a recipe of mine. What I open from elsewhere, like an idea from the chat, is a recipe of its own, and the one I left stays in Recipes as I left it. Prepare it touches nothing that is open. A meal in a slot opens as itself. What I ate stays in its day as I ate it, whatever I do with the recipe.", "Changed"),
 ("R12", "Scan", "No rule. Served kept each scanned plate.", "A scan answers and stores nothing. I close it, and it is gone. Put it in Dinner makes it a meal in my day, with its photo. Make a recipe opens Recipe builder: packs go on the Plate as foods, a cooked dish becomes a home version. The answer uses what is left of my day, and my allergies and situations count as in the chat.", "New"),
]
WAYS = [
 ("I build it from foods", "The Plate", "Recipes, Add a recipe"), ("I have the foods in front of me and take a photo", "The Plate", "Recipe builder"),
 ("I have a link, a screenshot or a recipe from others", "Recipes", "Recipes"), ("I prepare a recipe and eat a portion", "Recipes", "Recipes, or my day"),
 ("I stand in a shop", "The Plate", "Scan"), ("I eat in a restaurant, as a guest, on the go", "The Plate", "Scan, or an open slot"),
 ("I eat a past meal again", "The Plate", "An open slot, From my past meals"), ("I want to cook what I ate", "Served", "Make a recipe, in the scan or on the past meal"),
 ("Chef Mealan suggests one", "Plan", "Plan, or Chef"),
]
WHO = [
 ("The dish", "Foods and amounts, kept, with a name", "The dish as I eat it that day", "What I see, estimated"),
 ("How much", "How many portions it makes. The Chef calculates it. I can set it, then it says Your count. How many it gives for my goal is shown, never stored", "My portion. Food for several portions: one counts as my meal", "How much of it fits me"),
 ("Steps", "I write them and I do them", "Prepare it, if the recipe has steps", "None"),
 ("Shopping", "Its foods, times the portions", "The foods of planned meals", "The pack in my hand"),
 ("Goal", "Scores and macros for one portion", "Counts once its time has passed", "Against what is left of my day"),
 ("Kept", "Until I delete it", "In its day", "No"),
]
OPEN = [
 "When I correct a recipe, do the meals planned ahead change too? To settle with Today and Plan. My proposal: they stay as planned, and the page offers to change them.",
 "What a coach sees of a client's days and recipes.",
 "The places where the app says cook and means prepare. The lines we touch on the way are fixed then.",
 "Recipe builder as a pitch for the app, and maybe a tier. Belongs to PR1.",
]
CLOSED = "Closed by 4.0: when the app asks Save this as a recipe. It does not ask. Make a recipe stands in the scan and on a past meal."

def md():
    o = ["# Chef Mealan product model 4.0, proposal", "", "Not in force. It waits for Coach Milan's Go on DT412 (board Stories366). Until then docs/product-model.md, version 3.16, is the truth. With the Go this text replaces parts 1 to 7 there; the log stays and gets a line.", "", "From the Go until 0.5.1 the app moves to this text step by step (DT411). A screen that has not moved yet still works by 3.16, and its ticket says so.", "", "## 1. The idea", ""]
    for i in IDEA: o += [i, ""]
    o += ["## 2. The words", "", "| Word | What it means |", "|---|---|"] + [f"| {w} | {n} |" for w, _, n, _ in WORDS]
    o += ["", "Words that go: " + " ".join(f"{a}: {b}" for a, b in GONE), "", "## 3. The rules", ""] + [f"- {r}. {t}. {n}" for r, t, _, n, _ in RULES]
    o += ["", "## 4. The ways to a meal", "", "| Way | Door |", "|---|---|"] + [f"| {a} | {c} |" for a, _, c in WAYS]
    o += ["", "## 5. The list in Recipes", "", "One list, my recipes and the recipes from others, with a filter for the source: My recipes, Others. What I ate is in my days.", "", "## 6. Who handles what", "", "| | Recipe | Meal in my day | Scan |", "|---|---|---|---|"] + [f"| {a} | {b} | {c} | {d} |" for a, b, c, d in WHO]
    o += ["", "## 7. Still open", ""] + [f"- {x}" for x in OPEN] + ["", CLOSED, ""]
    return "\n".join(o)
if len(sys.argv) > 3: open(sys.argv[3], "w").write(md())

def tag(s):
    st = {"Changed": f"background:{BLUE};color:#fff", "New": f"background:{DEEP};color:#fff", "Same": f"background:{PALE};color:{GREY}"}[s]
    return f'<span style="{st};border-radius:999px;padding:3px 12px;font-size:14.5px;font-weight:800">{s}</span>'
P = []
P.append(f'''<header style="display:flex;flex-direction:column;gap:14px"><h1 style="margin:0;font-size:40px;font-weight:900;line-height:1.15;color:{INK}">DT412 The product model 4.0: everything I make is a recipe</h1>
<p style="margin:0;font-size:19px;line-height:1.45;max-width:1500px"><b>Go: 1 January 2027, 19:35. In force as version 4.0.</b> Step 0 of DT411. The new text beside the text before, 3.16. Your words from 1 January 2027: everything is a recipe, the Plate is where we put foods, meal is a label in the Plan (15:20), a restaurant scan is temporary (17:49).</p>
<div style="display:flex;gap:14px">{box("Recipes", "What I make. Foods first, then it grows.", "new")}{box("My days", "What I eat. A meal is a slot in a day.", "new")}{box("Scan", "What I decide now. Nothing is kept.", "new")}</div></header>''')
P.append(sec(1, "The words in use", "If these sentences sound right to you, the model is right.", table(["What happens", "How we say it"], [
 ["I mix quark, raspberries and cocoa", "I add a recipe. The foods are on the Plate."],
 ["I write down how I bake the brownie", "The recipe gets steps. It is the same recipe, on the same page."],
 ["I put it into Thursday, 13:00", "It is my Lunch on Thursday."],
 ["On Thursday I take more raspberries", "I change my Lunch. The recipe stays."],
 ["I stand in a shop with two packs in my hand", "I scan them. I see what fits and put them back."],
 ["I eat goulash at friends", "I scan it and put it in Dinner. It is estimated."],
 ["I want to cook that goulash", "I tap Make a recipe. Chef Mealan writes the home version."],
 ["I want the same dinner next week", "I open the slot and take it from my past meals."]], "760px 1fr")))
P.append(sec(2, "The idea", "Part 1 of the model.", f'''<div style="display:flex;gap:14px">{box("Today, 3.16", "Chef Mealan is about cooking and meal prep. Eating out counts for the day and the goals, and it is inspiration for what I make myself. The Coach sets the goal and keeps the plan. The Chef makes the food.", "old")}{ARR}{box("New, 4.0", "<br>".join(IDEA), "new")}</div>'''))
P.append(sec(3, "The words", "Part 2. New words on the screen: Scan and Home version. The other words people know already.", table(["Word", "Today, in short", "New text", ""], [[w, f'<span style="color:{GREY}">{o}</span>', n, tag(s)] for w, o, n, s in WORDS], "270px 430px 1fr 140px", num=(3,)) + f'<div>{head("Words that go")}</div><div style="display:flex;gap:14px">{"".join(box(a, b, "old") for a, b in GONE)}</div>'))
P.append(sec(4, "The rules", "Part 3. Twelve rules. Same means: the meaning stays, the text is shorter.", table(["Rule", "Today, in short", "New text", ""], [[f'{r}<br><span style="font-size:15.5px">{t}</span>', f'<span style="color:{GREY}">{o}</span>', n, tag(s)] for r, t, o, n, s in RULES], "230px 400px 1fr 140px", num=(3,))))
P.append(sec(5, "The ways to a meal, and who handles what", "Parts 4, 5 and 6.", table(["Way", "Door today", "Door in 4.0"], [[a, f'<span style="color:{GREY}">{b}</span>', c] for a, b, c in WAYS], "700px 430px 1fr") + table(["", "Recipe", "Meal in my day", "Scan"], WHO, "200px 1fr 1fr 430px") + f'<p style="margin:0;font-size:17px;line-height:1.5"><b>The list in Recipes.</b> One list, with a filter for the source: My recipes, Others. Today there is a third one, My meals. It shows what I ate, so it moves to my days and to From my past meals.</p>'))
P.append(sec(6, "What this takes back, and what stays open", "Part 7.", f'''<div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px">{box("It takes back", "DT401: meal and recipe as two kinds. DT385: two builders. DT268: the list Served. The work is not lost, their parts go into the new page.")}{box("What people have", "Nothing of it changes with this text. DT411 says how each thing moves.")}{box("When it counts", "Since your Go it stands in docs/product-model.md. The app follows step by step until 0.5.1. A screen that has not moved yet works as today.")}{"".join(box("Open", x) for x in OPEN)}{box("Closed", "The app does not ask Save this as a recipe. Make a recipe stands in the scan and on a past meal.")}</div>'''))
out = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>DT412 The product model 4.0</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&amp;display=swap">
<style>
body{{margin:0}}
</style>
</helmet>
<div style="width:{W}px;height:{H}px;box-sizing:border-box;padding:40px;background:#fff;color:{INK};font-family:Inter,system-ui,sans-serif;display:flex;flex-direction:column;gap:44px">
{chr(10).join(P)}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{W},"height":{H}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
'''
open(sys.argv[1], "w").write(out); print(W, H)
