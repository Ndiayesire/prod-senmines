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
const checks = JSON.parse(fs.readFileSync(path.join(root, "data", "checks.json"), "utf8"));
const view = ctx.SenminesCalc.build(data);
let bad = 0;
for (const c of checks) {
  const v = view.months[c.month - 1];
  const last = (section) => section.days[section.days.length - 1];
  const pairs = [
    ["jours", v.vrac.days.length, c.days],
    ["vracH", v.vrac.month.hours, c.vracHours],
    ["vracP", v.vrac.month.production, c.vracProd],
    ["vracS", last(v.vrac).stock, c.vracStock],
    ["claP", v.cla.month.production, c.claProd],
    ["claS", last(v.cla).stock, c.claStock],
    ["bbE", v.bb.month.ensachage, c.bbEns],
    ["bbS", last(v.bb).stock, c.bbStock],
    ["bcS", last(v.attBc).stock, c.bcStock],
    ["mineS", last(v.mine).stock, c.mineStock],
    ["malS", last(v.mal).stock, c.malStock],
    ["bcP", last(v.attBcPort).dkStock, c.bcPortDk],
    ["bcKl", last(v.attBcPort).klStock, c.bcPortKl],
    ["apP", last(v.attPort).dkStock, c.attPortDk],
    ["hp", last(v.hormPort).dkStock, c.hormPortDk],
    ["hb", last(v.hormPortBb).dkStock, c.hormPortBbDk],
  ];
  for (const [name, got, exp] of pairs) {
    if (exp == null || got == null) continue;
    const d = Math.abs(got - exp);
    if (d > 0.25) {
      bad += 1;
      console.log("M" + c.month, name, "got", +Number(got).toFixed(2), "exp", +Number(exp).toFixed(2), "d", +d.toFixed(2));
    }
  }
}
console.log("BAD", bad);
