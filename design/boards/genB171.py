# Board B171, drawn 1 December 2026 (Coach Milan: proceed as strategized). No screens: the places and the invented names.
# No real tester name goes on this board or in this file.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
s13 = open(f"{HERE}/genDT313.py").read(); exec(s13[s13.index("def gwt"):s13.index("def parts")])
ID = "B171"; FILE = "Stories317.dc.html"; AFTER = "Stories316.dc.html"; MAIN = "0.3.214"
t = json.load(open(f"{HERE}/ticket{ID}.json")); o = t["opportunity"]
HT = json.load(open(f"{HERE}/heightsB171.json")).get(ID, {}) if os.path.exists(f"{HERE}/heightsB171.json") else {}
B = Board(); SX = 400; W = 2100
how = (f"No screens: nothing in the app changes. Top right, in main, {MAIN}: the places where the repo shows a tester's name, with the number of files and of times. "
  "Below it, the new: the invented name for each real one. No real name is on this board.")
words = ("26 November 2026, 11:26: invented names, yes; in the end those can match real ones; a first name alone is not critical, but invent them. "
  "1 December 2026: B171: testers' first names in the public repo. Small, and it's a matter of trust. Then: Proceed as you had strategized.")
parts = [("Ticket", f"{ID}. This board is the ticket: everything about it is here. On the canvas page Kanban it is one short card with the label Board: {ID}, canvas Page 6."),
  ("How to read this board", how),
  ("Builds on the product model", "docs/product-model.md, version 1.5: no line changes. The repo only; the app keeps its meaning, its screens and its words."),
  ("1. The request", ""), ("Opportunity, why we act", f'<b>Where it comes from:</b> {o["from"]}<br><b>The job:</b> {o["job"]}<br><b>What stood in the way:</b> {o["kind"]}<br><b>Why now:</b> {o["why_now"]}'),
  ("Problem", t["problem"]), ("Story", t["story"]), ("In Coach Milan's words", words),
  ("2. The solution and the decision", ""), ("Now", t["now"]), ("Found while drawing", t["found"]), ("Proposed", t["proposed"]), ("Looked at, not chosen", t["looked_at"]),
  ("Decision", t["decision"]), ("3. The agreement", "In the wide block at the bottom of this board.")]
n0 = len(B.html); storyCard(B, 30, ID, t["title"], parts, 350); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
TW = W - SX - 40
th = "padding:10px 14px;text-align:left;font-size:15px;font-weight:800;color:#fff;background:#172742"
td = "padding:11px 14px;font-size:15px;line-height:1.45;color:#172742;vertical-align:top;border-bottom:1px solid #d1dcf0"
def band(y, text, new=False):
    B.html.append(f'<div style="position:absolute;left:{SX}px;top:{y}px;width:{TW}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{text}</div>')
def table(y, id_, head, cols, rows, new, note):
    border = "#2a72d9" if new else "#d1dcf0"
    chip = ('<span style="display:inline-block;padding:3px 10px;border-radius:999px;background:#2a72d9;color:#fff;font-size:12.5px;font-weight:800;margin-left:10px">New</span>' if new
      else f'<span style="display:inline-block;padding:3px 10px;border-radius:999px;background:#e8edf6;color:#3d4a63;font-size:12.5px;font-weight:800;margin-left:10px">In main, {MAIN}</span>')
    hdr = "".join(f'<th style="{th}">{h}</th>' for h in cols)
    body = "".join("<tr>" + "".join(f'<td style="{td}{";font-weight:800" if i == 0 else ""}">{c}</td>' for i, c in enumerate(r)) + "</tr>" for r in rows)
    B.html.append(f'<div data-t{id_[-1]} style="position:absolute;left:{SX}px;top:{y}px;width:{TW}px;box-sizing:border-box;border:3px solid {border};border-radius:14px;padding:14px 16px;background:#fff">'
      f'<div style="font-size:19px;font-weight:900;color:#123a7a">{id_} {head}{chip}</div>'
      f'<div style="margin-top:8px;font-size:14px;line-height:1.45;color:#3d4a63;background:#fff8d6;border-radius:8px;padding:8px 10px">{note}</div>'
      f'<table style="margin-top:10px;width:100%;border-collapse:collapse">{hdr and "<tr>" + hdr + "</tr>"}{body}</table></div>')
y = 30; band(y, f"In main, {MAIN}: where the repo shows a tester's name"); y += 64
table(y, f"{ID}.1", "The places", ["Where", "Files", "Times", "What it is"], t["places"], False,
  "Counted 1 December 2026 in every file the repo tracks, text and pictures. In all: about 2,090 times in 297 text files, and 9 pictures. The landing videos were read frame by frame: no name.")
y += HT.get("t1", 640) + 50
band(y, "New: an invented name for each real one, the same everywhere"); y += 64
table(y, f"{ID}.2", "The invented names", ["Who", "Invented name"], t["names"], True,
  "<b>New:</b> one invented name for each real one, the same in every file, so every story still reads the same. A real name never goes on a board; the list of real names stays out of the repo, as fingerprints only.")
y += HT.get("t2", 480) + 50
table(y, f"{ID}.3", "The check", [], [["What it reads", "Every file the repo tracks, word by word, and every path."], ["What it holds", "A fingerprint of each name, not the name."],
  ["When it fails", "A word or a path matches: it names the file and the line, and the unit tests fail."], ["When a tester joins", "Their name's fingerprint goes on the list the same day."]], True,
  "<b>New:</b> a unit test, so a real name cannot come back with a copied walkthrough or a new board.")
yB = y + HT.get("t3", 360)
y = max(yB, 30 + HT.get("card", 3000)) + 80
acTable(B, y, W - 40, t)
Hc = y + HT.get("ac", 1500) + 40
board(FILE, t["boardTitle"] + " (built, 0.3.215)", f"Built in 0.3.215 (merge 71ab430c3b). Go 2 December 2026, 07:45. Ticket {ID}, Kanban column Done. No screens: nothing in the app changes. Counts from main {MAIN}.", B, W, Hc, AFTER)
out = os.environ.get("BOARDS_OUT", "/home/claude/boards/outB171.json"); d = {}
d[ID] = {"file": FILE, "w": W, "h": min(8000, Hc + 230), "inner": B.render(W, Hc)}; json.dump(d, open(out, "w")); print(ID, W, Hc + 230)
