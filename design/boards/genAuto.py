# The Plate saves by itself: no Save button, the tag switches, a passed meal is eaten at once (Navigator chat, 7 December 2026).
# Drawn into the real pages of 0.4.2. Every picture is the phone's screen, 390 x 844. Pictures from shotAuto.cjs.
# Not a ticket: the build chat opens them on Coach Milan's word.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/auto")
ASSETS = json.load(open(f"{HERE}/assetsAuto.json")); LOCAL = os.environ.get("LOCAL_PICS"); SIZES = json.load(open(f"{R}/sizes.json"))
ID = "P6"; FILE = "NavAuto.dc.html"; VER = "0.4.2"
SX = 600; PW = 260; G = 90; NH = 186
CH = {"now": ("#53627f", f"As it is, {VER}"), "same": ("#8a97b0", "No change"), "new": ("#2a72d9", "New, drawn for your approval"), "p5": ("#8a97b0", "As on the board P5, without Save")}
B = Board(); OFF = [0]; X = lambda i: SX + (i + OFF[0]) * (PW + G)
def shot(i, y, name, sid, title, st, note):
    w, h0 = SIZES[name]; h = round(h0 * PW / w); srcu = f"{LOCAL}/{name}.webp" if LOCAL else ASSETS[name]; bg, label = CH[st]
    B.html.append(f'<div style="position:absolute;left:{X(i)}px;top:{y}px;width:{PW}px">'
      f'<div style="font-size:16px;font-weight:900;color:#123a7a;line-height:1.25;height:42px;overflow:hidden">{ID}.{sid} {title}</div>'
      f'<div style="display:inline-block;margin-top:6px;padding:3px 10px;border-radius:999px;background:{bg};color:#fff;font-size:12.5px;font-weight:800">{label}</div>'
      f'<div style="margin-top:6px;font-size:12.5px;line-height:1.38;color:#3d4a63;background:#fff8d6;border-radius:8px;padding:6px 8px;height:{NH}px;box-sizing:border-box;overflow:hidden;{"outline:2px solid #2a72d9;" if st == "new" else ""}">{note}</div>'
      f'<div style="margin-top:8px"><img src="{srcu}" alt="{title}" style="width:{PW}px;height:{h}px;border-radius:12px;border:2px solid {"#2a72d9" if st == "new" else "#d1dcf0"};display:block"></div></div>')
    return y + 42 + 34 + NH + 14 + h
def arrow(i, y, tap):
    x = X(i) + PW
    B.html.append(f'<div style="position:absolute;left:{x}px;top:{y}px;width:{G}px;text-align:center;font-size:38px;font-weight:900;color:#2a72d9">→</div>')
    B.html.append(f'<div style="position:absolute;left:{x}px;top:{y + 44}px;width:{G}px;text-align:center;font-size:12.5px;font-weight:800;color:#2a72d9;line-height:1.3">{tap}</div>')
def band(y, text):
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{6 * PW + 5 * G}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{text}</div>')
def row(y, rid, text, sub, screens, taps):
    n = len(screens); wd = n * PW + (n - 1) * G
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{wd}px;border-bottom:3px solid #123a7a;padding-bottom:6px;height:58px;box-sizing:border-box;overflow:hidden"><span style="font-size:22px;font-weight:900;color:#123a7a">{ID}.{rid} {text}</span><span style="font-size:14px;color:#3d4a63;margin-left:10px">{sub}</span></div>')
    y += 72
    ends = [shot(k, y, name, f"{rid}{c}", ti, st, no) for k, (c, name, ti, st, no) in enumerate(screens)]
    for k, tp in enumerate(taps):
        if tp: arrow(k, y + 360, tp)
    return max(ends)

N = "<b>New:</b> "
R1 = [("a", "a-1", "The Plate opens, empty", "new", "From the Chef, A meal. " + N + "one empty state in the PD card's place: a picture, <b>Your plate is empty</b>, one line, and its two actions one below the other, <b>Photo of a meal or a pack</b> and <b>From my past meals</b>. " + N + "the search and the list are one box, <b>Add foods</b>, the same box a filled plate has. No Save button."),
  ("b", "a-2", "Two foods", "new", "The first food brought the PD card, at full size, in the place of the empty state. The box <b>Add foods</b> stayed where it was. " + N + "it starts with the same two actions, then the search and the list. The tag stays Draft."),
  ("c", "a-3", "The pencil: a sheet", "p5", "The days and the meals, the sheet of P5."),
  ("d", "a-4", "Lunch tapped: In Plan", "new", N + "the tag switched to <b>In Plan</b> by itself. That is the one change on this screen. Meal and day says Lunch, Sunday, 15 November, 13:45, with no line, no link and no word about eating. This is the last tap."),
  ("e", "e-1", "The Plan, if I look", "new", "By the bottom menu. " + N + "Lunch has passed, so the Plan marked it <b>Eaten 13:45</b>, the meal's time, by its own rule. Eaten or not is kept here."),
  ("f", "a-5", "Today, the plan's page for today", "new", N + "one block, <b>Today's meals</b>, in place of three. Lunch says Eaten 13:45 (F5), with no second I ate it (F4). The news, the chef's question, the reminder and the other days are not on Today (F15).")]
