# Boards B173, B174, B175 (29 November 2026; Coach Milan after his look at 0.3.201: yes, draw the three parts). Main on top, new below.
# Pictures from shot202.cjs. BOARD=B173 (or B174, B175) makes one board.
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
s13 = open(f"{HERE}/genDT313.py").read(); exec(s13[s13.index("def gwt"):s13.index("def parts")])
SX = 400; PW = 270 if os.environ.get("BOARD") == "B174" else 390; G = 90
ID = os.environ.get("BOARD", "B173"); NUM = {"B173": "73", "B174": "74", "B175": "75", "B176": "76", "B178": "78", "B179": "79", "DT358": "58", "DT359": "59"}[ID]
FILE = {"B173": "Stories303.dc.html", "B174": "Stories304.dc.html", "B175": "Stories305.dc.html", "B176": "Stories306.dc.html", "B178": "Stories307.dc.html", "B179": "Stories308.dc.html", "DT358": "Stories309.dc.html", "DT359": "Stories310.dc.html"}[ID]
AFTER = {"B173": "ProtoDT312.dc.html", "B174": "Stories303.dc.html", "B175": "Stories304.dc.html", "B176": "Stories305.dc.html", "B178": "Stories306.dc.html", "B179": "Stories307.dc.html", "DT358": "Stories308.dc.html", "DT359": "Stories309.dc.html"}[ID]
t = json.load(open(f"{HERE}/ticket{ID}.json")); o = t["opportunity"]
HT = json.load(open(f"{HERE}/heights202.json")).get(ID, {}) if os.path.exists(f"{HERE}/heights202.json") else {}
ASSETS = json.load(open(f"{HERE}/assets202.json")) if os.path.exists(f"{HERE}/assets202.json") else {}
CHIP = {**CHIP, "draft": (CHIP["draft"][0], CHIP["draft"][1], "In main, 0.3.208" if ID in ("B174", "B176") else "In main, 0.3.204" if ID == "DT359" else "In main, 0.3.203" if ID == "DT358" else "In main, 0.3.202" if ID == "B179" else "In main, 0.3.201")}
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
def label(y, text, sub, n):
    B.html.append(f'<div style="position:absolute;left:{X(0)}px;top:{y}px;width:{n * PW + (n - 1) * G}px;border-bottom:3px solid #123a7a;padding-bottom:6px"><span style="font-size:26px;font-weight:900;color:#123a7a">{text}</span><span style="font-size:15px;color:#3d4a63;margin-left:12px">{sub}</span></div>')
def arrow(x, y, tap):
    B.html.append(f'<div style="position:absolute;left:{x}px;top:{y}px;width:{G}px;text-align:center;font-size:40px;font-weight:900;color:#2a72d9">→</div>')
    B.html.append(f'<div style="position:absolute;left:{x}px;top:{y + 45}px;width:{G}px;text-align:center;font-size:12.5px;font-weight:800;color:#2a72d9">{tap}</div>')
def row(y, n, screens, taps):
    r = [shot(X(i), y, f"{NUM}-{n}{c}", PW, f"{ID}.{n}{c} {ttl}", s, nt) for i, (c, ttl, s, nt) in enumerate(screens)]
    for i, tp in enumerate(taps):
        if tp: arrow(X(i) + PW, y + 260, tp)
    return max(r)
