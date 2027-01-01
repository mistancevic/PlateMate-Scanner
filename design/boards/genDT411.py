# DT411, the way to 0.5.1: architecture and migration, from the model of today to the new one. 1 January 2027, on main 0.4.43.
# All numbers are measured on that day. python3 design/boards/genDT411.py <out>   prints W and H
import html, sys
W, H = 2000, int(sys.argv[2]) if len(sys.argv) > 2 else 7000
INK, DEEP, BLUE, SOFT, PALE, LINE, GREY = "#172742", "#123a7a", "#2a72d9", "#dae6fd", "#eef3fd", "#c9d8f2", "#4a5a78"
def sec(n, t, sub, body): return f'''<section style="display:flex;flex-direction:column;gap:18px">
<div style="background:{DEEP};color:#fff;border-radius:12px;padding:12px 20px"><h2 style="margin:0;font-size:26px;font-weight:900;line-height:1.25">{n}. {t}</h2><p style="margin:2px 0 0;font-size:17px;line-height:1.4;color:#dae6fd">{sub}</p></div>
{body}</section>'''
def box(t, d, kind="line", w="auto"):
    st = {"line": f"background:#fff;border:2px solid {LINE}", "new": f"background:#fff;border:3px solid {BLUE}", "soft": f"background:{SOFT};border:2px solid {SOFT}", "old": f"background:#f1f3f7;border:2px dashed #8d9ab3"}[kind]
    return f'<div style="{st};border-radius:14px;padding:14px 16px;box-sizing:border-box;width:{w};flex:1 1 0;min-width:0"><b style="display:block;font-size:19px;font-weight:800;line-height:1.3;color:{DEEP}">{t}</b><span style="display:block;font-size:16px;line-height:1.45;margin-top:3px">{d}</span></div>'
ARR = f'<div style="display:flex;align-items:center;justify-content:center;flex:0 0 36px;font-size:28px;font-weight:900;color:{BLUE}" aria-hidden="true">→</div>'
def row(*b, arrows=True, gap=12):
    out = []
    for i, x in enumerate(b):
        if i and arrows: out.append(ARR)
        out.append(x)
    return f'<div style="display:flex;gap:{gap}px;align-items:stretch">{"".join(out)}</div>'
def table(heads, rows, cols, num=()):
    th = "".join(f'<div style="padding:11px 14px;font-weight:800;text-align:{"right" if i in num else "left"}">{h}</div>' for i, h in enumerate(heads))
    tr = "".join(f'<div style="display:grid;grid-template-columns:{cols};border-top:1px solid {LINE};background:#fff">' + "".join(f'<div style="padding:11px 14px;line-height:1.42;text-align:{"right" if i in num else "left"};{"font-weight:800;color:"+DEEP if i == 0 else ""}">{c}</div>' for i, c in enumerate(r)) + "</div>" for r in rows)
    return f'<div style="border:2px solid {DEEP};border-radius:14px;overflow:hidden;font-size:16.5px"><div style="display:grid;grid-template-columns:{cols};background:{INK};color:#fff">{th}</div>{tr}</div>'
def head(t): return f'<h3 style="margin:0;font-size:20px;font-weight:900;color:{DEEP}">{t}</h3>'
def col(*b, gap=12): return f'<div style="flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:{gap}px">{"".join(b)}</div>'
def bar(name, n, mx, unit, kind=BLUE, note=""): return f'<div style="display:grid;grid-template-columns:330px 1fr 130px;gap:12px;align-items:center;font-size:16.5px"><span>{name}{f"<small style=\'display:block;font-size:14.5px;color:{GREY}\'>{note}</small>" if note else ""}</span><div style="background:{PALE};border-radius:6px;height:22px"><div style="width:{max(1.2, 100*n/mx):.1f}%;height:22px;background:{kind};border-radius:6px"></div></div><b style="text-align:right;font-weight:800">{n:,} {unit}</b></div>'

