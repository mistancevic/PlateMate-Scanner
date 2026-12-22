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
  ("19:53", "Coach Milan: why 1 of 4, when the steps are 1, 2, 3? What is the small Step 1 button for? And Chef Mealan should have the microphone on to be asked, maybe with Hey Chef. So: the count names the foods, the small button goes, and Hey Chef wakes Chef Mealan, also when I pause after it."),
  ("What goes", "The card with two buttons, Buttons only, the row under Ask Chef Mealan, Get it ready and 2 of 3 in the corner, the small Step 1 button."),
]
t.card("One button for voice", card)
y = 30
y = t.band(y, "As it is: 0.4.22", 4)
y = t.row(y, 0, "The same voice in two places", "", [
  ("a", "a-0", "The first cook", "now", "Both are marked. The card on top asks, with two buttons. The row under Ask Chef Mealan says Voice off and has Voice on and Voice ›. I tap Buttons only, then Step 1 ›."),
  ("b", "a-1", "Step 1", "now", "The card does not come back. The only place left is the row below, under the step and Ask Chef Mealan.")],
  ["Buttons only, Step 1 ›"])
y = t.band(y, "New: the microphone in the corner", 4)
y = t.row(y, 1, "I turn voice on and put out the foods", "One tap per arrow", [
  ("a", "n-a", "Get it ready", "new", N + "the microphone in the corner. The count says what it counts: 0 of 4 foods. The small Step 1 button is gone; the 1 on top does the same. I tap the microphone."),
  ("b", "n-b", "Voice is on", "new", N + "it listens, with no box. The line says next, back, or Hey Chef and your question. I tick two foods and scroll."),
  ("c", "n-c", "Scrolled", "new", N + "the top row stays: Close and the microphone are always there. A small phone, two foods ticked: 2 of 4 foods."),
  ("d", "n-d", "All ready", "new", N + "4 of 4 foods. Step 1 comes under the list, as today.")],
  ["The microphone", "Two ticks, scroll", "Two more ticks"])
y = t.row(y, 2, "Hey Chef", "I say it, I tap nothing", [
  ("a", "h-a", "Hey Chef", "new", N + "I say Hey Chef and pause. Chef Mealan says Yes? and waits for my question. Today it says: Sorry, say that again?"),
  ("b", "h-b", "The answer", "new", N + "I ask: can I use butter? The answer is on the screen and read aloud, in the card the app has today. In one go it works too: Hey Chef, can I use butter?")],
  ["I ask"])
y = t.row(y, 3, "On a step, and all about voice", "One tap per arrow", [
  ("a", "s-a", "Step 2", "new", N + "the same corner on every step. 2 is lit, so 2 of 3 is not needed. I tap Voice ›."),
  ("b", "s-b", "Voice while cooking", "new", N + "the text of today's card, corrected: a question that starts with Chef goes to the AI, as text. Under it all the words I can say. The settings do not change.")],
  ["Voice ›"])
y = t.row(y, 4, "A long name", "", [
  ("a", "l-a", "Get it ready", "new", N + "the name has the full width, on as many lines as it needs.")],
  [])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "755")); agreeH = int(os.environ.get("AGREE_H", "1805"))
W = t.X(4) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release, 0.4.23.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT395 " + tk["title"],
  "Redrawn on 22 December 2026, 20:00, on 0.4.22. Every picture is the real app; the new parts are set in. Checks: Middle. Kanban: Next. No Go yet.",
  W, end + 40, legend("Left: the request and the idea. Right: as it is, then the new flow. Bottom: the criteria."))
