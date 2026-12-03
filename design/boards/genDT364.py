# Board DT364, drawn 3 December 2026 (Coach Milan 08:13 and 09:03: a package with DT363). Pictures from shotDT364.cjs. Top: main, 0.3.216. Below: the new flow whole.
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
s13 = open(f"{HERE}/genDT313.py").read(); exec(s13[s13.index("def gwt"):s13.index("def parts")])
from PIL import ImageDraw, ImageFont
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/rs364")
SX = 400; PW = 260; G = 90
ID = "DT364"; FILE = "Stories320.dc.html"; AFTER = "Stories319.dc.html"; MAIN = "0.3.216"
t = json.load(open(f"{HERE}/ticket{ID}.json")); o = t["opportunity"]
HT = json.load(open(f"{HERE}/heightsDT364.json")).get(ID, {}) if os.path.exists(f"{HERE}/heightsDT364.json") else {}
ASSETS = json.load(open(f"{HERE}/assetsDT364.json")) if os.path.exists(f"{HERE}/assetsDT364.json") else {}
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
    ends = [shot(X(i0 + k), y, f"64-{pre}{c}", f"{ID}.{rid}{c} {ti}", st, no) for k, (c, ti, st, no) in enumerate(screens)]
    for k, tp in enumerate(taps):
        if tp: arrow(i0 + k, y + 300, tp)
    if lead: arrow(i0 - 1, y + 300, lead)
    return max(ends)
N = "<b>New:</b> "
M1 = [("a", "A recipe of mine", "draft", "Lazy Burek, its page. Edit recipe is further down."),
  ("b", "Recipe builder today", "draft", "The recipe page in edit: a screen of its own. The whole recipe makes [4] puts the unit on its own line. The page is cut here.")]
N2 = [("a", "A recipe of mine", "same", "No change: Edit recipe on its page."),
  ("b", "Recipe builder: Edit recipe", "changed", N + "the Plate in recipe mode: the chip Recipe builder, the door's line, The whole recipe and Makes 4 portions on one line, the foods, the Steps card with its steps; Save changes, Save as a new recipe, Cancel. No Meal and day, no meal's warnings.")]
N3 = [("a", "A dish in My meals", "same", "No change: Prep steps ›."),
  ("b", "Recipe builder: Prep steps", "changed", N + "the same builder with the dish's foods. Save to My recipes, Cancel. The page is cut: Steps and the end follow below.")]
N4 = [("a", "My recipes: Add a recipe", "same", "As DT363 draws it: New recipe, Screenshot, Link."),
  ("b", "Recipe builder: New recipe", "changed", N + "the same builder, empty: Name your recipe, Makes [ ] portions, + Add a food, the Steps card. Save waits for a name and a food.")]
how = ("Top line, in main, 0.3.216: DT364.1 Edit recipe opens the recipe page in edit. Below, the new flow whole: the same builder from three doors. DT364.2 Edit recipe; DT364.3 Prep steps from a dish in My meals; DT364.4 New recipe from DT363's row. The screens are the real app; the new parts are drawn into the real Plate, with a blue outline. To read with DT363, the board above.")
words = ("3 December 2026, 08:13: Recipe Builder should reuse everything what is possible from the Plate. That was long time a decision. Main flow is the same. Only entrance and output from it are different. UX wise above the fold is taken with so many things so the first recipe is barely visible. And Foods block has broken line with number enter filed and the food. 09:03: I wanted drawings to see the design so I can contemplate. I need DT364 as a package with DT363.")
parts = [("Ticket", f"{ID}. This board is the ticket: everything about it is here. On the canvas page Kanban it is one short card with the label Board: {ID}, canvas Page 6."),
  ("How to read this board", f"<b>As a prototype, left to right; each arrow is a tap.</b> {how}"),
  ("Builds on the product model", "docs/product-model.md, version 1.8: the word Recipe builder, and the log of 28 November (two tools, one logic: Recipe builder makes one dish, the Plate makes my meal for a day). R1, R3, R4. The word changes at Go, as the block below says."),
  ("Product model: proposed change", t["model"]),
  ("1. The request", ""), ("Opportunity, why we act", f'<b>Where it comes from:</b> {o["from"]}<br><b>The job:</b> {o["job"]}<br><b>What stood in the way:</b> {o["kind"]}<br><b>Why now:</b> {o["why_now"]}'),
  ("Problem", t["problem"]), ("Story", t["story"]), ("In Coach Milan's words", words),
  ("2. The solution and the decision", ""), ("Now", t["now"]), ("Found while drawing", t["found"]), ("Proposed", t["proposed"]), ("Looked at, not chosen", t["looked_at"]),
  ("Decision", t["decision"]), ("3. The agreement", "In the wide block at the bottom of this board.")]
n0 = len(B.html); storyCard(B, 30, ID, t["title"], parts, 350); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
def band(y, text):
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{4 * PW + 3 * G}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{text}</div>')
def row2(i0, y, rid, text, sub, screens, taps, lead=None):
    label(i0, y, f"{ID}.{rid} {text}", sub, len(screens)); y += 72
    ends = [shot(X(i0 + k), y, f, f"{ID}.{rid}{c} {ti}", st, no) for k, (f, (c, ti, st, no)) in enumerate(screens)]
    for k, tp in enumerate(taps):
        if tp: arrow(i0 + k, y + 300, tp)
    if lead: arrow(i0 - 1, y + 300, lead)
    return max(ends)
y = 30; band(y, f"In main, {MAIN}: the flow as it is"); y += 64
yA = row2(0, y, 1, "Recipe builder today", "a screen of its own", list(zip(["64-1at", "64-1bt"], M1)), ["I tap<br>Edit recipe"])
y = yA + 70; band(y, "New: the flow whole"); y += 64
yB = row2(0, y, 2, "Edit recipe", "the Plate in recipe mode", list(zip(["64-1at", "64-3a"], N2)), ["I tap<br>Edit recipe"])
yB2 = row2(2, y, 3, "Prep steps", "a dish's foods", list(zip(["64-6a", "64-4a"], N3)), ["I tap<br>Prep steps"])
y = max(yB, yB2) + 70
yC = row2(0, y, 4, "New recipe", "empty, from DT363", list(zip(["64-7a", "64-5a"], N4)), ["I tap<br>New recipe"])
W = X(4) - G + 40
y = max(yC, 30 + HT.get("card", 3000)) + 80
acTable(B, y, W - 40, t)
Hc = y + HT.get("ac", 1500) + 40
board(FILE, t["boardTitle"], f"Drawn 3 December 2026 for Coach Milan, with DT363 as one package. Ticket {ID}, Kanban column Now. Pictures from the real app: the top line is main, {MAIN}; the new flow is drawn into the real pages.", B, W, Hc, AFTER)
out = os.environ.get("BOARDS_OUT", "/home/claude/boards/outDT364.json"); d = {}
d[ID] = {"file": FILE, "w": W, "h": min(8000, Hc + 230), "inner": B.render(W, Hc)}; json.dump(d, open(out, "w")); print(ID, W, Hc + 230, "lines", yA, yB, yC)
