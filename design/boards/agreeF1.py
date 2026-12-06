# The agreement for finding F1 (build chat, 6 December 2026): Coach Milan approved both ways of board F1 (NavF1, drawn by
# the Navigator chat on the canvas page Testing Navigator) at 12:53 and 12:58. This adds the wide block at the bottom, one per
# ticket: DT367 (way 1, the list stays, 0.4.1) and DT368 (way 2, long press then select, 0.4.2), as in docs/ticket-form.md.
# Nothing else on the board changes. Run: python3 design/boards/agreeF1.py <NavF1 as published> <out file>
# AGREE_H="DT367=1200,DT368=1150" sets the blocks' heights measured in a browser (measureF1.cjs).
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
s13 = open(f"{HERE}/genDT313.py").read(); exec(s13[s13.index("def gwt"):s13.index("def parts")])
class B: html = []
src, out = sys.argv[1], sys.argv[2]
page = open(src).read()
m = re.search(r'<div style="position:relative;width:2300px;height:(\d+)px">', page); inner0 = int(m.group(1))
outer0 = inner0 + 230
HS = {k: int(v) for k, v in (x.split("=") for x in os.environ.get("AGREE_H", "").split(",") if "=" in x)}
W = 2260; GAP = 40
top = 5500  # the last screen, F1.3d, ends at 5432
B.html.append(f'<div style="position:absolute;left:20px;top:{top}px;width:{W}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">'
  'The agreement: two tickets, two releases. Approved by Coach Milan on 6 December 2026, 12:53 and 12:58, both ways as drawn: the list stays open after Add 3 foods, and a tap on ✓ On plate takes the food off.</div>')
y = top + 70
for tid in ("DT367", "DT368"):
    t = json.load(open(f"{HERE}/ticket{tid}.json"))
    t = {**t, "details": [f"<b>Story:</b> {t['story']}"] + t["details"]}
    n0 = len(B.html); acTable(B, y, W, t)
    B.html[n0] = B.html[n0].replace("<div data-ac ", f'<div data-ac="{tid}" ', 1)
    y += HS.get(tid, 1300) + GAP
inner = y + 20
blocks = "".join(B.html)
end = page.rindex("</div>\n</div>\n</x-dc>")
page = page[:end] + blocks + page[end:]
page = page.replace(m.group(0), f'<div style="position:relative;width:2300px;height:{inner}px">', 1)
page = page.replace(f"height: {outer0}px;", f"height: {inner + 230}px;", 1).replace(f'"height":{outer0}', f'"height":{inner + 230}', 1)
open(out, "w").write(page)
print("NavF1", "inner", inner, "h", inner + 230)
