const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const xl = path.join(root, "_xlsm_extract", "unzipped", "xl");
const outDir = path.join(root, "data");

const sstXml = fs.readFileSync(path.join(xl, "sharedStrings.xml"), "utf8");
const sst = [];
const sre = /<si>([\s\S]*?)<\/si>/g;
let sm;
while ((sm = sre.exec(sstXml))) {
  const texts = [...sm[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => x[1]);
  sst.push(decode(texts.join("")).replace(/\s+/g, " ").trim());
}

function decode(s) {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#10;/g, " ");
}

function loadSheet(n) {
  const xml = fs.readFileSync(path.join(xl, "worksheets", "sheet" + n + ".xml"), "utf8");
  const map = new Map();
  const cre = /<c r="([A-Z]+)(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  let cm;
  while ((cm = cre.exec(xml))) {
    const ref = cm[1] + cm[2];
    const attrs = cm[3];
    const inner = cm[4] || "";
    const t = (attrs.match(/ t="([^"]+)"/) || [])[1] || "";
    const v = (inner.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
    const f = (inner.match(/<f[^>]*>[\s\S]*?<\/f>/) || [])[0];
    map.set(ref, { t, v: v == null ? null : decode(v), f: Boolean(f) });
  }
  return map;
}

function numOf(c) {
  if (!c || c.t === "s" || c.v == null || c.v === "") return null;
  const n = Number(c.v);
  return Number.isFinite(n) ? n : null;
}

function inputNum(map, ref) {
  return numOf(map.get(ref));
}

function cached(map, ref) {
  return numOf(map.get(ref));
}

function obsOf(map, ref) {
  const c = map.get(ref);
  if (!c || c.f) return "";
  if (c.t === "s") return (sst[+c.v] || "").trim();
  if (c.v == null) return "";
  const text = String(c.v).trim();
  if (!text || text === "0") return "";
  return text;
}

function pick(map, ref, keys) {
  const row = {};
  for (const [col, key] of keys) {
    const value = inputNum(map, col + ref);
    if (value != null) row[key] = value;
  }
  return row;
}

function openingFrom(map, row, keys) {
  const out = {};
  for (const [col, key] of keys) {
    const value = cached(map, col + row);
    if (value != null) out[key] = value;
  }
  return out;
}

const VRAC_IN = [
  ["C", "hours"],
  ["E", "rate"],
  ["F", "h2o"],
  ["G", "dens"],
  ["H", "lt05"],
  ["I", "b05_085"],
  ["J", "b085_1"],
  ["K", "b1_17"],
  ["L", "b17_335"],
  ["M", "b335_5"],
  ["N", "b5_63"],
  ["O", "gt63"],
  ["P", "abs"],
  ["Q", "caco"],
  ["R", "ph"],
  ["T", "dkS"],
  ["U", "dkP"],
  ["W", "klS"],
  ["X", "klP"],
  ["Z", "autres"],
  ["AA", "regul"],
];
const VRAC_OPEN = VRAC_IN.concat([
  ["D", "production"],
  ["AB", "stock"],
]);
const CLA_IN = [
  ["C", "hours"],
  ["E", "rate"],
  ["F", "h2o"],
  ["G", "dens"],
  ["H", "gt4"],
  ["I", "b4_355"],
  ["J", "b355_236"],
  ["K", "b236_17"],
  ["L", "b17_1"],
  ["M", "b1_05"],
  ["N", "gt05"],
  ["O", "abs"],
  ["P", "ph"],
  ["R", "dkS"],
  ["S", "dkP"],
  ["U", "klS"],
  ["V", "klP"],
  ["X", "autres"],
  ["Z", "regul"],
];
const CLA_OPEN = CLA_IN.concat([
  ["D", "production"],
  ["Y", "versBb"],
  ["AA", "stock"],
]);
const BB_IN = [
  ["C", "hours"],
  ["D", "ensachage"],
  ["F", "h2o"],
  ["G", "dens"],
  ["H", "lt355"],
  ["I", "b355_236"],
  ["J", "b236_17"],
  ["K", "b17_1"],
  ["L", "b1_05"],
  ["M", "gt05"],
  ["N", "abs"],
  ["O", "ph"],
  ["Q", "dkS"],
  ["R", "dkP"],
  ["T", "klS"],
  ["U", "klP"],
  ["W", "autres"],
  ["X", "regul"],
];
const BB_OPEN = BB_IN.filter((x) => x[0] !== "D").concat([
  ["D", "ensachage"],
  ["Y", "stock"],
]);
const BC_IN = [
  ["C", "extraction"],
  ["F", "dkS"],
  ["G", "dkP"],
  ["I", "klS"],
  ["J", "klP"],
  ["L", "autres"],
  ["M", "regul"],
];
const BC_OPEN = BC_IN.concat([["N", "stock"]]);
const MINE_IN = [
  ["C", "extraction"],
  ["E", "regul"],
];
const MINE_OPEN = [
  ["C", "extraction"],
  ["D", "sorties"],
  ["E", "regul"],
  ["F", "stock"],
];
const MAL_IN = [
  ["C", "hours"],
  ["E", "rate"],
  ["F", "vide"],
  ["G", "plast"],
  ["J", "regul"],
];
const MAL_OPEN = [
  ["C", "hours"],
  ["D", "production"],
  ["F", "vide"],
  ["G", "plast"],
  ["I", "sorties"],
  ["J", "regul"],
  ["K", "stock"],
];
const PORT_IN = [
  ["D", "dkSorties"],
  ["E", "dkRegul"],
  ["K", "klSorties"],
  ["L", "klRegul"],
];
const PORT_OPEN = [
  ["C", "dkEntries"],
  ["D", "dkSorties"],
  ["E", "dkRegul"],
  ["F", "dkStock"],
  ["J", "klEntries"],
  ["K", "klSorties"],
  ["L", "klRegul"],
  ["M", "klStock"],
];

function rowsWithLabel(map, label) {
  const rows = [];
  for (const [ref, cell] of map) {
    if (!/^B\d+$/.test(ref)) continue;
    if (cell.t === "s" && sst[+cell.v] === label) rows.push(Number(ref.slice(1)));
  }
  return rows.sort((a, b) => a - b);
}

function blockSpan(map, index) {
  const mois = rowsWithLabel(map, "Mois");
  const reports = rowsWithLabel(map, "Report N-1");
  if (index === 0) {
    const moisRow = mois[0] || 37;
    return { start: 6, end: moisRow - 2, moisRow, cumulRow: moisRow + 1, reportRow: reports[0] || 5 };
  }
  const reportRow = reports[1] || 46;
  const moisRow = mois[1] || reportRow + 32;
  return { start: reportRow + 1, end: moisRow - 2, moisRow, cumulRow: moisRow + 1, reportRow };
}

function readSpan(map, spec, obsCols, span) {
  const days = [];
  for (let row = span.start; row <= span.end; row += 1) {
    const item = pick(map, row, spec);
    if (obsCols) {
      for (const [col, key] of obsCols) {
        const text = obsOf(map, col + row);
        if (text) item[key] = text;
      }
    }
    days.push(item);
  }
  return days;
}

function readPortSpan(map, span) {
  return readSpan(map, PORT_IN, [["G", "dkObs"], ["N", "klObs"]], span);
}

function applyProdOverride(map, days, span, fallbackRate) {
  for (let i = 0; i < days.length; i += 1) {
    const row = span.start + i;
    const cell = map.get("D" + row);
    if (!cell || cell.f || cell.v == null || cell.v === "") continue;
    const actual = Number(cell.v);
    if (!Number.isFinite(actual)) continue;
    const hours = numOf(map.get("C" + row)) || 0;
    const rateCell = numOf(map.get("E" + row));
    const rate = rateCell == null ? fallbackRate : rateCell;
    if (Math.abs(actual - hours * rate) > 0.05) days[i].prodOverride = actual;
  }
}

const months = {};
const checks = [];

for (let m = 1; m <= 12; m += 1) {
  const stockId = 2 + (m - 1) * 10;
  const sheets = {
    stock: loadSheet(stockId),
    attBc: loadSheet(stockId + 1),
    attBcPort: loadSheet(stockId + 2),
    mine: loadSheet(stockId + 3),
    vrac: loadSheet(stockId + 4),
    attPort: loadSheet(stockId + 5),
    mal: loadSheet(stockId + 6),
    cla: loadSheet(stockId + 7),
    bb: loadSheet(stockId + 8),
    hormPort: loadSheet(stockId + 9),
  };
  const vracSpan = blockSpan(sheets.vrac, 0);
  const hormPortBbSpan = blockSpan(sheets.hormPort, 1);
  const bcDays = readSpan(sheets.attBc, BC_IN, [["D", "obs"]], blockSpan(sheets.attBc, 0));
  const mineDays = readSpan(sheets.mine, MINE_IN, [["G", "obs"]], blockSpan(sheets.mine, 0));
  months[String(m)] = {
    dayCount: vracSpan.end - vracSpan.start + 1,
    ships: {
      dakar: {
        attBc: cached(sheets.stock, "I7"),
        attVrac: cached(sheets.stock, "I8"),
        hormCla: cached(sheets.stock, "I9"),
        hormBb: cached(sheets.stock, "I10"),
      },
      kaolack: {
        attBc: cached(sheets.stock, "I17"),
        attVrac: cached(sheets.stock, "I18"),
        hormCla: cached(sheets.stock, "I19"),
        hormBb: cached(sheets.stock, "I20"),
      },
    },
    ratios: {
      mine: cached(sheets.mine, "J4"),
      mal: cached(sheets.mal, "N4"),
    },
    opening: {
      attBc: openingFrom(sheets.attBc, 5, BC_OPEN),
      vrac: openingFrom(sheets.vrac, 5, VRAC_OPEN),
      mine: openingFrom(sheets.mine, 5, MINE_OPEN),
      mal: openingFrom(sheets.mal, 5, MAL_OPEN),
      cla: openingFrom(sheets.cla, 5, CLA_OPEN),
      bb: openingFrom(sheets.bb, 5, BB_OPEN),
      attBcPort: openingFrom(sheets.attBcPort, 5, PORT_OPEN),
      attPort: openingFrom(sheets.attPort, 5, PORT_OPEN),
      hormPort: openingFrom(sheets.hormPort, 5, PORT_OPEN),
      hormPortBb: openingFrom(sheets.hormPort, hormPortBbSpan.reportRow, PORT_OPEN),
    },
    days: {
      attBc: bcDays,
      vrac: readSpan(sheets.vrac, VRAC_IN, null, vracSpan),
      mine: mineDays,
      mal: readSpan(sheets.mal, MAL_IN, null, blockSpan(sheets.mal, 0)),
      cla: readSpan(sheets.cla, CLA_IN, null, blockSpan(sheets.cla, 0)),
      bb: readSpan(sheets.bb, BB_IN, null, blockSpan(sheets.bb, 0)),
      attBcPort: readPortSpan(sheets.attBcPort, blockSpan(sheets.attBcPort, 0)),
      attPort: readPortSpan(sheets.attPort, blockSpan(sheets.attPort, 0)),
      hormPort: readPortSpan(sheets.hormPort, blockSpan(sheets.hormPort, 0)),
      hormPortBb: readPortSpan(sheets.hormPort, hormPortBbSpan),
    },
  };
  const claSpan = blockSpan(sheets.cla, 0);
  const bbSpan = blockSpan(sheets.bb, 0);
  const bcSpan = blockSpan(sheets.attBc, 0);
  const mineSpan = blockSpan(sheets.mine, 0);
  const malSpan = blockSpan(sheets.mal, 0);
  const bcPortSpan = blockSpan(sheets.attBcPort, 0);
  const attPortSpan = blockSpan(sheets.attPort, 0);
  const hormPortSpan = blockSpan(sheets.hormPort, 0);
  applyProdOverride(sheets.vrac, months[String(m)].days.vrac, vracSpan, 11);
  applyProdOverride(sheets.cla, months[String(m)].days.cla, claSpan, 6);
  applyProdOverride(sheets.mal, months[String(m)].days.mal, malSpan, 23);
  checks.push({
    month: m,
    days: vracSpan.end - vracSpan.start + 1,
    vracHours: cached(sheets.vrac, "C" + vracSpan.moisRow),
    vracProd: cached(sheets.vrac, "D" + vracSpan.moisRow),
    vracStock: cached(sheets.vrac, "AB" + vracSpan.cumulRow),
    claProd: cached(sheets.cla, "D" + claSpan.moisRow),
    claStock: cached(sheets.cla, "AA" + claSpan.cumulRow),
    bbEns: cached(sheets.bb, "D" + bbSpan.moisRow),
    bbStock: cached(sheets.bb, "Y" + bbSpan.cumulRow),
    bcStock: cached(sheets.attBc, "N" + bcSpan.cumulRow),
    mineStock: cached(sheets.mine, "F" + mineSpan.cumulRow),
    malStock: cached(sheets.mal, "K" + malSpan.cumulRow),
    bcPortDk: cached(sheets.attBcPort, "F" + bcPortSpan.cumulRow),
    bcPortKl: cached(sheets.attBcPort, "M" + bcPortSpan.cumulRow),
    attPortDk: cached(sheets.attPort, "F" + attPortSpan.cumulRow),
    hormPortDk: cached(sheets.hormPort, "F" + hormPortSpan.cumulRow),
    hormPortBbDk: cached(sheets.hormPort, "F" + hormPortBbSpan.cumulRow),
  });
}

const settings = {
  voyageTonnes: 29,
  rates: { vrac: 11, mal: 23, cla: 6 },
};
const data = {
  meta: {
    title: "Productions Sénégal Mines",
    activeYear: 2026,
    source: "Production 2026.xlsm",
    importedAt: new Date().toISOString(),
    daysPerMonth: 30,
  },
  settings,
  years: {
    "2026": {
      meta: {
        year: 2026,
        label: "Exercice 2026",
        openedFrom: null,
        openedAt: new Date().toISOString(),
      },
      settings,
      months,
    },
  },
};

fs.mkdirSync(outDir, { recursive: true });
const json = JSON.stringify(data);
fs.writeFileSync(path.join(outDir, "seed.json"), json);
fs.writeFileSync(path.join(outDir, "production.json"), json);
fs.writeFileSync(path.join(outDir, "checks.json"), JSON.stringify(checks));
console.log("imported", json.length, "bytes");
