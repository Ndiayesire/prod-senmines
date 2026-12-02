// Export the app data into the Production workbook template (.xlsm), keeping every formula,
// macro, comment and layout of the template. Only input cells are rewritten; cached values of
// all formulas are recomputed so that viewers that do not recalculate show correct numbers.
const { openPackage, parseSheet, encodeXml, colToNum } = require("./xl-pkg");
const { Workbook, isErr } = require("./xl-eval");
const { LINES, SHIP_ROWS, sheetIndex, blockSpan, shipColumn } = require("./xl-map");

const isNum = (v) => typeof v === "number" && Number.isFinite(v);

function norm(v) {
  if (v == null) return null;
  if (typeof v === "string") {
    const t = v.replace(/\s+/g, " ").trim();
    return t === "" ? null : t;
  }
  return v;
}

// ---------------------------------------------------------------- model edits

function ensureCell(cells, ref) {
  let cell = cells.get(ref);
  if (cell) return cell;
  const m = /^([A-Z]+)(\d+)$/.exec(ref);
  const col = m[1];
  const row = Number(m[2]);
  let s;
  for (let r = row - 1; r >= Math.max(1, row - 4) && s == null; r -= 1) {
    const above = cells.get(col + r);
    if (above && above.s != null) s = above.s;
  }
  cell = { ref, col, row, t: "", s, value: null, formula: null, shared: null, isString: false, created: true };
  cells.set(ref, cell);
  return cell;
}

// Write a typed input (number | string | null) unless the template drives the cell with a formula.
function writeInput(cells, ref, value) {
  const cur = cells.get(ref);
  if (cur && cur.formula) return;
  let next = null;
  if (isNum(value)) next = value;
  else if (typeof value === "string" && norm(value) != null) next = norm(value);
  const before = cur ? norm(cur.value) : null;
  if (before === next && (!cur || !cur.created)) {
    return;
  }
  if (!cur && next == null) return;
  const cell = ensureCell(cells, ref);
  cell.value = next;
  cell.isString = typeof next === "string";
  cell.dirty = true;
}

function setFormula(cells, ref, formula) {
  const cell = ensureCell(cells, ref);
  cell.formula = formula;
  cell.value = null;
  cell.dirty = true;
}

function setConst(cells, ref, value) {
  const cell = ensureCell(cells, ref);
  cell.formula = null;
  cell.value = value;
  cell.isString = false;
  cell.dirty = true;
}

function literalRate(d) {
  if (!d || !d.formula) return null;
  const m = /^(\+?)\s*C(\d+)\s*\*\s*(\d+(?:\.\d+)?)\s*$/.exec(d.formula.replace(/\s+/g, ""));
  return m ? { prefix: m[1], row: Number(m[2]), value: Number(m[3]) } : null;
}

function productionFormulaStyle(cells, span) {
  for (let r = span.start; r <= span.end; r += 1) {
    const d = cells.get("D" + r);
    if (d && d.formula && /^\+?C\d+\*E\d+$/.test(d.formula.replace(/\s+/g, ""))) return d.formula.startsWith("+") ? "+" : "";
  }
  return "";
}

function writeProduction(cells, row, day, spec, settings, span, prefix) {
  const d = cells.get("D" + row);
  const e = cells.get("E" + row);
  const hours = isNum(day.hours) ? day.hours : 0;
  const defRate = settings && settings.rates && isNum(settings.rates[spec.sheet]) ? settings.rates[spec.sheet] : spec.defaultRate;
  const appRate = isNum(day.rate) ? day.rate : null;
  const override = isNum(day.prodOverride) ? day.prodOverride : null;
  const lit = literalRate(d);
  const eIsFormula = Boolean(e && e.formula);

  if (override != null) {
    // manual production figure: keep it as a constant
    if (!eIsFormula) writeInput(cells, "E" + row, appRate != null ? appRate : hours > 0 ? defRate : null);
    if (!d || d.formula || d.value !== override) setConst(cells, "D" + row, override);
    return;
  }

  if (eIsFormula) {
    // rate lives in the D formula: C{r}*<rate>
    if (lit && appRate != null && appRate > 0 && Math.abs(lit.value - appRate) > 1e-12) {
      setFormula(cells, "D" + row, lit.prefix + "C" + row + "*" + String(appRate));
    } else if (!d || (!d.formula && d.value !== undefined)) {
      setFormula(cells, "D" + row, "C" + row + "*" + String(appRate != null && appRate > 0 ? appRate : defRate));
    }
    return;
  }

  writeInput(cells, "E" + row, appRate != null ? appRate : hours > 0 ? defRate : null);
  if (!d || !d.formula) setFormula(cells, "D" + row, prefix + "C" + row + "*E" + row);
}

