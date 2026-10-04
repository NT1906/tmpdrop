import "server-only"
import fs from "node:fs"
import path from "node:path"
import Database from "better-sqlite3"
import { DATA_DIR } from "./paths"

// Metadata store. SQLite keeps the MVP dependency-free to run; the schema maps
// 1:1 onto PostgreSQL if you outgrow a single node.
const SCHEMA = `
CREATE TABLE IF NOT EXISTS shares (
  id                TEXT PRIMARY KEY,
  status            TEXT NOT NULL CHECK (status IN ('pending', 'ready')),
  title             TEXT,
  mode              TEXT NOT NULL,
  language          TEXT NOT NULL,
  content           TEXT,
  password_hash     TEXT,
  max_views         INTEGER,
  views             INTEGER NOT NULL DEFAULT 0,
  total_bytes       INTEGER NOT NULL DEFAULT 0,
  owner_token_hash  TEXT NOT NULL,
  upload_token_hash TEXT NOT NULL,
  creator_ip        TEXT,
  created_at        INTEGER NOT NULL,
  expires_at        INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS shares_expires_at ON shares (expires_at);

CREATE TABLE IF NOT EXISTS files (
  id         TEXT PRIMARY KEY,
  share_id   TEXT NOT NULL REFERENCES shares (id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  size       INTEGER NOT NULL,
  mime       TEXT NOT NULL,
  downloads  INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS files_share_id ON files (share_id);
`

function open() {
  fs.mkdirSync(DATA_DIR, { recursive: true })
  const db = new Database(path.join(DATA_DIR, "tmpdrop.db"))
  db.pragma("journal_mode = WAL")
  db.pragma("foreign_keys = ON")
  db.exec(SCHEMA)
  return db
}

// Reuse one connection across hot reloads in dev.
const globalForDb = globalThis as unknown as { __tmpdropDb?: Database.Database }
export const db = globalForDb.__tmpdropDb ?? open()
globalForDb.__tmpdropDb = db