R2 = [("a", "a-3", "The same sheet", "p5", "The same plate. This time I tap Dinner: 20:00, next. It is ahead."),
  ("b", "b-1", "Dinner tapped: In Plan", "new", N + "the tag switched to In Plan. The Plate looks the same as for Lunch. Fit to my target shows as it does today for a meal ahead."),
  ("c", "b-2", "Today", "new", N + "Dinner is next and planned, so its row has the one button of the page: <b>I ate it</b>. Eating is said on the meal, in the plan.")]
R3 = [("a", "c-1", "A third food on a plate In Plan", "new", N + "the banana is in the lunch the moment I add it. The tag stays In Plan. No Save changes."),
  ("b", "c-3", "The pencil on a plate In Plan", "new", "The sheet has one job, to set a meal, so it holds the days and the meals and nothing else. Lunch is ticked; its time shows as text. Another meal moves the plate. " + N + "to take the plate out of its meal I <b>tap Lunch again</b>: what I did here, I undo here."),
  ("c", "c-4", "Lunch tapped again: Draft", "new", N + "the tick is gone and the tag switched back to <b>Draft</b>. The foods stay on the plate. Nothing counts. One more tap on Lunch puts it back.")]
R4 = [("a", "d-1", "Today, with a draft open", "new", N + "no Open block on Today. A <b>dot on Chef</b> says a draft waits. The dot has this one meaning."),
  ("b", "d-2", "Chef: Go on", "new", "The Chef's sheet of P5. " + N + "<b>Go on</b> is the only line the Chef ever carries, so the sheet keeps its size and never scrolls."),
  ("c", "g-1", "The lunch, opened in the Plan", "new", N + "the chef's question is <b>on the meal it is about</b>, with Answer. It is not on Today and not in the Chef. The meal says 13:45, Eaten.")]
R5 = [("a", "h-1", "From my past meals tapped", "new", "From the empty Plate. " + N + "the block under the empty state shows <b>my past meals</b>, newest first, and the field searches them. All foods takes me back."),
  ("b", "h-2", "A meal opened: its foods", "new", N + "the meal opens to its foods. <b>Select all</b>, or tick them one by one, then <b>Add 2 foods</b>. So a past meal can give the whole plate, or one food."),
  ("c", "h-3", "On the plate", "new", N + "the ticked foods are on the plate, with their amounts. The plate is a Draft, as with any other way.")]
R6 = [("a", "k-1", "The end of the short list", "new", "The box shows three of my foods for each group, as today. At its end: See all foods and Add manually. " + N + "<b>See all foods</b> no longer leaves the Plate for the Foods page."),
  ("b", "k-2", "The whole list, in the box", "new", N + "the whole list opens <b>in place</b>, each food with + Add. Show fewer closes it. The Foods page in the Menu stays, for looking after my foods: add by hand, correct, remove.")]
TH = 'style="text-align:left;padding:3px 6px;border-bottom:1px solid #c9d3e6;vertical-align:top"'
TD = 'style="padding:3px 6px;border-bottom:1px solid #e3e8f2;vertical-align:top"'
def table(head, rows, fs=12.5):
    return (f'<table style="border-collapse:collapse;width:100%;font-size:{fs}px;margin-top:4px"><tr>' + "".join(f"<th {TH}>{h}</th>" for h in head) + "</tr>"
      + "".join("<tr>" + "".join(f"<td {TD}>{c}</td>" for c in r) + "</tr>" for r in rows) + "</table>")
rule = table(["Who", "Its question", "Its words"], [
  ["The Plate", "What is this meal, and where does it go?", "Draft, In Plan"],
  ["The Plan (Today is its page for today)", "Did it happen?", "Planned, Eaten"]])
