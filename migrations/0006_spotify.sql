-- An episode that isn't on YouTube plays from Spotify instead. Its "youtube" is then empty.
ALTER TABLE episodes ADD COLUMN spotify TEXT;
