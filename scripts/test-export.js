// End-to-end checks of the Excel export.
// Usage: node scripts/test-export.js [template.xlsm] [--write out.xlsm]
const fs = require("fs");
const path = require("path");
const { importWorkbook } = require("../lib/xl-import");
const { exportWorkbook } = require("../lib/xl-export");
const { openPackage, parseSheet } = require("../lib/xl-pkg");
const { Workbook } = require("../lib/xl-eval");
require("../public/calc.js");
const calc = globalThis.SenminesCalc;

const tplPath = process.argv[2] && !process.argv[2].startsWith("--") ? process.argv[2] : path.join(__dirname, "..", "templates", "production-template.xlsm");
const writeIdx = process.argv.indexOf("--write");
const outPath = writeIdx > 0 ? process.argv[writeIdx + 1] : null;

function diff(a, b, p, out) {
  if (a && b && typeof a === "object" && typeof b === "object") {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], p + "." + k, out);
    return;
  }
  const na = a === undefined ? null : a;
  const nb = b === undefined ? null : b;
  if (na !== nb) out.push(p + ": " + JSON.stringify(a) + " -> " + JSON.stringify(b));
}

async function loadCells(buf) {
  const pkg = await openPackage(buf);
  const sheets = [];
  for (const s of pkg.sheets) sheets.push({ name: s.name, cells: parseSheet(await pkg.text(s.target), pkg.sst) });
  return { pkg, sheets };
}

function sameVal(x, y) {
  if (typeof x === "number" && typeof y === "number") return Math.abs(x - y) <= 1e-7 * Math.max(1, Math.abs(x));
  const nx = x == null || x === "" ? 0 : x;
  const ny = y == null || y === "" ? 0 : y;
  return nx === ny;
}

