# A ticket board for the redesign slices (build chat, 11 December 2026): the vertical card, the screens as flows (the app as
# it is, then the new flow whole), the product model block when the ticket carries one, and the agreement at the bottom.
# The style of the Navigator's boards (genF1.py) and of the ticket form; the card and the board from genDT308d.py, the
# agreement table from genDT313.py. Pictures: real app pages, new ones drawn in (shotDT370.cjs and the like), or the
# Navigator's own pictures of P5 and P6 by their asset url. Used by genDT370.py to genDT373.py.
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
_src = open(f"{HERE}/genDT308d.py").read(); exec(_src[:_src.index("\nstart(4)")])
_s13 = open(f"{HERE}/genDT313.py").read(); exec(_s13[_s13.index("def gwt"):_s13.index("def parts")])
PW = 260; G = 90; NH = 150; SX = 600
CH = {"now": ("#53627f", "As it is, main 0.4.2"), "same": ("#8a97b0", "No change"), "new": ("#2a72d9", "New, drawn for your approval")}
class T:
    def __init__(self, tid, assets, sizes):
        self.id = tid; self.B = Board(); self.A = assets; self.S = sizes
    def X(self, i): return SX + i * (PW + G)
    def shot(self, i, y, name, sid, title, st, note):
        w, h0 = self.S.get(name, (390, 844)); h = round(h0 * PW / w); bg, label = CH[st]
        self.B.html.append(f'<div style="position:absolute;left:{self.X(i)}px;top:{y}px;width:{PW}px">'
          f'<div style="font-size:16px;font-weight:900;color:#123a7a;line-height:1.25;height:42px;overflow:hidden">{self.id}.{sid} {title}</div>'
          f'<div style="display:inline-block;margin-top:6px;padding:3px 10px;border-radius:999px;background:{bg};color:#fff;font-size:12.5px;font-weight:800">{label}</div>'
          f'<div style="margin-top:6px;font-size:12.5px;line-height:1.38;color:#3d4a63;background:#fff8d6;border-radius:8px;padding:6px 8px;height:{NH}px;box-sizing:border-box;overflow:hidden;{"outline:2px solid #2a72d9;" if st == "new" else ""}">{note}</div>'
          f'<div style="margin-top:8px"><img src="{self.A[name]}" alt="{title}" style="width:{PW}px;height:{h}px;border-radius:12px;border:2px solid {"#2a72d9" if st == "new" else "#d1dcf0"};display:block"></div></div>')
        return y + 42 + 34 + NH + 14 + h
    def arrow(self, i, y, tap):
        x = self.X(i) + PW
        if tap.startswith("~"):  # no tap: the next screen comes by itself (Coach Milan, 1 January 2027, 20:27)
            self.B.html.append(f'<div style="position:absolute;left:{x + 8}px;top:{y + 22}px;width:{G - 26}px;border-top:4px dashed #8a97b0"></div><div style="position:absolute;left:{x + G - 24}px;top:{y + 13}px;width:0;height:0;border-left:15px solid #8a97b0;border-top:11px solid transparent;border-bottom:11px solid transparent"></div><div style="position:absolute;left:{x + 4}px;top:{y + 44}px;width:{G - 8}px;text-align:center;font-size:12.5px;font-weight:800;color:#5b6b8a;line-height:1.3">{tap[1:]}</div>')
            return
        self.B.html.append(f'<div style="position:absolute;left:{x}px;top:{y}px;width:{G}px;text-align:center;font-size:38px;font-weight:900;color:#2a72d9">→</div>')
        self.B.html.append(f'<div style="position:absolute;left:{x}px;top:{y + 44}px;width:{G}px;text-align:center;font-size:12.5px;font-weight:800;color:#2a72d9;line-height:1.3">{tap}</div>')
    def band(self, y, text, n=6):
        self.B.html.append(f'<div style="position:absolute;left:{self.X(0)}px;top:{y}px;width:{n * PW + (n - 1) * G}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">{text}</div>')
        return y + 64
    def row(self, y, rid, text, sub, screens, taps):
        n = len(screens); wd = n * PW + (n - 1) * G
        self.B.html.append(f'<div style="position:absolute;left:{self.X(0)}px;top:{y}px;width:{wd}px;border-bottom:3px solid #123a7a;padding-bottom:6px;height:58px;box-sizing:border-box;overflow:hidden"><span style="font-size:22px;font-weight:900;color:#123a7a">{self.id}.{rid} {text}</span><span style="font-size:14px;color:#3d4a63;margin-left:10px">{sub}</span></div>')
        y += 72
        ends = [self.shot(k, y, name, f"{rid}{c}", ti, st, no) for k, (c, name, ti, st, no) in enumerate(screens)]
        for k, tp in enumerate(taps):
            if tp: self.arrow(k, y + 360, tp)
        return max(ends) + 70
    def card(self, title, parts, w=540):
        n0 = len(self.B.html); storyCard(self.B, 30, self.id, title, parts, w); self.B.html[n0] = self.B.html[n0].replace("<div style=", "<div data-card style=", 1)
    def agreement(self, y, W, t, h):
        n0 = len(self.B.html); acTable(self.B, y, W, t); self.B.html[n0] = self.B.html[n0].replace("<div data-ac ", f'<div data-ac="{t["id"]}" ', 1)
        return y + h
