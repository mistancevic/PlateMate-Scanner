# Board DT365, drawn 4 December 2026, 10:34 (Coach Milan 10:25: the photo's place, shape and size, in the design system). Pictures from shotDT364.cjs, runs d1 and d2. Top: main, 0.3.216. Below: D15.
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
s13 = open(f"{HERE}/genDT313.py").read(); exec(s13[s13.index("def gwt"):s13.index("def parts")])
from PIL import ImageDraw, ImageFont
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/rs364")
SX = 400; PW = 260; G = 90
ID = "DT365"; FILE = "Stories321.dc.html"; AFTER = "Stories320.dc.html"; MAIN = "0.3.216"
t = json.load(open(f"{HERE}/ticket{ID}.json")); o = t["opportunity"]
HT = json.load(open(f"{HERE}/heightsDT365.json")).get(ID, {}) if os.path.exists(f"{HERE}/heightsDT365.json") else {}
ASSETS = json.load(open(f"{HERE}/assetsDT365.json")) if os.path.exists(f"{HERE}/assetsDT365.json") else {}
CHIP = {**CHIP, "draft": (CHIP["draft"][0], CHIP["draft"][1], f"In main, {MAIN}"), "same": (CHIP["same"][0], CHIP["same"][1], "No change")}
s64 = open(f"{HERE}/genDT364.py").read(); exec(s64[s64.index("def joined"):s64.index("def row(")])
N = "<b>New:</b> "
M1 = [("a", "A recipe's page", "draft", "Empty: a dashed block 354 × 266, 4:3, corners 20, and an Add tile 72 × 72, corners 14."),
  ("b", "A dish's page", "draft", "The photo 320 × 320, square, fitted inside its box, corners 14."),
  ("c", "My meals", "draft", "A card's photo 352 × 150; a card with none, 90."),
  ("d", "My recipes", "draft", "A card with no photo, 90."),
  ("e", "The Plate", "draft", "No place for a photo.")]
N2 = [("a", "A recipe's page, no photo", "changed", N + "the same 4:3 box as a photo, empty: dashed, corners 20, a camera and Add a photo. The page does not move when a photo comes. No Add tile while there is no photo."),
  ("b", "A recipe's page, a photo", "changed", N + "the photo first under the line, full width, 4:3, filled, corners 20. More photos in the row of 72 × 72 under it, as now."),
  ("c", "A dish's page", "changed", N + "the same photo as a recipe's: full width, 4:3, filled, corners 20, in place of the square."),
  ("d", "The Plate, no photo", "changed", N + "the Plate only: Add a photo as one row, 48 high, dashed, corners 14, under the name and its line, so the foods and numbers stay above the fold."),
  ("e", "The Plate, a photo", "changed", N + "once there is a photo, the same 4:3 as everywhere, under the name and its line. It pushes the PD card down by about 270."),
  ("f", "My meals", "changed", N + "every card's picture 150 high, a photo or none."),
  ("g", "My recipes", "changed", N + "a card with no photo, 150 high, as a card with one. The top as DT363 draws it.")]
how = "Two rows of places, not flows: no arrows. Top: where a photo shows today, in main, " + MAIN + ", each size written on the picture. Below: the same places by D15. Under them, the component itself, drawn to size."
words = ("4 December 2026, 10:25: Is the position of the Add a photo aligned accross the screens and especially where we have the photo displayed. Also are the shape of the Add a photo aligned accross the screens? We should have that in design system clarified. Also the sizes of the photo itself if that is synchronized with the UX approach and design system. 10:34: Draw it so I can see it and judge it. 10:47: I agree. Still. If that Add a photo as 48px hight is the correct UX design? It is good for not taking the space but is it good for the page and overall experience? Icon for the plate is different style from plain icons that we have elsewhere. 10:56: Draw so I can see it.")
parts = [("Ticket", f"{ID}. This board is the ticket: everything about it is here. On the canvas page Kanban it is one short card with the label Board: {ID}, canvas Page 6."),
  ("How to read this board", f"<b>Places side by side.</b> {how}"),
  ("Builds on the design rules", "docs/rules/design.md, version 1: D14, one PdCard for every PD card. D15 is new; it is written there at Go, as the block below says."),
  ("Design rules: proposed change", t["model"]),
  ("1. The request", ""), ("Opportunity, why we act", f'<b>Where it comes from:</b> {o["from"]}<br><b>The job:</b> {o["job"]}<br><b>What stood in the way:</b> {o["kind"]}<br><b>Why now:</b> {o["why_now"]}'),
  ("Problem", t["problem"]), ("Story", t["story"]), ("In Coach Milan's words", words),
  ("2. The solution and the decision", ""), ("Now", t["now"]), ("Found while drawing", t["found"]), ("Proposed", t["proposed"]), ("Looked at, not chosen", t["looked_at"]),
  ("Decision", t["decision"]), ("3. The agreement", "In the wide block at the bottom of this board.")]
