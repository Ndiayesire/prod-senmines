const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const xlRoot = path.join(root, "_xlsm_extract", "unzipped", "xl");
const appStore = JSON.parse(fs.readFileSync(path.join(root, "data", "production.json"), "utf8"));
const checks = JSON.parse(fs.readFileSync(path.join(root, "data", "checks.json"), "utf8"));

const yearKey = String((appStore.meta && appStore.meta.activeYear) || 2026);
const year = appStore.years[yearKey];

const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "public", "calc.js"), "utf8"), ctx);
const view = ctx.SenminesCalc.build({
  meta: { year: Number(yearKey) },
  settings: year.settings || appStore.settings,
  months: year.months,
});

function excelRound(value, digits) {
  if (value == null || !Number.isFinite(Number(value))) return value;
  const n = Number(value);
  const f = 10 ** digits;
  // Excel-style half-away-from-zero approximation for positives (dominant here)
  return Math.sign(n) * Math.round(Math.abs(n) * f + Number.EPSILON) / f;
}

function fmtApp(value) {
  const n = Number(value);
  if (!Number.isFinite(n) || Math.abs(n) < 0.0005) return "";
  return new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(n);
}

function fmtExcelLike(value, digits = 2) {
  const n = Number(value);
  if (!Number.isFinite(n) || Math.abs(n) < 0.0005) return "";
  return new Intl.NumberFormat("fr-FR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: digits,
  }).format(excelRound(n, digits));
}

const sstXml = fs.readFileSync(path.join(xlRoot, "sharedStrings.xml"), "utf8");
const stylesXml = fs.readFileSync(path.join(xlRoot, "styles.xml"), "utf8");

const customFmts = new Map();
for (const m of stylesXml.matchAll(/<numFmt numFmtId="(\d+)" formatCode="([^"]+)"\/>/g)) {
  customFmts.set(+m[1], m[2].replace(/&quot;/g, '"'));
}

