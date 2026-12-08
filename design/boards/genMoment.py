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
R1 = [("a", "n-1", "The Plan, today", "now", "As it is. Dinner is planned. The day says rest day. I tap the pencil of the day."),
  ("b", "n-2", "The day's sheet", "now", "As it is: the Plan already asks what kind of day this is and when I train. I choose Strength, in the evening, and save."),
  ("c", "n-3", "The Plan gives the meal its moment", "new", "The training stands in the day, before Dinner. " + N + "so Dinner reads <b>after training</b>. I did not choose it: the Plan knew it from the day. A trip and a busy day do the same for their meals."),
  ("d", "n-4", "One meal, by hand", "new", "For the one-off case I tap the meal's line. " + N + "a small sheet with the meal's time and its <b>Moment</b>. The day's own moments (Travel, Meeting day) are not here: they are set on the day.")]
R2 = [("a", "n-5", "The Plate: the pencil", "new", "The sheet of P6, days and meals, nothing added. " + N + "the Dinner row <b>shows</b> what the Plan knows: after training."),
  ("b", "n-6", "Dinner tapped", "new", N + "the line reads <b>Dinner, after training</b>. The PD card is real: after training the target is at least 7, so the same Skyr and Oats that read High, above your plan now reads <b>fits your plan</b>. The Plate shows the moment and never asks for it.")]
R3 = [("a", "m-7", "What should I eat now?", "new", "From the Chef. He has to choose food for me and there is no plate to read. " + N + "so <b>he asks</b>: Savoury, Sweet (a DaaM), Either. The line above says what it is for: the meal and the moment."),
  ("b", "m-8", "Fit to my target, one food", "new", "On a plate I built, the foods say if it is savoury or sweet, and nobody asks. " + N + "Fit asks <b>only when the foods do not say it</b>, as here with one food.")]
R4 = [("a", "o-1", "Me: my usual week", "now", "As it is. In Me, Training week, I open Sunday and choose Strength, in the evening. It says: every Sunday; to change one date, open that day on Plan."),
  ("b", "o-2", "The Plan, this Sunday", "new", "The Plan shows the training as its own row, From my Training week, as it does today. " + N + "Dinner reads <b>after training</b>, with no tap on the day."),
  ("c", "o-3", "The Plan, next Sunday", "new", N + "the same next Sunday, and every Sunday: the open Dinner already knows it is <b>after training</b>. Whatever plate lands there is judged against that target.")]
TH = 'style="text-align:left;padding:3px 6px;border-bottom:1px solid #c9d3e6;vertical-align:top"'
TD = 'style="padding:3px 6px;border-bottom:1px solid #e3e8f2;vertical-align:top"'
def table(head, rows, fs=12.5):
    return (f'<table style="border-collapse:collapse;width:100%;font-size:{fs}px;margin-top:4px"><tr>' + "".join(f"<th {TH}>{h}</th>" for h in head) + "</tr>"
      + "".join("<tr>" + "".join(f"<td {TD}>{c}</td>" for c in r) + "</tr>" for r in rows) + "</table>")
what = table(["", "What it changes in the app today", "Can the app know it without asking"], [
  ["Moment", "The PD target the plate is judged against (src/moments.ts): before training 3, after training at least 7, travel one lower, celebration and afterwork two lower. A meeting day caps the meal's share of the day's energy.", "Partly: the plan knows a trip, a busy day and the training time."],
  ["Taste", "Which foods the app offers when it swaps or fits: no savoury protein in a sweet dish (src/swaps.ts).", "Mostly: the app already reads sweet or savoury from the foods (src/foodjob.ts), and presets it for a recipe."]])
where = table(["", "As it is, 0.4.2", "New"], [
  ["Moment", "seven choices on the Plate, in Meal and day, always open, said again for every plate", "set in the Plan. It comes from the day (training, a trip, a busy day) or is set once on a meal. The Plate only shows it"],
  ["Taste", "three choices on the Plate, in Meal and day, always open", "not on the Plate. The chef asks in What should I eat now?, and Fit asks only when the foods do not say it"],
  ["On the Plate", "ten choices", "none. The Meal and day line reads Dinner, after training when the meal has a moment"]])
metric = table(["", "As it is", "New"], [
  ["Choices for taste and moment on the Plate", "<b>10</b>", "<b>0</b>"],
  ["Taps for a regular meal", "<b>0</b>", "<b>0</b>"],
  ["Times I say I train on Tuesdays", "<b>every plate</b>", "<b>once</b>, in the Training week"],
  ["Taps for a one-off moment", "<b>1</b>, on the Plate", "<b>3</b>: Plan, the meal's line, the moment"],
  ["Places that hold the moment", "<b>2</b>: the Plate and the Plan's day", "<b>1</b>: the Plan"]], 13)