P = []
P.append(f'''<header style="display:flex;flex-direction:column;gap:14px"><h1 style="margin:0;font-size:40px;font-weight:900;line-height:1.15;color:{INK}">DT411 The way to 0.5.1: one model, one editor, a light app</h1>
<p style="margin:0;font-size:19px;line-height:1.45;max-width:1500px">Coach Milan, 1 January 2027, 19:19: Create a board as architecture and migration or transition from one model to another. It is going to be 0.5.1 at some point. This is new model and UX. Also think about files optimization. Go with the strategy and tactics to implement it.</p>
<div style="display:flex;gap:14px">{box("The strategy in one line", "First make it safe and light. Then change one flow at a time. Take the old things out only after the new version is live.", "new")}{box("The data", "Is in good shape. A meal and a recipe are one list already. Only Served has to move.", "soft")}{box("The code", "Has the same mess as the screens: two editors for one thing. This is the real work.", "soft")}{box("The app file", "5 MB, all at once, and our server does not compress it. This is the quick win.", "soft")}</div></header>''')

P.append(sec(1, "The model: from three names to one", "What a person sees. The second board, The whole picture, shows all flows and their shared parts.", f'''<div style="display:flex;gap:28px">{col(head("Today, 0.4.43"),
 row(box("Plate", "I build here. No steps.", "old"), box("Recipe builder", "I build here too. With steps.", "old"), arrows=False),
 row(box("Meal", "No steps", "old"), box("Recipe", "With steps", "old"), box("Served", "A plate I scanned", "old"), arrows=False),
 row(box("Today and Plan", "A meal with a day and a slot", "line"), arrows=False),
 f'<p style="margin:0;font-size:17px;line-height:1.45">Steps decide the name. The same dish can stand in three places, and I jump between two screens.</p>')}
{ARR}{col(head("New, 0.5.1"),
 row(box("Scan", "Decide now. Nothing is stored.", "new"), box("Recipe builder", "One page that grows: the Plate, the gallery, Steps, Plan", "new"), arrows=False),
 row(box("Recipes", "Everything I make. One kind of tile.", "new"), box("My days", "What I eat. Breakfast, Lunch, Snack, Dinner are labels of a slot.", "new"), arrows=False),
 row(box("The rule", "Recipes is what I make. My days are what I eat. A change in a day stays in that day.", "soft"), arrows=False),
 f'<p style="margin:0;font-size:17px;line-height:1.45">Scan goes to my day, or to Recipe builder. A recipe goes to my day. My day goes back to Recipe builder with Make a recipe.</p>')}</div>'''))

P.append(sec(2, "The data: where everything goes", "The stored shape does not change until 0.5.1 is live. Preview and the live app share one account, so the live app must be able to read what Preview writes (storage rule S3).", table(
 ["What people have", "Where it is stored", "In the new model", "What happens to it"], [
 ["Meal without steps", "recipes, steps empty", "A recipe", "Nothing. Only the tag goes away on the screen."],
 ["Recipe", "recipes, with steps", "A recipe", "Nothing."],
 ["Meal in Today or the Plan", "cards and plan-&lt;date&gt;", "A meal in my day", "Nothing."],
 ["A plate that is open now", "the main record, about 35 fields", "The recipe that is open", "It is in Recipes already. Its fields are read as they are, and written the old way until 0.5.1 is live."],
 ["A plate set aside, an old plate", "the main record", "A recipe in Recipes", "With foods it is in Recipes already. A plate with only a photo is not, so it becomes a recipe with that photo first. The fields go last."],
 ["Served, and I ate it", "the main record and a card", "A meal in my day", "The meal is there already. Its note and the photo of the menu go with it, they are only in Served today."],
 ["Served, and I did not eat it", "the main record", "A recipe, with its photo and estimated foods", "Moved once, after the live release, with its note and menu photo, also the plates of others. Here I correct myself: I said past meals, but I did not eat these."],
 ["Photos", "files in the account", "The same files", "Nothing. No photo is copied, changed or deleted."],
 ], "330px 400px 470px 1fr") + f'<div style="display:flex;gap:14px">{box("First we count", "Metrics gets the number of people and plates in Served. Only numbers, no names. If it is 0, the move is not needed.")}{box("A test account with everything", "One account with each row of this table in it. Every release opens it, and nothing may be missing.")}{box("The way back", "Until 0.5.1 is live and quiet, every release can go back to the one before, because the stored shape is the same.")}</div>'))

