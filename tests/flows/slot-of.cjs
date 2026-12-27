// DT401 (0.4.28, product model 3.14, R9): the tag beside Plate is gone; the Plan block alone says where a meal counts. This reads it
// and gives the slot and its day in short, as the tag of DT393 did (Dinner, today; Lunch, yesterday; Dinner, Thu 19), so a walkthrough
// written before says the same thing. "" when the meal is in no slot. Any tag that came back fails here.
module.exports = async (p) => {
  if (await p.locator(".plate-tag, header .plate-status").count()) return "a tag beside Plate";
  return p.evaluate(() => {
    const b = document.querySelector(".plan-block.is-set:not(.how-block)"); if (!b) return "";
    const meal = b.querySelector(".meal-line-meal").textContent.trim(), m = b.querySelector(".meal-line-day").textContent.match(/(\w+), (\d+) (\w+)/), now = new Date();
    if (!m) return meal;
    const d = new Date(`${m[2]} ${m[3]} ${now.getFullYear()} 12:00`), off = Math.round((d - new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)) / 86400000);
    return `${meal}, ${off === 0 ? "today" : off === 1 ? "tomorrow" : off === -1 ? "yesterday" : `${m[1].slice(0, 3)} ${m[2]}`}`;
  });
};
