PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS app_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  niches TEXT NOT NULL DEFAULT '[]',
  platforms TEXT NOT NULL DEFAULT '["youtube","instagram"]',
  auto_publish INTEGER NOT NULL DEFAULT 0 CHECK (auto_publish IN (0,1)),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','paused','archived')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS media_assets (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  campaign_id TEXT REFERENCES campaigns(id) ON DELETE SET NULL,
  kind TEXT NOT NULL CHECK (kind IN ('source_video','generated_video','audio','image','thumbnail')),
  storage_key TEXT NOT NULL, original_filename TEXT, mime_type TEXT, size_bytes INTEGER,
  rights_basis TEXT NOT NULL CHECK (rights_basis IN ('owned','licensed','generated','public_domain')),
  rights_notes TEXT, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS video_jobs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  campaign_id TEXT REFERENCES campaigns(id) ON DELETE SET NULL,
  job_type TEXT NOT NULL CHECK (job_type IN ('clip','original')),
  title TEXT NOT NULL, niche TEXT NOT NULL,
  source_asset_id TEXT REFERENCES media_assets(id) ON DELETE SET NULL,
  source_url TEXT, platforms TEXT NOT NULL,
  rights_confirmed INTEGER NOT NULL DEFAULT 0 CHECK (rights_confirmed IN (0,1)),
  status TEXT NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','discovering','scripting','rendering','checking','ready','publishing','published','failed','blocked')),
  output_asset_id TEXT REFERENCES media_assets(id) ON DELETE SET NULL,
  error_message TEXT, scheduled_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE INDEX IF NOT EXISTS video_jobs_user_created_idx ON video_jobs(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS video_jobs_status_idx ON video_jobs(status, created_at);
CREATE TABLE IF NOT EXISTS social_accounts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('youtube','instagram')),
  platform_account_id TEXT NOT NULL, account_name TEXT,
  access_token_ciphertext TEXT NOT NULL, refresh_token_ciphertext TEXT, token_expires_at TEXT,
  scopes TEXT NOT NULL DEFAULT '[]',
  connected_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(user_id, platform, platform_account_id)
);
CREATE TABLE IF NOT EXISTS publishing_records (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  job_id TEXT NOT NULL REFERENCES video_jobs(id) ON DELETE CASCADE,
  social_account_id TEXT NOT NULL REFERENCES social_accounts(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('youtube','instagram')),
  platform_post_id TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','uploading','published','failed')),
  caption TEXT, permalink TEXT, error_message TEXT, published_at TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now')),
  UNIQUE(job_id, social_account_id)
);
CREATE TABLE IF NOT EXISTS post_analytics (
  id TEXT PRIMARY KEY,
  publishing_record_id TEXT NOT NULL REFERENCES publishing_records(id) ON DELETE CASCADE,
  views INTEGER NOT NULL DEFAULT 0, likes INTEGER NOT NULL DEFAULT 0,
  comments INTEGER NOT NULL DEFAULT 0, shares INTEGER NOT NULL DEFAULT 0,
  average_watch_seconds REAL,
  captured_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
CREATE TABLE IF NOT EXISTS schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ','now'))
);
INSERT OR IGNORE INTO schema_migrations(version) VALUES ('001_d1_initial_schema');