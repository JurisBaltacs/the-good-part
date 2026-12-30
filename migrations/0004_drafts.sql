CREATE TABLE drafts (
	id TEXT PRIMARY KEY,
	episode TEXT NOT NULL REFERENCES episodes (slug),
	content TEXT NOT NULL CHECK (json_valid(content)),
	expires_at INTEGER NOT NULL
) STRICT;
