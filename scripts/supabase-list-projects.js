const token = process.env.SUPABASE_ACCESS_TOKEN;
if (!token) {
  console.error("Missing SUPABASE_ACCESS_TOKEN");
  process.exit(1);
}

async function main() {
  const res = await fetch("https://api.supabase.com/v1/projects", {
    headers: {
      Authorization: "Bearer " + token,
      Accept: "application/json",
    },
  });
  const text = await res.text();
  if (!res.ok) {
    console.error(res.status, text);
    process.exit(1);
  }
  const projects = JSON.parse(text);
  for (const p of projects) {
    console.log(
      JSON.stringify({
        id: p.id,
        name: p.name,
        ref: p.ref,
        region: p.region,
        status: p.status,
        database: p.database,
      })
    );
  }
  console.log("count", projects.length);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
