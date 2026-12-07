# The Plate grows in the order of the job, and Today holds the starting points (Navigator chat, 7 December 2026).
# Drawn into the real pages of 0.4.2. Every picture is the phone's screen, 390 x 844. Pictures from shotPlate3.cjs.
# Not a ticket: the build chat opens them on Coach Milan's word.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/plate3")
ASSETS = json.load(open(f"{HERE}/assetsPlate3.json")); LOCAL = os.environ.get("LOCAL_PICS"); SIZES = json.load(open(f"{R}/sizes.json"))
ID = "P3"; FILE = "NavPlate3.dc.html"; VER = "0.4.2"
SX = 600; PW = 260; G = 90; NH = 186
CH = {"now": ("#53627f", f"As it is, {VER}"), "same": ("#8a97b0", "No change"), "new": ("#2a72d9", "New, drawn for your approval")}
B = Board(); X = lambda i: SX + i * (PW + G)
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
R1 = [("a", "t-1", "Today, as it is", "now", "Under My goal stands a card about 2 new ways to use Chef Mealan. The starting points are spread over cards: Plan the day, Log what you ate, Pick a meal for dinner."),
  ("b", "t-2", "Today with the starting points", "new", N + "one block, What do you want to do?, in the place of that card. Four starts: Make a meal, What should I eat now?, Plan, Cook a recipe. One line leads to all tools and how to use them: How to today, the Navigator later.")]
R2 = [("a", "r-a", "The Plate opens", "new", N + "one question, What goes on your plate?, and the four ways to answer, by what I have in hand: Camera, A recipe, Ask Chef Mealan, and Pick foods, already open. No name, no photo row, no Meal and day, no PD card yet."),
  ("b", "r-b", "The first food: the PD card", "new", N + "the PD card appears at full size with the first food. The plate has a name now. At the bottom a bar that stays: Meal and day, not chosen, and the main step, which says the next thing to do: Choose a meal ›."),
  ("c", "r-c", "The second food", "new", "The card follows every food. The list and the three other ways stay under my foods, as built in F1."),
  ("d", "r-d", "Choose a meal ›: a sheet", "new", N + "the days and the meals come up as a sheet over the page, and nothing else is in it. My foods do not move."),
  ("e", "r-e", "Lunch tapped: set", "new", N + "the sheet closes by itself. The bar says Lunch, today, 13:45. Lunch has passed and nothing needs cooking, so the main step says I ate it ›."),
  ("f", "p-1e", "I ate it ›: eaten", "same", "One tap logs it and I land on Today with the lunch counted.")]
R3 = [("a", "r-g", "A meal ahead: Fit joins the PD card", "new", N + "with Dinner, 20:00, the PD card is a tool: Fit to my target stands right under it. The main step says Eat it ›. A dish with steps says Prepare it ›. A day ahead says Plan it ›.")]
TH = 'style="text-align:left;padding:3px 6px;border-bottom:1px solid #c9d3e6;vertical-align:top"'
TD = 'style="padding:3px 6px;border-bottom:1px solid #e3e8f2;vertical-align:top"'
where = (f'<table style="border-collapse:collapse;width:100%;font-size:12.5px;margin-top:4px"><tr><th {TH}>Where</th><th {TH}>Tools</th></tr>'
  f'<tr><td {TD}>The Plate\'s start</td><td {TD}>Build a meal, Past meal again (Pick foods); Photo of a meal, Scanner (Camera); Recipe photo, Recipe link (A recipe); What should I eat now? (Ask Chef Mealan)</td></tr>'
  f'<tr><td {TD}>With a plate</td><td {TD}>the PD card with the first food; Fit to my target with a meal ahead; Group into parts behind More</td></tr>'
  f'<tr><td {TD}>On a dish, in Recipes</td><td {TD}>Recipe builder, Prepare it, Cook hands free, Batches, a recipe in another language</td></tr>'
  f'<tr><td {TD}>In Plan</td><td {TD}>Plan, Trip, Busy day, Shopping lists</td></tr>'
  f'<tr><td {TD}>Everywhere</td><td {TD}>Chat on the round button; Explorer in the bottom menu</td></tr>'
  f'<tr><td {TD}>All of them</td><td {TD}>How to today, the Navigator later (DT362)</td></tr></table>')
metric = (f'<table style="border-collapse:collapse;width:100%;font-size:13px;margin-top:4px"><tr><th {TH}>I ate this for lunch, two foods</th><th {TH}>As it is</th><th {TH}>New</th></tr>'
  f'<tr><td {TD}>Taps from the Plate to an eaten lunch</td><td {TD}><b>7</b></td><td {TD}><b>6</b></td></tr>'
  f'<tr><td {TD}>Scrolling back to something I passed</td><td {TD}><b>843 px</b></td><td {TD}><b>0</b></td></tr>'
  f'<tr><td {TD}>Foods to add on the first screen of an empty plate</td><td {TD}><b>0</b></td><td {TD}><b>4</b></td></tr>'
  f'<tr><td {TD}>The PD card on an empty plate</td><td {TD}><b>a card of dashes</b></td><td {TD}><b>none</b></td></tr>'
  f'<tr><td {TD}>The PD card with a food</td><td {TD}>full</td><td {TD}><b>full</b></td></tr>'
  f'<tr><td {TD}>My foods move when I set the meal</td><td {TD}><b>644 px</b></td><td {TD}><b>0</b></td></tr></table>')
