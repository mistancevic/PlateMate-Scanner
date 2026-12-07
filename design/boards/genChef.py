# Chef, the hub in the middle of the bottom menu, and the Plate as the meal builder it opens (Navigator chat, 7 December 2026).
# Drawn into the real pages of 0.4.2. Every picture is the phone's screen, 390 x 844. Pictures from shotChef.cjs.
# Not a ticket: the build chat opens them on Coach Milan's word.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
src = open(f"{HERE}/genDT308d.py").read(); exec(src[:src.index("\nstart(4)")])
R = os.environ.get("BOARDS_SHOTS", "/home/claude/boards/chef")
ASSETS = json.load(open(f"{HERE}/assetsChef.json")); LOCAL = os.environ.get("LOCAL_PICS"); SIZES = json.load(open(f"{R}/sizes.json"))
ID = "P5"; FILE = "NavChef.dc.html"; VER = "0.4.2"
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
R1 = [("a", "c-1", "The bottom menu, as it is", "now", "Today, Plan, Plate, Recipes, Explorer. The Plate is the middle. Chef Mealan is a round button that floats over the page."),
  ("b", "c-2", "The bottom menu with Chef", "new", N + "the middle is Chef, with the chef's hat. The Plate is no longer a tab, and the round button is gone: the chef has one place, on every screen."),
  ("c", "c-3", "Chef tapped: Chef Mealan", "new", N + "a sheet over the screen I am on. Chef Mealan, What do you want to do? Five starts, each opens its own tool: A meal, Camera, A recipe, Plan, What should I eat now?. Under them I can ask in my own words, and Show me how leads to the Navigator.")]
R2 = [("a", "c-3", "Chef Mealan", "new", "The same sheet. I tap A meal."),
  ("b", "k-a", "The Plate opens, empty", "new", N + "the Plate is the meal builder and nothing else. Meal and day on top, as today. Then the empty plate with its grey PD card, then Pick foods. No tiles for other tools: they are the Chef's starts. <b>Save</b> is in the top bar, beside Draft, waiting for a food. Nothing is pinned at the bottom."),
  ("c", "k-b", "Two foods", "new", "The grey card filled in its place, at full size. The plate has a name. " + N + "Save is ready."),
  ("d", "k-c", "The pencil: a sheet", "new", N + "the days and the meals come up as a sheet, and nothing else is in it. My foods do not move."),
  ("e", "k-d", "Lunch tapped: set", "new", "The sheet closed by itself. Meal and day says Lunch, Sunday, 15 November, 13:45. The top bar says Draft, with Save."),
  ("f", "p-1e", "Save: Today", "same", "Save puts the plate into Lunch and I land on Today. Drawn as counted (M5, your word). This picture is 0.4.2: its menu still shows Plate and the round button, and the blue note is finding F3.")]
R3 = [("a", "c-4", "A plate left open", "new", N + "when a plate is open, the Chef's first line is Go on, with its name. One tap and I am back on it, from any screen.")]
TH = 'style="text-align:left;padding:3px 6px;border-bottom:1px solid #c9d3e6;vertical-align:top"'
TD = 'style="padding:3px 6px;border-bottom:1px solid #e3e8f2;vertical-align:top"'
parts = (f'<table style="border-collapse:collapse;width:100%;font-size:12.5px;margin-top:4px"><tr><th {TH}>Part</th><th {TH}>What it does</th></tr>'
  f'<tr><td {TD}>Starts</td><td {TD}>five ways in: A meal, Camera, A recipe, Plan, What should I eat now?</td></tr>'
  f'<tr><td {TD}>Ask</td><td {TD}>the chat with Chef Mealan, the round button of today</td></tr>'
  f'<tr><td {TD}>Go on</td><td {TD}>one line for what I left open: a draft plate, a cook under way</td></tr>'
  f'<tr><td {TD}>Show me how</td><td {TD}>How to today, the Navigator later (DT362)</td></tr></table>')
