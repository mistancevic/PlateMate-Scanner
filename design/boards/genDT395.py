# DT395: Cook hands free is one row. Coach Milan 22 December 2026, 17:07 and 17:10. Pictures: shotDT395.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.21")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT395", json.load(open(f"{HERE}/assetsDT395.json")), json.load(open(f"{HERE}/sizesDT395.json")))
tk = json.load(open(f"{HERE}/ticketDT395.json"))
N = "<b>New:</b> "
card = [
  ("The request", "Coach Milan, 22 December, 17:07, on DT394 1b: this is a big block for letting us know about hands free and two calls to action. It is also separated from the settings below. How to resolve this? 17:10: yes, open and draw it."),
  ("Story", tk["story"]),
  ("What is wrong", "One setting stands in two places. The card on top asks about voice; the row further down turns the same voice on and off. The card comes at the first cook, when I want to see the list."),
  ("The idea", "One row, under the recipe's name, on every step. It turns voice on and off and leads to the settings. If I tap nothing, voice stays off. The text about the microphone opens at my first Voice on, because I must be able to read it before the phone listens."),
  ("What goes", "The card with two buttons, Buttons only, and the row under Ask Chef Mealan."),
  ("What stays", "Every word about the microphone, Voice › with its settings, and all I can say."),
  ("With DT394", "The top of the screen (Steps, the name, For 3 servings) is DT394's, drawn here as it will be. DT394 is built first."),
]
t.card("Cook hands free is one row", card)
y = 30
y = t.band(y, "As it is: main 0.4.21", 4)
y = t.row(y, 0, "The same voice in two places", "", [
  ("a", "a-0", "The first cook", "now", "Both are marked. The card on top asks, with two buttons. The row under Ask Chef Mealan says Voice off and has Voice on and Voice ›. I tap Buttons only, then Step 1 ›."),
  ("b", "a-1", "Step 1", "now", "The card does not come back. The only place left is the row below, under the step and Ask Chef Mealan.")],
  ["Buttons only, Step 1 ›"])
y = t.band(y, "New: one row under the name", 4)
y = t.row(y, 1, "I turn voice on for the first time", "One tap per arrow", [
  ("a", "n-a", "Get it ready", "new", N + "one row: Cook hands free, Voice › for the settings, Voice on on the right. No card, no lower row. If I tap nothing, voice stays off. I tap Voice on."),
  ("b", "n-b", "Only the first time", "new", N + "the text of today's card, whole. The ✕ closes it and voice stays off. I tap Turn voice on, and only then the phone listens."),
  ("c", "n-c", "Voice is on", "new", N + "the same row, green dot: Listening. Say next, back, repeat. Voice off stands where Voice on stood. I tap the words."),
  ("d", "n-d", "All I can say", "new", N + "the row opens and lists every word. A second tap closes it.")],
  ["Voice on", "Turn voice on", "The words"])
y = t.row(y, 2, "On a step, and the settings", "One tap per arrow", [
  ("a", "s-a", "Step 2", "new", N + "the row stands in the same place on every step. I tap Voice ›."),
  ("b", "s-b", "Voice while cooking", "same", "<b>No change:</b> read aloud, voices, speed, cut in. Back to cooking returns me to step 2.")],
  ["Voice ›"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "630")); agreeH = int(os.environ.get("AGREE_H", "1030"))
W = t.X(4) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release, 0.4.23.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT395 " + tk["title"],
  "Drawn on 22 December 2026 on main 0.4.21, with the top of DT394. Every picture is the real app; the row and the box are set in. Checks: Middle. Kanban: Next. No Go yet.",
  W, end + 40, legend("Left: the request and the idea. Right: as it is, then the new flow. Bottom: the criteria."))
