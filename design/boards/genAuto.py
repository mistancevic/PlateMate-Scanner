# The Plate saves by itself: no Save button, the tag switches, a passed meal is eaten at once (Navigator chat, 7 December 2026).
# Drawn into the real pages of 0.4.2. Every picture is the phone's screen, 390 x 844. Pictures from shotAuto.cjs.
# Not a ticket: the build chat opens them on Coach Milan's word.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/auto")
ASSETS = json.load(open(f"{HERE}/assetsAuto.json")); LOCAL = os.environ.get("LOCAL_PICS"); SIZES = json.load(open(f"{R}/sizes.json"))
ID = "P6"; FILE = "NavAuto.dc.html"; VER = "0.4.2"
SX = 600; PW = 260; G = 90; NH = 186
CH = {"now": ("#53627f", f"As it is, {VER}"), "same": ("#8a97b0", "No change"), "new": ("#2a72d9", "New, drawn for your approval")}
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
R1 = [("a", "s-0", "Chef Mealan", "same", "The Chef's sheet of the board P5. I tap A meal."),
  ("b", "a-1", "The Plate opens, empty", "new", "The tag says Draft. Under Meal and day: Nothing counts until you choose. " + N + "no Save button in the top bar, and no button at the bottom."),
  ("c", "a-2", "Two foods", "new", "Each food is saved the moment I add it. The tag stays Draft: the plate has no place yet, so nothing counts."),
  ("d", "a-3", "The pencil: a sheet", "new", "The days and the meals, as on P5. Lunch says 13:45, not eaten: it has passed."),
  ("e", "a-4", "Lunch tapped: Saved, eaten", "new", N + "the sheet closed and the tag switched to <b>Saved</b> by itself. One line under Meal and day says where the plate is: <b>Eaten, in your day</b>, with <b>Not eaten</b> to take it back. Lunch has passed, so it counts at once, at 13:45. This is the last tap."),
  ("f", "a-5", "Today, if I look", "new", "The day's numbers have the lunch. " + N + "it is logged at the meal's time, 13:45, and not at 18:00 when I typed it (F5). No second I ate it on Today (F4).")]
R2 = [("a", "a-3", "The same sheet", "new", "The same plate. This time I tap Dinner: 20:00, next. It is ahead."),
  ("b", "b-1", "Dinner tapped: Saved, planned", "new", N + "the tag says Saved, the line says <b>Planned. It counts when you eat it.</b> Fit to my target shows, since the meal is ahead."),
  ("c", "b-2", "Today", "same", "Dinner waits on Today with Change it and I ate it, as it is in 0.4.2. Eating is said on the meal, not in the builder.")]
R3 = [("a", "c-1", "A third food on a saved plate", "new", "The tag stays Saved. " + N + "the banana is in the lunch and in the day at once. No Save changes."),
  ("b", "c-2", "Not eaten tapped", "new", N + "the plate stays in Lunch, and counts for nothing. The same line gives the way back: Eaten."),
  ("c", "c-3", "The pencil on a saved plate", "new", N + "the sheet has one more line: <b>Take it out of Lunch</b>. Another meal or day moves the plate."),
  ("d", "c-4", "Taken out: Draft again", "new", N + "the tag switched back to <b>Draft</b>. The foods stay on the plate. Nothing counts.")]
R4 = [("a", "d-1", "A draft, on Today", "now", "As it is in 0.4.2: a draft with foods shows under Open, with Finish it. It stays; the word becomes Go on, since there is no finish."),
  ("b", "d-2", "A draft, in the Chef", "same", "The Chef's first line is Go on, as on P5. Only a Draft shows here: a Saved plate is in its meal.")]
TH = 'style="text-align:left;padding:3px 6px;border-bottom:1px solid #c9d3e6;vertical-align:top"'
TD = 'style="padding:3px 6px;border-bottom:1px solid #e3e8f2;vertical-align:top"'
def table(head, rows, fs=12.5):
    return (f'<table style="border-collapse:collapse;width:100%;font-size:{fs}px;margin-top:4px"><tr>' + "".join(f"<th {TH}>{h}</th>" for h in head) + "</tr>"
      + "".join("<tr>" + "".join(f"<td {TD}>{c}</td>" for c in r) + "</tr>" for r in rows) + "</table>")
