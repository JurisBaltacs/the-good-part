export interface SpotifyDetails {
	video: boolean;
	// The podcast's cover art.
	artwork?: string;
}

// Spotify's own player page says whether an episode has video and shows the podcast's cover. Gives undefined if it can't be read.
export async function spotifyDetails(episode: string): Promise<SpotifyDetails | undefined> {
	try {
		const response = await fetch(`https://open.spotify.com/embed/episode/${episode}`, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(8000) });
		const page = response.ok ? await response.text() : '';
		const video = /"hasVideo":(true|false)/.exec(page);
		if (!video) return undefined;
		const artwork = /"relatedEntityCoverArt":\[\{"url":"(https:\/\/[^"\\]+)"/.exec(page);
		return { video: video[1] === 'true', artwork: artwork?.[1] };
	} catch {
		return undefined;
	}
}
