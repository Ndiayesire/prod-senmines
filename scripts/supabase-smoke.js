require("dotenv").config({ path: require("path").join(__dirname, "..", ".env") });
const { createClient } = require("@supabase/supabase-js");

async function main() {
  const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const store = await sb.from("store").select("key, updated_at");
  const users = await sb.from("users").select("username, full_name, role, active");
  const audits = await sb.from("audit_log").select("id", { count: "exact", head: true });
  console.log(JSON.stringify({
    store: store.data,
    storeError: store.error && store.error.message,
    users: users.data,
    usersError: users.error && users.error.message,
    auditCount: audits.count,
    auditError: audits.error && audits.error.message,
  }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