rule = table(["The plate", "Tag", "The line", "Counts"], [
  ["Empty, or foods and no meal", "Draft", "Nothing counts until you choose.", "nothing"],
  ["In a meal ahead", "Saved", "Planned. It counts when you eat it.", "nothing, until I ate it on the meal"],
  ["In a meal that has passed", "Saved", "Eaten, in your day. Not eaten", "at once, at the meal's time"]])
else_ = table(["Where", "What changes"], [
  ["Top bar", "No Save. The tag switches by itself, both ways."],
  ["The Plate's buttons", "Eat it, I ate it, Put it in, Save changes: all leave. The Plate has no finish button."],
  ["Meal and day", "It is the switch. One line under it says where the plate is. The sheet gets Take it out of the meal."],
  ["The meal's time", "A plate put in a passed meal is logged at the meal's time. The time in the sheet changes it."],
  ["A meal that already has a dish", "The sheet asks once: add to it or replace it. The only question in the flow, as today."],
  ["Today", "A passed meal shows eaten at once. A planned meal that passes still waits for I ate it on its card: the app never eats for me."],
  ["Today, Open", "The draft's line stays. Finish it becomes Go on."],
  ["Chef", "Go on shows for a Draft only. A meal opens the draft if there is one, else an empty plate."],
  ["A meal opened to change", "From Today or Plan it opens Saved. Every change counts at once."],
  ["Empty plate", "On a Saved plate it takes the meal out of the day, so it asks Sure? once."],
  ["Prepare it", "Starts from the meal's card on Today or Plan, not from the builder."],
  ["Recipe builder", "A recipe keeps its own end, Save to My recipes: it is a thing I name and keep, not a meal in a day."],
  ["Scenario 1 and the tests", "Rewritten for the new flow."]])
metric = table(["I ate this for lunch, two foods", "As it is", "New"], [
  ["Taps to an eaten lunch", "<b>7</b>", "<b>6</b>"],
  ["Taps after the last food", "<b>4</b>", "<b>2</b>"],
  ["Finish buttons on the Plate", "<b>4</b> words", "<b>0</b>"],
  ["Screens to say I ate it", "<b>2</b>", "<b>1</b>"],
  ["The time of the lunch in my day", "<b>18:00</b>", "<b>13:45</b>"],
  ["Taps to take it back", "a swipe on Today", "<b>1</b>: Not eaten"]], 13)
