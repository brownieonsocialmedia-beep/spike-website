CREATE TABLE IF NOT EXISTS spike_status (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  status TEXT NOT NULL DEFAULT 'operational'
    CHECK (status IN ('operational', 'maintenance', 'major_outage')),
  message TEXT NOT NULL DEFAULT 'Spike is running normally.',
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  heartbeat_at TEXT
);

INSERT OR IGNORE INTO spike_status (id, status, message)
VALUES (1, 'operational', 'Spike is running normally.');
