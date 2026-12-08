-- Published invitations: one JSON record each (see InvitationRecord in src/lib/server/store.ts).
CREATE TABLE IF NOT EXISTS invitations (
  slug TEXT PRIMARY KEY,
  data TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Guests' answers, one row per answer.
CREATE TABLE IF NOT EXISTS rsvps (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  data TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS rsvps_by_slug ON rsvps (slug, id);
