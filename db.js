const fs = require("fs");
const path = require("path");
const { isSupabase, sb, supabaseUrl } = require("./supabase-client");

const root = __dirname;
const dataDir = path.join(root, "data");
const dbPath = path.join(dataDir, "production.sqlite");
const jsonPath = path.join(dataDir, "production.json");
const seedPath = path.join(dataDir, "seed.json");
const rhPath = path.join(dataDir, "rh.json");
const AUDIT_KEEP = 200;

if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

let sqlite = null;
if (!isSupabase()) {
  const Database = require("better-sqlite3");
  sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("synchronous = NORMAL");
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS store (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS save_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      saved_at TEXT NOT NULL,
      bytes INTEGER NOT NULL,
      source TEXT
    );
    CREATE TABLE IF NOT EXISTS audit_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      saved_at TEXT NOT NULL,
      bytes INTEGER NOT NULL,
      source TEXT,
      snapshot TEXT NOT NULL
    );
  `);
}

function nowIso() {
  return new Date().toISOString();
}

function throwSb(error, fallback = "Erreur base de données") {
  const err = new Error((error && error.message) || fallback);
  err.cause = error;
  throw err;
}

async function getStore(key) {
  if (isSupabase()) {
    const { data, error } = await sb().from("store").select("value").eq("key", key).maybeSingle();
    if (error) throwSb(error);
    if (!data) return null;
    return data.value;
  }
  const row = sqlite.prepare("SELECT value FROM store WHERE key = ?").get(key);
  if (!row) return null;
  return JSON.parse(row.value);
}

async function pruneAudit() {
  if (isSupabase()) {
    const { data, error } = await sb()
      .from("audit_log")
      .select("id")
      .order("id", { ascending: false })
      .range(AUDIT_KEEP, AUDIT_KEEP + 200);
    if (error) throwSb(error);
    if (!data || !data.length) return;
    const ids = data.map((row) => row.id);
    const { error: delErr } = await sb().from("audit_log").delete().in("id", ids);
    if (delErr) throwSb(delErr);
    return;
  }
  const row = sqlite.prepare("SELECT COUNT(*) AS n FROM audit_log").get();
  if (!row || row.n <= AUDIT_KEEP) return;
  const cut = sqlite
    .prepare(`SELECT id FROM audit_log ORDER BY id DESC LIMIT 1 OFFSET ?`)
    .get(AUDIT_KEEP - 1);
  if (cut) sqlite.prepare("DELETE FROM audit_log WHERE id < ?").run(cut.id);
}

async function setStore(key, value, source = "api") {
  const json = JSON.stringify(value);
  const ts = nowIso();
  const bytes = Buffer.byteLength(json);

  if (isSupabase()) {
    const { error } = await sb()
      .from("store")
      .upsert({ key, value, updated_at: ts }, { onConflict: "key" });
    if (error) throwSb(error);
    const { error: logErr } = await sb().from("save_log").insert({ saved_at: ts, bytes, source });
    if (logErr) throwSb(logErr);
    if (key === "production") {
      const { data, error: auditErr } = await sb()
        .from("audit_log")
        .insert({ saved_at: ts, bytes, source, snapshot: value })
        .select("id")
        .single();
      if (auditErr) throwSb(auditErr);
      await pruneAudit();
      return { ok: true, savedAt: ts, bytes, auditId: Number(data.id) };
    }
    return { ok: true, savedAt: ts, bytes };
  }

  const tx = sqlite.transaction(() => {
    sqlite
      .prepare(
        `INSERT INTO store (key, value, updated_at)
         VALUES (?, ?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
      )
      .run(key, json, ts);
    sqlite.prepare("INSERT INTO save_log (saved_at, bytes, source) VALUES (?, ?, ?)").run(ts, bytes, source);
    if (key === "production") {
      const info = sqlite
        .prepare("INSERT INTO audit_log (saved_at, bytes, source, snapshot) VALUES (?, ?, ?, ?)")
        .run(ts, bytes, source, json);
      return { ok: true, savedAt: ts, bytes, auditId: Number(info.lastInsertRowid) };
    }
    return { ok: true, savedAt: ts, bytes };
  });
  const result = tx();
  if (key === "production") await pruneAudit();
  return result;
}

async function migrateFromJsonIfNeeded() {
  if (isSupabase()) return { migrated: false };
  const existing = sqlite.prepare("SELECT key FROM store WHERE key = 'production'").get();
  if (existing) {
    const hasAudit = sqlite.prepare("SELECT id FROM audit_log LIMIT 1").get();
    if (!hasAudit) {
      const data = await getStore("production");
      if (data) {
        const json = JSON.stringify(data);
        sqlite
          .prepare("INSERT INTO audit_log (saved_at, bytes, source, snapshot) VALUES (?, ?, ?, ?)")
          .run(nowIso(), Buffer.byteLength(json), "backfill", json);
      }
    }
    return { migrated: false };
  }

  let payload = null;
  if (fs.existsSync(jsonPath)) payload = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  else if (fs.existsSync(seedPath)) payload = JSON.parse(fs.readFileSync(seedPath, "utf8"));
  if (!payload) return { migrated: false };

  await setStore("production", payload, "migrate");
  if (fs.existsSync(seedPath)) {
    const seed = JSON.parse(fs.readFileSync(seedPath, "utf8"));
    await setStore("seed", seed, "migrate");
  }
  return { migrated: true };
}

