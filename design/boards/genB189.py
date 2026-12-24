# B189: Health counts only after the foods have arrived. Coach Milan 24 December 2026, 15:52: Draw. Pictures: shotB189.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, 0.4.23")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("B189", json.load(open(f"{HERE}/assetsB189.json")), json.load(open(f"{HERE}/sizesB189.json")))
tk = json.load(open(f"{HERE}/ticketB189.json"))
N = "<b>New:</b> "
card = [
  ("The request", "Coach Milan, 24 December, 15:22, on an open alarm: what is this one? Records missing, foods: 20 to 0. The foods are all there."),
  ("Story", tk["story"]),
  ("What is wrong", "Sometimes the app starts on a phone without its stored copy. It then fetches the foods from the account. The report counts a moment too early, before they are on the phone, and says 0."),
  ("When it happens", table(["The app starts", "Reported today", "New"], [
    ["As every day, the copy is there", "20", "20"],
    ["The browser cleared its stored data", "0", "20"],
    ["In a second browser on the same phone", "0", "20"],
    ["On a new phone", "0", "20"],
    ["Signed out and in again", "0, by the code", "20"]])),
  ("The idea", "Count after the foods, recipes and meals have arrived. And let the alarm say if the phone's copy was there, so the next one tells us more."),
  ("Your data", "Nothing you stored changes. Only the count waits."),
]
t.card("A false alarm: the count came too early", card)
y = 30
y = t.band(y, "As it is: 0.4.23", 2)
y = t.row(y, 1, "The foods are there, the alarm says 0", "", [
  ("a", "a-foods", "Foods, on that phone", "now", "The browser had cleared its stored data. The app opened and fetched the foods: 20 in your foods. Nothing is missing."),
  ("b", "a-alarm", "Health, the owner", "now", "The report went out before the 20 were on the phone. It said 0, and an alarm opened.")],
  ["The report counts"])
y = t.band(y, "New: count when they are there", 2)
y = t.row(y, 2, "The same start", "", [
  ("a", "a-foods", "Foods, on that phone", "same", "The same start, the same 20 foods."),
  ("b", "n-none", "Health, the owner", "new", N + "the report waits for the foods and says 20. No alarm.")],
  ["The report counts"])
y = t.row(y, 3, "A real loss", "The alarm opens as today", [
  ("a", "n-gone", "The copy was gone", "new", N + "one row and one line in the log. The phone had no copy and the account gave 0 foods. So look at the account."),
  ("b", "n-there", "The copy was there", "new", N + "the phone opened with its copy, and the foods are gone all the same. So look at the app.")],
  [""])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "640")); agreeH = int(os.environ.get("AGREE_H", "1190"))
W = t.X(3) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release, 0.4.24.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "B189 " + tk["title"],
  "Drawn on 24 December 2026 on 0.4.23. Every picture is the real app; the new row and line are set in. Checks: Full. Kanban: Next, before DT391. Waits for your Go.",
  W, end + 40, legend("Left: the request and the idea. Right: as it is, then new. Bottom: the criteria."))
