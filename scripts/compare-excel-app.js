const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const xl = path.join(root, "_xlsm_extract", "unzipped", "xl");
const sstXml = fs.readFileSync(path.join(xl, "sharedStrings.xml"), "utf8");
const sst = [];
const sre = /<si>([\s\S]*?)<\/si>/g;
let sm;
while ((sm = sre.exec(sstXml))) {
  const texts = [...sm[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => x[1]);
  sst.push(
    texts
      .join("")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&")
      .replace(/&#10;/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  );
}

function loadSheet(n) {
  const xml = fs.readFileSync(path.join(xl, "worksheets", "sheet" + n + ".xml"), "utf8");
  const map = new Map();
  const cre = /<c r="([A-Z]+)(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
  let cm;
  while ((cm = cre.exec(xml))) {
    const attrs = cm[3];
    const inner = cm[4] || "";
    const t = (attrs.match(/ t="([^"]+)"/) || [])[1] || "";
    const v = (inner.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
    const f = /<f[\s>]/.test(inner);
    map.set(cm[1] + cm[2], { t, v: v == null ? null : v, f });
  }
  return map;
}

function label(map, ref) {
  const c = map.get(ref);
  if (!c || c.v == null || c.v === "") return "";
  if (c.t === "s") return sst[+c.v] || "";
  return String(c.v);
}

function colName(i) {
  let n = i;
  let s = "";
  while (n >= 0) {
    s = String.fromCharCode(65 + (n % 26)) + s;
    n = Math.floor(n / 26) - 1;
  }
  return s;
}

function dumpHeaders(title, n, rows) {
  const map = loadSheet(n);
  console.log("\n==== " + title + " (sheet" + n + ") ====");
  for (const r of rows) {
    const cells = [];
    for (let i = 0; i < 40; i += 1) {
      const col = colName(i);
      const lab = label(map, col + r);
      if (lab) cells.push(col + ":" + lab);
    }
    if (cells.length) console.log("R" + r, cells.join(" | "));
  }
}

// Nov = month 11 -> stock sheet id = 2 + 10*10 = 102
dumpHeaders("SOMMAIRE", 1, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 25, 30, 35, 40]);
dumpHeaders("11 STOCK", 102, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]);
dumpHeaders("11 Att.BC", 103, [1, 2, 3, 4, 5]);
dumpHeaders("11 Att.BCPort", 104, [1, 2, 3, 4, 5]);
dumpHeaders("11 Att.Mine", 105, [1, 2, 3, 4, 5]);
dumpHeaders("11 Att.Vrac", 106, [1, 2, 3, 4, 5]);
dumpHeaders("11 Att.Port", 107, [1, 2, 3, 4, 5]);
dumpHeaders("11 Horm.Malaxage", 108, [1, 2, 3, 4, 5]);
dumpHeaders("11 Horm.Classique", 109, [1, 2, 3, 4, 5]);
dumpHeaders("11 Horm.BB", 110, [1, 2, 3, 4, 5]);
dumpHeaders("11 Horm.Port", 111, [1, 2, 3, 4, 5, 40, 41, 42, 43, 44, 45, 46]);

// Numeric verification vs checks.json
const seed = JSON.parse(fs.readFileSync(path.join(root, "data", "seed.json"), "utf8"));
const checks = JSON.parse(fs.readFileSync(path.join(root, "data", "checks.json"), "utf8"));
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(root, "public", "calc.js"), "utf8"), ctx);
const year = seed.years["2026"];
const built = ctx.SenminesCalc.build({
  meta: { year: 2026 },
  settings: year.settings,
  months: year.months,
});

console.log("\n==== VERIFY STOCKS vs Excel checks.json ====");
let bad = 0;
for (const c of checks) {
  const m = built.months[c.month - 1];
  const last = (section) => section.days[section.days.length - 1];
  const pairs = [
    ["vracHours", m.vrac.month.hours, c.vracHours],
    ["vracProd", m.vrac.month.production, c.vracProd],
    ["vracStock", last(m.vrac).stock, c.vracStock],
    ["claProd", m.cla.month.production, c.claProd],
    ["claStock", last(m.cla).stock, c.claStock],
    ["bbEns", m.bb.month.ensachage, c.bbEns],
    ["bbStock", last(m.bb).stock, c.bbStock],
    ["bcStock", last(m.attBc).stock, c.bcStock],
    ["mineStock", last(m.mine).stock, c.mineStock],
    ["malStock", last(m.mal).stock, c.malStock],
    ["bcPortDk", last(m.attBcPort).dkStock, c.bcPortDk],
    ["bcPortKl", last(m.attBcPort).klStock, c.bcPortKl],
    ["attPortDk", last(m.attPort).dkStock, c.attPortDk],
    ["hormPortDk", last(m.hormPort).dkStock, c.hormPortDk],
    ["hormPortBbDk", last(m.hormPortBb).dkStock, c.hormPortBbDk],
  ];
  for (const [k, a, e] of pairs) {
    const diff = Math.abs(Number(a || 0) - Number(e || 0));
    if (diff > 0.25) {
      bad += 1;
      console.log("M" + c.month, k, "app=", a, "excel=", e, "diff=", diff);
    }
  }
}
console.log(bad ? "MISMATCHES: " + bad : "ALL CHECKS OK (" + checks.length + " months)");

// App pages vs Excel sheets
console.log("\n==== COVERAGE ====");
console.log("Excel sheets/month: STOCK, Att.BC, Att.BCPort, Att.Mine, Att.Vrac, Att.Port, Horm.Malaxage, Horm.Classique, Horm.BB, Horm.Port (+ BB block)");
console.log("Excel global: SOMMAIRE");
console.log("App pages: board, stock, bc, vrac, mine, mal, cla, bb, ports, bateau, audit, users, profile");