async function ready() {
  await migrateFromJsonIfNeeded();
}

async function readProduction() {
  let data = await getStore("production");
  if (!data) {
    if (fs.existsSync(seedPath)) {
      data = JSON.parse(fs.readFileSync(seedPath, "utf8"));
      await setStore("production", data, "seed");
    } else {
      throw new Error("Aucune donnée production disponible");
    }
  }
  return data;
}

async function writeProduction(data, source = "save") {
  const result = await setStore("production", data, source);
  try {
    fs.writeFileSync(jsonPath, JSON.stringify(data, null, 2));
  } catch (_) {}
  return result;
}

async function exportDump() {
  const production = await readProduction();
  let rh = null;
  try {
    rh = await readRh();
  } catch (_) {
    rh = null;
  }
  return {
    exportedAt: nowIso(),
    engine: isSupabase() ? "supabase" : "sqlite",
    production,
    rh,
  };
}

async function writeSeed(data, source = "seed-update") {
  return setStore("seed", data, source);
}

async function readSeed() {
  let seed = await getStore("seed");
  if (!seed && fs.existsSync(seedPath)) {
    seed = JSON.parse(fs.readFileSync(seedPath, "utf8"));
    await setStore("seed", seed, "seed-file");
  }
  if (!seed) throw new Error("Seed introuvable");
  return seed;
}

function defaultRh() {
  return {
    meta: {
      title: "Ressources humaines Senegal Mines",
      importedAt: null,
      sources: [],
      retirementAge: 60,
      retirementAlertMonths: 3,
      cddAlertDays: 30,
    },
    employees: [],
    cddContracts: [],
  };
}

function isValidRh(data) {
  return (
    data &&
    typeof data === "object" &&
    Array.isArray(data.employees) &&
    Array.isArray(data.cddContracts)
  );
}

async function readRh() {
  let data = await getStore("rh");
  if (!data) {
    if (fs.existsSync(rhPath)) {
      data = JSON.parse(fs.readFileSync(rhPath, "utf8"));
      if (!isValidRh(data)) data = defaultRh();
      await setStore("rh", data, "rh-seed");
    } else {
      data = defaultRh();
      await setStore("rh", data, "rh-seed");
    }
  }
  if (!isValidRh(data)) return defaultRh();
  return data;
}

async function writeRh(data, source = "rh-save") {
  if (!isValidRh(data)) throw new Error("Données RH invalides");
  const payload = {
    meta: Object.assign({}, defaultRh().meta, data.meta || {}),
    employees: data.employees,
    cddContracts: data.cddContracts,
  };
  try {
    fs.writeFileSync(rhPath, JSON.stringify(payload, null, 2));
  } catch (_) {}
  return setStore("rh", payload, source);
}

async function listAudit(limit = 100) {
  const n = Math.min(Math.max(Number(limit) || 100, 1), AUDIT_KEEP);
  if (isSupabase()) {
    const { data, error } = await sb()
      .from("audit_log")
      .select("id, saved_at, bytes, source")
      .order("id", { ascending: false })
      .limit(n);
    if (error) throwSb(error);
    return (data || []).map((row) => ({
      id: row.id,
      savedAt: row.saved_at,
      bytes: row.bytes,
      source: row.source,
    }));
  }
  return sqlite
    .prepare(
      `SELECT id, saved_at AS savedAt, bytes, source
       FROM audit_log
       ORDER BY id DESC
       LIMIT ?`
    )
    .all(n);
}

async function getAudit(id) {
  if (isSupabase()) {
    const { data, error } = await sb()
      .from("audit_log")
      .select("id, saved_at, bytes, source, snapshot")
      .eq("id", Number(id))
      .maybeSingle();
    if (error) throwSb(error);
    if (!data) return null;
    return {
      id: data.id,
      savedAt: data.saved_at,
      bytes: data.bytes,
      source: data.source,
      data: data.snapshot,
    };
  }
  const row = sqlite
    .prepare(`SELECT id, saved_at AS savedAt, bytes, source, snapshot FROM audit_log WHERE id = ?`)
    .get(Number(id));
  if (!row) return null;
  return {
    id: row.id,
    savedAt: row.savedAt,
    bytes: row.bytes,
    source: row.source,
    data: JSON.parse(row.snapshot),
  };
}

const LINE_LABELS = {
  attBc: "Attapulgite Basse Carbonatation",
  vrac: "Attapulgite Vrac",
  mine: "Attapulgite Minerai Brut",
  mal: "Hormite Malaxage",
  cla: "Hormite Classique",
  bb: "Hormite Big Bag",
  attBcPort: "Port Attapulgite Basse Carbonatation",
  attPort: "Port Attapulgite Vrac",
  hormPort: "Port Hormite Classique",
  hormPortBb: "Port Hormite Big Bag",
};

