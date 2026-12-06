# Navigator (DT362), scenario 1 as the app is in 0.4.0: from a draft to an eaten lunch. Drawn by the Navigator chat on
# 6 December 2026 (Coach Milan 10:54: draw the flow as it is today, then we talk; and your perspective on UX).
# One flow, the app as it is: nothing new is drawn. Yellow notes: what I should see, and F-numbered findings.
# Pictures from shotNav1.cjs (the phone of tests/flows/plate157.cjs). The board stands on Page 6 at x 8000.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/nav1")
ASSETS = json.load(open(f"{HERE}/assetsNav1.json")); LOCAL = os.environ.get("LOCAL_PICS")
SIZES = json.load(open(f"{R}/sizes.json"))
ID = "DT362"; FILE = "Nav1.dc.html"; VER = "0.4.0"
SX = 600; PW = 260; G = 90; NH = 200
B = Board(); X = lambda i: SX + i * (PW + G)
def shot(i, y, name, sid, title, see, ux):
    w, h0 = SIZES[name]; h = round(h0 * PW / w); srcu = f"{LOCAL}/{name}.webp" if LOCAL else ASSETS[name]
    uxh = f'<div style="margin-top:5px;padding-top:5px;border-top:1px solid #e6d58a"><b style="color:#9a3412">UX:</b> {ux}</div>' if ux else ""
    B.html.append(f'<div style="position:absolute;left:{X(i)}px;top:{y}px;width:{PW}px">'
      f'<div style="font-size:16px;font-weight:900;color:#123a7a;line-height:1.25;height:42px;overflow:hidden">{ID}.{sid} {title}</div>'
      f'<div style="display:inline-block;margin-top:6px;padding:3px 10px;border-radius:999px;background:#53627f;color:#fff;font-size:12.5px;font-weight:800">As it is, {VER}</div>'
      f'<div style="margin-top:6px;font-size:12.5px;line-height:1.38;color:#3d4a63;background:#fff8d6;border-radius:8px;padding:6px 8px;height:{NH}px;box-sizing:border-box;overflow:hidden"><b>See:</b> {see}{uxh}</div>'
      f'<div style="margin-top:8px"><img src="{srcu}" alt="{title}" style="width:{PW}px;height:{h}px;border-radius:12px;border:2px solid #d1dcf0;display:block"></div></div>')
    return y + 42 + 34 + NH + 14 + h
def arrow(i, y, tap):
    x = X(i) + PW
    B.html.append(f'<div style="position:absolute;left:{x}px;top:{y}px;width:{G}px;text-align:center;font-size:38px;font-weight:900;color:#2a72d9">→</div>')
    B.html.append(f'<div style="position:absolute;left:{x}px;top:{y + 44}px;width:{G}px;text-align:center;font-size:12.5px;font-weight:800;color:#2a72d9;line-height:1.3">{tap}</div>')
def row(y, rid, text, sub, screens, taps, i0=0, lead=None):
    n = len(screens); wd = n * PW + (n - 1) * G
    B.html.append(f'<div style="position:absolute;left:{X(i0)}px;top:{y}px;width:{wd}px;border-bottom:3px solid #123a7a;padding-bottom:6px;height:58px;box-sizing:border-box;overflow:hidden"><span style="font-size:22px;font-weight:900;color:#123a7a">{ID}.{rid} {text}</span><span style="font-size:14px;color:#3d4a63;margin-left:10px">{sub}</span></div>')
    y += 72
    ends = [shot(i0 + k, y, name, f"{rid}{c}", ti, see, ux) for k, (c, name, ti, see, ux) in enumerate(screens)]
    for k, tp in enumerate(taps):
        if tp: arrow(i0 + k, y + 380, tp)
    if lead: arrow(i0 - 1, y + 380, lead)
    return max(ends)
R1 = [("a", "n0", "Today, before", "My goal with its numbers at 0. No block Open. Nothing logged. Checks 0a to 0h hold.", "F7. A card 2 new ways to use Chef Mealan stands between My goal and the day, on every Today of this flow."),
  ("b", "n1", "The Plate, empty (step 1)", "Draft beside Plate in the bar. Choose a meal and a day. The PD card in grey. The list of foods under it.", ""),
  ("c", "n2b", "Search, then Add (step 2)", "Skyr typed in Search all foods: two lines, each with + Add.", ""),
  ("d", "n2a", "One food on the plate (step 2)", "The PD card in colour. The plate names itself Skyr. Eat it › is there.", "F1. After the first food the list is gone. The second food needs + Add more to your plate first: the same job, a new place, one tap more."),
  ("e", "n2d", "Two foods on the plate", "Skyr &amp; Banana, PD 11.0, 263 kcal. Still Draft. Still Choose a meal and a day.", "")]
