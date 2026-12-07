# Finding F3 (Navigator chat, 7 December 2026): two words for going on, and Go on › does not say where it leads.
# A finding's board: the finding, its metric, the flow as it is, then each new flow whole. No story and no acceptance
# criteria yet: the build chat opens the ticket on Coach Milan's word. Pictures from shotF3.cjs.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/f3")
ASSETS = json.load(open(f"{HERE}/assetsF3.json")); LOCAL = os.environ.get("LOCAL_PICS"); SIZES = json.load(open(f"{R}/sizes.json"))
ID = "F3"; FILE = "NavF3.dc.html"; VER = "0.4.2"
SX = 600; PW = 260; G = 90; NH = 168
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
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{3 * PW + 2 * G}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{text}</div>')
def row(y, rid, text, sub, screens, taps):
    n = len(screens); wd = n * PW + (n - 1) * G
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{wd}px;border-bottom:3px solid #123a7a;padding-bottom:6px;height:58px;box-sizing:border-box;overflow:hidden"><span style="font-size:22px;font-weight:900;color:#123a7a">{ID}.{rid} {text}</span><span style="font-size:14px;color:#3d4a63;margin-left:10px">{sub}</span></div>')
    y += 72
    ends = [shot(k, y, name, f"{rid}{c}", ti, st, no) for k, (c, name, ti, st, no) in enumerate(screens)]
    for k, tp in enumerate(taps):
        if tp: arrow(k, y + 360, tp)
    return max(ends)
N = "<b>New:</b> "
R1 = [("a", "f3-1a", "Today: a draft is open", "now", "Open · 1: Draft on the Plate, Skyr &amp; Oats, <b>Finish it ›</b>. The word says what I do, and it leads to the Plate."),
  ("b", "f3-1b", "Today: the lunch is eaten", "now", "A blue note: Eaten 18:00 · Skyr &amp; Oats · Chef Mealan asks how it carried you in 30 min. Its button says <b>Go on ›</b>. The lunch is done; the word does not say what goes on."),
  ("c", "f3-1c", "After Go on ›", "now", "The page jumps 1,002 px down. Under the meal a question opened: How did it carry you? with three answers. Under it: Your answer closes the cook. Nothing was cooked. The button How was it? › beside it is another question, about taste.")]
R2 = [("a", "f3-1a", "Today: a draft is open", "same", "Finish it › stays. It says what I do."),
  ("b", "f3-2b", "The note says Answer ›", "new", N + "the button names what it leads to: Chef Mealan asks, I answer. Go on › stays only on a cook that is under way, where something does go on."),
  ("c", "f3-2c", "After Answer ›", "new", N + "the question opens where it does today. The line under it speaks of the note, not of a cook: Your answer closes the note above. The meal keeps it.")]
R3 = [("a", "f3-1a", "Today: a draft is open", "same", "Finish it › stays."),
  ("b", "f3-3b", "The note holds the answers", "new", N + "the note asks How did it carry you? and carries the three answers. One tap answers, the page does not move, and the note goes. No button, so no word to find. ✕ still closes it with no answer.")]
TH = 'style="text-align:left;padding:3px 6px;border-bottom:1px solid #c9d3e6"'
TD = 'style="padding:3px 6px;border-bottom:1px solid #e3e8f2"'
metric = (f'<table style="border-collapse:collapse;width:100%;font-size:13px;margin-top:4px"><tr><th {TH}></th><th {TH}>As it is</th><th {TH}>Way 1</th><th {TH}>Way 2</th></tr>'
  f'<tr><td {TD}>The button says where it leads</td><td {TD}><b>no</b></td><td {TD}><b>yes</b></td><td {TD}>no button</td></tr>'
  f'<tr><td {TD}>Taps to answer</td><td {TD}><b>2</b></td><td {TD}><b>2</b></td><td {TD}><b>1</b></td></tr>'
  f'<tr><td {TD}>The page jumps</td><td {TD}><b>1,002 px</b></td><td {TD}><b>1,002 px</b></td><td {TD}><b>0</b></td></tr></table>')