(async () => {
  const tpl = fs.readFileSync(tplPath);
  const { data } = await importWorkbook(tpl, { source: "t" });

  // 1) unchanged data -> round trip
  const out = await exportWorkbook(tpl, data, 2026);
  if (outPath) fs.writeFileSync(outPath, out);
  const re = await importWorkbook(out, { source: "t" });
  const d1 = [];
  diff(data.years["2026"], re.data.years["2026"], "y", d1);
  console.log("round-trip import differences:", d1.length, d1.slice(0, 10));

  // 2) formulas preserved + cached values equal to the template ones
  const a = await loadCells(tpl);
  const b = await loadCells(out);
  let formulas = 0;
  let fDiff = 0;
  let vDiff = 0;
  const vs = [];
  for (let i = 0; i < a.sheets.length; i += 1) {
    for (const cell of a.sheets[i].cells.values()) {
      if (!cell.formula) continue;
      formulas += 1;
      const o = b.sheets[i].cells.get(cell.ref);
      if (!o || o.formula !== cell.formula) fDiff += 1;
      else if (!sameVal(cell.value, o.value)) {
        vDiff += 1;
        if (vs.length < 10) vs.push(a.sheets[i].name + "!" + cell.ref + " " + cell.formula + " " + cell.value + " -> " + o.value);
      }
    }
  }
  console.log("formulas", formulas, "formula text changed", fDiff, "cached value changed", vDiff, vs);
  console.log("zip entries same:", Object.keys(a.pkg.zip.files).length, Object.keys(b.pkg.zip.files).length);

  // 3) modified data: app calc vs workbook formulas
  const mod = JSON.parse(JSON.stringify(data));
  const y = mod.years["2026"];
  const dec = y.months["12"];
  dec.days.vrac[1] = Object.assign(dec.days.vrac[1], { hours: 10, rate: 13, dkP: 50, h2o: 12 });
  dec.days.vrac[2] = Object.assign(dec.days.vrac[2], { hours: 8, prodOverride: 120 });
  dec.days.cla[3] = Object.assign(dec.days.cla[3], { hours: 5, rate: 7, klS: 20, obs: "x" });
  dec.days.mal[4] = Object.assign(dec.days.mal[4], { hours: 4 });
  dec.days.attBc[0] = Object.assign(dec.days.attBc[0], { extraction: 1000, obs: "Test <&> note" });
  dec.days.mine[5] = Object.assign(dec.days.mine[5], { extraction: 500 });
  dec.days.hormPort[6] = Object.assign(dec.days.hormPort[6], { dkSorties: 33 });
  dec.days.hormPortBb[7] = Object.assign(dec.days.hormPortBb[7], { dkSorties: 11, dkObs: "bb note" });
  dec.ships.dakar.attVrac = 9000;
  dec.voyageTonnes = { dakar: 31, kaolack: 32 };
  const nov = y.months["11"];
  nov.days.vrac[10] = Object.assign(nov.days.vrac[10], { hours: 9 });
  y.months["2"].days.cla[1] = Object.assign(y.months["2"].days.cla[1], { hours: 3, rate: 5 });
  // align following months like the app does
  for (let m = 1; m < 12; m += 1) {
    const view = calc.build({ meta: { year: 2026 }, settings: y.settings, months: y.months });
    y.months[String(m + 1)].opening = calc.closingSnapshot(view.months[m - 1]);
  }
  const out2 = await exportWorkbook(tpl, mod, 2026);
  if (outPath) fs.writeFileSync(outPath.replace(/\.xlsm$/, "") + ".modified.xlsm", out2);
  const re2 = await importWorkbook(out2, { source: "t" });
  const d2 = [];
  diff(mod.years["2026"], re2.data.years["2026"], "y", d2);
  const d2f = d2.filter((x) => !/\.opening\./.test(x));
  console.log("modified round-trip differences (excluding opening):", d2f.length, d2f.slice(0, 15));
  const dOpen = d2.length - d2f.length;
  console.log("opening differences:", dOpen, d2.filter((x) => /\.opening\./.test(x)).slice(0, 6));

  const view = calc.build({ meta: { year: 2026 }, settings: y.settings, months: y.months });
  const wbk = await loadCells(out2);
  const { sheetIndex, blockSpan, shipColumn } = require("../lib/xl-map");
  let bad = 0;
  const bs = [];
  function cmp(label, app, cell) {
    const x = cell && cell.value;
    if (!sameVal(app, x)) {
      bad += 1;
      if (bs.length < 20) bs.push(label + " app=" + app + " xlsx=" + x);
    }
  }
  for (let m = 1; m <= 12; m += 1) {
    const vm = view.months[m - 1];
    const cells = (t) => wbk.sheets[sheetIndex(m, t)].cells;
    const vs_ = blockSpan(cells("vrac"), 0);
    cmp("m" + m + " vrac prod", vm.vrac.month.production, cells("vrac").get("D" + vs_.moisRow));
    cmp("m" + m + " vrac stock", vm.vrac.cumul.stock, cells("vrac").get("AB" + vs_.cumulRow));
    const cs = blockSpan(cells("cla"), 0);
    cmp("m" + m + " cla prod", vm.cla.month.production, cells("cla").get("D" + cs.moisRow));
    cmp("m" + m + " cla stock", vm.cla.cumul.stock, cells("cla").get("AA" + cs.cumulRow));
    const bcs = blockSpan(cells("attBc"), 0);
    cmp("m" + m + " bc stock", vm.attBc.cumul.stock, cells("attBc").get("N" + bcs.cumulRow));
    const ms = blockSpan(cells("mine"), 0);
    cmp("m" + m + " mine stock", vm.mine.cumul.stock, cells("mine").get("F" + ms.cumulRow));
    const mas = blockSpan(cells("mal"), 0);
    cmp("m" + m + " mal stock", vm.mal.cumul.stock, cells("mal").get("K" + mas.cumulRow));
    const bbs = blockSpan(cells("bb"), 0);
    cmp("m" + m + " bb stock", vm.bb.cumul.stock, cells("bb").get("Y" + bbs.cumulRow));
    const hs = blockSpan(cells("hormPort"), 0);
    cmp("m" + m + " hormPort dk", vm.hormPort.cumul.dkStock, cells("hormPort").get("F" + hs.cumulRow));
    const hb = blockSpan(cells("hormPort"), 1);
    cmp("m" + m + " hormPortBb dk", vm.hormPortBb.cumul.dkStock, cells("hormPort").get("F" + hb.cumulRow));
    const st = wbk.sheets[sheetIndex(m, "stock")].cells;
    cmp("m" + m + " voyages dakar", vm.dashboard.voyagesDakar, st.get(shipColumn(st) + "12"));
    cmp("m" + m + " voyages kaolack", vm.dashboard.voyagesKaolack, st.get(shipColumn(st) + "22"));
  }
  console.log("app calc vs workbook values mismatches:", bad, bs);

  // 4) fresh evaluator pass on exported file equals cached values written
  const wb = new Workbook(wbk.sheets.map((s) => ({ name: s.name, cells: new Map([...s.cells].map(([k, v]) => [k, { ...v }])) })));
  const order = [0];
  for (let m = 1; m <= 12; m += 1) {
    const base = 1 + (m - 1) * 10;
    for (let k = 1; k <= 9; k += 1) order.push(base + k);
    order.push(base);
  }
  wb.calculateAll(order);
  let ev = 0;
  for (let i = 0; i < wb.sheets.length; i += 1) {
    for (const cell of wb.sheets[i].cells.values()) {
      if (!cell.formula) continue;
      const orig = wbk.sheets[i].cells.get(cell.ref).value;
      if (!sameVal(cell.calc && cell.calc.error ? 0 : cell.calc, orig)) ev += 1;
    }
  }
  console.log("re-evaluation vs cached in modified export:", ev);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