states = table(["The plate", "Tag on the Plate", "The line on the Plate", "In the Plan"], [
  ["Empty, or foods and no meal", "Draft", "Nothing counts until you choose.", "not there"],
  ["In a meal ahead", "In Plan", "none: Meal and day says it", "Planned, counts for nothing until I ate it"],
  ["In a meal that has passed", "In Plan", "none: Meal and day says it", "Eaten at the meal's time, counts at once"]])
else_ = table(["Where", "What changes"], [
  ["Top bar", "No Save. The tag switches by itself, both ways."],
  ["The empty Plate", "An empty state in the PD card's place: a picture, Your plate is empty, one line. The PD card comes with the first food, in the same place and at full size. This changes the decision of 7 December (the PD card grey when empty)."],
  ["The ways to add", "Two kinds, kept apart. A whole meal at once: Photo of a meal or a pack, From my past meals, one below the other. They are the actions of the empty state, and the first two rows of the box on a filled plate. Food by food: the box Add foods, the same in both states, with the search and the list. One camera, for a meal and for a pack. Words to translate: Photo of a meal or a pack, From my past meals, Add foods, Search foods."],
  ["The whole food list", "Choosing a food happens on the Plate: See all foods opens the whole list in the box. Looking after my foods stays on the Foods page in the Menu."],
  ["The meal's time", "It belongs to the Plan (your word, 8 December 15:29). The Plate's sheet shows it and does not change it; the meal's small sheet in the Plan changes it (board P7)."],
  ["Nothing lost", "Every control of the Plate in 0.4.2 is listed with its new place in the note claude/chef-mealan-navigator-plate-review-0.4.2-against-p6.md. Six have no place yet."],
  ["The tag's word", "Draft and In Plan. Saved was a database word: with autosave a draft is saved too."],
  ["The Plate's buttons", "Eat it, I ate it, Put it in, Save changes: all leave. The Plate has no finish button and no word about eating."],
  ["Meal and day", "It is the switch. With a meal set it shows the meal, the day and the pencil, and no line under them. The line Nothing counts until you choose stays for a Draft only. The sheet has one job, to set a meal. To take the plate out of its meal I tap the chosen meal again: no extra row, no extra button."],
  ["The Plan", "It keeps eaten or not, for every meal. A plate put in a passed meal is marked eaten by the Plan, at the meal's time. I did not eat it is on the meal, in the Plan and on Today."],
  ["Today", "The plan's page for today: the numbers and today's meals, and nothing else (part 3). A planned meal that passes still waits for I ate it: the app never eats for me."],
  ["A meal that already has a dish", "The sheet asks once: add to it or replace it. The only question in the flow, as today."],
  ["Today, Open", "Gone from Today. The draft is the Chef's line Go on."],
  ["Chef", "Fixed size. Its one extra line is Go on, with a dot on the button, for a Draft only. A meal opens the draft if there is one, else an empty plate."],
  ["A meal opened to change", "From Today or Plan it opens In Plan. Every change is saved at once."],
  ["Empty plate", "On a plate In Plan it takes the meal out of the plan, so it asks Sure? once."],
  ["Prepare it", "Starts from the meal in the Plan or on Today, not from the builder."],
  ["Recipe builder", "A recipe keeps its own end, Save to My recipes: it is a thing I name and keep, not a meal in a day."],
  ["Scenario 1 and the tests", "Rewritten for the new flow."]])
metric = table(["I ate this for lunch, two foods", "As it is", "New"], [
  ["Taps to an eaten lunch", "<b>7</b>", "<b>6</b>"],
  ["Taps after the last food", "<b>4</b>", "<b>2</b>"],
  ["Finish buttons on the Plate", "<b>4</b> words", "<b>0</b>"],
  ["Words about eating on the Plate", "<b>3</b>: Eat it, I ate it, eaten", "<b>0</b>"],
  ["Buttons and links on the Plate that leave it", "<b>2</b>", "<b>0</b>"],
  ["Places that keep eaten or not", "<b>2</b>: the Plate and Today", "<b>1</b>: the Plan"],
  ["The time of the lunch in my day", "<b>18:00</b>", "<b>13:45</b>"],
  ["Kinds of block on Today", "<b>9</b>", "<b>2</b>"],
  ["Blocks on Today asking for a tap that is not about today's meals", "<b>4</b>", "<b>0</b>"],
  ["Height of Today, the lunch eaten", "<b>2,198 px</b>", "<b>one screen</b>"]], 13)
