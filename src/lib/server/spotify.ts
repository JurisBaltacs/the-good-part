// Spotify's own player page says whether an episode has video. Gives undefined if that can't be read.
export async function spotifyHasVideo(episode: string): Promise<boolean | undefined> {
	try {
		const response = await fetch(`https://open.spotify.com/embed/episode/${episode}`, { headers: { 'user-agent': 'Mozilla/5.0' }, signal: AbortSignal.timeout(8000) });
		const found = response.ok ? /"hasVideo":(true|false)/.exec(await response.text()) : null;
		return found ? found[1] === 'true' : undefined;
	} catch {
		return undefined;
	}
}