tools = (f'<table style="border-collapse:collapse;width:100%;font-size:12.5px;margin-top:4px"><tr><th {TH}>Start</th><th {TH}>Opens</th><th {TH}>Ends with</th></tr>'
  f'<tr><td {TD}>A meal</td><td {TD}>the Plate</td><td {TD}>Save</td></tr>'
  f'<tr><td {TD}>Camera</td><td {TD}>a photo of a meal, or a pack to scan</td><td {TD}>a meal on the Plate, or a food in Foods</td></tr>'
  f'<tr><td {TD}>A recipe</td><td {TD}>Recipe builder: new, from a photo, from a link</td><td {TD}>a recipe in My recipes</td></tr>'
  f'<tr><td {TD}>Plan</td><td {TD}>Plan: a meal, a day, a trip</td><td {TD}>a planned day or trip</td></tr>'
  f'<tr><td {TD}>What should I eat now?</td><td {TD}>Chef Mealan\'s suggestion</td><td {TD}>a meal on the Plate</td></tr></table>')
metric = (f'<table style="border-collapse:collapse;width:100%;font-size:13px;margin-top:4px"><tr><th {TH}>I ate this for lunch, two foods</th><th {TH}>As it is</th><th {TH}>New</th></tr>'
  f'<tr><td {TD}>Taps to an eaten lunch</td><td {TD}><b>7</b></td><td {TD}><b>7</b> with M5, 8 without</td></tr>'
  f'<tr><td {TD}>Scrolling back to something I passed</td><td {TD}><b>843 px</b></td><td {TD}><b>0</b></td></tr>'
  f'<tr><td {TD}>Words for the Plate\'s finish</td><td {TD}><b>4</b></td><td {TD}><b>1</b>: Save</td></tr>'
  f'<tr><td {TD}>Jobs the Plate serves</td><td {TD}><b>several</b></td><td {TD}><b>1</b>: the meal</td></tr>'
  f'<tr><td {TD}>Foods to add on the first screen of an empty plate</td><td {TD}><b>0</b></td><td {TD}><b>2</b></td></tr>'
  f'<tr><td {TD}>The screen taken at the bottom</td><td {TD}>the pinned button and the round button</td><td {TD}><b>nothing</b></td></tr>'
  f'<tr><td {TD}>A start for every tool, on every screen</td><td {TD}><b>no</b></td><td {TD}><b>yes</b></td></tr></table>')
