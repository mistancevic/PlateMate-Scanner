# Board DT364, drawn 3 December 2026 (Coach Milan 08:13 and 09:03: a package with DT363). Pictures from shotDT364.cjs. Top: main, 0.3.216. Below: the new flow whole.
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
s13 = open(f"{HERE}/genDT313.py").read(); exec(s13[s13.index("def gwt"):s13.index("def parts")])
from PIL import ImageDraw, ImageFont
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/rs364")
SX = 580; PW = 260; G = 90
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
N2 = [("a", "Foods", "changed", N + "Add a photo, one row 48 high under the name and its line, by D15 (DT365) for the Plate; the PD card's sentence on one line across the card; the title line without Maintain · PD; the row reads Choose a meal and a day. Orange: the tap. The page is cut."),
  ("b", "Meal and day's pencil", "changed", N + "days and meals only: No meal selected leaves the sheet. Orange: the tap on Dinner."),
  ("c", "A meal: Dinner", "same", "No change: the plate counts as Dinner, the sheet shows its time, as now. Blue: what the tap did. The page is cut.")]
N3 = [("a", "Foods", "changed", "As DT364.2a. Orange: the tap on Write my own in the Steps card, at the bottom. The page is cut."),
  ("b", "Steps: a recipe", "changed", N + "blue, what writing steps did: the Steps card holds Makes 4 portions, Each portion: 513 kcal · 40 g protein, and the steps; the end: Save to My recipes, Prepare it ›. The PD card stays the whole plate. No portion warnings, no olive oil warning. The page is cut.")]
N4 = [("a", "Lazy Burek, a recipe of mine", "changed", "As now but the title line without Maintain · PD; by D15 (DT365), no photo: the row Add a photo, as on the Plate. Orange: the tap on Edit recipe. The page is cut above Edit recipe."),
  ("b", "Edit recipe", "changed", N + "Lazy Burek on the Plate: the door's line, the same row Add a photo as on its page (no photo yet), the Steps card with Makes 4, each portion's numbers and its steps, Update my recipe or Save as a new one (R4). The page is cut.")]
N5 = [("a", "Skyr oats, a dish in My meals", "changed", "As now but the title line without Maintain · PD, and the photo 4:3, filled, corners 20, by D15 (DT365). Orange: the tap on Prep steps."),
  ("b", "Prep steps", "changed", N + "Skyr oats on the Plate: the door's line, its photo 4:3 by D15, the Steps card open: Makes [ ] portions, the first step; Save to My recipes. The page is cut.")]
N6 = [("a", "Recipes: the top", "changed", "As DT363 draws it: one list, the search full width, + Add a recipe under it; cards 150 high by D15. Orange: the tap on + Add a recipe."),
  ("b", "+ Add a recipe", "changed", "As DT363 draws it: New recipe, Screenshot, Link. Orange: the tap on New recipe."),
  ("c", "New recipe, empty", "changed", N + "Name your recipe, its line, Add a photo, Meal and day; On your plate with the PD card complete in grey, no numbers: PD, This plate, Energy, Weight, Protein and the four letters all as dashes; in the sentence's place, centred, + Add a food to see its PD and numbers, a tap goes to the search. Orange: the tap on + Add for Skyr."),
  ("d", "The first food", "changed", N + "the grey card fills in and takes its colour; every part was already there, so nothing moves. Fit to my target and the plate's tools come under it. Blue: what the tap did. Orange: the food, swiped right to remove it."),
  ("e", "The last food removed", "changed", N + "the plate is empty again: the grey card and the Foods list are back. The name, the photo row, Meal and day, Makes and the steps stay. Save is off again: it needs a food.")]
N7 = [("a", "My recipes: a draft", "changed", N + "a recipe with steps not saved yet: Draft in the top right corner of its picture, the line 4 foods, 3 steps · Finish it on the Plate. The whole card opens it on the Plate, one place to go. The top as DT363 draws it: one list, the search, + Add a recipe; cards 150 high by D15. Orange: the tap."),
  ("b", "The draft on the Plate", "changed", N + "the Plate opens with the draft and the line Your draft from My recipes. Finish it, then Save to My recipes. Blue: what the tap did. The page is cut.")]
N8 = [("a", "Menu: Your daily reference", "changed", N + "the title line has no Maintain · PD, so its door to the daily reference moves into the menu, under Me. Orange: the tap."),
  ("b", "Your daily reference", "same", "No change: the editor as it opens today from the title line.")]
