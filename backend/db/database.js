// db/database.js — SQLite schema setup using better-sqlite3
const Database = require("better-sqlite3");
const path = require("path");

const DB_PATH = path.join(__dirname, "..", "pollify.db");

const db = new Database(DB_PATH);

// Enable WAL mode for better concurrent read performance
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

// ─── Create Tables ────────────────────────────────────────────────────────────

db.exec(`
  -- Users who register and create polls
  CREATE TABLE IF NOT EXISTS users (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    name        TEXT    NOT NULL,
    email       TEXT    NOT NULL UNIQUE,
    password    TEXT    NOT NULL,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  -- A "poll room" created by a user
  CREATE TABLE IF NOT EXISTS polls (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title         TEXT    NOT NULL,
    description   TEXT    DEFAULT '',
    access_code   TEXT    NOT NULL UNIQUE,   -- e.g. "VOTE-A3X9"  (voters use this)
    access_pass   TEXT    NOT NULL,           -- hashed password voters must enter
    is_active     INTEGER NOT NULL DEFAULT 1, -- 1 = open, 0 = closed
    created_at    TEXT    NOT NULL DEFAULT (datetime('now')),
    closes_at     TEXT    DEFAULT NULL        -- optional expiry
  );

  -- Options within a poll
  CREATE TABLE IF NOT EXISTS options (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    poll_id   INTEGER NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
    label     TEXT    NOT NULL,
    position  INTEGER NOT NULL DEFAULT 0
  );

  -- Individual votes cast by voters
  CREATE TABLE IF NOT EXISTS votes (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    poll_id     INTEGER NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
    option_id   INTEGER NOT NULL REFERENCES options(id) ON DELETE CASCADE,
    voter_token TEXT    NOT NULL,  -- anonymous fingerprint to prevent double-voting
    voted_at    TEXT    NOT NULL DEFAULT (datetime('now'))
  );

  -- ip addresses of voters and location
  CREATE TABLE IF NOT EXISTS ip_addresses (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    poll_id     INTEGER NOT NULL REFERENCES polls(id) ON DELETE CASCADE,
    ip_address  TEXT    NOT NULL,
    location    TEXT    NOT NULL,
    voted_at    TEXT    NOT NULL DEFAULT (datetime('now'))
  );
  

`);

console.log("✅ Database ready:", DB_PATH);

module.exports = db;
