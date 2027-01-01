# The boards of the scan family: DT413, DT410, DT414, DT415, DT416. Split on 1 January 2027, 22:00, from the one board of DT410.
#   python3 design/boards/genScan.py DT413 <out>     heights: heightsScan.json (measured by measureScan.cjs). Shared parts: scanParts.py
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, legend, write
from scanParts import PARTS, TICKETS
GN.NH = 76
GN.CH["now"] = ("#53627f", "As it is, 0.4.43"); GN.CH["new"] = ("#2a72d9", "New, drawn for your Go")
HERE = os.path.dirname(os.path.abspath(__file__)); J = lambda f: json.load(open(f"{HERE}/{f}"))
tid, out = sys.argv[1], sys.argv[2]; A, S, tk = J("assetsScan.json"), J("sizesScan.json"), J("ticketsScan.json")[tid]
HT = J("heightsScan.json").get(tid, {}) if os.path.exists(f"{HERE}/heightsScan.json") else {}
cam, wait, scan = "~By itself, when I hold still. Or I tap the round button", "~By itself, when he has read it", "Scan"
ROWS = {
 "DT413": ([(1, "The camera today", [("a", "n-11", "Group", "The options stand on top, with a line of text. A long button at the bottom reads like info."), ("b", "n-10", "Meal", "It opens here. No ring, and I have to know which option is mine."), ("c", "n-2", "A long press on Plate", "Barcode and Label once more. Nobody sees it.")], ["", ""])],
  [(2, "One product, everything is in the photo", [("a", "c-1", "Auto", "The options are at the bottom, and the picture gets the space. The last one is cut off, so I see that it scrolls."), ("b", "c-9", "He reads", "The same photo, and the card we have."), ("c", "c-6", "One product", "Barcode, table and name are all used: together they are one product.")], [cam, wait]),
   (3, "Two are close", [("a", "c-2", "Two packs in the photo", "Auto does not guess which one I mean."), ("b", "c-7", "He takes both", "Each pack is a food. I swipe the quark to the right."), ("c", "c-8", "The brownie is left", "As with every food on the Plate.")], ["~By itself, after he has read it", "I swipe it to the right"]),
   (4, "I want exactly one thing", [("a", "c-3", "I tap Barcode", "Two packs are close, and I want only the brownie."), ("b", "c-4", "Barcode", "I hold the back of the brownie in the small frame. I can also type the number, as today."), ("c", "c-10", "Only the brownie", "Only the code was read, so the numbers are from the database.")], ["Barcode", "~By itself, when it has the code"]),
   (5, "All options", [("a", "c-5", "I scroll to the end", "Auto, Barcode, Label, Product, Meal, Menu. Product is Group of today. Menu is new.")], [])]),
 "DT410": ([(1, "Where I scan today", [("a", "n-1", "The Plate", "A photo always starts a plate."), ("b", "n-9", "The wait", "The page goes grey, with one line."), ("c", "n-4", "The photo is read", "An old page, older than the design rules."), ("d", "n-5", "It is a plate", "Only here I can type an amount.")], ["A photo", "", "Continue on the Plate"])],
  [(2, "In a shop", [("a", "q-1", "Scan is in the middle", "One tap, from every page."), ("b", "w-2", "The camera", "DT413."), ("c", "w-3", "He reads", "The photo stays, and his card shows that he works."), ("d", "w-4", "Packs. One is new", "✕ removes the photo, Add takes one more. He says what is new."), ("e", "w-5", "With the table on its back", "Both photos are read together. The numbers are from the label.")], [scan, cam, wait, "Add, then camera and reading again"]),
   (3, "At friends", [("a", "w-6", "The camera", "DT413. I choose nothing."), ("b", "w-7", "What is on the plate", "The page I know. Goulash is a part with its foods. The range is in his message."), ("c", "w-7n", "Nutrition", "A tap on the letters. The table we have since 0.4.39."), ("d", "q-8", "Which day, which slot", "The sheet we have. It opens on today, and I tap Dinner."), ("e", "q-9", "Today", "Goulash stands in Dinner. Drawn after 20:00, so it counts.")], ["~By itself, after he has read it (2c)", "The letters in the PD card", "Plan it", "Dinner, then Done"]),
   (4, "I correct him on the spot", [("a", "w-22", "I tap the amount of Beef", "The food rows of the Plate."), ("b", "w-23", "I type 180", "No ~ any more: I said it. Goulash, PD and his message follow at once.")], ["180 in the field"])]),
 "DT414": ([(1, "A slot today", [("a", "n-7", "Next Friday in the Plan", "Dinner is open."), ("b", "n-8", "Pick a meal", "My recipes and some starters. No search, no past meals.")], ["Dinner"])],
  [(2, "The same dinner a week later", [("a", "q-11", "Next Friday in the Plan", "Dinner is open."), ("b", "q-12", "From my past meals", "The sheet we have. New: the search, my past meals first, and the photo button."), ("c", "q-13", "It is my Dinner", "Still estimated. 1 January stays as it was.")], ["Dinner", "Goulash with rice"]),
   (3, "I start from Dinner on Today", [("a", "q-14", "Today", "Dinner is open, and I tap it."), ("b", "q-15", "Dinner", "The same sheet. The photo button is under the lists."), ("c", "w-16", "The answer knows the slot", "The page of DT410. The button says dinner. From Lunch it says lunch."), ("d", "q-9", "Today", "One tap, and it stands there.")], ["Dinner", "Photo of a meal or a pack, then the camera (DT413)", "Put it in today's dinner"])]),
 "DT415": ([(1, "How I get to a recipe today", [("a", "n-4", "The photo is read", "No way to a recipe here."), ("b", "n-5", "It is a plate", "Make a recipe stands far down."), ("c", "n-6", "The home version", "This part is good. It stays as it is.")], ["Continue on the Plate", "Make a recipe"])],
  [(2, "A finished dish: the goulash", [("a", "w-10", "The scan", "Someone cooked it. I eat it, or I want to cook it at home."), ("b", "s-19", "The same page grows", "Photo, name, PD and foods stay where they are. New: the title and the tools of the Plate. He writes the home version."), ("c", "s-8", "The same foods, now raw", "Cooked beef 135 g needs about 180 g raw. The card is the one we have."), ("d", "s-9", "Still goulash", "My recipe. Sour cream on top, and it is still goulash.")], ["Make a recipe", "~By itself, when he is ready", "Use these foods"]),
   (3, "Ingredients: quark and brownie", [("a", "g-1", "The scan", "Two packs. They are not a dish yet."), ("b", "g-2", "The same page grows", "New: servings, Fit to my target, + Add foods, Steps. No home version: nobody cooked it."), ("c", "g-3", "My dessert", "I added whey, biscuits and cocoa, and gave it a name. PD and protein follow with each food.")], ["Make a recipe", "+ Add foods, three times"])]),
 "DT416": ([(1, "A menu today", [("a", "n-3", "The chat with Chef", "The only place for a photo of a menu.")], [])],
  [(2, "In a restaurant", [("a", "w-17", "The camera over the menu", "DT413. In Auto he sees that it is a menu."), ("b", "w-18", "He reads", "The card we have."), ("c", "w-19", "What fits today", "A menu has no amounts, so each dish has a range. The rows are those of a slot's sheet."), ("d", "w-20", "The dish I tapped", "The page of DT410. The range is wide, and he says what makes it smaller."), ("e", "w-21", "With the plate on the table", "Now he sees the amount: 570 to 950 kcal. Before it was 460 to 1,110.")], [cam, wait, "Goulash with rice", "Add a photo of the plate, then reading again"])]),
}
t = T(tid, A, S); name, colr, _, step, ver = TICKETS[tid]; now, new = ROWS[tid]; N = max(len(r[2]) for r in now + new); R = t.X(max(N, 3)); RW = 5 * 260 + 4 * 90; W = R + RW + 40 + 36
parts = [(k, *v) for k, v in PARTS.items() if tid in v[5]]
own = [p for p in parts if p[5] == tid]; other = [p for p in parts if p[5] and p[5] != tid]; same = [p for p in parts if not p[5]]
chip = lambda i: f'<span style="background:{TICKETS[i][1]};color:#fff;border-radius:7px;padding:1px 8px;font-weight:800">{i}</span>'
t.card(tk["title"], [("Where it stands", f"Step {step} of the way to 0.5.1, planned as {ver}. Split from DT410 on 1 January 2027, after your words of 22:00."),
  ("The whole picture", "It is on the board DT411, The whole picture. This board takes its shared parts from there, so they look the same in every ticket.")] + [tuple(x) for x in tk["card"]])