N9 = [("a", "A meal chosen", "changed", N + "No meal selected has left the sheet. A tap on the chosen meal again (orange) takes it off."),
  ("b", "No meal chosen", "changed", N + "the row reads Choose a meal and a day; no meal is marked; nothing counts.")]
N10 = [("a", "Today: Open", "changed", N + "a draft on the Plate reads Finish it ›, as the draft card in My recipes says Finish it on the Plate.")]
how = ("Top line, in main, 0.3.216: DT364.1 Edit recipe opens the recipe page in edit. Below, the new flow whole: DT364.2 foods, then a meal; DT364.3 steps make it a recipe; DT364.7 a draft in My recipes; DT364.4 Edit recipe; DT364.5 Prep steps; DT364.6 New recipe from DT363's row, with the grey PD card until the first food and again when the last goes; DT364.8 to DT364.10 the fixes from the check of 4 December 13:03. On each first screen the place tapped is outlined in orange; on the next, blue marks only what the tap did, or what is new. With foods on the Plate, a door asks first, as a recipe onto the Plate does now. The screens are the real app; the new parts are drawn into the real pages. To read with DT363, the board above.")
words = ("3 December 2026, 08:13: Recipe Builder should reuse everything what is possible from the Plate. That was long time a decision. Main flow is the same. Only entrance and output from it are different. UX wise above the fold is taken with so many things so the first recipe is barely visible. And Foods block has broken line with number enter filed and the food. 09:03: I wanted drawings to see the design so I can contemplate. I need DT364 as a package with DT363. 09:42: Maybe to not introduce complexity but to keep the Plate as the Recipe builder but to make it visible. Maybe it is better to have Recipe builder as an option and then we dont have additional logics and a mess around. 09:49, to redraw it so: Yes. 10:06: We are adding more and more blocks that push the main content down. I already addressed that. It makes sense with selection but how to resolve the mess with settings. Also should the Plate title of the screen be renamed or better to keep it as is? So title Plate to be Recipe builder? 10:08: So we need those drafted recipes to be available somewhere. My Recipes would be the right one? In case someone does something off from the builder. Then: Yes. 10:59: Still label is plain and not much cta oriented. 11:31: This part is part of the meal and date setting so maybe it is not the best place. Also No meal selected is also a bit weird to be listed on the bottom as a selection and to have Recipe builder. We should rethink it. Then: Draw it. 11:50: I dont like to have title as drop-down selection. Also, we can move the information from the title line Maintain PD... 11:51: Draw it. 15:01: Then, default is a food on the Plate, adding more becomes a Meal on the plate, adding steps and ingredients list becomes a recipe. Is that correct progress. 15:04: It seems so. I want to simplify the process so it can serve several cases like what we have but regarding the possible cases the Plate page became a bit complex. 15:05: Yes. 4 December 09:13: PD card design is broken and you added more mess for no reason. Hamburger menu is floating around instead of staying fixed on top right corner. 09:31: 3a. 3b. Outline for the position of pressed area is wrong and effect from the action taken. Check here and everywhere around on this board. 7a. Still in headline is displayed goal and PD. Fix that. 7a. Go on. This is not clear label for cta. 4a. Where is the tap on the button to edit recipe? 4b. You see, no photo is there, even though it wad on 4a. Check in 5b as well. 6b. This has to be improved to meet UX for recipe building. 09:56: Position of the photo is taking the space for title. I dont see position match for the photo like we have it already. Say 1a may be the reference to understand. 3b. PD card should be always the same information. Alternatives for calculations should be elsewhere displayed or be available on click. How do we resolve this? Should I fix the PD line so it fits on one line in this package? yes. 7a. Where do we fix a lot of settings and info above the fold so the image of the recipe shows up on top as much as possible. 7a. Recipe card. Draft label can be on top right corner displayed to save the space and show the status there? Are there two different destinations on the cars available? 09:58: Yes. Once DT363 has new design for the top of the card, draw it already in DT364. 11:00 to 11:03: D15. Great. First draw so we are aligned on the design (DT365 built first, as its own release). 11:38: 4a and 4b transition makes change to the Add a photo placeholder size; Add a photo centred on all the screens. 11:45: state 1 no photo, state 2 a photo, as the rule. Yes. 12:15: DT363.2c. 3b. How to resolve PD card once it has to be displayed. Say once one food is added and also once that one is removed. 12:18: I would rather have plain placeholder that can serve even as a cta label inviting to add a food in order to calculate PD and other numbers and then turn into colored PD card. 12:19: Yes. 12:46: PD card either just plain label PD card and then call to Action. Or fictional greyed information but complete. Also, title for that box needs to be there. So we dont have jumps and content popping up and disappearing once the food is there or removed. 12:47: Yes (greyed and complete, the title and Meal and day always there). 12:55: fix the position of the CTA in the PD card; no invented numbers, so no invented letters either. 12:59: double check the scope and breakage before the code. 13:03: Yes. Go (the five fixes on the boards, then the releases in order: DT365, DT364 A, DT364 B, DT363).")
parts = [("Ticket", f"{ID}. This board is the ticket: everything about it is here. On the canvas page Kanban it is one short card with the label Board: {ID}, canvas Page 6."),
  ("How to read this board", f"<b>As a prototype, left to right; each arrow is a tap.</b> {how}"),
  ("Builds on the product model", "docs/product-model.md, version 1.8: the word Recipe builder, R4, R6, R9, and the log of 28 November (two tools, one logic). The words Recipe builder and what a plate is, R6 and R9 change at Go, as the block below says."),
  ("Product model: proposed change", t["model"]),
  ("1. The request", ""), ("Opportunity, why we act", f'<b>Where it comes from:</b> {o["from"]}<br><b>The job:</b> {o["job"]}<br><b>What stood in the way:</b> {o["kind"]}<br><b>Why now:</b> {o["why_now"]}'),
  ("Problem", t["problem"]), ("Story", t["story"]), ("In Coach Milan's words", words),
  ("2. The solution and the decision", ""), ("Now", t["now"]), ("Found while drawing", t["found"]), ("Proposed", t["proposed"]), ("Looked at, not chosen", t["looked_at"]),
  ("Decision", t["decision"]), ("3. The agreement", "In the wide block at the bottom of this board.")]