R2 = [("a", "n3a", "The pencil: days and meals (step 3)", "Four days, four meals with their times. Under them: Nothing counts. You are just looking.", "F2. The pencil opens far more than a meal: What is it?, What kind of moment?, seven chips. The foods move one screen down."),
  ("b", "n3b", "Lunch tapped (step 3)", "Lunch, Sunday 15 November, 13:45. Set for today's Lunch. It counts once you eat it. The bar still says Draft.", "F2. The page is now 2,324 px, from 1,287: a time field, a Chef Mealan card and Breakfast isn't logged today. Did you have it? stand between me and Eat it ›. F11. 01:45 PM here, 13:45 two lines above."),
  ("c", "n4b", "Today: Open · 1 (step 4)", "Open · 1 under My goal: Draft on the Plate, Skyr &amp; Banana, Finish it › and ✕. The numbers are still 0.", "F3. The scenario of 1 December says Go on ›. The button says Finish it › since 0.3.218. The note after a meal still says Go on › (3c): two words for going on.")]
R3 = [("a", "n5", "The Plate, as I left it (step 5)", "Lunch is set, both foods are there, Draft in the bar. The main step is Eat it ›.", ""),
  ("b", "n6", "Today: ready to eat (step 6)", "A card Lunch, 13:45: Skyr &amp; Banana, Ready to eat, I ate it ›. Open is gone. The numbers are still 0.", "F4. I ate this lunch hours ago and I need two taps on two screens: Eat it ›, then I ate it ›. Under the card Today still says Nothing planned or eaten yet today."),
  ("c", "n7", "Today: eaten (steps 7 and 8)", "The numbers moved: 263 kcal, 29 g protein. Today's meals has Skyr &amp; Banana under Lunch, once. Closing and opening the app changes nothing.", "F5. Lunch (13:45) is logged at 18:00, shown as 06:00 PM (known since B177). F6. Nothing was planned, and three lines say by the plan. F3. Go on › in the blue note: to where?")]
R4 = [("a", "n9", "The Plate, empty again (step 9)", "An empty plate, Draft in the bar, the grey PD card.", "The note Eaten 18:00 with Go on › follows me onto the Plate."),
  ("b", "n10a", "Recipes, one list (step 10)", "The dish I ate is one card: Skyr &amp; Banana, Eaten once · today.", "F8. The scenario says Recipes, then My meals. Since 0.4.0 there is one list and no My meals to tap."),
  ("c", "n10c", "The filter icon, My meals (step 10)", "Source: All 1, My recipes 0, Others 0, My meals 1. A tap on My meals keeps the same card.", "F8. My meals is behind an icon with no word. The panel is 1,900 px and the list is under it. The button says Show 1 recipe for a meal. Sort jumps to Most made by itself."),
  ("d", "n11b", "A new plate for Dinner (step 11)", "One food added, the pencil, Dinner: the bar says Saved, the meal line says Planned.", "The main step is Prepare it › here, since eggs need cooking. A Steps card came too. F9. PD 8.4 here."),
  ("e", "n11c", "Plan (step 11)", "Dinner, 20:00: Eggs, made on the Plate. Lunch says Eaten 18:00.", "F9. The same eggs say PD 8.6 here and PD 8.4 on the Plate. F10. Plan says 344 of 2,200 kcal today; Today says 263. Plan adds what is planned, with no word for it.")]
R5 = [("a", "n12a", "Plan: the dinner tapped (step 12)", "A sheet: Eggs, Swap, Save in My recipes, Make it on the Plate, Close.", "F12. There is no Empty. Dinner is emptied by a swipe to the right, and nothing on the screen says so. I would not find it."),
  ("b", "n12b", "Plan: dinner emptied (step 12)", "Dinner says Pick a meal. The numbers are the lunch's again.", ""),
  ("c", "n13a", "The lunch's page (step 13)", "From Today, Change or delete ›: the meal with its foods, Change it, Delete this meal.", "Its title says Lunch, 18:00 (F5)."),
  ("d", "n13b", "Delete asks first (step 13)", "Sure? Delete this meal, and Keep it.", "F13. It says It can't be undone. The Bin keeps a deleted meal 30 days (DT359). One of the two is wrong."),
  ("e", "n14", "Today, as before (step 14)", "The numbers at 0 again, no block Open, nothing logged. Recipes is empty again too.", "")]