P.append(sec(3, "The code: one editor instead of two", "Measured on 0.4.43. Almost nothing is copied twice (0.07%), so the code is not bad. It is in too few, too big files.", f'''<div style="display:flex;gap:40px">{col(head("Today: the biggest files, in lines"),
 bar("index.css", 4251, 4251, "", DEEP, "all styles of the app in one file"), bar("App.tsx", 3631, 4251, "", DEEP, "121 states: every screen's data goes through here"), bar("JourneyScreen.tsx", 3552, 4251, "", DEEP, "the Plate, 110 states"), bar("server.ts", 2844, 4251, "", DEEP, "the whole server"), bar("MenuScreen.tsx", 1133, 4251, ""), bar("RecipePage.tsx", 689, 4251, ""), bar("The limit for a new file", 500, 4251, "", "#8d9ab3"),
 head("Not used any more (first look, each one is checked before it goes)"),
 f'<p style="margin:0;font-size:17px;line-height:1.5">282 of 2,649 style names. 193 of 5,962 lines of text, in three languages. 72 functions.</p>')}
{col(head("New: one place for each job"),
 table(["Folder", "What is in it"], [
 ["model", "The rules: recipe, meal, day, target. No screen, no storage."],
 ["store", "The phone, the account, the photos. The only place that reads and writes."],
 ["parts", "The blocks we reuse: PD card, the Plate, the gallery, Steps, the Plan block, the camera, the message card."],
 ["places", "Today, Plan, Scan, Recipes, Explorer, Chef, Me, Coach. Each puts parts together and has its own styles."],
 ["open", "One thing: what I am working on now. It takes the place of the 35 fields of the Plate and Recipe builder."]], "150px 1fr"),
 row(box("Recipe builder", "parts: the Plate, the gallery, Steps, Plan", "new"), box("Scan", "parts: camera, PD card", "new"), box("A slot", "parts: camera, past meals, Recipes", "new"), arrows=False),
 f'<p style="margin:0;font-size:17px;line-height:1.5">It is your sentence in code: components keep their functional value, we just combine them. We do not write the app new. Each part moves when its flow is changed.</p>')}</div>'''))

P.append(sec(4, "The app file: what the phone loads", "Today everything comes at once, before the first screen: all three languages, the barcode reader, the coach's and the owner's pages.", f'''<div style="display:flex;gap:40px">{col(head("What is in it today, in KB"),
 bar("The whole file", 4994, 4994, "", DEEP), bar("English, Srpski, Deutsch", 1451, 4994, "", BLUE, "I need one of them, and English behind it"), bar("Firebase", 795, 4994, "", "#8d9ab3", "sign in and the account, needed"), bar("Barcode reader", 418, 4994, "", BLUE, "only when I scan a barcode"), bar("Movement of the screens", 199, 4994, "", BLUE, "used in 3 places"), bar("Test tools of the owner", 145, 4994, "", BLUE, "one library, for the evals pages"), bar("The app itself and the rest", 1986, 4994, "", "#8d9ab3"))}
{col(head("What goes over the line for a first visit, in KB"),
 bar("Today, as our server sends it", 4994, 4994, "", DEEP), bar("Only compressed", 1418, 4994, "", BLUE, "measured"), bar("And only what I need", 900, 4994, "", BLUE, "my estimate, not measured yet"),
 table(["Step", "What I do"], [["Compress", "The server sends it packed. One small change."], ["One language", "The phone loads mine. Another one when I switch."], ["On demand", "Camera, coach, owner, legal and book pages load when I open them."], ["Offline", "What is needed without a net stays on the phone, as today. A walkthrough checks it."]], "170px 1fr"),
 f'<p style="margin:0;font-size:16.5px;line-height:1.5;color:{GREY}">Tested on our own server on this computer. If Google packs it on the way to the phone, I cannot see that from here; then the first step is done already.</p>')}</div>'''))

