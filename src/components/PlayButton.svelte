<script lang="ts">
	import type { HTMLAnchorAttributes } from 'svelte/elements';

	let { children, ...rest }: HTMLAnchorAttributes = $props();
</script>

<a class="play" {...rest}>
	<svg width="11" height="13" viewBox="0 0 11 13" aria-hidden="true"><path d="M0 0L11 6.5L0 13Z" fill="currentColor" /></svg>
	{@render children?.()}
</a>

<style>
	.play {
		display: inline-flex;
		align-items: center;
		gap: 11px;
		padding: 13px 18px 13px 16px;
		border-radius: 2px;
		background: var(--red);
		color: var(--on-red);
		font: 500 18px/1 var(--label);
		letter-spacing: 0.02em;
		text-decoration: none;
		box-shadow:
			inset 0 0 0 1px rgb(50 14 8 / 0.28),
			inset 0 -7px 12px rgb(60 14 6 / 0.17);
	}

	.play:hover {
		filter: brightness(1.09);
	}
</style>
