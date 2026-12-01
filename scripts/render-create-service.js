const fs = require("fs");
const path = require("path");

const token = process.env.RENDER_API_KEY;
const ownerId = process.env.RENDER_OWNER_ID || "tea-dc7f93h5efls73868mjg";
if (!token) {
  console.error("Missing RENDER_API_KEY");
  process.exit(1);
}

function loadDotEnv() {
  const envPath = path.join(__dirname, "..", ".env");
  const out = {};
  if (!fs.existsSync(envPath)) return out;
  for (const line of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (!m) continue;
    out[m[1]] = m[2];
  }
  return out;
}

const headers = {
  Authorization: "Bearer " + token,
  Accept: "application/json",
  "Content-Type": "application/json",
};

async function api(pathname, opts = {}) {
  const res = await fetch("https://api.render.com/v1" + pathname, {
    ...opts,
    headers: { ...headers, ...(opts.headers || {}) },
  });
  const text = await res.text();
  let body = text;
  try {
    body = text ? JSON.parse(text) : null;
  } catch (_) {}
  if (!res.ok) {
    throw new Error("Render " + res.status + " " + pathname + " " + text.slice(0, 800));
  }
  return body;
}

async function main() {
  const localEnv = loadDotEnv();
  const required = ["SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "DB_ENGINE"];
  for (const key of required) {
    if (!localEnv[key]) throw new Error("Missing " + key + " in .env");
  }

  const payload = {
    type: "web_service",
    name: "prod-senmines-api",
    ownerId,
    repo: "https://github.com/Ndiayesire/prod-senmines",
    autoDeploy: "yes",
    branch: "main",
    serviceDetails: {
      runtime: "node",
      plan: "free",
      region: "oregon",
      numInstances: 1,
      buildCommand: "npm install --omit=dev --omit=optional",
      startCommand: "npm start",
      healthCheckPath: "/",
    },
  };

  console.log("creating service…");
  let created;
  try {
    created = await api("/services", { method: "POST", body: JSON.stringify(payload) });
  } catch (err) {
    // fallback older schema
    console.log("retry with env node…");
    payload.serviceDetails = {
      env: "node",
      plan: "free",
      region: "oregon",
      buildCommand: "npm install --omit=dev --omit=optional",
      startCommand: "npm start",
      envSpecificDetails: {
        buildCommand: "npm install --omit=dev --omit=optional",
        startCommand: "npm start",
      },
    };
    created = await api("/services", { method: "POST", body: JSON.stringify(payload) });
  }

  const service = created.service || created;
  const serviceId = service.id;
  console.log("service", serviceId, service.name);

  const envVars = [
    { key: "DB_ENGINE", value: localEnv.DB_ENGINE || "supabase" },
    { key: "SUPABASE_URL", value: localEnv.SUPABASE_URL },
    { key: "SUPABASE_SERVICE_ROLE_KEY", value: localEnv.SUPABASE_SERVICE_ROLE_KEY },
    { key: "SUPABASE_PROJECT_REF", value: localEnv.SUPABASE_PROJECT_REF || "" },
    { key: "SUPABASE_ANON_KEY", value: localEnv.SUPABASE_ANON_KEY || "" },
    { key: "NODE_VERSION", value: "20" },
  ];

  console.log("setting env vars…");
  await api("/services/" + serviceId + "/env-vars", {
    method: "PUT",
    body: JSON.stringify(envVars),
  });

  const url =
    (service.serviceDetails && service.serviceDetails.url) ||
    "https://prod-senmines-api.onrender.com";
  console.log(
    JSON.stringify(
      {
        id: serviceId,
        name: service.name,
        url,
        dashboard: "https://dashboard.render.com/web/" + serviceId,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
