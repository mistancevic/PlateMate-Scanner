# The Plate by its job (Navigator chat, 7 December 2026): the whole page for the job I ate this for lunch, with a page
# metric above the findings. The flow as it is in 0.4.2, then the new flow whole. Every picture is the phone's screen,
# 390 x 844, as it stands after the tap. Pictures from shotPlate.cjs. Not a ticket: the build chat opens them on his word.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/plate")
ASSETS = json.load(open(f"{HERE}/assetsPlate.json")); LOCAL = os.environ.get("LOCAL_PICS"); SIZES = json.load(open(f"{R}/sizes.json"))
ID = "P1"; FILE = "NavPlate.dc.html"; VER = "0.4.2"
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
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{5 * PW + 4 * G}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{text}</div>')
def row(y, rid, text, sub, screens, taps):
    n = len(screens); wd = n * PW + (n - 1) * G
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{wd}px;border-bottom:3px solid #123a7a;padding-bottom:6px;height:58px;box-sizing:border-box;overflow:hidden"><span style="font-size:22px;font-weight:900;color:#123a7a">{ID}.{rid} {text}</span><span style="font-size:14px;color:#3d4a63;margin-left:10px">{sub}</span></div>')
    y += 72
    ends = [shot(k, y, name, f"{rid}{c}", ti, st, no) for k, (c, name, ti, st, no) in enumerate(screens)]
    for k, tp in enumerate(taps):
        if tp: arrow(k, y + 360, tp)
    return max(ends)
N = "<b>New:</b> "
R1 = [("a", "p-1a", "The Plate opens", "now", "The first screen: Meal title, Add a photo, Choose a meal and a day, a PD card of dashes, three tiles. <b>No food to add is on the screen.</b> The list starts below; the page is 1,738 px."),
  ("b", "p-1b", "Two foods added", "now", "I scrolled 843 px down to the list and tapped + Add twice. The list stays (F1, built). Eat it › is pinned. The meal is not set: the pencil is 843 px above me."),
  ("c", "p-1c", "Back up: the pencil, Lunch", "now", "I scroll back up, tap the pencil and Lunch. The rows stay open with What is it? and What kind of moment? (F2). The page is now 3,261 px."),
  ("d", "p-1d", "Eat it ›: Today", "now", "The Plate sends me to Today. The lunch waits there: Ready to eat, I ate it ›. Nothing is counted yet (F4)."),
  ("e", "p-1e", "I ate it ›: eaten", "now", "The numbers moved: 458 kcal, 38 g protein. Seven taps and a scroll back up, on two pages.")]
R2 = [("a", "p-2a", "The Plate opens", "new", N + "the first screen is the job. Three foods to add are on it. At the bottom, in one bar that stays: the meal, set by the clock (Lunch, today, 13:45), and the main step. I ate it › waits for a food. No photo row, no PD card of dashes."),
  ("b", "p-2b", "Two foods added", "new", N + "the plate's numbers are one line: PD 8.3 · 458 kcal · 38 g protein; a tap opens the full card. My foods, the meal and I ate it › are on one screen. The list is right under the foods, as built in F1."),
  ("c", "p-1e", "I ate it ›: eaten", "same", "One tap logs it, since Lunch has passed and nothing needs cooking. I land on Today with the lunch counted. Four taps, no scroll, one page and Today.")]
R3 = [("a", "p-2b", "The Plate, two foods", "new", "The same screen as P1.2b. More stands beside On your plate."),
  ("b", "p-2d", "More, opened", "new", N + "everything that serves another job is one tap away, and nothing is lost: Fit to my target, Group into parts, Taste and moment (it says what is set), Name and photo, Save it to My recipes, Chef Mealan on this plate, Empty plate.")]
TH = 'style="text-align:left;padding:3px 6px;border-bottom:1px solid #c9d3e6"'
TD = 'style="padding:3px 6px;border-bottom:1px solid #e3e8f2"'
metric = (f'<table style="border-collapse:collapse;width:100%;font-size:13px;margin-top:4px"><tr><th {TH}></th><th {TH}>As it is</th><th {TH}>New</th></tr>'
  f'<tr><td {TD}>Taps from the Plate to an eaten lunch, two foods</td><td {TD}><b>7</b></td><td {TD}><b>4</b></td></tr>'
  f'<tr><td {TD}>Scrolling back to something I passed</td><td {TD}><b>843 px</b></td><td {TD}><b>0</b></td></tr>'
  f'<tr><td {TD}>Foods to add on the first screen of an empty plate</td><td {TD}><b>0</b></td><td {TD}><b>3</b></td></tr>'
  f'<tr><td {TD}>My foods, the meal and the main step on one screen</td><td {TD}><b>no</b></td><td {TD}><b>yes</b></td></tr>'
  f'<tr><td {TD}>The page with two foods and Lunch set</td><td {TD}><b>3,261 px</b></td><td {TD}><b>1,621 px</b></td></tr></table>')
