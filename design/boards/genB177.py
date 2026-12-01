# Board B177, drawn 1 December 2026 on the product model, R9 (Coach Milan 00:04: draw it and I can judge).
# Pictures from shotB177.cjs. Top: main, 0.3.211. Below: the new flow whole.
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
s13 = open(f"{HERE}/genDT313.py").read(); exec(s13[s13.index("def gwt"):s13.index("def parts")])
from PIL import ImageDraw, ImageFont
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/rs177")
SX = 400; PW = 260; G = 90
ID = "B177"; FILE = "Stories314.dc.html"; AFTER = "Stories313.dc.html"; MAIN = "0.3.211"
t = json.load(open(f"{HERE}/ticket{ID}.json")); o = t["opportunity"]
HT = json.load(open(f"{HERE}/heightsB177.json")).get(ID, {}) if os.path.exists(f"{HERE}/heightsB177.json") else {}
ASSETS = json.load(open(f"{HERE}/assetsB177.json")) if os.path.exists(f"{HERE}/assetsB177.json") else {}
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
    ends = [shot(X(i0 + k), y, f"77-{pre or rid}{c}", f"{ID}.{rid}{c} {ti}", st, no) for k, (c, ti, st, no) in enumerate(screens)]
    for k, tp in enumerate(taps):
        if tp: arrow(i0 + k, y + 300, tp)
    if lead: arrow(i0 - 1, y + 300, lead)
    return max(ends)
N = "<b>New:</b> "
M1 = [("a", "The Plate, the pencil open", "draft", "A plate I build: eggs and skyr. No meal selected. It says: Nothing counts. You are just looking."),
  ("b", "I tap Lunch, 13:45", "draft", "It is 14:00, so lunch has passed. The line says Eaten, and under the rows: This counts in today's Lunch. I confirmed nothing."),
  ("c", "Today, Today's meals", "draft", "The meal is there, Eaten, by the plan. The day's numbers moved."),
  ("d", "Or I tap Dinner, 20:00", "draft", "A meal ahead: the line says Planned, and the meal is in my plan at the tap.")]
M2 = [("a", "The step by step mode, the end", "draft", "Lazy Burek, cooked with no meal set."),
  ("b", "Today", "draft", "Only the strip Ready to eat has I ate it ›. No card. Today says nothing is planned or eaten."),
  ("c", "The Plate tab", "draft", "A new empty plate. The pencil here cannot give the cooked dish its meal."),
  ("d", "Plan, Lunch", "draft", "Lunch is open, and Lazy Burek is offered again."),
  ("e", "Plan, after", "draft", "A second Lazy Burek, planned for lunch. The cooked one keeps waiting in the strip.")]
N3 = [("a", "The Plate, the pencil open", "changed", N + "the plate's status as a document, in the bar beside Plate: Draft, from the first opening. The goal line gives way and ends with ..."),
  ("b", "I tap Lunch, 13:45", "changed", N + "the plate stays Draft: nothing is logged. The line under the rows: Set for Lunch. It counts once you eat it. The buttons stay as they are, with their words."),
  ("c", "Today, while it is a draft", "changed", N + "nothing counts, the numbers have not moved. A line in Open (DT361): Draft on the Plate, Eggs & Skyr, Go on › and ✕ to empty it. Nothing floats around unseen."),
  ("d", "After Prepare it ›, then I ate it", "changed", N + "the bar says Saved: the plate is in the day. The meal line says Eaten, as now."),
  ("e", "Today, Today's meals", "same", "No change in look: the meal is here, Eaten. " + N + "it comes at I ate it, not at the pencil.")]
N4 = [("a", "I tap Dinner, 20:00", "changed", "It goes into my plan at the tap, as now; the meal line says Planned, as now. " + N + "the bar says Saved: the plate is in the plan.")]
N5 = [("a", "The step by step mode, the end", "same", "No change."),
  ("b", "Today", "changed", N + "the cooked dish is a line in Open (DT361): Cooked at 14:00 · no meal yet, Lazy Burek, I ate it and ✕ to end the cook. It replaces the strip."),
  ("c", "I ate it asks which meal", "changed", N + "in its line: Which meal was it? The same four rows as the pencil. My tap logs it there, once, and the line leaves Open. Main asks this already, on the Plate; now it stays on Today."),
  ("d", "Today's meals", "changed", N + "the dish is logged in the meal I named.")]
N6 = [("a", "Plan, Lunch, I tap Lazy Burek", "changed", N + "Plan knows I cooked it today and it has no meal. It asks once: is this that lunch?"),
  ("b", "Plan, after Yes", "changed", N + "the cooked dish is the lunch: Cooked at 14:00, ready to eat, with I ate it ›. Nothing is planned a second time. No plans it again, as now.")]
