# The four pages of the canvas (Coach Milan, 25 December 2026, 12:46 to 12:50): Brainstorm, To do, In progress, Done. One page per
# state; a ticket's drawing moves from page to page, and its Kanban card with it. Both come from docs/backlog.json: state
# (next, progress, done, later) and where (Brainstorm, To do, In progress, Done). A ticket on one of the four pages with no
# drawing gets a small card made here (CardDT392.dc.html), from its ask, what is open and its story.
# Move a ticket: change state, where and, in progress, step (Drawing, Waits for your Go, Building) in docs/backlog.json; then
#   python3 design/boards/pages.py; genKanban.py; publish canvas.json, the Kanban and the new cards.
# Done holds the last 10 tickets; older ones go to an archive canvas.
import html, json, os
D = os.environ.get("CANVAS_DIR", "/home/claude/canvas2/project")
P = {"Brainstorm": "page-brainstorm", "To do": "page-todo", "In progress": "page-1", "Done": "page-done"}
OTHER = [("page-kanban", "Kanban"), ("page-later", "Later and parked"), ("page-system", "System")]
CW, GAP, ROW = 760, 60, 200
bl = json.load(open("docs/backlog.json")); T = bl["tickets"]; V = bl["versions"]
C = json.load(open(f"{D}/canvas.json")); B = C["boards"]
esc = html.escape
def card(t):
    H = int(t.get("cardH", 460)); part = lambda n, x: f'<div style="margin-top:14px"><b style="font-size:12px;letter-spacing:.05em;color:#5b6b8a">{n}</b><div style="font-size:15px;line-height:1.5;margin-top:3px">{x}</div></div>'
    body = part("THE QUESTION FOR YOU", f'<b>{esc(t["ask"])}</b>') + part("WHAT IS OPEN", "".join(f'<div style="margin-top:4px">· {esc(x)}</div>' for x in t["askOpen"])) + (part("STORY", esc(t["story"])) if t.get("story") else "")
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{esc(t["id"])} {esc(t["title"])}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&amp;display=swap">
<style>body{{margin:0}}</style>
</helmet>
<div style="width:{CW}px;height:{H}px;box-sizing:border-box;padding:18px;background:#fff;color:#172742;font-family:'Nunito',ui-sans-serif,system-ui,sans-serif;overflow:hidden">
<div data-card style="border:2px solid #172742;border-radius:14px;padding:16px 20px">
<div style="font-size:21px;font-weight:900;color:#123a7a;line-height:1.35"><span style="background:#123a7a;color:#fff;border-radius:7px;padding:1px 8px;margin-right:8px">{esc(t["id"])}</span>{esc(t["title"])}</div>
<div style="font-size:13.5px;color:#3d4a63;font-weight:700;margin-top:6px">Not drawn yet</div>
{body}
</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{{"$preview":{{"width":{CW},"height":{H}}}}}'>
class Component extends DCLogic {{
  renderVals() {{
    return {{}};
  }}
}}
</script>
</body>
</html>
''', H
made, gone = [], []
def parts(t):
    s = str(t.get("board") or "")
    return sorted((f for f in B if s and (f == f"{s}.dc.html" or f.startswith(f"{s}-"))), key=lambda f: (len(f), f))
C["pages"] = [{"id": i, "name": n} for n, i in P.items()] + [{"id": i, "name": n} for i, n in OTHER]
C["launch"] = {**C.get("launch", {}), "page": "page-1"}
order = []
for name, pid in P.items():
    L = [t for t in T if t.get("where") == name]
    if name == "Done": L.sort(key=lambda t: (V.index(t.get("version") or t["on"]), bool(t.get("version"))))  # on: a ticket with no release, such as the product model, stands above the version main had that day
    small = [t for t in L if not parts(t)]; y = 0; line = 0
    for i, t in enumerate(small):  # the small cards, three in a row, on top
        f = f'Card{t["id"]}.dc.html'; page, h = card(t); open(f"{D}/{f}", "w").write(page); made.append(f); order.append(f)
        if i % 3 == 0 and i: y += line + GAP; line = 0
        B[f] = {"x": (i % 3) * (CW + GAP), "y": y, "w": CW, "h": h, "page": pid, "title": f'{t["id"]} {t["title"]}'}; line = max(line, h)
    y += line + ROW if small else 0
    for t in (t for t in L if parts(t)):  # then the drawings, one ticket under the other, its parts side by side
        x = 0; ps = parts(t)
        for k, f in enumerate(ps):
            # the ticket id first, no step before it: the page says where it stands (Coach Milan, 27 December 2026, 11:27)
            B[f] = {**B[f], "x": x, "y": y, "page": pid, "title": f'{t["id"]} {t["boardTitles"][k]}' if t.get("boardTitles") else f'{t["id"]} {t["title"]}' + (f", part {k + 1} of {len(ps)}" if len(ps) > 1 else "")}; x += B[f]["w"] + 80; order.append(f)
        y += max(B[f]["h"] for f in ps) + ROW
    print(name, len(L), [t["id"] for t in L])
for f in [f for f in B if f.startswith("Card") and f not in made]: del B[f]; gone.append(f)
left = [f for f, b in B.items() if b["page"] in P.values() and f not in order]
assert not left, f"boards on the four pages with no ticket: {left}"
C["order"] = order + [f for f in C["order"] if f in B and f not in order]
json.dump(C, open(f"{D}/canvas.json", "w"), ensure_ascii=False, indent=2)
print("cards", made, "gone", gone, "files", len(B) + 1)
