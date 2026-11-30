# Board DT360 (30 November 2026; Coach Milan 07:41: draw all new ones so I can see). The Owner page in main on top, new below.
# Pictures from shotDT360.cjs. Heights of the card and the agreement block from measure202.cjs (BOARDS_OUT, heightsDT360.json).
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
s13 = open(f"{HERE}/genDT313.py").read(); exec(s13[s13.index("def gwt"):s13.index("def parts")])
SX = 400; PW = 390; G = 90
ID = "DT360"; FILE = "Stories312.dc.html"; AFTER = "Stories311.dc.html"; MAIN = "0.3.207"
t = json.load(open(f"{HERE}/ticket{ID}.json")); o = t["opportunity"]
HT = json.load(open(f"{HERE}/heightsDT360.json")).get(ID, {}) if os.path.exists(f"{HERE}/heightsDT360.json") else {}
ASSETS = json.load(open(f"{HERE}/assetsDT360.json")) if os.path.exists(f"{HERE}/assetsDT360.json") else {}
CHIP = {**CHIP, "draft": (CHIP["draft"][0], CHIP["draft"][1], f"In main, {MAIN}")}
def pic(name, w, border):
    im = Image.open(f"{R}/{name}.png").convert("RGB"); h = round(im.size[1] * w / im.size[0])
    os.makedirs(f"{R}/web", exist_ok=True); im.save(f"{R}/web/{name}.webp", "WEBP", quality=72)
    srcu = ASSETS.get(name) or "data:image/webp;base64," + base64.b64encode(open(f"{R}/web/{name}.webp", "rb").read()).decode()
    return h, f'<img src="{srcu}" style="width:{w}px;height:{h}px;border-radius:12px;border:2px solid {border};display:block">'
def shot(x, y, name, w, title, status, note):
    bg, fg, label = CHIP[status]; h, im = pic(name, w, "#2a72d9" if status == "changed" else "#d1dcf0")
    B.html.append(f'<div style="position:absolute;left:{x}px;top:{y}px;width:{w}px">'
      f'<div style="font-size:18px;font-weight:900;color:#123a7a">{title}</div>'
      f'<div style="display:inline-block;margin-top:6px;padding:3px 10px;border-radius:999px;background:{bg};color:{fg};font-size:12.5px;font-weight:800">{label}</div>'
      f'<div style="margin-top:6px;font-size:13.5px;line-height:1.4;color:#3d4a63;background:#fff8d6;border-radius:8px;padding:6px 8px;height:92px;box-sizing:border-box;overflow:hidden">{note}</div>'
      f'<div style="margin-top:8px">{im}</div></div>')
    return y + 170 + h
B = Board(); X = lambda i: SX + i * (PW + G)
def label(x, y, text, sub, wd):
    B.html.append(f'<div style="position:absolute;left:{x}px;top:{y}px;width:{wd}px;border-bottom:3px solid #123a7a;padding-bottom:6px"><span style="font-size:26px;font-weight:900;color:#123a7a">{text}</span><span style="font-size:15px;color:#3d4a63;margin-left:12px">{sub}</span></div>')
def arrow(x, y, tap):
    B.html.append(f'<div style="position:absolute;left:{x}px;top:{y}px;width:{G}px;text-align:center;font-size:40px;font-weight:900;color:#2a72d9">→</div>')
    B.html.append(f'<div style="position:absolute;left:{x}px;top:{y + 45}px;width:{G}px;text-align:center;font-size:12.5px;font-weight:800;color:#2a72d9">{tap}</div>')
def row(x0, y, n, screens, taps):
    r = [shot(x0 + i * (PW + G), y, f"60-{n}{c}", PW, f"{ID}.{n}{c} {ttl}", s, nt) for i, (c, ttl, s, nt) in enumerate(screens)]
    for i, tp in enumerate(taps):
        if tp: arrow(x0 + i * (PW + G) + PW, y + 260, tp)
    return max(r)
