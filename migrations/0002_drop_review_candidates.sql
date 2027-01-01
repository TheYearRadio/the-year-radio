-- THE YEAR RADIO: remove the legacy editorial song archive.
-- Applying this migration permanently deletes all stored candidate and approved tracks.
DROP TABLE IF EXISTS review_candidates;
