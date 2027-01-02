# The draft page (Coach Milan, 2 January 2027, 02:37): while we brainstorm, the writing and a few pictures on one phone page.
# It is always the same page and always overwritten. It is no board: not on the canvas, not on the Kanban, no Go comes from it.
#   python3 design/boards/draft.py draft.json <outdir>
#   draft.json: {"id","title","when","words","steps":[{"img","name","text"}],"same":[...],"open"}   texts may hold <b>
import json, os, shutil, sys
d = json.load(open(sys.argv[1])); out = sys.argv[2]; shutil.rmtree(out, ignore_errors=True); os.makedirs(out)
steps = ""
for i, s in enumerate(d["steps"], 1):
    f = f"{d['id'].lower().replace('.', '-')}-{i}.png"; shutil.copy(s["img"], f"{out}/{f}")
    steps += f'<section><h2>{s["name"]}</h2><p>{s["text"]}</p><img src="{f}" alt="{s["name"]}"></section>'
same = "".join(f"<li>{x}</li>" for x in d["same"])
open(f"{out}/index.html", "w").write(f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Chef Mealan, draft</title>
<meta name="claude:search" content="The draft page of Chef Mealan: one idea from a brainstorm, in a few words and phone pictures. It is overwritten by the next idea. Not a ticket board.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>*{{box-sizing:border-box}}body{{margin:0;background:#fff;color:#14233f;color-scheme:light;font:17px/1.5 Nunito,system-ui,sans-serif}}
header{{background:#14233f;color:#fff;padding:22px 20px 24px}}header>*,main{{max-width:900px;margin-inline:auto}}header p{{margin:0 auto}}h1{{font-size:32px;line-height:1.1;margin:8px auto 12px}}
.w{{color:#cfdcf7}}main{{padding:8px 20px 40px}}.s{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:8px 36px}}
h2{{font-size:23px;line-height:1.2;margin:26px 0 6px}}section p{{margin:0 0 14px}}img{{display:block;width:100%;max-width:390px;height:auto;border:1px solid #c9d6ee;border-radius:22px}}li{{margin:4px 0}}</style></head><body>
<header><p>Draft for {d["id"]}, {d["when"]}</p><h1>{d["title"]}</h1><p class="w">{d["words"]}</p></header>
<main><div class="s">{steps}</div><h2>What does not change</h2><ul>{same}</ul><h2>Not drawn yet</h2><p>{d["open"]}</p></main></body></html>""")
print(out, len(d["steps"]), "pictures")