TH = 'style="text-align:left;padding:4px 6px;border-bottom:1px solid #c9d3e6;vertical-align:top"'
TD = 'style="padding:4px 6px;border-bottom:1px solid #e3e8f2;vertical-align:top"'
def table(head, rows):
    return (f'<table style="border-collapse:collapse;width:100%;font-size:12.5px;margin-top:4px"><tr>' + "".join(f"<th {TH}>{h}</th>" for h in head) + "</tr>"
            + "".join("<tr>" + "".join(f"<td {TD}>{c}</td>" for c in r) + "</tr>" for r in rows) + "</table>")
def legend(text):
    return ('<div style="display:flex;gap:14px;align-items:center;font-size:13px;font-weight:700;flex-wrap:wrap">' + "".join(f'<span style="background:{CH[k][0]};color:#fff;border-radius:999px;padding:2px 10px">{CH[k][1]}</span>' for k in ("now", "same", "new"))
            + '<span style="background:#fff;color:#172742;border:3px solid #f0a81c;border-radius:8px;padding:0 8px">Orange: the place tapped</span>'
            + f'<span style="color:#172742">{text}</span></div>')
def write(t, out, title, sub, W, Hc, leg):
    # the board of genDT308d.board(), with its screen id check, written to `out`
    import re as _re
    tid = title.split(" ")[0]
    imgs = sum(h.count("<img") for h in t.B.html); ids = len(set(_re.findall(_re.escape(tid) + r"\.\d+[a-z]\+?", "".join(t.B.html))))
    if imgs and ids < imgs: raise SystemExit(f"{tid}: {imgs} screens but {ids} screen ids")
    H = Hc + 230
    page = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{title}</title>
<script src="./support.js"></script>
</head>
<body>
<x-dc>
<helmet>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&amp;display=swap">
<style>
body{{margin:0}}
a{{color:#1f5fc7}}a:hover{{color:#2e7be8}}
</style>
</helmet>
<div style="width: {W}px; height: {H}px; box-sizing: border-box; padding: 14px 18px; background: #fff; color: #172742; font-family: 'Nunito', ui-sans-serif, system-ui, sans-serif; font-size: 15px; display: flex; flex-direction: column; gap: 16px; overflow: hidden">
<b style="font-size: 22px; font-weight: 900">{title}</b>
<span style="font-size: 14px; color: #3d4a63; font-weight: 600; line-height: 1.45">{sub}</span>
{leg}
<div style="position:relative;width:{W - 36}px;height:{Hc}px">{"".join(t.B.html)}</div>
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
'''
    open(out, "w").write(page); print(out, "W", W, "H", H)
