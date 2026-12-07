# The Plate as a builder: the empty plate on top, the ways under it, and one finish, Save (Navigator chat, 7 December 2026).
# Drawn into the real Plate of 0.4.2. Every picture is the phone's screen, 390 x 844. Pictures from shotPlate4.cjs.
# Not a ticket: the build chat opens them on Coach Milan's word.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/plate4")
ASSETS = json.load(open(f"{HERE}/assetsPlate4.json")); LOCAL = os.environ.get("LOCAL_PICS"); SIZES = json.load(open(f"{R}/sizes.json"))
ID = "P4"; FILE = "NavPlate4.dc.html"; VER = "0.4.2"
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
R1 = [("a", "s-a", "The Plate opens, empty", "new", N + "the empty plate is on top: On your plate, with the grey PD card that says Add a food to see its PD and numbers. Under it the calls to action that change it: Camera, A recipe, Ask Chef Mealan, Pick foods. At the bottom: Meal and day with its pencil, and Save ›, waiting for a food."),
  ("b", "s-b", "The first food", "new", N + "the grey card fills, in the same place: PD 17.5 at full size. The plate has a name. Save › is ready."),
  ("c", "s-c", "The second food", "new", "The card follows every food. The ways and the list stay under my foods, as built in F1."),
  ("d", "s-d", "The pencil: a sheet", "new", N + "the pencil in the bar opens the days and the meals as a sheet over the page, and nothing else is in it. It is the only door to them. My foods do not move."),
  ("e", "s-e", "Lunch tapped: set", "new", N + "the sheet closes by itself. The bar says Lunch, today, 13:45. The finish says <b>Save ›</b>, as on every plate. The bar on top still says Draft: nothing has left the Plate."),
  ("f", "p-1e", "Save ›: Today", "same", "Save puts the plate into Lunch and I land on Today, where the meal stands. Drawn as counted, since Lunch has passed. That is M5 and needs your word; without it the lunch waits here with I ate it ›.")]
R2 = [("a", "s-g", "A meal ahead: the same finish", "new", N + "Dinner, 20:00. Fit to my target stands under the PD card. The finish is still Save ›. It puts the plate into the plan and I land on Today, where the dinner says Planned and has its own steps: Eat it ›, or Prepare it › for a dish. The bar on top says Saved in this picture because 0.4.2 plans at the tap; with M4 it says Draft until Save."),
  ("b", "s-w", "No meal chosen: Save asks where", "new", N + "Save › with no meal asks once: In a meal, or In My recipes. In a meal opens the sheet of days and meals. In My recipes keeps it with no day.")]
TH = 'style="text-align:left;padding:3px 6px;border-bottom:1px solid #c9d3e6;vertical-align:top"'
TD = 'style="padding:3px 6px;border-bottom:1px solid #e3e8f2;vertical-align:top"'
exits = (f'<table style="border-collapse:collapse;width:100%;font-size:12.5px;margin-top:4px"><tr><th {TH}>Meal and day says</th><th {TH}>Save › does</th><th {TH}>I land on</th></tr>'
  f'<tr><td {TD}>A meal today</td><td {TD}>puts the plate in that meal</td><td {TD}>Today</td></tr>'
  f'<tr><td {TD}>A meal on another day</td><td {TD}>puts it in the plan</td><td {TD}>Plan</td></tr>'
  f'<tr><td {TD}>Not chosen</td><td {TD}>asks: In a meal, or In My recipes</td><td {TD}>the place I pick</td></tr></table>')
metric = (f'<table style="border-collapse:collapse;width:100%;font-size:13px;margin-top:4px"><tr><th {TH}>I ate this for lunch, two foods</th><th {TH}>As it is</th><th {TH}>New</th></tr>'
  f'<tr><td {TD}>Words for the Plate\'s finish</td><td {TD}><b>4</b>: Eat it ›, Prepare it ›, Put it in …, I ate it ›</td><td {TD}><b>1</b>: Save ›</td></tr>'
  f'<tr><td {TD}>Doors to the days and meals</td><td {TD}>1, the pencil</td><td {TD}><b>1</b>, the pencil</td></tr>'
  f'<tr><td {TD}>Taps from the Plate to an eaten lunch</td><td {TD}><b>7</b></td><td {TD}><b>6</b> with M5, 7 without</td></tr>'
  f'<tr><td {TD}>Scrolling back to something I passed</td><td {TD}><b>843 px</b></td><td {TD}><b>0</b></td></tr>'
  f'<tr><td {TD}>My foods move when I set the meal</td><td {TD}><b>644 px</b></td><td {TD}><b>0</b></td></tr>'
  f'<tr><td {TD}>Foods to add on the first screen of an empty plate</td><td {TD}><b>0</b></td><td {TD}><b>0</b>; the search is on it</td></tr></table>')
