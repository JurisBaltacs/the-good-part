-- Spotify's player for an audio episode is much shorter than its video player.
ALTER TABLE episodes ADD COLUMN spotify_video INTEGER NOT NULL DEFAULT 0 CHECK (spotify_video IN (0, 1));