card = [("What this is", "Chef: the hub where every job starts, in the middle of the bottom menu. The Plate goes back to being the meal builder. For your look. Not a ticket: the build chat opens them on your word."),
  ("In Coach Milan's words", "7 December 2026, 14:04: Do we still need to take the bottom of the screen for the meal selection and CTA? 14:08: Is Save actually correct for one case only? Because the Plate serves as a hub of different flows. Plate was perfect solution for the meal. Now maybe this hub is something else and should open different tool and flow. And then we have different job in the middle of the bottom menu? 14:14: We need name for the hub. 14:15, on Start: that is not meal nor nutrition relative. 14:16, on Chef: Yes. Better. 14:19: Chef on the button, Chef Mealan on the screen: Yes. Draw."),
  ("How to read this board", "<b>As a prototype, left to right; each arrow is a tap.</b> Every picture is the phone's screen, 390 x 844. A blue outline marks what is new. The Plate's flow as it is in 0.4.2 is row P1.1 on the board P1."),
  ("Builds on the product model", "docs/product-model.md, part 4 (the doors), R8 (no Kitchen item in the bottom menu; preparing starts from a dish), R9. It adds a word, Chef, and changes the doors (N1 to N3)."),
  ("1. The concept", ""),
  ("In one line", "I tell the chef what I want to do, and the chef hands me the right tool."),
  ("What the Chef is", "The one place where a job starts. It opens tools and holds nothing: meals stay in Today and Plan, recipes in Recipes. It is a sheet over the screen I am on, so I keep my place."),
  ("What is in it", parts),
  ("The tools it opens", tools),
  ("The name", "Chef on the button: short enough for the menu, a role everyone knows, with the hat. Chef Mealan on the sheet: the full name of who is talking. Not Kitchen: scanning a pack or planning a trip is not kitchen work."),
  ("2. The Plate, again the meal builder", ""),
  ("What stays on it", "Meal and day on top. The plate with its PD card, grey when empty, full with the first food. The foods and Pick foods. Save in the top bar, beside Draft."),
  ("What leaves it", "The three tiles (they are the Chef's starts). The round button. The pinned button at the bottom. Eat it, I ate it, Prepare it: they are on the meal's card on Today."),
  ("3. The metric", ""),
  ("The job, counted", metric + '<div style="margin-top:6px">The Chef costs one tap at the start; the scroll back and the second tap on Today go. <b>Target: one job for each tool, one word for each finish, a start for every tool on every screen.</b></div>'),
  ("4. For the product model", ""),
  ("N1. A new word: Chef", "The hub where a job starts. It opens the tools."),
  ("N2. The bottom menu", "Today, Plan, Chef, Recipes, Explorer. The Plate is a tool the Chef opens, not a tab. A draft plate shows on Today and as Go on in the Chef."),
  ("N3. The doors", "Part 4 says the Plate is the door for what I eat. With the Chef, the Chef is the door to every tool, and the Plate is the tool for a meal."),
  ("M4 and M5, from the board P4", "M4: nothing leaves the Plate before Save. M5: a plate saved into a meal that has passed is eaten, with Undo on Today."),
  ("Still to decide", "1. The five starts and their words.<br>2. The Chef as a sheet (drawn so) or as a page.<br>3. The hat is also the brand mark at the top left: two hats on one screen.<br>4. Today's own buttons (Plan the day, Log what you ate, Pick a meal for dinner) and the block of the board P3: they stay, or the Chef replaces them.<br>5. What More holds on the Plate: Fit to my target shows with a meal ahead; Group into parts, Taste and moment, the photo, Empty plate."),
  ("Not shown by the pictures", "Camera, A recipe, Plan and What should I eat now? tapped: they open what the tiles, Recipes, Plan and the round button open today. Ask and Show me how tapped.")]
n0 = len(B.html); storyCard(B, 30, ID, "Chef, the hub. The Plate, the meal builder", card, 540); B.html[n0] = B.html[n0].replace("<div style=", "<div data-card style=", 1)
y = 30; band(y, "The middle of the bottom menu: from Plate to Chef"); y += 64
y = row(y, 1, "The menu and the Chef", "as it is, then new", R1, [None, "I tap<br>Chef"]) + 70
band(y, "New: A meal opens the Plate. I ate this for lunch, two foods"); y += 64
y = row(y, 2, "The Plate, the meal builder", "it ends with Save", R2, ["I tap<br>A meal", "+ Add,<br>+ Add", "I tap the<br>pencil", "I tap<br>Lunch", "I tap<br>Save"]) + 70
band(y, "New: back to what I left open"); y += 64
yB = row(y, 3, "Go on", "from any screen", R3, [])
LEGEND = ('<div style="display:flex;gap:14px;align-items:center;font-size:13px;font-weight:700;flex-wrap:wrap">' + "".join(f'<span style="background:{CH[k][0]};color:#fff;border-radius:999px;padding:2px 10px">{CH[k][1]}</span>' for k in ("now", "same", "new"))
  + '<span style="color:#172742">Left: the concept, the Plate, the metric. Right: the flow as it is, then each new flow whole, with a blue outline and a yellow note for what is new. Drawn in English.</span></div>')
W = X(6) - G + 40; Hc = max(yB, int(os.environ.get("CARD_H", "0")) + 60) + 40
board(FILE, "P5 Chef, the hub. The Plate, the meal builder", f"Drawn 7 December 2026 by the Navigator chat, for Coach Milan's look. Pictures from the real app, main {VER}; the new flow is drawn into the real Today and the real Plate. Every picture is the phone screen, 390 x 844. A finding of Navigator scenario 1 (board DT362 Navigator, this page).", B, W, Hc, None)
print("W", W, "Hc", Hc, "H", min(8000, Hc + 230))
