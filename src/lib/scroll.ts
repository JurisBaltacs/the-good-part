const INTERRUPTIONS = ['wheel', 'touchstart', 'pointerdown', 'keydown'];

const eased = (progress: number) => (progress < 0.5 ? 4 * progress ** 3 : 1 - (2 - 2 * progress) ** 3 / 2);

function themeSwitchTime(): number {
	const time = getComputedStyle(document.documentElement).getPropertyValue('--theme-switch').trim();
	return parseFloat(time) * (time.endsWith('ms') ? 1 : 1000);
}

function placeOf(target: HTMLElement): number {
	const place = target.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(target).scrollMarginTop);
	return Math.min(place, document.documentElement.scrollHeight - innerHeight);
}

function glideTo(target: HTMLElement) {
	const from = scrollY;
	let began: number | undefined;
	const duration = themeSwitchTime();
	const interrupted = new AbortController();
	for (const type of INTERRUPTIONS) addEventListener(type, () => interrupted.abort(), { passive: true, signal: interrupted.signal });

	function step(now: number) {
		if (interrupted.signal.aborted) return;
		began ??= now;
		const progress = Math.min((now - began) / duration, 1);
		scrollTo({ top: from + (placeOf(target) - from) * eased(progress), behavior: 'instant' });
		if (progress < 1) requestAnimationFrame(step);
		else interrupted.abort();
	}
	requestAnimationFrame(step);
}

export function followInPage(event: MouseEvent & { currentTarget: HTMLAnchorElement }) {
	const { hash } = event.currentTarget;
	const target = document.getElementById(hash.slice(1));
	if (!target || event.metaKey || event.ctrlKey || event.shiftKey) return;
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
	event.preventDefault();
	if (location.hash !== hash) history.pushState(history.state, '', hash);
	target.focus({ preventScroll: true });
	glideTo(target);
}

// A link to #to-name opens a page at its top and glides to the element with the id "name". Given a plain #name, the browser would jump there at once.
export function glideOnArrival() {
	const name = /^#to-(.+)/.exec(location.hash)?.[1];
	const target = name && document.getElementById(name);
	if (!target) return;
	history.replaceState(history.state, '', location.pathname + location.search);
	target.dataset.sought = '';
	if (matchMedia('(prefers-reduced-motion: reduce)').matches) target.scrollIntoView();
	else glideTo(target);
}
