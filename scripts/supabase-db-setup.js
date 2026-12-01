const token = process.env.SUPABASE_ACCESS_TOKEN;
const ref = process.env.SUPABASE_PROJECT_REF || "mpawarfjbgjtlmyqzevk";
const password = process.env.SUPABASE_DB_PASSWORD;

if (!token || !password) {
  console.error("Need SUPABASE_ACCESS_TOKEN and SUPABASE_DB_PASSWORD");
  process.exit(1);
}

async function main() {
  const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/password`, {
    method: "PATCH",
    headers: {
      Authorization: "Bearer " + token,
      Accept: "application/json",
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ password }),
  });
  const text = await res.text();
  console.log("password update", res.status, text || "ok");
  if (!res.ok) process.exit(1);

  const keysRes = await fetch(`https://api.supabase.com/v1/projects/${ref}/api-keys`, {
    headers: {
      Authorization: "Bearer " + token,
      Accept: "application/json",
    },
  });
  const keysText = await keysRes.text();
  if (!keysRes.ok) {
    console.error("api-keys", keysRes.status, keysText);
  } else {
    const keys = JSON.parse(keysText);
    for (const k of keys) {
      console.log(JSON.stringify({ name: k.name, type: k.type || k.id, preview: String(k.api_key || k.key || "").slice(0, 12) + "…" }));
    }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
