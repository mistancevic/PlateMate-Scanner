// DT356 (0.4.38, board Stories358): how many portions, at the top right of the PD block, on the Plate and in Recipe builder.
// set taps + or − until it says n, as I do; says gives its words and, in Recipe builder, whose count it is
const box = (p) => p.locator(".portions");
const now = async (p) => Number((await box(p).locator("b").innerText()).match(/\d+/)[0]);
module.exports = { box, now,
  set: async (p, n) => { for (let i = 0; i < 100; i++) { const k = await now(p); if (k === n) break; await box(p).locator(k < n ? ".portions-more" : ".portions-less").click(); await p.waitForTimeout(60); } await p.waitForTimeout(700); },
  says: async (p) => [await box(p).locator("b").innerText(), await p.locator(".portions-count").innerText().catch(() => "")].join(", ").replace(/, $/, "").replace(/\s+/g, " ").trim(),
  // the blue card's rows from 2 up: { one: [kcal, g, protein], all: [...], head: "All 6" }
  card: (p) => p.evaluate(() => { const r = document.querySelector(".pd-card .rd-many"); if (!r) return null; const t = (e) => e.innerText.trim(); return { head: t(r.querySelectorAll(".rd-col")[1]), one: [...r.querySelectorAll("b")].map(t), all: [...r.querySelectorAll(".rd-all")].map(t) }; }) };