const MONTH_NAMES = [
  "",
  "Janvier",
  "Février",
  "Mars",
  "Avril",
  "Mai",
  "Juin",
  "Juillet",
  "Août",
  "Septembre",
  "Octobre",
  "Novembre",
  "Décembre",
];

function sameValue(a, b) {
  if (a === b) return true;
  if (a == null && b == null) return true;
  if (a == null || b == null) return false;
  if (typeof a === "object" || typeof b === "object") return false;
  if (typeof a === "number" || typeof b === "number") {
    const na = Number(a);
    const nb = Number(b);
    if (Number.isFinite(na) && Number.isFinite(nb)) return na === nb;
  }
  return String(a) === String(b);
}

function pushChange(out, limit, path, before, after) {
  if (out.length >= limit) return;
  out.push({
    path,
    before: before == null || before === "" ? "—" : before,
    after: after == null || after === "" ? "—" : after,
  });
}

function diffObjects(before, after, path, out, limit) {
  if (out.length >= limit) return;
  if (sameValue(before, after)) return;
  const bObj = before && typeof before === "object" && !Array.isArray(before);
  const aObj = after && typeof after === "object" && !Array.isArray(after);
  if (Array.isArray(before) || Array.isArray(after)) {
    const bArr = Array.isArray(before) ? before : [];
    const aArr = Array.isArray(after) ? after : [];
    const max = Math.max(bArr.length, aArr.length);
    for (let i = 0; i < max; i += 1) {
      if (out.length >= limit) return;
      diffObjects(bArr[i], aArr[i], path.concat(String(i)), out, limit);
    }
    return;
  }
  if (!bObj && !aObj) {
    pushChange(out, limit, path, before, after);
    return;
  }
  const keys = new Set([...Object.keys(bObj ? before : {}), ...Object.keys(aObj ? after : {})]);
  for (const key of keys) {
    if (out.length >= limit) return;
    diffObjects(bObj ? before[key] : undefined, aObj ? after[key] : undefined, path.concat(key), out, limit);
  }
}

function formatDiffPath(parts) {
  if (!parts.length) return "Données";
  const out = [];
  let i = 0;
  while (i < parts.length) {
    const p = parts[i];
    if (p === "years" && parts[i + 1]) {
      out.push("Exercice " + parts[i + 1]);
      i += 2;
      continue;
    }
    if (p === "months" && parts[i + 1]) {
      const m = Number(parts[i + 1]);
      out.push(MONTH_NAMES[m] || "Mois " + parts[i + 1]);
      i += 2;
      continue;
    }
    if (p === "days" && parts[i + 1]) {
      const line = parts[i + 1];
      out.push(LINE_LABELS[line] || line);
      i += 2;
      if (parts[i]) {
        out.push("Jour " + parts[i]);
        i += 1;
      }
      continue;
    }
    if (p === "opening" && parts[i + 1]) {
      out.push("Report " + (LINE_LABELS[parts[i + 1]] || parts[i + 1]));
      i += 2;
      continue;
    }
    if (p === "ships") {
      out.push("Bateaux");
      i += 1;
      continue;
    }
    if (p === "settings") {
      out.push("Paramètres");
      i += 1;
      continue;
    }
    if (p === "ratios") {
      out.push("Ratios");
      i += 1;
      continue;
    }
    if (p === "meta") {
      out.push("Métadonnées");
      i += 1;
      continue;
    }
    out.push(LINE_LABELS[p] || p);
    i += 1;
  }
  return out.join(" · ");
}

function summarizeAuditDiff(current, target, limit = 80) {
  const raw = [];
  diffObjects(current, target, [], raw, limit);
  const changes = raw.map((item) => ({
    path: formatDiffPath(item.path),
    field: item.path[item.path.length - 1] || "",
    current: item.before,
    version: item.after,
  }));
  return {
    total: changes.length,
    truncated: raw.length >= limit,
    changes,
  };
}

async function getAuditDetail(id) {
  const entry = await getAudit(id);
  if (!entry) return null;
  const current = await readProduction();
  const diff = summarizeAuditDiff(current, entry.data);
  return {
    id: entry.id,
    savedAt: entry.savedAt,
    bytes: entry.bytes,
    source: entry.source,
    years: Object.keys((entry.data && entry.data.years) || {}).sort(),
    diff,
  };
}

async function rollbackTo(id) {
  const entry = await getAudit(id);
  if (!entry) throw new Error("Version introuvable");
  const result = await writeProduction(entry.data, "rollback");
  return {
    ok: true,
    restoredFrom: entry.id,
    restoredAt: entry.savedAt,
    ...result,
  };
}

function dbInfo() {
  if (isSupabase()) {
    return { engine: "supabase", url: supabaseUrl, project: process.env.SUPABASE_PROJECT_REF || null };
  }
  return { engine: "sqlite", path: dbPath };
}

module.exports = {
  db: sqlite,
  dbPath,
  ready,
  readProduction,
  writeProduction,
  readSeed,
  writeSeed,
  readRh,
  writeRh,
  isValidRh,
  listAudit,
  getAudit,
  getAuditDetail,
  rollbackTo,
  dbInfo,
  exportDump,
  isSupabase,
};
