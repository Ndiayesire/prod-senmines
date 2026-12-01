const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const { createClient } = require("@supabase/supabase-js");

const url = process.env.SUPABASE_URL || "";
const key = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const enabled = process.env.DB_ENGINE === "supabase" && !!url && !!key;

let supabase = null;
if (enabled) {
  const options = {
    auth: { persistSession: false, autoRefreshToken: false },
  };
  if (typeof globalThis.WebSocket === "undefined") {
    try {
      const WS = require("ws");
      options.realtime = { transport: WS };
    } catch (_) {}
  }
  supabase = createClient(url, key, options);
}

function isSupabase() {
  return enabled;
}

function sb() {
  if (!supabase) throw new Error("Supabase non configuré (.env)");
  return supabase;
}

module.exports = { isSupabase, sb, supabaseUrl: url };