span = lambda n: n * PW + (n - 1) * G
R1 = [("a", "The Owner page, an alarm open", "draft", "Health is a card with its own button, Open Health ›. The other seven entries are rows with an arrow."),
  ("b", "Health", "draft", "The alarm, Close alarm, and the critical log under it."),
  ("c", "The Owner page, nothing open", "draft", "The same card, calm: No open alarms, and still the button.")]
T1 = ["I tap<br>Open<br>Health ›", ""]
R2 = [("a", "The Owner page, an alarm open", "changed", "<b>New:</b> Health is the first row, no button. Share is the QR icon beside the title; its row is gone. Under the rows: Links, with one row Translations."),
  ("b", "Health", "same", "No change. It opens with a tap anywhere on the row."),
  ("c", "The Owner page, nothing open", "changed", "<b>New:</b> the row is calm: no red, no number, No open alarms. The icon and Links as in DT360.2a."),
  ("d", "Translations", "changed", "<b>New page:</b> one row per language. English is the source and has no table. Srpski and Deutsch open their tables in a new tab.")]
T2 = ["I tap<br>the row<br>Health", "", "I tap<br>Trans-<br>lations"]
how = ("DT360.1: the Owner page as in main, 0.3.207, with an alarm open and with none. DT360.2 new: the same page with Health as a row, Share as an icon and the group Links, then the new page Translations.")
words = ("30 November 2026, 07:39: We could add in Menu Admin also translation services. Is there anything else we have as the tool that could be valuable to have shortcut? Regarding Health block. That is the only block with additional cta. Do we need it or simple > like on other cards would serve the same experience? 07:41: Draw all new ones so I can see. 07:56: A page grew a lot. It is ok for now but that will also require some grouping. Share: I would use the qr code icon as the cta, on top right side in line with title Owner. Translations: that can be one line and then from there single language bar. Today two languages but soon more.")
parts = [("Ticket", f"{ID}. This board is the ticket: everything about it is here. On the canvas page Kanban it is one short card with the label Board: {ID}, canvas Page 6."),
  ("How to read this board", f"<b>As a prototype, left to right; each arrow is a tap.</b> {how}"),
  ("1. The request", ""), ("Opportunity, why we act", f'<b>Where it comes from:</b> {o["from"]}<br><b>The job:</b> {o["job"]}<br><b>What stood in the way:</b> {o["kind"]}<br><b>Why now:</b> {o["why_now"]}'),
  ("Problem", t["problem"]), ("Story", t["story"]), ("In Coach Milan's words", words),
  ("2. The solution and the decision", ""), ("Now", t["now"]), ("Proposed", t["proposed"]), ("Looked at, not chosen", t["looked_at"]),
  ("Decision", t["decision"]), ("3. The agreement", "In the wide block at the bottom of this board.")]
n0 = len(B.html); storyCard(B, 30, ID, t["title"], parts, 350); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
y = 30; label(X(0), y, f"{ID}.1 In main, {MAIN}", "the Owner page", span(3)); y += 60
y = row(X(0), y, 1, R1, T1) + 70
label(X(0), y, f"{ID}.2 New", "Health as a row; Links under the rows", span(4)); y += 60
yL = row(X(0), y, 2, R2, T2) + 30; yr = 0
W = max(X(4) + 20, 2660)

y = max(yL, yr, 30 + HT.get("card", 2600)) + 80
acTable(B, y, W - 40, {**t, "rel": "Proposed; not agreed until Coach Milan says Go"})
Hc = y + HT.get("ac", 1300) + 40
board(FILE, t["boardTitle"], f"Drawn 30 November 2026 for Coach Milan's Go. Ticket {ID}, Kanban column Now. Pictures from the real app: before on main, {MAIN}; new drawn into the real page. Nothing in the app is changed yet.", B, W, Hc, AFTER)
out = os.environ.get("BOARDS_OUT", "/home/claude/boards/out360.json"); d = {}
d[ID] = {"file": FILE, "w": W, "h": min(8000, Hc + 230), "inner": B.render(W, Hc)}; json.dump(d, open(out, "w")); print(ID, W, Hc + 230)