todayT = table(["On Today in 0.4.2", "What it is", "Where it goes"], [
  ["My goal and the day's numbers", "the day against the plan", "stays"],
  ["Next meal, What's in the plan, Today's meals", "today's meals, in three blocks", "one block: Today's meals"],
  ["To set: where you shop", "my setup", "Me, on the row Where I shop and cook, which already says To do"],
  ["2 new ways to use Chef Mealan", "learning the app", "behind Show me how"],
  ["The blue strip, how it carried you", "one meal", "on that meal, when I open it"],
  ["Open, a draft on the Plate", "work I left", "Chef, the line Go on"],
  ["Tomorrow, Earlier", "other days", "the Plan"]])
modelT = table(["Line of the model", "Text now", "New text"], [
  ["R10, a new rule", "none", "Two roles, one direction. The Coach is responsible for the Goal and the Plan, so that nutrition is long term success and short term goal achievement. The Goal gives the day's target; the Plan adapts it for one meal from what it knows of the day. The Chef is the kitchen and the food itself: he makes food to the target he is handed and never asks about the situation. With no plan the Chef cooks to the Goal's target; a plate in no meal is a Draft and is judged against the day's target. Explorer is the Coach's shelf and Recipes is the Chef's. The Chef reads Explorer, so that a meal and a recipe match the goal, the nutritional and the culinary."],
  ["Part 1, the idea", "Chef Mealan is about cooking and meal prep.", "the same, plus: The Coach sets the goal and keeps the plan. The Chef makes the food."],
  ["R8, the bottom menu", "no Kitchen item", "Today, Plan, Chef, Recipes, Explorer. The Plate is a tool the Chef opens."],
  ["R9, the tag", "Draft, or Saved once a tap puts it somewhere", "Draft, or In Plan. It switches both ways by itself. No Save button."],
  ["R9, eaten", "only eaten waits, for a tap on a button the Plate has", "The Plate has no button for eating. The Plan keeps eaten or not. A plate put in a meal that has passed is marked eaten by the Plan, at the meal's time."],
  ["R9, the strip", "a draft with foods shows a strip on Today", "A draft shows as Go on in the Chef, with a dot on the Chef button."],
  ["The word Saved", "kept somewhere: in a day, in the plan, or in My recipes", "On the Plate the tag says In Plan. Saved stays for what is kept in My recipes."],
  ["Words to add", "none", "Coach: the role responsible for the Goal and the Plan; in the app Coach, method by Coach Milan. Goal: what I aim at. Plan: what knows my situation. Today: the Plan's page for today. Chef: the role of the kitchen; the middle button, its screen is Chef Mealan. Draft, In Plan: the Plate's tag. Explorer: the Coach's shelf. Recipes, added: the Chef's shelf, the formulas for the Plate."]])
