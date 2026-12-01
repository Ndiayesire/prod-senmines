const fs = require("fs");
const path = require("path");
const xl = path.join(__dirname, "..", "_xlsm_extract", "unzipped", "xl");
const sstXml = fs.readFileSync(path.join(xl, "sharedStrings.xml"), "utf8");
const sst = [];
let sm;
const sre = /<si>([\s\S]*?)<\/si>/g;
while ((sm = sre.exec(sstXml))) {
  sst.push(
    [...sm[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)]
      .map((x) => x[1])
      .join("")
      .replace(/&#10;/g, " ")
      .replace(/\s+/g, " ")
      .trim()
  );
}
const xml = fs.readFileSync(path.join(xl, "worksheets", "sheet1.xml"), "utf8");
const cre = /<c r="([A-Z]+)(\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
let cm;
const texts = [];
while ((cm = cre.exec(xml))) {
  const attrs = cm[3];
  const inner = cm[4] || "";
  const t = (attrs.match(/ t="([^"]+)"/) || [])[1] || "";
  const v = (inner.match(/<v>([\s\S]*?)<\/v>/) || [])[1];
  if (v == null) continue;
  const lab = t === "s" ? sst[+v] : String(v);
  if (lab && /[A-Za-zÀ-ÿ]/.test(lab)) texts.push(cm[1] + cm[2] + "=" + lab);
}
console.log(texts.join("\n"));
console.log("\ncharts/drawings in sommaire?", /drawing|chart/i.test(xml));
console.log("hyperlinks?", /hyperlink/i.test(xml));
console.log("data validations?", /dataValidation/i.test(xml));

// Check comments presence
for (let i = 1; i <= 13; i++) {
  const p = path.join(xl, "comments" + i + ".xml");
  if (!fs.existsSync(p)) continue;
  const c = fs.readFileSync(p, "utf8");
  const n = (c.match(/<comment /g) || []).length;
  console.log("comments" + i + ":", n);
}

// VBA? 
console.log("vbaProject exists:", fs.existsSync(path.join(xl, "vbaProject.bin")));

// Sample stock formulas for prep boat
const stock = fs.readFileSync(path.join(xl, "worksheets", "sheet102.xml"), "utf8");
const formulas = [...stock.matchAll(/<c r="([A-Z]+\d+)"[^>]*>([\s\S]*?)<\/c>/g)]
  .map((m) => {
    const f = (m[2].match(/<f[^>]*>([\s\S]*?)<\/f>/) || [])[1];
    return f ? m[1] + "=" + f : null;
  })
  .filter(Boolean);
console.log("\n11 STOCK formulas sample:");
formulas.slice(0, 40).forEach((f) => console.log(f));
