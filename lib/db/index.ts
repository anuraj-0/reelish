import "server-only";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

/**
 * The only module that knows we use SQLite (decision D7). One file holds recipes, jobs,
 * processing runs and the source cache. Both the web process and the worker open it;
 * WAL mode lets them read and write at the same time.
 */

const SCHEMA = `
CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);

CREATE TABLE IF NOT EXISTS recipes (
  id TEXT PRIMARY KEY,
  video_key TEXT NOT NULL,
  pipeline_version TEXT NOT NULL,
  data TEXT NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS recipes_by_video ON recipes (video_key, pipeline_version, created_at);

CREATE TABLE IF NOT EXISTS jobs (
  id TEXT PRIMARY KEY,
  video_key TEXT NOT NULL,
  platform TEXT NOT NULL,
  video_id TEXT NOT NULL,
  url TEXT NOT NULL,
  pipeline_version TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('queued', 'running', 'succeeded', 'failed')),
  stages TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL,
  error_code TEXT,
  recipe_id TEXT,
  client_hash TEXT,
  created_at INTEGER NOT NULL,
  run_after INTEGER NOT NULL,
  started_at INTEGER,
  heartbeat_at INTEGER,
  finished_at INTEGER
);
-- At most one queued or running job per video: duplicate submissions join the existing job.
CREATE UNIQUE INDEX IF NOT EXISTS jobs_one_active_per_video ON jobs (video_key) WHERE status IN ('queued', 'running');
CREATE INDEX IF NOT EXISTS jobs_queue ON jobs (status, run_after, created_at);
CREATE INDEX IF NOT EXISTS jobs_by_client ON jobs (client_hash, created_at);
CREATE INDEX IF NOT EXISTS jobs_by_video ON jobs (video_key, created_at);

-- One row per external call (or reserved call). Source of truth for spend and latency.
CREATE TABLE IF NOT EXISTS processing_runs (
  id INTEGER PRIMARY KEY,
  job_id TEXT NOT NULL,
  stage TEXT NOT NULL,
  provider TEXT NOT NULL,
  model TEXT,
  status TEXT NOT NULL,
  error_code TEXT,
  latency_ms INTEGER,
  input_tokens INTEGER,
  output_tokens INTEGER,
  cost_usd REAL,
  worst_case_usd REAL,
  detail TEXT,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS runs_by_time ON processing_runs (created_at);
CREATE INDEX IF NOT EXISTS runs_by_job ON processing_runs (job_id);

-- Raw responses from external sources, so retries and re-normalising don't pay twice.
CREATE TABLE IF NOT EXISTS source_cache (key TEXT PRIMARY KEY, data TEXT NOT NULL, fetched_at INTEGER NOT NULL);
`;

export type Db = DatabaseSync;

