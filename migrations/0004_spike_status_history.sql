CREATE TABLE IF NOT EXISTS spike_status_updates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  category TEXT NOT NULL
    CHECK (category IN ('incident', 'improvement', 'maintenance', 'resolved', 'notice', 'status')),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'resolved'
    CHECK (state IN ('ongoing', 'resolved')),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);
CREATE INDEX IF NOT EXISTS idx_spike_status_updates_created
  ON spike_status_updates (created_at DESC);