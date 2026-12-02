// Shared mapping between the Production workbook layout and the app JSON model.
// Used by both the import (xlsm -> JSON) and the export (JSON -> xlsm template).

const TYPES = ["stock", "attBc", "attBcPort", "mine", "vrac", "attPort", "mal", "cla", "bb", "hormPort"];

// 0-based index into workbook sheets (SOMMAIRE is index 0).
function sheetIndex(month, type) {
  return 1 + (month - 1) * 10 + TYPES.indexOf(type);
}

const VRAC_IN = [
  ["C", "hours"], ["E", "rate"], ["F", "h2o"], ["G", "dens"], ["H", "lt05"], ["I", "b05_085"], ["J", "b085_1"],
  ["K", "b1_17"], ["L", "b17_335"], ["M", "b335_5"], ["N", "b5_63"], ["O", "gt63"], ["P", "abs"], ["Q", "caco"],
  ["R", "ph"], ["T", "dkS"], ["U", "dkP"], ["W", "klS"], ["X", "klP"], ["Z", "autres"], ["AA", "regul"],
];
const VRAC_OPEN = VRAC_IN.concat([["D", "production"], ["AB", "stock"]]);
const CLA_IN = [
  ["C", "hours"], ["E", "rate"], ["F", "h2o"], ["G", "dens"], ["H", "gt4"], ["I", "b4_355"], ["J", "b355_236"],
  ["K", "b236_17"], ["L", "b17_1"], ["M", "b1_05"], ["N", "gt05"], ["O", "abs"], ["P", "ph"], ["R", "dkS"],
  ["S", "dkP"], ["U", "klS"], ["V", "klP"], ["X", "autres"], ["Z", "regul"],
];
const CLA_OPEN = CLA_IN.concat([["D", "production"], ["Y", "versBb"], ["AA", "stock"]]);
const BB_IN = [
  ["C", "hours"], ["D", "ensachage"], ["F", "h2o"], ["G", "dens"], ["H", "lt355"], ["I", "b355_236"], ["J", "b236_17"],
  ["K", "b17_1"], ["L", "b1_05"], ["M", "gt05"], ["N", "abs"], ["O", "ph"], ["Q", "dkS"], ["R", "dkP"], ["T", "klS"],
  ["U", "klP"], ["W", "autres"], ["X", "regul"],
];
const BB_OPEN = BB_IN.filter((x) => x[0] !== "D").concat([["D", "ensachage"], ["Y", "stock"]]);
const BC_IN = [
  ["C", "extraction"], ["F", "dkS"], ["G", "dkP"], ["I", "klS"], ["J", "klP"], ["L", "autres"], ["M", "regul"],
];
const BC_OPEN = BC_IN.concat([["N", "stock"]]);
const MINE_IN = [["C", "extraction"], ["E", "regul"]];
const MINE_OPEN = [["C", "extraction"], ["D", "sorties"], ["E", "regul"], ["F", "stock"]];
const MAL_IN = [["C", "hours"], ["E", "rate"], ["F", "vide"], ["G", "plast"], ["J", "regul"]];
const MAL_OPEN = [["C", "hours"], ["D", "production"], ["F", "vide"], ["G", "plast"], ["I", "sorties"], ["J", "regul"], ["K", "stock"]];
const PORT_IN = [["D", "dkSorties"], ["E", "dkRegul"], ["K", "klSorties"], ["L", "klRegul"]];
const PORT_OPEN = [
  ["C", "dkEntries"], ["D", "dkSorties"], ["E", "dkRegul"], ["F", "dkStock"],
  ["J", "klEntries"], ["K", "klSorties"], ["L", "klRegul"], ["M", "klStock"],
];

// line = key used by the app JSON (days / opening); sheet = workbook sheet type;
// block = 0 (first block of the sheet) or 1 (second block, e.g. Horm.Port big bag).
const LINES = {
  attBc: { sheet: "attBc", block: 0, in: BC_IN, open: BC_OPEN, obs: [["D", "obs"]] },
  vrac: { sheet: "vrac", block: 0, in: VRAC_IN, open: VRAC_OPEN, obs: null, prodCol: "D", rateKey: "rate", defaultRate: 11 },
  mine: { sheet: "mine", block: 0, in: MINE_IN, open: MINE_OPEN, obs: [["G", "obs"]] },
  mal: { sheet: "mal", block: 0, in: MAL_IN, open: MAL_OPEN, obs: null, prodCol: "D", rateKey: "rate", defaultRate: 23 },
  cla: { sheet: "cla", block: 0, in: CLA_IN, open: CLA_OPEN, obs: null, prodCol: "D", rateKey: "rate", defaultRate: 6 },
  bb: { sheet: "bb", block: 0, in: BB_IN, open: BB_OPEN, obs: null },
  attBcPort: { sheet: "attBcPort", block: 0, in: PORT_IN, open: PORT_OPEN, obs: [["G", "dkObs"], ["N", "klObs"]] },
  attPort: { sheet: "attPort", block: 0, in: PORT_IN, open: PORT_OPEN, obs: [["G", "dkObs"], ["N", "klObs"]] },
  hormPort: { sheet: "hormPort", block: 0, in: PORT_IN, open: PORT_OPEN, obs: [["G", "dkObs"], ["N", "klObs"]] },
  hormPortBb: { sheet: "hormPort", block: 1, in: PORT_IN, open: PORT_OPEN, obs: [["G", "dkObs"], ["N", "klObs"]] },
};

// Ship ("BATEAU") input column differs between months: locate it from the header.
const SHIP_ROWS = {
  dakar: { attBc: 7, attVrac: 8, hormCla: 9, hormBb: 10 },
  kaolack: { attBc: 17, attVrac: 18, hormCla: 19, hormBb: 20 },
};

function cellText(cells, ref) {
  const c = cells.get(ref);
  return c && typeof c.value === "string" ? c.value.trim() : "";
}

function rowsWithLabel(cells, label) {
  const rows = [];
  for (const [ref, c] of cells) {
    if (!/^B\d+$/.test(ref)) continue;
    if (c.isString && String(c.value).trim() === label) rows.push(Number(ref.slice(1)));
  }
  return rows.sort((a, b) => a - b);
}

// Row layout of a block (days / Mois / Cumul / Report).
function blockSpan(cells, index) {
  const mois = rowsWithLabel(cells, "Mois");
  const reports = rowsWithLabel(cells, "Report N-1");
  if (index === 0) {
    const moisRow = mois[0] || 37;
    return { start: 6, end: moisRow - 2, moisRow, cumulRow: moisRow + 1, reportRow: reports[0] || 5 };
  }
  const reportRow = reports[1] || 46;
  const moisRow = mois[1] || reportRow + 32;
  return { start: reportRow + 1, end: moisRow - 2, moisRow, cumulRow: moisRow + 1, reportRow };
}

// Find the BATEAU input column on a STOCK sheet (row 6 holds the Dakar header, row 16 Kaolack).
function shipColumn(cells) {
  for (const [ref, c] of cells) {
    if (!/^[A-Z]+6$/.test(ref)) continue;
    if (c.isString && String(c.value).trim().toUpperCase() === "BATEAU") return ref.replace(/\d+/, "");
  }
  return "I";
}

module.exports = {
  TYPES, LINES, SHIP_ROWS, sheetIndex, rowsWithLabel, blockSpan, shipColumn, cellText,
  VRAC_IN, CLA_IN, BB_IN, BC_IN, MINE_IN, MAL_IN, PORT_IN,
};
