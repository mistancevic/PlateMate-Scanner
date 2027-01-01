# The shared parts of the new flows, DT409 to DT416 (Coach Milan, 1 January 2027, 22:00: flow by flow, with the whole picture aligned).
# ONE list. Every board of these tickets takes its blocks from here (genScan.py), and the whole picture (genWhole.py) shows all of it.
# A part is changed in one ticket only, its owner. Every other ticket uses it as it is here. Change a decision here, then draw all boards again.
# key: (name, component and rule, today, decided, owner or None, tickets that use it)
PARTS = {
 "menu":    ("The menu at the bottom", "BottomNav", "Plate in the middle", "Scan in the middle", "DT410", ["DT409", "DT410", "DT413", "DT414", "DT415", "DT416"]),
 "camera":  ("The camera", "CameraView", "Four chips and a line on top, a long button at the bottom", "One row at the bottom that scrolls: Auto, Barcode, Label, Product, Meal, Menu. Auto is chosen", "DT413", ["DT409", "DT410", "DT413", "DT414", "DT416"]),
 "wait":    ("Chef Mealan is reading the picture", "ThinkingCard", "", "", None, ["DT409", "DT410", "DT413", "DT414", "DT416"]),
 "photo":   ("The photo", "PhotoShown, D15", "Retake under it", "A ✕ in its corner", "DT410", ["DT409", "DT410", "DT414", "DT415", "DT416"]),
 "gallery": ("The row of photos", "The gallery of DT280", "In the recipe's page and, written again, in the publish sheet", "One component. Add is its last square", "DT409", ["DT409", "DT410", "DT415", "DT416"]),
 "pd":      ("PD card with its letters, and the Nutrition table", "PdCard D14, NutritionTable", "", "", None, ["DT409", "DT410", "DT413", "DT414", "DT415", "DT416"]),
 "chef":    ("What Chef Mealan says", "ChefLine, D17 and D19", "", "", None, ["DT409", "DT410", "DT413", "DT415", "DT416"]),
 "foods":   ("The foods in their parts, amount, swap, remove, + Add foods, Fit to my target", "The Plate", "", "", None, ["DT409", "DT410", "DT413", "DT415", "DT416"]),
 "tell":    ("Tell Chef Mealan what to check", "TellChef", "Tap a food above, or write what is missing", "Write what it is, or what is missing", "DT410", ["DT409", "DT410", "DT416"]),
 "blocks":  ("The blocks Plan and Recipe", "D16", "", "", None, ["DT409", "DT410", "DT415", "DT416"]),
 "planit":  ("The sheet Plan it", "The recipe's sheet", "", "", None, ["DT409", "DT410", "DT416"]),
 "home":    ("The home version and its card", "HomeOffer, DT402", "", "", None, ["DT409", "DT415"]),
 "pick":    ("The sheet of a slot, Pick a meal", "PickSheet", "My recipes and some starters", "A search, my past meals first, Photo of a meal or a pack. Create a new meal on the Plate says Create a new meal", "DT414", ["DT414"]),
 "pickrow": ("The row in that sheet", "PickSheet", "One number", "For a dish of a menu: a range", "DT416", ["DT414", "DT416"]),
 "rows":    ("The rows on Today and in the Plan", "Today, Plan", "", "", None, ["DT410", "DT414", "DT416"]),
}
TICKETS = {  # id: (short name, color, board, step, planned version)
 "DT413": ("The camera", "#0f766e", "Stories367", "4", "0.4.47"),
 "DT409": ("Recipe builder", "#6d28d9", "Stories363", "5", "0.4.48"),
 "DT410": ("Scan and its answer", "#1f5fc7", "Stories364", "6", "0.4.49"),
 "DT415": ("Make a recipe from a scan", "#a16207", "Stories369", "7", "0.4.50"),
 "DT416": ("A menu in a restaurant", "#b91c5c", "Stories370", "8", "0.4.51"),
 "DT414": ("A slot: pick a meal", "#3f6212", "Stories368", "9", "0.5.0"),
}
# what does not match yet between two tickets: (what, where, proposed)
OPEN = [
 ("Scan and building", "The answer of a scan has parts that build a plate: Fit to my target, portions, Edit parts, + Add foods.", "Out of Scan, into Recipe builder. In Scan I only correct what he read. To decide (Coach Milan, 22:30)."),
 ("Removing a photo", "DT410 has a ✕ on the photo. DT409 has Delete under the gallery.", "The ✕ on the big photo in both. Cover and step stay under the gallery, only in a recipe."),
 ("Helping him read", "DT410 has Tell Chef Mealan what to check. DT409 still draws Help Chef Mealan read it.", "Tell Chef Mealan in both."),
 ("The page of a read photo", "DT409 was drawn before we read the design rules. Its 2c is the old look.", "DT409 is checked against the rules and this list, and drawn again, before its Go."),
 ("The camera from Recipe builder", "DT409 has a photo button for foods. It does not say how the camera opens.", "The same camera, in Auto. Without Menu, because a menu is no food for a recipe."),
]
