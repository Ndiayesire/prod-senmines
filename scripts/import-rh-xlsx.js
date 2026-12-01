const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const outPath = path.join(root, "data", "rh.json");

function loadWorkbook(dir) {
  const xl = path.join(dir, "xl");
  const sst = [];
  const sstPath = path.join(xl, "sharedStrings.xml");
  if (fs.existsSync(sstPath)) {
    const xml = fs.readFileSync(sstPath, "utf8");
    const re = /<si>([\s\S]*?)<\/si>/g;
    let m;
    while ((m = re.exec(xml))) {
      const texts = [...m[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) => x[1]);
      sst.push(
        texts
          .join("")
          .replace(/&lt;/g, "<")
          .replace(/&gt;/g, ">")
          .replace(/&amp;/g, "&")
          .replace(/&#10;/g, " ")
          .trim()
      );
    }
  }
  const wb = fs.readFileSync(path.join(xl, "workbook.xml"), "utf8");
  const sheets = [];
  const sheetRe = /<sheet[^>]*name="([^"]+)"[^>]*r:id="([^"]+)"/g;
  let sm;
  while ((sm = sheetRe.exec(wb))) sheets.push({ name: sm[1], rid: sm[2] });
  const rels = fs.readFileSync(path.join(xl, "_rels", "workbook.xml.rels"), "utf8");
  const ridMap = {};
  const rr = /Id="([^"]+)"[^>]*Target="([^"]+)"/g;
  let rm;
  while ((rm = rr.exec(rels))) ridMap[rm[1]] = rm[2].replace(/^\//, "");

  function loadSheet(target) {
    const xml = fs.readFileSync(path.join(xl, target), "utf8");
    const map = new Map();
    const cre = /<c r="([A-Z]+)(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
    let cm;
    while ((cm = cre.exec(xml))) {
      const col = cm[1];
      const row = Number(cm[2]);
      const attrs = cm[3];
      const inner = cm[4] || "";
      const t = (attrs.match(/ t="([^"]+)"/) || [])[1] || "";
      const v = (inner.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
      let val = null;
      if (v != null) {
        if (t === "s") val = sst[+v] || "";
        else if (t === "inlineStr")
          val = (((inner.match(/<t[^>]*>([\s\S]*?)<\/t>/) || [])[1]) || "").trim();
        else val = v;
      }
      map.set(col + row, { t, v: val });
    }
    return map;
  }

  const out = {};
  for (const s of sheets) {
    if (!ridMap[s.rid]) continue;
    out[s.name] = loadSheet(ridMap[s.rid]);
  }
  return out;
}

function cell(map, col, row) {
  const c = map.get(col + row);
  return c && c.v != null && c.v !== "" ? c.v : null;
}

function excelSerialToIso(value) {
  if (value == null || value === "") return null;
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10);
  const num = Number(value);
  if (!Number.isFinite(num) || num < 20000 || num > 80000) return null;
  const ms = Date.UTC(1899, 11, 30) + Math.round(num) * 86400000;
  return new Date(ms).toISOString().slice(0, 10);
}

function text(value) {
  if (value == null) return "";
  return String(value).trim();
}

const retraiteDir = path.join(root, "_rh_xlsx", "retraite");
const cddDir = path.join(root, "_rh_xlsx", "cdd");
const retraiteSheets = loadWorkbook(retraiteDir);
const cddSheets = loadWorkbook(cddDir);
const personnel = retraiteSheets["Suivi personnel"];
const echeances = cddSheets["Suivi des échéances"];

const employees = [];
for (let row = 5; row < 500; row += 1) {
  const matricule = text(cell(personnel, "A", row));
  const lastName = text(cell(personnel, "B", row));
  const firstName = text(cell(personnel, "C", row));
  if (!matricule && !lastName && !firstName) break;
  if (!matricule && !lastName) continue;
  employees.push({
    id: "emp-" + (matricule || row),
    matricule,
    lastName,
    firstName,
    birthDate: excelSerialToIso(cell(personnel, "D", row)),
    hireDate: excelSerialToIso(cell(personnel, "E", row)),
    exitDate: excelSerialToIso(cell(personnel, "F", row)),
    contract: text(cell(personnel, "M", row)) || "",
    active: !excelSerialToIso(cell(personnel, "F", row)),
  });
}

const cddContracts = [];
for (let row = 5; row < 500; row += 1) {
  const num = text(cell(echeances, "A", row));
  const name = text(cell(echeances, "B", row));
  if (!num && !name) break;
  if (!name) continue;
  cddContracts.push({
    id: "cdd-" + (num || row),
    number: Number(num) || row - 4,
    name,
    startDate: excelSerialToIso(cell(echeances, "C", row)),
    endDate: excelSerialToIso(cell(echeances, "D", row)),
    category: text(cell(echeances, "E", row)) || "",
  });
}

const data = {
  meta: {
    title: "Ressources humaines Senegal Mines",
    importedAt: new Date().toISOString(),
    sources: [
      "Suivi_anciennete_retraite_alerte_3_mois.xlsx",
      "Suivi_echeances CDD 2026_alerte_1_mois.xlsx",
    ],
    retirementAge: 60,
    retirementAlertMonths: 3,
    cddAlertDays: 30,
  },
  employees,
  cddContracts,
};

fs.mkdirSync(path.join(root, "data"), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(data, null, 2));
console.log(
  JSON.stringify(
    {
      employees: employees.length,
      cdd: cddContracts.length,
      sampleEmp: employees[0],
      sampleCdd: cddContracts[0],
      out: outPath,
    },
    null,
    2
  )
);
