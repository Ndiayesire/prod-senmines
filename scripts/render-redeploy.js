const token = process.env.RENDER_API_KEY;
const serviceId = process.env.RENDER_SERVICE_ID || "srv-dc7fbj67bikc73cbfrmg";
if (!token) {
  console.error("Missing RENDER_API_KEY");
  process.exit(1);
}

const headers = {
  Authorization: "Bearer " + token,
  Accept: "application/json",
};

async function main() {
  // Touch an env var to force a new deploy with current env.
  const listRes = await fetch("https://api.render.com/v1/services/" + serviceId + "/env-vars", { headers });
  const list = await listRes.json();
  const pairs = (list || []).map((row) => ({
    key: row.envVar.key,
    value: row.envVar.value,
  }));
  pairs.push({ key: "RENDER_DEPLOY_STAMP", value: new Date().toISOString() });

  const putRes = await fetch("https://api.render.com/v1/services/" + serviceId + "/env-vars", {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    body: JSON.stringify(pairs),
  });
  const putText = await putRes.text();
  console.log("env update", putRes.status, putText.slice(0, 200));
  if (!putRes.ok) process.exit(1);

  for (let i = 0; i < 45; i += 1) {
    await new Promise((r) => setTimeout(r, 10000));
    const deploys = await (
      await fetch("https://api.render.com/v1/services/" + serviceId + "/deploys?limit=1", { headers })
    ).json();
    const deploy = deploys[0] && deploys[0].deploy;
    if (!deploy) {
      console.log(i, "no deploy yet");
      continue;
    }
    console.log(i, deploy.status, deploy.id);
    if (["live", "update_failed", "build_failed", "canceled", "deactivated"].includes(deploy.status)) {
      const ev = await (
        await fetch("https://api.render.com/v1/services/" + serviceId + "/events?limit=6", { headers })
      ).json();
      console.log(JSON.stringify(ev.slice(0, 4), null, 2));
      if (deploy.status !== "live") process.exit(2);
      console.log("LIVE https://prod-senmines-api.onrender.com");
      return;
    }
  }
  process.exit(3);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
