const token = process.env.RENDER_API_KEY;
if (!token) {
  console.error("Missing RENDER_API_KEY");
  process.exit(1);
}

const headers = {
  Authorization: "Bearer " + token,
  Accept: "application/json",
  "Content-Type": "application/json",
};

async function api(path, opts = {}) {
  const res = await fetch("https://api.render.com/v1" + path, {
    ...opts,
    headers: { ...headers, ...(opts.headers || {}) },
  });
  const text = await res.text();
  let body = text;
  try {
    body = text ? JSON.parse(text) : null;
  } catch (_) {}
  if (!res.ok) {
    const err = new Error("Render " + res.status + " " + path + " " + text.slice(0, 500));
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return body;
}

async function main() {
  const owners = await api("/owners");
  console.log(
    "owners",
    JSON.stringify(
      (owners || []).map((o) => ({
        id: o.owner && o.owner.id,
        name: o.owner && o.owner.name,
        email: o.owner && o.owner.email,
        type: o.owner && o.owner.type,
      })),
      null,
      2
    )
  );

  const services = await api("/services?limit=50");
  const list = (services || []).map((s) => ({
    id: s.service && s.service.id,
    name: s.service && s.service.name,
    type: s.service && s.service.type,
    url: s.service && s.service.serviceDetails && s.service.serviceDetails.url,
  }));
  console.log("services", JSON.stringify(list, null, 2));
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});
