# The whole picture of the new flows, on DT411's second board (Coach Milan, 1 January 2027, 22:00). Everything comes from scanParts.py.
#   python3 design/boards/genWhole.py <out>     height: heightsScan.json, WHOLE
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from scanParts import PARTS, TICKETS, OPEN, JOBS
HERE = os.path.dirname(os.path.abspath(__file__)); J = lambda f: json.load(open(f"{HERE}/{f}"))
A = {**{f"9:{k}": v for k, v in J("assetsDT409.json").items()}, **J("assetsScan.json")}
H = (J("heightsScan.json").get("WHOLE", {}).get("all") or 4000) + 4; W = 2400
INK, DEEP, BLUE, LINE = "#172742", "#123a7a", "#2a72d9", "#c9d8f2"
tag = lambda i, s="": f'<span style="background:{TICKETS[i][1]};color:#fff;border-radius:7px;padding:2px 9px;font-weight:800;font-size:15px;white-space:nowrap;{s}">{i}</span>'
def sec(n, t, sub, body): return f'<section style="display:flex;flex-direction:column;gap:16px"><div style="background:{DEEP};color:#fff;border-radius:12px;padding:12px 20px"><h2 style="margin:0;font-size:26px;font-weight:900;line-height:1.25">{n}. {t}</h2><p style="margin:2px 0 0;font-size:17px;line-height:1.4;color:#dae6fd">{sub}</p></div>{body}</section>'
def table(heads, rows, cols):
    th = "".join(f'<div style="padding:11px 14px;font-weight:800">{h}</div>' for h in heads)
    tr = "".join(f'<div style="display:grid;grid-template-columns:{cols};border-top:1px solid {LINE};background:#fff">' + "".join(f'<div style="padding:11px 14px;line-height:1.42;{"font-weight:800;color:" + DEEP if i == 0 else ""}">{c}</div>' for i, c in enumerate(r)) + "</div>" for r in rows)
    return f'<div style="border:2px solid {DEEP};border-radius:14px;overflow:hidden;font-size:16.5px"><div style="display:grid;grid-template-columns:{cols};background:{INK};color:#fff">{th}</div>{tr}</div>'
def lane(i, job, steps):
    c = TICKETS[i][1]; cells = []
    for k, (tid, pic, words) in enumerate(steps):
        if k: cells.append(f'<div style="flex:0 0 40px;display:flex;align-items:center;justify-content:center;height:391px;font-size:30px;font-weight:900;color:{BLUE}" aria-hidden="true">{"" if (i in ("DT415", "DT417") and k == 3) else "→"}</div>')
        cells.append(f'<div style="flex:0 0 184px"><div style="width:184px;height:391px;overflow:hidden;border-radius:12px;border:3px solid {TICKETS[tid][1]};box-sizing:border-box;background:#fff"><img src="{A[pic]}" alt="{words}" style="width:178px;display:block"></div><div style="margin-top:8px">{tag(tid)}</div><div style="font-size:16px;line-height:1.35;font-weight:700;margin-top:5px">{words}</div></div>')
    return f'<div style="display:flex;gap:20px;border:2px solid {LINE};border-radius:16px;padding:18px;background:#fbfcff"><div style="flex:0 0 400px"><div>{tag(i, "font-size:18px")}</div><h3 style="margin:10px 0 4px;font-size:23px;font-weight:900;color:{DEEP};line-height:1.25">{job}</h3><p style="margin:0;font-size:16.5px;line-height:1.45">{LANE[i]}</p></div><div style="display:flex">{"".join(cells)}</div></div>'