y = t.band(30, "As it is, 0.4.43", max(N, 3))
for rid, ti, sc, tp in now: y = t.row(y, rid, ti, "", [(c, n, h, "now", d) for c, n, h, d in sc], tp)
y = t.band(y, "New", max(N, 3))
for rid, ti, sc, tp in new: y = t.row(y, rid, ti, "", [(c, n, h, "new", d) for c, n, h, d in sc], tp)
def tb(head, rows, w): return '<table style="border-collapse:collapse;width:100%;font-size:15px;line-height:1.35"><tr>' + "".join(f'<th style="text-align:left;padding:7px 8px;border-bottom:2px solid #c9d3e6;width:{x}%">{h}</th>' for h, x in zip(head, w)) + "</tr>" + "".join("<tr>" + "".join(f'<td style="padding:7px 8px;border-bottom:1px solid #e3e8f2;vertical-align:top;{"font-weight:800" if k == 0 else ""}">{x}</td>' for k, x in enumerate(r)) + "</tr>" for r in rows) + "</table>"
def box(col, title, inner): return f'<div style="background:#fff;border:2px solid {col};border-radius:12px;padding:14px 16px;margin-bottom:20px"><div style="display:inline-block;background:{col};color:#fff;border-radius:999px;padding:4px 14px;font-size:16px;font-weight:900;margin-bottom:8px">{title}</div>{inner}</div>'
h = '<div style="font-size:22px;font-weight:900;color:#123a7a;border-bottom:3px solid #123a7a;padding-bottom:8px;margin-bottom:16px">The shared parts on this board, checked against the code of 0.4.43</div>'
if tk["new"]: h += box("#2a72d9", "New, not in the app", tb(["Part", "What it is"], tk["new"], [30, 70]))
if own: h += box("#b86e00", f"Changed here, in {tid}", tb(["Part", "Today", "New"], [(p[1], p[3], p[4]) for p in own], [26, 32, 42]))
if other: h += box("#6b4fa0", "Changed in another ticket, used here", tb(["Part", "How it looks then", "Ticket"], [(p[1], p[4], chip(p[5]) + " " + TICKETS[p[5]][0]) for p in other], [26, 48, 26]))
h += box("#53627f", "As it is in the app", tb(["Part", "Component"], [(p[1], p[2]) for p in same], [62, 38]))
if tk.get("lost"): h += f'<div style="font-size:15px;line-height:1.5;color:#3d4a63;background:#fff8d6;border-radius:8px;padding:10px 12px">{tk["lost"]}</div>'
t.B.html.append(f'<div data-blocks style="position:absolute;left:{R}px;top:30px;width:{RW}px">{h}</div>')
c = 30 + HT.get("blocks", 1200) + 40
t.B.html.append(f'<div style="position:absolute;left:{R}px;top:{c}px;width:{RW}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">What gets built. Nothing is built yet.</div>')
k = len(t.B.html); tk2 = {**tk, "id": tid, "ac": [{"id": f"AC{i + 1}", "title": a, "text": x} for i, (a, x) in enumerate(tk["ac"])], "rel": f"Step {step} of DT411, planned as {ver}"}
end = t.agreement(c + 64, RW, tk2, HT.get("ac", 2000)); t.B.html[k] = t.B.html[k].replace("left:20px", f"left:{R}px", 1)
end = max(y, end, 30 + HT.get("card", 1500)) + 20
write(t, out, f"{tid} {tk['title']}", tk["sub"], W, end, legend("Grey arrow: no tap, it comes by itself. Left: the ticket. Middle: as it is, then new. Right: the shared parts, and what gets built."))
