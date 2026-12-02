// Dump cached values of formula cells of an xlsm: node scripts/dump-expected.js file.xlsm out.json
const fs = require("fs");
const { openPackage, parseSheet, colToNum } = require("../lib/xl-pkg");
(async () => {
  const pkg = await openPackage(fs.readFileSync(process.argv[2]));
  const out = [];
  for (const s of pkg.sheets) {
    const cells = parseSheet(await pkg.text(s.target), pkg.sst);
    for (const c of cells.values()) {
      if (!c.formula) continue;
      if (typeof c.value === "number") out.push([s.name, c.row, colToNum(c.col), c.value]);
    }
  }
  fs.writeFileSync(process.argv[3], JSON.stringify(out));
  console.log("formula cells with numeric value:", out.length);
})();
