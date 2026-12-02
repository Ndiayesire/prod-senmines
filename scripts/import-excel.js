// Import a Production workbook (.xlsm) into data/production.json, data/seed.json, data/checks.json.
// Usage: node scripts/import-excel.js "<path to .xlsm>"
const fs = require("fs");
const path = require("path");
const { importWorkbook } = require("../lib/xl-import");

const root = path.join(__dirname, "..");
const outDir = path.join(root, "data");
const file = process.argv[2] || path.join(root, "templates", "production-template.xlsm");

(async () => {
  const buffer = fs.readFileSync(file);
  const { data, checks } = await importWorkbook(buffer, { source: process.argv[3] || path.basename(file) });
  fs.mkdirSync(outDir, { recursive: true });
  const json = JSON.stringify(data);
  fs.writeFileSync(path.join(outDir, "seed.json"), json);
  fs.writeFileSync(path.join(outDir, "production.json"), json);
  fs.writeFileSync(path.join(outDir, "checks.json"), JSON.stringify(checks));
  console.log("imported", path.basename(file), json.length, "bytes");
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
