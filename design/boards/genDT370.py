# DT370, slice A of the redesign: Chef in the bottom menu (build chat, 11 December 2026; the Navigator's note
# claude/chef-mealan-navigator-to-build-slices-a-to-d.md, boards P5 and P6 on the page Testing Navigator). The board carries
# the product model's proposed change for slices A to D. Pictures from shotDT370.cjs.
# Run: python3 design/boards/genDT370.py <out file>; CARD_H and AGREE_H set the heights measured in a browser.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from genNavTicket import T, table, legend, write
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT370", json.load(open(f"{HERE}/assetsDT370.json")), json.load(open(f"{HERE}/sizesDT370.json")))
tk = json.load(open(f"{HERE}/ticketDT370.json"))
N = "<b>New:</b> "
model = table(["Line of the model", "Text now", "New text"], [
  ["R10, a new rule", "none", "Two roles, one direction. The Coach is responsible for the Goal and the Plan, so that nutrition is long term success and short term goal achievement. The Goal gives the day's target; the Plan adapts it for one meal from what it knows of the day. The Chef is the kitchen and the food itself: he makes food to the target he is handed and never asks about the situation. With no plan the Chef cooks to the Goal's target; a plate in no meal is a Draft and is judged against the day's target. Explorer is the Coach's shelf and Recipes is the Chef's. The Chef reads Explorer, so that a meal and a recipe match the goal, the nutritional and the culinary."],
  ["Part 1, the idea", "Chef Mealan is about cooking and meal prep.", "The same, plus: The Coach sets the goal and keeps the plan. The Chef makes the food."],
  ["R8, the bottom menu", "No empty New recipe button and no Kitchen item in the bottom menu (as changed in 2.0: New recipe is an empty template)", "Today, Plan, Chef, Recipes, Explorer. The Plate is a tool the Chef opens. (DT370)"],
  ["R9, the tag", "Draft, or Saved once a tap puts it somewhere", "Draft, or In Plan. It switches both ways by itself. No Save button. (DT371)"],
  ["R9, eaten", "Only eaten waits, for a tap on a button the Plate has", "The Plate has no button for eating. The Plan keeps eaten or not. A plate put in a meal that has passed is marked eaten by the Plan, at the meal's time. (DT371)"],
  ["R9, the strip", "A draft with foods shows a strip on Today", "A draft shows in the Chef: a dot on the Chef button, and the tag Draft on the tile A meal. (DT370, the strip goes in DT373)"],
  ["The word Saved", "Kept somewhere: in a day, in the plan, or in My recipes", "On the Plate the tag says In Plan. Saved stays for what is kept in My recipes."],
  ["Words to add", "none", "Coach: the role responsible for the Goal and the Plan; in the app Coach, method by Coach Milan. Goal: what I aim at; it gives the day's targets. Plan: what knows my situation: days, meals, times, training, trips, eaten or not. Today: the Plan's page for today. Chef: the role of the kitchen and the food itself; the middle button, its screen is Chef Mealan. Draft, In Plan: the Plate's tag. Explorer: the Coach's shelf. Recipes, added: the Chef's shelf, the formulas for the Plate."]])
metric = table(["Counted", "As it is, 0.4.2", "New"], [
  ["Buttons floating over a page", "1, the round button", "0"],
  ["A start for every tool, on every screen", "no", "yes, the sheet"],
  ["Taps from Today to an empty Plate", "1, Plate", "2, Chef and A meal; 1 with a long press on Chef"],
  ["Taps to a plate left open, from Today", "1, Finish it", "2, Chef and A meal; 1 with a long press on Chef"],
  ["Taps to a plate left open, from Plan, Recipes or Explorer", "1, Plate", "2, Chef and A meal; 1 with a long press on Chef"],
  ["Lines in the sheet besides the starts, Ask and Show me how", "no sheet", "0: a plate left open shows as the tag Draft on A meal"]])
