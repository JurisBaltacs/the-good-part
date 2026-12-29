export interface YouTubePlayer {
	loadVideoById(options: { videoId: string; startSeconds?: number; endSeconds?: number }): void;
	seekTo(seconds: number, allowSeekAhead: boolean): void;
	playVideo(): void;
	pauseVideo(): void;
	getCurrentTime(): number;
	getPlayerState(): number;
	destroy(): void;
}

interface YouTubeApi {
	Player: new (
		element: HTMLElement,
		options: {
			host?: string;
			width: string;
			height: string;
			videoId: string;
			playerVars: Record<string, string | number>;
			events: {
				onReady?: (event: { target: YouTubePlayer }) => void;
				onStateChange?: (event: { data: number; target: YouTubePlayer }) => void;
				onAutoplayBlocked?: () => void;
				onError?: (event: { data: number }) => void;
			};
		}
	) => YouTubePlayer;
}

declare global {
	interface Window {
		YT?: YouTubeApi;
		onYouTubeIframeAPIReady?: () => void;
	}
}

export const ENDED = 0;
export const PLAYING = 1;
export const PAUSED = 2;
export const BUFFERING = 3;
export const UNAVAILABLE_ERRORS = [100, 101, 150];

let loading: Promise<YouTubeApi> | undefined;

export function loadYouTube(): Promise<YouTubeApi> {
	loading ??= new Promise((resolve, reject) => {
		if (window.YT?.Player) return resolve(window.YT);
		window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
		const script = document.createElement('script');
		script.src = 'https://www.youtube.com/iframe_api';
		script.onerror = () => {
			loading = undefined;
			reject(new Error('YouTube could not be reached'));
		};
		document.head.appendChild(script);
	});
	return loading;
}

export function watchUrl(video: string, seconds: number): string {
	return `https://www.youtube.com/watch?v=${video}&t=${Math.floor(seconds)}s`;
}
