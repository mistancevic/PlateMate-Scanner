# Board DT357 (29 November 2026; Coach Milan 22:58: draw it). The owner's pages in main on top, the Owner page below;
# on the right the card of DT358 on the owner's phone and on a tester's, and the Health line at Promote.
# Pictures from shotDT357.cjs. Heights of the card and the agreement block from measure202.cjs (BOARDS_OUT, heightsDT357.json).
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
s13 = open(f"{HERE}/genDT313.py").read(); exec(s13[s13.index("def gwt"):s13.index("def parts")])
SX = 400; PW = 390; G = 90
ID = "DT357"; FILE = "Stories311.dc.html"; AFTER = "Stories310.dc.html"; MAIN = "0.3.205"
t = json.load(open(f"{HERE}/ticket{ID}.json")); o = t["opportunity"]
HT = json.load(open(f"{HERE}/heightsDT357.json")).get(ID, {}) if os.path.exists(f"{HERE}/heightsDT357.json") else {}
ASSETS = json.load(open(f"{HERE}/assetsDT357.json")) if os.path.exists(f"{HERE}/assetsDT357.json") else {}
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
    r = [shot(x0 + i * (PW + G), y, f"57-{n}{c}", PW, f"{ID}.{n}{c} {ttl}", s, nt) for i, (c, ttl, s, nt) in enumerate(screens)]
    for i, tp in enumerate(taps):
        if tp: arrow(x0 + i * (PW + G) + PW, y + 260, tp)
    return max(r)
span = lambda n: n * PW + (n - 1) * G
R1 = [("a", "The Menu", "draft", "Four rows are the owner's: Admin, Share Chef Mealan, Metrics, Running costs. Dev data and Backup are not here."),
  ("b", "Admin", "draft", "From the Menu, a tap on Admin. For the superadmin."),
  ("c", "Settings", "draft", "From the Menu, a tap on Settings. Dev data is its third row, for the owner only."),
  ("d", "Dev data", "draft", "View the app as, this phone, saves to the account, photos, the version, Deploy."),
  ("e", "Metrics", "draft", "From the Menu, a tap on Metrics."),
  ("f", "Running costs", "draft", "From the Menu, a tap on Running costs."),
  ("g", "Share Chef Mealan", "draft", "From the Menu, a tap on Share Chef Mealan."),
  ("h", "Support", "draft", "From the Menu, a tap on Support. Backup and Restore are under Tools, for a coach or a phone with no account.")]
T1 = ["I tap<br>Admin", "", "I tap<br>Dev data", "", "", "", ""]
R2 = [("a", "The Menu", "changed", "<b>New:</b> one row, Owner, only for me, with the number of open alarms. Admin, Share Chef Mealan, Metrics and Running costs are not rows here any more."),
  ("b", "Owner", "changed", "<b>New page.</b> Health first: red while an alarm is open, its number on the right. Then my tools, each a row, Deploy too. Support tools opens Support."),
  ("c", "Health", "changed", "<b>New page.</b> Open alarms, each with Close alarm. Under them the critical log. The two cases of 29 November as examples."),
  ("d", "Health, all closed", "changed", "<b>New:</b> no open alarms. The log keeps both lines, with when I closed them. The Menu's row then shows no number."),
  ("e", "Admin", "same", "No change to the page. From Owner, a tap on Admin; Back says Owner."),
  ("f", "Dev data", "changed", "<b>Moved:</b> Deploy is gone from Dev data. The rest is as it is. Back says Owner. The yellow note is on the board only."),
  ("g", "Metrics", "same", "No change to the page. From Owner; Back says Owner."),
  ("h", "Running costs", "same", "No change to the page. From Owner; Back says Owner."),
  ("i", "Share Chef Mealan", "same", "No change to the page. From Owner; Back says Owner."),
  ("j", "Support", "same", "No change. From Owner, Support tools, or from the Menu as now."),
  ("k", "Settings", "changed", "<b>Moved:</b> Dev data is gone from Settings. The yellow note is on the board only."),
  ("l", "Deploy", "changed", "<b>New page</b>, from Owner, a tap on Deploy: the block that was last in Dev data, with the same three rows. Back says Owner.")]
