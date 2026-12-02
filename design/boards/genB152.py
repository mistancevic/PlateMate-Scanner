# Board B152, drawn 2 December 2026 (Coach Milan 09:58: A). Pictures from shotB152.cjs. Top: main, 0.3.215. Below: the new flow whole.
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
s13 = open(f"{HERE}/genDT313.py").read(); exec(s13[s13.index("def gwt"):s13.index("def parts")])
from PIL import ImageDraw, ImageFont
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/rs152")
SX = 400; PW = 260; G = 90
ID = "B152"; FILE = "Stories318.dc.html"; AFTER = "Stories317.dc.html"; MAIN = "0.3.215"
t = json.load(open(f"{HERE}/ticket{ID}.json")); o = t["opportunity"]
HT = json.load(open(f"{HERE}/heightsB152.json")).get(ID, {}) if os.path.exists(f"{HERE}/heightsB152.json") else {}
ASSETS = json.load(open(f"{HERE}/assetsB152.json")) if os.path.exists(f"{HERE}/assetsB152.json") else {}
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
    bg, fg, label = CHIP[status]; h, im = pic(name, PW, "#2a72d9" if status == "changed" else "#d1dcf0")
    B.html.append(f'<div style="position:absolute;left:{x}px;top:{y}px;width:{PW}px">'
      f'<div style="font-size:16.5px;font-weight:900;color:#123a7a;line-height:1.25;height:42px;overflow:hidden">{title}</div>'
      f'<div style="display:inline-block;margin-top:6px;padding:3px 10px;border-radius:999px;background:{bg};color:{fg};font-size:12.5px;font-weight:800">{label}</div>'
      f'<div style="margin-top:6px;font-size:13px;line-height:1.4;color:#3d4a63;background:#fff8d6;border-radius:8px;padding:6px 8px;height:116px;box-sizing:border-box;overflow:hidden">{note}</div>'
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
    ends = [shot(X(i0 + k), y, f"52-{pre}{c}", f"{ID}.{rid}{c} {ti}", st, no) for k, (c, ti, st, no) in enumerate(screens)]
    for k, tp in enumerate(taps):
        if tp: arrow(i0 + k, y + 300, tp)
    if lead: arrow(i0 - 1, y + 300, lead)
    return max(ends)
N = "<b>New:</b> "
M1 = [("a", "The Plate: the whole dish", "draft", "Prawn fusilli as the recipe makes it: shrimp 700 g, tomato passata 500 g, olive oil 50 g, pasta 500 g. 1,750 g, 3,082 kcal."),
  ("b", "The photo, before the read", "draft", "A photo of one portion. The warning: your plate is not empty, after the read you choose. (The picture is the walkthroughs' test photo; the read is set by the board.)"),
  ("c", "Your plate is not empty", "draft", "The photo holds prawns, tomato passata, olive oil and pasta. Add to my plate comes first. Nothing says they are on the plate already."),
  ("d", "After Add to my plate", "draft", "8 rows: the dish and the portion on top. Shrimp 700 g and prawns ~50 g, pasta 500 g and pasta ~220 g. 2,108 g, 3,580 kcal.")]
N2 = [("a", "The Plate: the whole dish", "same", "No change."),
  ("b", "The photo, before the read", "same", "No change."),
  ("c", "Your plate is not empty", "changed", N + "Chef Mealan says all four are on the plate already, and how much of it the photo is: about 500 of its 3,080 kcal, about 6 portions. First answer: Use the photo for my plate. No Add: nothing is new."),
  ("d", "After Use the photo for my plate", "changed", N + "my four foods as they were. The photo shows in Chef Mealan's line under the numbers, with Remove the photo. Save it keeps the photo and 6 portions.")]
N3 = [("c", "Your plate is not empty, a new food too", "changed", N + "four foods are on the plate already, mixed salad is new. The three answers, words unchanged: Use the photo for my plate, Add to my plate, Start a new plate."),
  ("d", "After Add to my plate", "changed", N + "only mixed salad joins, marked ~. The dish stays as it was, and the photo goes with the plate.")]
how = ("Top line, in main, 0.3.215: B152.1 a photo of one portion onto the whole dish. Below, the new flow whole: B152.2 the photo shows the dish's own foods, B152.3 the same with one new food. The screens are the real app; the new parts are drawn into the real pages, with a blue outline.")
words = ("18 November 2026, 21:48: a tester's read, ten foods, four of them twice. 23:12, her answer through him: she was crafting a recipe on the Plate, added a photo and asked Chef Mealan about it. 2 December, 09:58, to A or B: A.")
parts = [("Ticket", f"{ID}. This board is the ticket: everything about it is here. On the canvas page Kanban it is one short card with the label Board: {ID}, canvas Page 6."),
  ("How to read this board", f"<b>As a prototype, left to right; each arrow is a tap.</b> {how}"),
  ("Builds on the product model", "docs/product-model.md, version 1.5: no line changes. The words Recipe (a meal with name, portions, photo) and Saved; R2 (what I log is my portion); R4 (the Plate never changes what is saved unless I say so); R9 (everything on the Plate saves in the moment)."),
  ("1. The request", ""), ("Opportunity, why we act", f'<b>Where it comes from:</b> {o["from"]}<br><b>The job:</b> {o["job"]}<br><b>What stood in the way:</b> {o["kind"]}<br><b>Why now:</b> {o["why_now"]}'),
  ("Problem", t["problem"]), ("Story", t["story"]), ("In Coach Milan's words", words),
  ("2. The solution and the decision", ""), ("Now", t["now"]), ("Found while drawing", t["found"]), ("Proposed", t["proposed"]), ("Looked at, not chosen", t["looked_at"]),
  ("Decision", t["decision"]), ("3. The agreement", "In the wide block at the bottom of this board.")]
n0 = len(B.html); storyCard(B, 30, ID, t["title"], parts, 350); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
def band(y, text):
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{4 * PW + 3 * G}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{text}</div>')
y = 30; band(y, f"In main, {MAIN}: the flow as it is"); y += 64

def row2(i0, y, rid, text, sub, screens, taps, lead=None):
    label(i0, y, f"{ID}.{rid} {text}", sub, len(screens)); y += 72
    ends = [shot(X(i0 + k), y, f, f"{ID}.{rid}{c} {ti}", st, no) for k, (f, (c, ti, st, no)) in enumerate(screens)]
    for k, tp in enumerate(taps):
        if tp: arrow(i0 + k, y + 300, tp)
    if lead: arrow(i0 - 1, y + 300, lead)
    return max(ends)
T1 = ["I tap<br>Photo or<br>scan, pick<br>the photo", "I tap<br>Read the<br>plate"]
yA = row2(0, y, 1, "A photo of one portion onto the dish", "its foods land a second time", list(zip(["52-1t", "52-2a", "52-3a", "52-4a"], M1)), T1 + ["I tap<br>Add to<br>my plate"])
y = yA + 70; band(y, "New: the flow whole"); y += 64
yB = row2(0, y, 2, "The photo shows the dish's own foods", "it goes with my plate", list(zip(["52-1t", "52-2a", "52-5a", "52-6a"], N2)), T1 + ["I tap<br>Use the<br>photo for<br>my plate"])
y = yB + 70
yC = row2(2, y, 3, "The same, with one new food", "Add brings only the new one", list(zip(["52-7a", "52-8a"], N3)), ["I tap<br>Add to<br>my plate"], lead="Read the<br>plate, as<br>above")
W = X(4) - G + 40
y = max(yC, 30 + HT.get("card", 3000)) + 80
acTable(B, y, W - 40, t)
Hc = y + HT.get("ac", 1500) + 40
board(FILE, t["boardTitle"] + " (built, 0.3.216)", f"Built in 0.3.216 (merge 602a5d1089). Go 2 December 2026, 20:05. Ticket {ID}, Kanban column Done. Pictures from the real app: the top line is main, {MAIN}; the new flow is drawn into the real pages.", B, W, Hc, AFTER)
out = os.environ.get("BOARDS_OUT", "/home/claude/boards/outB152.json"); d = {}
d[ID] = {"file": FILE, "w": W, "h": min(8000, Hc + 230), "inner": B.render(W, Hc)}; json.dump(d, open(out, "w")); print(ID, W, Hc + 230, "lines", yA, yB, yC)