if ID == "B173":
    ttl = ["Get it ready", "Step 1", "Step 2", "Step 3", "The cook's last screen"]; taps = ["I tap<br>Step 1 ›", "I tap Next ›<br>to step 2", "I tap Next ›<br>to step 3", "I tap<br>Done ✓"]
    sub = "a recipe's page, Start cooking: the phone's screen, 390 by 760"
    old = ["The row is under the list: 474 px from the top.", "The row moved down to 522 px: step 1 is a long card.", "The row jumped up to 388 px. My thumb is where it was.", "388 px again, but Next is now Done ✓, right over the Ask field of the step before.", "No row here: the photo, the question, Cooked ›."]
    new = ["<b>New:</b> the row is pinned at the bottom, 679 px from the top, on a band in the page's colour.", "<b>New:</b> the same place. The page scrolls behind the row.", "<b>New:</b> the same place.", "<b>New:</b> the same place; Done ✓ where Next › was.", "No change: no row, Cooked › stays in its card."]
    R1 = [(c, ttl[i], "draft", old[i]) for i, c in enumerate("abcde")]; R2 = [(c, ttl[i], "same" if c == "e" else "changed", new[i]) for i, c in enumerate("abcde")]
    how = "Lazy Burek from its recipe's page, Start cooking, buttons only. Each picture is the phone's screen as it is, not a tall picture: where the row sits on the screen is the point. The blue outline is the row."
    words = "29 November 2026, on Preview: Floating button Start cooking is there. Transition to Step 3 from Step 2 we have a jump of the button due to block design. Then: Yes (draw the three parts)."
elif ID == "B174":
    ttl = ["Lazy Burek's page", "The Plate, for lunch", "The cook's last screen", "Today: lunch's card", "Today, after I ate it"]; taps = ["I tap Put it<br>on the Plate,<br>pick Lunch", "I tap Start<br>cooking ›,<br>cook", "I tap<br>Cooked ›", "I tap<br>I ate it ›"]
    sub = "a recipe with a photo, cooked for today's lunch"
    old = ["The recipe's page, down to its photos. Lazy Burek has a photo of its own: the cover.", "Meal and day: Lunch, today. Start cooking › at the end.", "The cook's last screen. Photo of your meal is where my own photo would go; I take none. Cooked ›, outlined.", "The card has no picture: the name, Cooked, ready to eat, I ate it ›.", "Logged: the meal's card has the recipe's cover photo."]
    new = ["No change. This cover photo is the one that shows on B174.2d.", "No change.", "No change. I take no photo of my meal, so the card falls back to the recipe's.", "<b>New:</b> the recipe's cover photo, 56 px, left of the name, as on a planned meal's card. My own photo of the meal comes first when I took one.", "No change."]
    R1 = [(c, ttl[i], "draft", old[i]) for i, c in enumerate("abcde")]; R2 = [(c, ttl[i], "changed" if c == "d" else "same", new[i]) for i, c in enumerate("abcde")]
    how = "Lazy Burek with a photo of its own, put on the Plate for today's lunch, cooked, eaten. Tall pictures of whole screens; the recipe's page is drawn down to its photos, so the photo is seen where it comes from; d shows Today's block for the next meal. The photo is a test picture of a plate."
    words = "29 November 2026, on Preview: On Today, there is no photo on the card Lunch I just cooked for. I know, I didn't add my photo but there was the one from the recipe. Then: Yes (draw the three parts). 30 November 08:12: How did the photo show up on 2d but was not somewhere in the previous screens and steps displayed or added? Especially on 2c."
