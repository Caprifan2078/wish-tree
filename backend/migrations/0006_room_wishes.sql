CREATE TABLE IF NOT EXISTS room_wishes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  nickname TEXT NOT NULL DEFAULT '',
  text TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#f6c453',
  shape TEXT NOT NULL DEFAULT 'ball',
  badge TEXT NOT NULL DEFAULT 'none',
  spot_t REAL,
  spot_angle REAL,
  hidden INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
