require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const path = require("path");
const Database = require("better-sqlite3");
const { createClient } = require("@supabase/supabase-js");

async function main() {
  const sqlite = new Database(path.join(__dirname, "..", "data", "production.sqlite"), { readonly: true });
  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const localStore = sqlite.prepare("SELECT key, length(value) AS bytes, updated_at FROM store").all();
  const localUsers = sqlite.prepare("SELECT COUNT(*) AS n FROM users").get().n;
  const localSessions = sqlite.prepare("SELECT COUNT(*) AS n FROM sessions").get().n;
  const localAudit = sqlite.prepare("SELECT COUNT(*) AS n FROM audit_log").get().n;
  const localSave = sqlite.prepare("SELECT COUNT(*) AS n FROM save_log").get().n;
  const localProd = sqlite.prepare("SELECT value FROM store WHERE key = 'production'").get();
  const localProdObj = localProd ? JSON.parse(localProd.value) : null;

  const remoteStore = await sb.from("store").select("key, updated_at");
  const remoteUsers = await sb.from("users").select("id", { count: "exact", head: true });
  const remoteSessions = await sb.from("sessions").select("token", { count: "exact", head: true });
  const remoteAudit = await sb.from("audit_log").select("id", { count: "exact", head: true });
  const remoteSave = await sb.from("save_log").select("id", { count: "exact", head: true });
  const remoteProd = await sb.from("store").select("value").eq("key", "production").maybeSingle();

  const rp = remoteProd.data && remoteProd.data.value;
  const years = localProdObj && localProdObj.years ? Object.keys(localProdObj.years) : [];
  const rYears = rp && rp.years ? Object.keys(rp.years) : [];

  let monthDays = {};
  if (localProdObj && localProdObj.years && localProdObj.years["2026"]) {
    const months = localProdObj.years["2026"].months || {};
    for (const m of Object.keys(months)) {
      monthDays[m] = (months[m].days && months[m].days.vrac && months[m].days.vrac.length) || 0;
    }
  }
  let rMonthDays = {};
  if (rp && rp.years && rp.years["2026"]) {
    const months = rp.years["2026"].months || {};
    for (const m of Object.keys(months)) {
      rMonthDays[m] = (months[m].days && months[m].days.vrac && months[m].days.vrac.length) || 0;
    }
  }

  console.log(
    JSON.stringify(
      {
        whyLimitedMigration:
          "Le script initial n'a volontairement copié que les 10 derniers audit_log (payloads trop lourds via Management API). store/users ont été migrés.",
        architecture:
          "Les données de production ne sont pas en lignes SQL mois/jour : elles sont dans store.value (JSON unique clé 'production').",
        local: {
          store: localStore,
          users: localUsers,
          sessions: localSessions,
          audit_log: localAudit,
          save_log: localSave,
          productionYears: years,
          productionMonthDays: monthDays,
          productionBytes: localProd ? Buffer.byteLength(localProd.value) : 0,
        },
        remote: {
          store: remoteStore.data,
          storeError: remoteStore.error && remoteStore.error.message,
          users: remoteUsers.count,
          sessions: remoteSessions.count,
          audit_log: remoteAudit.count,
          save_log: remoteSave.count,
          productionYears: rYears,
          productionMonthDays: rMonthDays,
          productionBytes: rp ? Buffer.byteLength(JSON.stringify(rp)) : 0,
          prodError: remoteProd.error && remoteProd.error.message,
        },
        productionJsonMatch:
          localProd && rp ? JSON.stringify(localProdObj) === JSON.stringify(rp) : false,
      },
      null,
      2
    )
  );
  sqlite.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