card = [("What this is", "Today holds the starting points, and the Plate grows in the order of the job. For your look. Not a ticket: the build chat opens them on your word."),
  ("In Coach Milan's words", "7 December 2026, 12:08: I don't like statuses: I ate, Eat now. Because it is not what the tool is about. Plan is a tool, Recipe Builder is a tool, Scanner is a tool. 12:12: Trip mode is also a tool. 12:22: we don't have a real home page where the tools can be listed and serve as the starting point for the job to be done. Is then Today the right place to hold the tools? I believe what you brought to the Plate is good so let's align and draw."),
  ("How to read this board", "<b>As a prototype, left to right; each arrow is a tap.</b> Every picture is the phone's screen, 390 x 844: what I see without scrolling. A blue outline marks what is new. The Plate's flow as it is in 0.4.2 is row P1.1 on the board P1, above."),
  ("Builds on the product model", "docs/product-model.md, part 4: the ways to a meal, and the Plate as the door for what I eat. R9: Planned and Eaten are the meal's words; they stay on Meal and day and on the main step. One line of R9 changes (M2)."),
  ("1. The rule", ""),
  ("The order of the job", "What I eat, how good it is, when, then do it. The Plate shows each part when it has something to work on. No chooser of statuses, no screen in front of the list."),
  ("The start is by what I have in hand", "A pack or a dish in front of me: Camera. A recipe: A recipe. No idea: Ask Chef Mealan. Foods in my head: Pick foods, open from the start, since it is the most used."),
  ("2. Where every tool lives", ""),
  ("26 tools, six places", where),
  ("Today", "Today is the home: four starts for the day's jobs, and one line to all tools. It is not a list of 26."),
  ("3. The metric", ""),
  ("The job, counted", metric + '<div style="margin-top:6px"><b>Target: 6 taps, no scrolling back, and nothing on the page moves under my finger.</b></div>'),
  ("4. For the product model", ""),
  ("M2. One tap to eaten", "For a meal whose time has passed and that needs no cooking, the main step says I ate it › and logs at once. R9's second tap on Today stays for a meal ahead. Without M2 the count is 7 again."),
  ("The meal is not guessed", "The bar says Not chosen until I choose. If you want the meal set by the clock later, the count goes to 4."),
  ("5. How the other boards fit", ""),
  ("F1, F2, F4, F7, P1, P2", "F1 is built and stays. F2: the days and meals are a sheet; Taste and moment goes behind More, saying what is set; DT369 waits. F4 is M2. F7, the card above the day, is answered by Today's block. P1's PD line and P2's statuses are dropped; the bar and More stay."),
  ("Still to decide", "1. Today's four starts and their words.<br>2. Today's own buttons (Plan the day, Log what you ate, Pick a meal for dinner): they stay, or they go into the block.<br>3. The words of the three ways on the Plate.<br>4. What is behind More: Group into parts, Taste and moment, the photo, Save it to My recipes, Empty plate.<br>5. Chef Mealan's card under the foods for a meal ahead, as today."),
  ("Not shown by the pictures", "More opened. Camera, A recipe and Ask Chef Mealan tapped: they lead where the tiles and the round button lead today.")]
n0 = len(B.html); storyCard(B, 30, ID, "Today holds the starts, the Plate grows by the job", card, 540); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
y = 30; band(y, "Today: the starting points"); y += 64
y = row(y, 1, "Today, the home", "as it is, then new", R1, []) + 70
band(y, "New: the Plate grows in the order of the job. I ate this for lunch, two foods"); y += 64
y = row(y, 2, "What, how good, when, do", "6 taps, no scrolling back", R2, ["+ Add<br>on Skyr", "+ Add<br>on Oats", "I tap<br>Choose<br>a meal ›", "I tap<br>Lunch", "I tap<br>I ate it ›"]) + 70
band(y, "New: a meal ahead"); y += 64
yB = row(y, 3, "The PD card as a tool", "Dinner, 20:00", R3, [])
LEGEND = ('<div style="display:flex;gap:14px;align-items:center;font-size:13px;font-weight:700;flex-wrap:wrap">' + "".join(f'<span style="background:{CH[k][0]};color:#fff;border-radius:999px;padding:2px 10px">{CH[k][1]}</span>' for k in ("now", "same", "new"))
  + '<span style="color:#172742">Left: the rule, where every tool lives, the metric. Right: the flow as it is, then each new flow whole, with a blue outline and a yellow note for what is new. Drawn in English.</span></div>')
W = X(6) - G + 40; Hc = max(yB, int(os.environ.get("CARD_H", "0")) + 60) + 40
board(FILE, "P3 Today holds the starts, the Plate grows by the job", f"Drawn 7 December 2026 by the Navigator chat, for Coach Milan's look. Pictures from the real app, main {VER}; the new flow is drawn into the real Today and the real Plate. Every picture is the phone screen, 390 x 844. A finding of Navigator scenario 1 (board DT362 Navigator, this page).", B, W, Hc, None)
print("W", W, "Hc", Hc, "H", min(8000, Hc + 230))
