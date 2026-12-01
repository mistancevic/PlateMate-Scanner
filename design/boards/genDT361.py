# Board DT361, drawn 1 December 2026 (Coach Milan 12:02: OK. Let's test it visually). Pictures from shotDT361.cjs.
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
s13 = open(f"{HERE}/genDT313.py").read(); exec(s13[s13.index("def gwt"):s13.index("def parts")])
from PIL import ImageDraw, ImageFont
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/rs361")
SX = 400; PW = 260; G = 90
ID = "DT361"; FILE = "Stories316.dc.html"; AFTER = "Stories315.dc.html"; MAIN = "0.3.212"
t = json.load(open(f"{HERE}/ticket{ID}.json")); o = t["opportunity"]
HT = json.load(open(f"{HERE}/heightsDT361.json")).get(ID, {}) if os.path.exists(f"{HERE}/heightsDT361.json") else {}
ASSETS = json.load(open(f"{HERE}/assetsDT361.json")) if os.path.exists(f"{HERE}/assetsDT361.json") else {}
CHIP = {**CHIP, "draft": (CHIP["draft"][0], CHIP["draft"][1], f"In main, {MAIN}"), "same": (CHIP["same"][0], CHIP["same"][1], "No change")}
def joined(name):
    if not os.path.exists(f"{R}/{name}-t.png"): return Image.open(f"{R}/{name}.png").convert("RGB")
    a, b = Image.open(f"{R}/{name}-t.png").convert("RGB"), Image.open(f"{R}/{name}-b.png").convert("RGB")
    im = Image.new("RGB", (a.size[0], a.size[1] + 84 + b.size[1]), "#fff8d6"); im.paste(a, (0, 0)); im.paste(b, (0, a.size[1] + 84))
    d = ImageDraw.Draw(im)
    try: f = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 30)
    except Exception: f = ImageFont.load_default()
    txt = "·  ·  ·   further down the page   ·  ·  ·"; wd = d.textlength(txt, font=f); d.text(((a.size[0] - wd) / 2, a.size[1] + 24), txt, fill="#7a5a00", font=f)
    return im
def pic(name, w, border):
    im = joined(name); h = round(im.size[1] * w / im.size[0])
    os.makedirs(f"{R}/web", exist_ok=True); im.resize((w * 2, h * 2), Image.LANCZOS).save(f"{R}/web/{name}.webp", "WEBP", quality=74)
    srcu = ASSETS.get(name) or "data:image/webp;base64," + base64.b64encode(open(f"{R}/web/{name}.webp", "rb").read()).decode()
    return h, f'<img src="{srcu}" style="width:{w}px;height:{h}px;border-radius:12px;border:2px solid {border};display:block">'
B = Board(); X = lambda i: SX + i * (PW + G)
def shot(x, y, name, title, status, note):
    badge = f'<div style="display:inline-block;margin:6px 0 0 6px;padding:3px 10px;border-radius:999px;background:{TB[name][1]};color:#fff;font-size:12.5px;font-weight:900">{TB[name][0]}</div>' if name in TB else ""
    bg, fg, label = CHIP[status]; h, im = pic(name, PW, "#2a72d9" if status == "changed" else "#d1dcf0")
    B.html.append(f'<div style="position:absolute;left:{x}px;top:{y}px;width:{PW}px">'
      f'<div style="font-size:16.5px;font-weight:900;color:#123a7a;line-height:1.25;height:42px;overflow:hidden">{title}</div>'
      f'<div style="display:inline-block;margin-top:6px;padding:3px 10px;border-radius:999px;background:{bg};color:{fg};font-size:12.5px;font-weight:800">{label}</div>'
      f'{badge}<div style="margin-top:6px;font-size:13px;line-height:1.4;color:#3d4a63;background:#fff8d6;border-radius:8px;padding:6px 8px;height:116px;box-sizing:border-box;overflow:hidden">{note}</div>'
      f'<div style="margin-top:8px">{im}</div></div>')
    return y + 208 + h
def label(i, y, text, sub, n):
    wd = n * PW + (n - 1) * G
    B.html.append(f'<div style="position:absolute;left:{X(i)}px;top:{y}px;width:{wd}px;border-bottom:3px solid #123a7a;padding-bottom:6px;height:58px;box-sizing:border-box;overflow:hidden"><span style="font-size:22px;font-weight:900;color:#123a7a">{text}</span><span style="font-size:14px;color:#3d4a63;margin-left:10px">{sub}</span></div>')
def arrow(i, y, tap):
    x = X(i) + PW
    B.html.append(f'<div style="position:absolute;left:{x}px;top:{y}px;width:{G}px;text-align:center;font-size:38px;font-weight:900;color:#2a72d9">→</div>')
    B.html.append(f'<div style="position:absolute;left:{x}px;top:{y + 44}px;width:{G}px;text-align:center;font-size:12.5px;font-weight:800;color:#2a72d9;line-height:1.3">{tap}</div>')
