const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const app = JSON.parse(fs.readFileSync(path.join(root, "data", "production.json"), "utf8"));
const excel = JSON.parse(fs.readFileSync(path.join(root, "data", "excel-baseline.json"), "utf8"));
const checks = JSON.parse(fs.readFileSync(path.join(root, "data", "checks.json"), "utf8"));

const yearKey = String((app.meta && app.meta.activeYear) || 2026);
const appYear = app.years[yearKey];
const xlYear = excel.years[yearKey];

const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "public", "calc.js"), "utf8"), ctx);

function nearly(a, b, eps = 0.01) {
  if (a == null && b == null) return true;
  if (a === "" && (b == null || b === "")) return true;
  if (b === "" && (a == null || a === "")) return true;
  const na = Number(a);
  const nb = Number(b);
  if (Number.isFinite(na) && Number.isFinite(nb)) return Math.abs(na - nb) <= eps;
  return String(a ?? "") === String(b ?? "");
}

function walk(a, b, prefix, out, limit = 200) {
  if (out.length >= limit) return;
  if (a == null && b == null) return;
  if (typeof a !== "object" || typeof b !== "object" || a == null || b == null) {
    if (!nearly(a, b)) out.push({ path: prefix, app: a, excel: b });
    return;
  }
  if (Array.isArray(a) || Array.isArray(b)) {
    const aa = Array.isArray(a) ? a : [];
    const bb = Array.isArray(b) ? b : [];
    const n = Math.max(aa.length, bb.length);
    if (aa.length !== bb.length) out.push({ path: prefix + ".length", app: aa.length, excel: bb.length });
    for (let i = 0; i < n && out.length < limit; i += 1) walk(aa[i], bb[i], prefix + "[" + i + "]", out, limit);
    return;
  }
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    if (out.length >= limit) return;
    walk(a[k], b[k], prefix ? prefix + "." + k : k, out, limit);
  }
}

const inputDiffs = [];
walk(appYear.months, xlYear.months, "months", inputDiffs, 300);

const settingsDiffs = [];
walk(appYear.settings || app.settings, xlYear.settings || excel.settings, "settings", settingsDiffs, 50);

const builtApp = ctx.SenminesCalc.build({
  meta: { year: Number(yearKey) },
  settings: appYear.settings || app.settings,
  months: appYear.months,
});
const builtXl = ctx.SenminesCalc.build({
  meta: { year: Number(yearKey) },
  settings: xlYear.settings || excel.settings,
  months: xlYear.months,
});

let stockBad = 0;
const stockDiffs = [];
for (const c of checks) {
  const va = builtApp.months[c.month - 1];
  const last = (section) => section.days[section.days.length - 1];
  const pairs = [
    ["jours", va.vrac.days.length, c.days],
    ["vracH", va.vrac.month.hours, c.vracHours],
    ["vracP", va.vrac.month.production, c.vracProd],
    ["vracS", last(va.vrac).stock, c.vracStock],
    ["claP", va.cla.month.production, c.claProd],
    ["claS", last(va.cla).stock, c.claStock],
    ["bbE", va.bb.month.ensachage, c.bbEns],
    ["bbS", last(va.bb).stock, c.bbStock],
    ["bcS", last(va.attBc).stock, c.bcStock],
    ["mineS", last(va.mine).stock, c.mineStock],
    ["malS", last(va.mal).stock, c.malStock],
    ["bcP", last(va.attBcPort).dkStock, c.bcPortDk],
    ["bcKl", last(va.attBcPort).klStock, c.bcPortKl],
    ["apP", last(va.attPort).dkStock, c.attPortDk],
    ["hp", last(va.hormPort).dkStock, c.hormPortDk],
    ["hb", last(va.hormPortBb).dkStock, c.hormPortBbDk],
  ];
  for (const [name, got, exp] of pairs) {
    if (exp == null || got == null) continue;
    const d = Math.abs(got - exp);
    if (d > 0.25) {
      stockBad += 1;
      stockDiffs.push({ month: c.month, name, app: +Number(got).toFixed(2), excel: +Number(exp).toFixed(2), delta: +d.toFixed(2) });
    }
  }
}

const monthSummaries = [];
for (let m = 1; m <= 12; m += 1) {
  const a = builtApp.months[m - 1];
  const x = builtXl.months[m - 1];
  const last = (s) => s.days[s.days.length - 1];
  const rows = [
    ["attBc", last(a.attBc).stock, last(x.attBc).stock],
    ["vrac", last(a.vrac).stock, last(x.vrac).stock],
    ["mine", last(a.mine).stock, last(x.mine).stock],
    ["mal", last(a.mal).stock, last(x.mal).stock],
    ["cla", last(a.cla).stock, last(x.cla).stock],
    ["bb", last(a.bb).stock, last(x.bb).stock],
    ["bcPortDk", last(a.attBcPort).dkStock, last(x.attBcPort).dkStock],
    ["attPortDk", last(a.attPort).dkStock, last(x.attPort).dkStock],
    ["hormPortDk", last(a.hormPort).dkStock, last(x.hormPort).dkStock],
    ["hormBbDk", last(a.hormPortBb).dkStock, last(x.hormPortBb).dkStock],
  ];
  const bad = rows.filter(([, ga, ge]) => Math.abs(ga - ge) > 0.25);
  monthSummaries.push({
    month: m,
    daysApp: a.vrac.days.length,
    daysExcel: x.vrac.days.length,
    mismatches: bad.map(([n, ga, ge]) => ({ n, app: +ga.toFixed(2), excel: +ge.toFixed(2) })),
  });
}

const report = {
  source: "Production 2026.xlsm",
  year: yearKey,
  checksVsAppCalc: { bad: stockBad, samples: stockDiffs.slice(0, 30) },
  settingsDiffs,
  inputDiffCount: inputDiffs.length,
  inputDiffSamples: inputDiffs.slice(0, 40),
  months: monthSummaries,
  identicalInputs: inputDiffs.length === 0 && settingsDiffs.length === 0,
  identicalStocks: stockBad === 0 && monthSummaries.every((m) => m.mismatches.length === 0),
};

fs.writeFileSync(path.join(root, "data", "compare-report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  identicalInputs: report.identicalInputs,
  identicalStocks: report.identicalStocks,
  inputDiffCount: report.inputDiffCount,
  settingsDiffCount: settingsDiffs.length,
  checksBad: stockBad,
  monthsWithStockDiff: monthSummaries.filter((m) => m.mismatches.length).map((m) => m.month),
  sampleInputs: report.inputDiffSamples.slice(0, 15),
}, null, 2));
