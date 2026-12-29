CREATE TABLE podcasts (
	slug TEXT PRIMARY KEY,
	title TEXT NOT NULL,
	logo TEXT NOT NULL,
	language TEXT NOT NULL CHECK (language IN ('English', 'Latvian'))
) STRICT;

CREATE TABLE episodes (
	slug TEXT PRIMARY KEY,
	podcast TEXT NOT NULL REFERENCES podcasts (slug),
	short TEXT NOT NULL,
	title TEXT NOT NULL,
	speaker TEXT NOT NULL,
	date TEXT NOT NULL,
	duration INTEGER NOT NULL CHECK (duration > 0),
	youtube TEXT NOT NULL,
	chapters TEXT NOT NULL CHECK (json_valid(chapters))
) STRICT;

CREATE TABLE clips (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	slug TEXT NOT NULL UNIQUE,
	episode TEXT NOT NULL REFERENCES episodes (slug),
	title TEXT NOT NULL,
	subtitle TEXT NOT NULL,
	start_at INTEGER NOT NULL CHECK (start_at >= 0),
	end_at INTEGER NOT NULL CHECK (end_at > start_at),
	description TEXT NOT NULL,
	points TEXT NOT NULL CHECK (json_valid(points)),
	topics TEXT NOT NULL CHECK (json_valid(topics)),
	still TEXT,
	removed INTEGER NOT NULL DEFAULT 0 CHECK (removed IN (0, 1))
) STRICT;

CREATE TABLE comments (
	id TEXT PRIMARY KEY,
	clip TEXT NOT NULL REFERENCES clips (slug) ON DELETE CASCADE,
	parent TEXT REFERENCES comments (id) ON DELETE CASCADE,
	name TEXT NOT NULL,
	text TEXT NOT NULL,
	created_at INTEGER NOT NULL
) STRICT;

CREATE INDEX comments_by_clip ON comments (clip, created_at);
CREATE INDEX comments_by_parent ON comments (parent);

CREATE TABLE reactions (
	comment TEXT NOT NULL REFERENCES comments (id) ON DELETE CASCADE,
	kind TEXT NOT NULL CHECK (kind IN ('agree', 'disagree', 'new')),
	visitor TEXT NOT NULL,
	PRIMARY KEY (comment, kind, visitor)
) STRICT, WITHOUT ROWID;
