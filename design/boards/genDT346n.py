# Board DT346, redrawn 30 November 2026 on the product model (docs/product-model.md, version 1.1; Coach Milan 11:41: yes).
# Three lines of rows: main, 0.3.209 on top (DT346.1 to DT346.3), the new flow below (DT346.4 to DT346.8). Pictures from
# shotDT346n.cjs; a page too long for the board is two clips, joined here with a strip that says so.
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
s13 = open(f"{HERE}/genDT313.py").read(); exec(s13[s13.index("def gwt"):s13.index("def parts")])
from PIL import ImageDraw, ImageFont
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/rs346n")
SX = 400; PW = 260; G = 90
ID = "DT346"; FILE = "Stories313.dc.html"; AFTER = "Stories312.dc.html"; MAIN = "0.3.209"
t = json.load(open(f"{HERE}/ticket{ID}.json")); o = t["opportunity"]
HT = json.load(open(f"{HERE}/heightsDT346n.json")).get(ID, {}) if os.path.exists(f"{HERE}/heightsDT346n.json") else {}
ASSETS = json.load(open(f"{HERE}/assetsDT346n.json")) if os.path.exists(f"{HERE}/assetsDT346n.json") else {}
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
    ends = [shot(X(i0 + k), y, f"46-{pre or rid}{c}", f"{ID}.{rid}{c} {ti}", st, no) for k, (c, ti, st, no) in enumerate(screens)]
    for k, tp in enumerate(taps):
        if tp: arrow(i0 + k, y + 300, tp)
    if lead: arrow(i0 - 1, y + 300, lead)
    return max(ends)
N = "<b>New:</b> "
M1 = [("a", "Recipes", "draft", "One list, grouped by who made it: Made by me, Made by your coach. A plate I saved and a full recipe look the same."),
  ("b", "A plate I saved: Chicken rice bowl", "draft", "No steps yet, and Start cooking is grey. Nothing says this is a meal and not yet a recipe."),
  ("c", "A recipe: Lazy Burek", "draft", "The steps are here, and Start cooking is open."),
  ("d", "Edit recipe", "draft", "The same page with a small dark tag. Foods and steps are fields. Save changes, Save as a new recipe, Cancel.")]
M2 = [("a", "Today, Today's meals", "draft", "A meal I ate, with Save in My recipes under it."),
  ("b", "The meal's page", "draft", "Its foods and numbers. Save in My recipes, Put it on the Plate again."),
  ("c", "The meal's page, saved", "draft", "The two buttons become Cook again. No line says it was saved, or where the recipe is."),
  ("d", "Recipes", "draft", "It stands in Made by me, first, and looks like every recipe.")]
M4 = [("a", "The Plate, with a recipe on it", "draft", "Further down the Plate: the steps, then Start cooking ›."),
  ("b", "How to, Cook hands free", "draft", "Step 1 says: tap Start cooking."),
  ("c", "The step by step mode", "draft", "It opens with Get it ready. Its own words: Cook hands free?, and Cooked › at the end.")]
N9 = [("a", "The Plate, with a recipe on it", "changed", N + "Prepare it › where it said Start cooking ›. It opens the same mode."),
  ("b", "How to, Cook hands free", "changed", N + "step 1 says: tap Prepare it. The main button says where it goes, Open Recipes ›, where it said Do it now ›. The other How to pages the same way."),
  ("c", "The step by step mode", "same", "No change. The mode keeps its own words in this ticket.")]
M3 = [("a", "The Plate, a new dish", "draft", "Eat it ›, and under it Save it to My recipes."),
  ("b", "The Plate, saved", "draft", "✓ Saved in My recipes, and the name it was saved under.")]
N4 = [("a", "My recipes", "changed", N + "three chips at the top: My recipes, Others, My meals. Made by moved into them. Every item has its mark, the size of the app's chips: Meal has no steps, Recipe has steps."),
  ("b", "Others", "changed", N + "the coach's and the members' recipes, as written, grouped by who made them. Add a recipe stays in My recipes."),
  ("c", "My meals", "changed", N + "what I ate, one line per dish, the most eaten first. It fills by itself; I save nothing to get here.")]
