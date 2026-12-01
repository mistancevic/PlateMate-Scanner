# Board B180, drawn 1 December 2026 (Coach Milan 08:41: Draw B180). Pictures from shotB180.cjs; times from /home/claude/perf/measure.cjs.
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
s13 = open(f"{HERE}/genDT313.py").read(); exec(s13[s13.index("def gwt"):s13.index("def parts")])
from PIL import ImageDraw, ImageFont
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/rs180")
SX = 400; PW = 260; G = 90
ID = "B180"; FILE = "Stories315.dc.html"; AFTER = "Stories314.dc.html"; MAIN = "0.3.211"
t = json.load(open(f"{HERE}/ticket{ID}.json")); o = t["opportunity"]
HT = json.load(open(f"{HERE}/heightsB180.json")).get(ID, {}) if os.path.exists(f"{HERE}/heightsB180.json") else {}
ASSETS = json.load(open(f"{HERE}/assetsB180.json")) if os.path.exists(f"{HERE}/assetsB180.json") else {}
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
    ends = [shot(X(i0 + k), y, f"80-{pre or rid}{c}", f"{ID}.{rid}{c} {ti}", st, no) for k, (c, ti, st, no) in enumerate(screens)]
    for k, tp in enumerate(taps):
        if tp: arrow(i0 + k, y + 300, tp)
    if lead: arrow(i0 - 1, y + 300, lead)
    return max(ends)
TB = {}
for k, (a, bb) in {"a": ("2.8", "0.6"), "b": ("2.6", "0.7"), "c": ("5.9", "0.6"), "d": ("6.5", "0.5"), "e": ("7.1", "0.3")}.items():
    TB[f"80-1{k}"] = (f"Frozen {a} s", "#c0392b"); TB[f"80-2{k}"] = (f"Frozen {bb} s", "#1e8449")
N = "<b>New:</b> "
M1 = [("a", "Open the Plate", "draft", "From Today, I tap Plate. Nothing on my plate yet."),
  ("b", "Add a food", "draft", "I tap Add on Guanciale. The plate is under my PD, so Chef Mealan's tip looks for a food to lift it."),
  ("c", "The pencil, Meal and day", "draft", "I tap the pencil to set the meal. The rows show after the screen was frozen."),
  ("d", "Tap Dinner", "draft", "Frozen again before Dinner is set."),
  ("e", "Tap Wed 2", "draft", "Frozen again before the day changes. No sign shows that it is working.")]
N2 = [(c, ti, "same", f"No change in look. {N}frozen {bb} s, was {a} s.") for (c, ti, _, _), (a, bb) in zip(M1, [("2.8", "0.6"), ("2.6", "0.7"), ("5.9", "0.6"), ("6.5", "0.5"), ("7.1", "0.3")])]
how = ("Top line, in main, 0.3.211: B180.1 the Plate on a full phone, with how long the screen is frozen at each tap. Below, the new flow: B180.2 the same screens, the same look, the new time. Red: frozen time now; green: with the fix. Measured on a test phone with 600 meals over 150 days and 33 foods, in Chrome slowed 4 times as a phone, twice each, the mean.")
words = ("1 December 2026, 08:33: I just tested the app on preview and it is horrible now. The Plate is sooo slow that it is frustrating experience. I wanted to edit the meal and the day and it is taking forever to open and there is no sign of loading or that some progress is ongoing. The user flow overall is broken for just simple plan setup and editing meals. How do we fix this? 08:41: Draw B180.")
parts = [("Ticket", f"{ID}. This board is the ticket: everything about it is here. On the canvas page Kanban it is one short card with the label Board: {ID}, canvas Page 6."),
  ("How to read this board", f"<b>As a prototype, left to right; each arrow is a tap.</b> {how}"),
  ("Builds on the product model", "docs/product-model.md, version 1.4: no line changes. Speed only; the Plate keeps its meaning and its words."),
  ("1. The request", ""), ("Opportunity, why we act", f'<b>Where it comes from:</b> {o["from"]}<br><b>The job:</b> {o["job"]}<br><b>What stood in the way:</b> {o["kind"]}<br><b>Why now:</b> {o["why_now"]}'),
  ("Problem", t["problem"]), ("Story", t["story"]), ("In Coach Milan's words", words),
  ("2. The solution and the decision", ""), ("Now", t["now"]), ("Found while drawing", t["found"]), ("Proposed", t["proposed"]), ("Looked at, not chosen", t["looked_at"]),
  ("Decision", t["decision"]), ("3. The agreement", "In the wide block at the bottom of this board.")]
n0 = len(B.html); storyCard(B, 30, ID, t["title"], parts, 350); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
def band(y, text):
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{5 * PW + 4 * G}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{text}</div>')
for name in list(TB): pass
y = 30; band(y, f"In main, {MAIN}: the flow as it is"); y += 64
y = row(0, y, 1, "The Plate on a full phone", "frozen at every tap", M1, ["I tap<br>Add", "I tap the<br>pencil", "I tap<br>Dinner", "I tap<br>Wed 2"], pre="1") + 70
band(y, "New: the same flow, each food looked up once"); y += 64
yB = row(0, y, 2, "The Plate on a full phone", "the same screens, the new time", N2, ["I tap<br>Add", "I tap the<br>pencil", "I tap<br>Dinner", "I tap<br>Wed 2"], pre="2")
W = X(5) - G + 40
y = max(yB, 30 + HT.get("card", 3000)) + 80
acTable(B, y, W - 40, {**t, "rel": "Not built. Drawn 1 December 2026 for Coach Milan's Go"})
Hc = y + HT.get("ac", 1500) + 40
board(FILE, t["boardTitle"], f"Drawn 1 December 2026 for Coach Milan's Go. Ticket {ID}, Kanban column Next. Pictures from the real app, main {MAIN}; the new flow looks the same, only the time changes. Nothing in the app is changed yet.", B, W, Hc, AFTER)
out = os.environ.get("BOARDS_OUT", "/home/claude/boards/outB180.json"); d = {}
d[ID] = {"file": FILE, "w": W, "h": min(8000, Hc + 230), "inner": B.render(W, Hc)}; json.dump(d, open(out, "w")); print(ID, W, Hc + 230, "line", yB)