card = [("What this is", "The Plate without a Save button and without a word about eating. It saves after every action, and the tag says if the plate has a place. Eaten or not is kept in the Plan. For your look. Not a ticket: the build chat opens them on your word."),
  ("In Coach Milan's words", "7 December 2026, 14:20: Save as the button in the menu line is ridiculously bad UX. Rather to have Draft switching to Saved and vice versa once something is done. 14:31, on a passed meal counting as eaten at once: Agree. Draw new approach. 14:54, on the first drawing: We have again Eaten, not eaten. Eaten or not I would keep in the plan so there can be calculated against the day and the plan. Maybe on Today but in the end it is about the Plan. Plate, meal, and builders should be clean on the purpose and the job. 14:55: Draw it. 15:01, on the line In your plan, See it there: so it is compressed CTA and turned into link. Why is that? 15:02, to take it out: Yes."),
  ("How to read this board", "<b>As a prototype, left to right; each arrow is a tap.</b> Every picture is the phone's screen, 390 x 844. A blue outline is only on the part a screen is about: what is new on it or what switched. A screen with no outline has nothing new to look at. The Chef and the Plate as the meal builder are on the board P5; the flow as it is in 0.4.2 is row P1.1 on the board P1. Redrawn 14:55 and 15:02: first without Eaten and Not eaten on the Plate, then without the line In your plan."),
  ("Builds on the product model", "docs/product-model.md, R9: everything on the Plate saves in the moment, the bar says Draft or Saved, Planned and Eaten are the meal's words. It changes one sentence of R9: only eaten waits."),
  ("1. The rule", ""),
  ("In one line", "The Plate gives a meal its place. The Plan keeps what happened to it."),
  ("Two jobs, two places", rule),
  ("Three states", states),
  ("The finish", "There is none to tap. Choosing the meal is the last action. I leave by the bottom menu. The tag switching to In Plan is the answer to my tap."),
  ("Why it is safe", "With no meal the plate is a Draft and is not in the plan, so looking around logs nothing. A plate in a passed meal can be taken back on the meal, in the Plan or on Today. Nothing is lost if the app closes: every action is already saved."),
  ("2. What else has to change", ""),
  ("By place", else_),
  ("3. Today (F15)", ""),
  ("In Coach Milan's words", "15:10: The problem is now with Today screen. It is a salad there. We have several blocks and it feels overwhelming. On top are some news or say notifications but they look the same as other important blocks related to the purpose of the app. Then there is blue stripe with again some circling around CTA and annoying action points. 15:11: Update P6 so it is reflected there. 15:25, on the first drawing: Chef's popup is now filling with everything that Today carried. That may be overwhelming and potentially requires scrolling. 16:03: Redraw. Ensure that outlined buttons and blocks reflect the real job. Not to carry over screens. 8 December, 08:54, on P6.1a: PD card seems fine. Food stripe and the plate seems missing and with it action point to add food from the list or to search for it. 09:00, on the tag: it is not about Saved but more about Planned. 09:11: In Plan. And on 1a: I want better UX here and visually clear that food is needed there. So cta as well. 09:39, with a picture of Google's empty state: maybe instead of PD card as is to be a mix and with cta. Pick: this wording bothers me. And for that line of three buttons I am afraid to think of translations and the length. 09:42: Draw the first one. 09:47: Camera inside the search box? How does that fit into UX good practice? 09:50: Draw (a barcode in the field for a pack, a full row for the photo of a meal). 09:57, on that drawing: It is weird. We have barcode scanner in the search field that is the same as camera opening. Photo of my meal and meal selection are rather the place just below the Empty Plate placeholder and search is the block with preselected displayed food list: protein... 10:07, on a heading over the search: Draw with your suggestion (no heading). 10:30: Should those two ctas be one below another or next to each other? Should we make the search a block or leave it as is? And where is the whole food list place the best to be? We moved it to Menu. 10:40: Yes. 15:50, on P6.3b: Take it out of Lunch. What is that for? 15:55: That is wrong UX. We are fixing the fix. What is the purpose of this popup? To set a meal. 16:33, to undoing it in the Plan: No. If I can do something in one place it would be good that I can undo it there and not to travel around the world to fix it. 16:34, to tapping the chosen meal again: Yes. 15:29, on a meal's time belonging to the Plan and the Plate only showing it: Yes. Earlier, 10:40: We should review current screen related to the Plate and its new job and also relative to other jobs of the Chef. So nothing is lost or at least we note it down where it disappeared. 09:17, on past meals: recalling in the search area meals and their list of foods, and from there select all or individual, then added to the Plate or the tool at that moment."),
  ("Its one job", "Today is the plan's page for today: the day's numbers, and today's meals with their state. The one button is I ate it, on the meal that waits."),
  ("Block by block", todayT),
  ("The rule", "Each thing lives with its subject, not in a common inbox. The Chef keeps its fixed size: the five starts, Ask, Show me how, and at most one line, Go on."),
  ("The dot", "The Chef button shows a dot for one reason: a draft waits. It is not a badge for news."),
  ("4. The metric", ""),
  ("The job, counted", metric + '<div style="margin-top:6px">New: Chef, A meal, + Add, + Add, the pencil, Lunch. <b>Target: no finish button, no word about eating on the Plate, one place for eaten or not.</b></div>'),
  ("Findings it closes", "F4: the second I ate it on Today. F5: the lunch logged at 18:00. F15: Today is a salad. F2 moves to the Plan (board P7)."),
  ("5. For the product model", ""),
  ("Product model: proposed change", modelT + '<div style="margin-top:8px"><b>Drawn for your look.</b> The model itself changes in the build chat, with your Go on the first ticket of slices A to D, and code starts after that. Full text: claude/chef-mealan-navigator-model-proposal-goal-plan-chef.md. Not in this block: the word Moment. It is being replaced by events of the day (slice E, board P7).</div>'),
  ("In Coach Milan's words", "8 December 2026, 12:55: Chef cooks no matter to situation but following the goal. If there is a plan Chef would cook based on the plan to adapt. Chef is focused on the kitchen and the food itself. 13:37: Plan and setting the goal is Coach's responsibility so the nutrition is long term success and short term goal achievement. 13:35: Recipes is the magic formula for the Plate and a shelf. Explorer is Coach's shelf but Chef has to know it. 11 December, 08:16: Add the block. 08:19: We should not use word Go for this step because Go is for coding. Draw is for design."),
  ("Still to decide", "A. The PD card no longer shows grey on an empty plate: your word on 7 December was grey when empty.<br>B. One camera for a meal and a pack: the app tells them apart, or asks inside the camera.<br>C. The other option, not drawn: one button Add food that opens a sheet with the ways as full rows. Clearer for a new person, one tap more on every meal.<br>0. The tags of the other tools (Recipe builder, Trip, Creator): see the note claude/chef-mealan-navigator-tools-ways-and-tags.md.<br>1. Where I did not eat it sits on the meal: on its row, or inside the meal once opened (as in 0.4.2).<br>2. A planned meal that passes: it waits for I ate it (drawn so), or the Plan asks.<br>3. Tomorrow and Earlier leave Today for the Plan (drawn so), or stay under the meals.<br>4. The chef's question and the news are quieter now: I see them when I open the meal or Show me how.<br>5. The open points of P5: the five starts, sheet or page, the two hats, Today's own buttons, what More holds."),
  ("Not shown by the pictures", "The camera after Photo of a meal or a pack is tapped. Past meals in Add more on a filled plate. The news behind Show me how. The reminder on Me. A meal that already has a dish. A meal opened from the Plan to change, and I did not eat it there. Empty plate on a plate In Plan. Today with Lunch tapped first: the Plate opens with Lunch set and the first food makes it In Plan.")]