elif ID == "DT359":
    ttl = ["Lazy Burek's page", "The card before the delete", "Recipes, after the delete", "The Menu", "The bin", "Recipes, after Restore"]
    taps = ["I tap<br>Delete<br>recipe", "I tap<br>Delete<br>recipe", "I tap Open<br>the bin ›, or<br>open the Menu", "I tap<br>Bin", "I tap<br>Restore"]
    sub = "a recipe deleted by hand"
    R1 = [("a", ttl[0], "draft", "Delete recipe, at the end of the recipe's page."), ("b", ttl[1], "draft", "What goes with it and what stays. Its buttons, Delete recipe and Cancel, are below."), ("c", ttl[2], "draft", "Lazy Burek is deleted. From here there is no way back.")]
    R2 = [("a", ttl[0], "same", "No change."), ("b", ttl[1], "changed", "<b>New:</b> one more line: for 30 days it can be brought back."), ("c", ttl[2], "changed", "<b>New:</b> the line says it is in the bin for 30 days, with a link, Open the bin ›."), ("d", ttl[3], "changed", "<b>New:</b> a row Bin, with its count. It shows only when something is in it."), ("e", ttl[4], "changed", "<b>New page:</b> the bin. Each item has Restore and Delete for good. Under the list, Empty the bin: everything for good, after one question."), ("f", ttl[5], "changed", "<b>New:</b> the recipe is back as it was, on every phone of the account.")]
    how = "DT359.1 as in main, 0.3.204: the delete, which ends there. DT359.2 new: the same delete, then the way back. The new screens are drawn into the real pages. The phone's screen, 390 by 900 and 390 by 760."
    words = "29 November 2026, 13:37: Then long term solution for such cases. Protection. 14:29: Yes. 30 days sounds reasonable. 20:57: I already switched it on (point-in-time recovery). 20:58: Yes (draw DT359). 21:06: So it is like a Bin / Trash folder that is not emptied and waiting for 30 days. 21:07: What is more appropriate for the kitchen? And yes, we need Delete all or say Empty."
elif ID == "DT358":
    ttl = ["The app opens on a copy with one meal it cannot read"]; taps = []
    sub = "one stored meal fails the check when the app opens"
    R1 = [("a", ttl[0], "draft", "The whole copy is refused: a red message for 4 seconds, and the app starts from empty. Shown with no account; with one, part of the data comes back (B178, B179).")]
    R2 = [("a", ttl[0], "changed", "<b>New, drawn:</b> only that meal is set aside. Everything else is here. One card says so in plain words. No red message.")]
    how = "One screen: Today, right after the app opens. DT358.1a is the real app on main with one stored meal changed so the check fails. DT358.2a is drawn into the real page. Most of this ticket is not on a screen: read the agreement block."
    words = "29 November 2026, 13:37: Fix first. Then long term solution for such cases. Protection. This is not acceptable to have this situation ever again. 14:29: Yes. 30 days sounds reasonable."
elif ID == "B179":
    ttl = ["Recipes", "Menu, Foods"]; taps = [""]
    sub = "the phone after the red message of 0.3.201, signed in; the account holds everything"
    R1 = [("a", ttl[0], "draft", "Nothing here yet. The account has the recipes; the phone does not take them."), ("b", ttl[1], "draft", "0 in your foods, and the offer to add starter foods.")]
    R2 = [("a", ttl[0], "changed", "<b>New:</b> at the next open the recipes come from the account again, by themselves. Their photos come back once the deleted files are restored in the Cloud console."), ("b", ttl[1], "changed", "<b>New:</b> the foods too. From now on no photo is deleted because a record went missing.")]
    how = "Two pages, no flow between them, so no arrow. A local run has no account: B179.1 is a phone with no recipes and no foods, B179.2 the same phone with them. What is new happens when the app opens, not on a screen."
    words = "29 November 2026, 13:18: Recipes are gone :( 13:22, from an incognito tab: Yes. Recipes but without photos, and Foods in the Menu are there. 13:26: Photos on the Recipes page in Incognito are still not there."
elif ID == "B178":
    ttl = ["Today: the cooked meal", "Today, after I ate it", "The app opened again", "A few seconds later"]; taps = ["I tap<br>I ate it ›", "I close the<br>app and<br>open it", "I wait"]
    sub = "Lazy Burek cooked for lunch, logged, then the app closed and opened; a run with no account"
    R1 = [("a", ttl[0], "draft", "Cooked, ready to eat, I ate it ›."), ("b", ttl[1], "draft", "Logged in lunch, with How was it? ›. The meal is stored without the field for how it tasted."), ("c", ttl[2], "draft", "The red message: Stored pilot data could not be read. The day is empty."), ("d", ttl[3], "draft", "The message is gone, the day stays empty. With an account the data comes back, and the message returns at the next open.")]
    R2 = [("a", ttl[0], "same", "No change."), ("b", ttl[1], "same", "No change on screen. The meal is stored complete."), ("c", ttl[2], "changed", "<b>New:</b> no red message. The day counts the lunch: 549 kcal."), ("d", ttl[3], "changed", "<b>New:</b> the meal is there, with How was it? ›.")]
    how = "The phone's screen, 390 by 1100. No blue outline in the new row: what is new is that the red message and the empty day do not come."
    words = "29 November 2026, 11:16: C. Bug. 11:34: There was also an error message when I opened Chrome. That showed up as well when I closed and opened the page. 11:49: check the file and let me know how to fix the bug."
