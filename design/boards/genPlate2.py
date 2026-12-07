# The Plate with a start (Navigator chat, 7 December 2026): the job first, then the form; the PD card at its moment.
# Three jobs, each a flow of its own, drawn into the real Plate of 0.4.2. Every picture is the phone's screen, 390 x 844.
# Pictures from shotPlate2.cjs. Not a ticket: the build chat opens them on Coach Milan's word.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/plate2")
ASSETS = json.load(open(f"{HERE}/assetsPlate2.json")); LOCAL = os.environ.get("LOCAL_PICS"); SIZES = json.load(open(f"{R}/sizes.json"))
ID = "P2"; FILE = "NavPlate2.dc.html"; VER = "0.4.2"
SX = 600; PW = 260; G = 90; NH = 186
CH = {"now": ("#53627f", f"As it is, {VER}"), "same": ("#8a97b0", "No change"), "new": ("#2a72d9", "New, drawn for your approval")}
B = Board(); X = lambda i: SX + i * (PW + G)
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
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{5 * PW + 4 * G}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{text}</div>')
def row(y, rid, text, sub, screens, taps):
    n = len(screens); wd = n * PW + (n - 1) * G
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{wd}px;border-bottom:3px solid #123a7a;padding-bottom:6px;height:58px;box-sizing:border-box;overflow:hidden"><span style="font-size:22px;font-weight:900;color:#123a7a">{ID}.{rid} {text}</span><span style="font-size:14px;color:#3d4a63;margin-left:10px">{sub}</span></div>')
    y += 72
    ends = [shot(k, y, name, f"{rid}{c}", ti, st, no) for k, (c, name, ti, st, no) in enumerate(screens)]
    for k, tp in enumerate(taps):
        if tp: arrow(k, y + 360, tp)
    return max(ends)
N = "<b>New:</b> "
S0 = ("a", "q-0", "The Plate opens: the start", "new", N + "an empty plate asks one thing: What is this plate for? Three large choices, by what I am doing. A plate that already has foods skips this and opens where I left it.")
R1 = [S0,
  ("b", "q-a1", "I ate: the form", "new", N + "under the name stands the job, as one control of three: I ate, Eat now, Plan. I ate is on. Under it Meal and day, as today, already set: Lunch, the last meal that passed. Then the list. No PD card yet: there is nothing to say. I ate it › waits for a food."),
  ("c", "q-a2", "The first food: the PD card", "new", N + "<b>the PD card appears with the first food, at full size.</b> This is its moment: it has something to say. No Fit to my target here: the meal is eaten, the card is the result."),
  ("d", "q-a3", "The second food", "new", "The card follows every food: PD 8.3, 458 kcal, 38 g protein. The list stays under the foods, as built in F1. " + N + "the main step says I ate it ›."),
  ("e", "p-1e", "I ate it ›: eaten", "same", "One tap logs it and I land on Today with the lunch counted. No second tap on Today.")]
R2 = [S0,
  ("b", "q-n1", "About to eat or cook: the form", "new", N + "Eat now is on. The meal is the next one: Dinner, today, 20:00. The same form, the same list."),
  ("c", "q-n2", "Two foods: the PD card and Fit", "new", N + "before eating the PD card is a tool, so Fit to my target stands right under it. The main step is Eat it ›, or Prepare it › for a dish with steps. Chef Mealan's card comes under the foods, as today.")]
R3 = [S0,
  ("b", "q-p1", "Planning: the day and the meal first", "new", N + "Plan is on. This job starts with the days and the meals, open, and nothing else in them. I pick both, then the list."),
  ("c", "q-p2", "Two foods: the PD card and Fit", "new", N + "Dinner, Tuesday 17 November. The PD card as in About to eat. Fit to my target belongs under it here too; 0.4.2 does not show it for another day, so this picture has none. The main step says Plan it › and leads to Plan.")]
TH = 'style="text-align:left;padding:3px 6px;border-bottom:1px solid #c9d3e6;vertical-align:top"'
TD = 'style="padding:3px 6px;border-bottom:1px solid #e3e8f2;vertical-align:top"'
jobs = (f'<table style="border-collapse:collapse;width:100%;font-size:12.5px;margin-top:4px"><tr><th {TH}></th><th {TH}>I ate something</th><th {TH}>About to eat or cook</th><th {TH}>Planning</th></tr>'
  f'<tr><td {TD}>The meal</td><td {TD}>the last one that passed</td><td {TD}>the next one</td><td {TD}>I pick day and meal</td></tr>'
  f'<tr><td {TD}>The main step</td><td {TD}>I ate it ›, logs at once</td><td {TD}>Eat it › or Prepare it ›</td><td {TD}>Plan it ›</td></tr>'
  f'<tr><td {TD}>The PD card</td><td {TD}>the result</td><td {TD}>a tool, with Fit</td><td {TD}>a tool, with Fit</td></tr></table>')
metric = (f'<table style="border-collapse:collapse;width:100%;font-size:13px;margin-top:4px"><tr><th {TH}>I ate this for lunch, two foods</th><th {TH}>As it is</th><th {TH}>New</th></tr>'
  f'<tr><td {TD}>Taps from the Plate to an eaten lunch</td><td {TD}><b>7</b></td><td {TD}><b>5</b></td></tr>'
  f'<tr><td {TD}>Scrolling back to something I passed</td><td {TD}><b>843 px</b></td><td {TD}><b>0</b></td></tr>'
  f'<tr><td {TD}>Foods to add on the first screen of the form</td><td {TD}><b>0</b></td><td {TD}><b>3</b></td></tr>'
  f'<tr><td {TD}>The PD card when the plate is empty</td><td {TD}><b>a card of dashes</b></td><td {TD}><b>none</b></td></tr>'
  f'<tr><td {TD}>The PD card with a food</td><td {TD}>full</td><td {TD}><b>full</b></td></tr></table>')
