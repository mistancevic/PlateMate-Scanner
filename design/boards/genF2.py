# Finding F2 (Navigator chat, 6 December 2026): the pencil of Meal and day opens more than a meal. A finding's board:
# the finding, its metric with now and target, the flow as it is, then the new flow whole below it. No story and no
# acceptance criteria yet: the build chat opens the ticket on Coach Milan's word. Pictures from shotF2.cjs.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/f2")
ASSETS = json.load(open(f"{HERE}/assetsF2.json")); LOCAL = os.environ.get("LOCAL_PICS"); SIZES = json.load(open(f"{R}/sizes.json"))
ID = "F2"; FILE = "NavF2.dc.html"; VER = "0.4.2"
SX = 600; PW = 260; G = 90; NH = 150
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
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{4 * PW + 3 * G}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{text}</div>')
def row(y, rid, text, sub, screens, taps):
    n = len(screens); wd = n * PW + (n - 1) * G
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{wd}px;border-bottom:3px solid #123a7a;padding-bottom:6px;height:58px;box-sizing:border-box;overflow:hidden"><span style="font-size:22px;font-weight:900;color:#123a7a">{ID}.{rid} {text}</span><span style="font-size:14px;color:#3d4a63;margin-left:10px">{sub}</span></div>')
    y += 72
    ends = [shot(k, y, name, f"{rid}{c}", ti, st, no) for k, (c, name, ti, st, no) in enumerate(screens)]
    for k, tp in enumerate(taps):
        if tp: arrow(k, y + 360, tp)
    return max(ends)
N = "<b>New:</b> "
R1 = [("a", "f2-1a", "The Plate, three foods", "now", "Choose a meal and a day, with the pencil. My foods start 725 px from the top."),
  ("b", "f2-1b", "The pencil tapped", "now", "Days and meals: 250 px. Under them <b>What is it?</b> and <b>What kind of moment?</b>: ten chips, two hints and a Chef Mealan line, 341 px. My foods moved 644 px down."),
  ("c", "f2-1c", "Lunch tapped", "now", "Lunch is set, and <b>the rows stay open</b>. A time field came into the row. Under the foods came a Chef Mealan card, a line about 733 kcal and a question about breakfast. The page is 2,396 px, from 1,359."),
  ("d", "f2-1d", "✕ tapped", "now", "The third tap brings my foods back. The meal line says Lunch, Sunday, 15 November, 13:45.")]
R2 = [("a", "f2-2a", "The Plate, with Taste and moment", "new", N + "under Meal and day stands a second line of the same kind, Taste and moment. It says what is set: Any taste · Regular meal. It is there before a meal is set."),
  ("b", "f2-2b", "The pencil opens days and meals", "new", N + "the pencil opens the days and the meals, and nothing else. My foods move 289 px, not 644. <b>Moved:</b> the two questions are one folded row right under Meal and day. It says what is set: Any taste · Regular meal."),
  ("c", "f2-2c", "Lunch tapped: set, and folded", "new", N + "a tap on a meal sets it and folds the rows by itself. No ✕. Meal and day and Taste and moment stand together, both saying what is set. My foods are back where they were in F2.2a. To change the time I tap the pencil again."),
  ("d", "f2-2d", "Taste and moment, opened", "new", N + "a tap on the row opens What is it? and What kind of moment?, as they are today, with Regular meal picked as today. <b>No Chef Mealan strip:</b> What kind of moment? is a plain label, like What is it?. A pick changes the line of the row, for example Sweet · After training.")]
TH = 'style="text-align:left;padding:3px 6px;border-bottom:1px solid #c9d3e6"'
TD = 'style="padding:3px 6px;border-bottom:1px solid #e3e8f2"'
metric = (f'<table style="border-collapse:collapse;width:100%;font-size:13px;margin-top:4px"><tr><th {TH}></th><th {TH}>As it is</th><th {TH}>New</th></tr>'
  f'<tr><td {TD}>Taps to set the meal and be back at my foods</td><td {TD}><b>3</b></td><td {TD}><b>2</b></td></tr>'
  f'<tr><td {TD}>My foods move down while I choose</td><td {TD}><b>644 px</b></td><td {TD}><b>289 px</b></td></tr>'
  f'<tr><td {TD}>My foods move down once the meal is set</td><td {TD}><b>656 px</b>, until I tap ✕</td><td {TD}><b>4 px</b></td></tr></table>')
