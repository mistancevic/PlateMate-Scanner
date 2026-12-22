# DT395: one button for voice. Coach Milan 22 December 2026, 17:07 and 17:10. Pictures: shotDT395.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, 0.4.22")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT395", json.load(open(f"{HERE}/assetsDT395.json")), json.load(open(f"{HERE}/sizesDT395.json")))
tk = json.load(open(f"{HERE}/ticketDT395.json"))
N = "<b>New:</b> "
card = [
  ("The request", "Coach Milan, 22 December, 17:07, on DT394 1b: this is a big block for letting us know about hands free and two calls to action. It is also separated from the settings below. How to resolve this? 17:10: yes, open and draw it."),
  ("Story", tk["story"]),
  ("What is wrong", "One setting stands in two places: a card on top asks, a row further down turns the same voice on and off. The first drawing put both into one row, but the row was cluttered and a box came after the tap. Coach Milan, 17:30: put the info somewhere where it takes no space, and once I tap voice, no popup."),
  ("The idea", "A microphone in the top right corner. One tap and it listens, one tap and it stops. The rest is one grey line. 19:11: it is tight on the space; so no words on the button. 19:26: in the top right corner, instead of Get it ready; so the name has the full width."),
  ("Where the text goes", "To Voice while cooking, behind Voice ›: what happens with my voice, and all I can say. One sentence stays in the grey line, because I must be able to read it before the phone listens."),
  ("What goes", "The card with two buttons, Buttons only, the row under Ask Chef Mealan."),
]
t.card("One button for voice", card)
y = 30
y = t.band(y, "As it is: 0.4.22", 4)
y = t.row(y, 0, "The same voice in two places", "", [
  ("a", "a-0", "The first cook", "now", "Both are marked. The card on top asks, with two buttons. The row under Ask Chef Mealan says Voice off and has Voice on and Voice ›. I tap Buttons only, then Step 1 ›."),
  ("b", "a-1", "Step 1", "now", "The card does not come back. The only place left is the row below, under the step and Ask Chef Mealan.")],
  ["Buttons only, Step 1 ›"])
y = t.band(y, "New: the microphone in the corner", 4)
y = t.row(y, 1, "Voice on, voice off", "One tap", [
  ("a", "n-a", "Get it ready", "new", N + "the microphone stands in the corner where Get it ready was; the lit number and the card below say where I am. Under the name one grey line, with Voice › at its end. I tap the microphone."),
  ("b", "n-b", "Voice is on", "new", N + "it listens, with no box. The microphone is blue; the line says what I can say. One more tap stops it.")],
  ["The microphone"])
y = t.row(y, 2, "On a step, and all about voice", "One tap per arrow", [
  ("a", "s-a", "Step 2", "new", N + "the same corner on every step. 2 is lit, so 2 of 3 is not needed. I tap Voice ›."),
  ("b", "s-b", "Voice while cooking", "new", N + "the text of today's card and all the words I can say are here, on top. The settings under them do not change. Back to cooking returns me to step 2.")],
  ["Voice ›"])
y = t.row(y, 3, "A long name", "", [
  ("a", "l-a", "Get it ready", "new", N + "the name has the full width, on as many lines as it needs.")],
  [])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "620")); agreeH = int(os.environ.get("AGREE_H", "1212"))
W = t.X(4) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release, 0.4.23.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT395 " + tk["title"],
  "Redrawn on 22 December 2026, 19:30, on 0.4.22. Every picture is the real app; the microphone and the line are set in. Checks: Middle. Kanban: Next. No Go yet.",
  W, end + 40, legend("Left: the request and the idea. Right: as it is, then the new flow. Bottom: the criteria."))
