# The shared parts of the new flows, DT409 to DT416 (Coach Milan, 1 January 2027, 22:00: flow by flow, with the whole picture aligned).
# ONE list. Every board of these tickets takes its blocks from here (genScan.py), and the whole picture (genWhole.py) shows all of it.
# A part is changed in one ticket only, its owner. Every other ticket uses it as it is here. Change a decision here, then draw all boards again.
# key: (name, component and rule, today, decided, owner or None, tickets that use it)
PARTS = {
 "menu":    ("The menu at the bottom", "BottomNav", "Plate in the middle", "Scan in the middle", "DT410", ["DT409", "DT410", "DT414", "DT415", "DT416", "DT417"]),
 "camera":  ("The camera", "CameraView", "Four chips and a line on top, a long button at the bottom", "One row at the bottom that scrolls: Auto, Barcode, Label, Product, Meal, Menu. Auto is chosen. The green line moves while it looks, then the ring fills", "DT413", ["DT409", "DT410", "DT413", "DT414", "DT416"]),
 "wait":    ("Chef Mealan is reading the picture", "ThinkingCard", "", "", None, ["DT409", "DT410", "DT413", "DT414", "DT416"]),
 "photo":   ("The photo", "PhotoShown, D15", "Retake under it", "A ✕ in its corner", "DT410", ["DT409", "DT410", "DT414", "DT415", "DT416", "DT417", "DT413", "DT419"]),
 "gallery": ("The gallery, and the photos on top", "The gallery of DT280, CoverVideo, PhotoShown D15", "A row of small photos under the big one. The film shows the steps only", "On top: my meal, with the film, and I swipe. The gallery is a page of its own, and each photo says what it is", "DT419", ["DT409", "DT410", "DT413", "DT415", "DT416", "DT417", "DT419"]),
 "pd":      ("PD card with its letters, and the Nutrition table", "PdCard D14, NutritionTable", "", "", None, ["DT409", "DT410", "DT413", "DT414", "DT415", "DT416", "DT417"]),
 "chef":    ("What Chef Mealan says", "ChefLine, D17 and D19", "", "", None, ["DT409", "DT410", "DT413", "DT415", "DT416", "DT417"]),
 "foods":   ("The foods, in their parts: amount, swap, remove", "The food rows of the Plate", "", "", None, ["DT409", "DT410", "DT413", "DT415", "DT416", "DT417"]),
 "build":   ("Fit to my target, portions, Edit parts, + Add foods", "The Plate", "On the Plate", "On the Plate, also right after a scan", "DT409", ["DT409", "DT415", "DT417", "DT413"]),
 "tell":    ("Tell Chef Mealan what to check", "TellChef", "Tap a food above, or write what is missing", "Write what it is, or what is missing", "DT410", ["DT409", "DT410", "DT416", "DT413"]),
 "blocks":  ("The blocks Plan and Recipe", "D16", "", "", None, ["DT409", "DT410", "DT415", "DT416", "DT417", "DT413"]),
 "planit":  ("The sheet Plan it", "The recipe's sheet", "", "", None, ["DT409", "DT410", "DT416", "DT417"]),
 "home":    ("The home version and its card", "HomeOffer, DT402", "", "", None, ["DT409", "DT415"]),
 "pick":    ("The sheet of a slot, Pick a meal", "PickSheet", "My recipes and some starters", "A search, my past meals first, Photo of a meal or a pack. Create a new meal on the Plate says Create a new meal", "DT414", ["DT414"]),
 "pickrow": ("The row in that sheet", "PickSheet", "One number", "For a dish of a menu: a range", "DT416", ["DT414", "DT416"]),
 "rows":    ("The rows on Today and in the Plan", "Today, Plan", "", "", None, ["DT410", "DT414", "DT416"]),
}
TICKETS = {  # id: (short name, color, board, step, planned version)
 "DT418": ("The menus and the Shelf", "#334e9c", "Stories372", "4, before DT413", "0.4.47"),
 "DT413": ("Scan, from the Plate and back", "#0f766e", "Stories367", "4", "0.4.47"),
 "DT419": ("My photos", "#9a3412", "Stories373", "5, together with DT409", "0.4.48"),
 "DT409": ("Recipe builder", "#6d28d9", "Stories363", "5", "0.4.48"),
 "DT410": ("Scan and its answer", "#1f5fc7", "Stories364", "6", "0.4.49"),
 "DT417": ("I try something on the Plate", "#475569", "Stories371", "7", "0.4.50"),
 "DT415": ("From a scan to a recipe", "#a16207", "Stories369", "8", "0.4.51"),
 "DT416": ("A menu in a restaurant", "#b91c5c", "Stories370", "9", "0.4.52"),
 "DT414": ("A slot: pick a meal", "#3f6212", "Stories368", "10", "0.5.0"),
}
# the four jobs (Coach Milan, 1 January 2027, 22:54): (job, the question it answers, what is in it, what it never has, screen)
JOBS = [
 ("Scan", "What is this, and does it fit me?", "The camera, the photo, PD and Nutrition, what Chef Mealan says, a correction of what he read.", "No building. Nothing is kept.", "w-7"),
 ("The Plate", "What do I put together, and how much?", "The foods and the calculations: PD, portions, Fit to my target, parts.", "No steps, no day. I can just try, and nothing is kept.", "s-9"),
 ("Recipe", "How do I make it, so that I can make it again?", "The name, the gallery, the steps, Prepare it.", "No day.", "9:m-4"),
 ("Plan", "When do I eat it?", "The day and the slot. In a slot it is a meal.", "No change of the recipe.", "q-8"),
]
# what does not match yet between two tickets: (what, where, proposed)
OPEN = [
 ("Scan in the middle of the menu", "All boards here except DT413 were drawn before 23:56. Since then your menu is Today, Plan, Plate, Shelf, Recipes, Chef, and a scan lands on the Plate. The four jobs above are from before too.", "First DT418 with the menus and the words. Then DT410, DT417, DT415, DT416, DT414 and DT409 are drawn again. None of them gets a Go before."),
 ("The door to the Plate", "On DT417 the answer of a scan has a blue block: The Plate, Try it. The answer on the other boards does not have it yet.", "After your yes on DT417, on all boards that show the answer, the same day."),
 ("Fit to my target", "It stands only on the Plate of today. Recipe builder has none, and DT409 does not draw it.", "On the Plate in Recipe builder, before the Plate leaves the menu. How it works is DT384."),
 ("Removing a photo", "DT410 has a ✕ on the photo. DT409 has Delete under the gallery.", "The ✕ on the big photo in both. Cover and step stay under the gallery, only in a recipe."),
 ("Helping him read", "DT410 has Tell Chef Mealan what to check. DT409 still draws Help Chef Mealan read it.", "Tell Chef Mealan in both."),
 ("The page of a read photo", "DT409 was drawn before we read the design rules. Its 2c is the old look.", "DT409 is checked against the rules and this list, and drawn again, before its Go."),
 ("The camera from Recipe builder", "DT409 has a photo button for foods. It does not say how the camera opens.", "The same camera, in Auto. Without Menu, because a menu is no food for a recipe."),
]
