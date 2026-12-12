# B182 (build chat, 12 December 2026): a barcode Open Food Facts does not know says the database is unavailable. Pictures from
# shotB182.cjs: the real app, main 0.4.7, with its server's answers from Open Food Facts faked (offmockB182.cjs).
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.7")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("B182", json.load(open(f"{HERE}/assetsB182.json")), json.load(open(f"{HERE}/sizesB182.json")))
tk = json.load(open(f"{HERE}/ticketB182.json"))
N = "<b>New:</b> "
metric = table(["What Open Food Facts answered", "As it is, 0.4.7", "New"], [
  ["404, product not found", "Product database unavailable", "Not in the Open Food Facts database yet., Photograph the label"],
  ["429 or 503, past its read limit", "Product database unavailable", "The Open Food Facts database is busy…, Photograph the label"],
  ["Any other error", "Product database unavailable", "The Open Food Facts database is not available"],
  ["Taps from the message to reading the label", "3: ✕, Photo of a meal or a pack, Label", "1: Photograph the label"],
  ["Questions to Open Food Facts for one pack in a day", "one at every scan", "1"]])
card = [
  ("What this is", "A bug fix, opened at Coach Milan's word, 12 December 2026, 18:45. Release 0.4.8."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan on his phone, 12 December 2026, 18:36 and 18:40, with a screenshot: reading a barcode came back with Product database unavailable. Try a label photo or manual entry. The job: scan a pack and get its food, or know at once what to do instead. What stood in the way: a bug; the message blames the database when the product is only missing from it."),
  ("Problem", "Our server reads every answer of Open Food Facts that is not 200 as the database being down. Open Food Facts answers 404 for a barcode it does not know, and 429 or 503 when its read limits are passed: 15 product reads a minute per address, and our server is one address for every phone. Each ends as Product database unavailable, and the message points away from the next step."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "12 December 2026, 18:36: And reading barcode was reflected back with an error from the source, I think. 18:43: Yes. Bug ticket for the barcode issue. 18:54: Draw it."),
  ("Reproduced", "12 December 2026 on main 0.4.7, its server with Open Food Facts' answers faked: 404 with status 0 (product not found) and 429 (Too Many Requests) both give 502 and Product database unavailable, on the Plate (B182.1c) and on Foods, Add a food, Barcode. The cause: server.ts, /api/product/:barcode, checks for an error before it checks for not found."),
  ("2. The solution and the decision", ""),
  ("Now, main 0.4.7", "One message for every failed lookup: Product database unavailable. Try a label photo or manual entry. To read the label I close it, open the camera again and switch to Label."),
  ("Proposed", "Three answers, three messages, each naming Open Food Facts (Coach Milan 19:11). Not found: Not in the Open Food Facts database yet., with Photograph the label. Busy: The Open Food Facts database is busy. Try again in a minute, or photograph the label., with the same button. A real outage: The Open Food Facts database is not available. Try a label photo or manual entry. The button opens the camera on Label with the barcode kept. Our server keeps each barcode's answer for 24 hours, so one pack asks Open Food Facts once."),
  ("Looked at, not chosen", "The short name OFF: nobody outside the code knows it, and the data's licence asks us to name the source; Open Food Facts in full. Open Food Facts' newest API (v3): the same limits, a bigger change. Asking Open Food Facts from each phone: its limit is then per phone, but the lookup leaves our server's checks and Members' foods. Reading the label at once, with no button: it opens the camera without being asked."),
  ("Decision", "Coach Milan, 18:54: Draw it. 19:03: the button on the right. 19:11: Yes, name Open Food Facts in the three messages. 19:14: the ✕ in the top right corner. 19:16: add database, OFF is confusing; the button and the ✕ looked bad: the layout redrawn (19:21: Draw so I can see). The Go comes on this board."),
  ("3. The metric", ""),
  ("Counted", metric),
  ("Not shown by the pictures", "Foods, Add a food, Barcode: the same messages. Srpski and German at 360 px. The server's memory of a barcode for 24 hours (AC4)."),
]
t.card("A barcode Open Food Facts does not know", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.7: a barcode Open Food Facts does not know", 3)
y = t.row(y, 1, "A pack's barcode on the Plate", "the message blames the database", [
  ("a", "a-1a", "The empty Plate", "now", "I tap <b>Photo of a meal or a pack</b>."),
  ("b", "a-1b", "Barcode: the code read", "now", "The camera on Barcode read 4260345270999. I tap <b>Use the code only</b>."),
  ("c", "a-1c", "Product database unavailable", "now", "Open Food Facts answered 404, product not found. The message says the database is unavailable. To read the label: ✕, the camera again, Label.")],
  ["I tap Photo of<br>a meal or a pack", "I tap Use the<br>code only"])
y = t.band(y, "New: not in the Open Food Facts database yet; one tap to the label", 3)
y = t.row(y, 2, "The same pack", "1 tap from the message to the label", [
  ("a", "n-2a", "Not in the database yet", "new", N + "the message says <b>Not in the Open Food Facts database yet.</b> with one button, <b>Photograph the label</b>: the words and the ✕ on the first row, the button alone on its own row, its right edge on the ✕\'s right edge."),
  ("b", "n-2b", "Label, the code kept", "new", N + "the camera opens on <b>Label</b>. A line says <b>Barcode 4260345270999 · kept with this food</b>. The food read from the label keeps it.")],
  ["I tap<br>Photograph<br>the label"])
y = t.band(y, "New: Open Food Facts is busy (its read limit)", 3)
y = t.row(y, 3, "Past the read limit", "429 or 503", [
  ("a", "n-3a", "The database is busy", "new", N + "<b>The Open Food Facts database is busy. Try again in a minute, or photograph the label.</b> With Photograph the label, as in B182.2a.")], [])
y = t.band(y, "New words: Open Food Facts really down", 3)
y = t.row(y, 4, "Any other error", "the same step, the source named", [
  ("a", "n-4a", "The database is not available", "new", N + "an outage, a timeout or a server error: <b>The Open Food Facts database is not available. Try a label photo or manual entry.</b> Today it says Product database unavailable.")], [])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "2600")); agreeH = int(os.environ.get("AGREE_H", "1100"))
W = t.X(6) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.8. Drawn for Coach Milan\'s Go.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "B182 A barcode Open Food Facts does not know says the database is unavailable",
  "Drawn 12 December 2026 by the build chat, for Coach Milan's Go. Pictures from the real app, main 0.4.7, its server's answers from Open Food Facts faked; the new message and the Label line drawn into the real pages.",
  W, end + 40, legend("Left: the request, the decision, the metric. Right: the flow as it is, then each new flow. Bottom: the agreement. Drawn in English."))
