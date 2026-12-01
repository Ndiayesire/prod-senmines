const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const dataFile = path.join(root, "data", "production.json");
const seedFile = path.join(root, "data", "seed.json");

function migrate(raw) {
  if (raw.years && typeof raw.years === "object") return raw;
  const year = Number(raw.meta && raw.meta.year) || 2026;
  return {
    meta: {
      title: (raw.meta && raw.meta.title) || "Productions Sénégal Mines",
      activeYear: year,
      source: (raw.meta && raw.meta.source) || "",
      importedAt: (raw.meta && raw.meta.importedAt) || new Date().toISOString(),
      daysPerMonth: (raw.meta && raw.meta.daysPerMonth) || 30,
    },
    settings: raw.settings || { voyageTonnes: 29, rates: { vrac: 11, mal: 23, cla: 6 } },
    years: {
      [String(year)]: {
        meta: {
          year,
          label: "Exercice " + year,
          openedFrom: null,
          openedAt: (raw.meta && raw.meta.importedAt) || new Date().toISOString(),
        },
        settings: raw.settings || { voyageTonnes: 29, rates: { vrac: 11, mal: 23, cla: 6 } },
        months: raw.months || {},
      },
    },
  };
}

for (const file of [dataFile, seedFile]) {
  const raw = JSON.parse(fs.readFileSync(file, "utf8"));
  const next = migrate(raw);
  fs.writeFileSync(file, JSON.stringify(next));
  console.log(path.basename(file), "years", Object.keys(next.years).join(","), "active", next.meta.activeYear);
}