N5 = [("a", "The dish, from My meals", "changed", N + "the meal's page, for the dish and not for one day. One main button, Prep steps ›, and the line under it says it opens Recipe builder."),
  ("b", "Recipe builder", "changed", "The recipe's page in edit, as in DT346.1d. " + N + "the tag says Recipe builder, whichever door I came in by. Swap is a round button beside the X. Save to My recipes."),
  ("c", "The recipe", "changed", N + "the mark Recipe, the line that says whose it is and where it came from, and Prepare it › where it said Start cooking."),
  ("d", "My meals, after", "changed", N + "the dish stays in the list. It says Has a recipe ›, and a tap opens the recipe.")]
N6 = [("a", "A meal I saved", "changed", N + "the mark Meal. The Steps card says what steps do, and that both buttons open Recipe builder. Prepare it › is grey."),
  ("b", "Recipe builder, from Write my own", "changed", "The point where it changes. I write the steps. " + N + "the tag, and the line above Save: when you save, this meal becomes a recipe."),
  ("c", "The same item, a recipe now", "changed", N + "a line says it is a recipe now. The mark is Recipe and Prepare it › is open. One item, not two. The meals I ate stay as they were.")]
N7 = [("a", "A meal in its day, no recipe", "same", "No change. Save in My recipes saves it as a meal."),
  ("b", "A meal in its day, with a recipe", "changed", N + "Has a recipe, with its name; a tap opens it. And Prepare it where it said Cook again. The meal is untouched."),
  ("c", "A meal in its day, saved, no steps", "changed", N + "it says it was saved as a meal; a tap opens it in My recipes. With no steps the button is Put it on the Plate again, not Cook again.")]
N8 = [("a", "The Plate, a new dish", "same", "No change."),
  ("b", "The Plate, saved", "changed", N + "I stay on the Plate, to eat it or go on. The line says it was saved as a meal, and Open it in My recipes › leads there."),
  ("c", "My recipes", "changed", N + "the saved plate stands first, with the mark Meal.")]
how = ("Top line, in main, 0.3.209: DT346.1 Recipes and what I kept, DT346.2 a meal I ate, DT346.3 the Plate, DT346.4 where it says Start cooking. Below, the new flow whole: DT346.5 the three lists, DT346.6 from a meal to a recipe, DT346.7 a saved meal becomes a recipe, DT346.8 a meal in its day, DT346.9 the Plate, DT346.10 Prepare it. A blue outline marks what is new. A sand strip in a picture means the page goes on further down.")
words = ("30 November 2026. 10:05: meal is a food list with scores and macros. Recipe is expanded with steps and other info. 10:22: Meal by itself doesn't always require cooking but require steps to prepare. If there are no steps, it is not ready for cooking or meal prepping. 10:24: Restaurant meal is different from the Recipe for that same meal that can be prepared. Both can be planned and eaten. 10:31: Meals to be in My Recipes as an inspiration and cta to cook/prepare. 10:37: we should have some list for that as well. 10:41: Dont make it leave. Because it may feel lost. Rather label it or link it. 10:58: Meal is one thing, Recipe is an upgrade from the meal itself. 14:19: If you take a second look on the board and your question, what would you say? 14:51: Yes (Prep steps is writing the steps, Prepare it is doing them). 14:58, on Cook again: Prepare it. 17:06: chips are not the same size, fix that. I would shorten the wordings: My Recipes, Other, My Meals, or something like that. I am not aware that Recipe builder is about to be activated anywhere. Swap button is off from the design of the block. It is jumping from Meal to Recipe but not clear the transition point. It is not clear if that should be My Recipes page or what after Save it to My recipes. Do it now is off from our vocabulary and from the context. Before: 23 November 19:03, confusing when the recipe is in edit mode and when the Plate is making a new recipe.")
parts = [("Ticket", f"{ID}. This board is the ticket: everything about it is here. It replaces the board of 26 November (Stories301), which was drawn on the Eat page that is gone since DT312. On the canvas page Kanban it is one short card with the label Board: {ID}, canvas Page 6."),
  ("How to read this board", f"<b>As a prototype, left to right; each arrow is a tap.</b> {how}"),
  ("Builds on the product model", "docs/product-model.md, version 1.3: R1 (a meal and its recipe), R2, R3 (steps decide), R7 (the line of origin), R8, and part 5, the three lists."),
  ("1. The request", ""), ("Opportunity, why we act", f'<b>Where it comes from:</b> {o["from"]}<br><b>The job:</b> {o["job"]}<br><b>What stood in the way:</b> {o["kind"]}<br><b>Why now:</b> {o["why_now"]}'),
  ("Problem", t["problem"]), ("Story", t["story"]), ("In Coach Milan's words", words),
  ("2. The solution and the decision", ""), ("Now", t["now"]), ("Found while drawing", t["found"]), ("Proposed", t["proposed"]), ("Looked at, not chosen", t["looked_at"]),
  ("Decision", t["decision"]), ("3. The agreement", "In the wide block at the bottom of this board.")]