card = [("What this is", "Finding F2, drawn a third time, now inside the new Plate of the board P6: where I say what the plate is for. For your look. Not a ticket: the build chat opens them on your word."),
  ("In Coach Milan's words", "7 December 2026, on the first drawings of F2: moving it down it loses the setting of the meal. By default it was already set Regular meal. And: does this really contribute to the overall UX? I understand that we solved the block for the meal slot and type of meal, what about the overall experience for the page and the job to be done. 8 December, 10:40: review the Plate so nothing is lost. 12:21, on taste and moment having no place: What is your suggestion. 12:23: I need to see it in drawing. 12:44, on the first drawing (the moment as a line in the Meal and day sheet): It makes sense. Only the question is about the offer of chips. 12:46: With new logic, maybe better place for it is on the Plan selection. Plate and other tools on the screen of the Chef to stay as clean as possible. 12:48: Yes. 15:19: How are the Plan and the Training week in Me aligned now after this change? 15:21, to a row for the usual week: Yes. Do we have more of such misalignments between the Me and tools that are on other screens and are impacted by the change."),
  ("How to read this board", "<b>As a prototype, left to right; each arrow is a tap.</b> Every picture is the phone's screen, 390 x 844. A blue outline is only on the part a screen is about. The Plate, the sheet and the tag In Plan are those of the board P6; the Chef is the board P5."),
  ("Builds on the product model", "docs/product-model.md: the Plate is the door for what I eat; Meal and day says where the plate goes. src/moments.ts: the day's band stays, the moment moves the plate's target."),
  ("1. Two different things", ""),
  ("What each one does", what),
  ("So", "The moment belongs to the meal&#39;s place in the day, whatever food ends up in it. The Plan owns that place: its time, eaten or not, and its moment. Taste is about which foods: the plate answers it by itself once it has foods."),
  ("2. Where each one goes", ""),
  ("Side by side", where),
  ("The rule", "Each thing lives with its subject. The moment with the Plan. Taste with whoever has to choose food: me, by the foods I add, or the chef, who asks. The Plate, and every tool the Chef opens, stays clean."),
  ("Three levels", table(["Level", "Where", "What it sets"], [
    ["My usual week", "Me, Training week", "training for each weekday; it repeats"],
    ["One date", "the Plan, the day's pencil", "the same for that date only; the usual week stays"],
    ["One meal", "the Plan, the meal's small sheet", "the moment of that meal, by hand (new)"]]) + '<div style="margin-top:6px">Me holds what is usually true. The Plan holds what is true on a date. The lower level wins.</div>'),
  ("3. The metric", ""),
  ("Counted", metric + '<div style="margin-top:6px"><b>Target: nothing to set about taste or moment on the Plate, and what repeats is said once.</b></div>'),
  ("The price", "A one-off moment costs three taps and a trip to the Plan, where today it is one tap on the Plate. The regular meal stays at zero, and the repeating case gets cheaper."),
  ("4. What it replaces", ""),
  ("F2 and DT369", "The two earlier drawings of F2 (a row under the foods, then a row on top of the Plate) and the ticket DT369, which has no Go. On your word the build chat rewrites DT369 from this board, or withdraws it."),
  ("In the review of the Plate", "This is row 5 of the six with no place, in the note claude/chef-mealan-navigator-plate-review-0.4.2-against-p6.md."),
  ("Still to decide", "1. The offer of moments on a meal in the Plan. Drawn: Regular meal, Before training, After training, Celebration at work, Afterwork event. Travel and Meeting day are the day&#39;s. Fewer is possible: one chip, An occasion, in place of the last two.<br>2. How the Plan tells before from after training: by the order in the day (drawn so), or by the clock time when it is set.<br>3. Where the meal&#39;s line is tapped to open the small sheet, and whether Slots and times should hold it.<br>4. Sweet, a DaaM: may the app read it from the foods, or said on purpose.<br>5. Fit asking: as drawn, or Fit decides and says what it took.<br>6. Today: whether its meals show the moment too."),
  ("Me against the rest", "The same question for every part of Me is answered in the note claude/chef-mealan-navigator-me-review-against-p5-p7.md."),
  ("Not shown by the pictures", "A trip day and a busy day giving their meals a moment. The moment on Today. A recipe's What is it? in Recipe builder, which the app presets from the foods today. The chef's suggestion after I answer.")]
n0 = len(B.html); storyCard(B, 30, ID, "Moment and taste", card, 540); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
y = 30; band(y, "New: the moment is set in the Plan, once. And taste: the chef asks, when he has to"); y += 64
y0 = y; yA = row(y, 1, "In the Plan", "the moment comes from the day, or is set on a meal", R1, ["I tap the<br>day's pencil", "Strength, Evening,<br>Save", "I tap the<br>meal's line"])
OFF[0] = 4; yA = max(yA, row(y0, 3, "Taste", "asked only where there is nothing to read", R3, [None])); OFF[0] = 0; y = yA + 70
band(y, "New: on the Plate the moment shows, it is never asked. And the usual week, said once in Me"); y += 64
y2 = y; yB = row(y, 2, "On the Plate", "it reads what the Plan knows", R2, ["I tap<br>Dinner"])
OFF[0] = 3; yB = max(yB, row(y2, 4, "My usual week", "said once in Me, it repeats in the Plan", R4, ["I tap<br>Plan", "I tap<br>Sun 22"])); OFF[0] = 0
LEGEND = ('<div style="display:flex;gap:14px;align-items:center;font-size:13px;font-weight:700;flex-wrap:wrap">' + "".join(f'<span style="background:{CH[k][0]};color:#fff;border-radius:999px;padding:2px 10px">{CH[k][1]}</span>' for k in ("now", "p5", "new"))
  + '<span style="color:#172742">A blue outline is only on the part a screen is about. Left: what each one does, where it goes, the metric. Right: each new flow whole. Drawn in English.</span></div>')
W = X(6) - G + 40; Hc = max(yB, int(os.environ.get("CARD_H", "2852")) + 60) + 40
board(FILE, "P7 Moment and taste (F2)", f"Drawn 8 December 2026 by the Navigator chat, for Coach Milan's look. Pictures from the real app, main {VER}; the new parts are drawn into the real Plate and the real Today. Every picture is the phone screen, 390 x 844. Finding F2 of Navigator scenario 1.", B, W, Hc, "NavAuto.dc.html")
print("W", W, "Hc", Hc, "H", min(8000, Hc + 230))
