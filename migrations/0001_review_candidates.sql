CREATE TABLE IF NOT EXISTS review_candidates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  video_id TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  artist TEXT,
  channel TEXT,
  year INTEGER NOT NULL,
  mode TEXT NOT NULL,
  country TEXT,
  continent TEXT,
  video_url TEXT NOT NULL,
  description TEXT,
  thumbnail TEXT,
  score INTEGER,
  duration_seconds INTEGER,
  published_at TEXT,
  verification_status TEXT NOT NULL DEFAULT 'pending',
  editorial_status TEXT NOT NULL DEFAULT 'pending',
  rejection_reason TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  reviewed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_review_candidates_status_year
ON review_candidates(editorial_status, year);

CREATE INDEX IF NOT EXISTS idx_review_candidates_video_id
ON review_candidates(video_id);
