-- Run this once in the spike-reviews D1 database.
CREATE TABLE IF NOT EXISTS review_rate_limits (
  ip_hash TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_review_rate_limits_lookup
ON review_rate_limits(ip_hash, created_at);