n0 = len(B.html); storyCard(B, 30, ID, t["title"], parts, 350); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
def band(y, text):
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{13 * PW + 12 * G}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{text}</div>')
y = 30; band(y, f"In main, {MAIN}: the flow as it is"); y += 64
yA = max(row(0, y, 1, "Recipes: what I kept", "a saved plate and a recipe", M1, ["I tap<br>Chicken<br>rice bowl", "Back.<br>I tap<br>Lazy Burek", "I tap<br>Edit<br>recipe"]),
  row(4, y, 2, "A meal I ate", "from its day into My recipes", M2, ["I tap<br>the meal", "I tap<br>Save in<br>My recipes", "I open<br>Recipes"]),
  row(8, y, 3, "The Plate", "saving a new dish", M3, ["I tap<br>Save it<br>to My<br>recipes"]),
  row(10, y, 4, "Start cooking", "where the button stands", M4, ["", ""], pre="m4"))
y = yA + 70; band(y, "New: the flow whole, on the product model"); y += 64
yB = max(row(0, y, 5, "Recipes: three lists", "My recipes, Others, My meals", N4, ["I tap<br>Others", "I tap<br>My meals"], pre=4),
  row(3, y, 6, "From a meal to a recipe", "Prep steps", N5, ["I tap<br>Prep<br>steps ›", "I write the<br>steps, tap<br>Save", "I open<br>My meals"], lead="I tap<br>Skyr oats", pre=5),
  row(7, y, 7, "A saved meal becomes a recipe", "one item; the change is the save", N6, ["I tap<br>Write<br>my own", "I tap<br>Save<br>changes"], pre=6))
y = yB + 70
yC = max(row(0, y, 8, "A meal in its day", "it points at its recipe", N7, ["", ""], pre=7), row(4, y, 9, "The Plate", "it saves a meal, and I stay", N8, ["I tap<br>Save it<br>to My<br>recipes", "I tap<br>Open it in<br>My recipes ›"], pre=8), row(8, y, 10, "Prepare it", "where it said Start cooking", N9, ["", ""], pre=9))
W = X(13) - G + 40
y = max(yC, 30 + HT.get("card", 3000)) + 80
# Go 30 November 2026, 17:59; release 1 built in 0.3.210 (the lists, the marks, the words, Swap, the Plate's line)
REL = "Go 30 November 2026, 17:59. Built in two releases: 0.3.210 (AC1 with two lists, AC2, AC3, AC8, AC10, AC12, AC13, the buttons of AC7 and AC11) and 0.3.211 (My meals, Prep steps, the links: AC1 with three lists, AC4, AC5, AC6, AC7, AC9, AC11)"
acTable(B, y, W - 40, {**t, "rel": REL})
Hc = y + HT.get("ac", 1500) + 40
board(FILE, t["boardTitle"], f"Drawn 30 November 2026 on the product model, version 1.3; Go 17:59; built in 0.3.210 and 0.3.211. Before that: drawn for Coach Milan's Go, Redrawn 14:55 with Prep steps and Prepare it, and 17:30 on his seven points of 17:06. Ticket {ID}, Kanban column Done. Pictures from the real app: the top line is main, {MAIN}; the new flow is drawn into the real pages. Nothing in the app is changed yet.", B, W, Hc, AFTER)
out = os.environ.get("BOARDS_OUT", "/home/claude/boards/out346n.json"); d = {}
d[ID] = {"file": FILE, "w": W, "h": min(8000, Hc + 230), "inner": B.render(W, Hc)}; json.dump(d, open(out, "w")); print(ID, W, Hc + 230, "lines", yA, yB, yC)
