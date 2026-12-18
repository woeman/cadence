-- Cadence song library tables (Cloudflare D1). Safe to run again.
CREATE TABLE IF NOT EXISTS songs (
  id TEXT PRIMARY KEY, title TEXT NOT NULL, by TEXT NOT NULL, ai TEXT NOT NULL, summary TEXT,
  created INTEGER NOT NULL, basedOn TEXT, json TEXT NOT NULL, reports INTEGER NOT NULL DEFAULT 0, hidden INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS songs_created ON songs (created);
CREATE TABLE IF NOT EXISTS limits (k TEXT PRIMARY KEY, n INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS reports (song TEXT NOT NULL, who TEXT NOT NULL, PRIMARY KEY (song, who));
