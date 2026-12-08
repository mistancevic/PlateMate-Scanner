# Moment and taste (finding F2): the moment goes into the Meal and day sheet, taste goes to the chef (Navigator chat, 8 December 2026).
# Drawn into the real pages of 0.4.2. Every picture is the phone's screen, 390 x 844. Pictures from shotMoment.cjs.
# Not a ticket: the build chat opens them on Coach Milan's word.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/moment")
ASSETS = json.load(open(f"{HERE}/assetsMoment.json")); LOCAL = os.environ.get("LOCAL_PICS"); SIZES = json.load(open(f"{R}/sizes.json"))
ID = "P7"; FILE = "NavMoment.dc.html"; VER = "0.4.2"
SX = 600; PW = 260; G = 90; NH = 186
CH = {"now": ("#53627f", f"As it is, {VER}"), "same": ("#8a97b0", "No change"), "new": ("#2a72d9", "New, drawn for your approval"), "p5": ("#8a97b0", "As on the board P6")}
B = Board(); OFF = [0]; X = lambda i: SX + (i + OFF[0]) * (PW + G)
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
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{6 * PW + 5 * G}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{text}</div>')
def row(y, rid, text, sub, screens, taps):
    n = len(screens); wd = n * PW + (n - 1) * G
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{wd}px;border-bottom:3px solid #123a7a;padding-bottom:6px;height:58px;box-sizing:border-box;overflow:hidden"><span style="font-size:22px;font-weight:900;color:#123a7a">{ID}.{rid} {text}</span><span style="font-size:14px;color:#3d4a63;margin-left:10px">{sub}</span></div>')
    y += 72
    ends = [shot(k, y, name, f"{rid}{c}", ti, st, no) for k, (c, name, ti, st, no) in enumerate(screens)]
    for k, tp in enumerate(taps):
        if tp: arrow(k, y + 360, tp)
    return max(ends)

N = "<b>New:</b> "
R1 = [("a", "m-1", "A plate with two foods", "p5", "The Plate of the board P6. Nothing about taste or moment is on it."),
  ("b", "m-2", "The pencil: the sheet", "new", "The days and the meals, as on P6. " + N + "one more line, <b>Moment</b>, and it says Regular meal. I leave it alone."),
  ("c", "m-3", "Lunch tapped", "p5", "In Plan, as on P6. A regular meal shows no moment on the line. Taps for taste and moment: 0.")]
R2 = [("a", "m-4", "Moment tapped", "new", N + "the line opens to the seven moments of today's app. I tap <b>Before training</b>, then Dinner."),
  ("b", "m-5", "Dinner, before training", "new", N + "the line says <b>Dinner, before training</b>. The PD card is real: before training the target is 3, so the same plate now reads High+, far above your plan. That is why the moment belongs with the meal: it decides what the plate is measured against."),
  ("c", "m-6", "When the plan knows it", "new", "Another day. " + N + "the sheet opens with the moment <b>filled in from the plan</b>: a meal next to the training time, a trip day, a busy day. I can still change it.")]
R3 = [("a", "m-7", "What should I eat now?", "new", "From the Chef. He has to choose food for me and there is no plate to read. " + N + "so <b>he asks</b>: Savoury, Sweet (a DaaM), Either. The line above says what it is for: the meal and the moment."),
  ("b", "m-8", "Fit to my target, one food", "new", "On a plate I built, the foods say if it is savoury or sweet, and nobody asks. " + N + "Fit asks <b>only when the foods do not say it</b>, as here with one food.")]
TH = 'style="text-align:left;padding:3px 6px;border-bottom:1px solid #c9d3e6;vertical-align:top"'
TD = 'style="padding:3px 6px;border-bottom:1px solid #e3e8f2;vertical-align:top"'
def table(head, rows, fs=12.5):
    return (f'<table style="border-collapse:collapse;width:100%;font-size:{fs}px;margin-top:4px"><tr>' + "".join(f"<th {TH}>{h}</th>" for h in head) + "</tr>"
      + "".join("<tr>" + "".join(f"<td {TD}>{c}</td>" for c in r) + "</tr>" for r in rows) + "</table>")
what = table(["", "What it changes in the app today", "Can the app know it without asking"], [
  ["Moment", "The PD target the plate is judged against (src/moments.ts): before training 3, after training at least 7, travel one lower, celebration and afterwork two lower. A meeting day caps the meal's share of the day's energy.", "Partly: the plan knows a trip, a busy day and the training time."],
  ["Taste", "Which foods the app offers when it swaps or fits: no savoury protein in a sweet dish (src/swaps.ts).", "Mostly: the app already reads sweet or savoury from the foods (src/foodjob.ts), and presets it for a recipe."]])
where = table(["", "As it is, 0.4.2", "New"], [
  ["Moment", "seven choices in Meal and day, always open, under the meals", "one line in the Meal and day sheet; it opens to the same seven; filled in from the plan where the plan knows it"],
  ["Taste", "three choices in Meal and day, always open", "not on the Plate. The chef asks in What should I eat now?, and Fit asks only when the foods do not say it"],
  ["On the Meal and day line", "the moment is not shown there", "shown when it is not regular: Dinner, before training"]])