LANE = {"DT419": "My meal is on top, with the film, and I swipe. One gallery holds everything.", "DT417": "I just play. I add something on the side and see the numbers. Nothing is kept.", "DT410": "From any page. I decide now. Nothing is kept until I plan it.", "DT413": "One button. The camera finds out by itself, and the food is on the Plate.", "DT415": "A finished dish I cook at home. Ingredients I build something with. In both the page grows, and nothing jumps.", "DT414": "From Today or the Plan. The slot is known, so the button names it.", "DT416": "The same camera and the same answer. Only the list of dishes is new.", "DT409": "One page that grows. It uses the same camera, photos, foods and blocks. Its board is older than this picture and gets drawn again."}
P = [f'<header style="display:flex;flex-direction:column;gap:10px"><h1 style="margin:0;font-size:38px;font-weight:900;line-height:1.15">DT411 The whole picture: eight flows, one set of parts</h1><p style="margin:0;font-size:19px;line-height:1.45;max-width:1900px">Coach Milan, 1 January 2027, 22:00: It is important to work on a flow by flow basis, but to have the whole picture aligned among all of the design tickets, so we don\'t have a mess again.</p><div style="display:flex;gap:10px;flex-wrap:wrap">{"".join(f"<span>{tag(i)} <b style=font-size:16px>{v[0]}</b></span>" for i, v in TICKETS.items())}</div></header>']
ar = f'<div style="flex:0 0 40px;display:flex;align-items:center;justify-content:center;font-size:34px;font-weight:900;color:{BLUE}" aria-hidden="true">→</div>'
P.append(sec(1, "Four jobs, one growing flow", "Coach Milan, 22:54: Scan is one job. Plate and calculations is another. Recipe is another. Plan something else. And all are interconnected as a growing flow.", '<div style="display:flex">' + ar.join(f'<div style="flex:1;border:3px solid {BLUE};border-radius:16px;padding:16px 18px;background:#fff"><b style="font-size:25px;font-weight:900;color:{DEEP}">{k + 1}. {a}</b><div style="font-size:18px;font-weight:800;line-height:1.35;margin-top:4px">{q}</div><div style="font-size:16.5px;line-height:1.45;margin-top:10px">{d}</div><div style="font-size:16px;line-height:1.4;margin-top:10px;background:#eef3fd;border-radius:10px;padding:8px 10px"><b>{no}</b></div></div>' for k, (a, q, d, no, pic) in enumerate(JOBS)) + '</div>' + f'<div style="font-size:17px;line-height:1.5;background:#fff8d6;border-radius:12px;padding:12px 16px"><b>It grows, and I can stop anywhere.</b> The foods stay the same and take something with them each time: first what it is, then how much, then how I make it, then when I eat it. I can also skip: from Scan straight to the Plan, when I eat what is in front of me. A tool stands only in its own job.</div>'))
P.append(sec(2, "The flows", "Each row is one ticket. The color of a screen says which ticket it belongs to. A screen of another color is used as it is there.", "".join([
 lane("DT413", "I scan, and it is on the Plate", [("DT413", "e-1", "Scan, on the Plate"), ("DT413", "e-2", "The line: it looks"), ("DT413", "e-3", "The ring: hold still"), ("DT413", "e-4", "He reads"), ("DT413", "e-5", "On the Plate")]),
 lane("DT419", "I look at my photos", [("DT419", "h-3", "The film begins with my meal"), ("DT419", "h-10", "The steps"), ("DT419", "h-11", "It rests on my meal"), ("DT419", "h-5", "I swipe"), ("DT419", "h-6", "All photos")]),
 lane("DT410", "I decide in a shop or at friends", [("DT410", "q-1", "Scan in the menu"), ("DT413", "w-6", "The camera"), ("DT410", "w-7", "The answer"), ("DT410", "q-8", "Plan it"), ("DT410", "q-9", "It is in Dinner")]),
 lane("DT417", "I try what it does to PD", [("DT417", "p-1", "The answer, PD 6.3"), ("DT417", "p-2", "The page grows"), ("DT417", "p-3", "With yogurt, PD 7.8"), ("DT417", "p-4", "Or: groceries, PD 6.7"), ("DT417", "p-5", "With a shake, PD 9.5")]),
 lane("DT415", "I go on with what I scanned", [("DT410", "w-10", "A finished dish"), ("DT415", "s-19", "The page grows"), ("DT415", "s-9", "My goulash for home"), ("DT410", "g-1", "Or: ingredients"), ("DT415", "g-2", "The page grows"), ("DT415", "g-3", "My dessert")]),
 lane("DT416", "I choose in a restaurant", [("DT413", "w-17", "The camera"), ("DT416", "w-19", "What fits today"), ("DT410", "w-20", "The dish I tapped"), ("DT410", "w-21", "With a photo of the plate")]),
 lane("DT414", "I fill a slot", [("DT414", "q-14", "Dinner on Today"), ("DT414", "q-15", "Pick a meal"), ("DT413", "w-6", "The camera"), ("DT410", "w-16", "The answer knows the slot"), ("DT410", "q-9", "It is in Dinner")]),
 lane("DT409", "I make a recipe", [("DT409", "9:m-1", "Name and Plate"), ("DT413", "w-2", "The camera"), ("DT409", "9:m-3", "The foods are there"), ("DT409", "9:m-4", "Made and planned")]),
])))
P.append(sec(3, "The shared parts", "One part, one look, in every flow. A part is changed in one ticket only, and the others use it. Every board takes its parts from this list.", table(["Part", "How it is decided", "Changed in", "Used in"],
 [(p[0], (p[3] if p[4] else f"As it is today: {p[1]}"), (tag(p[4]) if p[4] else "Nobody"), " ".join(tag(i) for i in p[5])) for p in sorted(PARTS.values(), key=lambda p: (p[4] is None))], "520px 1fr 130px 560px")))
