const Database = require("better-sqlite3");
const path = require("path");

const db = new Database(path.join(__dirname, "..", "data", "production.sqlite"));
const name = "Siré Kane";
const info = db
  .prepare("UPDATE users SET full_name = ?, updated_at = ? WHERE username = ?")
  .run(name, new Date().toISOString(), "admin");
const row = db.prepare("SELECT id, username, full_name, role FROM users WHERE username = ?").get("admin");
console.log(row);
console.log("changes", info.changes);
db.close();
