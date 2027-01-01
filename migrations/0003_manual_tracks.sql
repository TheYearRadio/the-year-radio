-- Permanent manual music library. No moderation or editorial status fields.
CREATE TABLE IF NOT EXISTS manual_tracks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  video_id TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  artist TEXT,
  channel TEXT,
  decade_start INTEGER NOT NULL,
  decade_end INTEGER NOT NULL,
  country TEXT NOT NULL,
  continent TEXT NOT NULL,
  video_url TEXT NOT NULL,
  description TEXT,
  thumbnail TEXT,
  duration_seconds INTEGER,
  published_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_manual_tracks_decade_country
ON manual_tracks(decade_start, country);

CREATE INDEX IF NOT EXISTS idx_manual_tracks_continent
ON manual_tracks(decade_start, continent);

CREATE INDEX IF NOT EXISTS idx_manual_tracks_video_id
ON manual_tracks(video_id);
