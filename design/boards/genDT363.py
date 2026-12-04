# Board DT363, drawn 3 December 2026 (Coach Milan 2 December 23:35 to 23:38). Pictures from shotDT363.cjs. Top: main, 0.3.216. Below: the new flow whole.
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
s13 = open(f"{HERE}/genDT313.py").read(); exec(s13[s13.index("def gwt"):s13.index("def parts")])
from PIL import ImageDraw, ImageFont
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/rs363")
SX = 400; PW = 260; G = 90
ID = "DT363"; FILE = "Stories319.dc.html"; AFTER = "Stories318.dc.html"; MAIN = "0.3.216"
t = json.load(open(f"{HERE}/ticket{ID}.json")); o = t["opportunity"]
HT = json.load(open(f"{HERE}/heightsDT363.json")).get(ID, {}) if os.path.exists(f"{HERE}/heightsDT363.json") else {}
ASSETS = json.load(open(f"{HERE}/assetsDT363.json")) if os.path.exists(f"{HERE}/assetsDT363.json") else {}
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
    ends = [shot(X(i0 + k), y, f"63-{pre}{c}", f"{ID}.{rid}{c} {ti}", st, no) for k, (c, ti, st, no) in enumerate(screens)]
    for k, tp in enumerate(taps):
        if tp: arrow(i0 + k, y + 300, tp)
    if lead: arrow(i0 - 1, y + 300, lead)
    return max(ends)
N = "<b>New:</b> "
M1 = [("a", "My recipes", "draft", "Add a recipe: Use a screenshot, Paste a link. Nothing else starts a recipe here."),
  ("b", "My meals", "draft", "The way to Recipe builder today: the third list, then a dish."),
  ("c", "A dish I ate", "draft", "Prep steps ›: opens Recipe builder with its foods."),
  ("d", "Recipe builder", "draft", "The only door in main. The page is cut: Steps and Save follow below.")]
N2 = [("a", "My recipes: the top", "changed", N + "one list, everything by default: no chips. The search full width without its card, sort and filters behind its icon; under it one row + Add a recipe, the look of Add a photo. Cards 150 high by D15. Orange: the tap on + Add a recipe."),
  ("b", "+ Add a recipe: three tiles", "changed", N + "a small menu under the row, as the Plate's camera menu: Add a recipe, New recipe, Screenshot, Link, X. Screenshot and Link do what they do now. Orange: the tap on New recipe."),
  ("c", "Recipe builder, empty", "changed", N + "an empty plate built to write a recipe: Name your recipe, Add a photo, the PD card in grey that asks for a food, Foods, Steps with Makes [ ] portions, Save to My recipes once it has a name and a food; as DT364.6c.")]
N5 = [("a", "Any tab: hold Recipes", "changed", N + "a small menu above Recipes, as the Plate's camera menu: Add a recipe, New recipe, Screenshot, Link, X. X or a tap outside closes it. A short tap opens Recipes as now. Orange: the tap on New recipe."),
  ("b", "Recipe builder, empty", "same", "No change: the same empty Recipe builder as DT363.2c.")]
N6 = [("a", "Recipes: the search", "changed", N + "the search looks in everything: my recipes, others' and my meals. Orange: the tap on the filter icon."),
  ("b", "Sort and filters", "changed", N + "Source first: All, My recipes, Others, My meals, with their numbers; then Sort: Newest, Most made; then Kitchen, Meal, PD, For me, as now. The page is cut.")]
how = ("Top line, in main, 0.3.216: DT363.1 the one way into Recipe builder. Below, the new flow whole: DT363.2 Recipes as one list, the search, + Add a recipe and its three tiles; DT363.4 Source in Filters; DT363.3 the long press on Recipes opens the same three in a small menu. The screens are the real app; the new parts are drawn into the real pages, with a blue outline.")
words = ("2 December 2026, 09:59: What about Recipe builder? When that will come? 10:00: It is complex to reach Recipe builder. 10:02: We can add shortcut quick access by making long press on My Recipes button on the bottom menu. Feature like quick access to camera for scanning. 23:35: Then we need to change that to fit into this case. 23:36: How do we differentiate between the other possibilities. 23:37: Do we need a button on My Recipes as well? 23:38: Yes. Should we draw it? 3 December, 07:59: No. New Recipe is from empty template. Others are already prepared from different starting points and are managed there. 08:13: Recipe Builder should reuse everything what is possible from the Plate. UX wise above the fold is taken with so many things so the first recipe is barely visible. 08:18: Long press. I would not open directly to the screen. I think it is better to have submenu, the same functionality as the Camera opening for the Plate. 08:20: First draw.")
parts = [("Ticket", f"{ID}. This board is the ticket: everything about it is here. On the canvas page Kanban it is one short card with the label Board: {ID}, canvas Page 6."),
  ("How to read this board", f"<b>As a prototype, left to right; each arrow is a tap.</b> {how}"),
  ("Builds on the product model", "docs/product-model.md, version 1.8: R8 and the word Recipe builder. Both change at Go, as the block below says."),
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
yA = row2(0, y, 1, "The one way into Recipe builder", "three taps, from a meal I ate", list(zip(["63-1a", "63-3a", "63-3b", "63-3ct"], M1)), ["I tap<br>My meals", "I tap<br>a dish", "I tap<br>Prep steps"])
y = yA + 70; band(y, "New: the flow whole"); y += 64
yB = row2(0, y, 2, "+ Add a recipe", "one list, the search full width, the add row under it", list(zip(["q2a", "q2b", "63-5a"], N2)), ["I tap<br>+ Add<br>a recipe", "I tap<br>New recipe"])
y = yB + 70
yC = row2(0, y, 3, "A long press on Recipes", "the same three, from any tab", list(zip(["q3a", "63-5a"], N5)), ["I tap<br>New recipe"])
yC = max(yC, row2(2, y, 4, "Source in Filters", "the lists become a filter", list(zip(["q4a", "q4b"], N6)), ["I tap<br>the filter<br>icon"]))
yD = 0
W = X(4) - G + 40
y = max(yC, yD, 30 + HT.get("card", 3000)) + 80
acTable(B, y, W - 40, t)
Hc = y + HT.get("ac", 1500) + 40
board(FILE, t["boardTitle"], f"Redrawn 3 December 2026 for Coach Milan's Go. Ticket {ID}, Kanban column Now. Pictures from the real app: the top line is main, {MAIN}; the new flow is drawn into the real pages.", B, W, Hc, AFTER)
out = os.environ.get("BOARDS_OUT", "/home/claude/boards/outDT363.json"); d = {}
d[ID] = {"file": FILE, "w": W, "h": min(8000, Hc + 230), "inner": B.render(W, Hc)}; json.dump(d, open(out, "w")); print(ID, W, Hc + 230, "lines", yA, yB, yC, yD)
