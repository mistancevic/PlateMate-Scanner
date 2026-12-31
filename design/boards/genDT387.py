# DT387, drawn 31 December 2026 on main 0.4.41. Pictures: shotDT387.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, legend, write
GN.NH = 67
GN.CH["now"] = ("#53627f", "As it is, 0.4.41")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT387", json.load(open(f"{HERE}/assetsDT387.json")), json.load(open(f"{HERE}/sizesDT387.json")))
tk = json.load(open(f"{HERE}/ticketDT387.json"))
N = 3
W = t.X(N) - 90 + 40 + 36
t.card(tk["title"], [
  ("Topic", "One topic: where my plan is kept."),
  ("The request", "Found while building B187, 20 December. Coach Milan, 31 December, 18:16: Yes to this ticket first. 20:09: draw it with the six rules."),
  ("Story", tk["story"]),
  ("What is wrong", "The plan is on the phone alone. <b>Sign out deletes it, and nothing warns me.</b> A second phone has a plan of its own."),
  ("The six rules", "<b>1. One plan in my account.</b> Every phone shows it. Signing out loses nothing.<br><b>2. Slot by slot.</b> Lunch planned on one phone and dinner on the other: both stay.<br><b>3. The same slot on both phones:</b> the later change counts. The other meal is not deleted, it is kept with my past meals.<br><b>4. The first time,</b> two plans are put together. Where both have a meal, the one from the phone opened first stays. The other is kept.<br><b>5. No connection:</b> it works as today and is sent later.<br><b>6. No new screen, no question.</b> Sign out warns only if something is not in the account yet."),
  ("Protection", "The phone keeps its copy. If the account does not answer, the plan on the phone stays as it is."),
  ("Added at 21:02, after your question", "Coach Milan: is this really going to solve it, did we miss something? Four cases were missing:<br><b>1.</b> A phone with an old plan could count a meal I replaced, or write it to my Google Calendar. It reads the account first (AC13).<br><b>2.</b> A change the app makes by itself could win over mine. Only my changes count (AC14).<br><b>3.</b> A meal whose time passes while I am signed out would never count (AC15).<br><b>4.</b> A phone without a connection could count the wrong meal (AC16)."),
  ("The product model", "No change."),
  ("New words", "None."),
  ("Good to know", "No page shows a kept meal yet. That is B188."),
  ("Not in this ticket", "Shopping lists and a planned trip are also on the phone alone. They need a ticket of their own."),
])
y = 30
y = t.band(y, "As it is: 0.4.41", N)
y = t.row(y, 1, "I sign out and sign in again", "", [
  ("a", "n-1", "The Plan", "now", "Friday is planned."),
  ("b", "n-2", "Menu", "now", "Tap Sign out. No warning about the plan."),
  ("c", "n-3", "Signed in again", "now", "Friday is empty. A second phone shows the same.")], [])
y = t.band(y, "New: one plan in my account", N)
y = t.row(y, 2, "I sign in again, or use a second phone", "", [
  ("a", "a-1", "Signed in again", "new", "Friday is as I planned it. (The blue line only marks what is new.)"),
  ("b", "a-1", "My second phone", "new", "The same plan.")], [])
y = t.row(y, 3, "Two slots, two phones", "", [
  ("a", "b-1", "Phone 1", "same", "I plan lunch."),
  ("b", "b-2", "Phone 2", "same", "I plan dinner."),
  ("c", "b-3", "Both phones", "new", "Both meals are there.")], [])
y = t.row(y, 4, "The same slot on both phones", "", [
  ("a", "c-1", "Phone 1, at 18:00", "same", "Salmon for dinner."),
  ("b", "c-2", "Phone 2, at 19:00", "same", "Burger for dinner."),
  ("c", "c-3", "Both phones", "new", "The later one counts: the burger. The salmon is kept with my past meals.")], [])
y = t.row(y, 5, "The first time, with two different plans", "", [
  ("a", "d-1", "Phone 1, opened first", "now", "Breakfast and dinner."),
  ("b", "d-2", "Phone 2", "now", "Lunch, and another dinner."),
  ("c", "d-3", "Both phones", "new", "Put together. The salmon stays, the burger is kept.")], [])
y = t.row(y, 6, "Sign out too early", "", [
  ("a", "e-1", "Menu", "new", "The warning of today. Now it also comes when my plan is not in the account yet.")], [])
ya = max(y, 30 + int(os.environ.get("CARD_H", "1700")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One release, planned as 0.4.42.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "1240")))
write(t, sys.argv[1], "DT387 " + tk["title"],
  "One topic. Drawn on 31 December 2026 on main 0.4.41. Every picture is the real app on a test account. Checks: Full.",
  W, end + 20, legend("Left: the six rules. Right: as it is, then new. Bottom: the criteria."))
