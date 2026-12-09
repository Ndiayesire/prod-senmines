const http = require("http");
const fs = require("fs");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const {
  ready: readyDb,
  readProduction,
  writeProduction,
  readSeed,
  readRh,
  writeRh,
  isValidRh,
  dbPath,
  listAudit,
  getAuditDetail,
  rollbackTo,
  dbInfo,
  exportDump,
  isSupabase,
} = require("./db");
const auth = require("./auth");
const { exportWorkbook } = require("./lib/xl-export");

const root = __dirname;
const pub = path.join(root, "public");
const port = Number(process.env.PORT) || 4173;

// Excel template used for exports (formulas, macros and layout are kept as-is).
let exportTemplate = null;
function loadExportTemplate() {
  if (!exportTemplate) exportTemplate = fs.readFileSync(path.join(root, "templates", "production-template.xlsm"));
  return exportTemplate;
}

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
};

function send(res, status, body, type, extraHeaders = {}) {
  res.writeHead(status, {
    "Content-Type": type,
    "Cache-Control": "no-store",
    ...extraHeaders,
  });
  res.end(body);
}

function sendJson(res, status, obj, extraHeaders = {}) {
  send(res, status, JSON.stringify(obj), "application/json; charset=utf-8", extraHeaders);
}

function applyCors(req, res) {
  const origin = req.headers.origin || "*";
  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Credentials", "true");
  res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,PATCH,PUT,DELETE,OPTIONS");
  res.setHeader("Vary", "Origin");
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > 25_000_000) {
        reject(new Error("Corps trop volumineux"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function sessionCookie(token, expiresAt) {
  const maxAge = Math.max(0, Math.floor((new Date(expiresAt).getTime() - Date.now()) / 1000));
  return `senmines_token=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`;
}

function clearSessionCookie() {
  return "senmines_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0";
}

async function requireUser(req, res) {
  const token = auth.parseAuthToken(req);
  const user = await auth.getUserByToken(token);
  if (!user) {
    sendJson(res, 401, { error: "Authentification requise" });
    return null;
  }
  return { user, token };
}

async function requireAdmin(req, res) {
  const session = await requireUser(req, res);
  if (!session) return null;
  if (!auth.isAdmin(session.user)) {
    sendJson(res, 403, { error: "Accès administrateur requis" });
    return null;
  }
  return session;
}

async function requireWriter(req, res) {
  const session = await requireUser(req, res);
  if (!session) return null;
  if (!auth.canWrite(session.user)) {
    sendJson(res, 403, { error: "Droits d'écriture insuffisants" });
    return null;
  }
  return session;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  applyCors(req, res);
  if (req.method === "OPTIONS") {
    send(res, 204, "", "text/plain; charset=utf-8");
    return;
  }
  try {
    if (req.method === "POST" && url.pathname === "/api/login") {
      const raw = await readBody(req);
      const body = JSON.parse(raw || "{}");
      const result = await auth.login(body.username, body.password);
      sendJson(res, 200, result, {
        "Set-Cookie": sessionCookie(result.token, result.expiresAt),
      });
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/logout") {
      const token = auth.parseAuthToken(req);
      await auth.logout(token);
      sendJson(res, 200, { ok: true }, { "Set-Cookie": clearSessionCookie() });
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/me") {
      const session = await requireUser(req, res);
      if (!session) return;
      sendJson(res, 200, { user: session.user });
      return;
    }
    if (req.method === "PATCH" && url.pathname === "/api/me") {
      const session = await requireUser(req, res);
      if (!session) return;
      const body = JSON.parse((await readBody(req)) || "{}");
      const user = await auth.updateOwnProfile(session.user.id, body);
      sendJson(res, 200, { user });
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/users") {
      const session = await requireAdmin(req, res);
      if (!session) return;
      sendJson(res, 200, { users: await auth.listUsers(), roles: auth.ROLES });
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/users") {
      const session = await requireAdmin(req, res);
      if (!session) return;
      const body = JSON.parse((await readBody(req)) || "{}");
      const user = await auth.createUser(body);
      sendJson(res, 201, { user });
      return;
    }
    if (req.method === "PATCH" && url.pathname.startsWith("/api/users/")) {
      const session = await requireAdmin(req, res);
      if (!session) return;
      const id = Number(url.pathname.split("/")[3]);
      const body = JSON.parse((await readBody(req)) || "{}");
      if (url.pathname.endsWith("/password")) {
        await auth.changePassword(id, { newPassword: body.password }, { requireCurrent: false });
        sendJson(res, 200, { ok: true });
        return;
      }
      const user = await auth.updateUser(id, body, session.user);
      sendJson(res, 200, { user });
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/me/password") {
      const session = await requireUser(req, res);
      if (!session) return;
      const body = JSON.parse((await readBody(req)) || "{}");
      const result = await auth.changePassword(session.user.id, body, {
        requireCurrent: true,
        keepSession: true,
      });
      sendJson(res, 200, result, {
        "Set-Cookie": sessionCookie(result.token, result.expiresAt),
      });
      return;
    }

    if (req.method === "GET" && url.pathname === "/api/data") {
      const session = await requireUser(req, res);
      if (!session) return;
      sendJson(res, 200, await readProduction());
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/export/xlsx") {
      const session = await requireUser(req, res);
      if (!session) return;
      const store = await readProduction();
      const years = Object.keys(store.years || {});
      const wanted = String(url.searchParams.get("year") || (store.meta && store.meta.activeYear) || years[years.length - 1]);
      if (!store.years || !store.years[wanted]) {
        sendJson(res, 404, { error: "Exercice introuvable" });
        return;
      }
      const buffer = await exportWorkbook(loadExportTemplate(), store, wanted);
      send(res, 200, buffer, "application/vnd.ms-excel.sheet.macroEnabled.12", {
        "Content-Disposition": `attachment; filename="Production ${wanted}.xlsm"`,
        "Content-Length": buffer.length,
        "Access-Control-Expose-Headers": "Content-Disposition",
      });
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/export/json") {
      const session = await requireUser(req, res);
      if (!session) return;
      const dump = await exportDump();
      const body = JSON.stringify(dump, null, 2);
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
      send(res, 200, body, "application/json; charset=utf-8", {
        "Content-Disposition": `attachment; filename="senmines-dump-${stamp}.json"`,
        "Content-Length": Buffer.byteLength(body),
        "Access-Control-Expose-Headers": "Content-Disposition",
      });
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/export/sqlite") {
      const session = await requireWriter(req, res);
      if (!session) return;
      if (isSupabase()) {
        sendJson(res, 400, { error: "Dump SQLite indisponible (base Supabase). Utilisez l'export JSON." });
        return;
      }
      if (!fs.existsSync(dbPath)) {
        sendJson(res, 404, { error: "Fichier SQLite introuvable" });
        return;
      }
      const buffer = fs.readFileSync(dbPath);
      const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
      send(res, 200, buffer, "application/vnd.sqlite3", {
        "Content-Disposition": `attachment; filename="production-${stamp}.sqlite"`,
        "Content-Length": buffer.length,
        "Access-Control-Expose-Headers": "Content-Disposition",
      });
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/seed") {
      const session = await requireWriter(req, res);
      if (!session) return;
      sendJson(res, 200, await readSeed());
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/db-info") {
      const session = await requireUser(req, res);
      if (!session) return;
      sendJson(res, 200, dbInfo());
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/audit") {
      const session = await requireUser(req, res);
      if (!session) return;
      const limit = Number(url.searchParams.get("limit") || 100);
      sendJson(res, 200, { entries: await listAudit(limit) });
      return;
    }
    if (req.method === "GET" && url.pathname.startsWith("/api/audit/")) {
      const session = await requireUser(req, res);
      if (!session) return;
      const id = Number(url.pathname.split("/")[3]);
      if (!Number.isFinite(id) || id < 1) {
        sendJson(res, 400, { error: "Identifiant invalide" });
        return;
      }
      const detail = await getAuditDetail(id);
      if (!detail) {
        sendJson(res, 404, { error: "Version introuvable" });
        return;
      }
      sendJson(res, 200, detail);
      return;
    }
    if (req.method === "POST" && url.pathname.startsWith("/api/audit/") && url.pathname.endsWith("/rollback")) {
      const session = await requireWriter(req, res);
      if (!session) return;
      const id = Number(url.pathname.split("/")[3]);
      if (!Number.isFinite(id) || id < 1) {
        sendJson(res, 400, { error: "Identifiant invalide" });
        return;
      }
      const result = await rollbackTo(id);
      sendJson(res, 200, result);
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/data") {
      const session = await requireWriter(req, res);
      if (!session) return;
      const raw = await readBody(req);
      const parsed = JSON.parse(raw);
      const ok =
        parsed &&
        typeof parsed === "object" &&
        (parsed.months || (parsed.years && typeof parsed.years === "object"));
      if (!ok) {
        sendJson(res, 400, { error: "Données invalides" });
        return;
      }
      const result = await writeProduction(parsed, "save");
      sendJson(res, 200, result);
      return;
    }
    if (req.method === "GET" && url.pathname === "/api/rh") {
      const session = await requireUser(req, res);
      if (!session) return;
      sendJson(res, 200, await readRh());
      return;
    }
    if (req.method === "POST" && url.pathname === "/api/rh") {
      const session = await requireWriter(req, res);
      if (!session) return;
      const raw = await readBody(req);
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        sendJson(res, 400, { error: "JSON invalide" });
        return;
      }
      if (!isValidRh(parsed)) {
        sendJson(res, 400, { error: "Données RH invalides" });
        return;
      }
      const result = await writeRh(parsed, "rh-save");
      sendJson(res, 200, result);
      return;
    }
    let filePath = url.pathname === "/" ? "/index.html" : url.pathname;
    filePath = path.normalize(filePath).replace(/^(\.\.[/\\])+/, "");
    const abs = path.join(pub, filePath);
    if (!abs.startsWith(pub)) {
      send(res, 403, "Interdit", "text/plain; charset=utf-8");
      return;
    }
    if (!fs.existsSync(abs) || fs.statSync(abs).isDirectory()) {
      send(res, 404, "Introuvable", "text/plain; charset=utf-8");
      return;
    }
    const ext = path.extname(abs);
    send(res, 200, fs.readFileSync(abs), types[ext] || "application/octet-stream");
  } catch (error) {
    const status = error.status || 500;
    if (status >= 400 && status < 500) {
      sendJson(res, status, { error: error.message || "Erreur" });
      return;
    }
    console.error(error);
    send(res, 500, error.message || "Erreur", "text/plain; charset=utf-8");
  }
});

async function start() {
  await readyDb();
  await auth.ready();
  server.listen(port, "0.0.0.0", () => {
    const info = dbInfo();
    console.log("Senegal Mines Production sur http://0.0.0.0:" + port);
    if (info.engine === "supabase") console.log("Base: Supabase", info.url);
    else console.log("SQLite:", dbPath);
    console.log("Login défaut: admin / senmines");
  });
}

start().catch((error) => {
  console.error("Démarrage impossible:", error);
  process.exit(1);
});
