// Import the Production workbook (.xlsm) into the app JSON model.
const { openPackage, parseSheet, decodeXml } = require("./xl-pkg");
const { LINES, SHIP_ROWS, sheetIndex, blockSpan, shipColumn } = require("./xl-map");

const SETTINGS = { voyageTonnes: 29, rates: { vrac: 11, mal: 23, cla: 6 } };

const isNum = (v) => typeof v === "number" && Number.isFinite(v);

function numAt(cells, ref) {
  const c = cells.get(ref);
  return c && isNum(c.value) ? c.value : null;
}

// Rate used on a given day for lines whose production is hours * rate.
// - normal sheets: E holds the typed rate (constant)
// - sheets where E = D/C and D = C*N: rate is the literal N
function dayRate(cells, row) {
  const e = cells.get("E" + row);
  const d = cells.get("D" + row);
  if (e && !e.formula && isNum(e.value)) return e.value;
  if (d && d.formula) {
    const m = /^\+?\s*C\d+\s*\*\s*(\d+(?:\.\d+)?)\s*$/.exec(d.formula.replace(/\s+/g, ""));
    if (m) return Number(m[1]);
  }
  if (e && isNum(e.value)) return e.value;
  return null;
}

function obsAt(cells, ref) {
  const c = cells.get(ref);
  if (!c || c.formula) return "";
  if (c.value == null) return "";
  const text = String(c.value).replace(/\s+/g, " ").trim();
  if (!text || text === "0") return "";
  return text;
}

function pickDay(cells, row, spec) {
  const item = {};
  for (const [col, key] of spec.in) {
    if (key === "rate" && spec.rateKey) {
      const r = dayRate(cells, row);
      if (r != null) item.rate = r;
      continue;
    }
    const v = numAt(cells, col + row);
    if (v != null) item[key] = v;
  }
  for (const [col, key] of spec.obs || []) {
    const text = obsAt(cells, col + row);
    if (text) item[key] = text;
  }
  return item;
}

function openingFrom(cells, row, keys) {
  const out = {};
  for (const [col, key] of keys) {
    const v = numAt(cells, col + row);
    if (v != null) out[key] = v;
  }
  return out;
}

function applyProdOverride(cells, days, span, fallbackRate) {
  for (let i = 0; i < days.length; i += 1) {
    const row = span.start + i;
    const d = cells.get("D" + row);
    if (!d || d.formula || !isNum(d.value)) continue;
    const hours = numAt(cells, "C" + row) || 0;
    const rate = dayRate(cells, row);
    const used = rate == null ? fallbackRate : rate;
    if (Math.abs(d.value - hours * used) > 0.05) days[i].prodOverride = d.value;
  }
}

function voyageDenominators(cells) {
  const out = { dakar: null, kaolack: null };
  const col = shipColumn(cells); // BATEAU column; totals sit in the same column on rows 12 / 22
  for (const [port, row] of [["dakar", 12], ["kaolack", 22]]) {
    const c = cells.get(col + row);
    const m = c && c.formula ? /\/\s*(\d+(?:\.\d+)?)\s*$/.exec(c.formula) : null;
    if (m) out[port] = Number(m[1]);
  }
  return out;
}

function commentsFor(pkgComments, sheetTarget) {
  return pkgComments.get(sheetTarget) || [];
}