card = [("What this is", "The Plate as a builder: it starts as an empty plate, and it ends with one word, Save. For your look. Not a ticket: the build chat opens them on your word."),
  ("In Coach Milan's words", "7 December 2026, 12:45: If the Plate is empty we should have that as a starting point on top and then to have CTAs to change that for good. Button on the bottom for Choose a meal is already under pencil tap. 13:10: I just don't like Ate it, Eat it, and so on, as CTAs in the builder itself. Somehow that is breaking the tool. What is the last action point and exit from the Plate? 13:22: Draw it."),
  ("How to read this board", "<b>As a prototype, left to right; each arrow is a tap.</b> Every picture is the phone's screen, 390 x 844. A blue outline marks what is new. The flow as it is in 0.4.2 is row P1.1 on the board P1; Today's block of starts is P3.1b."),
  ("Builds on the product model", "docs/product-model.md, part 2: Saved means kept somewhere, in a day, in the plan or in My recipes. R9: the bar on top says Draft or Saved, and only that. Two lines of R9 change (M4, M5)."),
  ("1. The builder", ""),
  ("It starts as an empty plate", "The plate is on top from the first screen, empty, and the calls to action under it fill it. The grey PD card and the full PD card are one card in one place."),
  ("It ends with Save", "The builder is done when the plate is put somewhere. One button, one word, in every case and every language: Save ›. Eat it, I ate it, Prepare it and Plan it are what happens to the meal in my day. They leave the Plate."),
  ("The exit", exits),
  ("Where the meal's steps go", "On Today the meal's card has them, as it does now: I ate it ›, and Prepare it › for a dish with steps. Planned and Eaten stay the meal's words."),
  ("2. The metric", ""),
  ("The job, counted", metric + '<div style="margin-top:6px"><b>Target: one word for the finish, one door to each thing, no scrolling back.</b> Putting the empty plate on top costs the foods on the first screen: the list starts just under it.</div>'),
  ("3. For the product model", ""),
  ("M4. Nothing leaves the Plate before Save", "Today R9 puts a meal ahead into the plan at the tap on the meal, and the bar says Saved at once (0.4.2 does this). With Save as the finish, the plate is Draft until Save, then Saved. This takes back a part of your decision of 1 December (the app saves in the moment). What you ruled out then, many buttons with words that change, stays ruled out: it is one button and one word."),
  ("M5. Saved into a meal that has passed is eaten", "A plate saved into a meal whose time is over counts as eaten, with Undo on Today. Without M5 it waits on Today with I ate it ›, as today, and the count is 7."),
  ("4. How the other boards fit", ""),
  ("F1, F2, F4, P1, P2, P3", "F1 is built and stays. F2: the pencil opens only days and meals, as a sheet; Taste and moment goes behind More, saying what is set; DT369 waits. F4 is M5. P3's Today block stands. P3's Choose a meal › and I ate it › on the Plate are dropped, and so are P2's statuses and P1's PD line."),
  ("Still to decide", "1. M4 and M5.<br>2. The bar at the bottom holds Meal and day and Save › (drawn so), or Meal and day goes back on top and only Save › stays below.<br>3. The words of the three ways: Camera, A recipe, Ask Chef Mealan.<br>4. What is behind More: Group into parts, Taste and moment, the photo, Empty plate. Save it to My recipes is inside Save ›."),
  ("Not shown by the pictures", "Today after Save for a meal ahead (Planned). In My recipes after Save. More opened.")]
n0 = len(B.html); storyCard(B, 30, ID, "The Plate as a builder: it ends with Save", card, 540); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
y = 30; band(y, "New: the Plate as a builder. I ate this for lunch, two foods"); y += 64
y = row(y, 1, "From an empty plate to Save", "one word for the finish", R1, ["+ Add<br>on Skyr", "+ Add<br>on Oats", "I tap the<br>pencil", "I tap<br>Lunch", "I tap<br>Save ›"]) + 70
band(y, "New: the same finish in the other cases"); y += 64
yB = row(y, 2, "Save, whatever the meal", "a meal ahead; no meal chosen", R2, [])
LEGEND = ('<div style="display:flex;gap:14px;align-items:center;font-size:13px;font-weight:700;flex-wrap:wrap">' + "".join(f'<span style="background:{CH[k][0]};color:#fff;border-radius:999px;padding:2px 10px">{CH[k][1]}</span>' for k in ("now", "same", "new"))
  + '<span style="color:#172742">Left: the builder, its exit, the metric. Right: the flow as it is, then each new flow whole, with a blue outline and a yellow note for what is new. Drawn in English.</span></div>')
W = X(6) - G + 40; Hc = max(yB, int(os.environ.get("CARD_H", "0")) + 60) + 40
board(FILE, "P4 The Plate as a builder: it ends with Save", f"Drawn 7 December 2026 by the Navigator chat, for Coach Milan's look. Pictures from the real app, main {VER}; the new flow is drawn into the real Plate. Every picture is the phone screen, 390 x 844. A finding of Navigator scenario 1 (board DT362 Navigator, this page).", B, W, Hc, None)
print("W", W, "Hc", Hc, "H", min(8000, Hc + 230))
