// Minimal xlsx/xlsm package reader (jszip) with shared-formula expansion.
const JSZip = require("jszip");

function decodeXml(s) {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#10;/g, "\n")
    .replace(/&#13;/g, "\r")
    .replace(/&amp;/g, "&");
}

function encodeXml(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function colToNum(col) {
  let n = 0;
  for (let i = 0; i < col.length; i += 1) n = n * 26 + (col.charCodeAt(i) - 64);
  return n;
}

function numToCol(num) {
  let s = "";
  let n = num;
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function splitRef(ref) {
  const m = /^([A-Z]+)(\d+)$/.exec(ref);
  return { col: m[1], row: Number(m[2]), colNum: colToNum(m[1]) };
}

// Shift relative references in a formula by (dRow, dCol). Skips quoted sheet names and strings.
function shiftFormula(formula, dRow, dCol) {
  let out = "";
  let i = 0;
  while (i < formula.length) {
    const ch = formula[i];
    if (ch === '"') {
      let j = i + 1;
      while (j < formula.length) {
        if (formula[j] === '"') {
          if (formula[j + 1] === '"') j += 2;
          else break;
        } else j += 1;
      }
      out += formula.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    if (ch === "'") {
      let j = i + 1;
      while (j < formula.length) {
        if (formula[j] === "'") {
          if (formula[j + 1] === "'") j += 2;
          else break;
        } else j += 1;
      }
      out += formula.slice(i, j + 1);
      i = j + 1;
      continue;
    }
    const rest = formula.slice(i);
    const m = /^(\$?)([A-Z]{1,3})(\$?)(\d+)(?![\d(A-Za-z_.])/.exec(rest);
    const prev = i > 0 ? formula[i - 1] : "";
    if (m && !/[A-Za-z0-9_.]/.test(prev)) {
      const colAbs = m[1] === "$";
      const rowAbs = m[3] === "$";
      const col = colAbs ? m[2] : numToCol(colToNum(m[2]) + dCol);
      const row = rowAbs ? Number(m[4]) : Number(m[4]) + dRow;
      out += (colAbs ? "$" : "") + col + (rowAbs ? "$" : "") + row;
      i += m[0].length;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

async function openPackage(buffer) {
  const zip = await JSZip.loadAsync(buffer);
  const text = async (p) => {
    const f = zip.file(p);
    return f ? f.async("string") : null;
  };
  const sstXml = (await text("xl/sharedStrings.xml")) || "";
  const sst = [...sstXml.matchAll(/<si>([\s\S]*?)<\/si>/g)].map((m) =>
    decodeXml([...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => x[1]).join(""))
  );
  const wbXml = await text("xl/workbook.xml");
  const relsXml = await text("xl/_rels/workbook.xml.rels");
  const relMap = {};
  for (const m of relsXml.matchAll(/<Relationship\b([^>]*?)\/?>/g)) {
    const id = (m[1].match(/\bId="([^"]+)"/) || [])[1];
    const target = (m[1].match(/\bTarget="([^"]+)"/) || [])[1];
    if (id) relMap[id] = target;
  }
  const sheets = [];
  for (const m of wbXml.matchAll(/<sheet\b([^>]*?)\/>/g)) {
    const name = decodeXml((m[1].match(/\bname="([^"]*)"/) || [])[1] || "");
    const rid = (m[1].match(/\br:id="([^"]+)"/) || [])[1];
    const state = (m[1].match(/\bstate="([^"]+)"/) || [])[1] || "visible";
    let target = relMap[rid] || "";
    target = target.replace(/^\//, "");
    if (!target.startsWith("xl/")) target = "xl/" + target;
    sheets.push({ name, target, state });
  }
  return { zip, sst, sheets, wbXml, relsXml, text };
}

// Parse a sheet XML into a cell map (shared formulas expanded to explicit text).
function parseSheet(xml, sst) {
  const cells = new Map();
  const shared = new Map(); // si -> { ref, formula, col, row }
  const cre = /<c r="([A-Z]+)(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  let cm;
  const pending = [];
  while ((cm = cre.exec(xml))) {
    const col = cm[1];
    const row = Number(cm[2]);
    const attrs = cm[3] || "";
    const inner = cm[4] || "";
    const t = (attrs.match(/\bt="([^"]+)"/) || [])[1] || "";
    const s = (attrs.match(/\bs="(\d+)"/) || [])[1];
    const vRaw = (inner.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
    const isRaw = (inner.match(/<is>([\s\S]*?)<\/is>/) || [])[1];
    const fm = inner.match(/<f\b([^>]*?)(?:\/>|>([\s\S]*?)<\/f>)/);
    let value = null;
    if (t === "s" && vRaw != null) value = sst[Number(vRaw)];
    else if (t === "inlineStr" && isRaw != null) value = decodeXml([...isRaw.matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => x[1]).join(""));
    else if (t === "str" || t === "e") value = vRaw == null ? null : decodeXml(vRaw);
    else if (t === "b") value = vRaw == null ? null : vRaw === "1";
    else if (vRaw != null && vRaw !== "") {
      const n = Number(vRaw);
      value = Number.isFinite(n) ? n : decodeXml(vRaw);
    }
    const cell = { ref: col + row, col, row, t, s, value, formula: null, shared: null, isString: t === "s" || t === "inlineStr" || t === "str" };
    if (fm) {
      const fattrs = fm[1] || "";
      const ftext = fm[2] != null ? decodeXml(fm[2]) : "";
      const ftype = (fattrs.match(/\bt="([^"]+)"/) || [])[1] || "";
      if (ftype === "shared") {
        const si = (fattrs.match(/\bsi="(\d+)"/) || [])[1];
        const ref = (fattrs.match(/\bref="([^"]+)"/) || [])[1];
        if (ref && ftext) {
          shared.set(si, { formula: ftext, col, row, ref });
          cell.formula = ftext;
          cell.shared = { si, master: true, ref };
        } else {
          cell.shared = { si, master: false };
          pending.push(cell);
        }
      } else {
        cell.formula = ftext;
      }
    }
    cells.set(cell.ref, cell);
  }
  for (const cell of pending) {
    const master = shared.get(cell.shared.si);
    if (!master) continue;
    cell.formula = shiftFormula(master.formula, cell.row - master.row, colToNum(cell.col) - colToNum(master.col));
  }
  return cells;
}

module.exports = { openPackage, parseSheet, decodeXml, encodeXml, colToNum, numToCol, splitRef, shiftFormula };
