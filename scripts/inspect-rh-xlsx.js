const fs = require("fs");
const path = require("path");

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
      map.set(col + row, { t, v: val, raw: v });
    }
    return map;
  }

  return sheets.map((s) => ({ name: s.name, map: loadSheet(ridMap[s.rid]) }));
}

function dump(dir, label, maxRows) {
  const sheets = loadWorkbook(dir);
  console.log("FILE", label);
  for (const sh of sheets) {
    if (sh.name.startsWith("_")) continue;
    console.log("SHEET", sh.name);
    let maxR = 0;
    const cols = new Set();
    for (const ref of sh.map.keys()) {
      const m = ref.match(/([A-Z]+)(\d+)/);
      maxR = Math.max(maxR, Number(m[2]));
      cols.add(m[1]);
    }
    const colList = [...cols].sort((a, b) => a.length - b.length || a.localeCompare(b));
    for (let r = 1; r <= Math.min(maxR, maxRows); r += 1) {
      const row = {};
      for (const c of colList) {
        const cell = sh.map.get(c + r);
        if (cell && cell.v != null && cell.v !== "") row[c] = cell.v;
      }
      if (Object.keys(row).length) console.log(r, JSON.stringify(row));
    }
  }
}

dump(path.join(__dirname, "..", "_rh_xlsx", "retraite"), "retraite", 20);
dump(path.join(__dirname, "..", "_rh_xlsx", "cdd"), "cdd", 45);