n0 = len(B.html); storyCard(B, 30, ID, t["title"], parts, 520); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
def band(y, text):
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{9 * PW + 8 * G}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{text}</div>')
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
yB = row2(0, y, 2, "Foods, then a meal", "a meal and a day make it count", list(zip(["n2a", "n2b", "n2c"], N2)), ["I tap<br>the pencil", "I tap<br>Dinner"])
yB2 = row2(3, y, 3, "Steps make it a recipe", "portions come with the steps", list(zip(["n3a", "n3b"], N3)), ["I write<br>the steps"])
yB3 = row2(5, y, 7, "A draft in My recipes", "kept until saved", list(zip(["n7a", "n7b"], N7)), ["I tap<br>the card"])
y = max(yB, yB2, yB3) + 70
yC = row2(0, y, 4, "Edit recipe", "the recipe on the Plate", list(zip(["n4a", "n4b"], N4)), ["I tap<br>Edit recipe"])
yC2 = row2(2, y, 5, "Prep steps", "a dish's foods", list(zip(["n5a", "n5b"], N5)), ["I tap<br>Prep steps"])
yC3 = row2(4, y, 6, "New recipe", "empty, built to write a recipe; the PD card plain until the first food", list(zip(["n6a", "n6m", "n6b", "n6d", "n6e"], N6)), ["I tap<br>+ Add<br>a recipe", "I tap<br>New recipe", "I tap<br>+ Add", "I swipe<br>it right"])
y = max(yC, yC2, yC3) + 70
yD1 = row2(0, y, 8, "Your daily reference", "from the menu", list(zip(["n8a", "n8b"], N8)), ["I tap<br>Your daily<br>reference"])
yD2 = row2(2, y, 9, "A meal taken off", "the chosen meal tapped again", list(zip(["n8c", "n8d"], N9)), ["I tap<br>Dinner<br>again"])
yD3 = row2(4, y, 10, "Today", "the draft's label", list(zip(["n8e"], N10)), [])
yE = yE2 = max(yD1, yD2, yD3)
yC = max(yE, yE2)

W = X(9) - G + 40
y = max(yC, 30 + HT.get("card", 3000)) + 80
acTable(B, y, W - 40, t)
Hc = y + HT.get("ac", 1500) + 40
board(FILE, t["boardTitle"], f"Redrawn 3 December 2026 for Coach Milan, with DT363 as one package. Ticket {ID}, Kanban column Now. Pictures from the real app: the top line is main, {MAIN}; the new flow is drawn into the real pages.", B, W, Hc, AFTER)
out = os.environ.get("BOARDS_OUT", "/home/claude/boards/outDT364.json"); d = {}
d[ID] = {"file": FILE, "w": W, "h": min(8000, Hc + 230), "inner": B.render(W, Hc)}; json.dump(d, open(out, "w")); print(ID, W, Hc + 230, "lines", yA, yB, yC)