async function loadComments(pkg) {
  const map = new Map();
  for (const s of pkg.sheets) {
    const relPath = s.target.replace("worksheets/", "worksheets/_rels/") + ".rels";
    const rels = await pkg.text(relPath);
    if (!rels) continue;
    const m = /<Relationship\b[^>]*?Target="([^"]*comments\d+\.xml)"[^>]*?\/?>/.exec(rels);
    if (!m) continue;
    const path = "xl/" + m[1].replace(/^\.\.\//, "");
    const xml = await pkg.text(path);
    if (!xml) continue;
    const authors = [...xml.matchAll(/<author>([\s\S]*?)<\/author>/g)].map((x) => decodeXml(x[1]).trim());
    const list = [];
    for (const cm of xml.matchAll(/<comment\b([^>]*?)>([\s\S]*?)<\/comment>/g)) {
      const ref = (cm[1].match(/\bref="([^"]+)"/) || [])[1];
      const authorId = Number((cm[1].match(/\bauthorId="(\d+)"/) || [])[1] || 0);
      let text = decodeXml([...cm[2].matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((x) => x[1]).join(""));
      const author = authors[authorId];
      if (author) text = text.replace(new RegExp("^\\s*" + author.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*:\\s*"), "");
      text = text.replace(/\s+/g, " ").trim();
      if (ref && text) list.push({ ref, text });
    }
    map.set(s.target, list);
  }
  return map;
}

function lineForRow(spec, cells, row) {
  // hormPort holds two blocks (classique + big bag)
  if (spec.sheet === "hormPort") {
    const second = blockSpan(cells, 1);
    return row >= second.reportRow ? "hormPortBb" : "hormPort";
  }
  return Object.keys(LINES).find((k) => LINES[k].sheet === spec.sheet);
}

async function importWorkbook(buffer, { source } = {}) {
  const pkg = await openPackage(buffer);
  const sheets = [];
  for (const s of pkg.sheets) sheets.push({ name: s.name, target: s.target, cells: parseSheet(await pkg.text(s.target), pkg.sst) });
  const comments = await loadComments(pkg);
  const cellsOf = (m, type) => sheets[sheetIndex(m, type)].cells;
  const sheetOf = (m, type) => sheets[sheetIndex(m, type)];

  const months = {};
  const checks = [];

  for (let m = 1; m <= 12; m += 1) {
    const c = {};
    for (const type of ["stock", "attBc", "attBcPort", "mine", "vrac", "attPort", "mal", "cla", "bb", "hormPort"]) c[type] = cellsOf(m, type);
    const spans = {};
    for (const [line, spec] of Object.entries(LINES)) spans[line] = blockSpan(c[spec.sheet], spec.block);

    const shipCol = shipColumn(c.stock);
    const ships = { dakar: {}, kaolack: {} };
    for (const [port, rows] of Object.entries(SHIP_ROWS)) {
      for (const [key, row] of Object.entries(rows)) ships[port][key] = numAt(c.stock, shipCol + row);
    }
    const voyage = voyageDenominators(c.stock);

    const opening = {};
    const days = {};
    for (const [line, spec] of Object.entries(LINES)) {
      const span = spans[line];
      opening[line] = openingFrom(c[spec.sheet], span.reportRow, spec.open);
      const list = [];
      for (let row = span.start; row <= span.end; row += 1) list.push(pickDay(c[spec.sheet], row, spec));
      days[line] = list;
      if (spec.prodCol) applyProdOverride(c[spec.sheet], list, span, spec.defaultRate);
    }

    const notes = [];
    // 1) cell comments
    for (const type of ["attBc", "attBcPort", "mine", "vrac", "attPort", "mal", "cla", "bb", "hormPort", "stock"]) {
      const sh = sheetOf(m, type);
      for (const cm of commentsFor(comments, sh.target)) {
        const row = Number(cm.ref.replace(/^[A-Z]+/, ""));
        let line = "stock";
        let day = null;
        if (type !== "stock") {
          const spec = Object.values(LINES).find((x) => x.sheet === type);
          line = lineForRow(spec, sh.cells, row);
          const span = spans[line];
          if (row >= span.start && row <= span.end) day = row - span.start + 1;
        }
        notes.push({ line, ref: cm.ref, day, text: cm.text, source: "comment" });
      }
    }
    // 2) free text outside mapped columns
    for (const [ref, cell] of c.stock) {
      if (!cell.isString || cell.formula) continue;
      if (cell.row < 16 || cell.col !== "B") continue;
      const text = String(cell.value).replace(/\s+/g, " ").trim();
      if (text.length >= 4 && !/:$/.test(text) && /[A-Za-zÀ-ÿ]/.test(text)) notes.push({ line: "stock", ref, day: null, text, source: "note" });
    }
    // 1bis) rain dates typed next to the "Pluies:" label (STOCK, column C rows 17-18)
    if (numAt(c.stock, "B17") == null && c.stock.get("B17") && String(c.stock.get("B17").value).trim().startsWith("Pluies")) {
      for (const row of [17, 18]) {
        const v = numAt(c.stock, "C" + row);
        if (v == null || v < 20000 || v > 80000) continue;
        const d = new Date(Date.UTC(1899, 11, 30) + v * 86400000);
        const text = "Pluie le " + String(d.getUTCDate()).padStart(2, "0") + "/" + String(d.getUTCMonth() + 1).padStart(2, "0") + "/" + d.getUTCFullYear();
        notes.push({ line: "stock", ref: "C" + row, day: null, text, source: "note" });
      }
    }
    for (const [line, spec] of Object.entries(LINES)) {
      const mapped = new Set([...spec.in.map((x) => x[0]), ...(spec.obs || []).map((x) => x[0]), "B", "A", "I"]);
      if (spec.prodCol) mapped.add(spec.prodCol);
      const span = spans[line];
      for (const cell of c[spec.sheet].values()) {
        if (cell.formula || !cell.isString || cell.row < span.start || cell.row > span.end || mapped.has(cell.col)) continue;
        const text = String(cell.value).replace(/\s+/g, " ").trim();
        if (text.length < 8 || !/[A-Za-zÀ-ÿ]/.test(text)) continue;
        notes.push({ line, ref: cell.ref, day: cell.row - span.start + 1, text, source: "note" });
      }
    }

    const vracSpan = spans.vrac;
    months[String(m)] = {
      dayCount: vracSpan.end - vracSpan.start + 1,
      ships,
      voyageTonnes: voyage,
      // Brut rows exist only in some months of the STOCK sheet; "Totaux Vrac" sums C7:C11 only in some months.
      stockBrut: {
        mine: {
          shown: Boolean(c.stock.get("C11") && (c.stock.get("C11").formula || isNum(c.stock.get("C11").value))),
          inVrac: /C11\b/.test(String((c.stock.get("C12") || {}).formula || "")),
        },
        mal: { shown: Boolean(c.stock.get("C15") && (c.stock.get("C15").formula || isNum(c.stock.get("C15").value))) },
      },
      ratios: { mine: numAt(c.mine, "J4"), mal: numAt(c.mal, "N4") },
      opening,
      days,
      notes,
    };

    const last = (cells, col, span) => numAt(cells, col + span.cumulRow);
    checks.push({
      month: m,
      days: vracSpan.end - vracSpan.start + 1,
      vracHours: numAt(c.vrac, "C" + vracSpan.moisRow),
      vracProd: numAt(c.vrac, "D" + vracSpan.moisRow),
      vracStock: last(c.vrac, "AB", vracSpan),
      claProd: numAt(c.cla, "D" + spans.cla.moisRow),
      claStock: last(c.cla, "AA", spans.cla),
      bbEns: numAt(c.bb, "D" + spans.bb.moisRow),
      bbStock: last(c.bb, "Y", spans.bb),
      bcStock: last(c.attBc, "N", spans.attBc),
      mineStock: last(c.mine, "F", spans.mine),
      malStock: last(c.mal, "K", spans.mal),
      bcPortDk: last(c.attBcPort, "F", spans.attBcPort),
      bcPortKl: last(c.attBcPort, "M", spans.attBcPort),
      attPortDk: last(c.attPort, "F", spans.attPort),
      hormPortDk: last(c.hormPort, "F", spans.hormPort),
      hormPortBbDk: last(c.hormPort, "F", spans.hormPortBb),
    });
  }

  const now = new Date().toISOString();
  const settings = JSON.parse(JSON.stringify(SETTINGS));
  const data = {
    meta: {
      title: "Productions Sénégal Mines",
      activeYear: 2026,
      source: source || "Production 2026.xlsm",
      importedAt: now,
      daysPerMonth: 30,
    },
    settings,
    years: {
      "2026": {
        meta: { year: 2026, label: "Exercice 2026", openedFrom: null, openedAt: now },
        settings,
        months,
      },
    },
  };
  return { data, checks };
}

module.exports = { importWorkbook };