const columns = (db: Db, table: string) => (db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).map((c) => c.name);
const addColumn = (db: Db, table: string, column: string, type: string) => {
  if (!columns(db, table).includes(column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
};
const dropColumn = (db: Db, table: string, column: string) => {
  if (columns(db, table).includes(column)) db.exec(`ALTER TABLE ${table} DROP COLUMN ${column}`);
};

type Migration = { id: number; name: string; up: (db: Db) => void; down: (db: Db) => void };

/**
 * Numbered changes to the tables above, applied once each and recorded in `schema_migrations`.
 * Append only: never edit or renumber a migration that has shipped. `up` checks before it alters,
 * because databases from before this table already have migration 1's columns.
 */
export const MIGRATIONS: readonly Migration[] = [
  {
    id: 1,
    name: "processing_runs: Supadata credits (M3)",
    up: (db) => {
      addColumn(db, "processing_runs", "credits", "INTEGER");
      addColumn(db, "processing_runs", "worst_case_credits", "INTEGER");
    },
    down: (db) => {
      dropColumn(db, "processing_runs", "worst_case_credits");
      dropColumn(db, "processing_runs", "credits");
    },
  },
  {
    id: 2,
    name: "recipes: schema_version (part 03)",
    // Filled from the version inside each stored recipe (all version 1 before part 03).
    up: (db) => {
      addColumn(db, "recipes", "schema_version", "INTEGER NOT NULL DEFAULT 1");
      db.exec("UPDATE recipes SET schema_version = json_extract(data, '$.schemaVersion') WHERE json_valid(data) AND typeof(json_extract(data, '$.schemaVersion')) = 'integer'");
    },
    down: (db) => dropColumn(db, "recipes", "schema_version"),
  },
];

/** Applies the migrations this database hasn't had. Safe when the web and the worker start together. */
export function migrate(db: Db) {
  db.exec("CREATE TABLE IF NOT EXISTS schema_migrations (id INTEGER PRIMARY KEY, name TEXT NOT NULL, applied_at INTEGER NOT NULL)");
  for (const m of MIGRATIONS) {
    transaction(db, () => {
      // Checked inside the write lock, so two processes never apply the same migration.
      if (db.prepare("SELECT 1 FROM schema_migrations WHERE id = ?").get(m.id)) return;
      m.up(db);
      db.prepare("INSERT INTO schema_migrations (id, name, applied_at) VALUES (?, ?, ?)").run(m.id, m.name, Date.now());
    });
  }
}

/** Reverts the newest applied migration. For tests and manual rollbacks; nothing calls it at runtime. */
export function revertLastMigration(db: Db): number | null {
  return transaction(db, () => {
    const row = db.prepare("SELECT MAX(id) AS id FROM schema_migrations").get() as { id: number | null };
    const m = MIGRATIONS.find((x) => x.id === row.id);
    if (!m) return null;
    m.down(db);
    db.prepare("DELETE FROM schema_migrations WHERE id = ?").run(m.id);
    return m.id;
  });
}

export function openDb(file: string): Db {
  if (file !== ":memory:") fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000; PRAGMA synchronous = NORMAL;");
  db.exec(SCHEMA);
  migrate(db);
  return db;
}

const holder = globalThis as { __reelishDb?: Db };

/** The shared connection for this process (survives dev hot reloads). */
export function getDb(): Db {
  holder.__reelishDb ??= openDb(process.env.REELISH_DB_PATH || path.join(process.cwd(), "data", "reelish.db"));
  return holder.__reelishDb;
}

/** Tests: use an in-memory or temporary database. */
export function setDbForTests(db: Db | undefined) {
  holder.__reelishDb = db;
}

/** Runs fn inside BEGIN IMMEDIATE so check-then-insert sequences are atomic across processes. */
export function transaction<T>(db: Db, fn: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
}

/** A random per-database secret, used to hash client addresses (never stored raw). */
export function getSecretSalt(db: Db): string {
  const row = db.prepare("SELECT value FROM meta WHERE key = 'client_salt'").get() as { value: string } | undefined;
  if (row) return row.value;
  const salt = randomBytes(16).toString("hex");
  db.prepare("INSERT OR IGNORE INTO meta (key, value) VALUES ('client_salt', ?)").run(salt);
  return (db.prepare("SELECT value FROM meta WHERE key = 'client_salt'").get() as { value: string }).value;
}

// ---- Source cache -------------------------------------------------------------------------

export function cacheGet<T>(db: Db, key: string, maxAgeMs: number, now = Date.now()): T | undefined {
  const row = db.prepare("SELECT data, fetched_at FROM source_cache WHERE key = ?").get(key) as { data: string; fetched_at: number } | undefined;
  if (!row || now - row.fetched_at > maxAgeMs) return undefined;
  return JSON.parse(row.data) as T;
}

export function cachePut(db: Db, key: string, value: unknown, now = Date.now()) {
  db.prepare("INSERT INTO source_cache (key, data, fetched_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET data = excluded.data, fetched_at = excluded.fetched_at").run(
    key,
    JSON.stringify(value),
    now,
  );
}