n0 = len(B.html); storyCard(B, 30, ID, "The Plate saves by itself", card, 540); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
y = 30; band(y, "New: I ate this for lunch, two foods. 6 taps, no finish button"); y += 64
y = row(y, 1, "A meal that has passed", "In Plan on the Plate, eaten in the Plan", R1, ["+ Add,<br>+ Add", "I tap the<br>pencil", "I tap<br>Lunch", "I tap<br>Plan", "I tap<br>Today"]) + 70
band(y, "New: a meal ahead. And Today is clean: each thing lives with its subject"); y += 64
y0 = y; yA = row(y, 2, "A meal ahead", "In Plan on the Plate, planned in the Plan", R2, ["I tap<br>Dinner", "I tap<br>Today"])
OFF[0] = 3; yA = max(yA, row(y0, 4, "Each thing lives with its subject", "not on Today, not piled in the Chef", R4, ["I tap<br>Chef", None])); OFF[0] = 0; y = yA + 70
band(y, "New: after In Plan, every change is saved. And a past meal, or some of its foods"); y += 64
y3 = y; yB = row(y, 3, "Changing a plate In Plan", "no Save changes", R3, ["I tap the<br>pencil", "I tap Lunch<br>again"])
OFF[0] = 3; yB = max(yB, row(y3, 5, "A past meal, or some of its foods", "the third way to add", R5, ["I tap a<br>meal", "Add 2<br>foods"])); OFF[0] = 0
y = yB + 70; band(y, "New: the whole food list opens in the box, without leaving the Plate"); y += 64
yB = row(y, 6, "The whole list, in place", "See all foods", R6, ["I tap See<br>all foods"])
LEGEND = ('<div style="display:flex;gap:14px;align-items:center;font-size:13px;font-weight:700;flex-wrap:wrap">' + "".join(f'<span style="background:{CH[k][0]};color:#fff;border-radius:999px;padding:2px 10px">{CH[k][1]}</span>' for k in ("now", "same", "new"))
  + '<span style="color:#172742">A blue outline is only on the part a screen is about. Left: the rule, what else changes, Today, the metric. Right: each new flow whole, with a blue outline and a yellow note for what is new. Drawn in English.</span></div>')
W = X(6) - G + 40; Hc = max(yB, int(os.environ.get("CARD_H", "6220")) + 60) + 40
board(FILE, "P6 The Plate saves by itself", f"Drawn 7 December 2026 by the Navigator chat, for Coach Milan's look. Pictures from the real app, main {VER}; the new flow is drawn into the real Plate and the real Today. Every picture is the phone screen, 390 x 844. A finding of Navigator scenario 1 (board DT362 Navigator, this page).", B, W, Hc, "NavChef.dc.html")
print("W", W, "Hc", Hc, "H", min(8000, Hc + 230))