how = ("Top line, in main, 0.3.211 (0.3.212 is the same here): B177.1 the pencil on a plate I build, B177.2 a dish cooked with no meal. Below, the new flow whole, on product model 1.5, R9: B177.3 a meal that passed is a draft until I eat it, B177.4 a meal ahead is planned at the tap, B177.5 cooked with no meal, B177.6 Plan asks. A blue outline marks what is new. A sand strip in a picture means the page goes on further down. The clock in every picture is Tuesday 1 December, 14:00.")
words = ("29 November 2026, 11:16 to 11:34, on Preview: cooked with no meal set, no card on Today, Plan planned it a second time; a snack logged with no tap he remembers. 30 November, 09:56: yes, Plan asks once. 30 November, late: I would say until it is saved that is a draft. So we should let user know about that status. Once it is confirmed should go to every place where was the intention to be. 1 December, 00:04: Draw it and I can judge. So ctas should make that confirmation. Once we know what is the action point with that draft we can log it in other places. Until then, it is like we have on today, a draft. Something has started, but didnt finish. 09:17, on the first board: Idea with Draft was related to sign/tag/badge status visible, say, on top of the page. Other info is welcome but not to overwhelm. But now all those buttons and everyt is a bit chaotic. Button labels are now dynamic and I am not sure when it comes to other languages how will that fit. So the question is which logic is better since the whole app relies on the saved in the moment with settings change. 09:51: R9 change first. 09:59: Statuses are good. Just the position is not. Where is better to position them? 10:02: Yes (beside the plate's name). 10:08: How the tag is impacting longer then screen width title. 10:19: E. Put the tag below the line on the right side instead of the left. 10:25: Maybe it ie better to be in line with MEAL AND DAY title. 10:53: But Draft status is from the first opening of the empty plate. Isn't that the case? Once there is an activity it changes. In general I wanted to have there a status of the document, not of the meal itself. Now it is a mix of the Plate as a document creation and status of the Meal. 10:55: Inline with the explainer text is not correct place. 10:57: F is pushing content down. 10:58 (on the name wrapping beside the tag): It is horrible. 11:19: Let's do G variant. 11:23: No. That position is for Draft and Saved. Or similar. That is for the document. Not for the meal. 11:26: Yes (Saved once a tap puts the plate somewhere). Draft status means if carried over elsewhere would mean that it requires additional action to finish it or to empty it. So no one is surprised if some information is floating around and strip is displayed that it requires additional steps. 11:38 to 13:11: Today's block Open, DT361. 13:16: Should you update B177 now? (Yes: its Today pieces are lines in Open.)")
parts = [("Ticket", f"{ID}. This board is the ticket: everything about it is here. On the canvas page Kanban it is one short card with the label Board: {ID}, canvas Page 6."),
  ("How to read this board", f"<b>As a prototype, left to right; each arrow is a tap.</b> {how}"),
  ("Builds on the product model", "docs/product-model.md, version 1.5: R9, changed by Coach Milan's word on 1 December, 09:51. Everything on the Plate saves in the moment; a meal ahead is planned at once; only eaten waits, for a button the Plate has; the plate's status in the bar beside Plate: Draft or Saved, Planned or Eaten; no button changes its words. And R1: a meal in its day never changes."),
  ("1. The request", ""), ("Opportunity, why we act", f'<b>Where it comes from:</b> {o["from"]}<br><b>The job:</b> {o["job"]}<br><b>What stood in the way:</b> {o["kind"]}<br><b>Why now:</b> {o["why_now"]}'),
  ("Problem", t["problem"]), ("Story", t["story"]), ("In Coach Milan's words", words),
  ("2. The solution and the decision", ""), ("Now", t["now"]), ("Found while drawing", t["found"]), ("Proposed", t["proposed"]), ("Looked at, not chosen", t["looked_at"]),
  ("Decision", t["decision"]), ("3. The agreement", "In the wide block at the bottom of this board.")]
n0 = len(B.html); storyCard(B, 30, ID, t["title"], parts, 350); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
def band(y, text):
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{9 * PW + 8 * G}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{text}</div>')
y = 30; band(y, f"In main, {MAIN}: the flow as it is"); y += 64
yA = max(row(0, y, 1, "The pencil on a plate I build", "it logs or plans at the tap", M1, ["I tap<br>Lunch", "I open<br>Today", ""]),
  row(4, y, 2, "Cooked with no meal", "no card, and Plan plans it again", M2, ["I tap<br>Cooked ›", "I tap<br>Plate", "I open<br>Plan, tap<br>Lunch", "I tap<br>Lazy<br>Burek"]))
y = yA + 70; band(y, "New: the flow whole, on the product model, R9"); y += 64
yB = max(row(0, y, 3, "A meal that passed", "a draft until I eat it", N3, ["I tap<br>Lunch", "I open<br>Today", "Back on<br>the Plate:<br>Prepare it ›,<br>I ate it", "I open<br>Today"], pre=7),
  row(6, y, 4, "A meal ahead", "planned at the tap, as now", N4, [], pre=8))
y = yB + 70
yC = max(row(0, y, 5, "Cooked with no meal", "a line in Open, and its meal at I ate it", N5, ["I tap<br>Cooked ›", "I tap<br>I ate it ›", "I tap<br>Lunch"]),
  row(5, y, 6, "Plan asks once", "the cooked dish gets its meal", N6, ["I tap<br>Yes,<br>this is it"]))
W = X(9) - G + 40
y = max(yC, 30 + HT.get("card", 3000)) + 80
acTable(B, y, W - 40, {**t, "rel": "Not built. Redrawn 1 December 2026 on product model 1.5, for Coach Milan's Go"})
Hc = y + HT.get("ac", 1500) + 40
board(FILE, t["boardTitle"], f"Redrawn 1 December 2026 on the product model, version 1.5, R9, for Coach Milan's Go; first drawn 00:25 on version 1.4. Ticket {ID}, Kanban column Next. Pictures from the real app: the top line is main, {MAIN}; the new flow is drawn into the real pages. Nothing in the app is changed yet.", B, W, Hc, AFTER)
out = os.environ.get("BOARDS_OUT", "/home/claude/boards/outB177.json"); d = {}
d[ID] = {"file": FILE, "w": W, "h": min(8000, Hc + 230), "inner": B.render(W, Hc)}; json.dump(d, open(out, "w")); print(ID, W, Hc + 230, "lines", yA, yB, yC)