elif ID == "B176":
    ttl = ["Today: the cooked meal", "Today: the logged meal", "How was it?", "The count, opened"]; taps = ["I tap<br>I ate it ›", "I tap How<br>was it? ›", "I tap<br>Change"]
    sub = "the whole Lazy Burek, 4 portions, cooked for lunch; a phone 360 wide"
    R1 = [("a", ttl[0], "draft", "Cooked, ready to eat. I ate it › logs one portion at once."), ("b", ttl[1], "draft", "The logged meal's card, with How was it? ›."), ("c", ttl[2], "draft", "Two counters. The first is broken: 4, portions and + fall onto a second line.")]
    R2 = [("a", ttl[0], "same", "No change in this ticket. The photo on the card is B174."), ("b", ttl[1], "same", "No change."), ("c", ttl[2], "changed", "<b>New:</b> one question, the heading. One counter with its label, I ate. Under it one line: of 4 portions made · Change. Chef Mealan's sentence is gone."), ("d", ttl[3], "changed", "<b>New:</b> Change opens the second counter in the line's place, with its own label, The recipe made, on a line of its own.")]
    how = "The whole Lazy Burek on the Plate for today's lunch, cooked, eaten, then How was it? ›. Pictures of the card or the page's block, on a phone 360 wide."
    words = "29 November 2026, 10:50, on Preview, scenario B: Number of portions are two for the same job. And design is broken. 30 November 08:12: Not 4? Count what it made. Is this related to Chef Mealan's conclusion and statement? It is kind of off from the context with such position. 09:01: It is a mess now. Question is doubled and selection is not clear what will that resolve. One segment is made another is eaten. 09:03: Yes (one question, I ate, of 4 portions made, Change)."
else:
    ttl = ["What should I eat now?", "I cooked a big batch", "Make a recipe fit my target", "Cook hands free", "A recipe's mark, On paper", "Under Put it on the Plate"]; taps = ["", "", "", "", "", ""]
    sub = "Menu, How to, each situation's page; then two lines on a recipe's page"
    old = ["Step 4: Prepare it › is gone.", "Steps 1 to 4: Change it first, Prepare it ›, Cooked. Next: Eat › and the Eat page are gone.", "Steps 1 and 4: Change it first and Prepare it › are gone.", "Step 5: Cooked. Next: Eat › is gone.", "To the end of Eat: the Eat page is gone.", "Then Make: the Make page is gone."]
    new = ["<b>New:</b> 4. Tap Fit to my target, then Start cooking ›.", "<b>New:</b> steps 1 to 4, as the app goes since 0.3.201: Cooked ›, I ate it › on Today, How was it? ›.", "<b>New:</b> 1. Put it on the Plate. 4. Tap Start cooking ›.", "<b>New:</b> 5. At the end, tap Cooked ›. The video still shows the old button.", "<b>New:</b> Cook it once, tap I ate it, and it says From the kitchen.", "<b>New:</b> Then Start cooking."]
    R1 = [(c, ttl[i], "draft", old[i]) for i, c in enumerate("abcdef")]; R2 = [(c, ttl[i], "changed", new[i]) for i, c in enumerate("abcdef")]
    how = "Not one flow: six places where words changed, each a screen of its own, so no arrows between them. a to d open from Menu, How to; e and f are on the page of a recipe not cooked yet. The blue outline marks the lines that change. Drawn in English; Srpski and German come with the build."
    words = "29 November 2026: Also test scenarios for Beta testers visible on the profile. Then: Yes (draw the three parts)."
