# The agreement block for a Navigator finding's board (build chat): the Navigator chat draws the finding, its metric and
# its ways on the canvas page Testing Navigator; on Coach Milan's approval the build chat adds the wide block at the bottom,
# one per ticket, as in docs/ticket-form.md. Nothing else on the board changes. (F1 had its own, agreeF1.py.)
# Run: python3 design/boards/agreeNav.py <board as published> <out file> <top> <band line> DT369[=height] [DT370[=height]]
# top: where the block starts inside the board (below the last screen); height: each block measured in a browser.
import json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
s13 = open(f"{HERE}/genDT313.py").read(); exec(s13[s13.index("def gwt"):s13.index("def parts")])
class B: html = []
src, out, top, band = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
tickets = [(a.split("=")[0], int(a.split("=")[1]) if "=" in a else 1300) for a in sys.argv[5:]]
page = open(src).read()
m = re.search(r'<div style="position:relative;width:(\d+)px;height:(\d+)px">', page); width, inner0 = int(m.group(1)), int(m.group(2))
outer0 = inner0 + 230
W = width - 40; GAP = 40
B.html.append(f'<div style="position:absolute;left:20px;top:{top}px;width:{W}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{band}</div>')
y = top + 70
for tid, h in tickets:
    t = json.load(open(f"{HERE}/ticket{tid}.json"))
    t = {**t, "details": [f"<b>Story:</b> {t['story']}"] + t["details"]}
    n0 = len(B.html); acTable(B, y, W, t)
    B.html[n0] = B.html[n0].replace("<div data-ac ", f'<div data-ac="{tid}" ', 1)
    y += h + GAP
inner = y + 20
end = page.rindex("</div>\n</div>\n</x-dc>")
page = page[:end] + "".join(B.html) + page[end:]
page = page.replace(m.group(0), f'<div style="position:relative;width:{width}px;height:{inner}px">', 1)
page = page.replace(f"height: {outer0}px;", f"height: {inner + 230}px;", 1).replace(f'"height":{outer0}', f'"height":{inner + 230}', 1)
open(out, "w").write(page)
print("inner", inner, "h", inner + 230)