card = [("What this is", "A finding from Navigator scenario 1, with its metric and a way to resolve it, drawn for your look. Not a ticket yet: the build chat opens one on your word."),
  ("How to read this board", "<b>As a prototype, left to right; each arrow is a tap.</b> Top row: the flow as it is in 0.4.2. Under it the new flow, whole. A blue outline marks what is new or moved. The plate in every screen: Skyr, Oats, Nutella."),
  ("Builds on the product model", "docs/product-model.md, R9: everything on the Plate saves in the moment; a meal ahead is planned at the tap; only eaten waits. No line changes."),
  ("1. The finding", ""),
  ("F2", "The pencil sets the meal and the day. It also opens two questions for Chef Mealan, and it stays open after I pick the meal. The job, setting Lunch, is 250 px of a block of 640, and my foods are pushed off the screen until I tap ✕."),
  ("Kind", "Too many steps; did not find it or did not understand it."),
  ("In Coach Milan's words", "6 December 2026, 12:09: You caught all of my frustrations. Let's fix findings one by one, as they show up in the process, since we are working on overall UX. Every finding should have its own UX metric. 16:20: Draw F2. 7 December, 09:23: moving it down it loses the setting of the meal. On top. It says that nothing is set but by default it was already set Regular meal. 09:28: 2a is not following the change. Taste and moment drop doesn't need Chef Mealan's stripe."),
  ("2. The metric", ""),
  ("How far the job pushes my foods, and how many taps", metric + '<div style="margin-top:6px"><b>Target: 2 taps, and my foods back in place with no tap of mine.</b> The new row stands on the plate from the start and takes 60 px above the foods, always. A walkthrough measures both in every release.</div>'),
  ("3. The way", ""),
  ("The pencil sets the meal, and only that", "1. The pencil opens the days and the meals.<br>2. A tap on a meal sets it and folds the rows.<br>3. What is it? and What kind of moment? move into one folded row, Taste and moment, right under Meal and day.<br>4. Folded, the row says what is set. Regular meal is set from the start, so it never says nothing is picked.<br>5. The row is on the plate from the start, before a meal is set (F2.2a).<br>6. Opened, it has no Chef Mealan strip: two plain labels and their chips."),
  ("Why on top", "Coach Milan, 7 December 09:23: moved down, it loses the setting of the meal. Taste and moment are part of setting the meal, so the row stands with Meal and day. The first drawing had it under the foods and said Nothing picked; both were wrong."),
  ("Still to decide", "1. The words of the folded row: Any taste · Regular meal (drawn so).<br>2. A tap on a day keeps the rows open and a tap on a meal folds them (drawn so).<br>3. The time field: it shows when I open the pencil again on a set meal (drawn so)."),
  ("Not part of F2", "The question Breakfast isn't logged today. Did you have it? is about another meal. It gets its own number, F14. The Chef Mealan card and the line about 733 kcal stay as they are."),
  ("Not shown by the pictures", "The main step (Eat it ›) is pinned at the bottom of the phone's screen; here it is drawn at the end of the page.")]
n0 = len(B.html); storyCard(B, 30, ID, "The pencil opens more than a meal", card, 540); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
y = 30; band(y, f"The app as it is, {VER}: setting Lunch on a plate with three foods"); y += 64
y = row(y, 1, "The pencil, Lunch, then ✕", "3 taps", R1, ["I tap the<br>pencil", "I tap<br>Lunch", "I tap ✕"]) + 70
band(y, "New: the pencil sets the meal, and only that"); y += 64
yB = row(y, 2, "The pencil, then Lunch", "2 taps", R2, ["I tap the<br>pencil", "I tap<br>Lunch", "I tap<br>Taste and<br>moment"])
LEGEND = ('<div style="display:flex;gap:14px;align-items:center;font-size:13px;font-weight:700;flex-wrap:wrap">' + "".join(f'<span style="background:{CH[k][0]};color:#fff;border-radius:999px;padding:2px 10px">{CH[k][1]}</span>' for k in ("now", "same", "new"))
  + '<span style="color:#172742">Left: the finding and its metric. Right: the flow as it is, then each new flow whole, with a blue outline and a yellow note for what is new. Drawn in English.</span></div>')
W = X(4) - G + 40; Hc = max(yB, int(os.environ.get("CARD_H", "0")) + 60) + 40
board(FILE, "F2 The pencil opens more than a meal: the finding, its metric and a way", f"Drawn 6 December 2026 by the Navigator chat, for Coach Milan's look. Pictures from the real app, main {VER}; the new flow is drawn into the real Plate. A finding of Navigator scenario 1 (board DT362 Navigator, this page).", B, W, Hc, None)
print("W", W, "Hc", Hc, "H", min(8000, Hc + 230))
