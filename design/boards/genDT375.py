# DT375 (build chat, 16 December 2026, 08:27: Draw): Prepare it starts from the meal in the Plan and on Today. Pictures from
# shotDT375.cjs: the real app of main 0.4.16, and the same pages with the new buttons set in.
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import genNavTicket as GN
from genNavTicket import T, table, legend, write
GN.CH["now"] = ("#53627f", "As it is, main 0.4.16")
HERE = os.path.dirname(os.path.abspath(__file__))
t = T("DT375", json.load(open(f"{HERE}/assetsDT375.json")), json.load(open(f"{HERE}/sizesDT375.json")))
tk = json.load(open(f"{HERE}/ticketDT375.json"))
N = "<b>New:</b> "
metric = table(["Cook a planned meal", "As it is, 0.4.16", "New"], [
  ["From Today: taps to the cook", "2, and 2,480 px to scroll", "1"],
  ["From the Plan: taps to the cook", "Not possible", "2"],
  ["Taps to log it after Cooked", "2: I ate it, Which meal was it?", "1"],
  ["Times the soup stands on Today", "2", "1"]])
card = [
  ("What this is", "A start that is missing, and a cook that forgets its meal. Release 0.4.17."),
  ("1. The request", ""),
  ("Opportunity", "Coach Milan, 12 December 2026, 08:14: the start of Prepare it in the Plan and on Today is a ticket of its own (from DT371). 16 December, 08:27: Draw, after the suggestion that Prepare it stays on the Plate too. What stood in the way: the feature is missing; too many steps."),
  ("Problem", "I planned Lentil soup for tonight and want to cook it. From the Plan I find no way to start. From Today I scroll to the end of a long page. And once it is cooked, the app has forgotten that it was my dinner: the soup stands on Today twice, and I ate it asks which meal it was."),
  ("Story", tk["story"]),
  ("2. The solution", ""),
  ("Now, main 0.4.16", "Today: the meal's page has Prepare it only at the end of the Steps (1b). The Plan: the same page has none at all (2b), and the Plate, opened from there, has none either (2c)."),
  ("Proposed, the button", "On Today the next meal's row gets Prepare it, next to I ate it. Every planned meal with steps gets it on its page, in the card with its meal and time, from Today and from the Plan."),
  ("Proposed, the meal", "The cook knows which meal it is for. Cooking now, Cooked and Eaten all show in that meal's place, on Today and in the Plan. Also for a meal of another day: cook on Sunday, eat on Monday."),
  ("Prepare it stays on the Plate", "It is the only start for a plate in no meal. Both doors open the same step by step mode."),
  ("Looked at, not proposed", "Prepare it on every row of the Plan: a day of five meals would show five buttons, and the rows hold − and + and the swipe already. Prepare it in place of I ate it: I may eat the soup without cooking it here."),
  ("3. Product model: no change", "It builds on R3 (with steps the button says Prepare it), R9 (a planned meal counts only once I ate it) and R11 (preparing does not touch my plate)."),
  ("4. The metric", ""),
  ("Counted", metric),
]
t.card("Cook the meal from where it is planned", card)
y = 30
y = t.band(y, "The app as it is, main 0.4.16", 6)
y = t.row(y, 1, "From Today", "2 taps and a long scroll; then the cook forgets its meal", [
  ("a", "a-1a", "Today", "now", "Lentil soup is planned for dinner at 20:00. I want to cook it. I tap the row."),
  ("b", "a-1b", "The meal's page", "now", "The card on top has no Prepare it. I scroll 2,480 px, past the photos, the numbers, the foods and the steps. There it stands."),
  ("c", "a-1c", "Prepare it", "now", "Get it ready, then the 4 steps."),
  ("d", "a-1d", "The end", "now", "I tap Cooked."),
  ("e", "a-1e", "Today again", "now", "<b>The soup stands here twice:</b> planned for dinner, and cooked with no meal yet. I tap I ate it."),
  ("f", "a-1f", "Which meal was it?", "now", "The app asks what it knew when I started: dinner.")],
  ["Lentil soup", "Prepare it", "the 4 steps", "Cooked", "I ate it"])
y = t.row(y, 2, "From the Plan", "no way to the cook", [
  ("a", "a-2a", "The Plan", "now", "The same dinner. I tap it."),
  ("b", "a-2b", "The meal's page", "now", "<b>No Prepare it,</b> not on top and not at the end of the steps. The one button down there is Change it on the Plate."),
  ("c", "a-2c", "The Plate", "now", "No Prepare it here either. And my chicken and rice had to leave the Plate for it.")],
  ["Lentil soup", "Change it on the Plate"])