def step(n, t, v, see, do, chk, kind="line"): return f'<div style="display:grid;grid-template-columns:64px 390px 190px 1fr 1fr 430px;gap:0;background:#fff;border:{"3px solid "+BLUE if kind=="new" else "2px solid "+LINE};border-radius:14px;font-size:16.5px;line-height:1.43"><b style="padding:14px 0 14px 18px;font-size:26px;font-weight:900;color:{BLUE};line-height:1.1">{n}</b><b style="padding:14px 12px;font-size:19px;font-weight:800;color:{DEEP};line-height:1.3">{t}</b><span style="padding:14px 12px;font-weight:700">{v}</span><span style="padding:14px 12px">{see}</span><span style="padding:14px 12px">{do}</span><span style="padding:14px 16px 14px 12px">{chk}</span></div>'
SH = f'<div style="display:grid;grid-template-columns:64px 390px 190px 1fr 1fr 430px;font-size:15.5px;font-weight:800;color:{GREY};padding:0 2px"><span></span><span style="padding:0 12px">Step</span><span style="padding:0 12px">Version</span><span style="padding:0 12px">What you see</span><span style="padding:0 12px">What I do</span><span style="padding:0 12px">Checks</span></div>'
P.append(sec(5, "The way: thirteen steps, one flow at a time", "Each step is its own ticket with its own board and your Go. Each one is whole, and the app works after it. Blue outline: a new look.", f'''<div style="display:flex;flex-direction:column;gap:10px">{SH}
{step(0, "The product model 4.0", "no version", "The new words and rules on a board, old beside new.", "R1, R3, R6, R8, R9, R11, the words and the ways to a meal.", "Your Go. No code before it.")}
{step(1, "Safety net", "0.4.44", "The number of Served in Metrics. A message when a newer version is there (DT398), so old and new phones do not mix for long.", "The test account with everything. Limits for size, checked in every run.", "Full")}
{step(2, "The app opens faster", "0.4.45", "Nothing new, only faster.", "Section 4: compress, one language, on demand.", "Full, with a walkthrough without a net")}
{step(3, "The parts move out", "0.4.46", "Nothing. Every picture stays the same.", "The Plate's blocks leave JourneyScreen and go to parts. One open recipe in the code, which still reads and writes the old fields.", "Full. All 99 walkthroughs of the Plate pass with no change in them.")}
{step(4, "Scan, from the Plate and back, DT413", "0.4.47", "One button, the camera finds out by itself, and the food is on the Plate.", "One read that knows a plate, packs, a label, a barcode and a menu. A plate that is not kept yet.", "Full, and the read on real photos first", "new")}
{step(5, "Recipe builder, DT409", "0.4.48", "One page that grows. The Plate stays in the menu for now.", "Built from the parts. The old Recipe builder goes out in the same release.", "Full, the 75 walkthroughs of Recipes", "new")}
{step(6, "Scan and its answer, DT410", "0.4.49", "Scan in the middle. The Plate leaves the menu.", "The answer page. The old Plate screen goes out.", "Full, with an account in memory", "new")}
{step(7, "I try something on the Plate, DT417", "0.4.50", "A yogurt on the side: what does PD do? Nothing is kept.", "A plate that lives only on this page.", "Full, the account is the same before and after", "new")}
{step(8, "From a scan to a recipe, DT415", "0.4.51", "The page grows: a dish for home, or something new from packs.", "The home version starts from the foods of the scan.", "Full, and the model on real dishes", "new")}
{step(9, "A menu in a restaurant, DT416", "0.4.52", "What fits today.", "The menu read outside the chat.", "Middle, and the model on real menus", "new")}
{step(10, "Today and Plan, DT414", "0.5.0", "I open a slot: scan, pick a recipe, or a past meal. A change counts for that day. B185 is solved here.", "The slots use the same parts.", "Full, the 76 of the Plan and 77 of Today", "new")}
{step(11, "0.5.0 on Preview, 0.5.1 to people", "0.5.1", "You use 0.5.0 on Preview for your real days. What you find, I fix. Then the Home page with the new story (DT396 and the campaigns), and you promote.", "Fixes, texts in three languages, How to, the videos.", "Full, and your own days", "new")}
{step(12, "The old things go out", "0.5.2", "Nothing.", "After two quiet weeks: Served moves, the old fields, the unused styles, texts and functions go.", "Full, a backup first, the test account before and after")}</div>'''))