metric = table(["", "As it is", "New"], [
  ["Choices on screen for taste and moment when I open Meal and day", "<b>10</b>", "<b>1</b> line"],
  ["Taps for a regular meal", "<b>0</b>", "<b>0</b>"],
  ["Taps to set a moment", "<b>1</b>", "<b>2</b>, or 0 when the plan knows it"],
  ["Questions about taste on a plate I build myself", "<b>1</b> block, always", "<b>0</b>"],
  ["Places I set the moment", "<b>1</b>", "<b>1</b>, the sheet I open for the meal"]], 13)
card = [("What this is", "Finding F2, drawn a third time, now inside the new Plate of the board P6: where I say what the plate is for. For your look. Not a ticket: the build chat opens them on your word."),
  ("In Coach Milan's words", "7 December 2026, on the first drawings of F2: moving it down it loses the setting of the meal. By default it was already set Regular meal. And: does this really contribute to the overall UX? I understand that we solved the block for the meal slot and type of meal, what about the overall experience for the page and the job to be done. 8 December, 10:40: review the Plate so nothing is lost. 12:21, on taste and moment having no place: What is your suggestion. 12:23: I need to see it in drawing."),
  ("How to read this board", "<b>As a prototype, left to right; each arrow is a tap.</b> Every picture is the phone's screen, 390 x 844. A blue outline is only on the part a screen is about. The Plate, the sheet and the tag In Plan are those of the board P6; the Chef is the board P5."),
  ("Builds on the product model", "docs/product-model.md: the Plate is the door for what I eat; Meal and day says where the plate goes. src/moments.ts: the day's band stays, the moment moves the plate's target."),
  ("1. Two different things", ""),
  ("What each one does", what),
  ("So", "The moment is about when, and in what situation: the same question as the meal and the day. Taste is about which foods: the plate answers it by itself once it has foods."),
  ("2. Where each one goes", ""),
  ("Side by side", where),
  ("The rule", "Each thing lives with its subject. The moment with the meal and the day. Taste with whoever has to choose food: me, by the foods I add, or the chef, who asks."),
  ("3. The metric", ""),
  ("Counted", metric + '<div style="margin-top:6px"><b>Target: nothing about taste or moment on the Plate, one line in the sheet, and a regular meal costs nothing.</b></div>'),
  ("The price", "Setting a moment by hand is two taps, where today it is one. A regular meal is the usual case and stays at zero."),
  ("4. What it replaces", ""),
  ("F2 and DT369", "The two earlier drawings of F2 (a row under the foods, then a row on top of the Plate) and the ticket DT369, which has no Go. On your word the build chat rewrites DT369 from this board, or withdraws it."),
  ("In the review of the Plate", "This is row 5 of the six with no place, in the note claude/chef-mealan-navigator-plate-review-0.4.2-against-p6.md."),
  ("Still to decide", "1. Sweet, a DaaM: may the app read it from the foods, or do you want people to say it on purpose.<br>2. Which moments the plan fills in, and from what: the training time, Trip, Busy day.<br>3. The hint each moment has today (one line under the choice): in the opened line, or gone.<br>4. Fit asking: as drawn, or Fit decides and says what it took.<br>5. Whether the Plan and Today show the moment on the meal's row."),
  ("Not shown by the pictures", "The moment on a meal in the Plan and on Today. A recipe's What is it? in Recipe builder, which the app presets from the foods today. The chef's suggestion after I answer.")]
n0 = len(B.html); storyCard(B, 30, ID, "Moment and taste", card, 540); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
y = 30; band(y, "New: a regular meal costs nothing. And taste: the chef asks, when he has to"); y += 64
y0 = y; yA = row(y, 1, "A regular meal", "nothing to do", R1, ["I tap the<br>pencil", "I tap<br>Lunch"])
OFF[0] = 4; yA = max(yA, row(y0, 3, "Taste", "asked only where there is nothing to read", R3, [None])); OFF[0] = 0; y = yA + 70
band(y, "New: a moment that is not regular. It moves the plate's target"); y += 64
yB = row(y, 2, "A dinner before training", "the moment is part of Meal and day", R2, ["Before training,<br>then Dinner", None])
LEGEND = ('<div style="display:flex;gap:14px;align-items:center;font-size:13px;font-weight:700;flex-wrap:wrap">' + "".join(f'<span style="background:{CH[k][0]};color:#fff;border-radius:999px;padding:2px 10px">{CH[k][1]}</span>' for k in ("p5", "new"))
  + '<span style="color:#172742">A blue outline is only on the part a screen is about. Left: what each one does, where it goes, the metric. Right: each new flow whole. Drawn in English.</span></div>')
W = X(6) - G + 40; Hc = max(yB, int(os.environ.get("CARD_H", "2299")) + 60) + 40
board(FILE, "P7 Moment and taste (F2)", f"Drawn 8 December 2026 by the Navigator chat, for Coach Milan's look. Pictures from the real app, main {VER}; the new parts are drawn into the real Plate and the real Today. Every picture is the phone screen, 390 x 844. Finding F2 of Navigator scenario 1.", B, W, Hc, "NavAuto.dc.html")
print("W", W, "Hc", Hc, "H", min(8000, Hc + 230))