y = t.band(y, "New: from the meal", 6)
y = t.row(y, 3, "From Today", "1 tap to the cook, 1 tap to log it", [
  ("a", "n-3a", "Today", "new", N + "the next meal's row has Prepare it on the right, when the meal has steps. I ate it stands beside it, outlined. Breakfast has no steps: No change."),
  ("b", "a-1c", "Prepare it", "same", "No change."),
  ("c", "a-1d", "The end", "same", "No change. I tap Cooked."),
  ("d", "n-3d", "Today again", "new", N + "the soup stands once, in dinner's place: Cooked, ready to eat. I ate it is the filled button now."),
  ("e", "n-3e", "Eaten", "new", N + "one tap logs it as dinner, with the portion the Plan holds. Nothing is asked.")],
  ["Prepare it", "the 4 steps", "Cooked", "I ate it"])
y = t.row(y, 4, "From the meal's page, and Close in the middle", "", [
  ("a", "n-4a", "The meal's page, from Today", "new", N + "Prepare it on a row of its own, on the right. All other buttons keep their places. It stays at the end of the Steps too."),
  ("b", "a-1c", "Prepare it", "same", "No change. I tap Close."),
  ("c", "n-4c", "Dinner waits", "new", N + "Close leads back to where I started. Dinner says Cooking now, with the step, and Go on. My chicken and rice is on the Plate as I left it.")],
  ["Prepare it", "Close, then Today"])
y = t.row(y, 5, "From the Plan", "2 taps to the cook", [
  ("a", "a-2a", "The Plan", "same", "No change. I tap Lentil soup."),
  ("b", "n-5b", "The meal's page", "new", N + "Prepare it, the same button in the same place. And at the end of the Steps, where it was missing."),
  ("c", "a-1d", "The cook, at its end", "same", "No change. Cooked leads to Today, as in 3d."),
  ("d", "n-5d", "The Plan", "new", N + "dinner says Cooked, ready to eat here too, with I ate it on the right.")],
  ["Lentil soup", "Prepare it", "Cooked, then Plan"])
y = t.row(y, 6, "Cook on Sunday for Monday", "meal prep", [
  ("a", "n-6a", "The Plan, Monday", "same", "No change. Lunch on Monday is Lentil soup. I tap it on Sunday at 18:00."),
  ("b", "n-6b", "The meal's page", "new", N + "Prepare it, for Monday's lunch."),
  ("c", "n-6c", "Today, Sunday", "new", N + "the line says what it is for: Monday's lunch. Nothing asks tonight whether I ate it. The dinner above is another meal; it stays planned."),
  ("d", "n-6d", "The Plan, Monday", "new", N + "lunch says Cooked, ready to eat. No I ate it yet: Monday is ahead."),
  ("e", "n-6e", "Today, Monday", "new", N + "lunch is ready in its place, with I ate it.")],
  ["Lentil soup", "Prepare it, then Cooked", "Plan, Mon 16", "the next day"])
y = t.row(y, 7, "No steps", "", [
  ("a", "n-7a", "Skyr with oats", "same", "No change. No steps, so no Prepare it (R3).")], [])
y = t.row(y, 8, "Srpski and German, 360 px", "every button fits", [
  ("a", "n-8a", "Srpski, Today", "new", N + "Pripremi, next to Pojeo sam."),
  ("b", "n-8b", "Srpski, the meal's page", "new", N + "the same button."),
  ("c", "n-8c", "German, Today", "new", N + "Zubereiten, next to Gegessen."),
  ("d", "n-8d", "German, the meal's page", "new", N + "the same button.")], [])
rowsEnd = y
cardH = int(os.environ.get("CARD_H", "1900")); agreeH = int(os.environ.get("AGREE_H", "1200"))
W = t.X(6) - 90 + 40 + 36
ya = max(rowsEnd, 30 + cardH + 60)
t.B.html.append(f'<div style="position:absolute;left:20px;top:{ya}px;width:{W - 76}px;background:#123a7a;color:#fff;border-radius:10px;padding:8px 14px;box-sizing:border-box;font-size:20px;font-weight:900">The agreement: what gets built, release 0.4.17. Drawn for Coach Milan\'s Go.</div>')
end = t.agreement(ya + 70, W - 76, tk, agreeH)
write(t, sys.argv[1], "DT375 " + tk["title"],
  "Drawn 16 December 2026 by the build chat, for Coach Milan's Go. Pictures from the real app, main 0.4.16, on Sunday 15 November at 18:00 with a plan made for this board; the new buttons drawn in with the app's own. Kanban: Next.",
  W, end + 40, legend("Left: the request, the solution, the product model, the metric. Right: as it is, then the new flow. Bottom: the agreement. Blue line: new."))