T2 = ["I tap<br>Owner", "I tap<br>Open<br>Health ›", "I tap Close<br>alarm on<br>both", "", "", "", "", "", "", "", ""]
R3 = [("a", "Today, on my phone", "draft", "DT358's card: one meal was set aside. The owner sees what a tester sees, and nothing reaches Health, which does not exist.")]
R4 = [("a", "Today, on my phone", "changed", "<b>New:</b> the link Open the log ›, on the owner's own phone only."),
  ("b", "Health, at that entry", "changed", "<b>New:</b> Health opens with the alarm this phone reported; its line in the log is marked. Back leads to Today."),
  ("c", "Today, a tester's phone", "same", "No change: the card of 0.3.205, no link. The tester's phone reports it, and my Health shows it.")]
T4 = ["I tap Open<br>the log ›", ""]
how = ("DT357.1: the owner's pages as in main, 0.3.205, each opened from the Menu; an arrow only where one page leads to the next. DT357.2 new: the same pages under Owner, with Health. "
  "On the right: DT357.3 and DT357.4, a record set aside, on my phone and on a tester's; DT357.5, what Promote prints. Today is drawn to the end of the goal's block; the card is at the top.")
words = ("29 November 2026, 11:49: There is no Menu, Dev data, there is Settings in between. And Backup is under Support, Tools. We should consolidate Dev tools and Admin tools and Support under one umbrella. "
  "15:22: One day of waiting before Promote is too much to ask. The red alarm should stay, and be present in the tooling that we need to get together. "
  "15:24: Can we add a link to the red alarm so it opens directly the page with the error log? That link is only for my profile. 22:58: Draw it.")
parts = [("Ticket", f"{ID}. This board is the ticket: everything about it is here. On the canvas page Kanban it is one short card with the label Board: {ID}, canvas Page 6."),
  ("How to read this board", f"<b>As a prototype, left to right; each arrow is a tap.</b> {how}"),
  ("1. The request", ""), ("Opportunity, why we act", f'<b>Where it comes from:</b> {o["from"]}<br><b>The job:</b> {o["job"]}<br><b>What stood in the way:</b> {o["kind"]}<br><b>Why now:</b> {o["why_now"]}'),
  ("Problem", t["problem"]), ("Story", t["story"]), ("In Coach Milan's words", words),
  ("2. The solution and the decision", ""), ("Now", t["now"]), ("Proposed", t["proposed"]), ("Looked at, not chosen", t["looked_at"]),
  ("Decision", t["decision"]), ("3. The agreement", "In the wide block at the bottom of this board.")]
n0 = len(B.html); storyCard(B, 30, ID, t["title"], parts, 350); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
# left: the owner's pages
y = 30; label(X(0), y, f"{ID}.1 In main, {MAIN}", "the owner's pages, each from the Menu", span(len(R1))); y += 60
y = row(X(0), y, 1, R1, T1) + 70
label(X(0), y, f"{ID}.2 New", "one row, Owner; Health first; the same pages under it", span(len(R2))); y += 60
yL = row(X(0), y, 2, R2, T2) + 30
# right: the card on Today, and Promote
XR = X(len(R2)) + 60; yr = 30
label(XR, yr, f"{ID}.3 In main, {MAIN}", "a record set aside", span(3)); yr += 60
yr = row(XR, yr, 3, R3, []) + 70
label(XR, yr, f"{ID}.4 New", "the owner's card opens the log", span(3)); yr += 60
yr = row(XR, yr, 4, R4, T4) + 70
label(XR, yr, f"{ID}.5 New", "where Promote is started", span(3)); yr += 60
yr = shot(XR, yr, "57-5a", 780, f"{ID}.5a Promote on GitHub, its first step", "changed", "<b>New, drawn:</b> the lines the step prints. Not a picture of GitHub. Promote goes on either way; there is no waiting period.") + 30
W = XR + span(3) + 40
y = max(yL, yr, 30 + HT.get("card", 2600)) + 80
acTable(B, y, 2600, {**t, "rel": "Go 29 November 2026, 23:55; built in 0.3.206 (the Owner page) and 0.3.207 (Health)"})
Hc = y + HT.get("ac", 1300) + 40
board(FILE, t["boardTitle"], f"Drawn 29 November 2026; Go 23:55, built in 0.3.206 and 0.3.207. Ticket {ID}, Kanban column Done. Pictures from the real app: before on main, {MAIN}; the new pictures are still the drawing.", B, W, Hc, AFTER)
out = os.environ.get("BOARDS_OUT", "/home/claude/boards/out357.json"); d = {}
d[ID] = {"file": FILE, "w": W, "h": min(8000, Hc + 230), "inner": B.render(W, Hc)}; json.dump(d, open(out, "w")); print(ID, W, Hc + 230)
