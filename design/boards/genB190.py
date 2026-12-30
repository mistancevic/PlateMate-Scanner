# B190, drawn 30 December 2026 on main 0.4.36. Pictures: shotB190.cjs b190.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, legend, write
GN.NH = 67
GN.CH["now"] = ("#53627f", "As it is, 0.4.36")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("B190", json.load(open(f"{HERE}/assetsB190.json")), json.load(open(f"{HERE}/sizesB190.json")))
tk = json.load(open(f"{HERE}/ticketB190.json"))
N = 5
W = t.X(N) - 90 + 40 + 36
t.card(tk["title"], [
  ("Topic", "One topic: a meal in my plan stays until I take it out."),
  ("Story", tk["story"]),
  ("What goes wrong", "1. <b>Make it 3 portions</b> puts the next portion into tomorrow's lunch without asking. A meal that stood there is gone (1a to 1d).<br>2. <b>Put it in my plan</b>, on a photo I keep as an idea, does the same with the slot I pick (3a, 3b).<br>In both cases no copy is kept."),
  ("The rule", "<b>No button writes over a planned meal. It leaves the meal there, or the new dish stands beside it.</b>"),
  ("Product model", "No change. R9: a meal I planned stands in its slot until I take it out."),
  ("New words", "Tomorrow's lunch has Lentil soup already, and it stays."),
  ("What goes away", "Nothing."),
  ("After it", "DT356: how many portions I make, my own number."),
])
y = 30
y = t.band(y, "As it is: 0.4.36", N)
y = t.row(y, 1, "Lentil soup is planned for tomorrow", "", [
  ("a", "w-1a", "The Plan, tomorrow", "now", "Lentil soup is lunch."),
  ("b", "w-1b", "The Plate, today's lunch", "now", "Tap Make it 3 portions."),
  ("c", "w-1c", "The Plate", "now", "The message says where the next portion went. It does not say what it took away."),
  ("d", "w-1d", "The Plan, tomorrow", "now", "Lentil soup is gone.")], [])
y = t.band(y, "New", N)
y = t.row(y, 2, "Make it 3 portions", "", [
  ("a", "n-2a", "The Plate, today's lunch", "same", "Tap Make it 3 portions."),
  ("b", "n-2b", "The Plate", "new", "The message says that tomorrow's lunch stays."),
  ("c", "n-2c", "The Plan, tomorrow", "new", "Lentil soup is still lunch."),
  ("d", "n-2d", "Tomorrow is free", "same", "As today."),
  ("e", "n-2e", "The Plan, tomorrow", "same", "The next portion is lunch, as today.")], [])
y = t.row(y, 3, "A photo I keep as an idea", "", [
  ("a", "w-3a", "The Plate, a photo as an idea", "now", "Tomorrow, Lunch, then Put it in tomorrow's lunch."),
  ("b", "w-3b", "The Plan, tomorrow", "now", "It took the place of Lentil soup."),
  ("c", "n-3c", "The Plan, tomorrow", "new", "Both dishes are lunch, as when I plan a second recipe for it.")], [])
ya = max(y, 30 + int(os.environ.get("CARD_H", "1300")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One small release, planned as 0.4.37.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "900")))
write(t, sys.argv[1], "B190 " + tk["title"],
  "One topic. Drawn on 30 December 2026 on main 0.4.36. Every picture is the real app; what is new is set in. Checks: Full.",
  W, end + 20, legend("Left: the rule. Right: as it is, then new. Bottom: the criteria."))
