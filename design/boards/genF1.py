# Finding F1 (Navigator chat, 6 December 2026): adding the next food from the list. A finding's board: the finding, its
# metric with now and target, the flow as it is, then the new flows whole below it. No story and no acceptance criteria
# yet: the build chat opens the ticket on Coach Milan's word. Pictures from shotF1.cjs. Page Testing Navigator.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/f1")
ASSETS = json.load(open(f"{HERE}/assetsF1.json")); LOCAL = os.environ.get("LOCAL_PICS"); SIZES = json.load(open(f"{R}/sizes.json"))
ID = "F1"; FILE = "NavF1.dc.html"; VER = "0.4.0"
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
R1 = [("a", "f1-1a", "The Plate, empty", "now", "Nine foods in the list, each with + Add. One tap adds the first food."),
  ("b", "f1-1b", "Skyr is on the plate", "now", "<b>The list is gone.</b> Where it stood there is one button: + Add more to your plate."),
  ("c", "f1-1c", "+ Add more to your plate", "now", "A block with the three tiles and the search. <b>No list.</b> The search is not open for typing: one more tap. See all foods leaves the Plate and opens Foods."),
  ("d", "f1-1d", "I type Oats", "now", "Typing is the only way to the second food on this screen. For the third food I clear the search first, then type again."),
  ("e", "f1-1e", "Two foods on the plate", "now", "After ✕. Three foods this way: 7 taps, and typing twice.")]
R2 = [("a", "f1-1a", "The Plate, empty", "same", "The list as it is. I tap + Add on Skyr."),
  ("b", "f1-2b", "Skyr is on the plate, the list stays", "new", N + "the list stays open, in the same block as the tiles and the search. The row of Skyr says ✓ On plate. A tap on ✓ On plate takes the food off again."),
  ("c", "f1-2c", "Oats added with one tap", "new", N + "the next food is one tap, as the first was. Typing in the search filters this same list, so starting from the list and starting from the search are one flow."),
  ("d", "f1-1e", "✕ folds the list", "same", "The plate as it is today, with + Add more to your plate. A tap on it opens the same block again, with the list (F1.2c).")]
R3 = [("a", "f1-1a", "The Plate, empty", "same", "The list as it is. I hold + Add on Skyr. A tap still adds at once, as in F1.2."),
  ("b", "f1-3b", "The list is a selection", "new", N + "every + Add is a tick box, and Skyr is ticked. Nothing is on the plate yet. One button says Add 1 food. Cancel leaves the selection with nothing added."),
  ("c", "f1-3c", "Three foods ticked", "new", N + "a tap ticks a food, a second tap unticks it. The button counts: Add 3 foods."),
  ("d", "f1-3d", "All three on the plate", "new", N + "one tap put the three on the plate together. The list is the list of F1.2 again, with ✓ On plate on the three. The Navigator shows the long press when it is switched on.")]
TH = 'style="text-align:left;padding:3px 6px;border-bottom:1px solid #c9d3e6"'
TD = 'style="padding:3px 6px;border-bottom:1px solid #e3e8f2"'
metric = (f'<table style="border-collapse:collapse;width:100%;font-size:13px;margin-top:4px"><tr><th {TH}>Three foods from the list</th><th {TH}>Taps</th><th {TH}>Typing</th><th {TH}>To be found</th></tr>'
  f'<tr><td {TD}>As it is, 0.4.0 (F1.1)</td><td {TD}><b>7</b></td><td {TD}>twice</td><td {TD}>no</td></tr>'
  f'<tr><td {TD}>The list stays (F1.2)</td><td {TD}><b>3</b></td><td {TD}>none</td><td {TD}>no</td></tr>'
  f'<tr><td {TD}>Long press, then select (F1.3)</td><td {TD}><b>4</b>, one of them a hold</td><td {TD}>none</td><td {TD}>yes, the hold</td></tr></table>')