function digitsFromFormat(code) {
  if (!code) return null;
  if (/0\.000/.test(code)) return 3;
  if (/0\.00/.test(code)) return 2;
  if (/0\.0(?!0)/.test(code)) return 1;
  if (/#,##0(?!\.)/.test(code) || /^0$/.test(code)) return 0;
  return null;
}

const xfDigits = [];
const cellXfs = stylesXml.match(/<cellXfs[^>]*>([\s\S]*?)<\/cellXfs>/);
if (cellXfs) {
  for (const m of cellXfs[1].matchAll(/<xf\b([^>]*)\/?>/g)) {
    const attrs = m[1];
    const numFmtId = +((attrs.match(/numFmtId="(\d+)"/) || [])[1] || 0);
    let digits = null;
    if (customFmts.has(numFmtId)) digits = digitsFromFormat(customFmts.get(numFmtId));
    else if (numFmtId === 1) digits = 0; // 0
    else if (numFmtId === 2) digits = 2; // 0.00
    else if (numFmtId === 3) digits = 0; // #,##0
    else if (numFmtId === 4) digits = 2; // #,##0.00
    xfDigits.push(digits);
  }
}

function loadSheet(n) {
  const xml = fs.readFileSync(path.join(xlRoot, "worksheets", "sheet" + n + ".xml"), "utf8");
  const map = new Map();
  const cre = /<c r="([A-Z]+)(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  let cm;
  while ((cm = cre.exec(xml))) {
    const attrs = cm[3];
    const inner = cm[4] || "";
    const style = +((attrs.match(/ s="(\d+)"/) || [])[1] || -1);
    const v = (inner.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
    const f = /<f[\s>]/.test(inner);
    const t = (attrs.match(/ t="([^"]+)"/) || [])[1] || "";
    map.set(cm[1] + cm[2], {
      v: v == null ? null : Number(v),
      raw: v,
      f,
      t,
      style,
      digits: style >= 0 ? xfDigits[style] : null,
    });
  }
  return map;
}

// Month m sheet base: stock = 2+(m-1)*10, then products follow import-excel mapping
function monthSheets(m) {
  const base = 2 + (m - 1) * 10;
  return {
    stock: base,
    attBc: base + 1,
    attBcPort: base + 2,
    mine: base + 3,
    vrac: base + 4,
    attPort: base + 5,
    mal: base + 6,
    cla: base + 7,
    bb: base + 8,
    hormPort: base + 9,
  };
}

function blockSpan(map, offset) {
  let start = null;
  let end = null;
  for (let r = 6; r <= 40; r += 1) {
    const c = map.get("B" + r);
    if (!c || c.v == null) continue;
    if (start == null) start = r;
    end = r;
  }
  if (start == null) return { start: 6, end: 5, moisRow: 6, cumulRow: 7, reportRow: 5 };
  // labels below block
  let moisRow = end + 1;
  let cumulRow = end + 2;
  for (let r = end + 1; r <= end + 6; r += 1) {
    const lab = map.get("A" + r) || map.get("B" + r);
  }
  return {
    start,
    end,
    reportRow: start - 1,
    moisRow: end + 1,
    cumulRow: end + 2,
    avgRow: end + 3,
  };
}

// Use checks + known cells for precise rounding compare
const pairsSpec = [
  { key: "vracHours", section: "vrac", path: (m) => m.vrac.month.hours, sheet: "vrac", col: "C", row: "mois" },
  { key: "vracProd", section: "vrac", path: (m) => m.vrac.month.production, sheet: "vrac", col: "D", row: "mois" },
  { key: "vracStock", section: "vrac", path: (m) => m.vrac.days.at(-1).stock, sheet: "vrac", col: "AB", row: "cumul" },
  { key: "claProd", section: "cla", path: (m) => m.cla.month.production, sheet: "cla", col: "D", row: "mois" },
  { key: "claStock", section: "cla", path: (m) => m.cla.days.at(-1).stock, sheet: "cla", col: "AA", row: "cumul" },
  { key: "bbEns", section: "bb", path: (m) => m.bb.month.ensachage, sheet: "bb", col: "D", row: "mois" },
  { key: "bbStock", section: "bb", path: (m) => m.bb.days.at(-1).stock, sheet: "bb", col: "Y", row: "cumul" },
  { key: "bcStock", section: "attBc", path: (m) => m.attBc.days.at(-1).stock, sheet: "attBc", col: "N", row: "cumul" },
  { key: "mineStock", section: "mine", path: (m) => m.mine.days.at(-1).stock, sheet: "mine", col: "F", row: "cumul" },
  { key: "malStock", section: "mal", path: (m) => m.mal.days.at(-1).stock, sheet: "mal", col: "K", row: "cumul" },
  { key: "bcPortDk", section: "attBcPort", path: (m) => m.attBcPort.days.at(-1).dkStock, sheet: "attBcPort", col: "F", row: "cumul" },
  { key: "bcPortKl", section: "attBcPort", path: (m) => m.attBcPort.days.at(-1).klStock, sheet: "attBcPort", col: "M", row: "cumul" },
  { key: "attPortDk", section: "attPort", path: (m) => m.attPort.days.at(-1).dkStock, sheet: "attPort", col: "F", row: "cumul" },
  { key: "hormPortDk", section: "hormPort", path: (m) => m.hormPort.days.at(-1).dkStock, sheet: "hormPort", col: "F", row: "cumul" },
];

function resolveRow(span, kind) {
  if (kind === "mois") return span.moisRow;
  if (kind === "cumul") return span.cumulRow;
  return span.end;
}

const rawDiffs = [];
const round2Diffs = [];
const round3Diffs = [];
const displayDiffs = [];
const formatNotes = [];
let compared = 0;

for (const c of checks) {
  const m = c.month;
  const built = view.months[m - 1];
  const ids = monthSheets(m);
  const loaded = {};
  for (const name of Object.keys(ids)) loaded[name] = loadSheet(ids[name]);

  for (const spec of pairsSpec) {
    const excelCheck = c[spec.key];
    if (excelCheck == null) continue;
    const appVal = spec.path(built);
    const sheet = loaded[spec.sheet];
    const span = blockSpan(sheet);
    const row = resolveRow(span, spec.row);
    const cell = sheet.get(spec.col + row);
    const excelCell = cell && Number.isFinite(cell.v) ? cell.v : excelCheck;
    const digits = cell && cell.digits != null ? cell.digits : 2;

    compared += 1;
    const rawDelta = Math.abs(Number(appVal) - Number(excelCell));
    if (rawDelta > 1e-9) {
      rawDiffs.push({
        month: m,
        key: spec.key,
        app: appVal,
        excel: excelCell,
        delta: rawDelta,
        digits,
      });
    }

    const a2 = excelRound(appVal, 2);
    const e2 = excelRound(excelCell, 2);
    if (Math.abs(a2 - e2) > 0) {
      round2Diffs.push({ month: m, key: spec.key, app2: a2, excel2: e2, app: appVal, excel: excelCell });
    }

    const a3 = excelRound(appVal, 3);
    const e3 = excelRound(excelCell, 3);
    if (Math.abs(a3 - e3) > 0) {
      round3Diffs.push({ month: m, key: spec.key, app3: a3, excel3: e3, app: appVal, excel: excelCell });
    }

    const dispApp = fmtApp(appVal);
    const dispExcel = fmtExcelLike(excelCell, digits == null ? 2 : digits);
    // Compare numeric meaning of displays at the Excel cell digit count
    const d = digits == null ? 2 : digits;
    if (Math.abs(excelRound(appVal, d) - excelRound(excelCell, d)) > 0) {
      displayDiffs.push({
        month: m,
        key: spec.key,
        digits: d,
        appFmt: dispApp,
        excelFmt: dispExcel,
        app: appVal,
        excel: excelCell,
      });
    }

    if (cell && cell.digits != null) {
      formatNotes.push({ month: m, key: spec.key, digits: cell.digits, ref: spec.col + row });
    }
  }
}

// Day-level sample: compare calculated stocks for Nov (busy month) last 5 days vrac/cla
const dayDiffs = [];
for (const month of [1, 6, 11]) {
  const ids = monthSheets(month);
  const vracSheet = loadSheet(ids.vrac);
  const claSheet = loadSheet(ids.cla);
  const vSpan = blockSpan(vracSheet);
  const cSpan = blockSpan(claSheet);
  const built = view.months[month - 1];
  for (let r = vSpan.start; r <= vSpan.end; r += 1) {
    const dayIdx = r - vSpan.start;
    const excelStock = vracSheet.get("AB" + r);
    const appStock = built.vrac.days[dayIdx] && built.vrac.days[dayIdx].stock;
    if (!excelStock || appStock == null) continue;
    const digits = excelStock.digits == null ? 2 : excelStock.digits;
    const raw = Math.abs(appStock - excelStock.v);
    const r2 = Math.abs(excelRound(appStock, 2) - excelRound(excelStock.v, 2));
    if (raw > 1e-9 || r2 > 0) {
      dayDiffs.push({
        month,
        line: "vrac",
        day: dayIdx + 1,
        app: appStock,
        excel: excelStock.v,
        raw,
        round2Diff: r2,
        digits,
      });
    }
  }
  for (let r = cSpan.start; r <= cSpan.end; r += 1) {
    const dayIdx = r - cSpan.start;
    const excelStock = claSheet.get("AA" + r);
    const appStock = built.cla.days[dayIdx] && built.cla.days[dayIdx].stock;
    if (!excelStock || appStock == null) continue;
    const raw = Math.abs(appStock - excelStock.v);
    const r2 = Math.abs(excelRound(appStock, 2) - excelRound(excelStock.v, 2));
    if (raw > 1e-9 || r2 > 0) {
      dayDiffs.push({
        month,
        line: "cla",
        day: dayIdx + 1,
        app: appStock,
        excel: excelStock.v,
        raw,
        round2Diff: r2,
        digits: excelStock.digits,
      });
    }
  }
}

const digitUsage = {};
for (const n of formatNotes) digitUsage[n.digits] = (digitUsage[n.digits] || 0) + 1;

const report = {
  comparedCells: compared,
  excelFormatsSeen: [...customFmts.entries()],
  checkFormats: digitUsage,
  rawFloatMismatches: rawDiffs.length,
  rawSamples: rawDiffs
    .sort((a, b) => b.delta - a.delta)
    .slice(0, 20)
    .map((d) => ({
      ...d,
      app: +Number(d.app).toFixed(12),
      excel: +Number(d.excel).toFixed(12),
      delta: +Number(d.delta).toFixed(12),
    })),
  round2Mismatches: round2Diffs.length,
  round2Samples: round2Diffs.slice(0, 20),
  round3Mismatches: round3Diffs.length,
  round3Samples: round3Diffs.slice(0, 20),
  displayMismatches: displayDiffs.length,
  displaySamples: displayDiffs.slice(0, 20),
  dayLevelMismatches: dayDiffs.length,
  dayLevelRound2Bad: dayDiffs.filter((d) => d.round2Diff > 0).length,
  daySamples: dayDiffs
    .filter((d) => d.round2Diff > 0 || d.raw > 1e-6)
    .sort((a, b) => b.raw - a.raw)
    .slice(0, 25),
  maxRawDelta: rawDiffs.reduce((m, d) => Math.max(m, d.delta), 0),
  maxDayRawDelta: dayDiffs.reduce((m, d) => Math.max(m, d.raw), 0),
};

fs.writeFileSync(path.join(root, "data", "rounding-report.json"), JSON.stringify(report, null, 2));
console.log(JSON.stringify({
  comparedCells: report.comparedCells,
  excelFormats: report.excelFormatsSeen,
  checkFormats: report.checkFormats,
  rawFloatMismatches: report.rawFloatMismatches,
  maxRawDelta: report.maxRawDelta,
  round2Mismatches: report.round2Mismatches,
  round3Mismatches: report.round3Mismatches,
  displayMismatches: report.displayMismatches,
  dayLevelMismatches: report.dayLevelMismatches,
  dayLevelRound2Bad: report.dayLevelRound2Bad,
  maxDayRawDelta: report.maxDayRawDelta,
  worstRaw: report.rawSamples.slice(0, 5),
  worstDays: report.daySamples.slice(0, 8),
}, null, 2));