card = [("What this is", "The Plate with a start: the job first, then the form. For your look. Not a ticket: the build chat opens them on your word."),
  ("In Coach Milan's words", "7 December 2026, 10:09: The Plate is complex point where we need to resolve so many things and we are now circling around instead of solving it as a UX designer would. Should the Plate become a place where we define the job first and then display the form. Maybe some easy to start point? PD card is the heart of the Plate so I don't want to shrink it but to find the right moment to have it displayed. 10:18: I need to see drawing. 11:36: how to get into the job change? It is a mess on the top with that badge drop down close to the title."),
  ("How to read this board", "<b>As a prototype, left to right; each arrow is a tap.</b> Three rows, one for each job, each from the start to its end. Every picture is the phone's screen, 390 x 844: what I see without scrolling. A blue outline marks what is new. The flow as it is in 0.4.2 is row P1.1 on the board P1, above."),
  ("Builds on the product model", "docs/product-model.md, part 4: every way to a meal ends in one of three, for later, to eat now, eaten. Today the Plate asks for that at the end. Here it asks first. R9 changes in one line (M2)."),
  ("1. The start", ""),
  ("One question", "What is this plate for? I ate something. I'm about to eat or cook. I'm planning a meal. One tap, and it sets the meal, the main step and what the PD card is for."),
  ("What the choice decides", jobs),
  ("Changing the job", "The job stands under the plate's name as one control of three segments, always there. A tap on another segment changes the job: the meal, the main step and Fit follow, my foods stay. The start is the same choice, asked large on an empty plate. Coach Milan, 11:36: the label in the meal line was a mess; it is gone."),
  ("When the start is skipped", "A plate with foods opens where I left it. A button that already says the job skips it too: on Today, Log what you ate, Make it on the Plate, Pick a meal for dinner."),
  ("2. The PD card's moment", ""),
  ("With the first food, at full size", "An empty plate has no PD card. The card appears with the first food and follows every food. Before eating it is a tool and Fit to my target stands with it. After eating it is the result and stands alone. It is never shrunk."),
  ("3. The metric", ""),
  ("The job, counted", metric + '<div style="margin-top:6px">The start costs one tap and gives back two: the pencil with its rows, and the second tap on Today. <b>Target: 5 taps, no scrolling back.</b></div>'),
  ("4. For the product model", ""),
  ("M1. A plate has a job", "The job is one of three and is set at the start. It sets the meal: the last one that passed, the next one, or the one I pick. It replaces the first drawing's meal set by the clock."),
  ("M2. One tap to eaten", "In I ate something the main step is I ate it › and logs at once. R9's second tap on Today stays for About to eat or cook."),
  ("5. How the other boards fit", ""),
  ("F1, F2, F4, P1", "F1 is built and stays. F2: the pencil opens only days and meals; Taste and moment goes behind More, saying what is set. F4 is M2. P1's bar at the bottom and its PD line are dropped; its More stays. DT369 waits."),
  ("Still to decide", "1. The three choices and their words.<br>2. The words of the three segments: I ate, Eat now, Plan (drawn so).<br>3. Whether About to eat or cook plans the meal at the choice, as R9 does today, or only with the first food.<br>4. What is behind More for each job."),
  ("Not shown by the pictures", "More opened (it is P1.3b). Prepare it › for a dish with steps. A plate that opens on its draft.")]
n0 = len(B.html); storyCard(B, 30, ID, "The Plate with a start: the job first, then the form", card, 540); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
y = 30; band(y, "New: I ate something"); y += 64
y = row(y, 1, "I ate something", "5 taps to an eaten lunch", R1, ["I tap<br>I ate<br>something", "+ Add<br>on Skyr", "+ Add<br>on Oats", "I tap<br>I ate it ›"]) + 70
band(y, "New: I'm about to eat or cook"); y += 64
y = row(y, 2, "I'm about to eat or cook", "the PD card is a tool", R2, ["I tap<br>I'm about<br>to eat<br>or cook", "+ Add,<br>+ Add"]) + 70
band(y, "New: I'm planning a meal"); y += 64
yB = row(y, 3, "I'm planning a meal", "the day and the meal first", R3, ["I tap<br>I'm planning<br>a meal", "Tue 17,<br>Dinner,<br>+ Add,<br>+ Add"])
LEGEND = ('<div style="display:flex;gap:14px;align-items:center;font-size:13px;font-weight:700;flex-wrap:wrap">' + "".join(f'<span style="background:{CH[k][0]};color:#fff;border-radius:999px;padding:2px 10px">{CH[k][1]}</span>' for k in ("now", "same", "new"))
  + '<span style="color:#172742">Left: the start, the PD card and the metric. Right: one flow for each job, whole, with a blue outline and a yellow note for what is new. Drawn in English.</span></div>')
W = X(5) - G + 40; Hc = max(yB, int(os.environ.get("CARD_H", "0")) + 60) + 40
board(FILE, "P2 The Plate with a start: the job first, then the form", f"Drawn 7 December 2026 by the Navigator chat, for Coach Milan's look; the top redrawn 11:45 (the job as one control of three segments). Pictures from the real app, main {VER}; the new flow is drawn into the real Plate. Every picture is the phone screen, 390 x 844. A finding of Navigator scenario 1 (board DT362 Navigator, this page).", B, W, Hc, None)
print("W", W, "Hc", Hc, "H", min(8000, Hc + 230))