P.append(sec(6, "Flow by flow", "Each job from start to end. This is the list I go through with the walkthroughs.", table(
 ["The job", "Today", "In 0.5.1", "Step"], [
 ["I make a recipe", "Plate, then Make a recipe, then Recipe builder", "Recipes, Add a recipe, one page", "5"],
 ["I bring a recipe: link, screenshot, others", "Add a recipe, a popup", "Recipes, Screenshot or Link, the same page", "5"],
 ["I add photos", "Three buttons, all for reading", "The gallery: cover, step, or just a photo", "5"],
 ["I prepare it", "Prepare it", "No change", ""],
 ["I scan a pack in a shop", "Long press on Plate, or the Plate", "Scan", "4 and 6"],
 ["I read a menu", "In the chat", "Scan. The chat keeps its question.", "9"],
 ["I eat out or at friends", "The Plate, or Served", "Scan, Plan it", "6"],
 ["I want to cook what I ate", "Served, a home version", "Make a recipe, from the scan or from my day", "8"],
 ["I try what a yogurt does to PD", "The Plate, and it stays", "On the Plate under a scan, nothing is kept", "7"],
 ["I plan my days", "A slot opens the Plate", "A slot: scan, recipe, or past meal", "10"],
 ["I change one day", "A plate that looks like a recipe", "The same page, and it says: this day only", "10"],
 ["I eat it again", "From my past meals, on the Plate", "From my past meals, in the slot", "10"],
 ["I shop", "The shopping list of the Plan", "No change", ""],
 ["My coach sees my days", "My cards", "No change. Checked in every step.", ""],
 ], "430px 1fr 1fr 110px", num=(3,))))

P.append(sec(7, "The rules on the way", "So that we do not build the next debt while we pay this one.", f'''<div style="display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px">
{box("The old shape until live", "A release writes only what the live app can read.")}{box("Out in the same release", "When a flow is new, its old screen, styles and texts go out with it. Not later.")}{box("Moving is not changing", "A release that moves code changes no look. A release with a new look moves only its own parts.")}{box("Limits that only go down", "A new file has at most 500 lines. The app file, the unused styles and texts may shrink, never grow. npm test says no.")}
{box("No walkthrough disappears", "If one goes, the merge report says which and why.")}{box("Only Urgent comes between", "DT407, DT388, DT389, DT384 and DT354 wait for 0.5.1. Then we look at them again with the new model.")}{box("Two promotes", "Steps 1 to 3 change no habit, so they can go live early, and live gets the message and the speed. Steps 5 to 11 go live together as 0.5.1: one change to learn. The camera, step 4, can go live early too.")}{box("The repo", "docs/qa has 142 MB and design/boards 100 MB. No phone loads them. I clean them up last, with your yes.")}</div>'''))

P.append(sec(8, "Why this was not part of the work", "You asked, so here it is.", f'''<div style="display:flex;gap:14px">{box("What happened", "Every ticket had its criteria and its checks. All of them ask: does it work, and is nothing lost. None asked: how big, how fast, is the old one gone. I never measured it, and I did not tell you. That was mine to do.")}{box("What was not wrong", "We tried many ways for the Plate. A clean-up in between would have been thrown away with them. Now the model stands, so now it pays.")}{box("What can go wrong", "Step 3 is the hardest: it touches the biggest file and you see nothing. And step 6 changes a habit, because the Plate leaves the middle. So step 6 needs your real days before people get it.")}</div>'''))

body = "\n".join(P)
open(sys.argv[1], "w").write(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>DT411 The way to 0.5.1</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&amp;display=swap">
<style>
body{{margin:0}}
</style>
</helmet>
<div style="width:{W}px;height:{H}px;box-sizing:border-box;padding:40px;background:#fff;color:{INK};font-family:Inter,system-ui,sans-serif;display:flex;flex-direction:column;gap:44px">
{body}
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{W},"height":{H}}}}}'>
class Component extends DCLogic {{
renderVals() {{
return {{}};
}}
}}
</script>
</body>
</html>
''')
print(W, H)