P.append(sec(4, "What does not match yet", "Found by laying the boards side by side. Most of it is in DT409, the oldest one. It is solved before the Go of the ticket.", table(["What", "Now", "My proposal"], OPEN, "330px 1fr 1fr")))
P.append(sec(5, "The order", "Each one has its own board and its own Go. The steps before (safety net, speed, the parts move out) and after stay as on the first board of DT411.", table(["Step", "Ticket", "Why here", "Planned"], [
 ("4", tag("DT413") + " Scan, from the Plate and back", "Everything after it uses the camera.", "0.4.47"), ("5", tag("DT409") + " Recipe builder", "It brings the page that the others use, and with DT419 the photos.", "0.4.48"),
 ("6", tag("DT410") + " Scan and its answer", "Now the Plate can leave the menu.", "0.4.49"), ("7", tag("DT417") + " I try something on the Plate", "Needs the answer. It brings the calculations to it.", "0.4.50"), ("8", tag("DT415") + " From a scan to a recipe", "Needs the answer and Recipe builder.", "0.4.51"), ("9", tag("DT416") + " A menu in a restaurant", "Needs the camera and the answer.", "0.4.52"),
 ("10", tag("DT414") + " A slot: pick a meal", "Needs the camera and the answer. B185 is solved with it.", "0.5.0")], "90px 430px 1fr 130px")))
P.append(sec(6, "So that it stays one picture", "What I do for every design ticket from now on.", '<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px">' + "".join(f'<div style="border:2px solid {LINE};border-radius:14px;padding:14px 16px;background:#fff"><b style="display:block;font-size:19px;color:{DEEP}">{a}</b><span style="font-size:16px;line-height:1.45;display:block;margin-top:3px">{b}</span></div>' for a, b in [
 ("Before I draw", "I read the design rules and this list, and take the parts as they are here."), ("A part has to change", "I ask you first: update it, or a new one. Your answer goes into this list."), ("After a change", "All boards that use the part are drawn again, the same day. Not only the one we talk about."), ("Before a Go", "I lay the boards side by side. What does not match stands in part 4. With an open line there, I don't ask for the Go of that ticket.")]) + "</div>"))
body = "\n".join(P)
open(sys.argv[1], "w").write(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>DT411 The whole picture</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&amp;display=swap">
<style>body{{margin:0}}</style>
</helmet>
<div data-all style="width:{W}px;height:{H}px;box-sizing:border-box;padding:36px;background:#fff;color:{INK};font-family:'Nunito',ui-sans-serif,system-ui,sans-serif;display:flex;flex-direction:column;gap:36px">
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