function applyMonth(sheets, month, monthData, settings, defaultVoyage) {
  const c = {};
  for (const type of ["stock", "attBc", "attBcPort", "mine", "vrac", "attPort", "mal", "cla", "bb", "hormPort"]) {
    c[type] = sheets[sheetIndex(month, type)].cells;
  }
  const md = monthData || {};
  const days = md.days || {};
  const opening = md.opening || {};

  for (const [line, spec] of Object.entries(LINES)) {
    const cells = c[spec.sheet];
    const span = blockSpan(cells, spec.block);
    const list = days[line] || [];
    const prefix = spec.prodCol ? productionFormulaStyle(cells, span) : "";
    for (let row = span.start; row <= span.end; row += 1) {
      const day = list[row - span.start] || {};
      for (const [col, key] of spec.in) {
        if (spec.rateKey && key === "rate") continue;
        writeInput(cells, col + row, day[key]);
      }
      for (const [col, key] of spec.obs || []) writeInput(cells, col + row, day[key]);
      if (spec.prodCol) writeProduction(cells, row, day, spec, settings, span, prefix);
    }
    // "Report N-1" row: constants only in the first month, formulas (chained) afterwards.
    const open = opening[line] || {};
    for (const [col, key] of spec.open) {
      writeInput(cells, col + span.reportRow, open[key]);
    }
  }

  // ratios (J4 minerai, N4 malaxage)
  const ratios = md.ratios || {};
  writeInput(c.mine, "J4", isNum(ratios.mine) ? ratios.mine : 2.41);
  writeInput(c.mal, "N4", isNum(ratios.mal) ? ratios.mal : 3.2);

  // STOCK sheet: ships and tonnes per trip
  const shipCol = shipColumn(c.stock);
  const ships = md.ships || {};
  for (const [port, rows] of Object.entries(SHIP_ROWS)) {
    const src = ships[port] || {};
    for (const [key, row] of Object.entries(rows)) writeInput(c.stock, shipCol + row, src[key]);
  }
  const voyage = md.voyageTonnes || {};
  for (const [port, row] of [["dakar", 12], ["kaolack", 22]]) {
    const cell = c.stock.get(shipCol + row);
    const n = Number(voyage[port]);
    if (!cell || !cell.formula || !(n > 0)) continue;
    const next = cell.formula.replace(/(\/\s*)(\d+(?:\.\d+)?)\s*$/, "$1" + String(n));
    if (next !== cell.formula) setFormula(c.stock, cell.ref, next);
  }
  void defaultVoyage;
}

// ---------------------------------------------------------------- XML rewriting

function parseAttrs(str) {
  const out = [];
  for (const m of str.matchAll(/([\w:.-]+)="([^"]*)"/g)) out.push([m[1], m[2]]);
  return out;
}

function numToText(n) {
  if (Number.isInteger(n) && Math.abs(n) < 1e15) return String(n);
  return String(n);
}

function cellXml(ref, attrPairs, model) {
  const attrs = attrPairs.filter(([k]) => k !== "t" && k !== "r");
  const style = attrs.map(([k, v]) => " " + k + '="' + v + '"').join("");
  const head = (t) => '<c r="' + ref + '"' + style + (t ? ' t="' + t + '"' : "");
  if (model.formula != null && model.formula !== "") {
    const f = "<f>" + encodeXml(model.formula) + "</f>";
    const v = model.calc;
    if (isErr(v)) {
      const code = ["#DIV/0!", "#N/A", "#NAME?", "#NULL!", "#NUM!", "#REF!", "#VALUE!"].includes(v.error) ? v.error : "#VALUE!";
      return head("e") + ">" + f + "<v>" + code + "</v></c>";
    }
    if (typeof v === "string") return head("str") + ">" + f + "<v>" + encodeXml(v) + "</v></c>";
    if (typeof v === "boolean") return head("b") + ">" + f + "<v>" + (v ? 1 : 0) + "</v></c>";
    const n = isNum(v) ? v : 0;
    return head("") + ">" + f + "<v>" + numToText(n) + "</v></c>";
  }
  const val = model.value;
  if (isNum(val)) return head("") + "><v>" + numToText(val) + "</v></c>";
  if (typeof val === "string" && val !== "") {
    return head("inlineStr") + '><is><t xml:space="preserve">' + encodeXml(val) + "</t></is></c>";
  }
  return head("") + "/>";
}

