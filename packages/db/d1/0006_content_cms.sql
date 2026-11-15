CREATE TABLE IF NOT EXISTS cms_content (
  kind TEXT NOT NULL CHECK(kind IN ('projects', 'articles', 'services')),
  slug TEXT NOT NULL,
  draft_json TEXT NOT NULL,
  published_json TEXT,
  deleted_at INTEGER,
  updated_by TEXT,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch()),
  published_at INTEGER,
  PRIMARY KEY(kind, slug)
);
CREATE INDEX IF NOT EXISTS cms_content_kind ON cms_content(kind, deleted_at);
