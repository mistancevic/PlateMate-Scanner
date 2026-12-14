# DT378 (build chat, 14 December 2026): Chef Mealan installs as an app. As it is: Coach Milan's phone, his screenshots of
# 14 December 23:21. New: the real app (main 0.4.12), and Android's long-press menu drawn onto his home screen.
# Run: python3 genDT378.py <out.dc.html>
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, on Coach Milan's phone")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT378", json.load(open(f"{HERE}/assetsDT378.json")), json.load(open(f"{HERE}/sizesDT378.json")))
tk = json.load(open(f"{HERE}/ticketDT378.json"))
words = table(["Shortcut", "English", "Srpski", "German", "Opens"], [
  ["1", "Plate", "Tanjir", "Teller", "/plate"],
  ["2", "Barcode", "Bar kod", "Barcode", "/today?camera=barcode (new)"],
  ["3", "Chef", "Chef", "Chef", "/today?chef (new)"]])
card = [
  ("What this is", "A ticket opened at Coach Milan's word, 14 December 2026, after he asked for an Android widget. Release 0.4.13."),
  ("1. The request", ""),
  ("Opportunity", "<b>Where it comes from:</b> Coach Milan's own phone, 14 December 2026, 23:21 (DT378.1). <b>The job:</b> open my app from the home screen and get to what I do most. <b>What stood in the way:</b> looks broken: the app opens in Chrome's frame, with the name and the address on top, and is full screen only after a scroll. <b>Why now:</b> before 0.4.12 reaches the testers, who start from the same icon."),
  ("Problem", "The icon is a plain shortcut, not an installed app: chefmealan.com has no web app manifest. So the app opens as a web page in Chrome's frame, and a long press on the icon offers nothing of the app."),
  ("Story", tk["story"]),
  ("In Coach Milan's words", "23:10: are we able to create a widget for Android. 23:22: whatever is possible. I have already the live app on the home screen as an icon and shortcut. There was a change recently, so it is not anymore full screen from the very start but after the scroll. 23:28: Yes (draw it)."),
  ("2. The solution and the decision", ""),
  ("Now", "His home screen holds the icon (DT378.1a). A tap opens Today under Chrome's bar: Chef Mealan, chefmealan.com, ⋮ (1b). After a scroll the bar is gone (1c)."),
  ("Proposed", "A web app manifest. Chrome then offers Install app: the icon opens the app full screen from the start (DT378.2), and a long press on it offers Plate, Barcode and Chef (DT378.3 to 5), the same doors as the bottom menu and its holds. Once for each person: remove the old icon and install from Chrome's menu."),
  ("Looked at, not chosen", "A real widget with live numbers on the home screen: Android widgets need a native app (Play Store, signing, a safe way for the widget to read the account). A project of its own, after pricing and OP8."),
  ("Decision", "Coach Milan, Go 14 December 2026, 23:48. Built as 0.4.13."),
  ("3. Product model", "No change: the bottom menu (R8) and its doors stay; the icon only opens them."),
  ("4. Words", ""),
  ("The shortcuts", words),
]
t.card("Chef Mealan installs as an app", card)
y = 30
y = t.band(y, "As it is: his phone, 14 December 23:21, live 0.4.2: a plain shortcut, opened in Chrome's frame", 4)
y = t.row(y, 1, "The icon", "a shortcut, no manifest", [
  ("a", "a-1a", "Home screen", "now", "Chef Mealan among his apps: a shortcut Chrome made from chefmealan.com."),
  ("b", "a-1b", "Opened", "now", "Chrome's bar on top: Chef Mealan, chefmealan.com, ⋮. Not full screen."),
  ("c", "a-1c", "After a scroll", "now", "The bar is gone only once the page scrolls.")],
  ["the icon", "a scroll"])
y = t.band(y, "New: installed as an app", 4)
y = t.row(y, 2, "Tap the icon", "full screen from the start", [
  ("a", "n-2a", "Home screen", "new", "<b>New:</b> the same icon, installed from Chrome's menu (Install app)."),
  ("b", "n-2b", "Today", "new", "<b>New:</b> no Chrome bar, before any scroll. Real app, main 0.4.12.")],
  ["the icon"])
y = t.row(y, 3, "Long press: Plate", "", [
  ("a", "n-3a", "The icon's menu", "new", "<b>New, drawn:</b> Plate, Barcode, Chef. Android shows it from the manifest."),
  ("b", "n-3b", "The Plate", "new", "The Plate, with the plate I left on it. No change inside the app.")],
  ["Plate"])
y = t.row(y, 4, "Long press: Barcode", "", [
  ("a", "n-4a", "The icon's menu", "new", "<b>New, drawn:</b> Barcode."),
  ("b", "n-4b", "The camera", "new", "The camera in Barcode mode, as the hold on Plate opens it. What it reads lands on the Plate.")],
  ["Barcode"])
y = t.row(y, 5, "Long press: Chef", "", [
  ("a", "n-5a", "The icon's menu", "new", "<b>New, drawn:</b> Chef."),
  ("b", "n-5b", "The conversation", "new", "The conversation with Chef Mealan over Today, as a tap on Chef opens it.")],
  ["Chef"])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1700")); agreeH = int(os.environ.get("AGREE_H", "1000"))
W = t.X(3) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.13. Go 14 December 2026, 23:48; built.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT378 Chef Mealan installs as an app: full screen from the start, shortcuts on its icon",
  "Drawn 14 December 2026 by the build chat. As it is: Coach Milan's phone. New: the real app, main 0.4.12; the icon's long-press menu drawn. Kanban: Next.",
  W, end + 40, legend("Left: the request, the decision, the words. Right: as it is on his phone, then the new flows. Bottom: the agreement."))
