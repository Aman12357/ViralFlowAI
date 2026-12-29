ALTER TABLE video_jobs ADD COLUMN local_device_id TEXT;
ALTER TABLE video_jobs ADD COLUMN claimed_at TEXT;

CREATE TABLE IF NOT EXISTS local_devices (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  token_hash TEXT NOT NULL UNIQUE,
  last_seen_at TEXT,
  revoked_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS local_devices_user_idx ON local_devices(user_id);

CREATE TABLE IF NOT EXISTS device_pair_codes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  used_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS device_pair_codes_expiry_idx ON device_pair_codes(expires_at);
INSERT OR IGNORE INTO schema_migrations(version) VALUES ('003_local_storage_devices');
