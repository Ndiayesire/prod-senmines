// Compare / sync the live Supabase store with the freshly imported data/seed.json (year 2026 only).
// Usage: node scripts/sync-live-from-excel.js [--apply] [--old _tmp/seed.old.json]
const fs = require("fs");
const path = require("path");
const db = require("../db");

const apply = process.argv.includes("--apply");
const oldIdx = process.argv.indexOf("--old");
const oldPath = oldIdx > 0 ? process.argv[oldIdx + 1] : null;

function diff(a, b, p, out) {
  if (a && b && typeof a === "object" && typeof b === "object") {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], p ? p + "." + k : k, out);
    return;
  }
  const na = a === undefined ? null : a;
  const nb = b === undefined ? null : b;
  if (na !== nb) out.push(p + ": " + JSON.stringify(a) + " -> " + JSON.stringify(b));
}

(async () => {
  await db.ready();
  const live = await db.readProduction();
  const seed = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "data", "seed.json"), "utf8"));
  const liveYears = Object.keys(live.years || {});
  console.log("live years:", liveYears.join(", "), "| source:", live.meta && live.meta.source);

  if (oldPath) {
    const old = JSON.parse(fs.readFileSync(oldPath, "utf8"));
    const d = [];
    diff(old.years["2026"].months, live.years["2026"].months, "", d);
    console.log("edits in live store vs previous import:", d.length);
    console.log(d.slice(0, 40).join("\n"));
  }

  const d2 = [];
  diff(seed.years["2026"].months, (live.years["2026"] || {}).months, "", d2);
  console.log("live vs new import differences:", d2.length);

  if (!apply) return;
  const next = JSON.parse(JSON.stringify(live));
  next.years["2026"] = seed.years["2026"];
  next.meta = Object.assign({}, live.meta, { source: seed.meta.source, importedAt: seed.meta.importedAt });
  if (next.meta.activeYear == null) next.meta.activeYear = 2026;
  next.settings = live.settings || seed.settings;
  await db.writeProduction(next, "import-excel");
  await db.writeSeed(seed, "import-excel");
  console.log("live store updated");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
