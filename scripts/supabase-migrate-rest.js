const path = require("path");
const Database = require("better-sqlite3");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const token = process.env.SUPABASE_ACCESS_TOKEN;
const ref = process.env.SUPABASE_PROJECT_REF || "mpawarfjbgjtlmyqzevk";
const root = path.join(__dirname, "..");

if (!token) {
  console.error("Set SUPABASE_ACCESS_TOKEN then rerun");
  process.exit(1);
}

async function runSql(query) {
  const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + token,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query }),
  });
  const text = await res.text();
  if (!res.ok) throw new Error(res.status + " " + text.slice(0, 400));
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

function dollar(value) {
  const s = String(value);
  let tag = "sen";
  while (s.includes("$" + tag + "$")) tag += "x";
  return "$" + tag + "$" + s + "$" + tag + "$";
}

async function main() {
  const sqlite = new Database(path.join(root, "data", "production.sqlite"), { readonly: true });

  const audits = sqlite.prepare("SELECT id, saved_at, bytes, source, snapshot FROM audit_log ORDER BY id").all();
  console.log("audit local", audits.length);
  await runSql("DELETE FROM public.audit_log;");
  for (const a of audits) {
    process.stdout.write("audit " + a.id + "… ");
    await runSql(`
INSERT INTO public.audit_log (id, saved_at, bytes, source, snapshot)
VALUES (
  ${Number(a.id)},
  ${dollar(a.saved_at)}::timestamptz,
  ${Number(a.bytes)},
  ${dollar(a.source || "")},
  ${dollar(a.snapshot)}::jsonb
);`);
    console.log("ok");
  }
  if (audits.length) {
    await runSql(`SELECT setval(pg_get_serial_sequence('public.audit_log','id'), (SELECT COALESCE(MAX(id),1) FROM public.audit_log));`);
  }

  const saves = sqlite.prepare("SELECT id, saved_at, bytes, source FROM save_log ORDER BY id").all();
  console.log("save_log local", saves.length);
  await runSql("DELETE FROM public.save_log;");
  for (const s of saves) {
    await runSql(`
INSERT INTO public.save_log (id, saved_at, bytes, source)
VALUES (
  ${Number(s.id)},
  ${dollar(s.saved_at)}::timestamptz,
  ${Number(s.bytes)},
  ${dollar(s.source || "")}
);`);
  }
  if (saves.length) {
    await runSql(`SELECT setval(pg_get_serial_sequence('public.save_log','id'), (SELECT COALESCE(MAX(id),1) FROM public.save_log));`);
  }

  sqlite.close();
  const check = await runSql(`
SELECT 'audit' AS t, COUNT(*)::int AS n FROM public.audit_log
UNION ALL
SELECT 'save_log', COUNT(*)::int FROM public.save_log
UNION ALL
SELECT 'store', COUNT(*)::int FROM public.store
UNION ALL
SELECT 'users', COUNT(*)::int FROM public.users;
`);
  console.log("counts", JSON.stringify(check));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