n = max(len(R1), len(R2)); W = SX + n * PW + (n - 1) * G + 40
if ID == "DT358": W = 1700
parts = [("Ticket", f"{ID}. This board is the ticket: everything about it is here. On the canvas page Kanban it is one short card with the label Board: {ID}, canvas Page 6."),
  ("How to read this board", f"<b>As a prototype, left to right; each arrow is a tap.</b> {ID}.1 as in main; {ID}.2 new, the whole flow again. {how}"),
  ("1. The request", ""), ("Opportunity, why we act", f'<b>Where it comes from:</b> {o["from"]}<br><b>The job:</b> {o["job"]}<br><b>What stood in the way:</b> {o["kind"]}<br><b>Why now:</b> {o["why_now"]}'),
  ("Problem", t["problem"]), ("Story", t["story"]), ("In Coach Milan's words", words),
  ("2. The solution and the decision", ""), ("Now", t["now"]), ("Proposed", t["proposed"]), ("Looked at, not chosen", t["looked_at"]),
  ("Decision", t["decision"]), ("3. The agreement", "In the wide block at the bottom of this board.")]
n0 = len(B.html); storyCard(B, 30, ID, t["title"], parts, 350); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
y = 30; label(y, f"{ID}.1 In main, " + ("0.3.208" if ID in ("B174", "B176") else "0.3.204" if ID == "DT359" else "0.3.203" if ID == "DT358" else "0.3.202" if ID == "B179" else "0.3.201"), sub, n); y += 60
y = row(y, 1, R1, taps[:len(R1) - 1]) + 70
label(y, f"{ID}.2 New", "the same flow, with the change", n); y += 60
y = row(y, 2, R2, taps[:len(R2) - 1]) + 30
y = max(y, 30 + HT.get("card", 1700)) + 80
BUILT = {"B178": ("Go 29 November 2026, 11:58; built in 0.3.202", "Go 11:58, built in 0.3.202. Ticket B178, Kanban column Done."), "B179": ("Go 29 November 2026, 13:37; built in 0.3.203", "Go 13:37, built in 0.3.203. Ticket B179, Kanban column Done."), "DT358": ("Go 29 November 2026, 15:25; built in 0.3.204", "Go 15:25, built in 0.3.204. Ticket DT358, Kanban column Done."), "DT359": ("Go 29 November 2026, evening; built in 0.3.205", "Go the same evening, built in 0.3.205. Ticket DT359, Kanban column Done.")}
acTable(B, y, W - 40, {**t, "rel": BUILT[ID][0] if ID in BUILT else "Proposed; not agreed until Coach Milan says Go"})
Hc = y + HT.get("ac", 900) + 40
board(FILE, t["boardTitle"], (f"Drawn 29 November 2026; {BUILT[ID][1]}" if ID in BUILT else (f"Drawn 29 November 2026, redrawn 30 November, for Coach Milan's Go. Ticket {ID}, Kanban column Now." if ID in ("B174", "B176") else f"Drawn 29 November 2026 for Coach Milan's Go. Ticket {ID}, Kanban column Now.")) + f" Pictures from the real app: before on main; new on a scratch build of main with the change" + (", here drawn into the real page" if ID in ("B174", "B176") else "") + ". " + ("" if ID in BUILT else "Nothing in the app is changed yet."), B, W, Hc, AFTER)
out = os.environ.get("BOARDS_OUT", "/home/claude/boards/out202.json"); d = json.load(open(out)) if os.path.exists(out) else {}
d[ID] = {"file": FILE, "w": W, "h": min(8000, Hc + 230), "inner": B.render(W, Hc)}; json.dump(d, open(out, "w")); print(ID, W, Hc + 230)
