const fs = require("fs");
const x = fs.readFileSync(
  "C:/Users/admin/Desktop/prod/_xlsm_extract/unzipped/xl/worksheets/sheet102.xml",
  "utf8"
);
for (const ref of ["I7", "J7", "K7", "I8", "J8", "I17", "J17", "K17"]) {
  const m = x.match(new RegExp('<c r="' + ref + '"[^>]*>([\\s\\S]*?)</c>'));
  if (!m) {
    console.log(ref, "MISSING");
    continue;
  }
  const f = (m[1].match(/<f[^>]*>([\s\S]*?)<\/f>/) || [])[1];
  const v = (m[1].match(/<v>([\s\S]*?)<\/v>/) || [])[1];
  console.log(ref, "f=", f || "-", "v=", v);
}
