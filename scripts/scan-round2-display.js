const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const xlRoot = path.join(root, "_xlsm_extract", "unzipped", "xl");
const appStore = JSON.parse(fs.readFileSync(path.join(root, "data", "production.json"), "utf8"));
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

const stylesXml = fs.readFileSync(path.join(xlRoot, "styles.xml"), "utf8");
const customFmts = new Map();
for (const m of stylesXml.matchAll(/<numFmt numFmtId="(\d+)" formatCode="([^"]+)"\/>/g)) {
  customFmts.set(+m[1], m[2]);
}
function digitsFromFormat(code) {
  if (!code) return null;
  if (/0\.000/.test(code)) return 3;
  if (/0\.00/.test(code)) return 2;
  if (/0\.0(?!0)/.test(code)) return 1;
  if (/#,##0(?!\.)/.test(code)) return 0;
  return null;
}
const xfDigits = [];
const cellXfs = stylesXml.match(/<cellXfs[^>]*>([\s\S]*?)<\/cellXfs>/);
for (const m of cellXfs[1].matchAll(/<xf\b([^>]*)\/?>/g)) {
  const numFmtId = +((m[1].match(/numFmtId="(\d+)"/) || [])[1] || 0);
  let digits = null;
  if (customFmts.has(numFmtId)) digits = digitsFromFormat(customFmts.get(numFmtId));
  else if (numFmtId === 2 || numFmtId === 4) digits = 2;
  else if (numFmtId === 1 || numFmtId === 3) digits = 0;
  xfDigits.push(digits);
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
    if (v == null) continue;
    const nVal = Number(v);
    if (!Number.isFinite(nVal)) continue;
    map.set(cm[1] + cm[2], { v: nVal, digits: style >= 0 ? xfDigits[style] : null, f: /<f[\s>]/.test(inner) });
  }
  return map;
}

function rowsWithLabel(map, label) {
  // shared strings not loaded; use checks via formula cells only — use import approach simplified:
  return [];
}

// Reuse import blockSpan via requiring labels from shared strings
const sstXml = fs.readFileSync(path.join(xlRoot, "sharedStrings.xml"), "utf8");
const sst = [];
const sre = /<si>([\s\S]*?)<\/si>/g;
let sm;
while ((sm = sre.exec(sstXml))) {
  const texts = [...sm[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => x[1]);
  sst.push(texts.join("").replace(/\s+/g, " ").trim());
}
function labelOf(map, ref) {
  const c = map.get(ref);
  if (!c) return "";
  // reload with string support — patch load to keep raw
  return "";
}

function loadSheetFull(n) {
  const xml = fs.readFileSync(path.join(xlRoot, "worksheets", "sheet" + n + ".xml"), "utf8");
  const map = new Map();
  const cre = /<c r="([A-Z]+)(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  let cm;
  while ((cm = cre.exec(xml))) {
    const attrs = cm[3];
    const inner = cm[4] || "";
    const style = +((attrs.match(/ s="(\d+)"/) || [])[1] || -1);
    const t = (attrs.match(/ t="([^"]+)"/) || [])[1] || "";
    const v = (inner.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
    map.set(cm[1] + cm[2], {
      t,
      v,
      num: v != null && t !== "s" ? Number(v) : null,
      digits: style >= 0 ? xfDigits[style] : null,
      f: /<f[\s>]/.test(inner),
      text: t === "s" && v != null ? sst[+v] || "" : "",
    });
  }
  return map;
}

function rowsWithLabelFull(map, wanted) {
  const out = [];
  for (const [ref, c] of map) {
    if (!/^[A-Z]+(\d+)$/.test(ref)) continue;
    const row = +RegExp.$1;
    const text = c.text || "";
    if (text === wanted) out.push(row);
  }
  return out.sort((a, b) => a - b);
}

function blockSpan(map, index) {
  const mois = rowsWithLabelFull(map, "Mois");
  const reports = rowsWithLabelFull(map, "Report N-1");
  if (index === 0) {
    const moisRow = mois[0] || 37;
    return { start: 6, end: moisRow - 2, moisRow, cumulRow: moisRow + 1 };
  }
  const reportRow = reports[1] || 46;
  const moisRow = mois[1] || reportRow + 32;
  return { start: reportRow + 1, end: moisRow - 2, moisRow, cumulRow: moisRow + 1 };
}

function excelRound(n, digits) {
  const f = 10 ** digits;
  return Math.sign(n) * Math.round(Math.abs(n) * f + 1e-12) / f;
}
function jsIntlRound2(n) {
  // mimic current fmt via NumberFormat parts
  const s = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(n);
  return Number(String(s).replace(/\s/g, "").replace(",", "."));
}
function cleanRound2(n) {
  const cleaned = Math.round(n * 1e10) / 1e10;
  return excelRound(cleaned, 2);
}

const stockCols = {
  vrac: { sheetOff: 4, col: "AB", path: (m, i) => m.vrac.days[i].stock },
  cla: { sheetOff: 7, col: "AA", path: (m, i) => m.cla.days[i].stock },
  bb: { sheetOff: 8, col: "Y", path: (m, i) => m.bb.days[i].stock },
  attBc: { sheetOff: 1, col: "N", path: (m, i) => m.attBc.days[i].stock },
  mine: { sheetOff: 3, col: "F", path: (m, i) => m.mine.days[i].stock },
  mal: { sheetOff: 6, col: "K", path: (m, i) => m.mal.days[i].stock },
};

let total = 0;
let badIntl = 0;
let badClean = 0;
const samples = [];

for (let month = 1; month <= 12; month += 1) {
  const base = 2 + (month - 1) * 10;
  const built = view.months[month - 1];
  for (const [line, spec] of Object.entries(stockCols)) {
    const sheet = loadSheetFull(base + spec.sheetOff);
    const span = blockSpan(sheet, 0);
    for (let r = span.start; r <= span.end; r += 1) {
      const i = r - span.start;
      const cell = sheet.get(spec.col + r);
      if (!cell || cell.num == null || !Number.isFinite(cell.num)) continue;
      const app = spec.path(built, i);
      if (app == null || !Number.isFinite(app)) continue;
      const digits = cell.digits == null ? 2 : cell.digits;
      if (digits !== 2) continue;
      total += 1;
      const excel2 = excelRound(cell.num, 2);
      const intl2 = jsIntlRound2(app);
      const clean2 = cleanRound2(app);
      if (Math.abs(intl2 - excel2) > 0.0001) {
        badIntl += 1;
        if (samples.length < 20) {
          samples.push({ month, line, day: i + 1, app, excel: cell.num, intl2, excel2, clean2 });
        }
      }
      if (Math.abs(clean2 - excel2) > 0.0001) badClean += 1;
    }
  }
}

console.log(JSON.stringify({ total, badIntl, badClean, samples }, null, 2));
