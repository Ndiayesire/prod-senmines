const token = process.env.RENDER_API_KEY;
const serviceId = process.env.RENDER_SERVICE_ID || "srv-dc7fbj67bikc73cbfrmg";
if (!token) {
  console.error("Missing RENDER_API_KEY");
  process.exit(1);
}

async function main() {
  const headers = {
    Authorization: "Bearer " + token,
    Accept: "application/json",
    "Content-Type": "application/json",
  };

  // Fetch current service
  const cur = await (await fetch("https://api.render.com/v1/services/" + serviceId, { headers })).json();
  const service = cur.service || cur;
  const details = service.serviceDetails || {};

  const patch = {
    serviceDetails: {
      ...details,
      buildCommand: "npm install --omit=dev --omit=optional",
      startCommand: "npm start",
      envSpecificDetails: {
        ...(details.envSpecificDetails || {}),
        buildCommand: "npm install --omit=dev --omit=optional",
        startCommand: "npm start",
      },
    },
  };

  const res = await fetch("https://api.render.com/v1/services/" + serviceId, {
    method: "PATCH",
    headers,
    body: JSON.stringify(patch),
  });
  console.log("patch", res.status, (await res.text()).slice(0, 400));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
