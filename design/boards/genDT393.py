# DT393: the Plate's tag says where the plate counts, not Draft. Drawn 25 December 2026 on main 0.4.26. Pictures: shotDT393.cjs.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, 0.4.26")
GN.CH["new"] = ("#2a72d9", "New, drawn for your approval")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT393", json.load(open(f"{HERE}/assetsDT393.json")), json.load(open(f"{HERE}/sizesDT393.json")))
tk = json.load(open(f"{HERE}/ticketDT393.json"))
N = "<b>New:</b> "
W = t.X(6) - 90 + 40 + 36
t.card("The Plate's tag says where it counts", [
  ("The request", "Coach Milan, 21 December, 15:09: how is it Draft even after 30 minutes of work and so many things done there?"),
  ("Story", tk["story"]),
  ("What is wrong", "Everything on the Plate saves by itself, so nothing there is a draft. The tag only means: this plate is in no slot. It reads as: this is not finished."),
  ("The rule", table(["The plate is", "The tag says"], [
    ["In no slot, empty or full", "Nothing, no tag"],
    ["In a slot of today", "Dinner, today"],
    ["In a slot of tomorrow", "Dinner, tomorrow"],
    ["In a slot of another day", "Dinner, Thu 19"]])),
  ("Why no tag in no slot", "The Plan block under the name already says it: Pick a day and a time slot, and it counts there. One place says it, once."),
  ("Why it helps in a slot", "The top bar stays when I scroll. So I see where my changes count while I add foods, and one tap opens Plan it."),
  ("The product model changes", "R9, version 3.13, written first after your Go:<br><br><b>The tag at the top says where the plate counts: its time slot and its day (Dinner, today). A tap on it opens Plan it. A plate in no slot has no tag.</b><br><br>And the word <b>My recipe, New</b> goes from the list of words. In its place: <b>Tag of the Plate</b>: the slot and the day where the plate counts."),
  ("What R9 says today", "The tag at the top says where my changes go: My recipe while I edit one of mine, New for everything else. (3.6.) It was never built, and Recipe builder has its own screen since 3.10."),
  ("New words", "None. The slots and the days have their words in all three languages."),
])
y = 30
y = t.band(y, "As it is: 0.4.26", 6)
y = t.row(y, 1, "Draft, then In Plan", "", [
  ("a", "w-1a", "Plate, empty", "now", "Draft, before I did anything."),
  ("b", "w-1b", "Plate, with foods", "now", "Still Draft, however long I work on it. I tap Plan it."),
  ("c", "w-1c", "Plan it", "now", "I pick Dinner."),
  ("d", "w-1d", "Plate, in Dinner", "now", "In Plan. It does not say where.")],
  ["Add foods", "Plan it", "Dinner"])
y = t.band(y, "New: no tag, or the slot and its day", 6)
y = t.row(y, 2, "The same plate", "", [
  ("a", "n-2a", "Plate, empty", "new", N + "nothing beside Plate."),
  ("b", "n-2b", "Plate, with foods", "new", N + "still nothing. The Plan block says what is open. I tap Plan it."),
  ("c", "n-2c", "Plan it", "same", "I pick Dinner."),
  ("d", "n-2d", "Plate, in Dinner", "new", N + "the tag says Dinner, today."),
  ("e", "n-2e", "The same page, further down", "new", N + "the tag stays in sight while I scroll. I tap it."),
  ("f", "n-2f", "Plan it", "same", "It opens on that day. Here I move the plate, or take it out with the cross. Out of the slot, the tag goes, as in 2b.")],
  ["Add foods", "Plan it", "Dinner", "Scroll", "The tag"])
y = t.band(y, "New: other days, and the longest words", 6)
y = t.row(y, 3, "Another day, a meal that has passed, 360 px", "", [
  ("a", "n-3a", "Dinner of tomorrow", "new", N + "the day changes with the slot."),
  ("b", "n-3b", "Lunch, its time has passed", "new", N + "the same words. It counts already, as today."),
  ("c", "n-3c", "Srpski, 360 px", "new", N + "the words of the Plan block. They fit."),
  ("d", "n-3d", "German, 360 px", "new", N + "the longest one. It fits.")],
  ["", "", ""])
ya = max(y, 30 + int(os.environ.get("CARD_H", "1100")) + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built. One Go, one release, 0.4.27.</div>')
end = t.agreement(ya + 70, W - 76, tk, int(os.environ.get("AGREE_H", "700")))
write(t, sys.argv[1], "DT393 " + tk["title"],
  "Drawn on 25 December 2026 on main 0.4.26. Every picture is the real app; only the tag's words are changed in the new screens. Checks: Middle. Waits for your Go.",
  W, end + 40, legend("Left: the rule and the model's text. Right: as it is, then the new flow. Bottom: the criteria."))
