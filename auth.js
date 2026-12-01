const crypto = require("crypto");
const { db, isSupabase } = require("./db");
const { sb } = require("./supabase-client");

const SESSION_DAYS = 14;
const ROLES = ["admin", "editor", "viewer"];

if (!isSupabase()) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE COLLATE NOCASE,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      created_at TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);
}

function nowIso() {
  return new Date().toISOString();
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString("hex");
  return { hash, salt };
}

function verifyPassword(password, salt, expectedHash) {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(expectedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function publicUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    fullName: row.full_name,
    role: row.role,
    active: !!row.active,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function throwHttp(message, status) {
  const err = new Error(message);
  err.status = status;
  throw err;
}

function throwSb(error, fallback = "Erreur authentification") {
  throwHttp((error && error.message) || fallback, 500);
}

async function ensureDefaultAdmin() {
  if (isSupabase()) {
    const { count, error } = await sb().from("users").select("id", { count: "exact", head: true });
    if (error) throwSb(error);
    if (count > 0) return;
    const { hash, salt } = hashPassword("senmines");
    const ts = nowIso();
    const { error: insErr } = await sb().from("users").insert({
      username: "admin",
      full_name: "Siré Kane",
      role: "admin",
      password_hash: hash,
      password_salt: salt,
      active: true,
      created_at: ts,
      updated_at: ts,
    });
    if (insErr) throwSb(insErr);
    return;
  }
  const count = db.prepare("SELECT COUNT(*) AS n FROM users").get().n;
  if (count > 0) return;
  const { hash, salt } = hashPassword("senmines");
  const ts = nowIso();
  db.prepare(
    `INSERT INTO users (username, full_name, role, password_hash, password_salt, active, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 1, ?, ?)`
  ).run("admin", "Siré Kane", "admin", hash, salt, ts, ts);
}

async function createSession(userId) {
  const token = crypto.randomBytes(32).toString("hex");
  const created = nowIso();
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000).toISOString();
  if (isSupabase()) {
    const { error } = await sb().from("sessions").insert({
      token,
      user_id: userId,
      created_at: created,
      expires_at: expires,
    });
    if (error) throwSb(error);
    return { token, expiresAt: expires };
  }
  db.prepare("INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)").run(
    token,
    userId,
    created,
    expires
  );
  return { token, expiresAt: expires };
}

async function purgeExpiredSessions() {
  if (isSupabase()) {
    const { error } = await sb().from("sessions").delete().lt("expires_at", nowIso());
    if (error) throwSb(error);
    return;
  }
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(nowIso());
}

async function getUserByToken(token) {
  if (!token) return null;
  await purgeExpiredSessions();
  if (isSupabase()) {
    const { data, error } = await sb()
      .from("sessions")
      .select("token, expires_at, users(*)")
      .eq("token", token)
      .gte("expires_at", nowIso())
      .maybeSingle();
    if (error) throwSb(error);
    if (!data || !data.users || !data.users.active) return null;
    return publicUser(data.users);
  }
  const row = db
    .prepare(
      `SELECT u.* FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token = ? AND s.expires_at >= ? AND u.active = 1`
    )
    .get(token, nowIso());
  return publicUser(row);
}

async function login(username, password) {
  const name = String(username || "").trim();
  let row = null;
  if (isSupabase()) {
    const { data, error } = await sb().from("users").select("*").ilike("username", name).maybeSingle();
    if (error) throwSb(error);
    row = data;
  } else {
    row = db.prepare("SELECT * FROM users WHERE username = ? COLLATE NOCASE").get(name);
  }
  if (!row || !row.active) throwHttp("Identifiants incorrects", 401);
  if (!verifyPassword(password, row.password_salt, row.password_hash)) {
    throwHttp("Identifiants incorrects", 401);
  }
  const session = await createSession(row.id);
  return { user: publicUser(row), ...session };
}

async function logout(token) {
  if (!token) return { ok: true };
  if (isSupabase()) {
    const { error } = await sb().from("sessions").delete().eq("token", token);
    if (error) throwSb(error);
    return { ok: true };
  }
  db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
  return { ok: true };
}

async function listUsers() {
  if (isSupabase()) {
    const { data, error } = await sb()
      .from("users")
      .select("id, username, full_name, role, active, created_at, updated_at")
      .order("username", { ascending: true });
    if (error) throwSb(error);
    return (data || []).map(publicUser);
  }
  return db
    .prepare(
      `SELECT id, username, full_name, role, active, created_at, updated_at
       FROM users ORDER BY username COLLATE NOCASE`
    )
    .all()
    .map(publicUser);
}

async function getUserById(id) {
  if (isSupabase()) {
    const { data, error } = await sb().from("users").select("*").eq("id", Number(id)).maybeSingle();
    if (error) throwSb(error);
    return publicUser(data);
  }
  return publicUser(db.prepare("SELECT * FROM users WHERE id = ?").get(Number(id)));
}

async function createUser({ username, fullName, role, password }) {
  const u = String(username || "").trim().toLowerCase();
  const name = String(fullName || "").trim();
  const r = String(role || "editor");
  if (!u || u.length < 3) throwHttp("Identifiant trop court (min. 3)", 400);
  if (!name) throwHttp("Nom requis", 400);
  if (!ROLES.includes(r)) throwHttp("Rôle invalide", 400);
  if (!password || String(password).length < 6) throwHttp("Mot de passe trop court (min. 6)", 400);
  const { hash, salt } = hashPassword(password);
  const ts = nowIso();
  if (isSupabase()) {
    const { data, error } = await sb()
      .from("users")
      .insert({
        username: u,
        full_name: name,
        role: r,
        password_hash: hash,
        password_salt: salt,
        active: true,
        created_at: ts,
        updated_at: ts,
      })
      .select("*")
      .single();
    if (error) {
      if (String(error.message).toLowerCase().includes("duplicate") || error.code === "23505") {
        throwHttp("Cet identifiant existe déjà", 409);
      }
      throwSb(error);
    }
    return publicUser(data);
  }
  try {
    const info = db
      .prepare(
        `INSERT INTO users (username, full_name, role, password_hash, password_salt, active, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, 1, ?, ?)`
      )
      .run(u, name, r, hash, salt, ts, ts);
    return getUserById(Number(info.lastInsertRowid));
  } catch (error) {
    if (String(error.message).includes("UNIQUE")) throwHttp("Cet identifiant existe déjà", 409);
    throw error;
  }
}

async function updateUser(id, patch, actor) {
  let row = null;
  if (isSupabase()) {
    const { data, error } = await sb().from("users").select("*").eq("id", Number(id)).maybeSingle();
    if (error) throwSb(error);
    row = data;
  } else {
    row = db.prepare("SELECT * FROM users WHERE id = ?").get(Number(id));
  }
  if (!row) throwHttp("Utilisateur introuvable", 404);
  const next = {
    full_name: patch.fullName != null ? String(patch.fullName).trim() : row.full_name,
    role: patch.role != null ? String(patch.role) : row.role,
    active: patch.active != null ? !!patch.active : !!row.active,
  };
  if (!next.full_name) throwHttp("Nom requis", 400);
  if (!ROLES.includes(next.role)) throwHttp("Rôle invalide", 400);
  if (row.id === actor.id && !next.active) throwHttp("Vous ne pouvez pas désactiver votre propre compte", 400);
  if (row.id === actor.id && next.role !== "admin" && row.role === "admin") {
    if (isSupabase()) {
      const { count, error } = await sb()
        .from("users")
        .select("id", { count: "exact", head: true })
        .eq("role", "admin")
        .eq("active", true)
        .neq("id", row.id);
      if (error) throwSb(error);
      if (!count) throwHttp("Il doit rester au moins un administrateur actif", 400);
    } else {
      const admins = db
        .prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'admin' AND active = 1 AND id != ?")
        .get(row.id).n;
      if (!admins) throwHttp("Il doit rester au moins un administrateur actif", 400);
    }
  }
  const ts = nowIso();
  if (isSupabase()) {
    const { error } = await sb()
      .from("users")
      .update({
        full_name: next.full_name,
        role: next.role,
        active: next.active,
        updated_at: ts,
      })
      .eq("id", row.id);
    if (error) throwSb(error);
    if (!next.active) {
      const { error: sessErr } = await sb().from("sessions").delete().eq("user_id", row.id);
      if (sessErr) throwSb(sessErr);
    }
    return getUserById(row.id);
  }
  db.prepare(`UPDATE users SET full_name = ?, role = ?, active = ?, updated_at = ? WHERE id = ?`).run(
    next.full_name,
    next.role,
    next.active ? 1 : 0,
    ts,
    row.id
  );
  if (!next.active) db.prepare("DELETE FROM sessions WHERE user_id = ?").run(row.id);
  return getUserById(row.id);
}

async function changePassword(
  userId,
  { currentPassword, newPassword },
  { requireCurrent = true, keepSession = false } = {}
) {
  let row = null;
  if (isSupabase()) {
    const { data, error } = await sb().from("users").select("*").eq("id", Number(userId)).maybeSingle();
    if (error) throwSb(error);
    row = data;
  } else {
    row = db.prepare("SELECT * FROM users WHERE id = ?").get(Number(userId));
  }
  if (!row) throwHttp("Utilisateur introuvable", 404);
  if (requireCurrent && !verifyPassword(currentPassword, row.password_salt, row.password_hash)) {
    throwHttp("Mot de passe actuel incorrect", 401);
  }
  if (!newPassword || String(newPassword).length < 6) throwHttp("Nouveau mot de passe trop court (min. 6)", 400);
  const { hash, salt } = hashPassword(newPassword);
  const ts = nowIso();
  if (isSupabase()) {
    const { error } = await sb()
      .from("users")
      .update({ password_hash: hash, password_salt: salt, updated_at: ts })
      .eq("id", row.id);
    if (error) throwSb(error);
    const { error: sessErr } = await sb().from("sessions").delete().eq("user_id", row.id);
    if (sessErr) throwSb(sessErr);
  } else {
    db.prepare(`UPDATE users SET password_hash = ?, password_salt = ?, updated_at = ? WHERE id = ?`).run(
      hash,
      salt,
      ts,
      row.id
    );
    db.prepare("DELETE FROM sessions WHERE user_id = ?").run(row.id);
  }
  if (keepSession) {
    const session = await createSession(row.id);
    return {
      ok: true,
      ...session,
      user: publicUser({ ...row, password_hash: hash, password_salt: salt }),
    };
  }
  return { ok: true };
}

async function updateOwnProfile(userId, { fullName }) {
  let row = null;
  if (isSupabase()) {
    const { data, error } = await sb().from("users").select("*").eq("id", Number(userId)).maybeSingle();
    if (error) throwSb(error);
    row = data;
  } else {
    row = db.prepare("SELECT * FROM users WHERE id = ?").get(Number(userId));
  }
  if (!row) throwHttp("Utilisateur introuvable", 404);
  const name = String(fullName || "").trim();
  if (!name) throwHttp("Nom requis", 400);
  const ts = nowIso();
  if (isSupabase()) {
    const { error } = await sb().from("users").update({ full_name: name, updated_at: ts }).eq("id", row.id);
    if (error) throwSb(error);
  } else {
    db.prepare("UPDATE users SET full_name = ?, updated_at = ? WHERE id = ?").run(name, ts, row.id);
  }
  return getUserById(row.id);
}

function parseAuthToken(req) {
  const header = req.headers.authorization || "";
  if (header.toLowerCase().startsWith("bearer ")) return header.slice(7).trim();
  const cookie = req.headers.cookie || "";
  const match = cookie.match(/(?:^|;\s*)senmines_token=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : "";
}

function canWrite(user) {
  return user && (user.role === "admin" || user.role === "editor");
}

function isAdmin(user) {
  return user && user.role === "admin";
}

async function ready() {
  await ensureDefaultAdmin();
}

module.exports = {
  ROLES,
  ready,
  login,
  logout,
  getUserByToken,
  parseAuthToken,
  listUsers,
  createUser,
  updateUser,
  updateOwnProfile,
  changePassword,
  getUserById,
  canWrite,
  isAdmin,
};