n0 = len(B.html); storyCard(B, 30, ID, t["title"], parts, 350); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
def band(y, text):
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{7 * PW + 6 * G}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{text}</div>')
def row2(i0, y, rid, text, sub, screens):
    label(i0, y, f"{ID}.{rid} {text}", sub, len(screens)); y += 72
    return max(shot(X(i0 + k), y, f, f"{ID}.{rid}{c} {ti}", st, no) for k, (f, (c, ti, st, no)) in enumerate(screens))
y = 30; band(y, f"In main, {MAIN}: where a photo shows today"); y += 64
yA = row2(0, y, 1, "Five places, five ways", "measured at 390 px", list(zip(["d1a", "d1b", "d1c", "d1d", "d1e"], M1)))
y = yA + 70; band(y, "New: D15, one photo rule"); y += 64
yB = row2(0, y, 2, "The same places by D15", "one place, one shape, one size", list(zip(["d2a", "d2b", "d2c", "d2d", "d2e", "d2f", "d2g"], N2)))
# the component, drawn to size (1 px here = 1 px at 390)
y = yB + 70; band(y, "D15, the component Photo, drawn to size"); y += 70
cam = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>'
ute = '<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"></path><path d="M7 2v20"></path><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"></path></svg>'
def spec(i, title, body, lines):
    B.html.append(f'<div style="position:absolute;left:{X(i)}px;top:{y}px;width:{2 * PW + G}px;background:#fff;border:2px solid #d1dcf0;border-radius:16px;padding:16px;box-sizing:border-box">'
      f'<div style="font-size:18px;font-weight:900;color:#123a7a;margin-bottom:10px">{title}</div>{body}'
      f'<div style="margin-top:12px;font-size:14px;line-height:1.5;color:#3d4a63">{"<br>".join(lines)}</div></div>')
photo = ASSETS.get("d2e-photo") or ""
spec(0, "With a photo", f'<div style="width:354px;height:266px;border-radius:20px;background:#c9a46b url({photo}) center/cover;outline:3px solid #2a72d9;outline-offset:3px"></div>',
  ["Full width of the content: 354 at 390 px", "4:3, so 266 high", "Filled: cropped to the shape in view, the photo kept is whole", "Corners 20", "Right under the title and its one line"])
spec(2, "With none", f'<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;width:354px;height:266px;border-radius:20px;border:2px dashed #9fb6dd;background:#e8effc;color:#2a72d9;font-weight:800;box-sizing:border-box">{cam.replace('width="22" height="22"', 'width="30" height="30"')}Add a photo</div><div style="margin-top:14px;font-size:14px;font-weight:900;color:#123a7a">On the Plate only</div><div style="margin-top:6px;display:flex;align-items:center;justify-content:center;gap:10px;width:354px;height:48px;padding:0 14px;border-radius:14px;border:2px dashed #9fb6dd;background:#e8effc;color:#2a72d9;font-weight:800;box-sizing:border-box">{cam}Add a photo</div>',
  ["A page about one recipe or dish: the same 4:3 box, dashed, corners 20, a camera and Add a photo; the page does not move when a photo comes", "The Plate, a working screen: one row, 48 high, dashed, corners 14, the camera and words centred, until there is a photo", "A tap takes or chooses a photo"])
spec(4, "On a card", f'<div style="width:354px;border-radius:16px;overflow:hidden;border:1px solid #d1dcf0"><div style="height:150px;background:#e8effc;display:grid;place-items:center;color:#7d8aa5">{ute}</div><div style="padding:10px 12px;font-weight:900">A recipe or a meal</div></div>',
  ["The photo across the card, 150 high", "No photo: the same 150, the app's utensils icon", "More photos of a recipe: a row of 72 × 72, corners 14, under its photo"])
y += 640
W = X(7) - G + 40
y = max(y, 30 + HT.get("card", 3000)) + 80
acTable(B, y, W - 40, t)
Hc = y + HT.get("ac", 1500) + 40
board(FILE, t["boardTitle"], f"Drawn 4 December 2026 for Coach Milan to see and judge. Ticket {ID}, Kanban column Next. Pictures from the real app: the top line is main, {MAIN}; the new line is drawn into the real pages.", B, W, Hc, AFTER)
out = os.environ.get("BOARDS_OUT", "/home/claude/boards/outDT365.json"); d = {}
d[ID] = {"file": FILE, "w": W, "h": min(8000, Hc + 230), "inner": B.render(W, Hc)}; json.dump(d, open(out, "w")); print(ID, W, Hc + 230, "lines", yA, yB, y)