def row(i0, y, rid, text, sub, screens, taps, lead=None, pre=None):
    label(i0, y, f"{ID}.{rid} {text}", sub, len(screens)); y += 72
    ends = [shot(X(i0 + k), y, f"61-{pre or rid}{c}", f"{ID}.{rid}{c} {ti}", st, no) for k, (c, ti, st, no) in enumerate(screens)]
    for k, tp in enumerate(taps):
        if tp: arrow(i0 + k, y + 300, tp)
    if lead: arrow(i0 - 1, y + 300, lead)
    return max(ends)
TB = {}
N = "<b>New:</b> "
M1 = [("a", "Today at 14:00", "draft", "Three things wait on me, each in its own place: the strip Ready to eat under How to; the breakfast's question deep in What's in the plan; the plate left on the Plate shows nowhere.")]
N2 = [("a", "Today, with Open", "changed", N + "one block Open, under My goal, with its count. One line each, all the same shape: one button and ✕. The dish cooked with no meal and the draft (both B177), the breakfast whose time passed. I ate it has the same words on both lines; › only where a button leaves Today (Go on ›). The strip and the plan's question are gone from their old places."),
  ("b", "After I ate it on Breakfast", "changed", N + "the line leaves, the count goes to 2. The breakfast is in Today's meals and the numbers moved, as now."),
  ("c", "Nothing open", "changed", N + "no block. Lazy Burek went to Lunch, the plate was emptied. The note after a meal stays where it is: it is not an open point.")]
how = ("Top line, in main, 0.3.212: DT361.1 Today with what waits on me. Below, the new flow: DT361.2 the block Open, a line resolved, nothing open. A blue outline marks what is new. The clock in every picture is Tuesday 1 December, 14:00.")
words = ("1 December 2026, 11:38: Then we need to consolidate Today screen with a messy list now. Should we craft blocks where it is title like Drafts. Or open points... something like that. So they can be resolved. 11:40: Yes (a ticket of its own, before B177's Today parts). 12:02: OK (what goes into Open: what I started and did not finish, and a passed planned meal). Let's test it visually. 13:11, on the block: I ate it. There is a stripe with X anf without.")
parts = [("Ticket", f"{ID}. This board is the ticket: everything about it is here. On the canvas page Kanban it is one short card with the label Board: {ID}, canvas Page 6."),
  ("How to read this board", f"<b>As a prototype, left to right; each arrow is a tap.</b> {how}"),
  ("Builds on the product model", "docs/product-model.md, version 1.5: R9 (a draft with foods shows on Today, to finish it or empty it). No line changes."),
  ("1. The request", ""), ("Opportunity, why we act", f'<b>Where it comes from:</b> {o["from"]}<br><b>The job:</b> {o["job"]}<br><b>What stood in the way:</b> {o["kind"]}<br><b>Why now:</b> {o["why_now"]}'),
  ("Problem", t["problem"]), ("Story", t["story"]), ("In Coach Milan's words", words),
  ("2. The solution and the decision", ""), ("Now", t["now"]), ("Found while drawing", t["found"]), ("Proposed", t["proposed"]), ("Looked at, not chosen", t["looked_at"]),
  ("Decision", t["decision"]), ("3. The agreement", "In the wide block at the bottom of this board.")]
n0 = len(B.html); storyCard(B, 30, ID, t["title"], parts, 350); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
def band(y, text):
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{5 * PW + 4 * G}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{text}</div>')
for name in list(TB): pass
y = 30; band(y, f"In main, {MAIN}: the flow as it is"); y += 64
y = row(0, y, 1, "Today", "what waits on me, in three places", M1, [], pre="1") + 70
band(y, "New: one block Open"); y += 64
yB = row(0, y, 2, "Today", "Open, a line resolved, nothing open", N2, ["I tap<br>I ate it<br>on<br>Breakfast", "I ate the<br>burek,<br>I emptied<br>the plate"], pre="2")
W = X(5) - G + 40
y = max(yB, 30 + HT.get("card", 3000)) + 80
acTable(B, y, W - 40, {**t, "rel": "Go 1 December 2026, 13:22. Built in 0.3.213"})
Hc = y + HT.get("ac", 1500) + 40
board(FILE, t["boardTitle"], f"Drawn 1 December 2026; Go 13:22; built in 0.3.213. Ticket {ID}, Kanban column Done. Pictures from the real app, main {MAIN}; the new flow is drawn into the real Today. Built as drawn; the lines of B177 come with B177.", B, W, Hc, AFTER)
out = os.environ.get("BOARDS_OUT", "/home/claude/boards/outDT361.json"); d = {}
d[ID] = {"file": FILE, "w": W, "h": min(8000, Hc + 230), "inner": B.render(W, Hc)}; json.dump(d, open(out, "w")); print(ID, W, Hc + 230, "line", yB)