card = [("What this is", "A finding from Navigator scenario 1, with its metric and two ways to resolve it, drawn for your look. Not a ticket yet: the build chat opens one on your word."),
  ("How to read this board", "<b>As a prototype, left to right; each arrow is a tap.</b> Top row: the flow as it is in 0.4.2. Under it the two new flows, each whole. A blue outline marks what is new. The lunch in every screen: Skyr &amp; Oats."),
  ("Builds on the product model", "docs/product-model.md, R9: only eaten waits for a tap; a draft with foods shows a line on Today. No line changes."),
  ("1. The finding", ""),
  ("F3", "On the way from a draft to an eaten lunch Today shows two buttons for going on. Finish it › on the draft says what I do. Go on › on the note after the meal does not: it jumps down the page to a question from Chef Mealan."),
  ("Kind", "Did not find it or did not understand it."),
  ("What I found on the way", "Go on › opens How did it carry you? (how I feel after the meal). The meal's own button How was it? › opens another question, on the meal's page (how much I ate, taste, words, photo). Two questions after one meal; F3 leaves both as they are."),
  ("In Coach Milan's words", "6 December 2026, 12:09: Let's fix findings one by one, as they show up in the process. Every finding should have its own UX metric. 7 December, 09:11: Yes, to drawing F3."),
  ("2. The metric", ""),
  ("A button says where it leads; taps to answer", metric + '<div style="margin-top:6px"><b>Target: every button in this flow says where it leads, and the answer is one tap.</b> A walkthrough counts the taps and the jump.</div>'),
  ("3. The two ways", ""),
  ("F3.2 A word", "Go on › becomes Answer › on the note after a meal. The line under the question speaks of the note. Small: two lines of words."),
  ("F3.3 The note holds the answers", "The question and its three answers stand in the note. One tap, no jump. The question under the meal stays for an answer given later."),
  ("Claude's view", "F3.3 reaches the target; F3.2 only names the detour. If both are built, F3.2's words are still needed where the question stands under the meal."),
  ("Still to decide", "1. After 30 minutes the note asks again, as today, or the answers stand in the note from the start (drawn so).<br>2. Go on › stays on a cook that is under way (drawn so).<br>3. The ✕ of the note reads End the cook to a screen reader; with no cook it should read Close."),
  ("Not shown by the pictures", "The note after the answer is given: it goes, as today.")]
n0 = len(B.html); storyCard(B, 30, ID, "Go on › does not say where it leads", card, 540); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
y = 30; band(y, f"The app as it is, {VER}: from a draft to the question after the meal"); y += 64
y = row(y, 1, "Finish it ›, then Go on ›", "2 taps to answer, a jump of 1,002 px", R1, ["Finish it ›,<br>Eat it ›,<br>I ate it ›", "I tap<br>Go on ›"]) + 70
band(y, "New, way 1: the button says where it leads"); y += 64
y = row(y, 2, "Answer ›", "2 taps to answer, the same jump", R2, ["Finish it ›,<br>Eat it ›,<br>I ate it ›", "I tap<br>Answer ›"]) + 70
band(y, "New, way 2: the note holds the answers"); y += 64
yB = row(y, 3, "Answer in the note", "1 tap, no jump", R3, ["Finish it ›,<br>Eat it ›,<br>I ate it ›"])
LEGEND = ('<div style="display:flex;gap:14px;align-items:center;font-size:13px;font-weight:700;flex-wrap:wrap">' + "".join(f'<span style="background:{CH[k][0]};color:#fff;border-radius:999px;padding:2px 10px">{CH[k][1]}</span>' for k in ("now", "same", "new"))
  + '<span style="color:#172742">Left: the finding and its metric. Right: the flow as it is, then each new flow whole, with a blue outline and a yellow note for what is new. Drawn in English.</span></div>')
W = X(3) - G + 40; Hc = max(yB, int(os.environ.get("CARD_H", "0")) + 60) + 40
board(FILE, "F3 Go on › does not say where it leads: the finding, its metric and two ways", f"Drawn 7 December 2026 by the Navigator chat, for Coach Milan's look. Pictures from the real app, main {VER}; the new flows are drawn into the real Today. A finding of Navigator scenario 1 (board DT362 Navigator, this page).", B, W, Hc, None)
print("W", W, "Hc", Hc, "H", min(8000, Hc + 230))
