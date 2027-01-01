-- THE YEAR RADIO v2: decade-based, playlist-sourced archive.
-- This migration deliberately preserves review_candidates and every legacy row.
-- The new radio reads only radio_tracks + track_geography after the v2 cutover.

CREATE TABLE IF NOT EXISTS radio_tracks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  video_id TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  artist TEXT,
  channel TEXT,
  release_year INTEGER,
  decade_start INTEGER NOT NULL CHECK (decade_start IN (1970,1980,1990,2000,2010,2020)),
  duration_seconds INTEGER,
  video_url TEXT NOT NULL,
  thumbnail TEXT,
  source_playlist_id TEXT,
  source_playlist_title TEXT,
  source_playlist_channel TEXT,
  source_query TEXT,
  automated_quality_score INTEGER,
  automated_flags TEXT,
  availability_status TEXT NOT NULL DEFAULT 'available',
  discovered_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_checked_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_radio_tracks_decade
ON radio_tracks(decade_start, availability_status);

CREATE INDEX IF NOT EXISTS idx_radio_tracks_release_year
ON radio_tracks(release_year);

CREATE TABLE IF NOT EXISTS track_geography (
  track_id INTEGER NOT NULL REFERENCES radio_tracks(id) ON DELETE CASCADE,
  continent TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT '',
  attribution_method TEXT NOT NULL DEFAULT 'playlist_search_context',
  confidence REAL NOT NULL DEFAULT 0.35,
  PRIMARY KEY(track_id, continent, country)
);

CREATE INDEX IF NOT EXISTS idx_track_geography_continent
ON track_geography(continent, track_id);

CREATE INDEX IF NOT EXISTS idx_track_geography_country
ON track_geography(country, track_id);

CREATE TABLE IF NOT EXISTS playlist_sources (
  playlist_id TEXT NOT NULL,
  title TEXT,
  channel TEXT,
  decade_start INTEGER NOT NULL,
  continent TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT '',
  last_scanned_at TEXT,
  scan_count INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(playlist_id, decade_start, continent, country)
);

CREATE TABLE IF NOT EXISTS playlist_discovery_jobs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  decade_start INTEGER NOT NULL CHECK (decade_start IN (1970,1980,1990,2000,2010,2020)),
  scope_type TEXT NOT NULL CHECK (scope_type IN ('continent','country')),
  continent TEXT NOT NULL,
  country TEXT NOT NULL DEFAULT '',
  search_query TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending','running','completed','failed')),
  attempts INTEGER NOT NULL DEFAULT 0,
  search_page_token TEXT,
  last_error TEXT,
  next_run_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(decade_start, scope_type, continent, country)
);

CREATE INDEX IF NOT EXISTS idx_playlist_jobs_ready
ON playlist_discovery_jobs(status, next_run_at, id);

CREATE TABLE IF NOT EXISTS youtube_api_daily_usage (
  usage_date TEXT PRIMARY KEY,
  search_calls INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Explicitly marks the new archive generation. Existing archive data remains recoverable.
CREATE TABLE IF NOT EXISTS archive_settings (
  setting_key TEXT PRIMARY KEY,
  setting_value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT OR IGNORE INTO archive_settings(setting_key, setting_value)
VALUES ('active_archive_version', 'v1_legacy');