card = [("What this is", "The Plate without a Save button. It saves after every action, the tag says if the plate has a place, and a meal that has passed is eaten at once. For your look. Not a ticket: the build chat opens them on your word."),
  ("In Coach Milan's words", "7 December 2026, 14:20: Save as the button in the menu line is ridiculously bad UX. Rather to have Draft switching to Saved and vice versa once something is done. Should we have saved the state after every action or to submit the whole form and then to save it? 14:31, on a passed meal counting as eaten at once: Agree. Draw new approach. Think what else has to be changed to meet new setup."),
  ("How to read this board", "<b>As a prototype, left to right; each arrow is a tap.</b> Every picture is the phone's screen, 390 x 844. A blue outline marks what is new. The Chef and the Plate as the meal builder are on the board P5; the flow as it is in 0.4.2 is row P1.1 on the board P1."),
  ("Builds on the product model", "docs/product-model.md, R9: everything on the Plate saves in the moment, the bar says Draft or Saved. It changes one sentence of R9: only eaten waits."),
  ("1. The rule", ""),
  ("In one line", "The Plate saves after every action. Meal and day decides if it counts."),
  ("Three states", rule),
  ("The finish", "There is none to tap. Choosing the meal is the last action. I leave by the bottom menu, and the plate is where the line says."),
  ("Why it is safe", "With no meal the plate is a Draft and nothing counts, so looking around logs nothing. Not eaten takes an eaten plate back in one tap. Nothing is lost if the app closes: every action is already saved."),
  ("2. What else has to change", ""),
  ("By place", else_),
  ("3. The metric", ""),
  ("The job, counted", metric + '<div style="margin-top:6px">New: Chef, A meal, + Add, + Add, the pencil, Lunch. <b>Target: no finish button, and the last food is two taps from an eaten meal.</b> With the meal set first, from Today, it is zero.</div>'),
  ("Findings it closes", "F4: the second I ate it on Today. F5: the lunch logged at 18:00. F2 moves into the Chef and More (board P5)."),
  ("4. For the product model", ""),
  ("R9, the sentence to change", "Now: only eaten waits, for a tap on a button the Plate has. New: a plate put in a meal that has passed is eaten at once, at the meal's time, with Not eaten to take it back. A plate in a meal ahead is Planned and waits for I ate it on the meal."),
  ("R9, the tag", "Draft: no meal and day. Saved: in a meal and day. It switches both ways, by itself. This replaces M4 and M5 of the board P4."),
  ("N1 to N3, from the board P5", "Chef, the bottom menu, the doors: they stand."),
  ("Still to decide", "1. The words of the line: Eaten, in your day. Not eaten. Planned. It counts when you eat it.<br>2. Not eaten and Eaten are small links in the builder. They are the undo, not a finish. If you want them off the Plate, the undo is on Today only.<br>3. A late lunch I build at 14:30 and eat at 14:40 counts ten minutes early.<br>4. A planned meal that passes: it waits for I ate it (drawn so), or Today asks.<br>5. The open points of P5: the five starts, sheet or page, the two hats, Today's own buttons, what More holds."),
  ("Not shown by the pictures", "A meal that already has a dish. A meal opened from Today to change. Empty plate on a Saved plate. Today with Lunch tapped first: the Plate opens with Lunch set and the first food makes it Saved.")]
n0 = len(B.html); storyCard(B, 30, ID, "The Plate saves by itself", card, 540); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
y = 30; band(y, "New: I ate this for lunch, two foods. 6 taps, no finish button"); y += 64
y = row(y, 1, "A meal that has passed", "Saved, and eaten at once", R1, ["I tap<br>A meal", "+ Add,<br>+ Add", "I tap the<br>pencil", "I tap<br>Lunch", "Today, only<br>to look"]) + 70
band(y, "New: a meal ahead, and a draft that is never lost"); y += 64
y0 = y; yA = row(y, 2, "A meal ahead", "Saved, and planned", R2, ["I tap<br>Dinner", "I tap<br>Today"])
OFF[0] = 4; yA = max(yA, row(y0, 4, "A draft is kept", "no meal yet", R4, ["I tap<br>Chef"])); OFF[0] = 0; y = yA + 70
band(y, "New: after Saved. Every change is saved, and the tag can switch back"); y += 64
yB = row(y, 3, "Changing a saved plate", "no Save changes", R3, ["I tap<br>Not eaten", "Eaten, then<br>the pencil", "Take it out<br>of Lunch"])
LEGEND = ('<div style="display:flex;gap:14px;align-items:center;font-size:13px;font-weight:700;flex-wrap:wrap">' + "".join(f'<span style="background:{CH[k][0]};color:#fff;border-radius:999px;padding:2px 10px">{CH[k][1]}</span>' for k in ("now", "same", "new"))
  + '<span style="color:#172742">Left: the rule, what else changes, the metric. Right: each new flow whole, with a blue outline and a yellow note for what is new. Drawn in English.</span></div>')
W = X(6) - G + 40; Hc = max(yB, int(os.environ.get("CARD_H", "0")) + 60) + 40
board(FILE, "P6 The Plate saves by itself", f"Drawn 7 December 2026 by the Navigator chat, for Coach Milan's look. Pictures from the real app, main {VER}; the new flow is drawn into the real Plate and the real Today. Every picture is the phone screen, 390 x 844. A finding of Navigator scenario 1 (board DT362 Navigator, this page).", B, W, Hc, "NavChef.dc.html")
print("W", W, "Hc", Hc, "H", min(8000, Hc + 230))
