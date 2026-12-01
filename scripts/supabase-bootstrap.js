const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

const token = process.env.SUPABASE_ACCESS_TOKEN;
const ref = process.env.SUPABASE_PROJECT_REF || "mpawarfjbgjtlmyqzevk";
const root = path.join(__dirname, "..");

if (!token) {
  console.error("Missing SUPABASE_ACCESS_TOKEN");
  process.exit(1);
}

async function api(pathname, opts = {}) {
  const res = await fetch("https://api.supabase.com/v1" + pathname, {
    ...opts,
    headers: {
      Authorization: "Bearer " + token,
      Accept: "application/json",
      ...(opts.body ? { "Content-Type": "application/json" } : {}),
      ...(opts.headers || {}),
    },
  });
  const text = await res.text();
  let body = text;
  try {
    body = text ? JSON.parse(text) : null;
  } catch (_) {}
  if (!res.ok) {
    const err = new Error("API " + res.status + " " + pathname + " " + text);
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body;
}

async function runSql(query) {
  return api(`/projects/${ref}/database/query`, {
    method: "POST",
    body: JSON.stringify({ query }),
  });
}

function escLit(value) {
  if (value == null) return "NULL";
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  const s = String(value);
  if (s.length > 200 || /['\\]/.test(s) || s.includes("\n")) {
    let tag = "sen";
    while (s.includes("$" + tag + "$")) tag += "x";
    return "$" + tag + "$" + s + "$" + tag + "$";
  }
  return "'" + s.replace(/'/g, "''") + "'";
}

async function main() {
  console.log("project", ref);

  const keys = await api(`/projects/${ref}/api-keys`);
  const anon = keys.find((k) => k.name === "anon" || k.id === "anon");
  const service = keys.find((k) => k.name === "service_role" || k.id === "service_role");
  if (!service || !(service.api_key || service.key)) {
    throw new Error("service_role key introuvable");
  }
  const serviceKey = service.api_key || service.key;
  const anonKey = (anon && (anon.api_key || anon.key)) || "";
  const url = `https://${ref}.supabase.co`;

  console.log("creating schema…");
  await runSql(`
CREATE TABLE IF NOT EXISTS public.store (
  key text PRIMARY KEY,
  value jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.save_log (
  id bigserial PRIMARY KEY,
  saved_at timestamptz NOT NULL DEFAULT now(),
  bytes integer NOT NULL,
  source text
);
CREATE TABLE IF NOT EXISTS public.audit_log (
  id bigserial PRIMARY KEY,
  saved_at timestamptz NOT NULL DEFAULT now(),
  bytes integer NOT NULL,
  source text,
  snapshot jsonb NOT NULL
);
CREATE TABLE IF NOT EXISTS public.users (
  id bigserial PRIMARY KEY,
  username text NOT NULL UNIQUE,
  full_name text NOT NULL,
  role text NOT NULL,
  password_hash text NOT NULL,
  password_salt text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.sessions (
  token text PRIMARY KEY,
  user_id bigint NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON public.sessions(user_id);
CREATE INDEX IF NOT EXISTS sessions_expires_at_idx ON public.sessions(expires_at);
CREATE INDEX IF NOT EXISTS audit_log_id_desc_idx ON public.audit_log(id DESC);
`);

  const sqlite = new Database(path.join(root, "data", "production.sqlite"), { readonly: true });

  const storeRows = sqlite.prepare("SELECT key, value, updated_at FROM store").all();
  console.log("migrate store", storeRows.length);
  for (const row of storeRows) {
    let json = row.value;
    try {
      JSON.parse(json);
    } catch {
      json = JSON.stringify(row.value);
    }
    await runSql(`
INSERT INTO public.store (key, value, updated_at)
VALUES (${escLit(row.key)}, ${escLit(json)}::jsonb, ${escLit(row.updated_at)}::timestamptz)
ON CONFLICT (key) DO UPDATE
SET value = EXCLUDED.value, updated_at = EXCLUDED.updated_at;
`);
  }

  const users = sqlite.prepare("SELECT * FROM users").all();
  console.log("migrate users", users.length);
  await runSql("DELETE FROM public.sessions; DELETE FROM public.users;");
  for (const u of users) {
    await runSql(`
INSERT INTO public.users (id, username, full_name, role, password_hash, password_salt, active, created_at, updated_at)
VALUES (
  ${Number(u.id)},
  ${escLit(u.username)},
  ${escLit(u.full_name)},
  ${escLit(u.role)},
  ${escLit(u.password_hash)},
  ${escLit(u.password_salt)},
  ${u.active ? "TRUE" : "FALSE"},
  ${escLit(u.created_at)}::timestamptz,
  ${escLit(u.updated_at)}::timestamptz
);
`);
  }
  if (users.length) {
    await runSql(`SELECT setval(pg_get_serial_sequence('public.users','id'), (SELECT COALESCE(MAX(id),1) FROM public.users));`);
  }

  const audits = sqlite.prepare("SELECT id, saved_at, bytes, source, snapshot FROM audit_log ORDER BY id").all();
  console.log("migrate audit", audits.length);
  await runSql("DELETE FROM public.audit_log;");
  // Keep latest 10 snapshots to avoid huge Management API payloads
  const keep = audits.slice(-10);
  for (const a of keep) {
    await runSql(`
INSERT INTO public.audit_log (id, saved_at, bytes, source, snapshot)
VALUES (
  ${Number(a.id)},
  ${escLit(a.saved_at)}::timestamptz,
  ${Number(a.bytes)},
  ${escLit(a.source)},
  ${escLit(a.snapshot)}::jsonb
);
`);
  }
  if (keep.length) {
    await runSql(`SELECT setval(pg_get_serial_sequence('public.audit_log','id'), (SELECT COALESCE(MAX(id),1) FROM public.audit_log));`);
  }

  sqlite.close();

  const envPath = path.join(root, ".env");
  const envBody = [
    `SUPABASE_URL=${url}`,
    `SUPABASE_SERVICE_ROLE_KEY=${serviceKey}`,
    anonKey ? `SUPABASE_ANON_KEY=${anonKey}` : null,
    `SUPABASE_PROJECT_REF=${ref}`,
    `DB_ENGINE=supabase`,
    "",
  ]
    .filter((line) => line != null)
    .join("\n");
  fs.writeFileSync(envPath, envBody, { encoding: "utf8", mode: 0o600 });
  console.log("wrote .env (service role)");

  const check = await runSql("SELECT key FROM public.store ORDER BY key; SELECT username, full_name FROM public.users;");
  console.log("verify", JSON.stringify(check).slice(0, 500));
  console.log("DONE");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