card = [
  ("What this is", "Slice A of the redesign the Navigator chat drew on P5 (Chef, the hub) and P6 (the Plate saves by itself), page Testing Navigator. The first of four tickets: A (this one), then B (DT371), C (DT372), D (DT373). It carries the product model's change for all four."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan's own look at the Navigator's scenario 1, 7 December 2026. The job: start what I came to do, from any screen. What stood in the way: did not find it or did not understand it. The Plate had become the hub of several flows (a meal, a recipe photo, a recipe link, the camera, the chat), and Chef Mealan floats as a round button over every page. Why now: slices B and D lean on the Chef button (Go on, the dot)."),
  ("Problem", "The middle of the menu is one tool that tries to start every job. The other jobs have no start of their own, and a plate left open is found on Today only."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "7 December 2026, 14:08: Plate was perfect solution for the meal. Now maybe this hub is something else and should open different tool and flow. 14:16, on Chef: Yes. Better. 14:19: Chef on the button, Chef Mealan on the screen: Yes. Draw. The sheet must not fill up or scroll. 11 December, 08:13: Yes, to passing slices A to D to the build chat."),
  ("2. The solution and the decision", ""),
  ("Now, main 0.4.2", "Today, Plan, Plate, Recipes, Explorer. The round button Chef Mealan over every page. A plate left open: the strip Open on Today."),
  ("Proposed", "Today, Plan, Chef, Recipes, Explorer. Chef opens a sheet, Chef Mealan: five starts, Ask, Show me how. A plate left open: a dot on Chef and the tag Draft on the tile A meal (11 December, 10:26: no line Go on). The Plate is the tool for a meal, opened from the Chef. No round button."),
  ("Looked at, not chosen", "Kitchen as the name: scanning a pack or planning a trip is not kitchen work. Start: not about meals or nutrition (his word, 14:15). The Chef as a page: a sheet keeps my place. Today's items listed in the sheet: it fills and scrolls (P6, 7 December 15:25)."),
  ("Added 11 December 2026, 09:31", "Two things, with Coach Milan's Yes. A long press on Chef opens the Plate at once (DT370.6), so the Plate stays one press away for those who use it every day. And the sheet says once where the Plate went: The Plate is here now, under A meal (DT370.7). 10:26, with his Yes: no line Go on; a plate left open shows as the tag Draft on the tile A meal (DT370.4b). His word on the testers: they wait for the new version, changes are welcome."),
  ("Decision", "Board P5, 7 December 2026, 14:19 (Draw); P6 wins where the two differ (no Save). Passed to the build chat on 11 December, 08:13."),
  ("Still to decide, with the Go", "1. The five starts and their words, as drawn (in Design details).<br>2. The hat on Chef and the brand mark at the top left: both stay (drawn so).<br>3. A recipe opens the menu Add a recipe over the screen I am on.<br>4. The releases: A as 0.4.3 with the model 3.0, then B 0.4.4, C 0.4.5, D 0.4.6."),
  ("3. Product model: proposed change", ""),
  ("The block, for slices A to D", model),
  ("How it gets written", "With the Go on this board the build chat writes docs/product-model.md as version 3.0, every line of the block at once, and code starts after that. The boards of DT371 to DT373 build on it. Not in the block: the word Moment, which slice E replaces by events of the day."),
  ("4. The metric", ""),
  ("Counted on the screens", metric),
  ("Target", "One start for every tool, on every screen, and nothing floating over a page. The Chef costs one tap at the start: that is its price, counted. A long press on Chef takes it back for the Plate: no more taps than in 0.4.2. chef-hub.cjs counts every row."),
  ("Not shown by the pictures", "Show me how tapped (How to, as today). Back closing the sheet. A coach's menu with Clients. The sheet in Srpski and German.")]
t.card("Chef in the bottom menu, one sheet for every start", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.2: the Plate in the middle, Chef Mealan floating")
y = t.row(y, 1, "From Today to the Plate, then Chef Mealan", "the Plate is a tab; the chef is a round button", [
  ("a", "a-1a", "Today", "now", "Five items: Today, Plan, <b>Plate</b>, Recipes, Explorer. The Plate is the middle. Chef Mealan is a round button over the page."),
  ("b", "a-1b", "The Plate", "now", "The Plate is a tab and the hub of several flows: its tiles open a recipe photo, a recipe link, the camera. The round button floats over its corner."),
  ("c", "a-1c", "Chef Mealan", "now", "On the empty Plate his chat opens over it. On the other screens the round button opens the conversation.")],
  ["I tap<br>Plate", "I tap the<br>round<br>button"])
y = t.band(y, "New: Chef in the middle, one sheet for every start")
y = t.row(y, 2, "Chef, then A meal", "2 taps to the Plate", [
  ("a", "n-2a", "Today, Chef in the menu", "new", N + "the middle is <b>Chef</b>, with the chef's hat. No round button over the page. Today itself does not change in this slice."),
  ("b", "n-2b", "Chef tapped: Chef Mealan", "new", N + "a sheet over the screen I am on: <b>What do you want to do?</b> Five starts, Ask Chef Mealan, Show me how. Each start opens its own tool."),
  ("c", "n-2c", "A meal: the Plate", "same", "The Plate as it is in 0.4.2: slices B and C change it. Chef is the open item of the menu while the Plate shows.")],
  ["I tap<br>Chef", "I tap<br>A meal"])
y = t.band(y, "A plate left open: Skyr and Oats, in no meal")
y = t.row(y, 3, "As it is: Open on Today", "1 tap from Today; from elsewhere, Plate", [
  ("a", "a-3a", "Today with a draft", "now", "The strip <b>Open · 1</b>: Draft on the Plate, Skyr &amp; Oats, Finish it ›. From any other screen, Plate in the menu opens it."),
  ("b", "a-3b", "The Plate, the draft", "now", "The plate as I left it.")],
  ["I tap<br>Finish it"])
y = t.row(y, 4, "New: the dot, then A meal with the tag Draft", "2 taps from any screen", [
  ("a", "n-4a", "A dot on Chef", "new", N + "a <b>dot</b> on Chef says a plate waits, on every screen. It has this one meaning. The strip Open stays on Today until DT373."),
  ("b", "n-4b", "Chef tapped: Draft on A meal", "new", N + "the tile <b>A meal</b> carries the tag <b>Draft</b>, the tag of the Plate, and the plate's name. No line Go on: one door, one word, and the sheet is as high as always."),
  ("c", "n-4c", "A meal: the Plate, the draft", "same", "The same plate as Finish it opens: one plate at a time, as today.")],
  ["I tap<br>Chef", "I tap<br>A meal"])
y = t.band(y, "The other starts open what opens them today")
y = t.row(y, 5, "Each start, from the sheet", "each screen opens from DT370.5a, not from the one before it: no arrows", [
  ("a", "n-2b", "The sheet", "new", N + "the five starts, Ask Chef Mealan and Show me how, the same sheet as DT370.2b."),
  ("b", "n-5cam", "Camera", "same", "The camera of the Plate, as the tile Photo or scan opens it today: a meal, or a pack to scan."),
  ("c", "n-5recipe", "A recipe", "same", "The menu <b>Add a recipe</b> of DT363: New recipe, Screenshot, Link. Drawn over Recipes; from the sheet it opens over the screen I am on."),
  ("d", "n-5plan", "Plan", "same", "The Plan, as Plan in the menu opens it."),
  ("e", "n-5now", "What should I eat now?", "same", "Chef Mealan's chat on the Plate, as the round button opens it there today: I say a dish or a craving, he fits it to my day."),
  ("f", "n-5ask", "Ask Chef Mealan", "same", "The conversation, as the round button opens it today, with the line I sent.")],
  [])
y = t.band(y, "Added 11 December, 09:31: a long press on Chef, and one line said once")
y = t.row(y, 6, "A long press on Chef: the Plate at once", "1 press from any screen, as Plate in the menu of 0.4.2", [
  ("a", "n-2a", "I hold Chef", "new", N + "I hold <b>Chef</b> for half a second. No sheet opens. A short tap opens the sheet, as in DT370.2."),
  ("b", "n-2c", "The Plate", "same", "The Plate opens at once: the plate left open, or an empty one. Nothing on the screen explains the long press; the Navigator does, later.")],
  ["I hold<br>Chef"])
y = t.row(y, 7, "Said once", "the first time the sheet opens", [
  ("a", "n-7a", "The sheet, the first time", "new", N + "one line under What do you want to do?: <b>The Plate is here now, under A meal.</b> It shows once and never again. A new account never sees it. With the tag Draft on A meal the sheet still fits 360 by 740.")],
  [])
y = t.band(y, "DT374, after 0.4.3 (11 December, 18:35): the Ask field opens the conversation, with the page's ready-made questions")
y = t.row(y, 8, "From Today: Ask is a door", "Today's questions one tap away again; typing stays", [
  ("a", "n-8a", "The sheet over Today", "same", "The sheet of 0.4.3, as it is. I tap the field <b>Ask Chef Mealan…</b>."),
  ("b", "n-8b", "The conversation, empty", "new", N + "the sheet closes and the conversation opens over Today, empty, the cursor in its field, with <b>Today's questions</b>: Swap dinner for something lighter, What's left today?, I'm out, what do I take?. One tap asks one; or I type. This is the conversation the round button opened in 0.4.2.")],
  ["I tap<br>Ask"])
y = t.row(y, 9, "From Plan: Fill today is back", "the same door, Plan's questions", [
  ("a", "n-8c", "The sheet over Plan", "same", "The same sheet over Plan. I tap <b>Ask Chef Mealan…</b>."),
  ("b", "n-8d", "The conversation, Plan's", "new", N + "the conversation opens with Plan's questions, <b>Fill today</b> first, and its head says Back to the plan. In 0.4.3 these had no door from the Chef's sheet.")],
  ["I tap<br>Ask"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "6000")); agreeH = int(os.environ.get("AGREE_H", "1300"))
W = t.X(6) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.3. Empty of decisions until the Go: the points in Still to decide are drawn as proposed.</div>')
end = t.agreement(ya + 70, W - 76, {**tk, "details": tk["details"]}, agreeH)
# DT374 (11 December, 18:35): its own agreement, under DT370's, for release 0.4.4
tk2 = json.load(open(os.path.join(os.path.dirname(__file__), "ticketDT374.json")))
agreeH2 = int(os.environ.get("AGREE_H2", "900"))
yb = end + 60
t.B.html.append(f'<div style="position:absolute;left:20px;top:{yb}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">DT374, the agreement: what gets built, release 0.4.4. The rows DT370.8 and DT370.9 above.</div>')
end = t.agreement(yb + 70, W - 76, {**tk2, "details": tk2["details"]}, agreeH2)
Hc = end + 40
write(t, sys.argv[1], "DT370 Chef in the bottom menu: one sheet opens every tool (slice A)",
  "Drawn 11 December 2026 by the build chat, for Coach Milan's Go. Slice A of the Navigator's note (boards P5 and P6, page Testing Navigator). Pictures from the real app, main 0.4.2, the new menu and the Chef's sheet drawn into the real pages; every picture is the phone's screen, 390 x 844. Kanban: Next.",
  W, Hc, legend("Left: the request, the decision, the product model block, the metric. Right: the flow as it is, then each new flow whole. Bottom: the agreement. Drawn in English."))