function rewriteSheet(xml, model) {
  const sdOpen = xml.indexOf("<sheetData");
  const sdClose = xml.indexOf("</sheetData>");
  if (sdOpen < 0 || sdClose < 0) return xml;
  const bodyStart = xml.indexOf(">", sdOpen) + 1;
  const head = xml.slice(0, bodyStart);
  const body = xml.slice(bodyStart, sdClose);
  const tail = xml.slice(sdClose);

  const rows = [];
  const rowRe = /<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g;
  let rm;
  while ((rm = rowRe.exec(body))) {
    const attrs = rm[1] || "";
    const num = Number((attrs.match(/\br="(\d+)"/) || [])[1]);
    const cells = [];
    const inner = rm[2] || "";
    const cellRe = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
    let cm;
    while ((cm = cellRe.exec(inner))) {
      const pairs = parseAttrs(cm[1] || "");
      const ref = (pairs.find(([k]) => k === "r") || [])[1];
      cells.push({ ref, pairs, raw: cm[0] });
    }
    rows.push({ num, attrs, cells, extra: inner.replace(cellRe, "") });
  }

  const present = new Set();
  for (const row of rows) for (const c of row.cells) present.add(c.ref);
  const created = new Map();
  for (const m of model.values()) {
    if (present.has(m.ref)) continue;
    if (!m.dirty) continue;
    if (!created.has(m.row)) created.set(m.row, []);
    created.get(m.row).push(m);
  }
  const rowByNum = new Map(rows.map((r) => [r.num, r]));
  for (const [rowNum, list] of created) {
    let row = rowByNum.get(rowNum);
    if (!row) {
      row = { num: rowNum, attrs: ' r="' + rowNum + '"', cells: [], extra: "" };
      rows.push(row);
      rowByNum.set(rowNum, row);
    }
    row.attrs = row.attrs.replace(/\s+spans="[^"]*"/, "");
    for (const m of list) {
      const pairs = [["r", m.ref]];
      if (m.s != null) pairs.push(["s", String(m.s)]);
      row.cells.push({ ref: m.ref, pairs, raw: null });
    }
  }
  rows.sort((a, b) => a.num - b.num);

  const out = [];
  for (const row of rows) {
    row.cells.sort((a, b) => colToNum(a.ref.replace(/\d+/g, "")) - colToNum(b.ref.replace(/\d+/g, "")));
    const parts = row.cells.map((c) => {
      const m = model.get(c.ref);
      if (!m) return c.raw;
      const hasFormula = m.formula != null && m.formula !== "";
      if (!hasFormula && !m.dirty && c.raw) return c.raw;
      return cellXml(c.ref, c.pairs, m);
    });
    if (!parts.length && !row.extra) out.push("<row" + row.attrs + "/>");
    else out.push("<row" + row.attrs + ">" + parts.join("") + row.extra + "</row>");
  }
  return head + out.join("") + tail;
}

// ---------------------------------------------------------------- main

async function exportWorkbook(templateBuffer, store, year) {
  const pkg = await openPackage(templateBuffer);
  const yearData = (store.years && store.years[String(year)]) || null;
  if (!yearData) throw new Error("Exercice " + year + " introuvable");
  const settings = yearData.settings || store.settings || { voyageTonnes: 29, rates: { vrac: 11, mal: 23, cla: 6 } };

  const sheets = [];
  const xmls = [];
  for (const s of pkg.sheets) {
    const xml = await pkg.text(s.target);
    xmls.push(xml);
    sheets.push({ name: s.name, cells: parseSheet(xml, pkg.sst) });
  }

  for (let m = 1; m <= 12; m += 1) {
    applyMonth(sheets, m, (yearData.months || {})[String(m)], settings, settings.voyageTonnes);
  }

  const wb = new Workbook(sheets);
  const order = [0];
  for (let m = 1; m <= 12; m += 1) {
    const base = 1 + (m - 1) * 10;
    for (let k = 1; k <= 9; k += 1) order.push(base + k);
    order.push(base);
  }
  wb.calculateAll(order);

  for (let i = 0; i < pkg.sheets.length; i += 1) {
    pkg.zip.file(pkg.sheets[i].target, rewriteSheet(xmls[i], sheets[i].cells), { createFolders: false });
  }

  // The calc chain is stale once formulas changed: drop it, Excel rebuilds it.
  if (pkg.zip.file("xl/calcChain.xml")) {
    pkg.zip.remove("xl/calcChain.xml");
    const ct = await pkg.text("[Content_Types].xml");
    pkg.zip.file("[Content_Types].xml", ct.replace(/<Override\b[^>]*calcChain[^>]*\/>/g, ""), { createFolders: false });
    pkg.zip.file("xl/_rels/workbook.xml.rels", pkg.relsXml.replace(/<Relationship\b[^>]*calcChain[^>]*\/>/g, ""), { createFolders: false });
  }
  let wbXml = pkg.wbXml;
  if (/<calcPr\b/.test(wbXml)) {
    wbXml = wbXml.replace(/<calcPr\b([^>]*?)(\/?)>/, (all, attrs, slash) => {
      const clean = attrs.replace(/\s+fullCalcOnLoad="[^"]*"/, "");
      return "<calcPr" + clean + ' fullCalcOnLoad="1"' + slash + ">";
    });
  } else {
    wbXml = wbXml.replace("</workbook>", '<calcPr fullCalcOnLoad="1"/></workbook>');
  }
  pkg.zip.file("xl/workbook.xml", wbXml, { createFolders: false });

  return pkg.zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE", compressionOptions: { level: 6 } });
}

module.exports = { exportWorkbook };
