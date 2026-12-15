// Story DT379 (0.4.14, board Stories332; Coach Milan, Go 15 December 2026, 16:46; product model 3.4, R11): no screen in the
// way of the Plate. A plate from earlier opens as I left it with one quiet line, which ends when I choose its meal or change
// a food. New recipe, Edit recipe, Prep steps and a recipe, a meal from the Plan or the chat's idea start a plate of their own
// at once; my plate is in My recipes as a Draft and Chef Mealan's message says so, with Put them together where that is
// possible. A photo is checked on the photo screen, then joins my plate. Preparing a recipe does not touch my plate, also
// when the app is closed in the middle. The app is closed and opened after each write. Every check names its criterion (AC1
// to AC18) and runs at 390 and 360 wide; Srpski and German at 360.
// This one runs at 390 wide; plate-flow-360.cjs runs the same at 360, with AC18. The checks are in plate-flow-run.cjs.
const PORT = "3657";
require("./plate-flow-run.cjs")(PORT, 390);