card = [("What this is", f"Navigator scenario 1, from a draft to an eaten lunch, tapped through the app as it is in {VER}. Nothing here is new or proposed: it is the flow as it is, to talk about. Drawn by the Navigator chat, 6 December 2026."),
  ("How to read this board", "<b>As a prototype, left to right; each arrow is a tap.</b> Five rows, in the order of the scenario's steps. A yellow note says what I should see. Under UX it says what I, Claude, would raise, with a number F1 to F13."),
  ("Builds on the product model", "docs/product-model.md, version 2.0: R9 (only eaten waits; Draft or Saved in the bar; a draft is a line on Today), part 5 (My meals)."),
  ("1. Before you start", ""),
  ("The check list", "0a Signed in; Menu, About shows 0.4.0 or later.<br>0b A goal is set: Today shows My goal with numbers.<br>0c The Plate is empty.<br>0d Open on Today is empty.<br>0e Today's Lunch has nothing logged or planned.<br>0f Today's Dinner in Plan is empty.<br>0g Skyr and a Banana are in Foods.<br>0h The lunch time has passed."),
  ("The phone in the pictures", "Sunday 15 November 2026, 18:00. Three meals: 07:30, 13:45, 20:00. Goal Maintain. No recipes, nothing logged. The AI is off, so Chef Mealan's own lines are the app's fixed ones."),
  ("2. What changed since 1 December", ""),
  ("The scenario against 0.4.0", "Step 4: the draft's button is Finish it ›, not Go on ›.<br>Step 10: Recipes is one list; My meals is in the filter icon, under Source.<br>Step 12: Empty dinner is a swipe to the right.<br>Step 13: Delete asks Sure? first.<br>The scenario gets a new note for 0.4.0 once we have talked."),
  ("3. My perspective on UX", ""),
  ("What works", "The logic holds from start to end. Draft, then Saved. Nothing counts before I ate it ›. The lunch is counted once and survives closing the app. Open on Today shows what I left. Clean up brings everything back to 0."),
  ("The three things I would raise first", "<b>1. The job gets buried.</b> Setting Lunch nearly doubles the page (F2), and logging a lunch I already ate takes two screens (F4).<br><b>2. One thing, two words or two numbers.</b> Go on › and Finish it › (F3), by the plan with no plan (F6), PD 8.4 and 8.6 (F9), 263 and 344 kcal today (F10), 13:45 and 01:45 PM (F11).<br><b>3. Ways that are hidden.</b> My meals behind an icon (F8), Empty as a swipe (F12), the food list that moves (F1)."),
  ("All findings, with my proposal", "F1 the list moves after the first food: design point.<br>F2 the pencil opens too much: design point.<br>F3 Go on › and Finish it ›: a word.<br>F4 two taps on two screens for a lunch already eaten: design point, and the model's R9 can be read both ways.<br>F5 logged at 18:00, not 13:45: known, a bug or a decision.<br>F6 by the plan with nothing planned: a word.<br>F7 the card 2 new ways above the day: design point.<br>F8 My meals hard to find; Show 1 recipe: design point and a word.<br>F9 PD 8.4 and 8.6 for one dish: a bug.<br>F10 344 and 263 kcal today: a word.<br>F11 12 and 24 hour times mixed: to check on your phone, it may follow the phone's language.<br>F12 Empty is only a swipe: design point.<br>F13 It can't be undone, with a Bin: a word, to check."),
  ("What the pictures cannot show", "On the phone the main step (Eat it ›) is pinned at the bottom of the screen; here it is drawn at the end of the page, so the whole page is one picture. Each picture is the whole page, not one screen of 844 px."),
  ("Next", "Findings become tickets only by Coach Milan's word; the build chat opens them.")]
n0 = len(B.html); storyCard(B, 30, ID, "Navigator scenario 1 in 0.4.0: from a draft to an eaten lunch", card, 540); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
def band(y, text):
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{6 * PW + 5 * G}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{text}</div>')
y = 30; band(y, f"The app as it is, {VER}: scenario 1 from its first screen to its last"); y += 64
y = row(y, 1, "Build the plate", "steps 1 and 2", R1, ["I tap<br>Plate", "I type<br>Skyr", "I tap<br>+ Add", "+ Add more,<br>Banana,<br>+ Add, ✕"]) + 70
ya = row(y, 2, "Set the meal, look at Today", "steps 3 and 4", R2, ["I tap<br>Lunch", "I tap ✕,<br>then<br>Today"], lead="I tap the<br>pencil")
y = max(ya, row(y, 3, "Eat it", "steps 5 to 8", R3, ["I tap<br>Eat it ›", "I tap<br>I ate it ›"], i0=3, lead="I tap<br>Finish it ›")) + 70
y = row(y, 4, "Find the dish, plan a dinner", "steps 9 to 11", R4, ["I tap<br>Recipes", "I tap the<br>filter icon,<br>My meals", "Plate,<br>+ Add Eggs,<br>pencil,<br>Dinner", "I tap<br>Plan"]) + 70
yB = row(y, 5, "Clean up", "steps 12 to 14", R5, ["Close, then<br>I swipe<br>Dinner to<br>the right", "Today,<br>Change or<br>delete ›", "I tap<br>Delete<br>this meal", "I tap<br>Sure?<br>Delete"], lead="I tap<br>Dinner")
LEGEND = '<div style="font-size:13px;font-weight:700;color:#172742"><span style="background:#53627f;color:#fff;border-radius:999px;padding:2px 10px;margin-right:10px">As it is, 0.4.0</span>Left: what this board is and my perspective on UX. Right: the app as it is, screen by screen. Yellow notes: what I should see, and under UX what I would raise. Nothing new is drawn. Drawn in English.</div>'
W = X(6) - G + 40; Hc = max(yB, int(os.environ.get("CARD_H", "0")) + 60) + 40
board(FILE, "DT362 Navigator: scenario 1 as it is in 0.4.0, from a draft to an eaten lunch", f"Drawn 6 December 2026 by the Navigator chat. Pictures from the real app, main {VER}. The flow as it is; nothing new is drawn. First row: the step before, then steps 1 and 2.", B, W, Hc, None)
print("W", W, "Hc", Hc, "H", min(8000, Hc + 230))