card = [("What this is", "The Plate as one page, for one job: I ate this for lunch. Coach Milan, 7 December 2026, 09:33: does fixing one block really contribute to the overall UX, and what about the page and the job to be done. Not a ticket: the build chat opens them on your word."),
  ("How to read this board", "<b>As a prototype, left to right; each arrow is a tap.</b> Every picture is the phone's screen, 390 x 844, as it stands after the tap: what I see without scrolling. Top row: 0.4.2. Under it the new flow, whole. A blue outline marks what is new."),
  ("Builds on the product model", "docs/product-model.md: part 4, the Plate is the door for what I eat; R9, only eaten waits for a tap. Two points below need a change there, by your word."),
  ("1. The page and its jobs", ""),
  ("What the Plate does today", "It serves four jobs on one page, all shown all the time: I ate this, I will eat this, make it fit my target, keep it as a recipe. With two foods and Lunch set the page has about 15 blocks. This job needs three: my foods, the meal, the main step."),
  ("The rule drawn here", "The first screen is the job. What serves another job is one tap away, behind More. Nothing is removed from the app."),
  ("2. The page metric", ""),
  ("Above the findings", metric + '<div style="margin-top:6px"><b>Target: 4 taps, no scrolling back, and the job on one screen.</b> Each finding keeps its own metric and is also checked against this one.</div>'),
  ("3. What it takes", ""),
  ("Order", "The foods and the list first. The meal and the main step in one bar at the bottom that stays. The PD card is one line until I tap it."),
  ("Folded behind More", "Fit to my target, Group into parts, Taste and moment, Name and photo, Save it to My recipes, the Chef Mealan card, Empty plate."),
  ("Leaves the Plate", "The question about breakfast goes to Today (F14). The swipe hint and the footnote about Fit go to the Navigator."),
  ("4. Two points for the product model", ""),
  ("M1. The meal is set from the start", "The Plate opens with a meal: the latest meal of today whose time has passed and that is not eaten; if none, the next one. I change it with the pencil in the bar. Open: R9 plans a meal ahead at the tap. A meal ahead set by the clock should plan nothing until a food is on the plate."),
  ("M2. One tap to eaten", "When the meal's time has passed and nothing needs cooking, the Plate's main step says I ate it › and logs at once. A meal ahead keeps Eat it › and waits on Today. A dish with steps keeps Prepare it ›. This is finding F4; it changes R9's line that eaten waits for a second tap on Today."),
  ("5. How the findings fit", ""),
  ("F1, F2, F4, F14", "F1 is built and stays. F2: the pencil lives in the bar and opens only days and meals; Taste and moment is in More, saying what is set. DT369 waits. F4 is M2. F14, the breakfast question, goes to Today."),
  ("The order to build", "1. The order and the folds: nothing in the logic changes.<br>2. The meal from the start (M1).<br>3. One tap to eaten (M2)."),
  ("Still to decide", "1. Where the days and meals open from the bar: a sheet above it (not drawn yet).<br>2. The three tiles stay on top of the list (drawn so) or go behind one + row.<br>3. Chef Mealan's round button now sits above the bar; its place.<br>4. The plate's name: one line on top (drawn so)."),
  ("Not shown by the pictures", "The pencil's sheet. The PD line opened. A meal ahead and a dish with steps: their main steps keep their words.")]
n0 = len(B.html); storyCard(B, 30, ID, "The Plate by its job: I ate this for lunch", card, 540); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
y = 30; band(y, f"The app as it is, {VER}: from the Plate to an eaten lunch, two foods"); y += 64
y = row(y, 1, "Seven taps and a scroll back", "two pages", R1, ["I scroll to<br>the list,<br>+ Add,<br>+ Add", "I scroll up,<br>the pencil,<br>Lunch", "I tap<br>Eat it ›", "I tap<br>I ate it ›"]) + 70
band(y, "New: the first screen is the job"); y += 64
y = row(y, 2, "Four taps, one screen", "the Plate, then Today", R2, ["+ Add,<br>+ Add", "I tap<br>I ate it ›"]) + 70
band(y, "New: what is folded is one tap away"); y += 64
yB = row(y, 3, "More", "nothing is lost", R3, ["I tap<br>More"])
LEGEND = ('<div style="display:flex;gap:14px;align-items:center;font-size:13px;font-weight:700;flex-wrap:wrap">' + "".join(f'<span style="background:{CH[k][0]};color:#fff;border-radius:999px;padding:2px 10px">{CH[k][1]}</span>' for k in ("now", "same", "new"))
  + '<span style="color:#172742">Left: the page, its metric and what it takes. Right: the flow as it is, then each new flow whole, with a blue outline and a yellow note for what is new. Drawn in English.</span></div>')
W = X(5) - G + 40; Hc = max(yB, int(os.environ.get("CARD_H", "0")) + 60) + 40
board(FILE, "P1 The Plate by its job: the page, its metric and the new flow", f"Drawn 7 December 2026 by the Navigator chat, for Coach Milan's look. Pictures from the real app, main {VER}; the new flow is drawn into the real Plate. Every picture is the phone screen, 390 x 844. A finding of Navigator scenario 1 (board DT362 Navigator, this page).", B, W, Hc, None)
print("W", W, "Hc", Hc, "H", min(8000, Hc + 230))