card = [("What this is", "A finding from Navigator scenario 1 in 0.4.0, with its metric and two ways to resolve it, drawn for your look. Not a ticket yet: the build chat opens one on your word."),
  ("How to read this board", "<b>As a prototype, left to right; each arrow is a tap.</b> Top row: the flow as it is in 0.4.0, started from the list. Under it the two new flows, each whole. A blue outline marks what is new. Foods in every row: Skyr, Oats, Nutella."),
  ("Builds on the product model", "docs/product-model.md, version 2.0, part 4: I build it from foods, door the Plate. No line changes."),
  ("1. The finding", ""),
  ("F1", "The first food is one tap in the list. After it the list is gone, and the second food needs + Add more to your plate, the search and typing. One job, two flows."),
  ("Kind", "Too many steps."),
  ("In Coach Milan's words", "6 December 2026, 12:09: before we had the list present even after the first food added. Now to add second one is a hell. You used the search from the very start; I started from the list. Still we should end up in the same flow. 12:23: long press enabling adding more foods. 12:25: we can build both options. Navigator is the place that will explain it when the time comes."),
  ("2. The metric", ""),
  ("Taps to add a food that is in the list", metric + '<div style="margin-top:6px"><b>Target: 1 tap for each food</b>, the first and every next one, with no typing. A walkthrough counts the taps in every release.</div>'),
  ("3. The two ways", ""),
  ("F1.2 The list stays", "An Add never moves the list. + Add turns into ✓ On plate. ✕ folds it; + Add more to your plate opens the same block again."),
  ("F1.3 Long press, then select", "A hold on + Add turns the list into a selection with tick boxes. One button adds all ticked foods together. It comes on top of F1.2, not in its place: a tap works as in F1.2."),
  ("Claude's view", "F1.2 alone reaches the target. F1.3 is a shortcut for a person who knows it; it adds one more state to the list. Build F1.2 first, F1.3 after."),
  ("Still to decide", "1. After Add 3 foods the list stays open (drawn so), or folds.<br>2. A tap on ✓ On plate takes the food off (drawn so), or does nothing.<br>3. Which foods the list shows is not part of F1: the nine of today."),
  ("Not shown by the pictures", "The hold itself. The main step (Eat it ›) is pinned at the bottom of the phone's screen; here it is drawn at the end of the page.")]
n0 = len(B.html); storyCard(B, 30, ID, "Adding the next food from the list", card, 540); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
y = 30; band(y, f"The app as it is, {VER}: three foods, started from the list"); y += 64
y = row(y, 1, "From the list, then the search", "7 taps and typing twice", R1, ["I tap<br>+ Add<br>on Skyr", "I tap<br>+ Add more", "I tap the<br>search,<br>I type", "+ Add,<br>then ✕"]) + 70
band(y, "New, way 1: the list stays, + Add turns into ✓ On plate"); y += 64
y = row(y, 2, "The list stays", "3 taps, no typing", R2, ["I tap<br>+ Add<br>on Skyr", "I tap<br>+ Add<br>on Oats", "I tap ✕"]) + 70
band(y, "New, way 2: a long press on + Add starts a selection"); y += 64
yB = row(y, 3, "Long press, then select", "a hold and 3 taps, no typing", R3, ["I hold<br>+ Add<br>on Skyr", "I tap Oats<br>and<br>Nutella", "I tap<br>Add 3<br>foods"])
LEGEND = ('<div style="display:flex;gap:14px;align-items:center;font-size:13px;font-weight:700;flex-wrap:wrap">' + "".join(f'<span style="background:{CH[k][0]};color:#fff;border-radius:999px;padding:2px 10px">{CH[k][1]}</span>' for k in ("now", "same", "new"))
  + '<span style="color:#172742">Left: the finding and its metric. Right: the flow as it is, then each new flow whole, with a blue outline and a yellow note for what is new. Drawn in English.</span></div>')
W = X(5) - G + 40; Hc = max(yB, int(os.environ.get("CARD_H", "0")) + 60) + 40
board(FILE, "F1 Adding the next food from the list: the finding, its metric and two ways", f"Drawn 6 December 2026 by the Navigator chat, for Coach Milan's look. Pictures from the real app, main {VER}; the new flows are drawn into the real Plate. A finding of Navigator scenario 1 (board DT362 Navigator, this page).", B, W, Hc, None)
print("W", W, "Hc", Hc, "H", min(8000, Hc + 230))
