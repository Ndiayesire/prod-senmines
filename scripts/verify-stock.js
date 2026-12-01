const fs = require("fs");
const path = require("path");
const vm = require("vm");
const root = path.join(__dirname, "..");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "public", "calc.js"), "utf8"), ctx);
const store = JSON.parse(fs.readFileSync(path.join(root, "data", "production.json"), "utf8"));
const year = store.years ? store.years[String(store.meta.activeYear || 2026)] : store;
const data = {
  meta: { year: year.meta ? year.meta.year : 2026 },
  settings: year.settings || store.settings,
  months: year.months || store.months,
};
const view = ctx.SenminesCalc.build(data);
const dash = view.months[10].dashboard;
const expected = {
  bcU: 24928.96,
  bcD: 0.006,
  vracU: 2136.67,
  vracD: 2559.672,
  claU: 1757.3882,
  claD: 3908.3868,
  claK: 134.38,
  totVU: 28823.0182,
  totVD: 6468.0648,
  totVK: 134.38,
};
const pairs = [
  ["bcU", dash.rows[0].usine, expected.bcU],
  ["bcD", dash.rows[0].dakar, expected.bcD],
  ["vracU", dash.rows[1].usine, expected.vracU],
  ["vracD", dash.rows[1].dakar, expected.vracD],
  ["claU", dash.rows[2].usine, expected.claU],
  ["claD", dash.rows[2].dakar, expected.claD],
  ["claK", dash.rows[2].kaolack, expected.claK],
  ["totVU", dash.totVrac.usine, expected.totVU],
  ["totVD", dash.totVrac.dakar, expected.totVD],
  ["totVK", dash.totVrac.kaolack, expected.totVK],
];
let bad = 0;
for (const [name, got, exp] of pairs) {
  const d = Math.abs(got - exp);
  if (d > 0.05) {
    bad += 1;
    console.log(name, got, exp, d);
  }
}
console.log("STOCK BAD", bad);
console.log("labels", dash.rows.map((r) => r.label).join(" | "));
console.log("voyages D/K", dash.voyagesDakar, dash.voyagesKaolack);
